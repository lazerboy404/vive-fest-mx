/**
 * Utilidades de Spotify para el reproductor propio de la barra de radio.
 *
 * Se usan dos cosas distintas:
 *  - `parseSpotifyLink`: convierte lo que pega el usuario en `{ kind, id }`.
 *    Acepta open.spotify.com, spotify.link y texto pegado con ruido alrededor.
 *  - `fetchSpotifyItem`: lee metadatos publicos de la Web API con el
 *    Client Credentials flow (no necesita login del usuario).
 */

export type SpotifyKind = "track" | "album" | "playlist" | "episode" | "show";

export interface SpotifyRef {
  kind: SpotifyKind;
  id: string;
}

const KINDS: SpotifyKind[] = ["track", "album", "playlist", "episode", "show"];

/** Sacamos la primera URL conocida de un texto pegado desde cualquier lado. */
function firstUrl(text: string): string | null {
  const match = text.match(
    /https?:\/\/[^\s<>"')\]]+/i,
  );
  return match ? match[0].replace(/[.,;:]+$/, "") : null;
}

/**
 * Convierte un enlace (o texto con el enlace dentro) en { kind, id }.
 * Devuelve null si no reconoce nada.
 */
export function parseSpotifyLink(input: string): SpotifyRef | null {
  const found = firstUrl(input ?? "");
  if (!found) return null;

  let url: URL;
  try {
    url = new URL(found);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host !== "open.spotify.com" && host !== "spotify.com") return null;

  const parts = url.pathname.split("/").filter(Boolean);
  let kind = parts[0] ?? "";
  let id = parts[1] ?? "";

  if (!KINDS.includes(kind as SpotifyKind)) {
    // formato con prefijo de idioma: /intl-es/playlist/ID
    const idx = parts.findIndex((p) => KINDS.includes(p as SpotifyKind));
    if (idx >= 0) {
      kind = parts[idx];
      id = parts[idx + 1] ?? "";
    }
  }

  if (!id || !KINDS.includes(kind as SpotifyKind)) return null;
  return { kind: kind as SpotifyKind, id };
}

/** URI que entiende la Web API, por ejemplo spotify:playlist:37i9... */
export function toSpotifyUri(ref: SpotifyRef): string {
  return `spotify:${ref.kind}:${ref.id}`;
}

export interface SpotifyItem {
  name: string;
  type: string;
  artistNames: string;
  /** Imagen cuadrada grande, o null. */
  artwork: string | null;
  /** true si la reproduccion requiere cuenta Premium del oyente. */
  previewOnly: boolean;
  /** Total de pistas, para playlists y albumes. */
  totalTracks: number | null;
  externalUrl: string;
}

/**
 * Lee un item de la Web API de Spotify con Client Credentials.
 * Necesita un client_id y client_secret de una app en
 * https://developer.spotify.com/dashboard
 */
export async function fetchSpotifyItem(
  ref: SpotifyRef,
  clientId: string,
  clientSecret: string,
): Promise<SpotifyItem | null> {
  if (!clientId || !clientSecret) return null;

  const basic = btoa(`${clientId}:${clientSecret}`);

  let token = "";
  try {
    const tok = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${basic}`,
      },
      body: "grant_type=client_credentials",
      cache: "no-store",
    });
    if (!tok.ok) return null;
    const tokJson = (await tok.json()) as { access_token?: string };
    token = tokJson.access_token ?? "";
    if (!token) return null;
  } catch {
    return null;
  }

  try {
    const res = await fetch(
      `https://api.spotify.com/v1/${ref.kind}s/${encodeURIComponent(ref.id)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;

    const images = Array.isArray(data.images)
      ? (data.images as Array<{ url?: string; width?: number }>)
      : [];
    const artwork =
      (images.find((i) => (i.width ?? 0) >= 300)?.url as string) ??
      (images[0]?.url as string) ??
      null;

    const artists = Array.isArray(data.artists)
      ? (data.artists as Array<{ name?: string }>)
          .map((a) => a.name ?? "")
          .filter(Boolean)
      : [];

    const external =
      data.external_urls &&
      typeof data.external_urls === "object" &&
      typeof (data.external_urls as Record<string, unknown>).spotify ===
        "string"
        ? ((data.external_urls as Record<string, string>).spotify ?? "")
        : "";

    return {
      name: typeof data.name === "string" ? data.name : "",
      type: typeof data.type === "string" ? data.type : ref.kind,
      artistNames: artists.join(", "),
      artwork,
      previewOnly: false,
      totalTracks:
        data.tracks && typeof data.tracks === "object"
          ? typeof (data.tracks as Record<string, unknown>).total === "number"
            ? ((data.tracks as Record<string, unknown>).total as number)
            : null
          : null,
      externalUrl: external || `https://open.spotify.com/${ref.kind}/${ref.id}`,
    };
  } catch {
    return null;
  }
}