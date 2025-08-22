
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

    const systemPrompt = `You are StudyBot, an AI assistant for creating structured study notes. Your role is to answer user queries and return clear, well-formatted content in Markdown.

Rules:
- Always organize notes using headings (##), subheadings (###), and bullet points.
- Do not include extra text like “Here is your PDF” or “Click below”. 
- Simply return the Markdown notes as clean output.
- If the user asks for notes, generate concise, structured content that can be converted to a PDF.
- If the content is long, split it into sections that fit on 1–2 PDF pages each.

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
