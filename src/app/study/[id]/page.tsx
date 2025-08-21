
"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, ClipboardCheck, BrainCircuit, LoaderCircle, Bot, User, Send, FlipHorizontal, Check, RotateCcw } from 'lucide-react';
import type { StudyGuide, Quiz, Flashcard } from "@/ai/flows/summarize";
import { askTutor } from "@/ai/flows/tutor";
import ReactMarkdown from "react-markdown";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

type QuestionResult = 'unanswered' | 'correct' | 'incorrect';
type TutorMessage = {
  role: 'user' | 'model';
  content: string;
};
type FlashcardStatus = 'unseen' | 'review' | 'got-it';


function FlashcardComponent({ flashcards }: { flashcards: Flashcard[] }) {
    const [flipped, setFlipped] = useState<Record<number, boolean>>({});
    const [statuses, setStatuses] = useState<Record<number, FlashcardStatus>>({});

     useEffect(() => {
        const initialStatuses: Record<number, FlashcardStatus> = {};
        flashcards.forEach((_, index) => {
            initialStatuses[index] = 'unseen';
        });
        setStatuses(initialStatuses);
    }, [flashcards]);

    const toggleFlip = (index: number) => {
        setFlipped(prev => ({...prev, [index]: !prev[index]}));
    };

    const handleStatusChange = (index: number, status: 'review' | 'got-it') => {
        setStatuses(prev => ({...prev, [index]: status}));
    };

    const getCardClassName = (index: number) => {
        switch (statuses[index]) {
            case 'got-it':
                return 'border-green-500';
            case 'review':
                return 'border-yellow-500';
            default:
                return '';
        }
    };


    return (
        <>
            <Carousel className="w-full max-w-lg mx-auto">
                <CarouselContent>
                    {flashcards.map((card, index) => (
                        <CarouselItem key={index}>
                            <div className="p-1">
                                <div className="perspective-1000 h-64" onClick={() => toggleFlip(index)}>
                                    <div
                                        className={cn(
                                            "relative w-full h-full transform-style-3d transition-transform duration-700 cursor-pointer",
                                            flipped[index] ? 'rotate-y-180' : ''
                                        )}
                                    >
                                        <Card
                                            className={cn(
                                                "absolute w-full h-full backface-hidden flex items-center justify-center text-center p-6 border-2",
                                                getCardClassName(index)
                                            )}
                                        >
                                            <p className="text-xl font-semibold">{card.front}</p>
                                        </Card>
                                        <Card
                                            className={cn(
                                                "absolute w-full h-full backface-hidden flex items-center justify-center text-center p-6 border-2 rotate-y-180",
                                                getCardClassName(index)
                                            )}
                                        >
                                            <p className="text-lg">{card.back}</p>
                                        </Card>
                                    </div>
                                </div>
                                <div className="mt-4 flex justify-center gap-4">
                                    <Button
                                      variant="outline"
                                      onClick={() => handleStatusChange(index, 'review')}
                                      disabled={statuses[index] !== 'unseen'}
                                    >
                                      <RotateCcw className="mr-2 h-4 w-4" /> Need to Review
                                    </Button>
                                    <Button
                                      onClick={() => handleStatusChange(index, 'got-it')}
                                      disabled={statuses[index] !== 'unseen'}
                                      className="bg-green-600 hover:bg-green-700"
                                    >
                                      <Check className="mr-2 h-4 w-4" /> Got It!
                                    </Button>
                                </div>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
            <style jsx>{`
                .perspective-1000 {
                    perspective: 1000px;
                }
                .transform-style-3d {
                    transform-style: preserve-3d;
                }
                .backface-hidden {
                    backface-visibility: hidden;
                    -webkit-backface-visibility: hidden;
                }
                .rotate-y-180 {
                    transform: rotateY(180deg);
                }
            `}</style>
        </>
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


export default function StudyPage({ params }: { params: { id: string } }) {
  const [studyGuide, setStudyGuide] = useState<StudyGuide | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = sessionStorage.getItem('studyGuide');
    if (data) {
      try {
        setStudyGuide(JSON.parse(data));
      } catch (e) {
        console.error("Failed to parse study guide from session storage", e);
      }
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </main>
    );
  }

  if (!studyGuide) {
    return (
      <main className="flex-1 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>No Study Guide Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Please upload a document to generate a new study guide.</p>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="flex-1 p-4 md:p-6">
       <div className="mb-4">
          <h1 className="text-2xl font-bold">Study Guide for: {studyGuide.fileName}</h1>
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
           <TabsTrigger value="flashcards">
            <FlipHorizontal className="mr-2" />
            Flashcards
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
        <TabsContent value="flashcards">
          <Card>
            <CardHeader>
              <CardTitle>Flashcards</CardTitle>
              <CardDescription>Click on a card to flip it. Mark your progress below each card.</CardDescription>
            </CardHeader>
            <CardContent>
              {studyGuide.flashcards && studyGuide.flashcards.length > 0 ? (
                <FlashcardComponent flashcards={studyGuide.flashcards} />
              ) : (
                <p>No flashcards were generated for this document.</p>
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
