
'use server';
/**
 * @fileOverview A flow for generating PDF documents and saving them to Firebase Storage.
 * 
 * - generatePdf - Generates a PDF from text content, uploads it, and returns the public URL.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { jsPDF } from "jspdf";
import { initializeAdminApp, getAdminAuth, getAdminStorage } from '@/lib/firebase-admin';

// Initialize Firebase Admin SDK
const adminApp = initializeAdminApp();
const storage = getAdminStorage(adminApp);


export async function generatePdf(text: string): Promise<string> {
    return pdfFlow(text);
}

const pdfFlow = ai.defineFlow(
  {
    name: 'pdfFlow',
    inputSchema: z.string().describe("The text content to be converted into a PDF."),
    outputSchema: z.string().describe("The public URL of the generated PDF in Firebase Storage."),
  },
  async (text) => {
    const doc = new jsPDF();
    
    // Add text to the PDF. The `splitTextToSize` method helps with word wrapping.
    const lines = doc.splitTextToSize(text, 180); // 180 is the max width in mm
    doc.text(lines, 10, 10);
    
    // Get the PDF as a buffer
    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));

    // Upload to Firebase Storage
    const bucket = storage.bucket();
    const fileName = `pdfs/${Date.now()}.pdf`;
    const file = bucket.file(fileName);

    await file.save(pdfBuffer, {
        metadata: {
            contentType: 'application/pdf',
        },
    });

    // Make the file public and get the URL
    await file.makePublic();
    
    return file.publicUrl();
  }
);
