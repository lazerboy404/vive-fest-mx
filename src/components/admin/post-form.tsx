"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ImageField } from "./image-field";
import { RichEditor } from "./rich-editor";
import { Button, Card, Field, Input, Select, Switch, Textarea } from "./ui";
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
        }
      : EMPTY,
  );

  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [tagsText, setTagsText] = useState(post?.tags.join(", ") ?? "");
  const [saving, setSaving] = useState(false);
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
    if (!form.title.trim()) return "El título es obligatorio.";
    if (!form.slug.trim()) return "El slug es obligatorio.";
    if (!form.excerpt.trim()) return "Agrega un extracto corto.";
    if (form.excerpt.length > 220)
      return "El extracto no debe pasar de 220 caracteres.";
    if (!form.coverImage.trim()) return "Falta la imagen de portada.";
    if (!form.content.trim() || form.content === "<p></p>")
      return "La nota está vacía.";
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

    setSaving(true);
    try {
      const slug = slugify(form.slug || form.title);
      const taken = await isSlugTaken(slug, post?.id);
      if (taken) {
        setError("Ese slug ya está en uso. Cambia el título o el slug.");
        setSaving(false);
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
      setSavedMessage(
        status === "published" ? "Publicada. Ya está en el sitio." : "Borrador guardado.",
      );
      router.refresh();

      if (!isEdit) {
        router.push("/admin");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudo guardar: ${err.message}`
          : "No se pudo guardar la nota.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      {/* Columna principal */}
      <div className="space-y-4">
        <Card className="space-y-4">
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
            label="Slug (URL)"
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
            label="Extracto corto"
            htmlFor="excerpt"
            required
            hint={`${form.excerpt.length}/220 caracteres. Aparece en el feed y en Google.`}
          >
            <Textarea
              id="excerpt"
              rows={3}
              value={form.excerpt}
              onChange={(event) => update("excerpt", event.target.value)}
              maxLength={220}
              placeholder="Una o dos frases que inviten a leer."
            />
          </Field>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[0.95rem] font-semibold text-cream">
              Contenido
            </h2>
            <span className="text-[0.68rem] text-muted">
              {readingTime} min de lectura
            </span>
          </div>
          <RichEditor
            value={form.content}
            onChange={(html) => update("content", html)}
          />
        </Card>
      </div>

      {/* Columna lateral */}
      <div className="space-y-4">
        <Card className="space-y-3">
          <h2 className="font-display text-[0.95rem] font-semibold text-cream">
            Publicación
          </h2>

          <Field label="Estado">
            <Select
              value={form.status}
              onChange={(event) =>
                update("status", event.target.value as PostInput["status"])
              }
            >
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
            </Select>
          </Field>

          <Switch
            checked={form.featured}
            onChange={(value) => update("featured", value)}
            label="Destacar en el Hero"
            description="La nota destacada más reciente ocupa la portada."
          />

          {error && (
            <p className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-[0.74rem] leading-relaxed text-coral">
              {error}
            </p>
          )}
          {savedMessage && (
            <p className="rounded-xl border border-mango/30 bg-mango/10 px-3 py-2 text-[0.74rem] text-mango">
              {savedMessage}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-1">
            <Button
              type="button"
              onClick={() => handleSave("published")}
              disabled={saving}
            >
              {saving ? "Guardando…" : isEdit ? "Guardar y publicar" : "Publicar"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleSave("draft")}
              disabled={saving}
            >
              Guardar como borrador
            </Button>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-[0.95rem] font-semibold text-cream">
            Metadatos
          </h2>

          <Field label="Categoría" required>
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

          <Field
            label="Etiquetas"
            htmlFor="tags"
            hint="Separadas por coma. Ej: Vive Latino, CDMX"
          >
            <Input
              id="tags"
              value={tagsText}
              onChange={(event) => setTagsText(event.target.value)}
              placeholder="Vive Latino, Foro Sol"
            />
          </Field>
        </Card>

        <Card>
          <ImageField
            value={form.coverImage}
            onChange={(url) => update("coverImage", url)}
            hint="Pega una URL o sube a Cloudinary. Se recomienda 1600×1000 px."
          />
          <div className="mt-3">
            <Field label="Texto alternativo" htmlFor="alt">
              <Input
                id="alt"
                value={form.coverImageAlt}
                onChange={(event) => update("coverImageAlt", event.target.value)}
                placeholder="Describe la imagen"
              />
            </Field>
          </div>
        </Card>
      </div>
    </div>
  );
}
