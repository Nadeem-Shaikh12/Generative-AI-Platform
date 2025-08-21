import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, ClipboardCheck, BrainCircuit } from 'lucide-react';

export default function StudyPage({ params }: { params: { id: string } }) {
  return (
    <main className="flex-1 p-4 md:p-6">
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
            <CardContent>
              <p>AI-generated summary will appear here.</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="quiz">
          <Card>
            <CardHeader>
              <CardTitle>Quiz</CardTitle>
            </CardHeader>
            <CardContent>
              <p>AI-generated quiz questions will appear here.</p>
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
