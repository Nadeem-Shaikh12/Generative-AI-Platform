
'use server';
/**
 * @fileOverview A flow for generating quizzes from a given topic.
 *
 * - generateQuiz - Generates a quiz from a topic.
 * - Quiz - The output type for the generateQuiz function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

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

const quizGenerationPrompt = ai.definePrompt({
    name: 'quizGenerationPrompt',
    input: { schema: z.string() },
    output: { schema: QuizSchema },
    prompt: `You are an expert educator. Your task is to generate a 10-question multiple-choice quiz based ONLY on the user's input topic provided below. Do not use any other knowledge. Each question must have exactly 4 options.

User Input Topic:
---
{{{input}}}
---`,
});


export async function generateQuiz(topic: string): Promise<Quiz> {
  const quizResult = await quizGenerationPrompt(topic);
  const quiz = quizResult.output;
  
  if (!quiz) {
    throw new Error("Failed to generate the quiz.");
  }
  return quiz;
}
