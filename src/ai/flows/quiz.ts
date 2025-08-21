'use server';
/**
 * @fileOverview A flow for generating quizzes.
 *
 * - generateQuiz - A function that generates a quiz based on a topic and context.
 * - GenerateQuizInput - The input type for the generateQuiz function.
 * - Quiz - The output type for the generateQuiz function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuizInputSchema = z.object({
  topic: z.string().describe('The main topic for the quiz.'),
  context: z.string().describe('The context or text content to base the quiz on.'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).describe('An array of 4 multiple-choice options.'),
  correctAnswerIndex: z.number().describe('The 0-based index of the correct answer in the options array.'),
});

const QuizSchema = z.object({
  questions: z
    .array(QuizQuestionSchema)
    .describe('An array of 10 quiz questions.'),
});
export type Quiz = z.infer<typeof QuizSchema>;

export async function generateQuiz(input: GenerateQuizInput): Promise<Quiz> {
  return generateQuizFlow(input);
}

const quizPrompt = ai.definePrompt({
  name: 'quizPrompt',
  input: {schema: GenerateQuizInputSchema},
  output: {schema: QuizSchema},
  prompt: `You are an expert educator. Based on the provided topic and context, generate a 10-question multiple-choice quiz. Each question must have exactly 4 options.

Topic: {{{topic}}}

Context:
{{{context}}}
`,
});

const generateQuizFlow = ai.defineFlow(
  {
    name: 'generateQuizFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: QuizSchema,
  },
  async (input) => {
    const {output} = await quizPrompt(input);
    if (!output) {
        throw new Error("Failed to generate quiz.");
    }
    return output;
  }
);
