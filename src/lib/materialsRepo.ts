// src/lib/materialsRepo.ts
// إدارة المواد + رفع ملف اختياريًا إلى Storage

import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import {
  ref as sRef,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
import { db, storage } from "./settingsRepo";

export type Material = {
  id?: string;
  title?: string;
  content?: string;
  fileUrl?: string | null;
  fileName?: string | null;
  createdAt?: any;
};

const MATERIALS = collection(db, "materials");

export function watchMaterials(
  cb: (items: Material[]) => void
) {
  const q = query(MATERIALS, orderBy("createdAt", "desc"));
  return onSnapshot(q, (qs) => {
    cb(qs.docs.map((d) => ({ id: d.id, ...(d.data() as any) })));
  });
}

export async function addMaterial(opts: {
  title?: string;
  content?: string;
  file?: File | null;
}) {
  let fileUrl: string | null = null;
  let fileName: string | null = null;

  if (opts.file) {
    const path = `materials/${Date.now()}-${opts.file.name}`;
    const ref = sRef(storage, path);
    await uploadBytes(ref, opts.file);
    fileUrl = await getDownloadURL(ref);
    fileName = opts.file.name;
  }

  await addDoc(MATERIALS, {
    title: opts.title ?? "",
    content: opts.content ?? "",
    fileUrl,
    fileName,
    createdAt: serverTimestamp(),
  });
}
