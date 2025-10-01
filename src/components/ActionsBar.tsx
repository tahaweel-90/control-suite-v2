"use client";
import React, { useRef } from "react";
import { useSettingsStore } from "@/store/useSettingsStore";
import { PrimaryButton, SecondaryButton } from "./FormControls";
import type { SettingsModel } from "@/types/ui";

export default function ActionsBar() {
  const model = useSettingsStore((s) => s.model);
  const reset = useSettingsStore((s) => s.reset);
  const inputRef = useRef<HTMLInputElement>(null);

  const save = async () => {
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(model),
    });
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(model, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "settings.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (file: File) =>
    file.text().then((txt) => {
      const data = JSON.parse(txt) as SettingsModel;
      (useSettingsStore as any).setState({ model: data });
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <PrimaryButton onClick={save}>حفظ</PrimaryButton>
      <SecondaryButton onClick={exportJson}>تصدير</SecondaryButton>
      <SecondaryButton onClick={() => inputRef.current?.click()}>استيراد</SecondaryButton>
      <SecondaryButton onClick={reset}>إعادة ضبط</SecondaryButton>
      <input
        ref={inputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) importJson(f);
          e.currentTarget.value = "";
        }}
      />
    </div>
  );
}
