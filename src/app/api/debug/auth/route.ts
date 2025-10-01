import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const emailIn = (sp.get("email") ?? "").trim().toLowerCase();
  const pwIn = sp.get("pw") ?? "";

  const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "").toLowerCase();
  const HASH = process.env.ADMIN_PASSWORD_HASH ?? "";
  const PLAIN = process.env.ADMIN_PASSWORD ?? "";

  let passOk: boolean | null = null;
  if (pwIn) {
    if (HASH) passOk = await bcrypt.compare(pwIn, HASH);
    else if (PLAIN) passOk = pwIn === PLAIN;
    else passOk = null;
  }

  return NextResponse.json({
    adminEmail_env: ADMIN_EMAIL || "(empty)",
    email_input: emailIn || "(empty)",
    email_match: ADMIN_EMAIL ? ADMIN_EMAIL === emailIn : false,
    pw_source: HASH ? "HASH" : PLAIN ? "PLAIN" : "NONE",
    pw_tested: !!pwIn,
    pw_match: passOk,
  });
}
