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
  type Coverage,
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

/**
 * Album de ejemplo: solo para el modo demo (sin Firebase). Las fotos son
 * imagenes de festival de prueba del repo y no representan cobertura real.
 */
export const DEMO_COVERAGES: Coverage[] = [
  {
    id: "demo-cobertura-vive-latino",
    title: "Vive Latino: el Foro Sol a media luz",
    slug: "vive-latino-foro-sol",
    event: "Vive Latino 2026",
    eventDate: "2026-03-21T20:00:00.000Z",
    venue: "Foro Sol, Ciudad de México",
    description:
      "Tres días, un recinto que se llena antes de la primera canción y la misma pregunta en cada entrevista: ¿qué cambió desde el año pasado? Esto es lo que quedó en foto.",
    coverImage: "/images/real/escenario-noche.jpg",
    coverImageAlt: "Escenario principal de noche, luces sobre el público",
    author: "Redacción Vive Fest",
    status: "published",
    featured: true,
    photos: [
      { url: "/images/real/escenario-noche.jpg", caption: "El escenario principal, minutos antes de que arranque la noche. Foto: PinkBeachPlanet (CC BY-SA 4.0)." },
      { url: "/images/real/festival-dia.jpg", caption: "El escenario principal a plena luz, con humo y público en primera fila. Foto: PinkBeachPlanet (CC BY-SA 4.0)." },
      { url: "/images/real/publico-festival.jpg", caption: "El público antes del primer tema, con la gorra de cámara y los brazos al aire. Foto: Artaxerxes (CC BY 4.0)." },
      { url: "/images/real/ceremonia-escenario.jpg", caption: "El arco de neón marca la entrada: por aquí pasa todo el que llega al festival. Foto: ProtoplasmaKid (CC BY-SA 4.0)." },
      { url: "/images/real/ceremonia-crowd.jpg", caption: "La multitud ya está dentro y el festival todavía no empieza. Foto: ProtoplasmaKid (CC BY-SA 4.0)." },
      { url: "/images/real/dj-set.jpg", caption: "La DJ calienta la cabina entre set y set, con los auriculares puestos y el portátil de stickers. Foto: Kergourlay (CC BY-SA 4.0)." },
      { url: "/images/real/banda-en-vivo.jpg", caption: "Dos guitarras en silueta, luz verde y humo: el primer riff ya está en el aire. Foto: Slyronit (CC BY-SA 4.0)." },
      { url: "/images/real/recinto-atardecer.jpg", caption: "El recinto al atardecer, con el sol justo sobre el escenario y la gente acomodándose. Foto: Pjotr Mahhonin (CC BY-SA 4.0)." },
      { url: "/images/real/consola-sonido.jpg", caption: "La mezcla en directo: alguien detrás de la consola ajusta el set antes de que suene. Foto: Shixart1985 (CC BY 2.0)." },
    ],
    publishedAt: isoDaysAgo(9),
    createdAt: isoDaysAgo(9),
    updatedAt: isoDaysAgo(9),
  },
];
