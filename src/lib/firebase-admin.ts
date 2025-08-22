// lib/firebase-admin.ts
import * as admin from 'firebase-admin';

// This is a singleton to ensure we only initialize the app once.
let adminApp: admin.app.App;

export function initializeAdminApp() {
  if (admin.apps.length > 0) {
    adminApp = admin.apps[0]!;
    return adminApp;
  }

  // When deployed to App Hosting, the service account is automatically provided.
  // For local development, we load it from environment variables.
  const serviceAccount = process.env.FIREBASE_ADMIN_PRIVATE_KEY
    ? {
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID!,
        privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY!.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL!,
      }
    : undefined;

  if (serviceAccount) {
    console.log("Initializing Firebase Admin SDK with service account...");
  } else {
    console.log("Initializing Firebase Admin SDK with default credentials...");
  }
  
  adminApp = admin.initializeApp({
    credential: serviceAccount ? admin.credential.cert(serviceAccount) : admin.credential.applicationDefault(),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });

  return adminApp;
}

export function getAdminAuth(app: admin.app.App) {
  return app.auth();
}

export function getAdminStorage(app: admin.app.App) {
    return app.storage();
}