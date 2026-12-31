import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/firebase/config";
import { getAllPublishedSlugs } from "@/lib/posts";
import { getAllPublishedCoverageSlugs } from "@/lib/coverage";
import { CATEGORIES } from "@/lib/types";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;
  const posts = await getAllPublishedSlugs();
  const coverages = await getAllPublishedCoverageSlugs();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/coberturas`, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/radio`, changeFrequency: "weekly", priority: 0.6 },
    ...CATEGORIES.map((category) => ({
      url: `${base}/categoria/${category.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${base}/nota/${post.slug}`,
    lastModified: post.publishedAt ?? undefined,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const coverageRoutes: MetadataRoute.Sitemap = coverages.map((coverage) => ({
    url: `${base}/coberturas/${coverage.slug}`,
    lastModified: coverage.publishedAt ?? undefined,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...postRoutes, ...coverageRoutes];
}
