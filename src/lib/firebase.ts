
// src/lib/firebase.ts
import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getAnalytics, type Analytics } from "firebase/analytics";

let app: FirebaseApp;
let auth: Auth;
let analytics: Analytics | null = null;

// This function ensures Firebase is initialized only on the client side.
function initializeClientFirebase() {
    if (getApps().length === 0) {
        const firebaseConfig = {
            apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
            authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
            projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
            storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
            messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
            appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
            measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
        };
        app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        if (firebaseConfig.measurementId) {
            try {
                analytics = getAnalytics(app);
            } catch (e) {
                console.error("Failed to initialize Firebase Analytics", e);
            }
        }
    } else {
        app = getApp();
        auth = getAuth(app);
        if (process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID) {
            try {
                analytics = getAnalytics(app);
            } catch (e) {
                console.error("Failed to initialize Firebase Analytics", e);
            }
        }
    }
}


// A getter function for auth to ensure it's only accessed on the client.
function getClientAuth() {
    if (typeof window === "undefined") {
        return null;
    }
    if (!auth) {
        initializeClientFirebase();
    }
    return auth;
}

export { app, analytics };
export const authInstance = getClientAuth();
