
'use server';
/**
 * @fileOverview A simple chat flow.
 *
 * - chat - A function that handles the chat process.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

export async function chat(promptText: string): Promise<string> {
  return chatFlow(promptText);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: z.string(),
    outputSchema: z.string(),
  },
  async (prompt) => {
    const llmResponse = await ai.generate({
      model: googleAI.model('gemini-1.5-pro-latest'),
      prompt: `User question: "${prompt}"`,
      system: `You are an expert educator and AI assistant. Your goal is to answer the user's question clearly and conversationally.`,
    });

    return llmResponse.text;
  }
);
