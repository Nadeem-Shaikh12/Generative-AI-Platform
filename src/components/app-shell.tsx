
"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarContent, SidebarHeader, SidebarTrigger} from '@/components/ui/sidebar';
import { Toaster } from "@/components/ui/toaster"
import { LayoutDashboard, Upload, Book, User, ListTodo, Bot } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';

const publicPaths = ['/login', '/signup'];

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isPublicPath = publicPaths.includes(pathname);

    if (isPublicPath) {
        return (
             <div className="flex flex-col min-h-screen">
                <header className="flex items-center justify-between p-4 border-b">
                    <div className="flex items-center gap-2">
                        <Bot className="h-6 w-6 text-primary" />
                        <h1 className="text-lg font-semibold">StudyAI</h1>
                    </div>
                    <ThemeToggle />
                </header>
                <main className="flex-1 flex flex-col">{children}</main>
            </div>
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
                      <SidebarMenuButton asChild tooltip="Dashboard">
                        <Link href="/">
                          <LayoutDashboard />
                          <span>Dashboard</span>
                        </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="Upload">
                        <Link href="/upload">
                          <Upload />
                          <span>Upload</span>
                        </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="History">
                        <Link href="/data">
                          <Book />
                          <span>History</span>
                        </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
                   <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="Todo List">
                        <Link href="/todo">
                          <ListTodo />
                          <span>Todo List</span>
                        </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="Profile">
                        <Link href="/profile">
                          <User />
                          <span>Profile</span>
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
                    <h2 className="text-lg font-semibold">Dashboard</h2>
                  </div>
                  <ThemeToggle />
               </header>
              {children}
              <Toaster />
            </SidebarInset>
        </SidebarProvider>
    );
}
