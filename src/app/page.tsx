
"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LoaderCircle, User, Bot, Send } from "lucide-react";
import { chat } from "@/ai/flows/chat";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

type Message = {
    role: 'user' | 'model';
    content: string;
};

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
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
      const newAiMessage: Message = { role: 'model', content: response };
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
    <main className="flex-1 flex flex-col p-4 md:p-6">
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-full max-w-3xl space-y-4">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight">Ask StudyAI Anything</h1>
            <p className="text-muted-foreground mt-2">Your intelligent assistant for learning and discovery.</p>
          </div>

          <div className="flex flex-col h-[60vh] border rounded-lg shadow-sm">
            <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
                <div className="space-y-4">
                {messages.map((message, index) => (
                    <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                    {message.role === 'model' && <Bot className="h-6 w-6 text-primary flex-shrink-0" />}
                    <div className={cn("p-3 rounded-lg max-w-[80%]", message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                        <ReactMarkdown className="prose prose-sm max-w-none">{message.content}</ReactMarkdown>
                    </div>
                    {message.role === 'user' && <User className="h-6 w-6 text-primary flex-shrink-0" />}
                    </div>
                ))}
                {messages.length === 0 && (
                    <div className="text-center text-muted-foreground pt-10">
                        <p>Ask a question to start the conversation.</p>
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
                  {loading ? <LoaderCircle className="animate-spin" /> : <Send />}
                  </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
