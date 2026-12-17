import sanitizeHtml from "sanitize-html";

/**
 * Sanitiza el HTML que viene del editor enriquecido antes de renderizarlo.
 *
 * El contenido lo escribe un usuario autenticado, pero se sirve publicamente:
 * filtrar aqui evita XSS por HTML pegado de terceros y limita los embeds a los
 * proveedores que el sitio soporta.
 */

const ALLOWED_IFRAME_HOSTS = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "youtube-nocookie.com",
  "open.spotify.com",
  "w.soundcloud.com",
  "soundcloud.com",
  "player.vimeo.com",
  "www.instagram.com",
  "instagram.com",
  "www.tiktok.com",
  "tiktok.com",
  "embed.music.apple.com",
  "bandcamp.com",
];

export function sanitizeArticleHtml(dirty: string): string {
  return sanitizeHtml(dirty ?? "", {
    allowedTags: [
      "h2",
      "h3",
      "h4",
      "p",
      "a",
      "strong",
      "em",
      "u",
      "s",
      "blockquote",
      "ul",
      "ol",
      "li",
      "br",
      "hr",
      "img",
      "figure",
      "figcaption",
      "iframe",
      "div",
      "span",
      "code",
      "pre",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      iframe: [
        "src",
        "width",
        "height",
        "allow",
        "allowfullscreen",
        "frameborder",
        "loading",
        "title",
        "style",
      ],
      div: ["class", "data-ratio"],
      span: ["class"],
      "*": ["class"],
    },
    allowedClasses: {
      div: ["embed-frame", "gallery"],
      span: ["embed-frame", "gallery"],
      "*": ["embed-frame", "gallery"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    transformTags: {
      // Nodo htmlEmbed del editor: el atributo guarda el iframe ya validado;
      // se deja pasar solo si el host sigue en la lista.
      div: (tagName, attribs) => {
        const rawHtml = attribs["data-embed-html"];
        if (!rawHtml) return { tagName, attribs };
        const match = /<iframe[^>]+src="([^"]+)"/.exec(rawHtml);
        if (!match) return { tagName, attribs };
        let host = "";
        try {
          host = new URL(match[1]).hostname.toLowerCase();
        } catch {
          host = "";
        }
        const allowed = ALLOWED_IFRAME_HOSTS.some(
          (h) => host === h || host.endsWith(`.${h}`),
        );
        if (!allowed) return { tagName: "span", attribs: {} };
        return { tagName, attribs };
      },
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          rel: "noopener noreferrer nofollow",
          target: "_blank",
        },
      }),
      iframe: (tagName, attribs) => {
        const src = attribs.src ?? "";
        let host = "";
        try {
          host = new URL(src).hostname.toLowerCase();
        } catch {
          host = "";
        }
        if (!ALLOWED_IFRAME_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
          // Embed no permitido: se descarta el iframe por completo.
          return { tagName: "span", attribs: {} };
        }
        return {
          tagName,
          attribs: {
            ...attribs,
            loading: "lazy",
            allowfullscreen: "true",
          },
        };
      },
    },
    exclusiveFilter: (frame) =>
      frame.tag === "span" && !frame.text && !frame.mediaChildren?.length,
  });
}

/** Texto plano a partir de HTML (para extractos y metadatos). */
export function stripHtml(html: string): string {
  return sanitizeHtml(html ?? "", { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
