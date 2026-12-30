import Image from "next/image";

import { siteConfig } from "@/lib/firebase/config";

export const GALLERY_SECTION_TITLE = "Fotos del festival";

/**
 * Galeria de fotos adjuntas desde el panel (campo `gallery`).
 * Mosaico responsivo: una columna en movil, dos en tablet y tres en escritorio.
 * Al final del articulo, despues del texto y antes de las etiquetas.
 */
export function PostGallery({ images, title }: { images: string[]; title: string }) {
  if (!images.length) return null;

  return (
    <section aria-label={GALLERY_SECTION_TITLE} className="mt-12">
      <h2 className="font-display text-xl font-semibold tracking-tight text-cream sm:text-2xl">
        {GALLERY_SECTION_TITLE}
      </h2>
      <p className="mt-1 text-[0.8rem] text-muted">
        {images.length} {images.length === 1 ? "foto adjunta" : "fotos adjuntas"} de la cobertura.
      </p>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((src, index) => (
          <figure
            key={`${src}-${index}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-surface-2"
          >
            <Image
              src={src}
              alt={`${title} · foto ${index + 1}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
