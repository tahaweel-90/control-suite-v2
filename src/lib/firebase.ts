/* -----------------------------------------------------------------------------
 * Firebase bootstrap (single-app pattern)
 * - Initializes Firebase App once (idempotent)
 * - Exposes Firestore (db) and Storage (storage)
 * - Reads public NEXT_PUBLIC_* envs to work on the client/server alike
 * ---------------------------------------------------------------------------*/

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

/** Read config from env (public keys only) */
const cfg = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
};

/** Soft-validate to avoid hard crashes during early local setup */
function validateConfig(c: typeof cfg) {
  const missing = Object.entries(c)
    .filter(([, v]) => !v)
    .map(([k]) => k);
  if (missing.length && process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.warn(
      "[firebase] missing envs:",
      missing.join(", "),
      "→ add them to .env.local (NEXT_PUBLIC_FIREBASE_*)"
    );
  }
}

/** Initialize (or return existing) app */
function initApp(): FirebaseApp {
  validateConfig(cfg);
  return getApps().length ? getApp() : initializeApp(cfg);
}

/** Singleton accessors */
let _app: FirebaseApp | null = null;
let _db: Firestore | null = null;
let _storage: FirebaseStorage | null = null;

/** Ensure and return Firebase app */
export function ensureFirebase(): FirebaseApp {
  if (!_app) _app = initApp();
  return _app;
}

/** Firestore instance */
export function firestore(): Firestore {
  if (!_db) _db = getFirestore(ensureFirebase());
  return _db;
}

/** Storage instance */
export function storage(): FirebaseStorage {
  if (!_storage) _storage = getStorage(ensureFirebase());
  return _storage;
}

/** Named exports used throughout the codebase */
export const app = ensureFirebase();
export const db = firestore();
export const bucket = storage();

export default app;
