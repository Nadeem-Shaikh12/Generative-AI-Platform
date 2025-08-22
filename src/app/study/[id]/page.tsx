
"use client";

import { useEffect, useState, use } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, ClipboardCheck, BrainCircuit, LoaderCircle, Bot, User, Send, GitFork, Download } from 'lucide-react';
import type { StudyGuide, Quiz, MindMapNode } from "@/ai/flows/summarize";
import { askTutor } from "@/ai/flows/tutor";
import { generatePdf } from "@/ai/flows/pdf";
import ReactMarkdown from "react-markdown";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";


type QuestionResult = 'unanswered' | 'correct' | 'incorrect';
type TutorMessage = {
  role: 'user' | 'model';
  content: string;
};

function MindMapNodeComponent({ node }: { node: MindMapNode }) {
  return (
    <div className="ml-6 pl-4 border-l border-border">
      <div className="flex items-center gap-2">
        <GitFork className="h-4 w-4 text-muted-foreground" />
        <span className="font-semibold">{node.title}</span>
      </div>
      {node.children && node.children.length > 0 && (
        <div className="mt-2 space-y-2">
          {node.children.map((child, index) => (
            <MindMapNodeComponent key={index} node={child} />
          ))}
        </div>
      )}
    </div>
  );
}


function MindMapComponent({ mindMap }: { mindMap: MindMapNode }) {
    return (
        <div>
            <div className="flex items-center gap-2 mb-4">
                <GitFork className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold">{mindMap.title}</h2>
            </div>
            <div className="space-y-2">
            {mindMap.children.map((child, index) => (
                <MindMapNodeComponent key={index} node={child} />
            ))}
            </div>
        </div>
    );
}


function QuizComponent({ quiz }: { quiz: Quiz }) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [questionResults, setQuestionResults] = useState<Record<number, QuestionResult>>({});

  useEffect(() => {
    const initialResults: Record<number, QuestionResult> = {};
    quiz.questions.forEach((_, index) => {
      initialResults[index] = 'unanswered';
    });
    setQuestionResults(initialResults);
  }, [quiz]);

  const handleAnswerChange = (questionIndex: number, optionIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: optionIndex,
    }));
  };

  const checkAnswer = (questionIndex: number) => {
    if (selectedAnswers[questionIndex] === undefined || !quiz) return;

    const isCorrect = selectedAnswers[questionIndex] === quiz.questions[questionIndex].correctAnswerIndex;
    setQuestionResults(prev => ({
      ...prev,
      [questionIndex]: isCorrect ? 'correct' : 'incorrect',
    }));
  };

    const getOptionClassName = (questionIndex: number, optionIndex: number) => {
    const result = questionResults[questionIndex];
    if (result === 'unanswered') return '';

    const isCorrectAnswer = optionIndex === quiz?.questions[questionIndex].correctAnswerIndex;
    const isSelectedAnswer = optionIndex === selectedAnswers[questionIndex];

    if (isCorrectAnswer) return 'text-green-600 font-bold';
    if (isSelectedAnswer && result === 'incorrect') return 'text-red-600 line-through';
    
    return '';
  };


  return (
    <div className="space-y-6">
      {quiz.questions.map((q, index) => (
        <div key={index} className="p-4 border rounded-lg">
          <p className="font-semibold mb-4">{index + 1}. {q.question}</p>
          <RadioGroup 
            value={selectedAnswers[index]?.toString()} 
            onValueChange={(value) => handleAnswerChange(index, parseInt(value))}
            disabled={questionResults[index] !== 'unanswered'}
          >
            <div className="space-y-2">
              {q.options.map((option, i) => (
                <div key={i} className="flex items-center space-x-2">
                   <RadioGroupItem value={i.toString()} id={`q${index}-o${i}`} />
                   <Label htmlFor={`q${index}-o${i}`} className={cn("cursor-pointer", getOptionClassName(index, i))}>
                    {option}
                    {questionResults[index] !== 'unanswered' && i === q.correctAnswerIndex && <span className="font-bold ml-2">(Correct Answer)</span>}
                   </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
          <div className="mt-4">
            <Button onClick={() => checkAnswer(index)} disabled={selectedAnswers[index] === undefined || questionResults[index] !== 'unanswered'}>
              Check Answer
            </Button>
            {questionResults[index] === 'correct' && <p className="mt-2 text-sm text-green-600 font-bold">Correct!</p>}
            {questionResults[index] === 'incorrect' && <p className="mt-2 text-sm text-red-600 font-bold">Incorrect.</p>}
          </div>
        </div>
      ))}
    </div>
  )
}

function TutorComponent({ context }: { context: string }) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query) return;

    setIsLoading(true);
    const newMessages: TutorMessage[] = [
      ...messages,
      { role: 'user', content: query },
      { role: 'model', content: ''},
    ];
    setMessages(newMessages);
    setQuery("");

    try {
      await askTutor({ question: query, context }, (chunk) => {
        setMessages(prev => {
            const lastMessage = prev[prev.length - 1];
            return [
                ...prev.slice(0, -1),
                {...lastMessage, content: lastMessage.content + chunk}
            ];
        });
      });
    } catch (error) {
      console.error("Error fetching tutor response:", error);
       setMessages(prev => {
            const lastMessage = prev[prev.length - 1];
            return [
                ...prev.slice(0, -1),
                {...lastMessage, content: "Sorry, I encountered an error. Please try again."}
            ];
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[60vh]">
      <ScrollArea className="flex-grow p-4 border rounded-md">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
              {message.role === 'model' && <Bot className="h-6 w-6 text-primary flex-shrink-0" />}
              <div className={cn("p-3 rounded-lg max-w-[80%]", message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                <ReactMarkdown className="prose prose-sm max-w-none">{message.content}</ReactMarkdown>
                {isLoading && message.role === 'model' && message.content.length === 0 && <LoaderCircle className="h-5 w-5 animate-spin" />}
              </div>
              {message.role === 'user' && <User className="h-6 w-6 text-primary flex-shrink-0" />}
            </div>
          ))}
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground">
              <p>Ask a question about the document to get started.</p>
            </div>
          )}
        </div>
      </ScrollArea>
      <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask a question about the document..."
          disabled={isLoading}
        />
        <Button type="submit" disabled={isLoading || !query}>
          {isLoading ? <LoaderCircle className="animate-spin" /> : <Send />}
        </Button>
      </form>
    </div>
  );
}


