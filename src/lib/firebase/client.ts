"use client";

/**
 * Cliente Firebase modular (v10+). Solo se inicializa en el navegador y solo
 * cuando hay configuracion valida. Se usa exclusivamente para Auth y para el
 * CRUD del panel /admin.
 */

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

import { firebaseConfig, isFirebaseConfigured } from "./config";

let cachedApp: FirebaseApp | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase no esta configurado. Agrega NEXT_PUBLIC_FIREBASE_* en .env.local",
    );
  }
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getDb(): Firestore {
  return getFirestore(getFirebaseApp());
}

export function getFirebaseAuth(): Auth {
  return getAuth(getFirebaseApp());
}

export { isFirebaseConfigured };
