"use client";

import React, { useRef, useState } from "react";
import { storage } from "@/lib/firebaseClient";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function UploadFile({
  onUploaded,
  accept = ".pdf,.doc,.docx,.txt",
  label = "إرفاق ملف",
  pathPrefix = "materials",
}: {
  onUploaded: (meta: { url: string; name: string; size: number; path: string }) => void;
  accept?: string;
  label?: string;
  pathPrefix?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = () => inputRef.current?.click();

  const onFile = async (file?: File | null) => {
    if (!file) return;
    setBusy(true);
    try {
      const ts = Date.now();
      const safe = file.name.replace(/[^\w\-.]+/g, "_");
      const path = `${pathPrefix}/${ts}-${safe}`;
      const r = ref(storage(), path);
      const snap = await uploadBytes(r, file, { contentType: file.type });
      const url = await getDownloadURL(snap.ref);
      onUploaded({ url, name: file.name, size: file.size, path });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={pick} disabled={busy}
              className="rounded-xl border bg-white px-3 py-2 text-sm hover:bg-gray-50">
        {busy ? "جارٍ الرفع…" : label}
      </button>
      <input ref={inputRef} type="file" accept={accept} className="hidden"
             onChange={(e)=>onFile(e.target.files?.[0])} />
    </div>
  );
}
