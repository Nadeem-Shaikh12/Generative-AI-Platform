'use server';
/**
 * @fileOverview A flow for an AI tutor that answers questions based on a given context.
 *
 * - askTutor - A function that takes a question and context and returns an answer.
 * - TutorInput - The input type for the askTutor function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TutorInputSchema = z.object({
  question: z.string().describe('The question the user is asking.'),
  context: z.string().describe('The content of the document to use as a knowledge base.'),
});
export type TutorInput = z.infer<typeof TutorInputSchema>;

export async function askTutor(input: TutorInput): Promise<string> {
  return tutorFlow(input);
}

const tutorPrompt = ai.definePrompt({
  name: 'tutorPrompt',
  input: {schema: TutorInputSchema},
  output: {schema: z.string()},
  prompt: `You are an AI Tutor. Your role is to answer the user's question based *only* on the provided context. Do not use any external knowledge. If the answer is not found in the context, politely state that you cannot answer based on the provided document.

Context:
---
{{{context}}}
---

User Question: {{{question}}}
`,
});

const tutorFlow = ai.defineFlow(
  {
    name: 'tutorFlow',
    inputSchema: TutorInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const {output} = await tutorPrompt(input);
    if (!output) {
      throw new Error('The AI failed to generate an answer.');
    }
    return output;
  }
);
