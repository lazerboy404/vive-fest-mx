"use client";

/**
 * Operaciones de escritura del panel (SDK modular en el navegador).
 *
 * Solo se ejecutan con sesion iniciada: las Security Rules exigen
 * `request.auth != null` para escribir en `posts` y `settings`.
 */

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit as limitTo,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import { getDb } from "@/lib/firebase/client";
import { normalizeCoverage } from "@/lib/coverage";
import { normalizePost, normalizeRadioSettings } from "@/lib/posts";
import { readingTimeFromHtml, slugify } from "@/lib/format";
import { SEED_POSTS } from "@/lib/seed-data";
import {
  DEFAULT_RADIO_SETTINGS,
  MAX_COVERAGE_PHOTOS,
  type Coverage,
  type CoveragePhoto,
  type Post,
  type RadioSettings,
} from "@/lib/types";

/* -------------------------------------------------------------------------- */
/* Notas                                                                       */
/* -------------------------------------------------------------------------- */

export interface PostInput {
  title: string;
  slug: string;
  category: Post["category"];
  excerpt: string;
  coverImage: string;
  coverImageAlt: string;
  content: string;
  author: string;
  status: Post["status"];
  featured: boolean;
  tags: string[];
  /** Fotos adjuntas del festival (URLs de Cloudinary). Máximo 12. */
  gallery: string[];
}

/** Lista todas las notas (borradores incluidos) para el panel. */
export async function listAllPosts(): Promise<Post[]> {
  const db = getDb();
  const q = query(
    collection(db, "posts"),
    orderBy("updatedAt", "desc"),
    limitTo(200),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) =>
    normalizePost({ id: docSnap.id, ...docSnap.data() }),
  );
}

export async function getPostById(id: string): Promise<Post | null> {
  const db = getDb();
  const snap = await getDoc(doc(db, "posts", id));
  if (!snap.exists()) return null;
  return normalizePost({ id: snap.id, ...snap.data() });
}

/** Verifica que el slug no exista ya en otra nota. */
export async function isSlugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const db = getDb();
  const q = query(collection(db, "posts"), where("slug", "==", slug), limitTo(5));
  const snapshot = await getDocs(q);
  return snapshot.docs.some((docSnap) => docSnap.id !== exceptId);
}

function toFirestorePayload(input: PostInput) {
  return {
    title: input.title.trim(),
    slug: slugify(input.slug || input.title),
    category: input.category,
    excerpt: input.excerpt.trim(),
    coverImage: input.coverImage.trim(),
    coverImageAlt: input.coverImageAlt.trim() || input.title.trim(),
    content: input.content,
    author: input.author.trim() || "Redacción Vive Fest",
    status: input.status,
    featured: input.featured,
    tags: input.tags,
    gallery: (input.gallery ?? []).filter(Boolean).slice(0, 12),
    readingTime: readingTimeFromHtml(input.content),
  };
}

export async function createPost(input: PostInput): Promise<string> {
  const db = getDb();
  const payload = toFirestorePayload(input);
  const ref = await addDoc(collection(db, "posts"), {
    ...payload,
    publishedAt: input.status === "published" ? serverTimestamp() : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updatePost(id: string, input: PostInput): Promise<void> {
  const db = getDb();
  const ref = doc(db, "posts", id);
  const existing = await getDoc(ref);
  const payload = toFirestorePayload(input);

  // publishedAt se fija la primera vez que se publica y no se pisa al editar.
  const wasPublished = existing.data()?.publishedAt != null;

  await updateDoc(ref, {
    ...payload,
    publishedAt:
      input.status === "published"
        ? wasPublished
          ? existing.data()?.publishedAt
          : serverTimestamp()
        : null,
    updatedAt: serverTimestamp(),
  });
}

export async function deletePost(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), "posts", id));
}

export async function togglePostStatus(post: Post): Promise<void> {
  const db = getDb();
  const nextStatus = post.status === "published" ? "draft" : "published";
  await updateDoc(doc(db, "posts", post.id), {
    status: nextStatus,
    publishedAt: nextStatus === "published" ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  });
}

export async function setFeatured(post: Post, featured: boolean): Promise<void> {
  await updateDoc(doc(getDb(), "posts", post.id), {
    featured,
    updatedAt: serverTimestamp(),
  });
}

/* -------------------------------------------------------------------------- */
/* Coberturas (albumes de eventos)                                            */
/* -------------------------------------------------------------------------- */

export interface CoverageInput {
  title: string;
  slug: string;
  event: string;
  eventDate: string;
  venue: string;
  description: string;
  coverImage: string;
  coverImageAlt: string;
  author: string;
  status: Coverage["status"];
  featured: boolean;
  photos: CoveragePhoto[];
}

/** Lista todos los albumes (borradores incluidos) para el panel. */
export async function listAllCoverages(): Promise<Coverage[]> {
  const db = getDb();
  const q = query(
    collection(db, "coverages"),
    orderBy("updatedAt", "desc"),
    limitTo(200),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) =>
    normalizeCoverage({ id: docSnap.id, ...docSnap.data() }),
  );
}

export async function getCoverageById(id: string): Promise<Coverage | null> {
  const db = getDb();
  const snap = await getDoc(doc(db, "coverages", id));
  if (!snap.exists()) return null;
  return normalizeCoverage({ id: snap.id, ...snap.data() });
}

