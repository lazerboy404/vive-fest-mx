"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { Equalizer } from "./equalizer";
import { NowPlayingInfo } from "./now-playing";
import { useRadio } from "./radio-provider";
import { sanitizeEmbedCode } from "@/lib/embed";

/**
 * Barra de radio fija en la parte inferior.
 *
 * - Montada en el Root Layout: persiste entre navegaciones.
 * - Modo `stream`: controles propios (play/pause, volumen, mute, estados).
 * - Modo `embed`: renderiza el iframe pegado en /admin dentro de la barra.
 * - En movil se puede minimizar a una pildora compacta.
 */
export function RadioBar() {
  const {
    settings,
    status,
    isPlaying,
    isMuted,
    volume,
    errorMessage,
    isExpanded,
    hasStream,
    toggle,
    setVolume,
    toggleMute,
    retry,
    setExpanded,
  } = useRadio();

  const pathname = usePathname();
  const [isMinimized, setIsMinimized] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const embedHtml = useMemo(
    () => (settings.mode === "embed" ? sanitizeEmbedCode(settings.embedCode) : ""),
    [settings.mode, settings.embedCode],
  );

  // El panel editorial no lleva la barra publica: ahi se configura, no se escucha.
  if (pathname?.startsWith("/admin")) return null;
  if (!settings.enabled) return null;
  if (settings.mode === "stream" && !hasStream) return null;
  if (settings.mode === "embed" && !embedHtml) return null;

  const isOffline = status === "offline";
  const isLoading = status === "loading";
  const isReconnecting = status === "reconnecting";
  const spacer = <div className="h-28 sm:h-32" aria-hidden="true" />;

  /* ---------------------------------------------------------------- */
  /* Modo embed                                                        */
  /* ---------------------------------------------------------------- */
  if (settings.mode === "embed") {
    return (
      <>
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50">
          <div className="pointer-events-auto mx-auto max-w-6xl overflow-hidden rounded-t-[var(--radius-panel)] border-t border-white/12 bg-night/72 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_-8px_40px_-12px_rgba(0,0,0,0.7)]">
            <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                <span className="clamp-1 text-[0.72rem] font-semibold text-muted">
                  {settings.stationName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMinimized((v) => !v)}
                className="text-[0.7rem] font-semibold text-muted transition-colors hover:text-cream"
              >
                {isMinimized ? "Mostrar" : "Ocultar"}
              </button>
            </div>
            {!isMinimized && (
              <div
                className="radio-embed h-[88px] overflow-hidden sm:h-[80px] lg:h-[76px] [&_iframe]:-mt-[34px] [&_iframe]:block [&_iframe]:h-[152px] [&_iframe]:sm:-mt-[34px] [&_iframe]:sm:h-[152px] [&_iframe]:lg:-mt-[52px] [&_iframe]:lg:h-[152px] [&_iframe]:w-[calc(100%+2px)] [&_iframe]:-ml-px [&_iframe]:border-0 [&_iframe]:[border-radius:0]"
                dangerouslySetInnerHTML={{ __html: embedHtml }}
              />
            )}
          </div>
        </div>
        {spacer}
      </>
    );
  }

  /* ---------------------------------------------------------------- */
  /* Modo stream                                                       */
  /* ---------------------------------------------------------------- */

  const statusLabel = isOffline
    ? "Fuera del aire"
    : isReconnecting
      ? "Reconectando…"
      : isLoading
        ? "Cargando…"
        : isPlaying
          ? "Sonando"
          : "En pausa";

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50">
        <div
          className={`pointer-events-auto mx-auto max-w-6xl rounded-t-[var(--radius-panel)] border-t border-white/12 bg-night/72 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_-8px_40px_-12px_rgba(0,0,0,0.7)] transition-all duration-300 ${
            isExpanded ? "border-coral/40" : ""
          }`}
        >
        <div className="flex items-center gap-3 px-4 py-2 sm:gap-4 sm:px-5 sm:py-2.5">
          {/* Play / Pause */}
          <button
            type="button"
            onClick={isOffline ? retry : toggle}
            aria-label={
              isOffline
                ? "Reintentar conexión"
                : isPlaying
                  ? "Pausar radio"
                  : "Reproducir radio"
            }
            className="group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full brand-gradient text-white shadow-glow-coral transition-transform hover:scale-105 active:scale-95"
          >
            {isLoading || isReconnecting ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : isOffline ? (
              <RetryIcon />
            ) : isPlaying ? (
              <PauseIcon />
            ) : (
              <PlayIcon />
            )}
          </button>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <NowPlayingInfo compact={!isExpanded} />
          </div>

          {/* Controles de escritorio */}
          <div className="hidden items-center gap-2.5 sm:flex">
            <span
              className={`mr-1 text-[0.68rem] font-medium ${
                isOffline ? "text-coral" : "text-muted"
              }`}
            >
              {statusLabel}
            </span>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Activar sonido" : "Silenciar"}
              className="flex h-8 w-8 items-center justify-center text-muted transition-colors hover:text-cream"
            >
              {isMuted || volume === 0 ? <MuteIcon /> : <VolumeIcon />}
            </button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label="Volumen de la radio"
              className="radio-volume h-6 w-20 cursor-pointer appearance-none rounded-full bg-transparent accent-coral"
              style={{
                background: `linear-gradient(to right, #FF4D6D 0%, #FF8A3D ${
                  (isMuted ? 0 : volume) * 100
                }%, rgba(255,255,255,0.14) ${(isMuted ? 0 : volume) * 100}%)`,
                backgroundSize: "100% 4px",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            />

            <Equalizer active={isPlaying} bars={5} className="ml-1 h-5" />
          </div>

          {/* Boton expandir (movil) */}
          <button
            type="button"
            onClick={() => setExpanded(!isExpanded)}
            aria-label={isExpanded ? "Contraer reproductor" : "Expandir reproductor"}
            className="flex h-8 w-8 shrink-0 items-center justify-center text-muted transition-colors hover:text-cream sm:hidden"
          >
            <ChevronIcon up={isExpanded} />
          </button>
        </div>

        {/* Panel expandido en movil */}
        {isExpanded && (
          <div className="border-t border-hairline px-4 py-3 sm:hidden">
            <div className="flex items-center justify-between gap-3">
              <span
                className={`text-[0.7rem] font-medium ${
                  isOffline ? "text-coral" : "text-muted"
                }`}
              >
                {statusLabel}
              </span>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Activar sonido" : "Silenciar"}
                className="flex h-8 w-8 items-center justify-center text-muted"
              >
                {isMuted || volume === 0 ? <MuteIcon /> : <VolumeIcon />}
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label="Volumen de la radio"
              className="radio-volume mt-1 h-6 w-full cursor-pointer appearance-none rounded-full bg-transparent"
              style={{
                background: `linear-gradient(to right, #FF4D6D 0%, #FF8A3D ${
                  (isMuted ? 0 : volume) * 100
                }%, rgba(255,255,255,0.14) ${(isMuted ? 0 : volume) * 100}%)`,
                backgroundSize: "100% 4px",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            />
            {errorMessage && (
              <p className="mt-2 text-[0.7rem] leading-snug text-mango">
                {errorMessage}
              </p>
            )}
          </div>
        )}

        {/* Aviso de error en escritorio */}
        {errorMessage && !isExpanded && (
          <div className="hidden border-t border-hairline px-4 py-1.5 sm:block">
            <p className="text-[0.7rem] text-mango">{errorMessage}</p>
          </div>
        )}
        </div>
      </div>

      {/* Espaciador: evita que la barra tape el final del contenido */}
      {mounted && spacer}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Iconos                                                                      */
/* -------------------------------------------------------------------------- */

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.54.84l10.29-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="4" width="4" height="16" rx="1.2" />
      <rect x="14" y="4" width="4" height="16" rx="1.2" />
    </svg>
  );
}

function RetryIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3.2-6.9" />
      <path d="M3 4v5h5" />
    </svg>
  );
}

function VolumeIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

function MuteIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </svg>
  );
}

function ChevronIcon({ up }: { up: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ transform: up ? "rotate(180deg)" : undefined }}
    >
      <path d="m6 15 6-6 6 6" />
    </svg>
  );
}

