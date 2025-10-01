"use client";

import React, { useState } from "react";
import { uid } from "@/lib/uid";
import { useSettingsStore } from "@/store/useSettingsStore";
import type { Link } from "@/types/ui";

type Props = { templateId: string; links: Link[] };

const TYPES: Array<Link["type"]> = [
  "url","route","tab","tool","ai","security","monitor","whatsapp","video","image","live",
];
const TARGETS: Array<NonNullable<Link["target"]>> = ["_self","_blank"];

export default function LinksEditor({ templateId, links }: Props) {
  const addLink = useSettingsStore((s) => (s as any).addLink) as (templateId: string, link: Link) => void;
  const updateLink = useSettingsStore((s) => (s as any).updateLink) as (
    templateId: string, linkId: string, patch: Partial<Link>
  ) => void;
  const deleteLink = useSettingsStore((s) => (s as any).deleteLink) as (templateId: string, linkId: string) => void;

  const [draft, setDraft] = useState<Pick<Link,"label"|"type"|"value"|"target">>({
    label: "", type: "route", value: "/", target: "_self",
  });

  const create = () => {
    if (!draft.label.trim() || !draft.value.trim()) return;
    const link: Link = {
      id: uid("lnk"),
      label: draft.label.trim(),
      type: draft.type,
      value: draft.value.trim(),
      target: draft.target,
      enabled: true,
    };
    addLink(templateId, link);
    setDraft({ label: "", type: "route", value: "/", target: "_self" });
  };

  const patch = (id: string, change: Partial<Link>) => updateLink(templateId, id, change);
  const remove = (id: string) => deleteLink(templateId, id);

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {links.length === 0 && <div className="text-sm text-gray-500">لا توجد روابط لهذا القالب.</div>}

        {links.map((l) => (
          <div key={l.id} className="grid grid-cols-12 gap-2 items-center rounded border p-2">
            <input
              className="col-span-3 rounded border px-2 py-1"
              value={l.label}
              onChange={(e) => patch(l.id, { label: e.target.value })}
              placeholder="اسم الرابط"
            />
            <select
              className="col-span-2 rounded border px-2 py-1"
              value={l.type}
              onChange={(e) => patch(l.id, { type: e.target.value as Link["type"] })}
            >
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input
              className="col-span-4 rounded border px-2 py-1 ltr"
              value={l.value}
              onChange={(e) => patch(l.id, { value: e.target.value })}
              placeholder="قيمة الرابط (URL أو /route)"
            />
            <select
              className="col-span-1 rounded border px-2 py-1"
              value={l.target ?? "_self"}
              onChange={(e) => patch(l.id, { target: e.target.value as Link["target"] })}
            >
              {TARGETS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <div className="col-span-2 flex items-center justify-end gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={l.enabled !== false}
                  onChange={(e) => patch(l.id, { enabled: e.target.checked })}
                />
                مفعّل
              </label>
              <button
                onClick={() => remove(l.id)}
                className="rounded bg-rose-500 px-3 py-1 text-white hover:bg-rose-600"
                title="حذف الرابط"
              >
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-2 items-center rounded bg-gray-50 p-2">
        <input
          className="col-span-3 rounded border px-2 py-1"
          value={draft.label}
          onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
          placeholder="اسم الرابط"
        />
        <select
          className="col-span-2 rounded border px-2 py-1"
          value={draft.type}
          onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value as Link["type"] }))}
        >
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input
          className="col-span-4 rounded border px-2 py-1 ltr"
          value={draft.value}
          onChange={(e) => setDraft((d) => ({ ...d, value: e.target.value }))}
          placeholder="https://example.com أو /route"
        />
        <select
          className="col-span-1 rounded border px-2 py-1"
          value={draft.target}
          onChange={(e) => setDraft((d) => ({ ...d, target: e.target.value as "_self" | "_blank" }))}
        >
          {TARGETS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <div className="col-span-2 flex justify-end">
          <button onClick={create} className="rounded bg-blue-600 px-3 py-1 text-white hover:bg-blue-700">
            إضافة
          </button>
        </div>
      </div>
    </div>
  );
}
