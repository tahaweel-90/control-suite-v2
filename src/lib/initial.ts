// src/lib/initial.ts
import type { SettingsModel } from "@/types/ui";
import { uid } from "./uid";

export const initialModel: SettingsModel = {
  theme: { mode: "system", primary: "#0ea5e9", radius: 12 },
  sidebar: [
    { id: uid("sb"), label: "الرئيسية",   path: "/dashboard",  type: "internal", visible: true, icon: "Home" },
    { id: uid("sb"), label: "الإعدادات",  path: "/settings",   type: "internal", visible: true, icon: "Settings" },
    { id: uid("sb"), label: "القوالب",    path: "/templates",  type: "internal", visible: true, icon: "Layers" },
    { id: uid("sb"), label: "المواد",     path: "/materials",  type: "internal", visible: true, icon: "Files" },
    { id: uid("sb"), label: "المشتركين",  path: "/subscribers",type: "internal", visible: true, icon: "Users" },
    { id: uid("sb"), label: "التقارير",   path: "/reports",    type: "internal", visible: true, icon: "LineChart" },
    { id: uid("sb"), label: "التشغيل الحي", path: "/live",      type: "internal", visible: true, icon: "PlayCircle" },
    { id: uid("sb"), label: "سجل النشاط", path: "/activity",   type: "internal", visible: true, icon: "Activity" },
  ],
  templates: [
    {
      id: uid("tpl"),
      title: "قالب أساسي",
      icon: "Monitor",
      color: "#0ea5e9",
      group: "أساسي",
      enabled: true,
      links: [
        { id: uid("lnk"), label: "لوحة التحكم", type: "route", value: "/dashboard", target: "_self", enabled: true },
        { id: uid("lnk"), label: "الإعدادات",   type: "route", value: "/settings",  target: "_self", enabled: true },
        { id: uid("lnk"), label: "التشغيل الحي", type: "route", value: "/live",     target: "_self", enabled: true },
      ],
    },
  ],
};

export function cloneInitial(): SettingsModel {
  return JSON.parse(JSON.stringify(initialModel)) as SettingsModel;
}
