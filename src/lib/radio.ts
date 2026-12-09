/**
 * Normalizadores de metadatos "Now Playing".
 *
 * El reproductor es agnostico al proveedor: aqui se traduce la respuesta de
 * AzuraCast o de Icecast/Zeno.fm a una forma comun. Agregar un proveedor nuevo
 * es escribir una funcion mas y sumarla al mapa PROVIDER_PARSERS.
 */

import type { NowPlaying, RadioProvider } from "./types";

type Json = Record<string, unknown>;

function asRecord(value: unknown): Json {
  return value && typeof value === "object" ? (value as Json) : {};
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/**
 * AzuraCast: GET /api/nowplaying/{station}
 * {
 *   is_online, listeners: { current },
 *   live: { is_live, streamer_name },
 *   now_playing: { song: { text, title, artist, art } },
 * }
 */
function parseAzuraCast(payload: Json): NowPlaying {
  const nowPlaying = asRecord(payload.now_playing);
  const song = asRecord(nowPlaying.song);
  const live = asRecord(payload.live);
  const listeners = asRecord(payload.listeners);

  const isLive = Boolean(live.is_live);
  const streamer = asString(live.streamer_name);
  const artist = asString(song.artist);
  const title = asString(song.title) || asString(song.text);

  return {
    title: title || "Transmisión en vivo",
    artist: isLive && streamer ? streamer : artist || "Vive Fest Radio",
    artwork: asString(song.art) || null,
    isLive,
    listeners: asNumber(listeners.current),
    source: "azuracast",
  };
}

/**
 * Icecast / Zeno.fm: GET /status-json.xsl
 * { icestats: { source: { title, artist, server_name, listeners } } }
 * `source` puede ser un objeto o un arreglo de objetos.
 */
function parseIcecast(payload: Json): NowPlaying {
  const icestats = asRecord(payload.icestats);
  const rawSource = icestats.source;
  const source = Array.isArray(rawSource)
    ? asRecord(rawSource[0])
    : asRecord(rawSource);

  const titleField = asString(source.title);
  const artistField = asString(source.artist);
  const serverName = asString(source.server_name);

  // Icecast suele entregar "Artista - Tema" en `title` sin campo artist.
  let artist = artistField;
  let title = titleField;
  if (!artist && titleField.includes(" - ")) {
    const [left, ...rest] = titleField.split(" - ");
    artist = left.trim();
    title = rest.join(" - ").trim();
  }

  return {
    title: title || serverName || "Transmisión en vivo",
    artist: artist || serverName || "Vive Fest Radio",
    artwork: null,
    // Icecast no expone si hay locutor; se asume AutoDJ salvo que el
    // administrador configure un proveedor con ese dato.
    isLive: false,
    listeners: asNumber(source.listeners),
    source: "icecast",
  };
}

/**
 * SomaFM / listas de "ultimas canciones": { songs: [ { title, artist, albumArt } ] }
 * No es un proveedor de streaming, pero su endpoint JSON publico es comodo
 * para probar el reproductor sin montar un servidor propio.
 */
function parseSongList(payload: Json): NowPlaying {
  const songs = Array.isArray(payload.songs)
    ? payload.songs
    : Array.isArray(payload.data)
      ? payload.data
      : [];
  const first = asRecord(songs[0]);

  return {
    title: asString(first.title) || "Transmisión en vivo",
    artist: asString(first.artist) || "Vive Fest Radio",
    artwork: asString(first.albumArt) || asString(first.artwork) || null,
    isLive: false,
    listeners: null,
    source: "icecast",
  };
}

/**
 * Radio Paradise: GET /api/now_playing?chan=0
 * { artist, title, album, cover }
 * No es AzuraCast ni Icecast, pero su API publica es perfecta para probar el
 * reproductor con caratula real.
 */
function parseRadioParadise(payload: Json): NowPlaying {
  return {
    title: asString(payload.title) || "Transmisión en vivo",
    artist: asString(payload.artist) || "Vive Fest Radio",
    artwork:
      asString(payload.cover) ||
      asString(payload.cover_med) ||
      asString(payload.cover_small) ||
      null,
    isLive: false,
    listeners: null,
    source: "icecast",
  };
}

const PROVIDER_PARSERS: Record<RadioProvider, (payload: Json) => NowPlaying> = {
  azuracast: parseAzuraCast,
  icecast: parseIcecast,
};

/**
 * Elige el parser segun la forma real de la respuesta, no solo por el
 * proveedor seleccionado. Asi un endpoint de "ultimas canciones" o un
 * Icecast servido por otro panel no rompen el reproductor.
 */
export function parseNowPlaying(
  payload: unknown,
  provider: RadioProvider,
): NowPlaying {
  const data = asRecord(payload);

  if (data.now_playing || data.is_online !== undefined) {
    return parseAzuraCast(data);
  }
  if (data.icestats || data.icastats) {
    return parseIcecast(data);
  }
  if (Array.isArray(data.songs) || Array.isArray(data.data)) {
    return parseSongList(data);
  }
  if (data.cover !== undefined && data.artist !== undefined) {
    return parseRadioParadise(data);
  }

  const parser = PROVIDER_PARSERS[provider] ?? parseAzuraCast;
  return parser(data);
}

/** Respuesta cuando no hay API configurada o el servidor no responde. */
export function fallbackNowPlaying(
  stationName: string,
  tagline: string,
): NowPlaying {
  return {
    title: stationName,
    artist: tagline,
    artwork: null,
    isLive: false,
    listeners: null,
    source: "fallback",
  };
}

/** true si la URL parece un manifiesto HLS (requiere hls.js en el navegador). */
export function isHlsUrl(url: string): boolean {
  return /\.m3u8(\?|$)/i.test(url.trim());
}

/** Solo se aceptan streams HTTPS: Vercel sirve el sitio por HTTPS y el
 *  navegador bloquea audio mixto (http://) como contenido inseguro. */
export function isSecureStreamUrl(url: string): boolean {
  return /^https:\/\//i.test(url.trim());
}
