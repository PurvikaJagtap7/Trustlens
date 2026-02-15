// Replace YOUR_* placeholders with your actual Firebase project config.
// Same Firebase project as the browser extension — sellers saved in extension sync here.

import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCxyVCpuputw9h0SVsXiWXTCY331c_O4SI",
  authDomain: "digital-trust-score.firebaseapp.com",
  projectId: "digital-trust-score",
  storageBucket: "digital-trust-score.firebasestorage.app",
  messagingSenderId: "1090427578025",
  appId: "1:1090427578025:web:e2567f30895d852da66bb8"
}

const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app as ReturnType<typeof initializeApp>);
export const db = getFirestore(app as ReturnType<typeof initializeApp>);
export const googleProvider = new GoogleAuthProvider();
