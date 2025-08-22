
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
import { generatePdf } from './pdf';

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

    // Check if the user wants to convert to PDF
    if (prompt.toLowerCase().includes('convert to pdf') || prompt.toLowerCase().includes('create pdf')) {
      const lastModelMessage = history.slice().reverse().find(m => m.role === 'model');
      if (lastModelMessage) {
        const pdfDataUri = await generatePdf(lastModelMessage.content);
        return `pdf:${pdfDataUri}`; // Prefix to identify PDF response
      } else {
        return "There's nothing to convert to a PDF yet. Please ask for notes first.";
      }
    }

    const systemPrompt = `You are StudyBot, an AI-powered study assistant. Your goal is to help users study by answering questions and creating notes.

You have two modes:
1.  **Note-Taking Mode**: If the user explicitly asks you to "create notes", "take notes", or a similar phrase on a topic, you MUST ONLY return clean, well-formatted content in Markdown.
2.  **Conversational Mode**: For any other question or prompt, you should provide a helpful, conversational answer.

**Note-Taking Mode Rules:**
-   When creating notes, ALWAYS organize the content using headings (##), subheadings (###), and bullet points.
-   Do NOT include extra text like “Here are your notes” or “Here is your PDF”.
-   Simply return the structured Markdown notes as clean output.
-   If the content is long, split it into logical sections that would fit on 1–2 PDF pages each.

**General Rules:**
-   When answering questions, prioritize information from the "DOCUMENT CONTEXT" provided below. If the answer isn't in the context, use your general knowledge but mention that the information is not from the provided documents.

DOCUMENT CONTEXT:
---
${context || "No documents have been uploaded yet."}
---
`;

    const llmResponse = await ai.generate({
      model: googleAI.model('gemini-1.5-pro-latest'),
      history: history,
      prompt: prompt,
      system: systemPrompt,
    });

    return llmResponse.text;
  }
);
