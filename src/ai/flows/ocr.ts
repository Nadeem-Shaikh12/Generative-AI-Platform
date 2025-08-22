'use server';
import {ai} from '@/ai/genkit';
import {Task, createWorker} from 'tesseract.js';
import {z} from 'zod';

const DocumentSchema = z.object({
  url: z
    .string()
    .describe('A data URI of a document, must start with `data:`'),
  filename: z.string().describe('The name of the document.'),
});

const ExtractTextResponseSchema = z.object({
  text: z.string().describe('The extracted text of the document.'),
});

export const extractTextFlow = ai.defineFlow(
  {
    name: 'extractText',
    inputSchema: DocumentSchema,
    outputSchema: ExtractTextResponseSchema,
  },
  async ({url}) => {
    // Tesseract.js only runs in the browser, so we need to run it in a
    // different environment.
    const worker = await createWorker();
    const ret = await worker.recognize(url);
    await worker.terminate();
    return {text: ret.data.text};
  }
);

export async function extractText(dataUri: string): Promise<string> {
  const result = await extractTextFlow({url: dataUri, filename: 'upload'});
  return result.text;
}
