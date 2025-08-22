
"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Book, ListTodo, Upload, HelpCircle, LoaderCircle } from "lucide-react";
import Link from 'next/link';
import { format } from 'date-fns';

type HistoryItem = {
  type: 'question' | 'upload';
  content: string;
  timestamp: string;
  id?: string;
};

export default function Home() {
  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("Student");

  useEffect(() => {
    // Simulate fetching user name and history
    setUsername("Student"); 

    const storedHistory = localStorage.getItem("studyHistory");
    if (storedHistory) {
      const fullHistory = JSON.parse(storedHistory);
      setRecentHistory(fullHistory.slice(0, 5)); // Get latest 5 items
    }
    setLoading(false);
  }, []);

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
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Here's a look at what you've been up to recently.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
                <div className="flex items-center justify-center py-8">
                    <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : recentHistory.length > 0 ? (
              <ul className="space-y-4">
                {recentHistory.map((item, index) => (
                  <li key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {item.type === 'upload' ? <Upload className="h-5 w-5 text-primary" /> : <HelpCircle className="h-5 w-5 text-accent" />}
                      <div>
                        <p className="font-medium">{item.type === 'upload' ? 'Uploaded:' : 'Asked:'}</p>
                        <p className="text-muted-foreground truncate max-w-xs">{item.content}</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-sm text-muted-foreground">{format(new Date(item.timestamp), "MMM dd, yyyy")}</p>
                       {item.type === 'upload' && item.id && (
                           <Button asChild variant="link" size="sm" className="p-0 h-auto">
                             <Link href={`/study/${item.id}`}>View Guide <ArrowRight className="h-4 w-4 ml-1" /></Link>
                           </Button>
                       )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <p>No recent activity found.</p>
                <p className="text-sm">Upload a document or ask a question to get started!</p>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </main>
  );
}
