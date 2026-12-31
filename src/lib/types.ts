/**
 * Tipos compartidos del proyecto Vive Fest MX.
 */

export const CATEGORIES = [
  {
    slug: "festivales",
    label: "Festivales",
    blurb: "Carteles, sedes y fechas confirmadas.",
  },
  {
    slug: "noticias",
    label: "Noticias",
    blurb: "Lo que se mueve en la escena.",
  },
  {
    slug: "resenas",
    label: "Reseñas",
    blurb: "Discos y shows con criterio.",
  },
  {
    slug: "coberturas",
    label: "Coberturas",
    blurb: "Crónicas y fotos desde el campo.",
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as CategorySlug[];

export function isCategorySlug(value: string): value is CategorySlug {
  return (CATEGORY_SLUGS as string[]).includes(value);
}

export function categoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}

export type PostStatus = "draft" | "published";

export interface Post {
  id: string;
  title: string;
  slug: string;
  category: CategorySlug;
  excerpt: string;
  coverImage: string;
  coverImageAlt: string;
  content: string;
  author: string;
  status: PostStatus;
  featured: boolean;
  tags: string[];
  /** Fotos adjuntas del festival, fuera del cuerpo del texto. Máximo 12. */
  gallery: string[];
  readingTime: number;
  /** ISO string en el cliente, Timestamp en Firestore. */
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export type RadioMode = "stream" | "embed" | "spotify";
export type RadioProvider = "azuracast" | "icecast";

export interface RadioSettings {
  enabled: boolean;
  mode: RadioMode;
  stationName: string;
  tagline: string;
  streamUrl: string;
  provider: RadioProvider;
  nowPlayingUrl: string;
  embedCode: string;
  /** Opcional: URL de la caratula por defecto si el proveedor no la entrega. */
  fallbackArtwork: string;
  /** Modo spotify: id de la playlist/album/track (sin el prefijo open.spotify.com). */
  spotifyUri: string;
  updatedAt: string | null;
}

export interface NowPlaying {
  title: string;
  artist: string;
  artwork: string | null;
  isLive: boolean;
  listeners: number | null;
  source: "azuracast" | "icecast" | "fallback";
}

export const DEFAULT_RADIO_SETTINGS: RadioSettings = {
  enabled: true,
  mode: "stream",
  stationName: "Vive Fest Radio",
  tagline: "La banda sonora del festival, todo el día.",
  streamUrl: "",
  provider: "azuracast",
  nowPlayingUrl: "",
  embedCode: "",
  fallbackArtwork: "/images/logo.jpg",
  spotifyUri: "",
  updatedAt: null,
};

/**
 * Foto de un album de cobertura: la URL sube a Cloudinary y el pie se
 * escribe a mano (quien fotografio, el escenario, la banda...).
 */
export interface CoveragePhoto {
  url: string;
  caption: string;
}

/**
 * Cobertura: un album de un evento ya cubierto. Vive aparte de las notas
 * (coleccion `coverages`) porque su contenido es principalmente fotografico:
 * un evento, su fecha, un resumen breve y hasta 24 fotos con pie.
 */
export interface Coverage {
  id: string;
  title: string;
  slug: string;
  /** Nombre del evento, por ejemplo "Vive Latino 2026". */
  event: string;
  /** Fecha del evento (ISO). Puede ser distinta de publishedAt. */
  eventDate: string | null;
  /** Lugar: "Foro Sol, Ciudad de Mexico". */
  venue: string;
  description: string;
  /** Primera foto: tarjeta, hero y miniatura. */
  coverImage: string;
  coverImageAlt: string;
  author: string;
  status: PostStatus;
  featured: boolean;
  photos: CoveragePhoto[];
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export const MAX_COVERAGE_PHOTOS = 24;
