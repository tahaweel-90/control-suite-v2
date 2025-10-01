"use client";
import React, { PropsWithChildren, ReactNode } from "react";

type Props = {
  label?: ReactNode;
  hint?: ReactNode;
};

export function Row({ label, hint, children }: PropsWithChildren<Props>) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 py-2">
      <div className="md:col-span-3">
        {label && <div className="text-sm font-medium">{label}</div>}
        {hint && <div className="text-xs text-gray-500 mt-0.5">{hint}</div>}
      </div>
      <div className="md:col-span-9">{children}</div>
    </div>
  );
}
