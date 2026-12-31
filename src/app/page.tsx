import Link from "next/link";

import { CoverageCard } from "@/components/site/coverage-card";
import { HeroPost } from "@/components/site/hero-post";
import { PostRow } from "@/components/site/post-card";
import { SiteSidebar } from "@/components/site/sidebar";
import { TrendingRow } from "@/components/site/post-feed";
import { getFeaturedCoverage, getPublishedCoverages } from "@/lib/coverage";
import { getHeroPost, getPublishedPosts } from "@/lib/posts";

export const revalidate = 60;

export default async function HomePage() {
  const posts = await getPublishedPosts(24);
  const hero = await getHeroPost(posts);
  const rest = hero ? posts.filter((p) => p.id !== hero.id) : posts;

  // Cada nota aparece una sola vez en la pagina: tendencias toma las primeras
  // cuatro y la lista arranca despues de esas, sin repetir.
  const trending = rest.slice(0, 4);
  const latest = rest.slice(trending.length);

  const featuredCoverage = await getFeaturedCoverage(await getPublishedCoverages(6));

  if (!hero) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-2xl font-semibold text-cream">
          Todavía no hay notas publicadas
        </h1>
        <p className="mt-2 text-sm text-muted">
          Entra al panel editorial para crear la primera.
        </p>
        <Link
          href="/admin"
          className="mt-6 inline-flex items-center rounded-full brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow-coral"
        >
          Ir al panel
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6">
      {/* 1. Hero con tira de miniaturas */}
      <HeroPost post={hero} more={rest} />

      {/* 2. Tendencias: cuatro piezas, sin tabs */}
      <TrendingRow posts={trending} />

      {/* 2b. Cobertura destacada: un album, sin competir con las notas */}
      {featuredCoverage && (
        <section aria-label="Cobertura destacada" className="mt-12">
          <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-3">
            <h2 className="font-display text-[1.5rem] font-semibold tracking-[-0.025em] text-cream sm:text-[1.75rem]">
              Coberturas
            </h2>
            <Link
              href="/coberturas"
              className="text-[0.78rem] font-semibold text-coral transition hover:text-mango"
            >
              Ver todas
            </Link>
          </div>
          <div className="mt-5">
            <CoverageCard coverage={featuredCoverage} />
          </div>
        </section>
      )}

      {/* 3. Cuerpo: lista de lectura + barra lateral */}
      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
        <section aria-labelledby="ultimas">
          <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-3">
            <h2
              id="ultimas"
              className="font-display text-[1.5rem] font-semibold tracking-[-0.025em] text-cream sm:text-[1.75rem]"
            >
              Lo último
            </h2>
            <p className="font-serif text-[0.9rem] italic text-muted">
              Sin relleno
            </p>
          </div>

          <div className="mt-5 space-y-4">
            {latest.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </div>

          {latest.length === 0 && (
            <p className="glass-panel mt-5 py-12 text-center text-sm text-muted">
              Esas son todas las notas por ahora.
            </p>
          )}
        </section>

        <SiteSidebar recent={rest} />
      </div>
    </div>
  );
}
