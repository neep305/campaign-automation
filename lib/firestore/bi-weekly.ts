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
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { BiWeeklyReport, WeeklyStatus, WeeklyDetail } from "@/types";

const COLLECTION = "biWeeklyReports";

export async function getBiWeeklyReports(): Promise<BiWeeklyReport[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const q = query(collection(db, COLLECTION), orderBy("year", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as BiWeeklyReport));
}

export async function getBiWeeklyReport(
  id: string
): Promise<BiWeeklyReport | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as BiWeeklyReport;
}

export async function createBiWeeklyReport(
  data: Omit<BiWeeklyReport, "id">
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

export async function updateBiWeeklyReport(
  id: string,
  data: Partial<BiWeeklyReport>
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase DB is not initialized");
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// Sub-collection: weekly status
export async function getWeeklyStatuses(
  reportId: string
): Promise<WeeklyStatus[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const q = query(
    collection(db, COLLECTION, reportId, "status"),
    orderBy("start", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as WeeklyStatus));
}

export async function upsertWeeklyStatus(
  reportId: string,
  weekId: string,
  data: Omit<WeeklyStatus, "id">
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase DB is not initialized");
  await setDoc(doc(db, COLLECTION, reportId, "status", weekId), data, {
    merge: true,
  });
}

// Sub-collection: weekly details
export async function getWeeklyDetails(
  reportId: string
): Promise<WeeklyDetail[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const q = query(
    collection(db, COLLECTION, reportId, "details"),
    orderBy("start", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as WeeklyDetail));
}

export async function upsertWeeklyDetail(
  reportId: string,
  weekId: string,
  data: Omit<WeeklyDetail, "id">
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase DB is not initialized");
  await setDoc(doc(db, COLLECTION, reportId, "details", weekId), data, {
    merge: true,
  });
}
