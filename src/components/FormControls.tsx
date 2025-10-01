"use client";
import React, { ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes } from "react";
import clsx from "classnames";

export function Label({ children }: { children: React.ReactNode }) {
  return <span className="text-xs text-gray-600">{children}</span>;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={clsx(
        "w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/30",
        props.className
      )}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={clsx(
        "w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/30",
        props.className
      )}
    />
  );
}

export function SecondaryButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={clsx(
        "inline-flex items-center rounded-xl border bg-white px-3 py-2 text-sm hover:bg-gray-50",
        props.className
      )}
    />
  );
}

export function PrimaryButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={clsx(
        "inline-flex items-center rounded-xl bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700",
        props.className
      )}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
      <span
        onClick={() => onChange(!checked)}
        className={clsx(
          "relative inline-flex h-5 w-9 items-center rounded-full transition",
          checked ? "bg-blue-600" : "bg-gray-300"
        )}
      >
        <span
          className={clsx(
            "inline-block h-4 w-4 transform rounded-full bg-white transition",
            checked ? "translate-x-4" : "translate-x-1"
          )}
        />
      </span>
      {label && <span className="text-sm">{label}</span>}
    </label>
  );
}
