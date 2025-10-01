// src/lib/subscribersRepo.ts
// إدارة المشتركين مع اشتراك لحظي

import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./settingsRepo";

export type Subscriber = {
  id?: string;
  name?: string;
  phone?: string;
  kind?: "أفراد" | "شركات" | string;
  plan?: string | number;
  status?: "نشط" | "موقوف" | string;
  createdAt?: any;
};

const SUBSCRIBERS = collection(db, "subscribers");

export function watchSubscribers(
  cb: (items: Subscriber[]) => void
) {
  const q = query(SUBSCRIBERS, orderBy("createdAt", "desc"));
  return onSnapshot(q, (qs) =>
    cb(qs.docs.map((d) => ({ id: d.id, ...(d.data() as any) })))
  );
}

export async function addSubscriber(data: {
  name?: string;
  phone?: string;
  kind?: string;
  plan?: string | number;
}) {
  await addDoc(SUBSCRIBERS, {
    name: data.name ?? "",
    phone: data.phone ?? "",
    kind: data.kind ?? "أفراد",
    plan: data.plan ?? "",
    status: "نشط",
    createdAt: serverTimestamp(),
  });
}
