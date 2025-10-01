import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, getDocs, addDoc, Timestamp } from "firebase/firestore";
import { logEvent } from "@/lib/audit";

type Material = {
  title: string;
  content?: string;
  category?: string;
  createdAt?: number;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  filePath?: string;
};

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

export async function GET() {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const db = ensure();
    const snap = await getDocs(collection(db, "materials"));
    const items = snap.docs.map((d) => {
      const x = d.data() as any;
      return {
        id: d.id,
        title: x.title ?? "",
        content: x.content ?? "",
        category: x.category ?? "",
        createdAt: x.createdAt?.toMillis?.(),
        fileUrl: x.fileUrl, fileName: x.fileName, fileSize: x.fileSize, filePath: x.filePath,
      } as Material & { id: string };
    });
    return NextResponse.json(items, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to list materials" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as Material;
    if (!body?.title) return NextResponse.json({ error: "title is required" }, { status: 400 });
    const db = ensure();
    const docRef = await addDoc(collection(db, "materials"), {
      title: body.title,
      content: body.content ?? "",
      category: body.category ?? "",
      fileUrl: body.fileUrl ?? null,
      fileName: body.fileName ?? null,
      fileSize: body.fileSize ?? null,
      filePath: body.filePath ?? null,
      createdAt: Timestamp.now(),
    });
    await logEvent(session.user?.email, "materials.create", { id: docRef.id, title: body.title, category: body.category, hasFile: !!body.fileUrl });
    return NextResponse.json({ id: docRef.id }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to add material" }, { status: 500 });
  }
}
