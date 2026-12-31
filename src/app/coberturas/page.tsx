import type { Metadata } from "next";
import Link from "next/link";

import { CoverageCard } from "@/components/site/coverage-card";
import { getFeaturedCoverage, getPublishedCoverages } from "@/lib/coverage";
import { siteConfig } from "@/lib/firebase/config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Coberturas",
  description:
    "Álbumes fotográficos de los festivales que ya cubrimos: escenarios, público y lo que quedó en cámara.",
  alternates: { canonical: "/coberturas" },
  openGraph: {
    title: "Coberturas · Vive Fest MX",
    description: "Álbumes fotográficos de los festivales que ya cubrimos.",
    url: "/coberturas",
  },
};

export default async function CoveragesIndexPage() {
  const coverages = await getPublishedCoverages(48);
  const featured = await getFeaturedCoverage(coverages);
  const rest = featured ? coverages.filter((c) => c.id !== featured.id) : coverages;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pt-12">
      <nav aria-label="Ruta" className="text-[0.72rem] text-muted">
        <Link href="/" className="transition hover:text-cream">
          Inicio
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-cream/80">Coberturas</span>
      </nav>

      <header className="glass-panel-lg relative mt-4 overflow-hidden px-5 py-5 sm:px-7 sm:py-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-coral/40 blur-[70px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-mango/30 blur-[60px]"
        />
        <p className="kicker relative">Coberturas</p>
        <h1 className="relative mt-1 font-display text-[2.2rem] font-semibold leading-[0.98] tracking-[-0.035em] text-cream sm:text-[3.1rem]">
          Lo que ya vivimos
        </h1>
        <div className="relative mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <p className="max-w-xl text-[0.88rem] leading-relaxed text-cream/65">
            Álbumes de los eventos que ya cubrimos: escenarios, público y lo que quedó
            en cámara. Sin texto de relleno, solo las fotos.
          </p>
          <p className="section-label">
            {coverages.length} {coverages.length === 1 ? "álbum" : "álbumes"}
          </p>
        </div>
      </header>

      {coverages.length === 0 ? (
        <p className="glass-panel mt-8 py-16 text-center text-sm text-muted">
          Aún no hay coberturas publicadas. Vuelve pronto.
        </p>
      ) : (
        <>
          {featured && (
            <section aria-label="Cobertura destacada" className="mt-8">
              <CoverageCard coverage={featured} priority />
            </section>
          )}
          {rest.length > 0 && (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((coverage, index) => (
                <CoverageCard
                  key={coverage.id}
                  coverage={coverage}
                  priority={index < 3}
                />
              ))}
            </div>
          )}
        </>
      )}

      <p className="mt-12 text-center text-[0.78rem] text-muted">
        ¿Falta un festival que ya cubrimos?{" "}
        <Link href="/admin" className="font-semibold text-coral transition hover:text-mango">
          Súbelo desde el panel editorial
        </Link>
      </p>
    </div>
  );
}
