// src/lib/settingsRepo.ts
// مستودع بيانات موحّد: الإعدادات + المشتركين + المواد (Firestore + Storage)
// يعمل على بيئة المتصفح (SDK العميل). يحترم قواعد Firestore التي قمتَ بضبطها.
// ملاحظة: يتطلب وجود مفاتيح Firebase العامة في .env.local (NEXT_PUBLIC_FIREBASE_*)

import {
  initializeApp,
  getApps,
  type FirebaseApp,
} from "firebase/app";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  deleteDoc,
  type DocumentData,
  type Unsubscribe,
  Timestamp,
} from "firebase/firestore";
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

// ==============================
// Firebase bootstrap (آمن idempotent)
// ==============================
let _app: FirebaseApp | null = null;
function getFirebase() {
  if (!_app) {
    const cfg = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };

    // فحص مبسّط لتجّنب أخطاء "undefined"
    for (const [k, v] of Object.entries(cfg)) {
      if (!v) {
        // لا نرمي خطأ – نسهّل عليك التعرف بسرعة
        console.warn(`[settingsRepo] Missing env var: ${k}`);
      }
    }

    _app = getApps().length ? getApps()[0] : initializeApp(cfg);
  }
  const db = getFirestore(_app);
  const storage = getStorage(_app);
  return { db, storage };
}

// ==============================
// Types (واجهات بيانات موحّدة)
// ==============================

export type SidebarItemType = "internal" | "route" | "external";

export interface SidebarItem {
  id: string;
  label: string;
  path: string;
  icon?: string;
  type: SidebarItemType;
  visible: boolean;
}

export interface ThemeModel {
  primary: string;          // اللون الأساسي (hex)
  mode: "system" | "light" | "dark";
  radius: number;           // نصف القطر px (للعناصر)
}

export interface SettingsModel {
  theme: ThemeModel;
  sidebar: SidebarItem[];
  notes?: string;
}

export interface SettingsDoc {
  model: SettingsModel;
  updatedAt?: Timestamp;
  createdAt?: Timestamp;
}

export interface Subscriber {
  id?: string;
  name: string;
  phone: string;
  tier?: string;       // الباقة
  status?: "نشط" | "موقوف" | "منتهي" | string;
  kind?: "أفراد" | "منشأة" | string;
  expiresAt?: Timestamp | null;
  createdAt?: Timestamp;
}

export interface MaterialItem {
  id?: string;
  title: string;
  content?: string;
  category?: string;
  fileUrl?: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  storagePath?: string; // للحذف من التخزين لاحقًا
  createdAt?: Timestamp;
}

// ==============================
// Helpers
// ==============================

function docToObj<T>(d: DocumentData, id?: string): T {
  return ({ id, ...d } as unknown) as T;
}

const SETTINGS_COLLECTION = "settings";
const SETTINGS_DOC_ID = "default";
const SUBSCRIBERS_COLLECTION = "subscribers";
const MATERIALS_COLLECTION = "materials";

// ==============================
// Settings repo
// ==============================

/** جلب الإعدادات (document: settings/default) */
export async function getSettings(): Promise<SettingsModel> {
  const { db } = getFirebase();
  const ref = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    // ننشئ وثيقة افتراضية لطيفة لو أول تشغيل
    const defaultModel: SettingsModel = {
      theme: { primary: "#3B82F6", mode: "system", radius: 12 },
      sidebar: [
        { id: "home", label: "الرئيسية", path: "/dashboard", icon: "Home", type: "internal", visible: true },
        { id: "settings", label: "الإعدادات", path: "/settings", icon: "Settings", type: "internal", visible: true },
      ],
      notes: "",
    };
    await setDoc(ref, {
      model: defaultModel,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    } satisfies SettingsDoc, { merge: true });

    return defaultModel;
  }

  const data = snap.data() as SettingsDoc;
  return data.model;
}

/** حفظ الإعدادات (دمج) */
export async function saveSettings(model: SettingsModel): Promise<void> {
  const { db } = getFirebase();
  const ref = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  // merge:true يحافظ على بقية الحقول (سلامة ضد التحديثات الجزئية)
  await setDoc(
    ref,
    { model, updatedAt: serverTimestamp() } as SettingsDoc,
    { merge: true },
  );
}

