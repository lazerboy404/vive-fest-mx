import Image from "next/image";
import Link from "next/link";

import { formatDateShort } from "@/lib/format";
import type { Coverage } from "@/lib/types";

export function CoverageCard({
  coverage,
  priority = false,
}: {
  coverage: Coverage;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/coberturas/${coverage.slug}`}
      className="group glass-panel flex flex-col overflow-hidden transition-all duration-400 hover:-translate-y-1.5"
    >
      <span className="relative block aspect-[16/10] w-full overflow-hidden bg-surface-2">
        {coverage.coverImage ? (
          <Image
            src={coverage.coverImage}
            alt={coverage.coverImageAlt || coverage.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-xs text-muted">
            Sin imagen
          </span>
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-night/55 via-transparent to-transparent opacity-70" />
        <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.1em] text-cream backdrop-blur-md">
          {coverage.photos.length} {coverage.photos.length === 1 ? "foto" : "fotos"}
        </span>
      </span>

      <span className="flex flex-1 flex-col p-4">
        <span className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-coral">
          {coverage.event}
        </span>
        <span className="clamp-2 mt-1.5 font-display text-[1.02rem] font-semibold leading-[1.2] tracking-[-0.015em] text-cream transition-colors group-hover:text-mango-soft">
          {coverage.title}
        </span>
        <span className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-[0.68rem] text-muted/80">
          <span>{formatDateShort(coverage.eventDate ?? coverage.publishedAt)}</span>
          {coverage.venue && (
            <>
              <span className="h-2.5 w-px bg-hairline-strong" />
              <span className="truncate">{coverage.venue}</span>
            </>
          )}
        </span>
      </span>
    </Link>
  );
}
