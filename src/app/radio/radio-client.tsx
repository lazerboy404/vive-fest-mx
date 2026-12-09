"use client";

import Link from "next/link";

import { NowPlayingInfo } from "@/components/radio/now-playing";
import { useRadio } from "@/components/radio/radio-provider";

/**
 * Vista extendida de la radio. Los controles reales viven en la barra fija
 * del Root Layout; aqui se muestra el estado grande y accesos rapidos.
 */
export function RadioPageClient() {
  const { settings, status, isPlaying, toggle, retry, hasStream } = useRadio();

  const isOffline = status === "offline";
  const isReconnecting = status === "reconnecting";
  const isLoading = status === "loading";

  const statusLabel = isOffline
    ? "Fuera del aire"
    : isReconnecting
      ? "Reconectando"
      : isLoading
        ? "Cargando"
        : isPlaying
          ? "Sonando"
          : "En pausa";

  return (
    <div className="mt-8">
      <div className="glass-panel-lg relative mt-8 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-coral/30 blur-[80px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-mango/25 blur-[80px]"
        />

        <div className="relative p-5 sm:p-8">
          <NowPlayingInfo />

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={isOffline ? retry : toggle}
              disabled={!hasStream && settings.mode === "stream"}
              className="rounded-full brand-gradient px-6 py-2.5 text-[0.85rem] font-semibold text-white shadow-glow-coral transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isOffline
                ? "Reintentar conexión"
                : isLoading || isReconnecting
                  ? "Conectando…"
                  : isPlaying
                    ? "Pausar"
                    : "Reproducir"}
            </button>

            <span
              className={`inline-flex items-center gap-2 text-[0.78rem] font-medium ${
                isOffline
                  ? "text-coral"
                  : isReconnecting
                    ? "text-mango"
                    : "text-muted"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isOffline
                    ? "bg-coral"
                    : isReconnecting
                      ? "bg-mango"
                      : isPlaying
                        ? "animate-live-dot bg-coral"
                        : "bg-muted/50"
                }`}
              />
              {statusLabel}
            </span>
          </div>

          {!hasStream && settings.mode === "stream" && (
            <p className="mt-4 rounded-xl border border-mango/30 bg-mango/10 px-4 py-3 text-[0.8rem] leading-relaxed text-mango backdrop-blur-md">
              La estación aún no tiene una URL de stream configurada. Entra a{" "}
              <Link href="/admin/radio" className="underline">
                /admin/radio
              </Link>{" "}
              para pegar la URL HTTPS de tu servidor (AzuraCast, Zeno.fm, Icecast).
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <InfoCard
          title="Sin cortes"
          body="El reproductor vive en el layout raíz: puedes navegar entre notas y la música sigue."
        />
        <InfoCard
          title="Metadatos"
          body="Si configuras la API de Now Playing, verás carátula, tema y artista en tiempo real."
        />
        <InfoCard
          title="Agnóstico"
          body="AzuraCast, Icecast, Zeno.fm o un widget embed. Se cambia desde el panel, sin tocar código."
        />
      </div>
    </div>
  );
}

function InfoCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="glass-panel p-4">
      <h2 className="font-display text-[1.05rem] font-semibold tracking-[-0.01em] text-cream">
        {title}
      </h2>
      <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">{body}</p>
    </div>
  );
}
