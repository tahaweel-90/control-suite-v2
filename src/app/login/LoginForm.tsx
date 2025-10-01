"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();
  const { status } = useSession(); // "unauthenticated" | "authenticated" | "loading"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setErr(null);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) setErr("بيانات الدخول غير صحيحة");
    else router.replace("/dashboard");
  };

  if (status === "loading") {
    return <main className="min-h-screen grid place-items-center">جارٍ التحميل…</main>;
  }

  return (
    <main className="min-h-screen grid place-items-center bg-gray-50 p-6">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border bg-white p-6 space-y-4">
        <h1 className="text-xl font-bold text-center">تسجيل الدخول</h1>
        {err && <div className="rounded-lg bg-rose-50 p-2 text-rose-700 text-sm">{err}</div>}
        <div className="space-y-1">
          <label className="text-sm">البريد الإلكتروني</label>
          <input className="w-full rounded-xl border px-3 py-2 text-sm" type="email" dir="ltr"
                 value={email} onChange={(e)=>setEmail(e.target.value)} required />
        </div>
        <div className="space-y-1">
          <label className="text-sm">كلمة المرور</label>
          <input className="w-full rounded-xl border px-3 py-2 text-sm" type="password"
                 value={password} onChange={(e)=>setPassword(e.target.value)} required />
        </div>
        <button type="submit" disabled={loading}
                className="w-full rounded-xl bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          {loading ? "جارٍ الدخول…" : "دخول"}
        </button>
        <div className="text-center text-xs text-gray-500">
          <Link href="/" className="hover:underline">الرجوع</Link>
        </div>
      </form>
    </main>
  );
}
