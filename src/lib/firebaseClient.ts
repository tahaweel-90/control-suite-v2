// تهيئة عميل فايربيس (للاستخدام من المتصفح لرفع الملفات)
import { initializeApp, getApps } from "firebase/app";
import { getStorage } from "firebase/storage";

const cfg = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

export function ensureFirebase() {
  if (!getApps().length) initializeApp(cfg as any);
}

export function storage() {
  ensureFirebase();
  return getStorage();
}
