"use client";

import React from "react";
import { useSettingsStore } from "@/store/useSettingsStore";
import type { SidebarItem, SidebarItemType } from "@/types/ui";
import { SectionCard } from "@/components/SectionCard";
import { Row } from "@/components/Row";
import { SecondaryButton, Input, Select, Toggle, Label } from "@/components/FormControls";
import { uid } from "@/lib/uid";
import { Plus, Trash2, MoveUpRight, MoveDownLeft } from "lucide-react";

const TYPES: SidebarItemType[] = ["internal", "external"];

export default function SidebarEditor() {
  const model = useSettingsStore((s) => s.model);
  const setSidebar = useSettingsStore((s) => s.setSidebar);
  const addSidebar = useSettingsStore((s) => s.addSidebar);
  const updateSidebar = useSettingsStore((s) => s.updateSidebar);
  const removeSidebar = useSettingsStore((s) => s.removeSidebar);

  const items = model.sidebar;

  const addItem = () => {
    const item: SidebarItem = {
      id: uid("sb"),
      label: "عنصر جديد",
      path: "/",
      type: "internal",
      visible: true,
      icon: "Home",
    };
    addSidebar(item);
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...items];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    setSidebar(next);
  };

  const onChange =
    (id: string, key: keyof SidebarItem) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value =
        e.currentTarget.type === "checkbox"
          ? (e.currentTarget as HTMLInputElement).checked
          : e.currentTarget.value;
      updateSidebar(id, { [key]: value } as Partial<SidebarItem>);
    };

  return (
    <div className="space-y-5">
      <SectionCard
        title="الشريط الجانبي"
        subtitle="تحكم بالعناصر، الترتيب، والظهور"
        actions={
          <div className="flex gap-2">
            <SecondaryButton onClick={addItem}>
              <Plus className="w-4 h-4 mr-1" /> إضافة عنصر
            </SecondaryButton>
          </div>
        }
      >
        <div className="divide-y">
          {items.length === 0 && (
            <div className="py-8 text-center text-sm text-gray-500">لا توجد عناصر بعد.</div>
          )}

          {items.map((it, idx) => (
            <div key={it.id} className="py-4">
              <div className="flex items-center justify-between mb-3">
                <div className="font-medium">{it.label || "بدون عنوان"}</div>
                <div className="flex items-center gap-2">
                  <button
                    className="px-2 py-1 text-xs rounded-lg bg-gray-100 hover:bg-gray-200"
                    onClick={() => move(idx, -1)}
                    title="تحريك لأعلى"
                  >
                    <MoveUpRight className="w-4 h-4" />
                  </button>
                  <button
                    className="px-2 py-1 text-xs rounded-lg bg-gray-100 hover:bg-gray-200"
                    onClick={() => move(idx, +1)}
                    title="تحريك لأسفل"
                  >
                    <MoveDownLeft className="w-4 h-4" />
                  </button>
                  <button
                    className="px-2 py-1 text-xs rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                    onClick={() => removeSidebar(it.id)}
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <Row label="العنوان">
                <Input
                  value={it.label}
                  onChange={onChange(it.id, "label")}
                  placeholder="مثال: الإعدادات"
                />
              </Row>

              <Row label="النوع" hint="داخلي = مسار داخل التطبيق / خارجي = رابط ويب">
                <Select value={it.type} onChange={onChange(it.id, "type")}>
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t === "internal" ? "داخلي" : "خارجي"}
                    </option>
                  ))}
                </Select>
              </Row>

              <Row label={it.type === "internal" ? "المسار" : "الرابط"}>
                <Input
                  value={it.path ?? ""}
                  onChange={onChange(it.id, "path")}
                  placeholder={it.type === "internal" ? "/dashboard" : "https://example.com"}
                />
              </Row>

              <Row label="الأيقونة (اختياري)" hint="اسم أيقونة من lucide-react">
                <Input
                  value={it.icon ?? ""}
                  onChange={onChange(it.id, "icon")}
                  placeholder="Settings, Home, Monitor…"
                />
              </Row>

              <Row label="الشارة (Badge) اختيارية">
                <Input
                  value={(it.badge as any) ?? ""}
                  onChange={onChange(it.id, "badge")}
                  placeholder="مثال: 3 أو NEW"
                />
              </Row>

              <Row>
                <div className="flex items-center gap-4">
                  <Toggle
                    checked={!!it.visible}
                    onChange={(v) => updateSidebar(it.id, { visible: v })}
                    label="مرئي"
                  />
                  <div className="text-xs text-gray-500">
                    <Label>المعرف:</Label> <code className="ml-1">{it.id}</code>
                  </div>
                </div>
              </Row>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
