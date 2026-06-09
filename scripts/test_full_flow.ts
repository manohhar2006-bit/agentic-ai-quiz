import { exec } from 'child_process';
import util from 'util';
import path from 'path';
import { db } from '../src/lib/db';
import { extractQuizFromText } from '../src/lib/llm';

const execPromise = util.promisify(exec);

async function main() {
  console.log('--- TESTING FULL PDF PROCESSING FLOW ---');
  
  // 1. Get a sample PDF path (using the first PDF in uploads directory)
  const pdfPath = path.join(process.cwd(), 'uploads', '1780794760194-maths.pdf');
  console.log(`Target PDF path: ${pdfPath}`);

  // 2. Run Python extraction script
  const scriptPath = path.join(process.cwd(), 'scripts', 'extract_text.py');
  const pythonCmd = `python "${scriptPath}" "${pdfPath}"`;
  console.log(`Running command: ${pythonCmd}`);

  let extractedText = '';
  try {
    const { stdout, stderr } = await execPromise(pythonCmd, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
    if (stderr) {
      console.warn('Python stderr output:', stderr);
    }
    
    // Isolate JSON block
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
    console.log(`\nSuccessfully extracted ${extractedText.length} characters.`);
    console.log('--- SAMPLE EXTRACTED TEXT ---');
    console.log(extractedText.substring(0, 300) + '...\n----------------------------');
  } catch (err: any) {
    console.error('Extraction stage failed:', err);
    process.exit(1);
  }

  // 3. Run Quiz generation
  console.log('Running Quiz Generation (calling extractQuizFromText)...');
  let quizData;
  try {
    quizData = await extractQuizFromText(extractedText);
    console.log(`Quiz generated successfully! Subject: "${quizData.subject}"`);
    console.log(`Number of questions: ${quizData.questions.length}`);
  } catch (err: any) {
    console.error('Quiz generation stage failed:', err);
    process.exit(1);
  }

  // 4. Save to DB
  console.log('Saving questions and subject to database...');
  try {
    const subjectNameClean = quizData.subject.trim();
    let subject = await db.subject.findUnique({
      where: { name: subjectNameClean },
    });

    if (!subject) {
      subject = await db.subject.create({
        data: {
          name: subjectNameClean,
          description: `Extracted from test script run`,
        },
      });
      console.log(`Created new subject in DB: "${subjectNameClean}" (ID: ${subject.id})`);
    } else {
      console.log(`Found existing subject in DB: "${subjectNameClean}" (ID: ${subject.id})`);
    }

    const questionsData = quizData.questions.map((q) => ({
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
    ]);
    console.log(`Successfully stored ${questionsData.length} questions in DB.`);
    
    // Verify by fetching them back
    const storedQuestions = await db.question.findMany({
      where: { subjectId: subject.id }
    });
    console.log(`Double check: DB now has ${storedQuestions.length} questions for this subject.`);
    console.log('\n--- FIRST RETURNED QUESTION ---');
    console.log(`Q: ${storedQuestions[0].text}`);
    console.log(`Options: ${storedQuestions[0].options}`);
    console.log(`Correct Answer: ${storedQuestions[0].correctAnswer}`);
    console.log(`Explanation: ${storedQuestions[0].explanation}`);
    
  } catch (err: any) {
    console.error('Database storage stage failed:', err);
    process.exit(1);
  }

  console.log('\n--- FLOW COMPLETED SUCCESSFULLY! ---');
  process.exit(0);
}

main().catch(console.error);
