import Link from "next/link";

import { PostMini } from "./post-card";
import { NowPlayingInfo } from "@/components/radio/now-playing";
import { siteConfig } from "@/lib/firebase/config";
import type { Post } from "@/lib/types";

const SOCIALS = [
  { label: "Instagram", href: siteConfig.instagram, short: "IG" },
  { label: "Facebook", href: siteConfig.facebook, short: "FB" },
  { label: "TikTok", href: siteConfig.tiktok, short: "TT" },
  { label: "YouTube", href: siteConfig.youtube, short: "YT" },
];

/**
 * Barra lateral editorial.
 *
 * Tres bloques: quien firma la revista, la radio sonando ahora mismo y las
 * notas mas recientes en formato compacto. Es la columna que en la referencia
 * sostiene la lectura larga de la izquierda.
 */
export function SiteSidebar({ recent }: { recent: Post[] }) {
  return (
    <aside className="space-y-5">
      {/* Quien escribe */}
      <div className="glass-panel-lg relative overflow-hidden p-5 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full bg-coral/50 blur-[55px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-violeta/45 blur-[55px]"
        />
        <div className="relative">
          <span className="logo-ring mx-auto inline-flex h-16 w-16 items-center justify-center">
            <span className="flex h-full w-full items-center justify-center rounded-full bg-night font-display text-[1.1rem] font-semibold text-cream">
              VF
            </span>
          </span>
          <h2 className="mt-3 font-display text-[1.05rem] font-semibold tracking-[-0.02em] text-cream">
            Redacción Vive Fest
          </h2>
          <p className="mt-1 text-[0.76rem] leading-relaxed text-muted">
            Cubrimos la escena de festivales en México: carteles, producción,
            reseñas y lo que pasa entre escenario y escenario.
          </p>

          <div className="mt-4 flex justify-center gap-1.5">
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-[0.62rem] font-semibold text-cream/75 backdrop-blur-md transition-colors hover:border-coral/40 hover:text-coral"
              >
                {social.short}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Radio en vivo */}
      <div className="glass-panel relative overflow-hidden p-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-mango/50 blur-[45px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-coral/40 blur-[45px]"
        />
        <div className="relative">
          <div className="flex items-center justify-between">
            <p className="section-label">Radio</p>
            <Link
              href="/radio"
              className="flex min-h-10 items-center px-1 text-[0.66rem] font-semibold text-coral transition-colors hover:text-mango"
            >
              Abrir
            </Link>
          </div>
          <div className="mt-2.5">
            <NowPlayingInfo compact />
          </div>
        </div>
      </div>

      {/* Recien publicado */}
      {recent.length > 0 && (
        <div className="glass-panel p-4">
          <p className="section-label">Recién publicado</p>
          <div className="mt-2 space-y-0.5">
            {recent.slice(0, 4).map((post) => (
              <PostMini key={post.id} post={post} />
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
