import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

type EnvRecord = Record<string, string | undefined>;

// Vite injects import.meta.env in the browser build. The domain/auth unit tests run
// under Node (tsx), where import.meta.env is undefined, so fall back to process.env.
const viteEnv = (import.meta as { env?: EnvRecord }).env;
const nodeEnv = (globalThis as { process?: { env?: EnvRecord } }).process?.env;
const env: EnvRecord = viteEnv ?? nodeEnv ?? {};

if (viteEnv && viteEnv.PROD && !viteEnv.VITE_FIREBASE_PROJECT_ID) {
  console.error('[SportIQ] VITE_FIREBASE_* env vars are missing in this production build; Firebase will not connect to the real project.');
}

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyFakeKeyForTestEnvironment123456',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'sportiq-test.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'sportiq-test',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'sportiq-test.appspot.com',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1234567890',
  appId: env.VITE_FIREBASE_APP_ID || '1:1234567890:web:abcdef',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || '',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
// Firebase Storage is loaded lazily by utils/imageUpload.ts (organizer-only feature).
export { app, db, auth };