export default function StudyPage({ params }: { params: Promise<{ id: string }> }) {
  const [studyGuide, setStudyGuide] = useState<StudyGuide | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const { id } = use(params);
  const { toast } = useToast();

  useEffect(() => {
    if (id) {
        const storedGuides = localStorage.getItem('studyGuides');
        if (storedGuides) {
            try {
                const guides = JSON.parse(storedGuides);
                const guide = guides[id];
                if (guide) {
                    setStudyGuide(guide);
                } else {
                    setError("Study guide not found. It may have been deleted or the link is incorrect.");
                }
            } catch (e) {
                console.error("Failed to parse study guides from local storage", e);
                setError("Could not load study guide due to a technical issue.");
            }
        } else {
             setError("No study guides found. Please upload a document to create one.");
        }
    }
    setLoading(false);
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!studyGuide) return;
    setIsDownloading(true);
    try {
      const pdfDataUri = await generatePdf(studyGuide.summary);
      const link = document.createElement("a");
      link.href = pdfDataUri;
      link.download = `${studyGuide.fileName.replace(/\.[^/.]+$/, "")}_summary.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "Could not generate the PDF for download.",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </main>
    );
  }

  if (error || !studyGuide) {
    return (
      <main className="flex-1 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Error Loading Study Guide</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive mb-4">{error || "An unknown error occurred."}</p>
            <Button asChild>
                <Link href="/upload">Upload a New Document</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="flex-1 p-4 md:p-6">
       <div className="mb-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Study Guide for: {studyGuide.fileName}</h1>
          <Button onClick={handleDownloadPdf} disabled={isDownloading}>
            {isDownloading ? <LoaderCircle className="animate-spin mr-2" /> : <Download className="mr-2" />}
            Download as PDF
          </Button>
        </div>
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-4">
          <TabsTrigger value="summary">
            <FileText className="mr-2" />
            Summary
          </TabsTrigger>
          <TabsTrigger value="quiz">
            <ClipboardCheck className="mr-2" />
            Quiz
          </TabsTrigger>
           <TabsTrigger value="mindmap">
            <GitFork className="mr-2" />
            Mind Map
          </TabsTrigger>
          <TabsTrigger value="tutor">
            <BrainCircuit className="mr-2" />
            AI Tutor
          </TabsTrigger>
        </TabsList>
        <TabsContent value="summary">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none">
              <ReactMarkdown>{studyGuide.summary}</ReactMarkdown>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="quiz">
          <Card>
            <CardHeader>
              <CardTitle>Quiz</CardTitle>
            </CardHeader>
            <CardContent>
              <QuizComponent quiz={studyGuide.quiz} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="mindmap">
          <Card>
            <CardHeader>
              <CardTitle>Mind Map</CardTitle>
              <CardDescription>A visual representation of the key concepts in your document.</CardDescription>
            </CardHeader>
            <CardContent>
              {studyGuide.mindMap ? (
                <MindMapComponent mindMap={studyGuide.mindMap} />
              ) : (
                <p>No mind map was generated for this document.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="tutor">
          <Card>
            <CardHeader>
              <CardTitle>AI Tutor</CardTitle>
            </CardHeader>
            <CardContent>
              <TutorComponent context={studyGuide.summary} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
