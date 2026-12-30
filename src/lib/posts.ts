/**
 * Capa de datos del sitio publico.
 *
 * Todas las funciones se ejecutan en el servidor (Server Components) y
 * cachean 60 s. Si Firebase no esta configurado devuelven el contenido demo.
 */

import { DEMO_POSTS, DEMO_RADIO_SETTINGS } from "./demo-data";
import { getDocument, isFirebaseConfigured, queryCollection } from "./firebase/rest";
import { readingTimeFromHtml } from "./format";
import {
  DEFAULT_RADIO_SETTINGS,
  isCategorySlug,
  type CategorySlug,
  type Post,
  type RadioSettings,
} from "./types";

/* -------------------------------------------------------------------------- */
/* Normalizacion                                                               */
/* -------------------------------------------------------------------------- */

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

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function normalizePost(
  raw: Record<string, unknown> & { id: string },
): Post {
  const content = asString(raw.content);
  const category = isCategorySlug(asString(raw.category))
    ? (asString(raw.category) as CategorySlug)
    : "noticias";

  return {
    id: raw.id,
    title: asString(raw.title, "Sin título"),
    slug: asString(raw.slug, raw.id),
    category,
    excerpt: asString(raw.excerpt),
    coverImage: asString(raw.coverImage),
    coverImageAlt: asString(raw.coverImageAlt) || asString(raw.title),
    content,
    author: asString(raw.author, "Redacción Vive Fest"),
    status: asString(raw.status, "draft") === "published" ? "published" : "draft",
    featured: asBoolean(raw.featured),
    tags: Array.isArray(raw.tags)
      ? raw.tags.filter((t): t is string => typeof t === "string")
      : [],
    gallery: Array.isArray(raw.gallery)
      ? raw.gallery.filter((u): u is string => typeof u === "string" && u.length > 0).slice(0, 12)
      : [],
    readingTime: asNumber(raw.readingTime) || readingTimeFromHtml(content),
    publishedAt: toIso(raw.publishedAt),
    createdAt: toIso(raw.createdAt),
    updatedAt: toIso(raw.updatedAt),
  };
}

export function normalizeRadioSettings(
  raw: Record<string, unknown> | null,
): RadioSettings {
  if (!raw) return DEFAULT_RADIO_SETTINGS;
  const modeRaw = asString(raw.mode, "stream");
  const mode =
    modeRaw === "embed" || modeRaw === "spotify" ? modeRaw : "stream";
  const provider =
    asString(raw.provider, "azuracast") === "icecast" ? "icecast" : "azuracast";

  return {
    enabled: asBoolean(raw.enabled, true),
    mode,
    stationName: asString(raw.stationName, DEFAULT_RADIO_SETTINGS.stationName),
    tagline: asString(raw.tagline, DEFAULT_RADIO_SETTINGS.tagline),
    streamUrl: asString(raw.streamUrl),
    provider,
    nowPlayingUrl: asString(raw.nowPlayingUrl),
    embedCode: asString(raw.embedCode),
    fallbackArtwork:
      asString(raw.fallbackArtwork) || DEFAULT_RADIO_SETTINGS.fallbackArtwork,
    spotifyUri: asString(raw.spotifyUri),
    updatedAt: toIso(raw.updatedAt),
  };
}

/* -------------------------------------------------------------------------- */
/* Consultas                                                                   */
/* -------------------------------------------------------------------------- */

function sortByDateDesc(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => {
    const aTime = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const bTime = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return bTime - aTime;
  });
}

/**
 * Notas publicadas, mas recientes primero.
 * `limit` acota las lecturas diarias: el feed pide 24, las relacionadas 3.
 */
export async function getPublishedPosts(limit = 24): Promise<Post[]> {
  if (!isFirebaseConfigured) {
    return sortByDateDesc(DEMO_POSTS).slice(0, limit);
  }

  try {
    const rows = await queryCollection("posts", {
      where: [{ field: "status", op: "EQUAL", value: "published" }],
      limit,
    });

    const posts = rows
      .map(normalizePost)
      .filter((post) => post.status === "published");

    if (!posts.length) return sortByDateDesc(DEMO_POSTS).slice(0, limit);
    return sortByDateDesc(posts);
  } catch (error) {
    console.error("[data] getPublishedPosts fallo:", error);
    return sortByDateDesc(DEMO_POSTS).slice(0, limit);
  }
}

