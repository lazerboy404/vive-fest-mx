/**
 * Configuracion de Firebase leida de variables de entorno publicas.
 *
 * Si las variables no existen el sitio entra en MODO DEMO: sirve contenido
 * de ejemplo desde `src/lib/demo-data.ts` para que el build de Vercel nunca
 * falle por falta de llaves.
 */

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

/** true cuando hay proyecto + apiKey: se puede hablar con Firestore/Auth. */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId,
);

export const cloudinaryConfig = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "",
  uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "",
};

export const isCloudinaryConfigured = Boolean(
  cloudinaryConfig.cloudName && cloudinaryConfig.uploadPreset,
);

export const siteConfig = {
  name: "Vive Fest MX",
  shortName: "Vive Fest",
  description:
    "Revista digital de música y festivales en México: carteles, reseñas, coberturas y la radio que suena todo el día.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000",
  locale: "es_MX",
  twitter: "@vivefestmx",
  instagram: "https://instagram.com/vivefestmx",
  facebook: "https://facebook.com/vivefestmx",
  tiktok: "https://tiktok.com/@vivefestmx",
  youtube: "https://youtube.com/@vivefestmx",
  logo: "/images/logo.jpg",
};
