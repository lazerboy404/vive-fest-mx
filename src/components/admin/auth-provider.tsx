"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";

import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/client";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Traduce los codigos de error de Firebase Auth a mensajes utiles. */
function authErrorMessage(code: string): string {
  switch (code) {
    case "auth/invalid-email":
      return "Ese correo no parece válido.";
    case "auth/user-disabled":
      return "Esta cuenta está deshabilitada.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Correo o contraseña incorrectos.";
    case "auth/too-many-requests":
      return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
    case "auth/network-request-failed":
      return "Sin conexión. Revisa tu red.";
    case "auth/operation-not-allowed":
      return "El acceso con correo y contraseña no está habilitado en Firebase.";
    case "auth/configuration-not-found":
      return "Firebase Auth no está habilitado en este proyecto. En la consola de Firebase abre Authentication → Comenzar y activa el proveedor Correo electrónico/Contraseña.";
    case "auth/api-key-not-valid":
    case "auth/invalid-api-key":
      return "La apiKey de Firebase no es válida. Revisa NEXT_PUBLIC_FIREBASE_API_KEY.";
    case "auth/unauthorized-domain":
      return "Este dominio no está autorizado en Firebase Auth. Agrégalo en Authentication → Settings → Authorized domains.";
    default:
      return "No pudimos iniciar sesión. Inténtalo de nuevo.";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setLoading(false);
      },
      () => setLoading(false),
    );

    return () => unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,
      configured: isFirebaseConfigured,
      signIn: async (email, password) => {
        setError(null);
        try {
          await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
        } catch (err) {
          const code = (err as { code?: string })?.code ?? "";
          setError(authErrorMessage(code));
          throw err;
        }
      },
      signOutUser: async () => {
        await signOut(getFirebaseAuth());
      },
    }),
    [user, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return context;
}
