"use client";

import { Node } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";

import {
  BulletListIcon,
  LinkIcon,
  OrderedListIcon,
  QuoteIcon,
  RedoIcon,
  RuleIcon,
  UndoIcon,
} from "./brand-icons";



/**
 * Editor de texto enriquecido (Tiptap).
 *
 * Guarda HTML. El sitio publico lo sanitiza antes de renderizar, asi que aqui
 * se puede ser generoso con las herramientas sin abrir un hueco de XSS.
 *
 * Embeds: se pega la URL de YouTube / Spotify / SoundCloud / Instagram /
 * TikTok y el editor inserta un <div class="embed-frame"> con el iframe
 * responsivo.
 */

interface RichEditorProps {
  value: string;
  onChange: (html: string) => void;
  /** Identificador del post que se edita; cambia al cargar otro post. */
  postId?: string;
}

/**
 * Nodo atómico que acepta HTML crudo validado (embeds de reproductores) y lo
 * renderiza tal cual. El div/iframe suelto no existe en el esquema de Tiptap,
 * por eso se descargaba en silencio; aquí entra al documento y se guarda.
 * buildEmbed() valida el host antes de construir el frame, así que no se
 * puede inyectar HTML arbitrario.
 */
const HtmlEmbed = Node.create({
  name: "htmlEmbed",
  group: "block",
  atom: true,

  addAttributes() {
    return {
      src: { default: null },
      ratio: { default: "video" },
    };
  },

  parseHTML() {
    return [
      {
        tag: "div.embed-frame",
        getAttrs: (element) => {
          const el = element as HTMLElement;
          const iframe = el.querySelector("iframe");
          if (!iframe) return false;
          return {
            src: iframe.getAttribute("src") ?? "",
            ratio: el.getAttribute("data-ratio") ?? "video",
          };
        },
      },
    ];
  },

  renderHTML({ node }) {
    const src = (node.attrs.src as string | null) ?? "";
    return [
      "div",
      {
        class: "embed-frame",
        "data-ratio": node.attrs.ratio,
      },
      [
        "iframe",
        {
          src,
          allow:
            "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share",
          allowfullscreen: "true",
          loading: "lazy",
          title: "Embed",
        },
      ],
    ];
  },

  renderText({ node }) {
    return String(node.attrs.src ?? "");
  },
});

export function RichEditor({ value, onChange, postId }: RichEditorProps) {
  const [embedUrl, setEmbedUrl] = useState("");
  const [embedError, setEmbedError] = useState<string | null>(null);
  // Contenido inicial del post: solo se usa al cargar otro post.
  const initialContent = value;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        codeBlock: false,
      }),
      Image.configure({ inline: false, allowBase64: false }),
      HtmlEmbed,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: "noopener noreferrer nofollow" },
      }),
      Placeholder.configure({
        placeholder:
          "Escribe la nota aquí. Usa los botones para subtítulos, citas, listas y enlaces, y las fotos en el apartado de abajo.",
      }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class: "tiptap article-body max-w-none",
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML());
    },
  });

  /* Las fotos van en el apartado "Fotos del festival" de abajo: el editor
     guarda texto y embeds. Si alguien pega una imagen aqui, no debe entrar
     como base64 (reventaria el documento de Firestore); se descarta y se
     avisa en el placeholder de la ayuda. */

  // El editor solo existe despues del primer render; se relee en cada uso
  // para no capturar el null inicial.
  const editorRef = useRef(editor);
  editorRef.current = editor;

  // Sincronizar el valor que llega de Firestore solo cuando cambia el POST
  // cargado (modo edicion), nunca en cada pulsacion de guardado.
  // Si ademas el valor llega VACIO mientras el editor tiene contenido,
  // alguien (un form reset) esta pisando: restaurar desde el editor.
  const syncedPostRef = useRef(postId);
  useEffect(() => {
    if (!editor) return;
    const emptyInitial = !initialContent;
    if (postId === syncedPostRef.current) {
      if (emptyInitial && editor.getHTML() !== "<p></p>") {
        // El form quedo sin contenido; el editor manda.
        onChange(editor.getHTML());
      }
      return;
    }
    syncedPostRef.current = postId;
    if (initialContent && editor.getHTML() !== initialContent) {
      editor.commands.setContent(initialContent, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, postId, initialContent]);

  if (!editor) {
    return (
      <div className="skeleton h-80 w-full rounded-xl border border-hairline" />
    );
  }

  const insertEmbed = () => {
    setEmbedError(null);
    const url = embedUrl.trim();
    if (!url) return;

    const embed = buildEmbed(url);
    if (!embed) {
      setEmbedError(
        "No reconocí esa URL. Soportados: YouTube, Spotify, SoundCloud, Instagram, TikTok, Vimeo.",
      );
      return;
    }

    const inserted = editor
      .chain()
      .focus()
      .insertContent({
        type: "htmlEmbed",
        attrs: { src: embed.src, ratio: embed.ratio },
      })
      .run();

    if (!inserted) {
      setEmbedError("No pude insertar el embed en el editor. Inténtalo de nuevo.");
      return;
    }
    setEmbedUrl("");
  };

  const addLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("URL del enlace", previous ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-hairline bg-night/40">
      {/* Barra de herramientas */}
      <div className="flex flex-wrap items-center gap-1 border-b border-hairline bg-night/60 px-2 py-1.5">
        <ToolbarButton
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          label="Negrita"
        >
          <strong>B</strong>
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          label="Cursiva"
        >
          <em>I</em>
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          label="Subtítulo"
        >
          H2
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          label="Subtítulo menor"
        >
          H3
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          label="Lista"
        >
          <BulletListIcon />
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          label="Lista numerada"
        >
          <OrderedListIcon />
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          label="Cita destacada"
        >
          <QuoteIcon />
        </ToolbarButton>

        <Divider />

        <ToolbarButton onClick={addLink} active={editor.isActive("link")} label="Enlace">
          <LinkIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          label="Separador"
        >
          <RuleIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          label="Deshacer"
        >
          <UndoIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          label="Rehacer"
        >
          <RedoIcon />
        </ToolbarButton>
      </div>

      {/* Area de edicion: las fotos van en el apartado de abajo. */}
      <div className="max-h-[32rem] overflow-y-auto px-4 py-4">
        <EditorContent editor={editor} />
      </div>

      {/* Embeds */}
      <div className="border-t border-hairline bg-night/60 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-muted">
            Embed
          </span>
          <input
            type="url"
            value={embedUrl}
            onChange={(event) => setEmbedUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                insertEmbed();
              }
            }}
                    placeholder="Pega el link: playlist de Spotify, video de YouTube, post de Instagram…"
            className="min-w-0 flex-1 rounded-lg border border-hairline bg-night/60 px-2.5 py-1.5 text-[0.75rem] text-cream placeholder:text-muted/60 focus:border-coral/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={insertEmbed}
            className="rounded-full brand-gradient px-3 py-1.5 text-[0.7rem] font-semibold text-white"
          >
            Insertar
          </button>
        </div>
        {embedError && (
          <p className="mt-1.5 text-[0.68rem] text-coral">{embedError}</p>
        )}
      </div>
    </div>
  );
}