/** Verifica que el slug no exista ya en otra cobertura. */
export async function isCoverageSlugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const db = getDb();
  const q = query(collection(db, "coverages"), where("slug", "==", slug), limitTo(5));
  const snapshot = await getDocs(q);
  return snapshot.docs.some((docSnap) => docSnap.id !== exceptId);
}

function toCoveragePayload(input: CoverageInput) {
  const photos = (input.photos ?? [])
    .filter((photo) => photo.url.trim())
    .map((photo) => ({ url: photo.url.trim(), caption: photo.caption.trim() }))
    .slice(0, MAX_COVERAGE_PHOTOS);
  return {
    title: input.title.trim(),
    slug: slugify(input.slug || input.title),
    event: input.event.trim(),
    eventDate: input.eventDate ? new Date(input.eventDate).toISOString() : null,
    venue: input.venue.trim(),
    description: input.description.trim(),
    // La portada cae en la primera foto si no se eligio una aparte.
    coverImage: input.coverImage.trim() || photos[0]?.url || "",
    coverImageAlt: input.coverImageAlt.trim() || input.title.trim(),
    author: input.author.trim() || "Redacción Vive Fest",
    status: input.status,
    featured: input.featured,
    photos,
  };
}

export async function createCoverage(input: CoverageInput): Promise<string> {
  const db = getDb();
  const payload = toCoveragePayload(input);
  const ref = await addDoc(collection(db, "coverages"), {
    ...payload,
    publishedAt: input.status === "published" ? serverTimestamp() : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCoverage(id: string, input: CoverageInput): Promise<void> {
  const db = getDb();
  const ref = doc(db, "coverages", id);
  const existing = await getDoc(ref);
  const payload = toCoveragePayload(input);
  const wasPublished = existing.data()?.publishedAt != null;

  await updateDoc(ref, {
    ...payload,
    publishedAt:
      input.status === "published"
        ? wasPublished
          ? existing.data()?.publishedAt
          : serverTimestamp()
        : null,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCoverage(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), "coverages", id));
}

export async function toggleCoverageStatus(coverage: Coverage): Promise<void> {
  await updateDoc(doc(getDb(), "coverages", coverage.id), {
    status: coverage.status === "published" ? "draft" : "published",
    publishedAt: coverage.status === "published" ? null : serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function setCoverageFeatured(coverage: Coverage, featured: boolean): Promise<void> {
  await updateDoc(doc(getDb(), "coverages", coverage.id), {
    featured,
    updatedAt: serverTimestamp(),
  });
}

/* -------------------------------------------------------------------------- */
/* Configuracion de radio                                                      */
/* -------------------------------------------------------------------------- */

export async function getRadioSettingsDoc(): Promise<RadioSettings> {
  const snap = await getDoc(doc(getDb(), "settings", "radio"));
  if (!snap.exists()) return DEFAULT_RADIO_SETTINGS;
  return normalizeRadioSettings(snap.data());
}

export async function saveRadioSettings(
  settings: Omit<RadioSettings, "updatedAt">,
): Promise<void> {
  await setDoc(
    doc(getDb(), "settings", "radio"),
    { ...settings, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

/* -------------------------------------------------------------------------- */
/* Carga de datos de prueba                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Escribe las 6 notas de ejemplo con IDs fijos: recargar no duplica.
 * Tambien deja una configuracion de radio de prueba si aun no existe.
 */
export async function seedDemoContent(): Promise<{
  posts: number;
  radio: boolean;
}> {
  const db = getDb();
  const batch = writeBatch(db);

  for (const seed of SEED_POSTS) {
    const publishedAt = new Date();
    publishedAt.setDate(publishedAt.getDate() - seed.daysAgo);

    batch.set(
      doc(db, "posts", seed.id),
      {
        title: seed.title,
        slug: seed.slug,
        category: seed.category,
        excerpt: seed.excerpt,
        coverImage: seed.coverImage,
        coverImageAlt: seed.coverImageAlt,
        content: seed.content.trim(),
        author: seed.author,
        status: "published",
        featured: seed.featured,
        tags: seed.tags,
        gallery: [],
        readingTime: readingTimeFromHtml(seed.content),
        publishedAt,
        createdAt: publishedAt,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }

  await batch.commit();

  // Radio de prueba solo si el documento no existe todavia.
  const radioRef = doc(db, "settings", "radio");
  const radioSnap = await getDoc(radioRef);
  let radioSeeded = false;

  if (!radioSnap.exists()) {
    await setDoc(radioRef, {
      enabled: true,
      mode: "stream",
      stationName: "Vive Fest Radio",
      tagline: "La banda sonora del festival, todo el día.",
      streamUrl: "https://stream.radioparadise.com/aac-320",
      provider: "icecast",
      nowPlayingUrl: "https://api.radioparadise.com/api/now_playing?chan=0",
      embedCode: "",
      fallbackArtwork: "/images/logo.jpg",
      updatedAt: serverTimestamp(),
    });
    radioSeeded = true;
  }

  return { posts: SEED_POSTS.length, radio: radioSeeded };
}

/** Avisa al sitio publico que refresque el cache (ISR). */
export async function requestRevalidate(): Promise<void> {
  try {
    await fetch("/api/revalidate", {
      method: "POST",
      headers: process.env.NEXT_PUBLIC_REVALIDATE_SECRET
        ? { "x-revalidate-secret": process.env.NEXT_PUBLIC_REVALIDATE_SECRET }
        : undefined,
    });
  } catch {
    /* si falla, el ISR de 60 s igual lo resuelve */
  }
}
