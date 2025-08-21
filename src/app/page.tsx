"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search, LoaderCircle, Bot, BrainCircuit } from 'lucide-react';
import { chat } from "@/ai/flows/chat";
import { generateQuiz, Quiz } from "@/ai/flows/quiz";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query) return;

    setIsLoading(true);
    setResponse("");
    setQuiz(null);

    try {
      const result = await chat(query);
      setResponse(result);
    } catch (error) {
      console.error("Error fetching chat response:", error);
      setResponse("Sorry, I encountered an error. Please try again.");
    }

    setIsLoading(false);
  };
  
  const handleGenerateQuiz = async () => {
    setIsGeneratingQuiz(true);
    setQuiz(null);
    try {
      const quizResult = await generateQuiz({ topic: query, context: response });
      setQuiz(quizResult);
    } catch (error) {
      console.error("Error generating quiz:", error);
      // You might want to show a toast or an error message to the user
    }
    setIsGeneratingQuiz(false);
  };

  return (
    <main className="flex-1 p-4 md:p-6 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-6">
        <form onSubmit={handleSubmit} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Ask me anything..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 py-6 text-base"
            disabled={isLoading}
          />
          <Button
            type="submit"
            className="absolute right-3 top-1/2 -translate-y-1/2"
            size="sm"
            disabled={isLoading || !query}
          >
            {isLoading ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <span>Send</span>
            )}
          </Button>
        </form>

        {(isLoading || response) && (
          <Card>
            <CardContent className="p-6">
              {isLoading && (
                <div className="flex items-center justify-center">
                  <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
                </div>
              )}
              {response && (
                <div className="flex items-start gap-4">
                  <Bot className="h-6 w-6 text-primary" />
                  <div className="prose prose-sm max-w-none text-foreground">
                    <ReactMarkdown>{response}</ReactMarkdown>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {response && !isLoading && (
          <div className="flex justify-end">
            <Button onClick={handleGenerateQuiz} disabled={isGeneratingQuiz}>
              {isGeneratingQuiz ? (
                <>
                  <LoaderCircle className="animate-spin mr-2" />
                  Generating Quiz...
                </>
              ) : (
                <>
                  <BrainCircuit className="mr-2" />
                  Generate Quiz
                </>
              )}
            </Button>
          </div>
        )}
        
        {isGeneratingQuiz && (
            <div className="flex items-center justify-center pt-10">
                <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
                 <p className="ml-4 text-muted-foreground">Generating your quiz...</p>
            </div>
        )}

        {quiz && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Quiz on: {query}</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {quiz.questions.map((q, index) => (
                  <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger>
                      {index + 1}. {q.question}
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-2 pl-4">
                        {q.options.map((option, i) => (
                          <li key={i} className={i === q.correctAnswerIndex ? 'font-bold text-primary' : ''}>
                            {option} {i === q.correctAnswerIndex ? '(Correct Answer)' : ''}
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
