"use client";

import React, { useEffect } from "react";
import { useSettingsStore } from "@/store/useSettingsStore";

export default function ThemeApplier() {
  const theme = useSettingsStore((s) => s.model.theme);
  const mode = (theme as any)?.mode ?? "system";
  const primary = (theme as any)?.primary ?? "#0ea5e9";
  const radius = Number((theme as any)?.radius ?? 12);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--primary", String(primary));
    root.style.setProperty("--radius", `${radius}px`);

    const applyMode = () => {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const dark = mode === "dark" || (mode === "system" && prefersDark);
      root.classList.toggle("dark", dark);
      (root as any).style.colorScheme = dark ? "dark" : "light";
    };

    applyMode();
    if (mode === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => applyMode();
      mq.addEventListener?.("change", handler);
      return () => mq.removeEventListener?.("change", handler);
    }
  }, [mode, primary, radius]);

  return null;
}
