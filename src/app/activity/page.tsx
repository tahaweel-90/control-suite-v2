"use client";

import React, { useEffect, useState } from "react";
import { SectionCard } from "@/components/SectionCard";

type Audit = { id: string; actor: string; action: string; meta?: any; createdAt?: number };

export default function ActivityPage() {
  const [items, setItems] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/audit", { cache: "no-store" });
      const data = (await r.json()) as Audit[] | { error: string };
      if (Array.isArray(data)) setItems(data);
      else console.error(data.error);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">سجل النشاط</h1>
        <button onClick={load} className="rounded-xl border bg-white px-3 py-2 text-sm hover:bg-gray-50" disabled={loading}>
          {loading ? "جارٍ التحديث…" : "تحديث"}
        </button>
      </header>

      <SectionCard title={`السجلات (${items.length})`} subtitle="آخر 100 عملية">
        {items.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-500">
            {loading ? "جارٍ التحميل…" : "لا يوجد نشاط بعد."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-right text-gray-500">
                  <th className="p-2">الوقت</th>
                  <th className="p-2">المستخدم</th>
                  <th className="p-2">الإجراء</th>
                  <th className="p-2">تفاصيل</th>
                </tr>
              </thead>
              <tbody>
                {items.map((a) => (
                  <tr key={a.id} className="border-t">
                    <td className="p-2 text-xs text-gray-500">
                      {a.createdAt ? new Date(a.createdAt).toLocaleString("ar-SA") : "-"}
                    </td>
                    <td className="p-2 ltr">{a.actor}</td>
                    <td className="p-2">{a.action}</td>
                    <td className="p-2">
                      <pre className="text-xs text-gray-600 whitespace-pre-wrap break-all">
                        {JSON.stringify(a.meta ?? {}, null, 2)}
                      </pre>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </main>
  );
}
