import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

export interface ExtractedQuestion {
  text: string;
  options: string[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string | null;
}

export interface ExtractedQuiz {
  subject: string;
  questions: ExtractedQuestion[];
}

/**
 * Sends PDF extracted text to Gemini or OpenAI and returns structured quiz data.
 */
export async function extractQuizFromText(text: string): Promise<ExtractedQuiz> {
  const prompt = `You are an expert AI quiz extraction agent.
Analyze the following text extracted from a PDF document containing multiple-choice questions (MCQs).
Your task is to identify and extract:
1. A descriptive subject name (e.g., "Introductory Physics", "World History 101").
2. The complete list of questions. For each question, extract:
   - The question text.
   - The options (exactly 4 items).
   - The correct answer (must be a single letter: "A", "B", "C", or "D").
   - The explanation for the answer (if available; otherwise return null).

Text content from PDF:
---
${text}
---

You MUST respond strictly with a valid JSON object matching the following structure:
{
  "subject": "Clean Subject Name",
  "questions": [
    {
      "text": "Question text here",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctAnswer": "A",
      "explanation": "Explanation text or null"
    }
  ]
}

Guidelines:
- Options array must contain exactly 4 options. Remove any leading letter prefixes like "A)", "B.", or "(a)" from the option text.
- If the source has less than 4 options, construct sensible dummy distractors to make it exactly 4 options.
- The correctAnswer must be "A", "B", "C", or "D". If the source uses numeric indicators, map them (e.g. 1 -> A, 2 -> B, etc.). If correct answers are listed at the end or indicated by an asterisk, match them correctly to the appropriate question.
- Deduce the correct answer using your reasoning if the correct answer is not explicitly defined in the text.
- The final response must contain ONLY the valid JSON object, no Markdown wrappers, no additional text.`;

  const isGeminiAvailable = process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('your_google_gemini_api_key');
  const isOpenAIAvailable = process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes('your_openai_api_key');

  // Try Gemini first if configured
  if (isGeminiAvailable) {
    try {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
      const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
      const model = genAI.getGenerativeModel({ model: modelName });

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = result.response.text();
      if (responseText) {
        const parsed = JSON.parse(responseText.trim()) as ExtractedQuiz;
        validateExtractedQuiz(parsed);
        return parsed;
      }
    } catch (error: any) {
      console.warn('Gemini API extraction failed, trying OpenAI or heuristic fallback:', error.message);
    }
  } 
  
  // Try OpenAI fallback if configured
  if (isOpenAIAvailable) {
    try {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const modelName = process.env.OPENAI_MODEL || 'gpt-4o-mini';

      const response = await openai.chat.completions.create({
        model: modelName,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      });

      const responseText = response.choices[0].message.content;
      if (responseText) {
        const parsed = JSON.parse(responseText.trim()) as ExtractedQuiz;
        validateExtractedQuiz(parsed);
        return parsed;
      }
    } catch (error: any) {
      console.warn('OpenAI API extraction failed, trying heuristic fallback:', error.message);
    }
  }

  // Fallback to local heuristic parser
  console.log('Using local heuristic parser fallback for quiz extraction.');
  try {
    const parsed = heuristicParseQuiz(text);
    validateExtractedQuiz(parsed);
    return parsed;
  } catch (heuristicError: any) {
    console.error('Heuristic parser failed:', heuristicError);
    throw new Error('Failed to extract quiz using both AI APIs and local heuristic parser.');
  }
}

/**
 * Heuristic parser to extract quiz questions, options, and correct answers from raw text.
 */
function heuristicParseQuiz(text: string): ExtractedQuiz {
  console.log('--- HEURISTIC PARSE DIAGNOSTICS ---');
  console.log('Text type:', typeof text);
  console.log('Text length:', text ? text.length : 0);
  console.log('Text preview:', text ? JSON.stringify(text.substring(0, 100)) : 'undefined');
  const tempRegex = /Question/gi;
  const matches = text.match(tempRegex);
  console.log('Number of "Question" occurrences:', matches ? matches.length : 0);
  console.log('------------------------------------');

  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Try to determine subject from header
  let subject = "General Assessment";
  if (lines.length > 0) {
    const candidate = lines[0].replace(/[^a-zA-Z0-9\s&:-]/g, '').trim();
    if (candidate.length >= 3 && candidate.length < 50) {
      subject = candidate;
    }
  }

  const questions: ExtractedQuestion[] = [];
  
  // Find all occurrences of "Question [0-9]+:"
  const questionMatches: { index: number; num: number; matchText: string }[] = [];
  const questionRegex = /Question\s+(\d+)\s*:/gi;
  
  let match;
  while ((match = questionRegex.exec(text)) !== null) {
    questionMatches.push({
      index: match.index,
      num: parseInt(match[1], 10),
      matchText: match[0]
    });
  }

  // Parse Answer Key section if it exists, ignoring occurrences in the header
  let answerKeyIndex = -1;
  const answerKeyRegex = /Answer\s*Key/gi;
  let akMatch;
  while ((akMatch = answerKeyRegex.exec(text)) !== null) {
    if (akMatch.index > 100) {
      answerKeyIndex = akMatch.index;
    }
  }
  const answerMap = new Map<number, 'A' | 'B' | 'C' | 'D'>();
  const explanationMap = new Map<number, string>();

  if (answerKeyIndex !== -1) {
    const answerKeyText = text.substring(answerKeyIndex);
    // Find answer matches, e.g. "Question 1 C" or "1 C" or "Question 1: C" or "1. C" or "Question 1 C 25"
    const answerLineRegex = /(?:Question\s+)?(\d+)\s*[:.-]?\s*([A-D])(?:\s+|$)/gi;
    let ansMatch;
    while ((ansMatch = answerLineRegex.exec(answerKeyText)) !== null) {
      const qNum = parseInt(ansMatch[1], 10);
      const answer = ansMatch[2].toUpperCase() as 'A' | 'B' | 'C' | 'D';
      answerMap.set(qNum, answer);
    }
  }

  for (let i = 0; i < questionMatches.length; i++) {
    const current = questionMatches[i];
    // Skip questions located in the Answer Key itself
    if (answerKeyIndex !== -1 && current.index >= answerKeyIndex) {
      continue;
    }
    const next = questionMatches[i + 1];
    const endPos = (next && (answerKeyIndex === -1 || next.index < answerKeyIndex)) 
      ? next.index 
      : (answerKeyIndex !== -1 ? answerKeyIndex : text.length);
      
    const rawQuestionBlock = text.substring(current.index, endPos).trim();
    
    // Find option letters A, B, C, D in the block
    const optLetterRegex = /(?:^|\s)([A-D])\s*[\s.)]\s*/g;
    const optLetters: { letter: 'A' | 'B' | 'C' | 'D'; index: number; length: number }[] = [];
    let optMatch;
    while ((optMatch = optLetterRegex.exec(rawQuestionBlock)) !== null) {
      optLetters.push({
        letter: optMatch[1].toUpperCase() as 'A' | 'B' | 'C' | 'D',
        index: optMatch.index,
        length: optMatch[0].length
      });
    }

    // Sort by appearance index
    optLetters.sort((a, b) => a.index - b.index);

    // Keep unique letters in sequence (preferably A, B, C, D)
    const usedLetters = new Set<string>();
    const filteredOpts: typeof optLetters = [];
    for (const opt of optLetters) {
      if (!usedLetters.has(opt.letter)) {
        usedLetters.add(opt.letter);
        filteredOpts.push(opt);
      }
    }

    let questionText = "";
    const options: string[] = [];

    if (filteredOpts.length > 0) {
      // Question text is everything before the first option letter
      questionText = rawQuestionBlock.substring(0, filteredOpts[0].index).trim();
      questionText = questionText.replace(/^Question\s+\d+\s*:\s*/i, '').trim();
      
      // Extract option content
      for (let j = 0; j < filteredOpts.length; j++) {
        const curOpt = filteredOpts[j];
        const nextOpt = filteredOpts[j + 1];
        const optEnd = nextOpt ? nextOpt.index : rawQuestionBlock.length;
        const optText = rawQuestionBlock.substring(curOpt.index + curOpt.length, optEnd).trim();
        // Remove trailing letters/punctuation if any
        options.push(optText);
      }
    } else {
      questionText = rawQuestionBlock.replace(/^Question\s+\d+\s*:\s*/i, '').trim();
    }

    // Clean up question text formatting
    questionText = questionText.replace(/\s+/g, ' ').trim();

    // Pad or trim options to exactly 4
    while (options.length < 4) {
      options.push(`Option ${String.fromCharCode(65 + options.length)}`);
    }
    if (options.length > 4) {
      options.splice(4);
    }

    // Clean up option formatting
    for (let j = 0; j < 4; j++) {
      options[j] = options[j].replace(/\s+/g, ' ').trim();
    }

    const correctAnswer = answerMap.get(current.num) || 'A';
    const explanation = explanationMap.get(current.num) || `The correct option is ${correctAnswer}.`;

    questions.push({
      text: questionText,
      options,
      correctAnswer,
      explanation
    });
  }

  if (questions.length === 0) {
    throw new Error('Heuristic parser did not find any questions starting with "Question X:".');
  }

  return {
    subject,
    questions
  };
}

/**
 * Validates the structure of the AI-extracted quiz.
 */
function validateExtractedQuiz(data: any): void {
  if (!data || typeof data !== 'object') {
    throw new Error('AI output is not an object.');
  }
  if (typeof data.subject !== 'string' || !data.subject.trim()) {
    throw new Error('AI output is missing a valid subject string.');
  }
  if (!Array.isArray(data.questions)) {
    throw new Error('AI output is missing a questions array.');
  }

  for (let i = 0; i < data.questions.length; i++) {
    const q = data.questions[i];
    if (typeof q.text !== 'string' || !q.text.trim()) {
      throw new Error(`Question at index ${i} is missing a text string.`);
    }
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      throw new Error(`Question at index ${i} must have exactly 4 options.`);
    }
    if (!['A', 'B', 'C', 'D'].includes(q.correctAnswer)) {
      throw new Error(`Question at index ${i} has an invalid correctAnswer: "${q.correctAnswer}". Must be A, B, C, or D.`);
    }
  }
}
