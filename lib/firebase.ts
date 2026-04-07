import { FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
import { Auth, getAuth } from "firebase/auth";
import { Firestore, getFirestore } from "firebase/firestore";
import { getResolvedFirebaseConfig } from "@/firebase/index";

const firebaseConfig = getResolvedFirebaseConfig();

let app: FirebaseApp | null = null;

function hasFirebaseConfig() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

function getFirebaseApp(): FirebaseApp {
  if (!hasFirebaseConfig()) {
    throw new Error("Firebase config is not set. Please configure NEXT_PUBLIC_FIREBASE_* env vars.");
  }
  if (!app) {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  }
  return app;
}

export function getFirebaseAuth(): Auth | null {
  if (typeof window === "undefined") return null;
  return getAuth(getFirebaseApp());
}

export function getFirebaseDb(): Firestore | null {
  if (typeof window === "undefined") return null;
  return getFirestore(getFirebaseApp());
}
