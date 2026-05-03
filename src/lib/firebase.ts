import { initializeApp, getApps } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
}

// Initialize Firebase
const isTesting = typeof window !== 'undefined' && (window as any).__E2E__ === true;
const app = (firebaseConfig.apiKey && !isTesting)
  ? (getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0])
  : null

const auth = app ? getAuth(app) : null
const db = app ? getFirestore(app) : null

if (!app && !isTesting) {
  console.warn("Firebase app not initialized. Check your environment variables.")
}

export { app, auth, db }
