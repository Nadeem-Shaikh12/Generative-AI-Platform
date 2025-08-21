'use server';
/**
 * @fileOverview A chat flow that remembers conversation history.
 *
 * - historyChat - A function that handles the chat process with memory.
 * - HistoryChatInput - The input type for the historyChat function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const HistoryChatInputSchema = z.object({
  history: z.array(MessageSchema),
  prompt: z.string(),
});
export type HistoryChatInput = z.infer<typeof HistoryChatInputSchema>;


export async function historyChat(input: HistoryChatInput): Promise<string> {
  return historyChatFlow(input);
}

const historyChatFlow = ai.defineFlow(
  {
    name: 'historyChatFlow',
    inputSchema: HistoryChatInputSchema,
    outputSchema: z.string(),
  },
  async ({history, prompt}) => {

    const llmResponse = await ai.generate({
      model: googleAI.model('gemini-2.5-pro'),
      history: history,
      prompt: prompt,
      system: `You are a helpful AI assistant. Use the provided chat history to understand the context of the user's request. Assume the current date is Thursday, August 22, 2025.`,
    });

    return llmResponse.text;
  }
);
