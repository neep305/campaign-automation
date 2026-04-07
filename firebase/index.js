// Shared Firebase web config for local/test fallback.
export const firebaseConfig = {
  apiKey: "AIzaSyAT_McYhxuAJiXU-FbNf4qDJnNLD89H12c",
  authDomain: "ac-report-automation.firebaseapp.com",
  projectId: "ac-report-automation",
  storageBucket: "ac-report-automation.firebasestorage.app",
  messagingSenderId: "811632405713",
  appId: "1:811632405713:web:77d0f3c576e3557222e9f0",
  measurementId: "G-VDH2341QDK"
};

export function getResolvedFirebaseConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || firebaseConfig.apiKey,
    authDomain:
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || firebaseConfig.authDomain,
    projectId:
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || firebaseConfig.projectId,
    storageBucket:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || firebaseConfig.storageBucket,
    messagingSenderId:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
      firebaseConfig.messagingSenderId,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || firebaseConfig.appId,
  };
}