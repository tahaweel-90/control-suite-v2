"use client";

import React from "react";
import { useSession } from "next-auth/react";

export default function UserBadge() {
  const { data } = useSession();
  const email = data?.user?.email ?? "غير مسجل";
  return (
    <div className="rounded-xl border bg-white px-3 py-2 text-xs text-gray-600">
      المستخدم: <span className="font-semibold ltr">{email}</span>
    </div>
  );
}
