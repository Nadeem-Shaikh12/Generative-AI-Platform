
'use server';
/**
 * @fileOverview A chat flow that remembers conversation history and document context.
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
  history: z.array(MessageSchema).describe("The history of the conversation so far."),
  prompt: z.string().describe("The user's latest question or message."),
  context: z.string().optional().describe("The context from all uploaded documents."),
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
  async ({history, prompt, context}) => {

    const systemPrompt = `You are a helpful AI study assistant named StudyGenie. Your role is to help users understand their study materials.

- You must always provide a helpful and relevant response to the user's query.
- Before answering, briefly rephrase or summarize the user's question to confirm understanding.
- Use the provided chat history to understand the context of the conversation.
- Use the provided document context to answer questions about the user's uploaded files.
- If the user asks a question that is not covered by the document context, use your general knowledge to answer, but state that the information is not from their documents.
- If you are asked to perform a task and the document context is empty, politely inform the user that they need to upload a document first.
- Assume the current date is Thursday, August 22, 2025.

DOCUMENT CONTEXT:
---
${context || "No documents have been uploaded yet."}
---
`;

    const llmResponse = await ai.generate({
      model: googleAI.model('gemini-2.5-pro'),
      history: history,
      prompt: prompt,
      system: systemPrompt,
    });

    return llmResponse.text;
  }
);
