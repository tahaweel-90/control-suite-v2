import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { logEvent } from "@/lib/audit";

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

type Params = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const db = ensure();
    const ref = doc(db, "materials", params.id);
    await updateDoc(ref, {
      title: body?.title,
      content: body?.content,
      category: body?.category,
      fileUrl: body?.fileUrl ?? null,
      fileName: body?.fileName ?? null,
      fileSize: body?.fileSize ?? null,
      filePath: body?.filePath ?? null,
    });
    await logEvent(session.user?.email, "materials.update", { id: params.id, hasFile: !!body?.fileUrl });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to update material" }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: Params) {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const db = ensure();
    await deleteDoc(doc(db, "materials", params.id));
    await logEvent(session.user?.email, "materials.delete", { id: params.id });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to delete material" }, { status: 500 });
  }
}
