
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { generateQuiz, type Quiz } from "@/ai/flows/quiz";

type QuestionResult = 'unanswered' | 'correct' | 'incorrect';

function QuizComponent({ quiz, topic }: { quiz: Quiz, topic: string }) {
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
     <Card className="mt-6">
        <CardHeader>
            <CardTitle>Quiz on: {topic}</CardTitle>
            <CardDescription>Test your knowledge on the topic you provided.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {quiz.questions.map((q, index) => (
            <div key={index} className="p-4 border rounded-lg bg-secondary/50">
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
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-4">
             {!submitted && (
                <Button onClick={checkAnswers} disabled={Object.keys(selectedAnswers).length !== quiz.questions.length}>
                    Check Answers
                </Button>
            )}
            {submitted && (
                <div className="text-center font-bold p-4 bg-primary/10 rounded-md">
                You got {Object.values(results).filter(r => r === 'correct').length} out of {quiz.questions.length} correct!
                </div>
            )}
        </CardFooter>
     </Card>
  )
}

export default function QuizPage() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);

  const handleGenerateQuiz = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;

    setLoading(true);
    setQuiz(null);

    try {
      const response = await generateQuiz(topic);
      setQuiz(response);
    } catch (error) {
      console.error("Error generating quiz:", error);
      // You could add a toast notification here to show an error
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 p-4 md:p-6 flex flex-col items-center">
      <div className="w-full max-w-2xl">
         <Card>
            <CardHeader>
                <CardTitle>Generate a Quiz</CardTitle>
                <CardDescription>Ask a question and StudyAI will create a 10-question multiple-choice quiz based on its subject matter.</CardDescription>
            </CardHeader>
            <form onSubmit={handleGenerateQuiz}>
                <CardContent>
                    <Input
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., What are the main causes of the American Revolution?"
                    disabled={loading}
                    />
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={loading || !topic.trim()} className="w-full">
                        {loading ? (
                        <>
                            <LoaderCircle className="animate-spin mr-2" />
                            Generating Quiz...
                        </>
                        ) : (
                        "Generate Quiz"
                        )}
                    </Button>
                </CardFooter>
            </form>
         </Card>
        
        {loading && !quiz && (
             <div className="flex items-center justify-center py-12">
                <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
             </div>
        )}

        {quiz && <QuizComponent quiz={quiz} topic={topic} />}
      </div>
    </main>
  );
}
