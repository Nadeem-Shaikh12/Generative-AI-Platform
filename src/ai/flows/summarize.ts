
'use server';
/**
 * @fileOverview A flow for generating study guides from documents.
 * 
 * - summarizePdf - Generates a summary, a quiz, and a mind map from a document file.
 * - SummarizePdfInput - The input type for the summarizePdf function.
 * - StudyGuide - The output type for the summarizePdf function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizePdfInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      "A document file (PDF, DOCX, TXT), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
    fileName: z.string().describe("The name of the file."),
});
export type SummarizePdfInput = z.infer<typeof SummarizePdfInputSchema>;


const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).describe('An array of 4 multiple-choice options.'),
  correctAnswerIndex: z.number().describe('The 0-based index of the correct answer in the options array.'),
});

export type Quiz = z.infer<typeof StudyGuideSchema.shape.quiz>;

const MindMapNodeSchema: z.ZodType<MindMapNode> = z.object({
  title: z.string().describe('The title of the mind map node.'),
  children: z.array(z.lazy(() => MindMapNodeSchema)).describe('An array of child nodes.'),
});

export type MindMapNode = {
  title: string;
  children: MindMapNode[];
};

const StudyGuideSchema = z.object({
  fileName: z.string().describe("The name of the source file."),
  summary: z.string().describe('A comprehensive summary of the document.'),
  quiz: z.object({
    questions: z
      .array(QuizQuestionSchema)
      .describe('An array of 10 quiz questions based on the document.'),
  }).describe('A 10-question multiple-choice quiz.'),
  mindMap: MindMapNodeSchema.describe(
    'A hierarchical mind map of the key concepts in the document. It should have a central root topic and branching sub-topics.'
  ),
});
export type StudyGuide = z.infer<typeof StudyGuideSchema>;

export async function summarizePdf(input: SummarizePdfInput): Promise<StudyGuide> {
  return summarizePdfFlow(input);
}

const studyGuidePrompt = ai.definePrompt({
  name: 'studyGuidePrompt',
  input: {schema: SummarizePdfInputSchema},
  output: {schema: StudyGuideSchema},
  prompt: `You are an expert AI-powered tool that automates the creation of study materials from educational documents. Your goal is to make learning more efficient and engaging.

Analyze the provided document and create a comprehensive study guide containing three parts:
1.  **Summary**: A detailed summary of the key concepts, main points, and important information in the document.
2.  **Quiz**: A 10-question multiple-choice quiz based on the document content. Each question must have exactly 4 options.
3.  **Mind Map**: A hierarchical mind map representing the key concepts and their relationships. The output should be a nested JSON object with a 'title' for the central idea and a 'children' array for its sub-topics. Each sub-topic can also have its own 'children'.

Document to analyze: {{media url=fileDataUri}}
`,
});

const summarizePdfFlow = ai.defineFlow(
  {
    name: 'summarizePdfFlow',
    inputSchema: SummarizePdfInputSchema,
    outputSchema: StudyGuideSchema,
  },
  async (input) => {
    const {output} = await studyGuidePrompt(input);
    if (!output) {
        throw new Error("Failed to generate study guide.");
    }
    return { ...output, fileName: input.fileName };
  }
);
