import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PostBody } from "@/components/site/post-body";
import { PostGallery } from "@/components/site/post-gallery";
import { RelatedPosts } from "@/components/site/related-posts";
import { ShareButtons } from "@/components/site/share-buttons";
import { formatDate } from "@/lib/format";
import { getPostBySlug, getPublishedPosts, pickRelatedPosts } from "@/lib/posts";
import { siteConfig } from "@/lib/firebase/config";
import { categoryLabel } from "@/lib/types";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getPublishedPosts(50);
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return { title: "Nota no encontrada" };
  }

  const url = `${siteConfig.url}/nota/${post.slug}`;
  const images = post.coverImage
    ? [{ url: post.coverImage, alt: post.coverImageAlt || post.title }]
    : [{ url: "/images/logo.jpg", alt: siteConfig.name }];

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/nota/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      publishedTime: post.publishedAt ?? undefined,
      authors: [post.author],
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: images.map((i) => i.url),
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  const pool = await getPublishedPosts(24);
  const related = pickRelatedPosts(post, pool, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage
      ? [
          post.coverImage.startsWith("http")
            ? post.coverImage
            : `${siteConfig.url}${post.coverImage}`,
        ]
      : [`${siteConfig.url}/images/logo.jpg`],
    datePublished: post.publishedAt ?? undefined,
    dateModified: post.updatedAt ?? post.publishedAt ?? undefined,
    author: { "@type": "Person", name: post.author },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: `${siteConfig.url}/images/logo.jpg` },
    },
    mainEntityOfPage: `${siteConfig.url}/nota/${post.slug}`,
    articleSection: categoryLabel(post.category),
  };

  return (
    <article className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Ruta" className="text-[0.72rem] text-muted">
        <Link href="/" className="transition hover:text-cream">
          Inicio
        </Link>
        <span className="mx-1.5">/</span>
        <Link
          href={`/categoria/${post.category}`}
          className="transition hover:text-cream"
        >
          {categoryLabel(post.category)}
        </Link>
      </nav>

      <header className="mt-5">
        <p className={`kicker cat-${post.category} cat-text`}>{categoryLabel(post.category)}</p>

        <h1 className="mt-2 font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.03em] text-cream sm:text-[2.9rem]">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="mt-4 max-w-[62ch] font-serif text-[1.15rem] italic leading-[1.5] text-cream/70 sm:text-[1.3rem]">
            {post.excerpt}
          </p>
        )}

        <div className="glass-panel mt-6 flex flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full brand-gradient text-[0.72rem] font-bold text-white">
              {post.author.slice(0, 1).toUpperCase()}
            </span>
            <div className="leading-tight">
              <p className="text-[0.8rem] font-semibold text-cream">{post.author}</p>
              <p className="text-[0.68rem] text-muted">
                {formatDate(post.publishedAt)}
                <span className="mx-1.5 text-muted/50">/</span>
                {post.readingTime} min de lectura
              </p>
            </div>
          </div>

          <ShareButtons title={post.title} path={`/nota/${post.slug}`} />
        </div>
      </header>

      {post.coverImage && (
        <figure className="mt-6">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
            <Image
              src={post.coverImage}
              alt={post.coverImageAlt || post.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
          {post.coverImageAlt && (
            <figcaption className="mt-2 font-serif text-[0.85rem] italic text-muted">
              {post.coverImageAlt}
            </figcaption>
          )}
        </figure>
      )}

      <div className="mt-9">
        <PostBody html={post.content} />
      </div>

      {post.gallery?.length > 0 && (
        <PostGallery images={post.gallery} title={post.title} />
      )}

      {post.tags.length > 0 && (
        <div className="mt-10 flex flex-wrap items-center gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[0.72rem] text-muted backdrop-blur-md"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-8 border-t border-hairline pt-5">
        <ShareButtons title={post.title} path={`/nota/${post.slug}`} />
      </div>

      <RelatedPosts posts={related} />
    </article>
  );
}
