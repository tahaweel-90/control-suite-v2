"use client";

import React, { useEffect, useState } from "react";
import { SectionCard } from "@/components/SectionCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { listSubscribers } from "@/lib/settingsRepo";

export default function ReportsPage() {
  const model = useSettingsStore((s) => s.model);
  const [counts, setCounts] = useState({ total: 0, active: 0, paused: 0, expired: 0 });

  useEffect(() => {
    (async () => {
      try {
        const subs = await listSubscribers();
        const total = subs.length;
        const active = subs.filter((s) => s.status === "active").length;
        const paused = subs.filter((s) => s.status === "paused").length;
        const expired = subs.filter((s) => s.status === "expired").length;
        setCounts({ total, active, paused, expired });
      } catch {}
    })();
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">التقارير</h1>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "إجمالي المشتركين", value: counts.total },
          { label: "نشطون", value: counts.active },
          { label: "موقوفون", value: counts.paused },
          { label: "منتهي", value: counts.expired },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border bg-white p-5">
            <div className="text-sm text-gray-500">{s.label}</div>
            <div className="mt-1 text-2xl font-semibold">{s.value}</div>
          </div>
        ))}
      </section>

      <SectionCard title="نظرة عامة" subtitle="ملخص سريع من الإعدادات">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border bg-white p-4">
            <div className="text-xs text-gray-500">عدد القوالب</div>
            <div className="text-lg font-semibold">{(model.templates ?? []).length}</div>
          </div>
          <div className="rounded-2xl border bg-white p-4">
            <div className="text-xs text-gray-500">عناصر الشريط</div>
            <div className="text-lg font-semibold">{(model.sidebar ?? []).length}</div>
          </div>
          <div className="rounded-2xl border bg-white p-4">
            <div className="text-xs text-gray-500">وضع الثيم</div>
            <div className="text-lg font-semibold">{(model.theme as any)?.mode ?? "system"}</div>
          </div>
          <div className="rounded-2xl border bg-white p-4">
            <div className="text-xs text-gray-500">اللون الأساسي</div>
            <div className="text-lg font-semibold">{(model.theme as any)?.primary ?? "-"}</div>
          </div>
        </div>
      </SectionCard>
    </main>
  );
}
