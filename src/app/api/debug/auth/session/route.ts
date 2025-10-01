import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function GET() {
  const s = await getServerSession(authOptions);
  return NextResponse.json({ hasSession: !!s, user: s?.user ?? null });
}
