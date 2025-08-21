"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, LoaderCircle, Bot, BrainCircuit, BookOpen } from 'lucide-react';
import { chat } from "@/ai/flows/chat";
import { generateQuiz, Quiz } from "@/ai/flows/quiz";
import ReactMarkdown from "react-markdown";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type QuestionResult = 'unanswered' | 'correct' | 'incorrect';

export default function Home() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [questionResults, setQuestionResults] = useState<Record<number, QuestionResult>>({});

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query) return;

    setIsLoading(true);
    setResponse("");
    setQuiz(null);
    setSelectedAnswers({});
    setQuestionResults({});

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
    if (!response) return;
    setIsGeneratingQuiz(true);
    setQuiz(null);
    setSelectedAnswers({});
    setQuestionResults({});

    try {
      const quizResult = await generateQuiz({ topic: query, context: response });
      setQuiz(quizResult);
      // Initialize results state
      const initialResults: Record<number, QuestionResult> = {};
      quizResult.questions.forEach((_, index) => {
        initialResults[index] = 'unanswered';
      });
      setQuestionResults(initialResults);
    } catch (error) {
      console.error("Error generating quiz:", error);
      // You might want to show a toast or an error message to the user
    }
    setIsGeneratingQuiz(false);
  };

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
    <main className="flex flex-col h-[calc(100vh-4rem)] w-full">
      <div className="flex-grow overflow-y-auto">
        <div className="w-full max-w-2xl mx-auto p-4 md:p-6">
            {isLoading || response || isGeneratingQuiz ? (
              <div className="space-y-6">
                {(isLoading || response) && (
                  <Card>
                    <CardContent className="p-6">
                      {isLoading && !response && (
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
                    <Button onClick={handleGenerateQuiz} disabled={isGeneratingQuiz || !response}>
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
                              {questionResults[index] === 'incorrect' && <p className="mt-2 text-sm text-red-600 font-bold">Incorrect. Try again or check the correct answer.</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <div className="flex h-[calc(100vh-12rem)] flex-col items-center justify-center text-center">
                <BookOpen className="h-16 w-16 text-muted-foreground" />
                <h2 className="mt-4 text-2xl font-semibold">Start Learning</h2>
                <p className="mt-2 text-muted-foreground">Ask anything to begin your study session.</p>
              </div>
            )}
        </div>
      </div>
      <div className="w-full max-w-2xl mx-auto p-4 md:p-6 border-t bg-background">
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
            {isLoading && !response ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <span>Send</span>
            )}
          </Button>
        </form>
      </div>
    </main>
  );
}
