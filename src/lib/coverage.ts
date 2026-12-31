/**
 * Capa de datos publica de las coberturas.
 *
 * Mismo patron que `posts.ts`: corre en el servidor, cachea 60 s, lee por
 * REST y respeta las Security Rules (solo `status == 'published'` es visible
 * para quien no es editor). Si Firebase no esta configurado o la coleccion
 * viene vacia, se usa el album de ejemplo de `demo-data.ts`.
 */

import { DEMO_COVERAGES } from "./demo-data";
import { getDocument, isFirebaseConfigured, queryCollection } from "./firebase/rest";
import {
  MAX_COVERAGE_PHOTOS,
  type Coverage,
  type CoveragePhoto,
} from "./types";

function toIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object" && value !== null && "seconds" in value) {
    const seconds = Number((value as { seconds: number }).seconds);
    if (Number.isFinite(seconds)) return new Date(seconds * 1000).toISOString();
  }
  return null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function normalizePhoto(raw: unknown): CoveragePhoto | null {
  if (typeof raw === "string") {
    return raw ? { url: raw, caption: "" } : null;
  }
  if (typeof raw === "object" && raw !== null) {
    const map = raw as Record<string, unknown>;
    const url = asString(map.url);
    if (!url) return null;
    return { url, caption: asString(map.caption) };
  }
  return null;
}

export function normalizeCoverage(
  raw: Record<string, unknown> & { id: string },
): Coverage {
  const photos = Array.isArray(raw.photos)
    ? raw.photos.map(normalizePhoto).filter((p): p is CoveragePhoto => p !== null).slice(0, MAX_COVERAGE_PHOTOS)
    : [];

  return {
    id: raw.id,
    title: asString(raw.title, "Sin título"),
    slug: asString(raw.slug, raw.id),
    event: asString(raw.event),
    eventDate: toIso(raw.eventDate),
    venue: asString(raw.venue),
    description: asString(raw.description),
    coverImage: asString(raw.coverImage) || photos[0]?.url || "",
    coverImageAlt: asString(raw.coverImageAlt) || asString(raw.title),
    author: asString(raw.author, "Redacción Vive Fest"),
    status: asString(raw.status, "draft") === "published" ? "published" : "draft",
    featured: asBoolean(raw.featured),
    photos,
    publishedAt: toIso(raw.publishedAt),
    createdAt: toIso(raw.createdAt),
    updatedAt: toIso(raw.updatedAt),
  };
}

function sortByEventDateDesc(items: Coverage[]): Coverage[] {
  return [...items].sort((a, b) => {
    const aTime = a.eventDate ? Date.parse(a.eventDate) : a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const bTime = b.eventDate ? Date.parse(b.eventDate) : b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return bTime - aTime;
  });
}

/** Albumes publicados, del evento mas reciente primero. */
export async function getPublishedCoverages(limit = 24): Promise<Coverage[]> {
  if (!isFirebaseConfigured) {
    return sortByEventDateDesc(DEMO_COVERAGES).slice(0, limit);
  }
  try {
    const rows = await queryCollection("coverages", {
      where: [{ field: "status", op: "EQUAL", value: "published" }],
      limit,
    });
    const items = rows.map(normalizeCoverage).filter((c) => c.status === "published");
    if (!items.length) return sortByEventDateDesc(DEMO_COVERAGES).slice(0, limit);
    return sortByEventDateDesc(items);
  } catch (error) {
    console.error("[data] getPublishedCoverages fallo:", error);
    return sortByEventDateDesc(DEMO_COVERAGES).slice(0, limit);
  }
}

export async function getCoverageBySlug(slug: string): Promise<Coverage | null> {
  if (!isFirebaseConfigured) {
    return DEMO_COVERAGES.find((c) => c.slug === slug) ?? null;
  }
  try {
    const rows = await queryCollection("coverages", {
      where: [
        { field: "status", op: "EQUAL", value: "published" },
        { field: "slug", op: "EQUAL", value: slug },
      ],
      limit: 1,
    });
    const found = rows.map(normalizeCoverage).find((c) => c.slug === slug);
    if (found) return found;
    // Mismo criterio que las notas: si la coleccion esta vacia (sin sembrar)
    // se cae al demo; si hay publicados pero no este slug, es un 404 real.
    const anyPublished = await queryCollection("coverages", {
      where: [{ field: "status", op: "EQUAL", value: "published" }],
      limit: 1,
    });
    if (anyPublished.length === 0) {
      return DEMO_COVERAGES.find((c) => c.slug === slug) ?? null;
    }
    return null;
  } catch (error) {
    console.error("[data] getCoverageBySlug fallo:", error);
    return DEMO_COVERAGES.find((c) => c.slug === slug) ?? null;
  }
}

export async function getFeaturedCoverage(coverages?: Coverage[]): Promise<Coverage | null> {
  const list = coverages ?? (await getPublishedCoverages(24));
  if (!list.length) return null;
  return list.find((c) => c.featured) ?? list[0];
}

export async function getAllPublishedCoverageSlugs(): Promise<
  Array<{ slug: string; publishedAt: string | null }>
> {
  const items = await getPublishedCoverages(200);
  return items.map((c) => ({ slug: c.slug, publishedAt: c.publishedAt }));
}

export async function getCoverageDocument(id: string): Promise<Record<string, unknown> | null> {
  return getDocument(`coverages/${id}`);
}
