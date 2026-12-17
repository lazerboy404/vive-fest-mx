import sanitizeHtml from "sanitize-html";

/**
 * Sanitiza el codigo de embed que el administrador pega en /admin.
 *
 * Solo se permite un <iframe> apuntando a un host conocido de reproductores.
 * Cualquier otra cosa (scripts, eventos on*, iframes raros) se descarta.
 */

const ALLOWED_EMBED_HOSTS = [
  "embed.azuracast.com",
  "azuracast.com",
  "zeno.fm",
  "player.zeno.fm",
  "stream.zeno.fm",
  "embed.radio.co",
  "radio.co",
  "w.soundcloud.com",
  "soundcloud.com",
  "open.spotify.com",
  "www.instagram.com",
  "instagram.com",
  "www.youtube.com",
  "youtube.com",
  "player.vimeo.com",
  "www.mixcloud.com",
  "mixcloud.com",
  "cast.rocks",
  "radiojar.com",
  "onlineradiobox.com",
];

export function sanitizeEmbedCode(code: string): string {
  const clean = sanitizeHtml(code ?? "", {
    allowedTags: ["iframe"],
    allowedAttributes: {
      iframe: [
        "src",
        "width",
        "height",
        "frameborder",
        "allow",
        "allowfullscreen",
        "loading",
        "title",
        "style",
        "scrolling",
      ],
    },
    allowedSchemes: ["https"],
    transformTags: {
      iframe: (tagName, attribs) => {
        const src = attribs.src ?? "";
        let host = "";
        try {
          host = new URL(src).hostname.toLowerCase();
        } catch {
          host = "";
        }
        const allowed = ALLOWED_EMBED_HOSTS.some(
          (h) => host === h || host.endsWith(`.${h}`),
        );
        if (!allowed) return { tagName: "span", attribs: {} };
        return {
          tagName,
          attribs: {
            ...attribs,
            loading: "lazy",
            allowfullscreen: "true",
            style: "border:0;width:100%;display:block;",
          },
        };
      },
    },
    exclusiveFilter: (frame) => frame.tag === "span" && !frame.text,
  });

  return clean.trim();
}

/** Extrae la URL del iframe (para validaciones y mensajes en el admin). */
export function embedSrcFromCode(code: string): string | null {
  const match = /<iframe[^>]+src=["']([^"']+)["']/i.exec(code ?? "");
  return match?.[1] ?? null;
}
