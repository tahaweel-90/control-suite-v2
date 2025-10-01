"use client";

import React from "react";
import { useSettingsStore } from "@/store/useSettingsStore";
import type { Template } from "@/types/ui";
import { uid } from "@/lib/uid";
import { Plus } from "lucide-react";
import TemplateCard from "@/features/templates/TemplateCard";

export default function TemplatesPage() {
  const templates = useSettingsStore((s) => s.model.templates ?? []);
  const addTemplate = useSettingsStore((s) => s.addTemplate);

  const onAdd = () => {
    const tpl: Template = {
      id: uid("tpl"),
      title: "قالب جديد",
      icon: "Monitor",
      color: "#0ea5e9",
      group: "",
      links: [],
      enabled: true,
    };
    addTemplate(tpl);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">القوالب</h1>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 bg-white hover:bg-gray-50"
          aria-label="إضافة قالب"
        >
          <Plus className="w-4 h-4" />
          إضافة قالب
        </button>
      </header>

      <section className="grid gap-4">
        {templates.length === 0 ? (
          <p className="text-sm text-gray-500">لا توجد قوالب بعد — ابدأ بإنشاء أول قالب.</p>
        ) : (
          templates.map((t) => <TemplateCard key={t.id} t={t} />)
        )}
      </section>
    </main>
  );
}
