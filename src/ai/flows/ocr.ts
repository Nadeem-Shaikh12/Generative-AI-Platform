
'use server';
/**
 * @fileOverview A flow for extracting text from documents using OCR.
 * 
 * - extractText - Extracts text from a document file using Tesseract.js.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createWorker } from 'tesseract.js';

// This is a server-side flow, but Tesseract.js runs in a Node.js environment here.
// We are not using a prompt, just a simple flow to encapsulate the OCR logic.
export async function extractText(fileDataUri: string): Promise<string> {
    return ocrFlow(fileDataUri);
}

const ocrFlow = ai.defineFlow(
  {
    name: 'ocrFlow',
    inputSchema: z.string().describe(
      "A document file (PDF, PNG, JPG, etc.), as a data URI."
    ),
    outputSchema: z.string().describe("The extracted text content."),
  },
  async (fileDataUri) => {
    console.log("Starting OCR process...");
    
    // Tesseract.js can accept a Buffer or a path. We can get a buffer from the data URI.
    const buffer = Buffer.from(fileDataUri.split(',')[1], 'base64');
    const worker = await createWorker();
    
    try {
        await worker.load();
        await worker.loadLanguage('eng');
        await worker.initialize('eng');
        const { data: { text } } = await worker.recognize(buffer);
        console.log("OCR process completed successfully.");
        return text;
    } catch (error) {
        console.error("Error during OCR process:", error);
        throw new Error("Failed to extract text from the document using OCR.");
    } finally {
        await worker.terminate();
        console.log("Tesseract worker terminated.");
    }
  }
);
