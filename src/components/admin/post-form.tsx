"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { GalleryField } from "./gallery-field";
import { ImageField } from "./image-field";
import { RichEditor } from "./rich-editor";
import {
  Advanced,
  Button,
  Field,
  Input,
  PageHeader,
  Section,
  Select,
  Switch,
  Textarea,
} from "./ui";
import {
  createPost,
  isSlugTaken,
  requestRevalidate,
  updatePost,
  type PostInput,
} from "@/lib/admin-api";
import { readingTimeFromHtml, slugify } from "@/lib/format";
import { CATEGORIES, type Post } from "@/lib/types";

const EMPTY: PostInput = {
  title: "",
  slug: "",
  category: "festivales",
  excerpt: "",
  coverImage: "",
  coverImageAlt: "",
  content: "",
  author: "Redacción Vive Fest",
  status: "draft",
  featured: false,
  tags: [],
  gallery: [],
};

export function PostForm({ post }: { post?: Post }) {
  const router = useRouter();
  const isEdit = Boolean(post);

  const [form, setForm] = useState<PostInput>(() =>
    post
      ? {
          title: post.title,
          slug: post.slug,
          category: post.category,
          excerpt: post.excerpt,
          coverImage: post.coverImage,
          coverImageAlt: post.coverImageAlt,
          content: post.content,
          author: post.author,
          status: post.status,
          featured: post.featured,
          tags: post.tags,
          gallery: post.gallery ?? [],
        }
      : EMPTY,
  );

  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [tagsText, setTagsText] = useState(post?.tags.join(", ") ?? "");
  const [saving, setSaving] = useState<"draft" | "published" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  // Slug automatico mientras el usuario no lo edite a mano.
  useEffect(() => {
    if (slugTouched) return;
    setForm((prev) => ({ ...prev, slug: slugify(prev.title) }));
  }, [form.title, slugTouched]);

  const readingTime = useMemo(
    () => readingTimeFromHtml(form.content),
    [form.content],
  );

  const update = <K extends keyof PostInput>(key: K, value: PostInput[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const validate = (): string | null => {
    if (!form.title.trim()) return "Falta el título.";
    if (!form.excerpt.trim()) return "Falta el resumen corto.";
    if (form.excerpt.length > 220)
      return "El resumen no debe pasar de 220 caracteres.";
    if (!form.coverImage.trim()) return "Falta la imagen de portada.";
    if (!form.content.trim() || form.content === "<p></p>")
      return "La nota está vacía: escribe el contenido.";
    return null;
  };

  const handleSave = async (status: PostInput["status"]) => {
    setError(null);
    setSavedMessage(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(status === "published" ? "published" : "draft");
    try {
      const slug = slugify(form.slug || form.title);
      const taken = await isSlugTaken(slug, post?.id);
      if (taken) {
        setError("Esa dirección ya está en uso. Cambia el título.");
        setSaving(null);
        return;
      }

      const payload: PostInput = {
        ...form,
        slug,
        status,
        tags: tagsText
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      if (isEdit && post) {
        await updatePost(post.id, payload);
      } else {
        await createPost(payload);
      }

      await requestRevalidate();

      if (isEdit) {
        setForm((prev) => ({ ...prev, status }));
        setSavedMessage(
          status === "published"
            ? "Publicada. Ya está en el sitio."
            : "Guardada como borrador.",
        );
        router.refresh();
      } else {
        router.push("/admin");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudo guardar: ${err.message}`
          : "No se pudo guardar la nota.",
      );
    } finally {
      setSaving(null);
    }
  };

  const isPublished = form.status === "published";

  return (
    <div className="space-y-5 pb-24">
      <PageHeader
        title={isEdit ? "Editar nota" : "Nueva nota"}
        description={
          isEdit
            ? isPublished
              ? "Esta nota está publicada. Los cambios se ven al guardar."
              : "Esta nota es un borrador. Nadie la ve todavía."
            : "Llena el título, el resumen y el contenido. Con eso alcanza."
        }
        actions={
          <Link
            href="/admin"
            className="rounded-full border border-hairline px-3 py-1.5 text-[0.72rem] font-medium text-muted transition hover:text-cream"
          >
            Volver
          </Link>
        }
      />

      <Section title="Lo esencial">
        <div className="space-y-4">
          <Field label="Título" htmlFor="title" required>
            <Input
              id="title"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="Vive Latino anuncia su cartel 2026"
              maxLength={140}
            />
          </Field>

          <Field
            label="Resumen corto"
            htmlFor="excerpt"
            required
            hint={`${form.excerpt.length}/220 · Es lo que se lee en la portada y en Google.`}
          >
            <Textarea
              id="excerpt"
              rows={2}
              value={form.excerpt}
              onChange={(event) => update("excerpt", event.target.value)}
              maxLength={220}
              placeholder="Una o dos frases que inviten a leer."
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sección" required>
              <Select
                value={form.category}
                onChange={(event) =>
                  update("category", event.target.value as PostInput["category"])
                }
              >
                {CATEGORIES.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Autor" htmlFor="author">
              <Input
                id="author"
                value={form.author}
                onChange={(event) => update("author", event.target.value)}
                placeholder="Redacción Vive Fest"
              />
            </Field>
          </div>
        </div>
      </Section>

      <Section
        title="Contenido"
        description={`${readingTime} min de lectura`}
        bodyClassName="pt-3"
      >
        <RichEditor
          value={form.content}
          postId={post?.id ?? "nuevo"}
          onChange={(html) => update("content", html)}
        />
      </Section>

      <Section title="Imagen de portada">
        <ImageField
          value={form.coverImage}
          onChange={(url) => update("coverImage", url)}
          label="Portada"
          hint="Pega una URL o sube un archivo. Horizontal, mínimo 1200 px de ancho."
        />
        <div className="mt-3">
          <Field label="Descripción de la imagen" htmlFor="alt">
            <Input
              id="alt"
              value={form.coverImageAlt}
              onChange={(event) => update("coverImageAlt", event.target.value)}
              placeholder="Escenario principal de noche"
            />
          </Field>
        </div>
      </Section>

      <Section
        title="Fotos del festival"
        description="Fuera del texto: adjunta varias de una vez y se publican al final de la nota."
      >
        <GalleryField
          value={form.gallery}
          onChange={(gallery) => update("gallery", gallery as string[])}
        />
      </Section>

      <Advanced label="Opciones avanzadas">
        <Field
          label="Dirección de la nota"
          htmlFor="slug"
          hint={`Se verá como /nota/${form.slug || "tu-nota"}`}
        >
          <div className="flex items-center gap-2">
            <span className="shrink-0 rounded-lg border border-hairline bg-night/60 px-2 py-2 text-[0.72rem] text-muted">
              /nota/
            </span>
            <Input
              id="slug"
              value={form.slug}
              onChange={(event) => {
                setSlugTouched(true);
                update("slug", slugify(event.target.value));
              }}
              placeholder="vive-latino-cartel-2026"
            />
            {slugTouched && (
              <button
                type="button"
                onClick={() => {
                  setSlugTouched(false);
                  update("slug", slugify(form.title));
                }}
                className="shrink-0 text-[0.68rem] text-muted underline transition hover:text-cream"
              >
                Auto
              </button>
            )}
          </div>
        </Field>

        <Field
          label="Etiquetas"
          htmlFor="tags"
          hint="Separadas por coma. Solo ayudan a buscar dentro del panel."
        >
          <Input
            id="tags"
            value={tagsText}
            onChange={(event) => setTagsText(event.target.value)}
            placeholder="Vive Latino, Foro Sol"
          />
        </Field>

        <Switch
          checked={form.featured}
          onChange={(value) => update("featured", value)}
          label="Poner en la portada"
          description="La nota destacada más reciente ocupa el bloque grande de inicio."
        />
      </Advanced>

      {error && (
        <p className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2.5 text-[0.78rem] leading-relaxed text-coral">
          {error}
        </p>
      )}
      {savedMessage && (
        <p className="rounded-xl border border-mango/30 bg-mango/10 px-3 py-2.5 text-[0.78rem] text-mango">
          {savedMessage}
        </p>
      )}

      {/* Barra de guardado: una accion principal, una secundaria. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-night/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <span className="hidden text-[0.72rem] text-muted sm:block">
            {isPublished ? "Publicada" : "Borrador sin publicar"}
          </span>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button
              type="button"
              variant="ghost"
              className="flex-1 sm:flex-none"
              onClick={() => handleSave("draft")}
              disabled={saving !== null}
            >
              {saving === "draft" ? "Guardando…" : "Guardar borrador"}
            </Button>
            <Button
              type="button"
              className="flex-1 sm:flex-none"
              onClick={() => handleSave("published")}
              disabled={saving !== null}
            >
              {saving === "published"
                ? "Publicando…"
                : isPublished
                  ? "Guardar cambios"
                  : "Publicar"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}