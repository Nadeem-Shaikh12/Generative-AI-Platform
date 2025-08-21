"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, ClipboardCheck, BrainCircuit, LoaderCircle } from 'lucide-react';
import type { StudyGuide, Quiz } from "@/ai/flows/summarize";
import ReactMarkdown from "react-markdown";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type QuestionResult = 'unanswered' | 'correct' | 'incorrect';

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
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="summary">
            <FileText className="mr-2" />
            Summary
          </TabsTrigger>
          <TabsTrigger value="quiz">
            <ClipboardCheck className="mr-2" />
            Quiz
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
        <TabsContent value="tutor">
          <Card>
            <CardHeader>
              <CardTitle>AI Tutor</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Interactive AI tutor will be here.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
