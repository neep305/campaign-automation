import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { PerformanceReport, OwnedCampaignRow, PaidCampaignRow } from "@/types";

const COLLECTION = "performanceReports";

export async function getPerformanceReports(): Promise<PerformanceReport[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const q = query(collection(db, COLLECTION), orderBy("year", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as PerformanceReport));
}

export async function getPerformanceReport(
  id: string
): Promise<PerformanceReport | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as PerformanceReport;
}

export async function createPerformanceReport(
  data: Omit<PerformanceReport, "id">
): Promise<string> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase DB is not initialized");
  const ref = await addDoc(collection(db, COLLECTION), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updatePerformanceReport(
  id: string,
  data: Partial<PerformanceReport>
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase DB is not initialized");
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// Sub-collection: owned campaign rows
export async function getOwnedCampaignRows(
  reportId: string
): Promise<OwnedCampaignRow[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const q = query(
    collection(db, COLLECTION, reportId, "campaigns"),
    where("type", "==", "owned"),
    orderBy("order", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as OwnedCampaignRow));
}

export async function upsertOwnedCampaignRow(
  reportId: string,
  rowId: string,
  data: OwnedCampaignRow & { order: number; type: "owned" }
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase DB is not initialized");
  await setDoc(doc(db, COLLECTION, reportId, "campaigns", rowId), data, {
    merge: true,
  });
}

// Sub-collection: paid campaign rows
export async function getPaidCampaignRows(
  reportId: string
): Promise<PaidCampaignRow[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const q = query(
    collection(db, COLLECTION, reportId, "campaigns"),
    where("type", "==", "paid"),
    orderBy("order", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as PaidCampaignRow));
}
