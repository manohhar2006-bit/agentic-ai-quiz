Agentic AI Quiz System

An AI-powered quiz generation platform that allows administrators to upload PDF documents, automatically extract content, generate quiz questions, manage assessments, and allow students to take quizzes online.

Features
PDF Upload and Processing
AI-Based Question Generation
Admin Dashboard
Student Dashboard
Quiz Management
Question Bank
Result Tracking
Automated Text Extraction using Python
Next.js Frontend & Backend
Tech Stack
Frontend
Next.js 16
React
TypeScript
Tailwind CSS
Backend
Next.js API Routes
Python Text Extraction Scripts
PDF Processing
pdfplumber
PyMuPDF (fitz)
pypdf
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

npm install

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```
Install Node Dependencies
npm install
Install Python Dependencies
pip install pdfplumber pymupdf pypdf
Environment Variables

Create a file named:

.env.local

Add the required environment variables.

Example:

OPENAI_API_KEY=your_api_key
DATABASE_URL=your_database_url

Add any additional variables used by your project.

Run Development Server
npm run dev

Open:

http://localhost:3000
Testing PDF Extraction

Run:

python scripts/extract_text.py uploads/sample.pdf

Expected output:

{
  "success": true,
  "text": "Extracted PDF content"
}
Build for Production

Generate an optimized production build:

npm run build

Start production server:

npm start
Project Structure
agentic-ai-quiz/
│
├── app/
├── components/
├── scripts/
│   └── extract_text.py
├── uploads/
├── public/
├── lib/
├── prisma/
├── .env.local
├── package.json
└── README.md

Common Issues
Python Module Not Found

Install dependencies:

pip install pdfplumber pymupdf pypdf
PDF Processing Error

Verify Python installation:

python --version
Node Modules Missing
npm install
Port Already In Use

Run:

npx kill-port 3000

Then restart:

npm run dev
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
