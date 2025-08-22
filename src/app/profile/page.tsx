
"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { authInstance } from "@/lib/firebase";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut, LogIn, UserPlus } from "lucide-react";
import Link from 'next/link';

export default function ProfilePage() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!authInstance) {
        setLoading(false);
        return;
    }
    const unsubscribe = onAuthStateChanged(authInstance, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    if (!authInstance) return;
    try {
      await signOut(authInstance);
      router.push('/login'); // Redirect to login after sign out
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center p-4 md:p-6">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </main>
    );
  }

  return (
    <main className="flex-1 flex items-center justify-center p-4 md:p-6">
      <Card className="w-full max-w-sm">
        {user ? (
          <>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>You are currently logged in.</CardDescription>
            </CardHeader>
            <CardContent>
              <p>
                <strong>Email:</strong> {user.email}
              </p>
            </CardContent>
            <CardFooter>
              <Button className="w-full" onClick={handleSignOut}>
                <LogOut className="mr-2" />
                Sign Out
              </Button>
            </CardFooter>
          </>
        ) : (
          <>
            <CardHeader>
              <CardTitle>Not Logged In</CardTitle>
              <CardDescription>Log in or sign up to get started.</CardDescription>
            </CardHeader>
            <CardContent>
               <p className="text-center text-muted-foreground">You are not authenticated.</p>
            </CardContent>
            <CardFooter className="flex-col space-y-2">
                <Button asChild className="w-full">
                    <Link href="/login">
                        <LogIn className="mr-2" />
                        Go to Login
                    </Link>
                </Button>
                 <Button asChild variant="secondary" className="w-full">
                    <Link href="/signup">
                        <UserPlus className="mr-2" />
                       Sign Up
                    </Link>
                </Button>
            </CardFooter>
          </>
        )}
      </Card>
    </main>
  );
}
