"use client";

import React from "react";
import type { Template } from "@/types/ui";
import { useSettingsStore } from "@/store/useSettingsStore";
import { SectionCard } from "@/components/SectionCard";
import { Row } from "@/components/Row";
import { Input, SecondaryButton } from "@/components/FormControls";
import LinksEditor from "./LinksEditor";
import { Trash2 } from "lucide-react";

export default function TemplateCard({ t }: { t: Template }) {
  const updateTemplate = useSettingsStore((s) => s.updateTemplate);
  const removeTemplate = useSettingsStore((s) => s.removeTemplate);

  return (
    <SectionCard
      title={t.title || "قالب"}
      subtitle="تحرير خصائص القالب وروابطه"
      actions={
        <SecondaryButton
          onClick={() => removeTemplate(t.id)}
          className="bg-rose-50 text-rose-700 hover:bg-rose-100"
          title="حذف القالب"
        >
          <Trash2 className="w-4 h-4 mr-1" /> حذف
        </SecondaryButton>
      }
      className="space-y-3"
    >
      <Row label="العنوان">
        <Input
          value={t.title}
          onChange={(e) => updateTemplate(t.id, { title: e.target.value })}
          placeholder="عنوان القالب"
        />
      </Row>

      <Row label="الأيقونة" hint="اسم أيقونة من lucide-react">
        <Input
          value={t.icon ?? ""}
          onChange={(e) => updateTemplate(t.id, { icon: e.target.value })}
          placeholder="Monitor, Home, Settings…"
        />
      </Row>

      <Row label="اللون">
        <Input
          type="color"
          value={t.color ?? "#0ea5e9"}
          onChange={(e) => updateTemplate(t.id, { color: e.target.value })}
        />
      </Row>

      <Row label="المجموعة">
        <Input
          value={t.group ?? ""}
          onChange={(e) => updateTemplate(t.id, { group: e.target.value })}
          placeholder="أساسي/تحليلي/عمليات…"
        />
      </Row>

      <Row label="الروابط">
        <LinksEditor templateId={t.id} links={t.links ?? []} />
      </Row>
    </SectionCard>
  );
}
