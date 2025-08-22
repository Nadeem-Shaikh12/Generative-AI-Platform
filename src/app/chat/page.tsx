
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoaderCircle, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { generateQuiz, type Quiz } from "@/ai/flows/quiz";

type QuestionResult = 'unanswered' | 'correct' | 'incorrect';

function QuizComponent({ quiz, topic }: { quiz: Quiz, topic: string }) {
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

    const isCorrectAnswer = optionIndex === quiz.questions[questionIndex].correctAnswerIndex;
    const isSelectedAnswer = optionIndex === selectedAnswers[questionIndex];

    if (isCorrectAnswer) return 'text-green-600 font-bold';
    if (isSelectedAnswer && result === 'incorrect') return 'text-red-600 line-through';
    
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
              <div className="mt-4 flex items-center gap-4">
                <Button onClick={() => checkAnswer(index)} disabled={selectedAnswers[index] === undefined || questionResults[index] !== 'unanswered'}>
                    Check Answer
                </Button>
                {questionResults[index] === 'correct' && <div className="flex items-center text-green-600 font-bold"><CheckCircle2 className="mr-2" /> Correct!</div>}
                {questionResults[index] === 'incorrect' && <div className="flex items-center text-red-600 font-bold"><XCircle className="mr-2" /> Incorrect.</div>}
              </div>
            </div>
          ))}
        </CardContent>
     </Card>
  )
}

export default function ChatPage() {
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
                <CardDescription>Enter a topic or question below, and StudyAI will create a 10-question multiple-choice quiz based on it.</CardDescription>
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
