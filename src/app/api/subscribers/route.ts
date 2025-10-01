import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { listSubscribers, addSubscriber } from "@/lib/settingsRepo";
import { logEvent } from "@/lib/audit";

export async function GET() {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const items = await listSubscribers();
    return NextResponse.json(items, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to list subscribers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    if (!body?.name || !body?.phone) return NextResponse.json({ error: "name and phone are required" }, { status: 400 });
    const id = await addSubscriber({
      name: String(body.name), phone: String(body.phone),
      plan: String(body.plan ?? "individual"),
      status: (body.status as "active" | "expired" | "paused") ?? "active",
      expiresAt: typeof body.expiresAt === "number" ? body.expiresAt : undefined,
    });
    await logEvent(session.user?.email, "subscribers.create", { id, name: body.name, plan: body.plan ?? "individual" });
    return NextResponse.json({ id }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to add subscriber" }, { status: 500 });
  }
}
