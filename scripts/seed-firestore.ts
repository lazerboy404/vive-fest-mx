/**
 * Siembra las notas de ejemplo en Firestore (una sola vez).
 *
 * Uso:  npx tsx scripts/seed-firestore.ts
 *
 * Inicia sesion con la cuenta del equipo (Firebase Auth) y escribe los 10
 * documentos de `src/lib/seed-data.ts` con IDs fijos: volver a correrlo
 * actualiza, no duplica.
 *
 * Las credenciales se leen de .env.local (SEED_EMAIL / SEED_PASSWORD) para no
 * dejarlas escritas en el repositorio.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { SEED_POSTS } from "../src/lib/seed-data";
import { readingTimeFromHtml } from "../src/lib/format";

/* -------------------------------------------------------------------------- */
/* Variables de entorno                                                       */
/* -------------------------------------------------------------------------- */

function loadEnv(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const file of [".env.local", ".env"]) {
    try {
      const raw = readFileSync(resolve(process.cwd(), file), "utf8");
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eq = trimmed.indexOf("=");
        if (eq < 0) continue;
        const key = trimmed.slice(0, eq).trim();
        let value = trimmed.slice(eq + 1).trim();
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }
        out[key] = value;
      }
    } catch {
      /* archivo ausente: se ignora */
    }
  }
  return out;
}

const env = loadEnv();
const API_KEY = env.NEXT_PUBLIC_FIREBASE_API_KEY;
const PROJECT_ID = env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const EMAIL = env.SEED_EMAIL;
const PASSWORD = env.SEED_PASSWORD;

if (!API_KEY || !PROJECT_ID) {
  console.error("Falta NEXT_PUBLIC_FIREBASE_API_KEY o NEXT_PUBLIC_FIREBASE_PROJECT_ID en .env.local");
  process.exit(1);
}
if (!EMAIL || !PASSWORD) {
  console.error("Falta SEED_EMAIL o SEED_PASSWORD en .env.local");
  process.exit(1);
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function isoDaysAgo(days: number): string {
  const date = new Date();
  date.setUTCHours(15, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString();
}

/** Convierte un valor de JS al formato de valor de Firestore REST. */
function toFsValue(value: unknown): Record<string, unknown> {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map(toFsValue) } };
  }
  if (typeof value === "object") {
    const fields: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      fields[k] = toFsValue(v);
    }
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

function toFsFields(obj: Record<string, unknown>): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) fields[k] = toFsValue(v);
  return fields;
}

/* -------------------------------------------------------------------------- */
/* Ejecucion                                                                  */
/* -------------------------------------------------------------------------- */

async function main() {
  console.log(`Proyecto: ${PROJECT_ID}`);
  console.log(`Cuenta:   ${EMAIL}`);

  // 1. Login
  const authRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD, returnSecureToken: true }),
    },
  );

  if (!authRes.ok) {
    const detail = await authRes.text();
    console.error(`\nLogin fallo (${authRes.status}): ${detail.slice(0, 300)}`);
    process.exit(1);
  }

  const auth = (await authRes.json()) as { idToken: string; localId: string };
  console.log(`Login OK (uid ${auth.localId})\n`);

  // 2. Escribir cada nota con su ID fijo
  let ok = 0;
  let failed = 0;

  for (const seed of SEED_POSTS) {
    const publishedAt = isoDaysAgo(seed.daysAgo);
    const doc = {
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
      readingTime: readingTimeFromHtml(seed.content),
      publishedAt,
      createdAt: publishedAt,
      updatedAt: publishedAt,
    };

    const res = await fetch(`${DOCS}/posts/${seed.id}?key=${API_KEY}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${auth.idToken}`,
      },
      body: JSON.stringify({ fields: toFsFields(doc) }),
    });

    if (res.ok) {
      ok += 1;
      console.log(`  OK   ${seed.slug}`);
    } else {
      failed += 1;
      const detail = await res.text();
      console.log(`  FAIL ${seed.slug} -> ${res.status} ${detail.slice(0, 160)}`);
    }
  }

  // 3. Ajustes de radio (Radio Paradise como demo)
  const radio = {
    enabled: true,
    mode: "stream",
    stationName: "Vive Fest Radio",
    tagline: "La banda sonora del festival, todo el día",
    streamUrl: "https://stream.radioparadise.com/aac-320",
    provider: "icecast",
    nowPlayingUrl: "https://api.radioparadise.com/api/now_playing?chan=0",
    embedCode: "",
    fallbackArtwork: "/images/logo.jpg",
    updatedAt: new Date().toISOString(),
  };

  const radioRes = await fetch(`${DOCS}/settings/radio?key=${API_KEY}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.idToken}`,
    },
    body: JSON.stringify({ fields: toFsFields(radio) }),
  });

  if (radioRes.ok) {
    console.log("\n  OK   settings/radio");
  } else {
    failed += 1;
    const detail = await radioRes.text();
    console.log(`\n  FAIL settings/radio -> ${radioRes.status} ${detail.slice(0, 160)}`);
  }

  console.log(`\nResultado: ${ok} notas escritas, ${failed} fallos.`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