function ToolbarButton({
  children,
  onClick,
  active = false,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-[0.75rem] transition ${
        active
          ? "bg-coral/20 text-coral"
          : "text-muted hover:bg-white/[0.07] hover:text-cream"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-4 w-px bg-white/10" aria-hidden="true" />;
}

/* -------------------------------------------------------------------------- */
/* Constructor de embeds                                                       */
/* -------------------------------------------------------------------------- */

function buildEmbed(
  rawUrl: string,
): { src: string; ratio: "video" | "square" | "vertical" | "audio" } | null {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "");

  // YouTube
  if (host === "youtube.com" || host === "m.youtube.com") {
    const id = url.searchParams.get("v");
    if (id) {
      return {
        src: `https://www.youtube-nocookie.com/embed/${id}`,
        ratio: "video",
      };
    }
    if (url.pathname.startsWith("/embed/")) {
      return { src: rawUrl, ratio: "video" };
    }
    if (url.pathname.startsWith("/shorts/")) {
      const id = url.pathname.split("/")[2];
      return {
        src: `https://www.youtube-nocookie.com/embed/${id}`,
        ratio: "vertical",
      };
    }
  }
  if (host === "youtu.be") {
    const id = url.pathname.slice(1);
    if (id) {
      return {
        src: `https://www.youtube-nocookie.com/embed/${id}`,
        ratio: "video",
      };
    }
  }

  // Spotify
  if (host === "open.spotify.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length >= 2) {
      const [type, id] = parts;
      const ratio =
        type === "track" || type === "episode" ? "audio" : "video";
      return {
        src: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`,
        ratio: ratio as "audio" | "video",
      };
    }
  }

  // SoundCloud
  if (host === "soundcloud.com" || host === "m.soundcloud.com") {
    return {
      src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(
        rawUrl,
      )}&color=%23ff4d6d&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false`,
      ratio: "audio",
    };
  }

  // Instagram
  if (host === "instagram.com" || host === "m.instagram.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length >= 2) {
      return {
        src: `https://www.instagram.com/${parts[0]}/${parts[1]}/embed`,
        ratio: "square",
      };
    }
  }

  // TikTok
  if (host === "tiktok.com" || host === "m.tiktok.com") {
    const match = /\/video\/(\d+)/.exec(url.pathname);
    if (match) {
      return {
        src: `https://www.tiktok.com/embed/v2/${match[1]}`,
        ratio: "vertical",
      };
    }
  }

  // Vimeo
  if (host === "vimeo.com") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    if (id && /^\d+$/.test(id)) {
      return { src: `https://player.vimeo.com/video/${id}`, ratio: "video" };
    }
  }

  return null;
}
