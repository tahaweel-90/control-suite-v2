import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { listAudit } from "@/lib/audit";

export async function GET() {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const items = await listAudit(100);
    return NextResponse.json(items, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to list audit" }, { status: 500 });
  }
}
