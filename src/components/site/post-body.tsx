import { sanitizeArticleHtml } from "@/lib/sanitize";

/**
 * Cuerpo del articulo.
 *
 * El HTML viene del editor enriquecido y se sanitiza en el servidor antes de
 * renderizarse: embeds permitidos (YouTube, Spotify, SoundCloud, Instagram,
 * TikTok), citas con borde degradado, galerias y subtitulos.
 */
export function PostBody({ html }: { html: string }) {
  const clean = sanitizeArticleHtml(html);

  return (
    <div
      className="article-body"
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}