export async function getPostsByCategory(
  category: CategorySlug,
  limit = 24,
): Promise<Post[]> {
  if (!isFirebaseConfigured) {
    return sortByDateDesc(DEMO_POSTS.filter((p) => p.category === category)).slice(
      0,
      limit,
    );
  }

  try {
    const rows = await queryCollection("posts", {
      where: [
        { field: "status", op: "EQUAL", value: "published" },
        { field: "category", op: "EQUAL", value: category },
      ],
      limit,
    });

    const posts = rows
      .map(normalizePost)
      .filter((p) => p.status === "published" && p.category === category);

    if (!posts.length) {
      return sortByDateDesc(
        DEMO_POSTS.filter((p) => p.category === category),
      ).slice(0, limit);
    }
    return sortByDateDesc(posts);
  } catch (error) {
    console.error("[data] getPostsByCategory fallo:", error);
    return sortByDateDesc(DEMO_POSTS.filter((p) => p.category === category)).slice(
      0,
      limit,
    );
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (!isFirebaseConfigured) {
    return DEMO_POSTS.find((p) => p.slug === slug) ?? null;
  }

  try {
    const rows = await queryCollection("posts", {
      where: [
        { field: "status", op: "EQUAL", value: "published" },
        { field: "slug", op: "EQUAL", value: slug },
      ],
      limit: 1,
    });
    const found = rows.map(normalizePost).find((p) => p.slug === slug);
    if (found) return found;

    // La nota no esta en Firestore. Antes de dar 404 hay que distinguir dos
    // casos que se parecen: (a) la coleccion esta vacia porque aun no se
    // sembro, y (b) la nota existio y se borro o despublico.
    // Solo en (a) se cae al demo. En (b) el 404 es la respuesta correcta:
    // resucitar una nota borrada desde el demo seria peor que el 404.
    const anyPublished = await queryCollection("posts", {
      where: [{ field: "status", op: "EQUAL", value: "published" }],
      limit: 1,
    });
    if (anyPublished.length === 0) {
      return DEMO_POSTS.find((p) => p.slug === slug) ?? null;
    }
    return null;
  } catch (error) {
    console.error("[data] getPostBySlug fallo:", error);
    return DEMO_POSTS.find((p) => p.slug === slug) ?? null;
  }
}

/** Nota destacada para el Hero: la marcada como featured mas reciente. */
export async function getHeroPost(posts?: Post[]): Promise<Post | null> {
  const list = posts ?? (await getPublishedPosts(24));
  if (!list.length) return null;
  return list.find((p) => p.featured) ?? list[0];
}

/** Relacionadas: misma categoria primero, luego recientes. */
export function pickRelatedPosts(
  current: Post,
  pool: Post[],
  count = 3,
): Post[] {
  const others = pool.filter((p) => p.id !== current.id);
  const sameCategory = others.filter((p) => p.category === current.category);
  const rest = others.filter((p) => p.category !== current.category);
  return [...sameCategory, ...rest].slice(0, count);
}

export async function getRadioSettings(): Promise<RadioSettings> {
  if (!isFirebaseConfigured) return DEMO_RADIO_SETTINGS;
  try {
    const doc = await getDocument("settings/radio");
    if (!doc) return DEMO_RADIO_SETTINGS;
    return normalizeRadioSettings(doc);
  } catch (error) {
    console.error("[data] getRadioSettings fallo:", error);
    return DEMO_RADIO_SETTINGS;
  }
}

/** Todos los slugs publicados, para sitemap y generateStaticParams. */
export async function getAllPublishedSlugs(): Promise<
  Array<{ slug: string; publishedAt: string | null }>
> {
  const posts = await getPublishedPosts(200);
  return posts.map((p) => ({ slug: p.slug, publishedAt: p.publishedAt }));
}
