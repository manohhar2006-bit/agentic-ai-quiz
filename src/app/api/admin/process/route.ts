import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import util from 'util';
import path from 'path';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import { extractQuizFromText } from '@/lib/llm';

const execPromise = util.promisify(exec);

export async function POST(req: Request) {
  try {
    // 1. Verify admin permissions
    const cookieStore = cookies();
    const token = (await cookieStore).get('session_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const user = await verifyToken(token);
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pdfId } = await req.json();
    if (!pdfId) {
      return NextResponse.json({ error: 'PDF ID is required' }, { status: 400 });
    }

    // 2. Fetch the uploaded PDF record
    const pdfRecord = await db.uploadedPdf.findUnique({
      where: { id: pdfId },
    });

    if (!pdfRecord) {
      return NextResponse.json({ error: 'PDF record not found' }, { status: 404 });
    }

    // Update status to PROCESSING
    await db.uploadedPdf.update({
      where: { id: pdfId },
      data: { status: 'PROCESSING', error: null },
    });

    // 3. Run Python script to extract text
    const scriptPath = path.join(process.cwd(), 'scripts', 'extract_text.py');
    
    // Command wraps script and file path in double quotes for Windows compatibility
    const pythonCmd = `python "${scriptPath}" "${pdfRecord.filePath}"`;

    let extractedText = '';
    try {
      // Force utf-8 encoding for stdout channel communication
      const { stdout, stderr } = await execPromise(pythonCmd, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
      if (stderr) {
        console.warn('Python text extractor warning/log:', stderr);
      }
      
      // Defensively isolate and parse the JSON block from stdout
      const jsonStart = stdout.indexOf('{');
      const jsonEnd = stdout.lastIndexOf('}');
      if (jsonStart === -1 || jsonEnd === -1) {
        throw new Error('Invalid JSON output from text extractor: ' + stdout);
      }
      const cleanJson = stdout.substring(jsonStart, jsonEnd + 1);
      const parsedOutput = JSON.parse(cleanJson);
      
      if (!parsedOutput.success) {
        throw new Error(parsedOutput.error || 'Failed to parse text inside python script.');
      }
      
      extractedText = parsedOutput.text;
    } catch (execError: any) {
      console.error('Python execution error:', execError);
      const errorMsg = execError.stderr || execError.message || 'Failed to extract text from PDF';
      
      await db.uploadedPdf.update({
        where: { id: pdfId },
        data: { status: 'FAILED', error: `Text extraction script failed: ${errorMsg}` },
      });
      return NextResponse.json({ error: `Text extraction failed: ${errorMsg}` }, { status: 500 });
    }

    if (!extractedText || !extractedText.trim()) {
      await db.uploadedPdf.update({
        where: { id: pdfId },
        data: { status: 'FAILED', error: 'The PDF appears to have no extractable text.' },
      });
      return NextResponse.json({ error: 'PDF text extraction returned empty content' }, { status: 400 });
    }

    // 4. Run AI extraction agent
    let parsedQuiz;
    try {
      parsedQuiz = await extractQuizFromText(extractedText);
    } catch (llmError: any) {
      console.error('LLM extraction error:', llmError);
      const errorMsg = llmError.message || 'AI parsing failed';
      
      await db.uploadedPdf.update({
        where: { id: pdfId },
        data: { status: 'FAILED', error: `AI Agent extraction failed: ${errorMsg}` },
      });
      return NextResponse.json({ error: `AI extraction failed: ${errorMsg}` }, { status: 500 });
    }

    // 5. Subject validation: Create if missing, or retrieve existing
    const subjectNameClean = parsedQuiz.subject.trim();
    let subject = await db.subject.findUnique({
      where: { name: subjectNameClean },
    });

    if (!subject) {
      subject = await db.subject.create({
        data: {
          name: subjectNameClean,
          description: `Extracted from uploaded PDF: ${pdfRecord.filename}`,
        },
      });
    }

    // 6. Insert questions
    const questionsData = parsedQuiz.questions.map((q) => ({
      subjectId: subject!.id,
      text: q.text.trim(),
      options: JSON.stringify(q.options),
      correctAnswer: q.correctAnswer,
      explanation: q.explanation ? q.explanation.trim() : null,
    }));

    await db.$transaction([
      db.question.createMany({
        data: questionsData,
      }),
      db.uploadedPdf.update({
        where: { id: pdfId },
        data: {
          status: 'SUCCESS',
          subjectId: subject.id,
        },
      }),
    ]);

    return NextResponse.json({
      message: 'PDF processed successfully',
      subjectId: subject.id,
      subjectName: subjectNameClean,
      questionsAdded: questionsData.length,
    });
  } catch (error: any) {
    console.error('Process API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
