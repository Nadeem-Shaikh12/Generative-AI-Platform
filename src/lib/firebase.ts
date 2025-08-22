// src/lib/firebase.ts
import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getAnalytics, type Analytics } from "firebase/analytics";

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let analytics: Analytics | null = null;

// This function should only be called on the client side.
function initializeClientFirebase() {
    if (typeof window !== 'undefined') {
        if (!getApps().length) {
            const firebaseConfig = {
                apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
                authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
                projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
                storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
                messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
                appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
                measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
            };
            const clientApp = initializeApp(firebaseConfig);
            app = clientApp;
            auth = getAuth(clientApp);
            if (firebaseConfig.measurementId) {
                try {
                    analytics = getAnalytics(clientApp);
                } catch (e) {
                    console.error("Failed to initialize Firebase Analytics", e);
                }
            }
        } else {
            const clientApp = getApp();
            app = clientApp;
            auth = getAuth(clientApp);
            if (process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID) {
                try {
                    analytics = getAnalytics(clientApp);
                } catch (e) {
                    console.error("Failed to initialize Firebase Analytics", e);
                }
            }
        }
    }
}

initializeClientFirebase();

export { app, analytics };
export const authInstance = auth;
