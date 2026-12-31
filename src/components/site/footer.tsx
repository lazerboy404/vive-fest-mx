"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "./logo";
import { CATEGORIES } from "@/lib/types";
import { siteConfig } from "@/lib/firebase/config";

const SOCIALS = [
  { label: "Instagram", href: siteConfig.instagram },
  { label: "Facebook", href: siteConfig.facebook },
];

export function SiteFooter() {
  const pathname = usePathname();
  const year = new Date().getFullYear();

  // El panel editorial no muestra el footer publico.
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 border-t border-hairline bg-night-soft">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3">
              <Logo size={44} />
              <span className="font-display text-[1.35rem] font-semibold tracking-[-0.03em] text-cream">
                Vive Fest <span className="text-coral">MX</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Revista digital de música y festivales en México. Carteles, reseñas,
              coberturas y una radio que no se apaga.
            </p>
            <Link
              href="/radio"
              className="mt-5 inline-flex items-center gap-2 border-b border-cream/30 pb-1 text-[0.82rem] font-semibold text-cream transition-colors hover:border-coral hover:text-coral"
            >
              <span className="animate-live-dot h-1.5 w-1.5 rounded-full bg-coral" />
              Escuchar Vive Fest Radio
            </Link>
          </div>

          <div>
            <h2 className="font-serif text-[1.05rem] italic text-cream/70">
              Secciones
            </h2>
            <ul className="mt-4 space-y-2.5">
              {CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/categoria/${category.slug}`}
                    className="text-sm text-cream/80 transition hover:text-coral"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/coberturas"
                  className="text-sm text-cream/80 transition hover:text-coral"
                >
                  Coberturas
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-[1.05rem] italic text-cream/70">
              Síguenos
            </h2>
            <ul className="mt-4 space-y-2.5">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-cream/80 transition hover:text-coral"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/admin"
                  className="text-sm text-muted/70 transition hover:text-cream"
                >
                  Panel editorial
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-hairline pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name}. Contenido editorial de ejemplo.
          </p>
          <p className="text-muted/70">
            Hecho para sonar fuerte. Música en vivo, sin filtros.
          </p>
        </div>
      </div>
    </footer>
  );
}

