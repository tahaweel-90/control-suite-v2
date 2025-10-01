"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SidebarItem } from "@/types/ui";
import Icon from "@/components/Icon";

export default function SidebarNav({ items }: { items: SidebarItem[] }) {
  const pathname = usePathname();
  const list = Array.isArray(items) ? items.filter((x) => x.visible !== false) : [];

  return (
    <nav className="space-y-1">
      {list.map((it) => {
        const active = it.type === "internal" && pathname?.startsWith(it.path || "");
        const cls =
          "flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-gray-100 " +
          (active ? "bg-gray-100 font-semibold" : "");
        return it.type === "external" ? (
          <a key={it.id} href={it.path} target="_blank" rel="noreferrer" className={cls}>
            {it.icon && <Icon name={it.icon} />}
            <span>{it.label}</span>
          </a>
        ) : (
          <Link key={it.id} href={it.path || "#"} className={cls}>
            {it.icon && <Icon name={it.icon} />}
            <span>{it.label}</span>
          </Link>
        );
      })}
      {list.length === 0 && <div className="text-xs text-gray-500">لا عناصر.</div>}
    </nav>
  );
}
