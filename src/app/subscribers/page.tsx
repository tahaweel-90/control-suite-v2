"use client";

import React, { useEffect, useState } from "react";
import { SectionCard } from "@/components/SectionCard";
import { Row } from "@/components/Row";
import { Input, Select, PrimaryButton, SecondaryButton } from "@/components/FormControls";
import { listSubscribers, addSubscriber, updateSubscriber, deleteSubscriber } from "@/lib/settingsRepo";

type Subscriber = {
  id?: string;
  name: string;
  phone: string;
  plan: string;
  status: "active" | "expired" | "paused";
  expiresAt?: number;
  createdAt?: number;
};

export default function SubscribersPage() {
  const [items, setItems] = useState<Subscriber[]>([]);
  const [draft, setDraft] = useState<Subscriber>({
    name: "",
    phone: "",
    plan: "individual",
    status: "active",
  });

  const load = async () => {
    try {
      const data = await listSubscribers();
      setItems(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { load(); }, []);

  const onAdd = async () => {
    if (!draft.name.trim() || !draft.phone.trim()) return;
    await addSubscriber({ ...draft });
    setDraft({ name: "", phone: "", plan: "individual", status: "active" });
    await load();
  };

  const onUpdate = async (id: string, patch: Partial<Subscriber>) => {
    await updateSubscriber(id, patch);
    await load();
  };

  const onDelete = async (id: string) => {
    await deleteSubscriber(id);
    await load();
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">المشتركين</h1>
      </header>

      <SectionCard title="إضافة مشترك">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4"><Input placeholder="الاسم" value={draft.name} onChange={(e)=>setDraft(d=>({...d,name:e.target.value}))} /></div>
          <div className="md:col-span-3"><Input placeholder="الجوال" value={draft.phone} onChange={(e)=>setDraft(d=>({...d,phone:e.target.value}))} /></div>
          <div className="md:col-span-3">
            <Select value={draft.plan} onChange={(e)=>setDraft(d=>({...d,plan:e.target.value}))}>
              <option value="individual">أفراد</option>
              <option value="business">أعمال</option>
              <option value="government">حكومي</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <PrimaryButton onClick={onAdd} className="w-full">إضافة</PrimaryButton>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="قائمة المشتركين" subtitle={`الإجمالي: ${items.length}`}>
        {items.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-500">لا يوجد مشتركين بعد.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-right text-gray-500">
                  <th className="p-2">الاسم</th>
                  <th className="p-2">الجوال</th>
                  <th className="p-2">الباقة</th>
                  <th className="p-2">الحالة</th>
                  <th className="p-2">انتهاء</th>
                  <th className="p-2">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.id} className="border-t">
                    <td className="p-2">{s.name}</td>
                    <td className="p-2 ltr">{s.phone}</td>
                    <td className="p-2">
                      <Select
                        value={s.plan}
                        onChange={(e) => onUpdate(s.id!, { plan: e.target.value })}
                      >
                        <option value="individual">أفراد</option>
                        <option value="business">أعمال</option>
                        <option value="government">حكومي</option>
                      </Select>
                    </td>
                    <td className="p-2">
                      <Select
                        value={s.status}
                        onChange={(e) => onUpdate(s.id!, { status: e.target.value as Subscriber["status"] })}
                      >
                        <option value="active">نشط</option>
                        <option value="paused">موقوف</option>
                        <option value="expired">منتهي</option>
                      </Select>
                    </td>
                    <td className="p-2">
                      {s.expiresAt ? new Date(s.expiresAt).toLocaleDateString("ar-SA") : "-"}
                    </td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        <SecondaryButton onClick={() => onDelete(s.id!)} className="text-rose-600">
                          حذف
                        </SecondaryButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </main>
  );
}
