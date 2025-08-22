
'use server';
/**
 * @fileOverview A flow for generating PDF documents.
 * 
 * - generatePdf - Generates a PDF from text content.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { jsPDF } from "jspdf";

export async function generatePdf(text: string): Promise<string> {
    return pdfFlow(text);
}

const pdfFlow = ai.defineFlow(
  {
    name: 'pdfFlow',
    inputSchema: z.string().describe("The text content to be converted into a PDF."),
    outputSchema: z.string().describe("The generated PDF as a data URI."),
  },
  async (text) => {
    const doc = new jsPDF();
    
    // Add text to the PDF. The `splitTextToSize` method helps with word wrapping.
    const lines = doc.splitTextToSize(text, 180); // 180 is the max width in mm
    doc.text(lines, 10, 10);
    
    // Output the PDF as a data URI
    const pdfDataUri = doc.output('datauristring');
    
    return pdfDataUri;
  }
);
