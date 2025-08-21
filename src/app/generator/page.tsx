import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function GeneratorPage() {
  return (
    <main className="flex-1 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Content Generator</CardTitle>
          <CardDescription>Generate text or images using AI.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="prompt">Your Prompt</Label>
            <Textarea id="prompt" placeholder="e.g., A photo of a cat sitting on a windowsill." />
          </div>
          <div className="h-64 bg-secondary rounded-md flex items-center justify-center">
            <p className="text-muted-foreground">Generated content will appear here</p>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Button>Generate Text</Button>
          <Button variant="secondary">Generate Image</Button>
        </CardFooter>
      </Card>
    </main>
  );
}
