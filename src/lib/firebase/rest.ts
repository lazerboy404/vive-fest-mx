/**
 * Lector de Firestore por REST para componentes de servidor.
 *
 * Por que REST y no el SDK en el servidor:
 *  - El SDK de admin exige credenciales de servicio (no disponibles en Spark
 *    sin exponer secretos y sin salir del plan gratuito de forma comoda).
 *  - La API REST publica usa la misma apiKey del proyecto y respeta las
 *    Security Rules: lectura publica de notas `published` y de `settings`.
 *  - Permite cachear en el servidor (ISR) => HTML indexable y muy pocas
 *    lecturas diarias, que es lo que importa en el plan Spark.
 */

import { firebaseConfig, isFirebaseConfigured } from "./config";

const API_BASE = "https://firestore.googleapis.com/v1";

type FirestoreValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
};

type FirestoreDoc = {
  name: string;
  fields?: Record<string, FirestoreValue>;
  createTime?: string;
  updateTime?: string;
};

/* -------------------------------------------------------------------------- */
/* Decodificacion de valores                                                   */
/* -------------------------------------------------------------------------- */

function decodeValue(value: FirestoreValue | undefined): unknown {
  if (!value) return null;
  if (value.stringValue !== undefined) return value.stringValue;
  if (value.integerValue !== undefined) return Number(value.integerValue);
  if (value.doubleValue !== undefined) return value.doubleValue;
  if (value.booleanValue !== undefined) return value.booleanValue;
  if (value.timestampValue !== undefined) return value.timestampValue;
  if (value.nullValue !== undefined) return null;
  if (value.arrayValue) {
    return (value.arrayValue.values ?? []).map((v) => decodeValue(v));
  }
  if (value.mapValue) {
    return decodeFields(value.mapValue.fields ?? {});
  }
  return null;
}

function decodeFields(
  fields: Record<string, FirestoreValue>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    out[key] = decodeValue(value);
  }
  return out;
}

function docIdFromName(name: string): string {
  const parts = name.split("/");
  return parts[parts.length - 1] ?? "";
}

function decodeDoc(doc: FirestoreDoc): Record<string, unknown> & { id: string } {
  return {
    id: docIdFromName(doc.name),
    ...decodeFields(doc.fields ?? {}),
  };
}

/* -------------------------------------------------------------------------- */
/* Codificacion de valores (para consultas)                                    */
/* -------------------------------------------------------------------------- */

function encodeValue(value: unknown): FirestoreValue {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map(encodeValue) } };
  }
  if (typeof value === "object") {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      fields[k] = encodeValue(v);
    }
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

/* -------------------------------------------------------------------------- */
/* Transporte                                                                  */
/* -------------------------------------------------------------------------- */

function docsUrl(path: string): string {
  return `${API_BASE}/projects/${firebaseConfig.projectId}/databases/(default)/documents/${path}`;
}

async function runQuery(
  collectionId: string,
  structuredQuery: Record<string, unknown>,
): Promise<Array<Record<string, unknown> & { id: string }>> {
  const url = `${docsUrl("")}:runQuery?key=${firebaseConfig.apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      structuredQuery: { from: [{ collectionId }], ...structuredQuery },
    }),
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `Firestore REST ${res.status}: ${detail.slice(0, 300) || res.statusText}`,
    );
  }

  const payload = (await res.json()) as Array<{
    document?: FirestoreDoc;
    readTime?: string;
  }>;

  return payload
    .filter((row) => Boolean(row.document))
    .map((row) => decodeDoc(row.document as FirestoreDoc));
}

/**
 * Consulta con `where` + `orderBy`.
 *
 * Sin `orderBy` en las consultas del sitio: Firestore exige un indice
 * compuesto para combinar un filtro de igualdad con un ordenamiento, y en el
 * plan Spark cada indice es friccion innecesaria. Los filtros de igualdad
 * solos no piden indice, y el orden se resuelve en memoria (son decenas de
 * notas, no millones).
 *
 * El reintento NUNCA quita los filtros: quitar el filtro de `status` haria que
 * la consulta pidiera borradores, y las reglas la rechazarian con 403. Si algo
 * falla, se quita solo el `orderBy`.
 */
export async function queryCollection(
  collectionId: string,
  options: {
    where?: Array<{ field: string; op: string; value: unknown }>;
    orderBy?: Array<{ field: string; direction: "ASCENDING" | "DESCENDING" }>;
    limit?: number;
  } = {},
): Promise<Array<Record<string, unknown> & { id: string }>> {
  if (!isFirebaseConfigured) return [];

  const buildQuery = (withOrder: boolean) => {
    const query: Record<string, unknown> = {};
    if (options.where?.length) {
      const filters = options.where.map((w) => ({
        fieldFilter: {
          field: { fieldPath: w.field },
          op: w.op,
          value: encodeValue(w.value),
        },
      }));
      query.where =
        filters.length === 1
          ? filters[0]
          : { compositeFilter: { op: "AND", filters } };
    }
    if (withOrder && options.orderBy?.length) {
      query.orderBy = options.orderBy.map((o) => ({
        field: { fieldPath: o.field },
        direction: o.direction,
      }));
    }
    if (options.limit) query.limit = options.limit;
    return query;
  };

  try {
    return await runQuery(collectionId, buildQuery(true));
  } catch (error) {
    // Solo reintentamos sin ordenar, y solo si el error es de indice faltante.
    const message = error instanceof Error ? error.message : "";
    const needsIndex = message.includes("requires an index");
    if (!needsIndex || !options.orderBy?.length) throw error;

    console.warn(
      `[firestore] "${collectionId}" pide un indice compuesto; se consulta sin orderBy y se ordena en memoria.`,
    );
    return await runQuery(collectionId, buildQuery(false));
  }
}

/** Lee un documento unico. Devuelve null si no existe o si no hay config. */
export async function getDocument(
  path: string,
): Promise<(Record<string, unknown> & { id: string }) | null> {
  if (!isFirebaseConfigured) return null;
  try {
    const res = await fetch(`${docsUrl(path)}?key=${firebaseConfig.apiKey}`, {
      next: { revalidate: 60 },
    });
    if (res.status === 404) return null;
    if (!res.ok) return null;
    const doc = (await res.json()) as FirestoreDoc;
    return decodeDoc(doc);
  } catch {
    return null;
  }
}

export { isFirebaseConfigured };
