/* -----------------------------------------------------------------------------
 * API: /api/settings
 * GET  : يعيد SettingsModel الحالي
 * PUT  : حفظ كامل (جلسة مطلوبة – مع تجاوز مطوّر في وضع التطوير)
 * POST : تحديث جزئي (merge)
 * ---------------------------------------------------------------------------*/

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { getSettings, setSettings, updateSettings } from "@/lib/settingsRepo";

// سجلّ النشاط (اختياري إن وُجد)
let logEvent:
  | ((
      actor: string | null | undefined,
      action: string,
      meta?: Record<string, any>
    ) => Promise<void>)
  | undefined;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  logEvent = require("@/lib/audit").logEvent;
} catch {
  logEvent = undefined;
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** يسمح بجلسة وهمية للمطور في بيئة التطوير فقط */
async function requireDevSession() {
  const session = await getServerSession(authOptions);
  if (session) return session;
  if (process.env.NODE_ENV !== "production") {
    return { user: { email: "dev@local" } } as any;
  }
  return null;
}

/** GET: قراءة الإعدادات */
export async function GET() {
  try {
    const data = await getSettings();
    return NextResponse.json(data, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Failed to load settings" },
      { status: 500 }
    );
  }
}

/** PUT: حفظ كامل */
export async function PUT(req: NextRequest) {
  const session = await requireDevSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    await setSettings(body);

    if (logEvent) {
      await logEvent(session.user?.email, "settings.set", {
        size: JSON.stringify(body || {}).length,
      });
    }

    const fresh = await getSettings();
    return NextResponse.json(fresh, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Failed to save settings" },
      { status: 500 }
    );
  }
}

/** POST: تحديث جزئي/دمج */
export async function POST(req: NextRequest) {
  const session = await requireDevSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const patch = await req.json().catch(() => ({}));
    const saved = await updateSettings(patch);

    if (logEvent) {
      await logEvent(session.user?.email, "settings.update", {
        keys: Object.keys(patch || {}),
      });
    }

    return NextResponse.json(saved, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Failed to update settings" },
      { status: 500 }
    );
  }
}
