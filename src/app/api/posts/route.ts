import { NextResponse } from "next/server";

import { getPublishedPosts } from "@/lib/posts";

export const revalidate = 60;

/**
 * Feed publico de notas para la busqueda rapida del cliente.
 * Cacheado en el borde: no genera lecturas extra a Firestore por cada visita.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limitParam = Number(searchParams.get("limit") ?? "40");
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(limitParam, 1), 100)
    : 40;

  const posts = await getPublishedPosts(limit);

  return NextResponse.json(
    { posts, count: posts.length },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    },
  );
}
