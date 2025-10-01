"use client";

import { create } from "zustand";
import type { SettingsModel, SidebarItem, Template, Link, Theme } from "@/types/ui";
import { cloneInitial } from "@/lib/initial";

function byId<T extends { id: string }>(arr: T[], id: string) {
  const i = arr.findIndex((x) => x.id === id);
  return { i, item: i >= 0 ? arr[i] : undefined };
}

type Store = {
  model: SettingsModel;

  init: () => Promise<void>;
  reset: () => Promise<void>;

  setTheme: (patch: Partial<Theme>) => void;

  setSidebar: (items: SidebarItem[]) => void;
  addSidebar: (item: SidebarItem) => void;
  updateSidebar: (id: string, patch: Partial<SidebarItem>) => void;
  removeSidebar: (id: string) => void;

  addTemplate: (tpl: Template) => void;
  updateTemplate: (id: string, patch: Partial<Template>) => void;
  removeTemplate: (id: string) => void;

  addLink: (templateId: string, link: Link) => void;
  updateLink: (templateId: string, linkId: string, patch: Partial<Link>) => void;
  deleteLink: (templateId: string, linkId: string) => void;
};

export const useSettingsStore = create<Store>((set, get) => ({
  model: cloneInitial(),

  init: async () => {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (!res.ok) throw new Error("settings fetch failed");
      const data = (await res.json()) as SettingsModel;
      set({ model: data });
    } catch {
      set({ model: cloneInitial() });
    }
  },

  reset: async () => {
    const fresh = cloneInitial();
    set({ model: fresh });
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fresh),
      });
    } catch {}
  },

  setTheme: (patch) =>
    set((s) => ({ model: { ...s.model, theme: { ...s.model.theme, ...patch } } })),

  setSidebar: (items) => set((s) => ({ model: { ...s.model, sidebar: [...items] } })),

  addSidebar: (item) => set((s) => ({ model: { ...s.model, sidebar: [item, ...s.model.sidebar] } })),

  updateSidebar: (id, patch) =>
    set((s) => {
      const next = [...s.model.sidebar];
      const { i } = byId(next, id);
      if (i >= 0) next[i] = { ...next[i], ...patch };
      return { model: { ...s.model, sidebar: next } };
    }),

  removeSidebar: (id) =>
    set((s) => ({ model: { ...s.model, sidebar: s.model.sidebar.filter((x) => x.id !== id) } })),

  addTemplate: (tpl) =>
    set((s) => ({ model: { ...s.model, templates: [tpl, ...s.model.templates] } })),

  updateTemplate: (id, patch) =>
    set((s) => {
      const next = [...s.model.templates];
      const { i } = byId(next, id);
      if (i >= 0) next[i] = { ...next[i], ...patch };
      return { model: { ...s.model, templates: next } };
    }),

  removeTemplate: (id) =>
    set((s) => ({ model: { ...s.model, templates: s.model.templates.filter((t) => t.id !== id) } })),

  addLink: (templateId, link) =>
    set((s) => {
      const next = [...s.model.templates];
      const { i, item } = byId(next, templateId);
      if (i < 0 || !item) return { model: s.model };
      const links = Array.isArray(item.links) ? item.links : [];
      next[i] = { ...item, links: [link, ...links] };
      return { model: { ...s.model, templates: next } };
    }),

  updateLink: (templateId, linkId, patch) =>
    set((s) => {
      const next = [...s.model.templates];
      const { i, item } = byId(next, templateId);
      if (i < 0 || !item) return { model: s.model };
      const links = [...(item.links ?? [])];
      const { i: j } = byId(links, linkId);
      if (j >= 0) links[j] = { ...links[j], ...patch };
      next[i] = { ...item, links };
      return { model: { ...s.model, templates: next } };
    }),

  deleteLink: (templateId, linkId) =>
    set((s) => {
      const next = [...s.model.templates];
      const { i, item } = byId(next, templateId);
      if (i < 0 || !item) return { model: s.model };
      const links = (item.links ?? []).filter((l) => l.id !== linkId);
      next[i] = { ...item, links };
      return { model: { ...s.model, templates: next } };
    }),
}));
