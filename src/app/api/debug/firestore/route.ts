import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const ref = doc(db, "__health__", "ping");
    await setDoc(ref, { ts: Date.now(), at: serverTimestamp() }, { merge: true });
    const snap = await getDoc(ref);
    return NextResponse.json({ ok: true, exists: snap.exists(), data: snap.data() });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
