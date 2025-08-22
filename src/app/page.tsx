
"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LoaderCircle, User, Bot, Send } from "lucide-react";
import { chat, type ChatResponse } from "@/ai/flows/chat";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";


type Message = {
    role: 'user' | 'model';
    content: string;
    quiz?: ChatResponse['quiz'];
};

type QuestionResult = 'unanswered' | 'correct' | 'incorrect';

function QuizComponent({ quiz }: { quiz: ChatResponse['quiz'] }) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [results, setResults] = useState<Record<number, QuestionResult>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleAnswerChange = (questionIndex: number, optionIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: optionIndex,
    }));
  };
  
  const checkAnswers = () => {
    const newResults: Record<number, QuestionResult> = {};
    quiz.questions.forEach((q, index) => {
      const isCorrect = selectedAnswers[index] === q.correctAnswerIndex;
      newResults[index] = isCorrect ? 'correct' : 'incorrect';
    });
    setResults(newResults);
    setSubmitted(true);
  };

  const getOptionClassName = (questionIndex: number, optionIndex: number) => {
    if (!submitted) return '';

    const isCorrectAnswer = optionIndex === quiz.questions[questionIndex].correctAnswerIndex;
    const isSelectedAnswer = optionIndex === selectedAnswers[questionIndex];

    if (isCorrectAnswer) return 'text-green-600 font-bold';
    if (isSelectedAnswer && results[questionIndex] === 'incorrect') return 'text-red-600 line-through';
    
    return '';
  };


  return (
     <Card className="mt-4 bg-secondary/50">
        <CardHeader>
            <CardTitle>Test Your Knowledge</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {quiz.questions.map((q, index) => (
            <div key={index} className="p-4 border rounded-lg bg-background">
              <p className="font-semibold mb-4">{index + 1}. {q.question}</p>
              <RadioGroup 
                value={selectedAnswers[index]?.toString()} 
                onValueChange={(value) => handleAnswerChange(index, parseInt(value))}
                disabled={submitted}
              >
                <div className="space-y-2">
                  {q.options.map((option, i) => (
                    <div key={i} className="flex items-center space-x-2">
                       <RadioGroupItem value={i.toString()} id={`q${index}-o${i}`} />
                       <Label htmlFor={`q${index}-o${i}`} className={cn("cursor-pointer", getOptionClassName(index, i))}>
                        {option}
                        {submitted && i === q.correctAnswerIndex && <span className="font-bold ml-2">(Correct)</span>}
                       </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>
          ))}
          {!submitted && (
            <Button onClick={checkAnswers} disabled={Object.keys(selectedAnswers).length !== quiz.questions.length}>
                Check Answers
            </Button>
          )}
           {submitted && (
            <div className="text-center font-bold">
              You got {Object.values(results).filter(r => r === 'correct').length} out of {quiz.questions.length} correct!
            </div>
          )}
        </CardContent>
     </Card>
  )
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div');
        if(viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);


  const handleSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    const newUserMessage: Message = { role: 'user', content: prompt };
    setMessages(prev => [...prev, newUserMessage]);
    const currentPrompt = prompt;
    setPrompt("");
    setLoading(true);

    try {
      const response = await chat(currentPrompt);
      const newAiMessage: Message = { role: 'model', content: response.answer, quiz: response.quiz };
      setMessages(prev => [...prev, newAiMessage]);
    } catch (error) {
      console.error("Error fetching AI response:", error);
      const errorMessage: Message = { role: 'model', content: "Sorry, something went wrong. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col p-4 md:p-6 justify-center items-center">
      <div className="w-full max-w-3xl">
        {messages.length === 0 ? (
           <div className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tight">Ask StudyAI Anything</h1>
            <p className="text-muted-foreground mt-2">Your intelligent assistant for learning and discovery.</p>
          </div>
        ) : <div className="h-8"/>}

        <div className="flex flex-col h-[70vh] border rounded-lg shadow-sm">
            <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
                <div className="space-y-4">
                {messages.map((message, index) => (
                    <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                    {message.role === 'model' && <Bot className="h-6 w-6 text-primary flex-shrink-0" />}
                    <div className={cn("p-3 rounded-lg max-w-[85%]", message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                        <ReactMarkdown className="prose prose-sm max-w-none">{message.content}</ReactMarkdown>
                        {message.role === 'model' && message.quiz && (
                           <QuizComponent quiz={message.quiz} />
                        )}
                    </div>
                    {message.role === 'user' && <User className="h-6 w-6 text-primary flex-shrink-0" />}
                    </div>
                ))}
                {loading && (
                    <div className="flex items-start gap-3">
                        <Bot className="h-6 w-6 text-primary flex-shrink-0" />
                        <div className="p-3 rounded-lg bg-muted">
                            <LoaderCircle className="animate-spin" />
                        </div>
                    </div>
                )}
                </div>
            </ScrollArea>
            <div className="p-4 border-t">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="What is the powerhouse of the cell?"
                disabled={loading}
                className="text-base"
                />
                <Button type="submit" disabled={loading || !prompt.trim()} size="lg">
                 <Send />
                </Button>
            </form>
            </div>
        </div>
      </div>
    </main>
  );
}