/** الاشتراك الفوري لتزامن الإعدادات في الواجهة */
export function subscribeToSettings(
  cb: (model: SettingsModel) => void,
): Unsubscribe {
  const { db } = getFirebase();
  const ref = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) return;
    const data = snap.data() as SettingsDoc;
    cb(data.model);
  });
}

// أسماء بديلة حفاظًا على توافق أي استدعاءات قديمة
export const fetchSettings = getSettings;
export const updateSettings = saveSettings;
export const onSettingsChange = subscribeToSettings;

// ==============================
// Subscribers repo
// ==============================

/** إضافة مشترك */
export async function addSubscriber(sub: Omit<Subscriber, "id" | "createdAt">) {
  const { db } = getFirebase();
  const col = collection(db, SUBSCRIBERS_COLLECTION);
  const docRef = await addDoc(col, {
    ...sub,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/** جلب المشتركين (ترتيب حسب التاريخ تنازليًا) */
export async function listSubscribers(): Promise<Subscriber[]> {
  const { db } = getFirebase();
  const col = collection(db, SUBSCRIBERS_COLLECTION);
  const q = query(col, orderBy("createdAt", "desc"));
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<Subscriber>(d.data(), d.id));
}

/** حذف مشترك */
export async function removeSubscriber(id: string) {
  const { db } = getFirebase();
  await deleteDoc(doc(db, SUBSCRIBERS_COLLECTION, id));
}

// أسماء بديلة للتوافق
export const getSubscribers = listSubscribers;
export const addSub = addSubscriber;
export const deleteSubscriber = removeSubscriber;

// ==============================
// Materials repo (رفع ملف اختياريًا)
// ==============================

/**
 * إضافة مادة.
 * - إن تم تمرير file سيتم رفعه إلى Storage وحفظ رابط الملف داخل الوثيقة.
 */
export async function addMaterial(
  payload: Omit<MaterialItem, "id" | "fileUrl" | "storagePath" | "createdAt">,
  file?: File,
): Promise<string> {
  const { db, storage } = getFirebase();

  let uploaded: {
    url?: string;
    path?: string;
    size?: number;
    mimeType?: string;
    fileName?: string;
  } = {};

  if (file) {
    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    const path = `materials/${Date.now()}_${safeName}`;
    const sref = storageRef(storage, path);
    const snap = await uploadBytes(sref, file);
    const url = await getDownloadURL(sref);
    uploaded = {
      url,
      path,
      size: snap.metadata.size ? Number(snap.metadata.size) : file.size,
      mimeType: snap.metadata.contentType ?? file.type,
      fileName: safeName,
    };
  }

  const col = collection(db, MATERIALS_COLLECTION);
  const docRef = await addDoc(col, {
    ...payload,
    fileUrl: uploaded.url ?? null,
    storagePath: uploaded.path ?? null,
    size: uploaded.size ?? null,
    mimeType: uploaded.mimeType ?? null,
    fileName: uploaded.fileName ?? null,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

/** جلب المواد (الأحدث أولًا) */
export async function listMaterials(): Promise<MaterialItem[]> {
  const { db } = getFirebase();
  const col = collection(db, MATERIALS_COLLECTION);
  const q = query(col, orderBy("createdAt", "desc"));
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<MaterialItem>(d.data(), d.id));
}

/** حذف مادة + حذف ملفها من التخزين (إن وُجد) */
export async function removeMaterial(id: string) {
  const { db, storage } = getFirebase();
  const ref = doc(db, MATERIALS_COLLECTION, id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const data = snap.data() as MaterialItem;
    if (data.storagePath) {
      try {
        await deleteObject(storageRef(storage, data.storagePath));
      } catch (e) {
        console.warn("[settingsRepo] Failed to delete file from storage:", e);
      }
    }
  }
  await deleteDoc(ref);
}

// أسماء بديلة للتوافق
export const getMaterials = listMaterials;
export const deleteMaterial = removeMaterial;

// ==============================
// واجهة مجمّعة اختيارية (إن تحب تستورد كائن واحد)
// ==============================
export const repo = {
  // settings
  getSettings,
  saveSettings,
  subscribeToSettings,
  fetchSettings,
  updateSettings,
  onSettingsChange,
  // subscribers
  addSubscriber,
  listSubscribers,
  removeSubscriber,
  getSubscribers,
  addSub,
  deleteSubscriber,
  // materials
  addMaterial,
  listMaterials,
  removeMaterial,
  getMaterials,
  deleteMaterial,
};
