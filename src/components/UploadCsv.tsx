"use client";

import React, { useRef, useState } from "react";

type Material = { title: string; content?: string; category?: string };

export default function UploadCsv({ onDone }: { onDone?: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const pick = () => inputRef.current?.click();

  const parseCsv = async (file: File): Promise<Material[]> => {
    const text = await file.text();
    // توقع الأعمدة: title,content,category (رأس اختياري)
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (!lines.length) return [];
    const first = lines[0].toLowerCase();
    const hasHeader = first.includes("title") && first.includes("content");
    const rows = hasHeader ? lines.slice(1) : lines;

    const items: Material[] = rows.map((ln) => {
      // تقسيم بسيط بالـ comma (غير مثالي للحقول المحتوية على فواصل)
      const [title = "", content = "", category = ""] = ln.split(",");
      return { title: title.trim(), content: content.trim(), category: category.trim() };
    }).filter((x) => x.title);
    return items;
  };

  const onFile = async (file?: File | null) => {
    if (!file) return;
    setBusy(true); setMsg(null);
    try {
      const items = await parseCsv(file);
      if (!items.length) { setMsg("لم يتم العثور على صفوف صالحة."); return; }
      const r = await fetch("/api/materials/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!r.ok) throw new Error("import failed");
      setMsg(`تم الاستيراد: ${items.length} صفًا`);
      onDone?.();
    } catch (e: any) {
      setMsg(e?.message ?? "فشل الاستيراد");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={pick}
        disabled={busy}
        className="rounded-xl border bg-white px-3 py-2 text-sm hover:bg-gray-50"
      >
        {busy ? "جارٍ الاستيراد…" : "استيراد CSV"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      {msg && <div className="text-xs text-gray-600">{msg}</div>}
    </div>
  );
}
