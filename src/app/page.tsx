
"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowRight, Book, ListTodo, Upload, Send, LoaderCircle, User, Bot } from "lucide-react";
import Link from 'next/link';
import { chat } from "@/ai/flows/chat";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

type Message = {
    role: 'user' | 'model';
    content: string;
};

export default function Home() {
  const [username, setUsername] = useState("Student");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simulate fetching user name
    setUsername("Student"); 
  }, []);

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
    setPrompt("");
    setLoading(true);

    try {
      const response = await chat(prompt);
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

  const QuickActionCard = ({ title, description, href, icon: Icon }: { title: string, description: string, href: string, icon: React.ElementType }) => (
    <Link href={href} className="block hover:shadow-lg transition-shadow duration-300 rounded-lg">
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-full">
                <Icon className="h-6 w-6 text-primary" />
            </div>
            <div>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </div>
        </CardHeader>
      </Card>
    </Link>
  );

  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {username}!</h1>
          <p className="text-muted-foreground">Ready to dive back into your studies?</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <QuickActionCard 
            title="Upload Document" 
            description="Generate a new study guide." 
            href="/upload" 
            icon={Upload} 
          />
          <QuickActionCard 
            title="View History" 
            description="Review your past activity." 
            href="/data" 
            icon={Book} 
          />
          <QuickActionCard 
            title="Manage Tasks" 
            description="Check your to-do list." 
            href="/todo" 
            icon={ListTodo} 
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Chat with StudyAI</CardTitle>
            <CardDescription>Ask a quick question to get started.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="flex flex-col h-[40vh]">
                <ScrollArea className="flex-grow p-4 border rounded-md" ref={scrollAreaRef}>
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
                            <p>Ask anything to start the conversation.</p>
                        </div>
                    )}
                    </div>
                </ScrollArea>
                <form onSubmit={handleSendMessage} className="mt-4 flex items-center gap-2">
                    <Input
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ask a question..."
                    disabled={loading}
                    />
                    <Button type="submit" disabled={loading || !prompt.trim()}>
                    {loading ? <LoaderCircle className="animate-spin" /> : <Send />}
                    </Button>
                </form>
            </div>
          </CardContent>
        </Card>

      </div>
    </main>
  );
}
