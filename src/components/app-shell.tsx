
"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarContent, SidebarHeader, SidebarTrigger} from '@/components/ui/sidebar';
import { Toaster } from "@/components/ui/toaster"
import { LayoutDashboard, Upload, Book, User, ListTodo } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';

const publicPaths = ['/login', '/signup'];

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isPublicPath = publicPaths.includes(pathname);

    if (isPublicPath) {
        return <>{children}</>;
    }

    return (
        <SidebarProvider>
            <Sidebar>
              <SidebarContent>
                <SidebarHeader>
                  <div className="flex items-center gap-2">
                     <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="h-6 w-6"
                        fill="currentColor"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                      </svg>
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
