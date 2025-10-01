"use client";

import React from "react";
import LiveApp from "@/features/live/LiveApp";

export default function LivePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">التشغيل الحي</h1>
      </header>
      <LiveApp />
    </main>
  );
}
