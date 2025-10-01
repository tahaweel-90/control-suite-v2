import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { updateSubscriber, deleteSubscriber } from "@/lib/settingsRepo";
import { logEvent } from "@/lib/audit";

type Params = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const patch = await req.json();
    await updateSubscriber(params.id, patch);
    await logEvent(session.user?.email, "subscribers.update", { id: params.id, patch });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to update subscriber" }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: Params) {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await deleteSubscriber(params.id);
    await logEvent(session.user?.email, "subscribers.delete", { id: params.id });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to delete subscriber" }, { status: 500 });
  }
}
