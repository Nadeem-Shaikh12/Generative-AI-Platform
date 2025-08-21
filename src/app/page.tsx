"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, LoaderCircle, Bot } from 'lucide-react';
import { chat } from "@/ai/flows/chat";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query) return;

    setIsLoading(true);
    setResponse("");

    try {
      const result = await chat(query);
      setResponse(result);
    } catch (error) {
      console.error("Error fetching chat response:", error);
      setResponse("Sorry, I encountered an error. Please try again.");
    }

    setIsLoading(false);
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

        {isLoading && (
          <div className="flex items-center justify-center pt-10">
            <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
          </div>
        )}

        {response && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Bot className="h-6 w-6 text-primary" />
                <div className="prose prose-sm max-w-none text-foreground">
                  <ReactMarkdown>{response}</ReactMarkdown>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
