"use client";

import Image from "next/image";

import { Equalizer } from "./equalizer";
import { useRadio } from "./radio-provider";
import { useNowPlaying } from "@/hooks/use-now-playing";

/**
 * Info de "que esta sonando".
 *
 * Si hay API de metadatos configurada muestra caratula, tema y artista con el
 * estado EN VIVO / 24-7. Si no, cae al logo circular de Vive Fest MX con el
 * nombre y eslogan configurados en el admin.
 */
export function NowPlayingInfo({ compact = false }: { compact?: boolean }) {
  const { settings, status, isPlaying } = useRadio();
  const { data } = useNowPlaying(settings.nowPlayingUrl, settings.enabled);

  const hasMetadata = Boolean(data && data.source !== "fallback");
  const artwork = hasMetadata ? data?.artwork : null;
  const title = hasMetadata ? data?.title : settings.stationName;
  const subtitle = hasMetadata ? data?.artist : settings.tagline;
  const isLive = Boolean(hasMetadata && data?.isLive);

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="relative shrink-0">
        <span
          className={`logo-ring inline-flex items-center justify-center ${
            isPlaying ? "animate-spin-slow" : ""
          }`}
          style={{ width: compact ? 38 : 46, height: compact ? 38 : 46 }}
        >
          <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-night">
            {artwork ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={artwork}
                alt={title ?? "Carátula"}
                className="h-full w-full rounded-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <Image
                src={settings.fallbackArtwork || "/images/logo.jpg"}
                alt="Vive Fest MX"
                width={compact ? 38 : 46}
                height={compact ? 38 : 46}
                className="h-full w-full rounded-full object-cover"
              />
            )}
          </span>
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 text-[0.62rem] font-semibold ${
              isLive ? "text-coral" : "text-muted"
            }`}
          >
            {isLive && (
              <span className="animate-live-dot inline-block h-1.5 w-1.5 rounded-full bg-coral" />
            )}
            {isLive ? "En vivo" : "24/7"}
          </span>
          {status === "reconnecting" && (
            <span className="text-[0.62rem] font-medium text-mango">
              Reconectando
            </span>
          )}
        </div>
        <p className="clamp-1 mt-0.5 text-[0.82rem] font-semibold leading-tight text-cream">
          {title || settings.stationName}
        </p>
        <p className="clamp-1 text-[0.7rem] leading-tight text-muted">
          {subtitle || settings.tagline}
        </p>
      </div>

      <Equalizer active={isPlaying} className="hidden sm:flex" />
    </div>
  );
}
