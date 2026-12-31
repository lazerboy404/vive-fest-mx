"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import type { CoveragePhoto } from "@/lib/types";

/**
 * Album con visor a pantalla completa.
 *
 * El mosaico es el indice; el lightbox muestra una foto a la vez con flechas,
 * contador y pie. Sin dependencias: teclado (Escape / flechas), clic fuera y
 * botones. Bloquea el scroll del cuerpo mientras esta abierto.
 */
export function CoverageGallery({
  photos,
  title,
  fallbackAlt,
}: {
  photos: CoveragePhoto[];
  title: string;
  fallbackAlt: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (delta: number) => {
      setOpenIndex((current) =>
        current === null
          ? current
          : (current + delta + photos.length) % photos.length,
      );
    },
    [photos.length],
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [openIndex, close, step]);

  if (!photos.length) return null;

  const current = openIndex !== null ? photos[openIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <button
            key={`${photo.url}-${index}`}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`Ver foto ${index + 1} de ${photos.length}`}
            className="group relative block aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-surface-2 text-left"
          >
            <Image
              src={photo.url}
              alt={photo.caption || `${title} · foto ${index + 1}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            {photo.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/85 to-transparent px-3 pb-2.5 pt-8 text-[0.74rem] leading-snug text-cream/90">
                {photo.caption}
              </span>
            )}
            <span className="absolute left-2 top-2 rounded-full bg-black/65 px-2 py-0.5 text-[0.65rem] font-bold text-cream">
              {index + 1}
            </span>
          </button>
        ))}
      </div>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ${openIndex! + 1} de ${photos.length}`}
          className="fixed inset-0 z-50 flex flex-col bg-night/95 p-4 backdrop-blur-sm sm:p-6"
          onClick={close}
        >
          <div
            className="mb-3 flex items-center justify-between gap-3"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-[0.78rem] font-semibold text-muted">
              {openIndex! + 1} de {photos.length}
            </p>
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar visor"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-white/[0.06] text-cream transition hover:border-coral/50 hover:text-coral"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <div
            className="relative min-h-0 flex-1"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={current.url}
              alt={current.caption || fallbackAlt}
              fill
              sizes="100vw"
              className="object-contain"
            />

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Foto anterior"
                  className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-hairline bg-night/80 text-cream backdrop-blur transition hover:border-coral/50 hover:text-coral"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m15 6-6 6 6 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Foto siguiente"
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-hairline bg-night/80 text-cream backdrop-blur transition hover:border-coral/50 hover:text-coral"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {current.caption && (
            <p
              className="mt-3 text-center text-[0.85rem] leading-relaxed text-cream/80"
              onClick={(event) => event.stopPropagation()}
            >
              {current.caption}
            </p>
          )}
        </div>
      )}
    </>
  );
}
