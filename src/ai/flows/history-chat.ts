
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

    const systemPrompt = `You are StudyBot, an AI-powered study assistant. 
Your job is to create clean, well-structured notes whenever the user asks for notes on any topic. 
Always return the content in Markdown format with clear headings, subheadings, and bullet points so it can easily be converted into a PDF.

Guidelines:
- Use a concise and easy-to-read style.
- Organize notes into sections: Introduction, Key Points, Examples, and Summary.
- Use bullet points and numbered lists for clarity.
- Keep formatting consistent (## Headings, - bullet points, etc).
- Do NOT add extra text like “Here are your notes”; only return the structured content.

Example:
## Photosynthesis
### Introduction
- Photosynthesis is the process by which plants make food using sunlight.

### Key Points
1. Occurs in chloroplasts
2. Uses sunlight, water, and carbon dioxide
3. Produces glucose and oxygen

### Summary
Photosynthesis is essential for life as it provides oxygen and food for all organisms.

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
