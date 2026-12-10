import Image from "next/image";
import Link from "next/link";

import { formatDateShort } from "@/lib/format";
import { categoryLabel, type Post } from "@/lib/types";

/**
 * Hero editorial con tira de miniaturas.
 *
 * La foto va a sangre, el texto se apoya a la izquierda y abajo a la derecha
 * flota una tira de vidrio con las siguientes notas en circulo: sirve como
 * "que mas hay" sin gastar una seccion entera del pliegue.
 */
export function HeroPost({ post, more = [] }: { post: Post; more?: Post[] }) {
  const thumbs = more.slice(0, 3);

  return (
    <section
      aria-label="Nota destacada"
      className="relative overflow-hidden rounded-[var(--radius-panel)] bg-surface"
    >
      <div className="relative min-h-[27rem] sm:min-h-[31rem] lg:min-h-[34rem]">
        {post.coverImage && (
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt || post.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        )}

        {/* Velo lateral: oscurece donde va el texto, deja respirar la foto. */}
        <div className="absolute inset-0 bg-gradient-to-r from-night via-night/75 to-night/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-transparent to-night/20" />

        <div className="relative flex min-h-[27rem] flex-col justify-center p-6 sm:min-h-[31rem] sm:p-10 lg:min-h-[34rem] lg:p-12">
          <div className="max-w-[35rem]">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`cat-chip cat-${post.category} px-2.5 py-1 text-[0.68rem]`}>
                {categoryLabel(post.category)}
              </span>
              {post.featured && (
                <span className="rounded-full brand-gradient px-2.5 py-1 text-[0.66rem] font-semibold text-white">
                  Destacada
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-[1.9rem] font-semibold leading-[0.98] tracking-[-0.035em] text-cream sm:text-[2.7rem] lg:text-[3.1rem]">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="clamp-3 mt-3 max-w-[46ch] text-[0.88rem] leading-relaxed text-cream/70 sm:text-[0.95rem]">
                {post.excerpt}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.72rem] text-cream/60">
              <span className="text-cream/85">{post.author}</span>
              <span className="h-3 w-px bg-cream/25" />
              <span>{formatDateShort(post.publishedAt)}</span>
              <span className="h-3 w-px bg-cream/25" />
              <span>{post.readingTime} min</span>
            </div>

            <Link
              href={`/nota/${post.slug}`}
              className="group mt-6 inline-flex items-center gap-2 rounded-full brand-gradient px-5 py-2.5 text-[0.84rem] font-semibold text-white shadow-glow-coral transition-transform hover:scale-[1.03]"
            >
              Leer la nota
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Tira de miniaturas: las siguientes notas, sin ocupar otra seccion. */}
        {thumbs.length > 0 && (
          <div className="absolute bottom-5 right-5 hidden lg:block">
            <div className="glass-bar flex items-center gap-3 rounded-full p-1.5 pr-4">
              <div className="flex -space-x-2.5">
                {thumbs.map((item) => (
                  <Link
                    key={item.id}
                    href={`/nota/${item.slug}`}
                    title={item.title}
                    className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-night/90 transition-transform hover:z-10 hover:scale-110"
                  >
                    {item.coverImage ? (
                      <Image
                        src={item.coverImage}
                        alt={item.coverImageAlt || item.title}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="block h-full w-full bg-surface-2" />
                    )}
                  </Link>
                ))}
              </div>
              <Link
                href="#tendencias"
                className="flex min-h-10 items-center text-[0.68rem] font-semibold text-cream/75 transition-colors hover:text-coral"
              >
                Ver más
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
