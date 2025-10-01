import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, addDoc, Timestamp } from "firebase/firestore";

type Material = { title: string; content?: string; category?: string };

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

export async function POST(req: NextRequest) {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as { items: Material[] };
    const items = Array.isArray(body?.items) ? body.items : [];
    if (!items.length) return NextResponse.json({ error: "items[] required" }, { status: 400 });

    const db = ensure();
    const col = collection(db, "materials");

    for (const m of items) {
      if (!m?.title) continue;
      await addDoc(col, {
        title: String(m.title),
        content: String(m.content ?? ""),
        category: String(m.category ?? ""),
        createdAt: Timestamp.now(),
      });
    }
    return NextResponse.json({ ok: true, count: items.length }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to import materials" }, { status: 500 });
  }
}
