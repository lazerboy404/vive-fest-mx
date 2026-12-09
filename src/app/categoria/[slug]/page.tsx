import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PostCard } from "@/components/site/post-card";
import { getPostsByCategory } from "@/lib/posts";
import { CATEGORIES, isCategorySlug, type CategorySlug } from "@/lib/types";

export const revalidate = 60;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isCategorySlug(slug)) return { title: "Categoría no encontrada" };
  const category = CATEGORIES.find((c) => c.slug === slug)!;

  return {
    title: category.label,
    description: `${category.label} — ${category.blurb} Vive Fest MX.`,
    alternates: { canonical: `/categoria/${slug}` },
    openGraph: {
      title: `${category.label} · Vive Fest MX`,
      description: category.blurb,
      url: `/categoria/${slug}`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isCategorySlug(slug)) notFound();

  const category = CATEGORIES.find((c) => c.slug === slug)!;
  const posts = await getPostsByCategory(slug as CategorySlug, 24);

  return (
    <div className={`cat-${slug} mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pt-12`}>
      <nav aria-label="Ruta" className="text-[0.72rem] text-muted">
        <Link href="/" className="transition hover:text-cream">
          Inicio
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-cream/80">{category.label}</span>
      </nav>

      <header className="glass-panel-lg relative mt-4 overflow-hidden px-5 py-5 sm:px-7 sm:py-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full blur-[70px]"
          style={{ backgroundColor: "color-mix(in srgb, var(--cat) 55%, transparent)" }}
        />
        <p className="kicker cat-text relative">Sección</p>
        <h1 className="relative mt-1 font-display text-[2.2rem] font-semibold leading-[0.98] tracking-[-0.035em] text-cream sm:text-[3.1rem]">
          {category.label}
        </h1>
        <div className="relative mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <p className="max-w-xl text-[0.88rem] leading-relaxed text-cream/65">
            {category.blurb}
          </p>
          <p className="section-label">
            {posts.length} {posts.length === 1 ? "nota" : "notas"}
          </p>
        </div>
      </header>

      {posts.length === 0 ? (
        <p className="glass-panel mt-8 py-16 text-center text-sm text-muted">
          Aún no hay notas publicadas en {category.label.toLowerCase()}.
        </p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <PostCard key={post.id} post={post} priority={index < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
