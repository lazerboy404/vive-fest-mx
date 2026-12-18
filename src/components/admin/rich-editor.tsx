"use client";

import { Node } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useCallback, useEffect, useRef, useState } from "react";

import { isCloudinaryConfigured, cloudinaryConfig } from "@/lib/firebase/config";
import {
  BulletListIcon,
  ImageIcon,
  LinkIcon,
  OrderedListIcon,
  QuoteIcon,
  RedoIcon,
  RuleIcon,
  UndoIcon,
  UploadImageIcon,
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
          "Escribe la nota aquí. Usa los botones para subtítulos, citas, listas, imágenes y embeds.",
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

  /* Pegar y arrastrar-soltar: la imagen se sube a Cloudinary en vez de
     incrustarse como base64 (que reventaria el documento de Firestore). */
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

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

  const uploadQueueRef = useRef<Promise<void>>(Promise.resolve());

  const uploadFiles = useCallback(
    (files: File[]) => {
      const images = files.filter((f) => f.type.startsWith("image/"));
      if (images.length === 0) return false;
      // En serie, en un solo efecto async: insertar con el editor de Tiptap
      // mientras el estado de React re-renderiza pisa las inserciones.
      const run = async () => {
        for (const file of images) {
          const inst = editorRef.current;
          if (!inst) return;
          setImageError(null);

          if (!isCloudinaryConfigured) {
            setImageError(
              "La subida de archivos no está configurada (falta Cloudinary). Por ahora pega la URL de una imagen que ya esté publicada en internet.",
            );
            return;
          }
          if (!file.type.startsWith("image/")) {
            setImageError("Ese archivo no es una imagen.");
            return;
          }
          if (file.size > 10 * 1024 * 1024) {
            setImageError(
              "La imagen pesa más de 10 MB. Redúcela e inténtalo de nuevo.",
            );
            return;
          }

          setUploading(true);
          try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("upload_preset", cloudinaryConfig.uploadPreset);

            const res = await fetch(
              `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`,
              { method: "POST", body: formData },
            );
            if (!res.ok) throw new Error(`Cloudinary respondió ${res.status}`);

            const payload = (await res.json()) as { secure_url?: string };
            if (!payload.secure_url) throw new Error("Cloudinary no devolvió URL.");

            // Un microtick despues del fetch: dejar que React termine el
            // render pendiente antes de insertar.
            await new Promise((r) => setTimeout(r, 0));
            // Insertar al FINAL del documento: tras el pegado la seleccion
            // queda sobre la imagen anterior y insertar "en la seleccion"
            // la reemplazaria en vez de agregar la nueva.
            const ok = inst
              .chain()
              .focus(undefined, { scrollIntoView: false })
              .insertContentAt(inst.state.doc.content.size, {
                type: "image",
                attrs: { src: payload.secure_url },
              })
              .run();
            if (!ok) throw new Error("El editor no acepto la imagen.");
          } catch (err) {
            setImageError(
              err instanceof Error
                ? `No se pudo subir la imagen: ${err.message}`
                : "No se pudo subir la imagen.",
            );
            return;
          } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }
        }
      };
      uploadQueueRef.current = uploadQueueRef.current.then(run, run);
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Lo usa el selector de archivos del boton de la barra y el de portada.
  const handleImageFile = useCallback(
    (file: File) => {
      uploadFiles([file]);
    },
    [uploadFiles],
  );

  useEffect(() => {
    if (!editor) return;

    // Ojo: Tiptap/ProseMirror tambien escuchan "paste" en este mismo DOM.
    // Si el evento sigue vivo cuando les toca, su handler interno corre
    // despues del nuestro y deja el documento en un estado raro (cada
    // insercion pisa la anterior). Se consume aqui: stopImmediatePropagation
    // impide que el listener nativo corra, y ProseMirror se desentiende.
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) files.push(file);
        }
      }
      if (files.length > 0) {
        event.preventDefault();
        event.stopImmediatePropagation();
        uploadFiles(files);
      }
    };

    const handleDrop = (event: DragEvent) => {
      const files = Array.from(event.dataTransfer?.files ?? []);
      if (uploadFiles(files)) {
        event.preventDefault();
        setDragOver(false);
      }
    };

    const handleDragOver = (event: DragEvent) => {
      if (Array.from(event.dataTransfer?.types ?? []).includes("Files")) {
        event.preventDefault();
        setDragOver(true);
      }
    };
    const handleDragLeave = () => setDragOver(false);

    const dom = editor.view.dom;
    // capture: true -> nuestro listener corre ANTES del de ProseMirror,
    // asi el stopImmediatePropagation si lo bloquea.
    dom.addEventListener("paste", handlePaste, true);
    dom.addEventListener("drop", handleDrop, true);
    dom.addEventListener("dragover", handleDragOver, true);
    dom.addEventListener("dragleave", handleDragLeave);
    return () => {
      dom.removeEventListener("paste", handlePaste, true);
      dom.removeEventListener("drop", handleDrop, true);
      dom.removeEventListener("dragover", handleDragOver, true);
      dom.removeEventListener("dragleave", handleDragLeave);
    };
  }, [editor, uploadFiles]);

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

  const addImageByUrl = () => {
    const url = window.prompt("URL de la imagen (https://…)");
    if (!url) return;
    editor.chain().focus().setImage({ src: url.trim() }).run();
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
        <ToolbarButton onClick={addImageByUrl} label="Insertar imagen por URL">
          <ImageIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          label="Separador"
        >
          <RuleIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => fileInputRef.current?.click()}
          active={uploading}
          label={uploading ? "Subiendo imagen…" : "Subir imagen desde tu equipo"}
        >
          {uploading ? <span className="text-[0.7rem] font-semibold">…</span> : <UploadImageIcon />}
        </ToolbarButton>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          disabled={uploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleImageFile(file);
          }}
        />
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

      {imageError && (
        <p className="border-t border-hairline bg-coral/10 px-3 py-2 text-[0.72rem] leading-relaxed text-coral">
          {imageError}
        </p>
      )}

      {/* Area de edicion */}
      <div
        className={`relative max-h-[32rem] overflow-y-auto px-4 py-4 transition-colors ${
          dragOver ? "bg-coral/10 ring-2 ring-inset ring-coral/60" : ""
        }`}
      >
        <EditorContent editor={editor} />
        {dragOver && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-night/70">
            <span className="rounded-full bg-coral px-4 py-1.5 text-[0.8rem] font-semibold text-cream">
              Suelta la imagen aquí
            </span>
          </div>
        )}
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
