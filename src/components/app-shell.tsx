
"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarContent, SidebarHeader, SidebarTrigger} from '@/components/ui/sidebar';
import { Toaster } from "@/components/ui/toaster"
import { LayoutDashboard, Upload, Book, ListTodo, Bot, ClipboardCheck } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { useEffect, useState } from 'react';

const pageTitles: { [key: string]: string } = {
    "/": "Dashboard",
    "/upload": "Upload",
    "/data": "History",
    "/todo": "Todo List",
    "/quiz": "Generative Quizzes",
};

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const getTitle = (path: string) => {
        if (path.startsWith('/study/')) return "Study Guide";
        return pageTitles[path] || "Dashboard";
    }

    if (!isClient) {
        return (
             <main className="flex-1">
                {children}
            </main>
        );
    }

    return (
        <SidebarProvider>
            <Sidebar>
              <SidebarContent>
                <SidebarHeader>
                  <div className="flex items-center gap-2">
                     <Bot className="h-6 w-6 text-primary" />
                    <h1 className="text-lg font-semibold">StudyAI</h1>
                  </div>
                </SidebarHeader>
                <SidebarMenu>
                  <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="Dashboard" isActive={pathname === '/'}>
                        <Link href="/">
                          <LayoutDashboard />
                          <span>Dashboard</span>
                        </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
                   <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="Quizzes" isActive={pathname === '/quiz'}>
                        <Link href="/quiz">
                          <ClipboardCheck />
                          <span>Quizzes</span>
                        </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="Upload" isActive={pathname === '/upload'}>
                        <Link href="/upload">
                          <Upload />
                          <span>Upload</span>
                        </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="History" isActive={pathname === '/data'}>
                        <Link href="/data">
                          <Book />
                          <span>History</span>
                        </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
                   <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="Todo List" isActive={pathname === '/todo'}>
                        <Link href="/todo">
                          <ListTodo />
                          <span>Todo List</span>
                        </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarContent>
            </Sidebar>
            <SidebarInset>
               <header className="flex items-center justify-between p-4 border-b">
                  <div className="flex items-center gap-2">
                    <SidebarTrigger />
                    <h2 className="text-lg font-semibold">{getTitle(pathname)}</h2>
                  </div>
                  <ThemeToggle />
               </header>
              {children}
              <Toaster />
            </SidebarInset>
        </SidebarProvider>
    );
}
