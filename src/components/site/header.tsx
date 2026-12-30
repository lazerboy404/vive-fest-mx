"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { BrandLockup } from "./logo";
import { SearchModal } from "./search-modal";
import { siteConfig } from "@/lib/firebase/config";

/**
 * Barra de marca.
 *
 * Sin navegacion de secciones: esa lista vive una sola vez, abajo (sidebar y
 * footer). Repetirla aqui solo hacia que la misma fila de botones apareciera
 * dos veces en la misma pantalla.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Atajo de teclado para la busqueda
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // El panel editorial tiene su propio chrome: nada de header publico ahi.
  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b border-white/12 transition-colors duration-300 ${
          scrolled
            ? "bg-night/80 backdrop-blur-2xl backdrop-saturate-200"
            : "bg-night/40 backdrop-blur-lg"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[4.5rem] sm:px-6">
          <Link href="/" aria-label="Vive Fest MX — inicio" className="shrink-0">
            <BrandLockup size={38} />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar notas"
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/[0.07] hover:text-cream"
            >
              <SearchIcon />
            </button>

            <a
              href={siteConfig.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de Vive Fest MX"
              className="hidden h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/[0.07] hover:text-cream sm:flex"
            >
              <InstagramIcon />
            </a>

            <a
              href={siteConfig.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de Vive Fest MX"
              className="hidden h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/[0.07] hover:text-cream sm:flex"
            >
              <FacebookIcon />
            </a>

            <Link
              href="/radio"
              className="ml-1 flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1.5 text-[0.78rem] font-semibold text-cream backdrop-blur-md transition-colors hover:border-coral/45 hover:text-coral sm:px-3.5"
            >
              <span className="animate-live-dot h-1.5 w-1.5 rounded-full bg-coral" />
              <span className="sm:hidden">Radio</span>
              <span className="hidden sm:inline">Escuchar radio</span>
            </Link>
          </div>
        </div>
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 22v-8.2h2.76l.41-3.2H13.5V8.6c0-.93.26-1.56 1.58-1.56h1.7V4.28c-.3-.04-1.3-.13-2.47-.13-2.45 0-4.13 1.5-4.13 4.24v2.2H7.4v3.2h2.78V22h3.32Z" />
    </svg>
  );
}
