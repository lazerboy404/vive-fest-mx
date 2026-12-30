/**
 * Modo demo: el sitio funciona sin Firebase.
 *
 * Cuando `NEXT_PUBLIC_FIREBASE_*` no esta configurado, las paginas leen de
 * aqui. Sirve para ver el proyecto completo en Vercel antes de crear el
 * proyecto de Firebase, y para que `npm run build` nunca dependa de la red.
 */

import { readingTimeFromHtml } from "./format";
import { SEED_POSTS } from "./seed-data";
import {
  DEFAULT_RADIO_SETTINGS,
  type Post,
  type RadioSettings,
} from "./types";

function isoDaysAgo(days: number): string {
  const date = new Date();
  date.setUTCHours(15, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString();
}

export const DEMO_POSTS: Post[] = SEED_POSTS.map((seed) => ({
  id: seed.id,
  title: seed.title,
  slug: seed.slug,
  category: seed.category,
  excerpt: seed.excerpt,
  coverImage: seed.coverImage,
  coverImageAlt: seed.coverImageAlt,
  content: seed.content.trim(),
  author: seed.author,
  status: "published" as const,
  featured: seed.featured,
  tags: seed.tags,
  gallery: [],
  readingTime: readingTimeFromHtml(seed.content),
  publishedAt: isoDaysAgo(seed.daysAgo),
  createdAt: isoDaysAgo(seed.daysAgo),
  updatedAt: isoDaysAgo(seed.daysAgo),
}));

/**
 * Stream publico HTTPS de prueba (Radio Paradise, stream abierto) y su API de
 * metadatos con caratula. Sirve solo para validar el reproductor; reemplazalo
 * por tu servidor en /admin/radio.
 */
export const DEMO_RADIO_SETTINGS: RadioSettings = {
  ...DEFAULT_RADIO_SETTINGS,
  enabled: true,
  mode: "stream",
  stationName: "Vive Fest Radio",
  tagline: "La banda sonora del festival, todo el día.",
  streamUrl: "https://stream.radioparadise.com/aac-320",
  provider: "icecast",
  nowPlayingUrl: "https://api.radioparadise.com/api/now_playing?chan=0",
  embedCode: "",
};
