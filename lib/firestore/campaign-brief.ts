import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { CampaignBrief } from "@/types";

const COLLECTION = "campaignBriefs";

export async function getCampaignBriefs(): Promise<CampaignBrief[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const q = query(collection(db, COLLECTION), orderBy("updatedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as CampaignBrief));
}

export async function getCampaignBrief(
  id: string
): Promise<CampaignBrief | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as CampaignBrief;
}

export async function createCampaignBrief(
  data: Omit<CampaignBrief, "id">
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

export async function updateCampaignBrief(
  id: string,
  data: Partial<CampaignBrief>
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase DB is not initialized");
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCampaignBrief(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase DB is not initialized");
  await deleteDoc(doc(db, COLLECTION, id));
}
