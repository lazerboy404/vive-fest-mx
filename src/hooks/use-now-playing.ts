"use client";

import { useEffect, useRef, useState } from "react";

import type { NowPlaying } from "@/lib/types";

/**
 * Consulta los metadatos de "Now Playing" cada 15 s.
 *
 * La peticion va a /api/now-playing (proxy del servidor) para evitar CORS y
 * para no exponer la URL de la API del proveedor en el navegador.
 *
 * Se pausa cuando la pestana esta oculta: menos peticiones, menos lecturas.
 */

const POLL_INTERVAL = 15_000;

export function useNowPlaying(
  nowPlayingUrl: string,
  enabled: boolean,
): { data: NowPlaying | null; isLoading: boolean } {
  const [data, setData] = useState<NowPlaying | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!enabled || !nowPlayingUrl) {
      setData(null);
      return;
    }

    let cancelled = false;

    const fetchNowPlaying = async () => {
      if (typeof document !== "undefined" && document.hidden) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        setIsLoading(true);
        const res = await fetch("/api/now-playing", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = (await res.json()) as { data?: NowPlaying };
        if (!cancelled && payload.data) setData(payload.data);
      } catch (error) {
        if ((error as { name?: string })?.name === "AbortError") return;
        // Silencioso: el provider mantiene el fallback (logo + estacion).
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void fetchNowPlaying();
    const timer = setInterval(fetchNowPlaying, POLL_INTERVAL);

    const onVisibility = () => {
      if (!document.hidden) void fetchNowPlaying();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      abortRef.current?.abort();
    };
  }, [nowPlayingUrl, enabled]);

  return { data, isLoading };
}
