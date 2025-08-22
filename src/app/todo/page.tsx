
"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, ListChecks, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Todo = {
  id: number;
  text: string;
  completed: boolean;
};

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  useEffect(() => {
    if (isClient) {
      const storedTodos = localStorage.getItem("todos");
      if (storedTodos) {
        try {
          setTodos(JSON.parse(storedTodos));
        } catch (e) {
          console.error("Failed to parse todos from localStorage", e);
          setTodos([]);
        }
      }
      setLoading(false);
    }
  }, [isClient]);

  useEffect(() => {
    if(isClient && !loading) {
      localStorage.setItem("todos", JSON.stringify(todos));
    }
  }, [todos, loading, isClient]);

  const handleAddTodo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newTodo.trim() === "") return;
    setTodos([
      ...todos,
      { id: Date.now(), text: newTodo, completed: false },
    ]);
    setNewTodo("");
  };

  const toggleTodo = (id: number) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };
  
  const completedCount = todos.filter(t => t.completed).length;
  const totalCount = todos.length;

  return (
    <main className="flex-1 p-4 md:p-6">
      <Card className="w-full max-w-xl mx-auto">
        <CardHeader>
          <CardTitle>My Todo List</CardTitle>
          <CardDescription>Keep track of your study tasks and goals.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddTodo} className="flex gap-2 mb-4">
            <Input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="e.g., Review Chapter 4"
            />
            <Button type="submit">Add Task</Button>
          </form>
           {loading || !isClient ? (
             <div className="flex items-center justify-center py-8">
                <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
             </div>
           ) : (
            <div className="space-y-2">
              {todos.length > 0 ? (
                todos.map((todo) => (
                  <div key={todo.id} className="flex items-center gap-3 p-2 border rounded-md hover:bg-muted/50">
                    <Checkbox
                      id={`todo-${todo.id}`}
                      checked={todo.completed}
                      onCheckedChange={() => toggleTodo(todo.id)}
                    />
                    <label htmlFor={`todo-${todo.id}`} className={cn("flex-1 cursor-pointer", todo.completed && "line-through text-muted-foreground")}>
                      {todo.text}
                    </label>
                    <Button variant="ghost" size="icon" onClick={() => deleteTodo(todo.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              ) : (
                  <div className="text-center text-muted-foreground py-8">
                      <ListChecks className="h-12 w-12 mx-auto mb-2" />
                      <p>Your todo list is empty.</p>
                      <p>Add a task to get started!</p>
                  </div>
              )}
            </div>
           )}
        </CardContent>
        <CardFooter>
            {!loading && isClient && (
                 <p className="text-sm text-muted-foreground">
                    {completedCount} of {totalCount} tasks completed.
                </p>
            )}
        </CardFooter>
      </Card>
    </main>
  );
}
