"use client";

import React, { useEffect } from "react";
import ActionsBar from "@/components/ActionsBar";
import ThemeEditor from "@/features/theme/ThemeEditor";
import SidebarEditor from "@/features/sidebar/SidebarEditor";
import { SectionCard } from "@/components/SectionCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import SettingsAutosave from "@/components/SettingsAutosave";

export default function SettingsPage() {
  const init = useSettingsStore((s) => s.init);
  useEffect(() => { init(); }, [init]);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">الإعدادات</h1>
          <div className="flex items-center gap-2">
            <SettingsAutosave />
            <ActionsBar />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ThemeEditor />
          <SectionCard title="ملاحظات" subtitle="نصائح سريعة">
            <ul className="list-disc pr-5 text-sm text-gray-600 space-y-1">
              <li>يتم الحفظ تلقائيًا + زر حفظ يدوي.</li>
              <li>غيّر لون الواجهة ونصف القطر من محرر الثيم.</li>
              <li>أدر عناصر الشريط الجانبي ترتيبًا وظهورًا.</li>
            </ul>
          </SectionCard>
        </div>

        <SidebarEditor />
      </div>
    </main>
  );
}
