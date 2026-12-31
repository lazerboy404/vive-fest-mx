import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CoverageCard } from "@/components/site/coverage-card";
import { CoverageGallery } from "@/components/site/coverage-gallery";
import { ShareButtons } from "@/components/site/share-buttons";
import { getCoverageBySlug, getPublishedCoverages } from "@/lib/coverage";
import { formatDate } from "@/lib/format";
import { siteConfig } from "@/lib/firebase/config";

export const revalidate = 60;

export async function generateStaticParams() {
  const coverages = await getPublishedCoverages(50);
  return coverages.map((coverage) => ({ slug: coverage.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const coverage = await getCoverageBySlug(slug);

  if (!coverage) {
    return { title: "Cobertura no encontrada" };
  }

  const url = `${siteConfig.url}/coberturas/${coverage.slug}`;
  const images = coverage.coverImage
    ? [{ url: coverage.coverImage, alt: coverage.coverImageAlt || coverage.title }]
    : [{ url: "/images/logo.jpg", alt: siteConfig.name }];

  return {
    title: coverage.title,
    description: coverage.description,
    alternates: { canonical: `/coberturas/${coverage.slug}` },
    openGraph: {
      type: "article",
      title: coverage.title,
      description: coverage.description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      publishedTime: coverage.publishedAt ?? undefined,
      authors: [coverage.author],
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: coverage.title,
      description: coverage.description,
      images: images.map((i) => i.url),
    },
  };
}

export default async function CoveragePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const coverage = await getCoverageBySlug(slug);

  if (!coverage) notFound();

  const pool = await getPublishedCoverages(24);
  const others = pool.filter((c) => c.id !== coverage.id).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: coverage.title,
    description: coverage.description,
    image: coverage.photos.map((photo) =>
      photo.url.startsWith("http") ? photo.url : `${siteConfig.url}${photo.url}`,
    ),
    datePublished: coverage.publishedAt ?? undefined,
    dateModified: coverage.updatedAt ?? coverage.publishedAt ?? undefined,
    author: { "@type": "Person", name: coverage.author },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: `${siteConfig.url}/images/logo.jpg` },
    },
    mainEntityOfPage: `${siteConfig.url}/coberturas/${coverage.slug}`,
  };

  return (
    <article className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Ruta" className="text-[0.72rem] text-muted">
        <Link href="/" className="transition hover:text-cream">
          Inicio
        </Link>
        <span className="mx-1.5">/</span>
        <Link href="/coberturas" className="transition hover:text-cream">
          Coberturas
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-cream/80">{coverage.event}</span>
      </nav>

      <header className="mt-5 max-w-3xl">
        <p className="kicker text-coral">{coverage.event}</p>
        <h1 className="mt-2 font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.03em] text-cream sm:text-[2.9rem]">
          {coverage.title}
        </h1>

        {coverage.description && (
          <p className="mt-4 font-serif text-[1.15rem] italic leading-[1.5] text-cream/70 sm:text-[1.3rem]">
            {coverage.description}
          </p>
        )}

        <div className="glass-panel mt-6 flex flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full brand-gradient text-[0.72rem] font-bold text-white">
              {coverage.author.slice(0, 1).toUpperCase()}
            </span>
            <div className="leading-tight">
              <p className="text-[0.8rem] font-semibold text-cream">{coverage.author}</p>
              <p className="text-[0.68rem] text-muted">
                {coverage.eventDate ? formatDate(coverage.eventDate) : "Sin fecha"}
                {coverage.venue ? ` · ${coverage.venue}` : ""}
              </p>
            </div>
          </div>
          <p className="text-[0.72rem] font-semibold text-muted">
            {coverage.photos.length}{" "}
            {coverage.photos.length === 1 ? "foto" : "fotos"}
          </p>
        </div>
      </header>

      {coverage.coverImage && (
        <figure className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-surface-2">
          <Image
            src={coverage.coverImage}
            alt={coverage.coverImageAlt || coverage.title}
            fill
            priority
            sizes="(max-width: 1152px) 100vw, 1152px"
            className="object-cover"
          />
        </figure>
      )}

      <section aria-label="Álbum fotográfico" className="mt-10">
        <h2 className="font-display text-xl font-semibold tracking-tight text-cream sm:text-2xl">
          Álbum fotográfico
        </h2>
        <p className="mt-1 text-[0.8rem] text-muted">
          Toca una foto para verla en grande. Usa las flechas o tu teclado para avanzar.
        </p>
        <div className="mt-5">
          <CoverageGallery
            photos={coverage.photos}
            title={coverage.title}
            fallbackAlt={coverage.coverImageAlt || coverage.title}
          />
        </div>
      </section>

      <div className="mt-10 border-t border-hairline pt-6">
        <ShareButtons title={coverage.title} path={`/coberturas/${coverage.slug}`} />
      </div>

      {others.length > 0 && (
        <section aria-label="Más coberturas" className="mt-12">
          <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-3">
            <h2 className="font-display text-[1.5rem] font-semibold tracking-[-0.025em] text-cream">
              Más coberturas
            </h2>
            <Link
              href="/coberturas"
              className="text-[0.78rem] font-semibold text-coral transition hover:text-mango"
            >
              Ver todas
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((other) => (
              <CoverageCard key={other.id} coverage={other} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
