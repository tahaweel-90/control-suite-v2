"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useSettingsStore } from "@/store/useSettingsStore";
import { SectionCard } from "@/components/SectionCard";

export default function DashboardPage() {
  const init = useSettingsStore((s) => s.init);
  const model = useSettingsStore((s) => s.model);
  useEffect(() => { init(); }, [init]);

  const stats = [
    { label: "المشتركين", value: 0 },
    { label: "الاستفسارات", value: 0 },
    { label: "الأنظمة", value: (model.templates ?? []).length },
    { label: "التبويبات", value: (model.sidebar ?? []).length },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">لوحة التحكم</h1>
          <Link
            href="/settings"
            className="rounded-xl border bg-white px-4 py-2 text-sm hover:bg-gray-50"
          >
            الذهاب إلى الإعدادات
          </Link>
        </header>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border bg-white p-5">
              <div className="text-sm text-gray-500">{s.label}</div>
              <div className="mt-1 text-2xl font-semibold">{s.value}</div>
            </div>
          ))}
        </section>

        <SectionCard title="روابط سريعة" subtitle="تنقّل سريع بين الصفحات">
          <div className="flex flex-wrap gap-2">
            {[
              { href: "/settings", label: "الإعدادات" },
              { href: "/templates", label: "القوالب" },
              { href: "/materials", label: "المواد" },
              { href: "/subscribers", label: "المشتركين" },
              { href: "/reports", label: "التقارير" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-xl border bg-white px-3 py-2 text-sm hover:bg-gray-50"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>
    </main>
  );
}
