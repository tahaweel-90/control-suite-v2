"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useSettingsStore } from "@/store/useSettingsStore";

export default function LiveApp() {
  const router = useRouter();
  const templates = useSettingsStore((s) => s.model.templates ?? []);

  const open = (type: string, value: string, target?: "_self" | "_blank") => {
    if (type === "route") router.push(value || "/");
    else if (type === "url") window.open(value, target ?? "_blank");
    else alert(`Action: ${type}\nValue: ${value}`);
  };

  return (
    <section className="grid gap-4">
      {templates.length === 0 ? (
        <div className="text-sm text-gray-500">لا توجد قوالب—أنشئ من صفحة القوالب.</div>
      ) : (
        templates.map((t) => (
          <div key={t.id} className="rounded-2xl border bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-base font-semibold">{t.title}</div>
              <div className="h-4 w-4 rounded" style={{ background: t.color || "#0ea5e9" }} />
            </div>
            <div className="flex flex-wrap gap-2">
              {(t.links ?? []).filter((l) => l.enabled !== false).map((l) => (
                <button
                  key={l.id}
                  onClick={() => open(l.type, l.value, l.target)}
                  className="rounded-xl border bg-white px-3 py-2 text-sm hover:bg-gray-50"
                  title={`${l.type}:${l.value}`}
                >
                  {l.label}
                </button>
              ))}
              {(t.links ?? []).length === 0 && (
                <div className="text-xs text-gray-500">لا روابط في هذا القالب.</div>
              )}
            </div>
          </div>
        ))
      )}
    </section>
  );
}
