"use client";

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, File, X, LoaderCircle } from "lucide-react";
import { useRouter } from 'next/navigation';
import { summarizePdf } from '@/ai/flows/summarize';
import { useToast } from '@/hooks/use-toast';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
  });

  const handleGenerate = async () => {
    if (file) {
      setIsLoading(true);
      try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
          const fileDataUri = reader.result as string;
          
          const studyGuide = await summarizePdf({ fileDataUri, fileName: file.name });

          // For now, we'll pass data via session storage as a simple mechanism.
          // A more robust solution would store this in a database.
          sessionStorage.setItem('studyGuide', JSON.stringify(studyGuide));
          
          router.push(`/study/1`);
        };
        reader.onerror = (error) => {
          console.error('Error reading file:', error);
          toast({
            variant: "destructive",
            title: "Error",
            description: "Could not read the uploaded file.",
          });
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error generating study guide:", error);
        toast({
            variant: "destructive",
            title: "Generation Failed",
            description: "The AI failed to generate a study guide. Please try again.",
        });
        setIsLoading(false);
      }
    }
  };

  const removeFile = () => {
    setFile(null);
  }

  return (
    <main className="flex-1 p-4 md:p-6">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Upload Your Study Material</CardTitle>
          <CardDescription>Upload a PDF document to generate a personalized study guide.</CardDescription>
        </CardHeader>
        <CardContent>
          {file ? (
            <div className="flex items-center justify-between p-4 border rounded-md">
              <div className="flex items-center gap-3">
                <File className="h-6 w-6 text-primary" />
                <span>{file.name}</span>
              </div>
              <Button variant="ghost" size="icon" onClick={removeFile}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={`flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-md cursor-pointer transition-colors ${
                isDragActive ? 'border-primary bg-primary/10' : 'border-border'
              }`}
            >
              <input {...getInputProps()} />
              <UploadCloud className="h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-center text-muted-foreground">
                {isDragActive ? 'Drop the file here...' : "Drag 'n' drop a PDF here, or click to select a file"}
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleGenerate} disabled={!file || isLoading} className="w-full">
            {isLoading ? (
              <>
                <LoaderCircle className="animate-spin mr-2" />
                Generating...
              </>
            ) : (
              "Generate Study Guide"
            )}
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
