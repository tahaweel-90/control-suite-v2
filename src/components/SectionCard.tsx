"use client";
import React, { PropsWithChildren, ReactNode } from "react";

type Props = {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export function SectionCard({ title, subtitle, actions, className, children }: PropsWithChildren<Props>) {
  return (
    <section className={`rounded-2xl border bg-white p-5 ${className ?? ""}`}>
      {(title || subtitle || actions) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h3 className="text-base font-semibold">{title}</h3>}
            {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </header>
      )}
      <div>{children}</div>
    </section>
  );
}
