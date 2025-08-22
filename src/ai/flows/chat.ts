
'use server';
/**
 * @fileOverview A simple chat flow that also generates a quiz.
 *
 * - chat - A function that handles the chat process.
 * - ChatResponse - The output type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';


// Quiz-related Schemas
const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).describe('An array of 4 multiple-choice options.'),
  correctAnswerIndex: z.number().describe('The 0-based index of the correct answer in the options array.'),
});

// Main Chat Response Schema
const ChatResponseSchema = z.object({
    answer: z.string().describe("The conversational answer to the user's question."),
    quiz: z.object({
        questions: z.array(QuizQuestionSchema).describe("An array of 3 quiz questions based on the topic.")
    }).describe("A 3-question multiple-choice quiz related to the question topic.")
});
export type ChatResponse = z.infer<typeof ChatResponseSchema>;


export async function chat(promptText: string): Promise<ChatResponse> {
  return chatFlow(promptText);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: z.string(),
    outputSchema: ChatResponseSchema,
  },
  async (prompt) => {
    const llmResponse = await ai.generate({
      model: googleAI.model('gemini-1.5-pro-latest'),
      prompt: `User question: "${prompt}"`,
      system: `You are an expert educator and AI assistant. Your goal is to answer the user's question clearly and then test their knowledge.

Follow these steps:
1.  Provide a conversational, helpful, and accurate answer to the user's question.
2.  After providing the answer, create a 3-question multiple-choice quiz based on the main topic of the question.
3.  Each quiz question must have exactly 4 options.
4.  Ensure the entire response is in the required JSON format.`,
      output: {
          schema: ChatResponseSchema
      }
    });

    const output = llmResponse.output;
    if (!output) {
        throw new Error("Failed to get a structured response from the AI.");
    }
    return output;
  }
);
