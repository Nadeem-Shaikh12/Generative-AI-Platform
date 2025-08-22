
"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { HelpCircle, Upload, LoaderCircle } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

type HistoryItem = {
  type: 'question' | 'upload';
  content: string;
  timestamp: string;
  id?: string;
};

export default function DataPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
        const storedHistory = localStorage.getItem("studyHistory");
        if (storedHistory) {
          try {
            setHistory(JSON.parse(storedHistory));
          } catch (e) {
            console.error("Failed to parse history from localStorage", e);
            setHistory([]);
          }
        }
        setLoading(false);
    }
  }, [isClient]);

  return (
    <main className="flex-1 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
          <CardDescription>Your history of questions and uploaded documents.</CardDescription>
        </CardHeader>
        <CardContent>
           {loading || !isClient ? (
             <div className="flex items-center justify-center py-8">
                <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
             </div>
           ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Activity</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.length > 0 ? (
                    history.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {item.type === 'question' ? (
                              <>
                                <HelpCircle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                <span>{item.content}</span>
                              </>
                            ) : (
                              <Link href={`/study/${item.id}`} className="flex items-center gap-2 hover:underline">
                                <Upload className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                <span>{item.content}</span>
                              </Link>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {format(new Date(item.timestamp), "yyyy-MM-dd HH:mm")}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                        <TableCell colSpan={2} className="text-center text-muted-foreground py-8">
                            No history yet. Ask a question or upload a document to get started.
                        </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
           )}
        </CardContent>
      </Card>
    </main>
  );
}
