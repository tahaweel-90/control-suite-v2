"use client";

import React from "react";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="min-h-screen grid place-items-center p-8">
      <div className="text-center space-y-3">
        <div className="text-3xl font-bold">حدث خطأ غير متوقع</div>
        <p className="text-gray-500 text-sm break-all">{error?.message}</p>
        <button onClick={() => reset()} className="rounded-xl border bg-white px-4 py-2 text-sm hover:bg-gray-50">
          إعادة المحاولة
        </button>
      </div>
    </main>
  );
}
