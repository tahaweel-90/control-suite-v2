"use client";
import React, { PropsWithChildren, useEffect } from "react";
import { usePathname } from "next/navigation";
import SidebarNav from "@/components/SidebarNav";
import ThemeApplier from "@/components/ThemeApplier";
import UserBadge from "@/components/UserBadge";
import { useSettingsStore } from "@/store/useSettingsStore";
import { signOut } from "next-auth/react";

export default function RootShell({ children }: PropsWithChildren<{}>) {
  const init = useSettingsStore((s) => s.init);
  const items = useSettingsStore((s) => s.model.sidebar ?? []);
  const pathname = usePathname();
  useEffect(() => { init(); }, [init]);
  if (pathname === "/login") return <>{children}</>;

  return (
    <div className="min-h-screen flex">
      <ThemeApplier />
      <aside className="w-64 shrink-0 border-r bg-white px-4 py-6 flex flex-col">
        <div className="mb-6 space-y-1">
          <div className="text-lg font-bold">القانون الذكي ⚖️</div>
          <div className="text-xs text-gray-500">لوحة التحكم</div>
        </div>
        <div className="flex-1 overflow-auto">
          <SidebarNav items={items} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          <UserBadge />
          <button
            onClick={() => signOut({ callbackUrl: "/login", redirect: true })}
            className="rounded-xl border bg-white px-3 py-2 text-xs hover:bg-gray-50"
          >
            خروج
          </button>
        </div>
      </aside>
      <main className="flex-1 bg-gray-50">{children}</main>
    </div>
  );
}
