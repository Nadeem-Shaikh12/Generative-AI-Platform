
'use server';
/**
 * @fileOverview A flow for generating study guides from documents.
 * 
 * - summarizePdf - Generates a summary, a quiz, and a mind map from a document file.
 * - SummarizePdfInput - The input type for the summarizePdf function.
 * - StudyGuide - The output type for the summarizePdf function.
 */

import {ai} from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import {z} from 'genkit';
import { extractText } from './ocr';

// Input Schema
const SummarizePdfInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      "A document file (PDF, DOCX, TXT), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
  fileName: z.string().describe("The name of the file."),
});
export type SummarizePdfInput = z.infer<typeof SummarizePdfInputSchema>;


// Quiz-related Schemas and Types
const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).describe('An array of 4 multiple-choice options.'),
  correctAnswerIndex: z.number().describe('The 0-based index of the correct answer in the options array.'),
});
const QuizSchema = z.object({
    questions: z
      .array(QuizQuestionSchema)
      .describe('An array of 10 quiz questions based on the document.'),
});
export type Quiz = z.infer<typeof QuizSchema>;

// MindMap-related Schemas and Types
const MindMapNodeSchema: z.ZodType<MindMapNode> = z.object({
  title: z.string().describe('The title of the mind map node.'),
  children: z.lazy(() => z.array(MindMapNodeSchema)).describe('An array of child nodes.'),
});
export type MindMapNode = {
  title: string;
  children: MindMapNode[];
};

// Main Study Guide Schema
const StudyGuideSchema = z.object({
  fileName: z.string().describe("The name of the source file."),
  summary: z.string().describe('A comprehensive summary of the document.'),
  quiz: QuizSchema.describe('A 10-question multiple-choice quiz.'),
  mindMap: MindMapNodeSchema.describe(
    'A hierarchical mind map of the key concepts in the document.'
  ),
});
export type StudyGuide = z.infer<typeof StudyGuideSchema>;

// Schema for document context for sub-flows
const DocumentContextSchema = z.object({
    documentText: z.string().describe("The text content of the document.")
});

// Main exported function that runs the flows in parallel
export async function summarizePdf(input: SummarizePdfInput): Promise<StudyGuide> {

  // First, extract text from the document
  const documentText = await extractText(input.fileDataUri);

  if (!documentText) {
    throw new Error("Could not extract text from the document. The document might be empty or unreadable.");
  }

  const [summary, quiz, mindMap] = await Promise.all([
    summaryFlow({ documentText }),
    quizFlow({ documentText }),
    mindMapFlow({ documentText })
  ]);

  if (!summary || !quiz || !mindMap) {
    throw new Error("Failed to generate one or more parts of the study guide.");
  }

  return {
    fileName: input.fileName,
    summary,
    quiz,
    mindMap,
  };
}


// 1. Summary Generation Flow
const summaryPrompt = ai.definePrompt({
    name: 'summaryPrompt',
    input: {schema: DocumentContextSchema},
    output: {schema: z.string()},
    prompt: `Analyze the provided document text and create a comprehensive summary of the key concepts, main points, and important information.

Document Text:
{{{documentText}}}`
});

const summaryFlow = ai.defineFlow(
  {
    name: 'summaryFlow',
    inputSchema: DocumentContextSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const {output} = await summaryPrompt(input);
    if (!output) throw new Error("Summary generation failed.");
    return output;
  }
);


// 2. Quiz Generation Flow
const quizGenerationPrompt = ai.definePrompt({
    name: 'quizGenerationPrompt',
    input: {schema: DocumentContextSchema},
    output: {schema: QuizSchema},
    prompt: `You are an expert educator. Based ONLY on the provided document text, generate a 10-question multiple-choice quiz. Each question must have exactly 4 options.

Document Text:
{{{documentText}}}`
});

const quizFlow = ai.defineFlow(
  {
    name: 'quizFlow',
    inputSchema: DocumentContextSchema,
    outputSchema: QuizSchema,
  },
  async (input) => {
    const {output} = await quizGenerationPrompt(input);
    if (!output) throw new Error("Quiz generation failed.");
    return output;
  }
);

// 3. Mind Map Generation Flow
const mindMapPrompt = ai.definePrompt({
    name: 'mindMapPrompt',
    input: {schema: DocumentContextSchema},
    output: {schema: MindMapNodeSchema},
    prompt: `Based ONLY on the provided document text, generate a hierarchical mind map. Identify the central theme of the document as the root node. Then, extract the main topics and sub-topics to build out the branches. The mind map must accurately represent the structure and key concepts present in the text. The output should be a nested JSON object with a 'title' for the central idea and a 'children' array for its sub-topics. Each sub-topic can also have its own 'children'.

Document Text:
{{{documentText}}}`
});

const mindMapFlow = ai.defineFlow(
  {
    name: 'mindMapFlow',
    inputSchema: DocumentContextSchema,
    outputSchema: MindMapNodeSchema,
  },
  async (input) => {
    const {output} = await mindMapPrompt(input);
    if (!output) throw new Error("Mind map generation failed.");
    return output;
  }
);
