"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSettingsStore } from "@/store/useSettingsStore";

type Status = "idle" | "saving" | "saved" | "error";

export default function SettingsAutosave() {
  const model = useSettingsStore((s) => s.model);
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prev = useRef<string>("");

  useEffect(() => {
    const json = JSON.stringify(model);
    if (json === prev.current) return;
    prev.current = json;

    if (timer.current) clearTimeout(timer.current);
    setStatus("saving");
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: json,
        });
        if (!r.ok) throw new Error("save failed");
        setStatus("saved");
        setTimeout(() => setStatus("idle"), 1500);
      } catch {
        setStatus("error");
      }
    }, 1200);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [model]);

  const label =
    status === "saving" ? "جارٍ الحفظ…" : status === "saved" ? "تم الحفظ" : status === "error" ? "خطأ بالحفظ" : "";

  if (!label) return null;
  return (
    <div
      className={
        "rounded-xl px-3 py-2 text-xs " +
        (status === "saving"
          ? "border bg-amber-50 text-amber-700"
          : status === "saved"
          ? "border bg-emerald-50 text-emerald-700"
          : "border bg-rose-50 text-rose-700")
      }
    >
      {label}
    </div>
  );
}
