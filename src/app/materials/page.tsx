"use client";

import React, { useEffect, useState } from "react";
import { SectionCard } from "@/components/SectionCard";
import { Input, PrimaryButton, SecondaryButton } from "@/components/FormControls";
import UploadCsv from "@/components/UploadCsv";
import UploadFile from "@/components/UploadFile";

type Material = {
  id?: string;
  title: string;
  content?: string;
  category?: string;
  createdAt?: number;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  filePath?: string;
};

export default function MaterialsPage() {
  const [items, setItems] = useState<Material[]>([]);
  const [draft, setDraft] = useState<Material>({ title: "", content: "", category: "" });
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Material | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/materials", { cache: "no-store" });
      const data = (await r.json()) as Material[] | { error: string };
      if (Array.isArray(data)) setItems(data);
      else console.error(data.error);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const onAdd = async () => {
    if (!draft.title.trim()) return;
    await fetch("/api/materials", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setDraft({ title: "", content: "", category: "" });
    await load();
  };

  const onEdit = (m: Material) => {
    setEditId(m.id!);
    setEditDraft({ ...m });
  };

  const onSave = async () => {
    if (!editId || !editDraft) return;
    await fetch(`/api/materials/${editId}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editDraft),
    });
    setEditId(null); setEditDraft(null);
    await load();
  };

  const onDelete = async (id: string) => {
    await fetch(`/api/materials/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">المواد</h1>
        <div className="flex items-center gap-2">
          <UploadCsv onDone={load} />
          <SecondaryButton onClick={load} disabled={loading}>
            {loading ? "جارٍ التحديث…" : "تحديث"}
          </SecondaryButton>
        </div>
      </header>

      <SectionCard title="إضافة مادة" subtitle="يمكن إرفاق ملف PDF/Doc اختياريًا">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <Input placeholder="العنوان" value={draft.title}
                   onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} />
          </div>
          <div className="md:col-span-4">
            <Input placeholder="الفئة (اختياري)" value={draft.category ?? ""}
                   onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))} />
          </div>
          <div className="md:col-span-12">
            <textarea className="w-full rounded-xl border px-3 py-2 text-sm" rows={4}
                      placeholder="المحتوى (اختياري)"
                      value={draft.content ?? ""}
                      onChange={(e) => setDraft((d) => ({ ...d, content: e.target.value }))} />
          </div>
          <div className="md:col-span-6">
            <UploadFile
              label={draft.fileUrl ? "تغيير المرفق" : "إرفاق ملف"}
              onUploaded={(m) => setDraft((d) => ({ ...d, fileUrl: m.url, fileName: m.name, fileSize: m.size, filePath: m.path }))}
            />
            {draft.fileUrl && (
              <div className="mt-2 text-xs text-gray-600 ltr">
                مرفق: <a className="underline" href={draft.fileUrl} target="_blank">{draft.fileName}</a> ({Math.round((draft.fileSize ?? 0)/1024)} KB)
              </div>
            )}
          </div>
          <div className="md:col-span-2">
            <PrimaryButton onClick={onAdd} className="w-full">إضافة</PrimaryButton>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="قائمة المواد" subtitle={`الإجمالي: ${items.length}`}>
        {items.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-500">
            {loading ? "جارٍ التحميل…" : "لا توجد مواد بعد."}
          </div>
        ) : (
          <div className="grid gap-3">
            {items.map((m) => (
              <div key={m.id} className="rounded-2xl border bg-white p-4">
                {editId === m.id ? (
                  <div className="space-y-2">
                    <Input placeholder="العنوان" value={editDraft?.title ?? ""}
                           onChange={(e) => setEditDraft((d) => ({ ...(d as Material), title: e.target.value }))} />
                    <Input placeholder="الفئة" value={editDraft?.category ?? ""}
                           onChange={(e) => setEditDraft((d) => ({ ...(d as Material), category: e.target.value }))} />
                    <textarea className="w-full rounded-xl border px-3 py-2 text-sm" rows={4}
                              placeholder="المحتوى"
                              value={editDraft?.content ?? ""}
                              onChange={(e) => setEditDraft((d) => ({ ...(d as Material), content: e.target.value }))} />
                    <UploadFile
                      label={editDraft?.fileUrl ? "تغيير المرفق" : "إرفاق ملف"}
                      onUploaded={(mm) => setEditDraft((d) => ({ ...(d as Material), fileUrl: mm.url, fileName: mm.name, fileSize: mm.size, filePath: mm.path }))}
                    />
                    {editDraft?.fileUrl && (
                      <div className="text-xs text-gray-600 ltr">
                        مرفق: <a className="underline" href={editDraft.fileUrl} target="_blank">{editDraft.fileName}</a> ({Math.round((editDraft.fileSize ?? 0)/1024)} KB)
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <PrimaryButton onClick={onSave}>حفظ</PrimaryButton>
                      <SecondaryButton onClick={() => { setEditId(null); setEditDraft(null); }}>إلغاء</SecondaryButton>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="text-base font-semibold">{m.title}</div>
                      <div className="text-xs text-gray-500">
                        {m.createdAt ? new Date(m.createdAt).toLocaleString("ar-SA") : ""}
                      </div>
                    </div>
                    {m.category && <div className="mt-1 text-xs text-gray-500">الفئة: {m.category}</div>}
                    {m.content && <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{m.content}</p>}
                    {m.fileUrl && (
                      <div className="mt-2 text-xs ltr">
                        مرفق: <a className="underline" href={m.fileUrl} target="_blank" rel="noreferrer">{m.fileName ?? "ملف"}</a>
                        {m.fileSize ? ` — ${Math.round(m.fileSize/1024)} KB` : ""}
                      </div>
                    )}
                    <div className="mt-3 flex items-center gap-2">
                      <SecondaryButton onClick={() => onEdit(m)}>تعديل</SecondaryButton>
                      <SecondaryButton onClick={() => onDelete(m.id!)} className="text-rose-600">حذف</SecondaryButton>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </main>
  );
}
