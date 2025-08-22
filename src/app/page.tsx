
"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { LoaderCircle, Send, Bot, User, BrainCircuit } from "lucide-react";
import { historyChat, HistoryChatInput } from "@/ai/flows/history-chat";
import ReactMarkdown from "react-markdown";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from 'next/link';

type Message = {
  role: 'user' | 'model';
  content: string;
};

type HistoryItem = {
  type: 'question' | 'upload';
  content: string;
  timestamp: string;
  id?: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [documentContext, setDocumentContext] = useState("");

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    // Scroll to the bottom when messages change
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

   useEffect(() => {
    if (isClient) {
      const storedGuides = localStorage.getItem('studyGuides');
      if (storedGuides) {
          try {
              const guides = JSON.parse(storedGuides);
              // Create a combined context from all summaries
              const allSummaries = Object.values(guides).map((guide: any) => guide.summary).join("\n\n---\n\n");
              setDocumentContext(allSummaries);
          } catch (e) {
              console.error("Failed to parse study guides from local storage", e);
          }
      }
    }
  }, [isClient]);

  const saveQuestionToHistory = (question: string) => {
     if (!isClient) return;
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
    if (!input.trim() || isLoading) return;

    const newUserMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, newUserMessage]);
    setInput("");
    setIsLoading(true);

    try {
        const chatInput: HistoryChatInput = {
            history: messages,
            prompt: input,
            context: documentContext,
        };
        
      const response = await historyChat(chatInput);
      
      setMessages((prev) => [...prev, { role: "model", content: response }]);
      saveQuestionToHistory(input);

    } catch (error) {
      console.error("Error fetching chat response:", error);
      setMessages((prev) => [
        ...prev,
        { role: "model", content: "Sorry, I encountered an error. Please try again." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!isClient) {
    return (
        <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
            <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
        </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col p-4 md:p-6 h-[calc(100vh_-_65px)]">
         <div className="flex justify-end mb-4">
            <Button asChild>
                <Link href="/chat">
                    <BrainCircuit className="mr-2" />
                    Generate Quiz
                </Link>
            </Button>
        </div>
      <Card className="flex-grow flex flex-col">
        <CardContent className="flex-grow p-4 flex flex-col">
          <ScrollArea className="flex-grow mb-4 pr-4" ref={scrollAreaRef}>
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground pt-10">
                    <Bot className="h-12 w-12 mx-auto mb-2" />
                    <h2 className="text-lg font-semibold">Welcome to StudyAI</h2>
                    <p>Ask me anything, or create notes from your documents.</p>
                </div>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex items-start gap-3",
                      message.role === "user" ? "justify-end" : ""
                    )}
                  >
                    {message.role === "model" && <Bot className="h-6 w-6 text-primary flex-shrink-0" />}
                    <div
                      className={cn(
                        "p-3 rounded-lg max-w-[85%]",
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      )}
                    >
                      <ReactMarkdown className="prose prose-sm dark:prose-invert max-w-none">
                        {message.content}
                      </ReactMarkdown>
                    </div>
                     {message.role === "user" && <User className="h-6 w-6 text-primary flex-shrink-0" />}
                  </div>
                ))
              )}
                {isLoading && (
                     <div className="flex items-start gap-3">
                        <Bot className="h-6 w-6 text-primary flex-shrink-0" />
                        <div className="p-3 rounded-lg bg-muted">
                            <LoaderCircle className="h-5 w-5 animate-spin" />
                        </div>
                    </div>
                )}
            </div>
          </ScrollArea>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question or ask me to create notes..."
              disabled={isLoading}
              className="flex-grow"
            />
            <Button type="submit" disabled={isLoading || !input.trim()}>
              {isLoading ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <Send />
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
