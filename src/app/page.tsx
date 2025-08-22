
"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, LoaderCircle, Bot, BrainCircuit, BookOpen, User, Sparkles, RefreshCw, Download, FileText } from 'lucide-react';
import { historyChat, HistoryChatInput } from "@/ai/flows/history-chat";
import { generateQuiz, Quiz } from "@/ai/flows/quiz";
import ReactMarkdown from "react-markdown";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { StudyGuide } from "@/ai/flows/summarize";


type QuestionResult = 'unanswered' | 'correct' | 'incorrect';
type Message = {
  role: 'user' | 'model';
  content: string;
};
type HistoryItem = {
  type: 'question' | 'upload';
  content: string;
  timestamp: string;
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [questionResults, setQuestionResults] = useState<Record<number, QuestionResult>>({});
  const [documentContext, setDocumentContext] = useState("");

  useEffect(() => {
    const storedGuides = localStorage.getItem("studyGuides");
    if (storedGuides) {
        try {
            const guides: Record<string, StudyGuide> = JSON.parse(storedGuides);
            const allSummaries = Object.values(guides)
                .map(guide => `Document: ${guide.fileName}\nContent:\n${guide.summary}`)
                .join("\n\n---\n\n");
            setDocumentContext(allSummaries);
        } catch (e) {
            console.error("Failed to parse study guides for context", e);
        }
    }
  }, []);

  const saveQuestionToHistory = (question: string) => {
    const storedHistory = localStorage.getItem("studyHistory");
    const history: HistoryItem[] = storedHistory ? JSON.parse(storedHistory) : [];
    const newHistoryItem: HistoryItem = {
      type: 'question',
      content: question,
      timestamp: new Date().toISOString(),
    };
    const updatedHistory = [newHistoryItem, ...history];
    localStorage.setItem("studyHistory", JSON.stringify(updatedHistory));
  };


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query) return;
    
    saveQuestionToHistory(query);

    setIsLoading(true);
    setQuiz(null);
    setSelectedAnswers({});
    setQuestionResults({});
    const newMessages: Message[] = [...messages, { role: 'user', content: query }];
    setMessages(newMessages);
    setQuery("");

    try {
      const input: HistoryChatInput = {
        history: messages,
        prompt: query,
        context: documentContext
      };
      const result = await historyChat(input);
      setMessages([...newMessages, { role: 'model', content: result }]);
    } catch (error) {
      console.error("Error fetching chat response:", error);
      setMessages([...newMessages, { role: 'model', content: "Sorry, I encountered an error. Please try again." }]);
    }

    setIsLoading(false);
  };
  
  const handleGenerateQuizFromContext = async () => {
    const lastModelMessage = messages.slice().reverse().find(m => m.role === 'model');
    const lastUserMessage = messages.slice().reverse().find(m => m.role === 'user');
    
    if (!lastModelMessage || !lastUserMessage) return;

    setIsGeneratingQuiz(true);
    setQuiz(null);
    setSelectedAnswers({});
    setQuestionResults({});

    try {
      const quizResult = await generateQuiz({ topic: lastUserMessage.content, context: lastModelMessage.content });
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
  
  const handleGenerateQuizFromTopic = async () => {
    if (!query) return;

    setIsGeneratingQuiz(true);
    setQuiz(null);
    setSelectedAnswers({});
    setQuestionResults({});
    const topic = query;
    setQuery("");

    try {
      // We pass an empty context so the AI uses its general knowledge.
      const quizResult = await generateQuiz({ topic: topic, context: "" });
      setQuiz(quizResult);
      // Initialize results state
      const initialResults: Record<number, QuestionResult> = {};
      quizResult.questions.forEach((_, index) => {
        initialResults[index] = 'unanswered';
      });
      setQuestionResults(initialResults);
    } catch (error) {
      console.error("Error generating quiz from topic:", error);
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
  
  const handleRefresh = () => {
    setMessages([]);
    setQuiz(null);
    setSelectedAnswers({});
    setQuestionResults({});
    setQuery("");
  }

  const lastModelMessageContent = messages.slice().reverse().find(m => m.role === 'model')?.content;

  const displayState = messages.length > 0 || isLoading || isGeneratingQuiz || quiz ? 'chat' : 'empty';

  const MessageContent = ({ content }: { content: string }) => {
    if (content.startsWith('pdf:')) {
      const pdfUrl = content.substring(4);
      return (
        <Button asChild>
          <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
            <FileText className="mr-2" />
            View PDF
          </a>
        </Button>
      );
    }
    return <ReactMarkdown>{content}</ReactMarkdown>;
  };

  return (
    <main className="flex flex-col h-[calc(100vh-4rem)] w-full">
      <div className="flex-grow overflow-y-auto">
        <div className="w-full max-w-2xl mx-auto p-4 md:p-6">
            
            {displayState !== 'empty' && (
                <div className="flex justify-end mb-4">
                    <Button variant="ghost" size="icon" onClick={handleRefresh} aria-label="Refresh Dashboard">
                        <RefreshCw className="h-5 w-5" />
                    </Button>
                </div>
            )}

            {displayState === 'empty' && (
              <div className="flex h-[calc(100vh-12rem)] flex-col items-center justify-center text-center">
                <BookOpen className="h-16 w-16 text-muted-foreground" />
                <h2 className="mt-4 text-2xl font-semibold">Start Learning</h2>
                <p className="mt-2 text-muted-foreground">Ask anything or generate a quiz to begin.</p>
              </div>
            )}

            {displayState === 'chat' && (
              <div className="space-y-6">
                {messages.map((message, index) => (
                  <Card key={index} className="rounded-xl">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                          {message.role === 'model' ? <Bot className="h-6 w-6 text-primary" /> : <User className="h-6 w-6 text-primary" />}
                        </div>
                        <div className="flex-grow">
                          <p className="font-semibold text-sm mb-2">
                            {message.role === 'model' ? 'StudyBot' : 'You'}
                          </p>
                          <div className="prose prose-sm max-w-none text-foreground">
                            <MessageContent content={message.content} />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {isLoading && (
                  <Card className="rounded-xl">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-center">
                        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {!isLoading && lastModelMessageContent && !quiz && !lastModelMessageContent.startsWith('pdf:') && (
                  <div className="flex justify-end">
                    <Button onClick={handleGenerateQuizFromContext} disabled={isGeneratingQuiz || !lastModelMessageContent}>
                      {isGeneratingQuiz ? (
                        <>
                          <LoaderCircle className="animate-spin mr-2" />
                          Generating Quiz...
                        </>
                      ) : (
                        <>
                          <BrainCircuit className="mr-2" />
                          Generate Quiz on Conversation
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            )}
                
            {(isGeneratingQuiz && !quiz) && (
                <div className="flex items-center justify-center pt-10">
                    <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
                     <p className="ml-4 text-muted-foreground">Generating your quiz...</p>
                </div>
            )}

            {quiz && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Quiz Time!</CardTitle>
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
                          {questionResults[index] === 'incorrect' && <p className="mt-2 text-sm text-red-600 font-bold">Incorrect. The correct answer is marked in green.</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
        </div>
      </div>
      <div className="w-full max-w-2xl mx-auto p-4 md:p-6 border-t bg-background">
        <form onSubmit={handleSubmit} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Ask me anything or enter a topic for a quiz..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 pr-40 py-6 text-base"
            disabled={isLoading || isGeneratingQuiz}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleGenerateQuizFromTopic}
              disabled={isLoading || isGeneratingQuiz || !query}
            >
              {isGeneratingQuiz ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
              <span>Quiz</span>
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isLoading || isGeneratingQuiz || !query}
            >
              {isLoading ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <span>Send</span>
              )}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
