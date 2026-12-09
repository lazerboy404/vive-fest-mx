import { PostCard } from "./post-card";
import type { Post } from "@/lib/types";

/**
 * Fila de tendencias.
 *
 * Cuatro piezas en linea. Sin tabs de categoria: esa lista de botones ya
 * existia en el header y en el footer, y repetirla aqui era la tercera copia
 * de lo mismo en una sola pantalla.
 */
export function TrendingRow({ posts }: { posts: Post[] }) {
  const visible = posts.slice(0, 4);

  if (visible.length === 0) return null;

  return (
    <section aria-labelledby="tendencias" id="tendencias" className="mt-12 scroll-mt-24">
      <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-3">
        <h2
          id="tendencias"
          className="font-display text-[1.5rem] font-semibold tracking-[-0.025em] text-cream sm:text-[1.75rem]"
        >
          Tendencias
        </h2>
        <p className="font-serif text-[0.9rem] italic text-muted">
          Lo que más se lee
        </p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((post, index) => (
          <PostCard key={post.id} post={post} priority={index === 0} />
        ))}
      </div>
    </section>
  );
}
