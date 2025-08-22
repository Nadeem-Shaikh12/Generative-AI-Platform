// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCsCMANXIyzTMHfHh4s9Yp7ngIHzdf1HJY",
  authDomain: "studio-8739f.firebaseapp.com",
  projectId: "studio-8739f",
  storageBucket: "studio-8739f.appspot.com",
  messagingSenderId: "1055745124115",
  appId: "1:1055745124115:web:80c7b3967f6b9e288e24c7"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
