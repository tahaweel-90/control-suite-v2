"use client";
import React from "react";
import * as Icons from "lucide-react";

export default function Icon({ name, className }: { name?: string; className?: string }) {
  const Fallback = (Icons as any)["Circle"];
  const Cmp = (name && (Icons as any)[name]) || Fallback;
  return <Cmp className={className ?? "w-4 h-4"} />;
}
