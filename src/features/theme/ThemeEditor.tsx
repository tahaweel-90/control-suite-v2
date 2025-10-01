"use client";

import React from "react";
import { useSettingsStore } from "@/store/useSettingsStore";
import { SectionCard } from "@/components/SectionCard";
import { Row } from "@/components/Row";
import { Input, Select } from "@/components/FormControls";

type Mode = "light" | "dark" | "system";

export default function ThemeEditor() {
  const theme = useSettingsStore((s) => s.model.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  const mode: Mode = (theme as any)?.mode ?? "system";
  const primary: string = (theme as any)?.primary ?? "#0ea5e9";
  const radius: number = Number((theme as any)?.radius ?? 12);

  return (
    <div className="space-y-5">
      <SectionCard
        title="محرر الثيم"
        subtitle="الوضع واللون الأساسي ونصف القطر للحواف"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Row label="وضع الواجهة">
            <Select
              value={mode}
              onChange={(e) => setTheme({ mode: e.target.value as Mode })}
            >
              <option value="system">حسب النظام</option>
              <option value="light">فاتح</option>
              <option value="dark">داكن</option>
            </Select>
          </Row>

          <Row label="اللون الأساسي">
            <Input
              type="color"
              value={primary}
              onChange={(e) => setTheme({ primary: e.target.value as any })}
            />
          </Row>

          <Row label="نصف القطر (px)" hint="تقريب الحواف للعناصر">
            <Input
              type="number"
              min={0}
              max={32}
              value={radius}
              onChange={(e) =>
                setTheme({ radius: Math.max(0, Math.min(32, Number(e.target.value))) as any })
              }
            />
          </Row>

          <div className="space-y-2">
            <div className="text-sm text-gray-600">معاينة سريعة</div>
            <div
              className="h-24 flex items-center justify-center border"
              style={{
                borderRadius: `${radius}px`,
                background: primary,
                color: "#fff",
              }}
            >
              Preview
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
