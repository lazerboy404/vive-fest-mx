import { NextResponse } from "next/server";

import { getRadioSettings } from "@/lib/posts";
import { fallbackNowPlaying, parseNowPlaying } from "@/lib/radio";

export const dynamic = "force-dynamic";

/**
 * Proxy de metadatos "Now Playing".
 *
 * El navegador nunca llama directo a la API del proveedor: eso evita CORS y
 * que la URL del servidor de radio quede expuesta en el cliente. Aqui se
 * normaliza la respuesta de AzuraCast o Icecast a una forma comun.
 */
export async function GET() {
  const settings = await getRadioSettings();

  if (!settings.nowPlayingUrl) {
    return NextResponse.json({
      data: fallbackNowPlaying(settings.stationName, settings.tagline),
      configured: false,
    });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(settings.nowPlayingUrl, {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`Upstream ${res.status}`);

    const payload = await res.json();
    const data = parseNowPlaying(payload, settings.provider);

    return NextResponse.json(
      { data, configured: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.warn(
      "[now-playing] No se pudo leer la API:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json({
      data: fallbackNowPlaying(settings.stationName, settings.tagline),
      configured: true,
      error: "upstream_unavailable",
    });
  }
}
