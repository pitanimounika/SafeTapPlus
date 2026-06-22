import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ─────────────────────────────────────────────────────────────────────────────
// PASTE YOUR FIREBASE CONFIG HERE
// Go to Firebase Console → Project Settings → Your Apps → SDK setup and config
// Replace every value below with your own project's values.
// ─────────────────────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyAgosz3bJ-_OOSUEdsjvG04FKIwt9hTqFc",
  authDomain: "safetapplus.firebaseapp.com",
  projectId: "safetapplus",
  storageBucket: "safetapplus.firebasestorage.app",
  messagingSenderId: "538894610923",
  appId: "1:538894610923:web:9586a004b9acf5c5f1e9ae",
};
// ─────────────────────────────────────────────────────────────────────────────

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
