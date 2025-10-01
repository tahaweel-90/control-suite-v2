import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, addDoc, Timestamp, query, orderBy, limit, getDocs } from "firebase/firestore";

function ensure() {
  const cfg = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  if (!getApps().length) initializeApp(cfg as any);
  return getFirestore();
}

export async function logEvent(actor: string | null | undefined, action: string, meta?: Record<string, any>) {
  try {
    const db = ensure();
    await addDoc(collection(db, "audit"), {
      actor: actor ?? "anonymous",
      action,
      meta: meta ?? {},
      createdAt: Timestamp.now(),
    });
  } catch {}
}

export async function listAudit(max = 100) {
  const db = ensure();
  const q = query(collection(db, "audit"), orderBy("createdAt", "desc"), limit(max));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const x = d.data() as any;
    return {
      id: d.id,
      actor: x.actor ?? "",
      action: x.action ?? "",
      meta: x.meta ?? {},
      createdAt: x.createdAt?.toMillis?.(),
    };
  });
}
