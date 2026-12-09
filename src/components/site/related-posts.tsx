import { PostCard } from "./post-card";
import type { Post } from "@/lib/types";

/** Bloque compacto de notas relacionadas al final del articulo. */
export function RelatedPosts({ posts }: { posts: Post[] }) {
  if (!posts.length) return null;

  return (
    <section aria-labelledby="relacionadas" className="mt-16 border-t-2 border-cream/90 pt-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="relacionadas"
          className="font-display text-[1.5rem] font-semibold tracking-[-0.02em] text-cream"
        >
          Sigue leyendo
        </h2>
        <p className="font-serif text-[0.9rem] italic text-muted">sobre la escena</p>
      </div>

      <div className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
