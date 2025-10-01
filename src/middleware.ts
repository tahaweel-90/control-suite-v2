import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// نحمي كل شيء ما عدا login وملفات Next و مسار مصادقة NextAuth
export const config = {
  matcher: ["/((?!_next|favicon.ico|api/auth|login).*)"],
};

export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  if (p.startsWith("/login") || p.startsWith("/api/auth")) return NextResponse.next();

  // فحص توكن الجلسة بدون استيراد next-auth لتفادي خطأ openid-client في middleware (Edge)
  const token =
    req.cookies.get("authjs.session-token")?.value ||
    req.cookies.get("__Secure-authjs.session-token")?.value ||
    req.cookies.get("next-auth.session-token")?.value ||
    req.cookies.get("__Secure-next-auth.session-token")?.value;

  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
