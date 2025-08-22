
"use client";

import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, File, X, LoaderCircle, Upload } from "lucide-react";
import { useRouter } from 'next/navigation';
import { summarizePdf, StudyGuide } from '@/ai/flows/summarize';
import { useToast } from '@/hooks/use-toast';

type HistoryItem = {
  type: 'question' | 'upload';
  content: string;
  timestamp: string;
  id?: string;
};


export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 
      'application/pdf': ['.pdf'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    multiple: false,
    noClick: true,
    noKeyboard: true,
  });

  const saveUploadToHistory = (fileName: string, guideId: string) => {
     if (!isClient) return;
    const storedHistory = localStorage.getItem("studyHistory");
    const history: HistoryItem[] = storedHistory ? JSON.parse(storedHistory) : [];
    const newHistoryItem: HistoryItem = {
      type: 'upload',
      content: fileName,
      timestamp: new Date().toISOString(),
      id: guideId,
    };
    const updatedHistory = [newHistoryItem, ...history];
    localStorage.setItem("studyHistory", JSON.stringify(updatedHistory));
  };
  
  const saveStudyGuide = (guide: StudyGuide): string => {
      if (!isClient) return '';
      const guideId = `guide_${new Date().getTime()}`;
      const storedGuides = localStorage.getItem("studyGuides");
      const guides = storedGuides ? JSON.parse(storedGuides) : {};
      guides[guideId] = guide;
      localStorage.setItem("studyGuides", JSON.stringify(guides));
      return guideId;
  }

  const handleGenerate = async () => {
    if (file && isClient) {
      setIsLoading(true);
      try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
          const fileDataUri = reader.result as string;
          
          const studyGuide = await summarizePdf({ fileDataUri, fileName: file.name });

          const guideId = saveStudyGuide(studyGuide);
          saveUploadToHistory(file.name, guideId);
          
          router.push(`/study/${guideId}`);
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
          <CardDescription>Upload a PDF, Word, image, or text document to generate a personalized study guide.</CardDescription>
        </CardHeader>
        <CardContent>
           {!isClient ? (
              <div className="flex items-center justify-center p-12">
                  <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
              </div>
           ) : (
            <div {...getRootProps()}>
                <input {...getInputProps()} />
                {file ? (
                <div className="flex items-center justify-between p-4 border rounded-md">
                    <div className="flex items-center gap-3">
                    <File className="h-6 w-6 text-primary" />
                    <span>{file.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={open} aria-label="Upload another file">
                        <Upload className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={removeFile} aria-label="Remove file">
                        <X className="h-4 w-4" />
                    </Button>
                    </div>
                </div>
                ) : (
                <div
                    onClick={open}
                    className={`flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-md cursor-pointer transition-colors ${
                    isDragActive ? 'border-primary bg-primary/10' : 'border-border'
                    }`}
                >
                    <UploadCloud className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-center text-muted-foreground">
                    {isDragActive ? 'Drop the file here...' : "Drag 'n' drop a document here, or click to select a file"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Supported formats: PDF, DOCX, DOC, TXT, PNG, JPG</p>
                </div>
                )}
            </div>
           )}
        </CardContent>
        {isClient && (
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
        )}
      </Card>
    </main>
  );
}
