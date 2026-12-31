"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { GalleryField } from "./gallery-field";
import { ImageField } from "./image-field";
import { Advanced, Button, Field, Input, PageHeader, Section, Switch, Textarea } from "./ui";
import {
  createCoverage,
  isCoverageSlugTaken,
  requestRevalidate,
  updateCoverage,
  type CoverageInput,
} from "@/lib/admin-api";
import { slugify } from "@/lib/format";
import { MAX_COVERAGE_PHOTOS, type Coverage, type CoveragePhoto } from "@/lib/types";

const EMPTY: CoverageInput = {
  title: "",
  slug: "",
  event: "",
  eventDate: "",
  venue: "",
  description: "",
  coverImage: "",
  coverImageAlt: "",
  author: "Redacción Vive Fest",
  status: "draft",
  featured: false,
  photos: [],
};

/** El input date espera "YYYY-MM-DD" (sin hora); Firestore guarda ISO completo. */
function toDateInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function CoverageForm({ coverage }: { coverage?: Coverage }) {
  const router = useRouter();
  const isEdit = Boolean(coverage);

  const [form, setForm] = useState<CoverageInput>(() =>
    coverage
      ? {
          title: coverage.title,
          slug: coverage.slug,
          event: coverage.event,
          eventDate: toDateInput(coverage.eventDate),
          venue: coverage.venue,
          description: coverage.description,
          coverImage: coverage.coverImage,
          coverImageAlt: coverage.coverImageAlt,
          author: coverage.author,
          status: coverage.status,
          featured: coverage.featured,
          photos: coverage.photos ?? [],
        }
      : EMPTY,
  );

  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [saving, setSaving] = useState<"draft" | "published" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (slugTouched) return;
    setForm((prev) => ({ ...prev, slug: slugify(prev.title) }));
  }, [form.title, slugTouched]);

  const update = <K extends keyof CoverageInput>(key: K, value: CoverageInput[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const validate = (): string | null => {
    if (!form.title.trim()) return "Falta el título.";
    if (!form.event.trim()) return "Falta el evento.";
    if (!form.description.trim()) return "Falta la descripción breve.";
    if (form.description.length > 400)
      return "La descripción no debe pasar de 400 caracteres.";
    if (!form.photos.length) return "Sube al menos una foto del álbum.";
    if (!form.coverImage.trim()) return "Falta la foto de portada (elige una de las del álbum o súbela aparte).";
    return null;
  };

  const handleSave = async (status: CoverageInput["status"]) => {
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
      const taken = await isCoverageSlugTaken(slug, coverage?.id);
      if (taken) {
        setError("Esa dirección ya está en uso. Cambia el título.");
        setSaving(null);
        return;
      }

      const payload: CoverageInput = { ...form, slug, status };
      if (isEdit && coverage) {
        await updateCoverage(coverage.id, payload);
      } else {
        await createCoverage(payload);
      }

      await requestRevalidate();

      if (isEdit) {
        setForm((prev) => ({ ...prev, status }));
        setSavedMessage(
          status === "published" ? "Publicada. Ya está en el sitio." : "Guardada como borrador.",
        );
        router.refresh();
      } else {
        router.push("/admin/coberturas");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudo guardar: ${err.message}`
          : "No se pudo guardar la cobertura.",
      );
    } finally {
      setSaving(null);
    }
  };

  const isPublished = form.status === "published";

  return (
    <div className="space-y-5 pb-24">
      <PageHeader
        title={isEdit ? "Editar cobertura" : "Nueva cobertura"}
        description={
          isEdit
            ? isPublished
              ? "Este álbum está publicado. Los cambios se ven al guardar."
              : "Este álbum es un borrador. Nadie lo ve todavía."
            : "Un álbum de un evento ya cubierto: título, datos del evento y las fotos."
        }
        actions={
          <Link
            href="/admin/coberturas"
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
              placeholder="Vive Latino: el Foro Sol a media luz"
              maxLength={140}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Evento" htmlFor="event" required>
              <Input
                id="event"
                value={form.event}
                onChange={(event) => update("event", event.target.value)}
                placeholder="Vive Latino 2026"
              />
            </Field>
            <Field label="Fecha del evento" htmlFor="eventDate">
              <Input
                id="eventDate"
                type="date"
                value={form.eventDate}
                onChange={(event) => update("eventDate", event.target.value)}
              />
            </Field>
          </div>

          <Field label="Lugar" htmlFor="venue">
            <Input
              id="venue"
              value={form.venue}
              onChange={(event) => update("venue", event.target.value)}
              placeholder="Foro Sol, Ciudad de México"
            />
          </Field>

          <Field
            label="Descripción breve"
            htmlFor="description"
            required
            hint={`${form.description.length}/400 · Lo que se lee en la tarjeta y al abrir el álbum.`}
          >
            <Textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              maxLength={400}
              placeholder="Dos o tres frases: qué se vivió, quién tocó, qué quedó en foto."
            />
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
      </Section>

      <Section
        title="Foto de portada"
        description="Es la que se ve en la tarjeta y arriba del álbum. Si no eliges una, se usa la primera foto del álbum."
      >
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
        title="Fotos del álbum"
        description={`Adjunta varias de una vez. Cada foto puede llevar su pie. Máximo ${MAX_COVERAGE_PHOTOS}.`}
      >
        <GalleryField
          value={form.photos}
          onChange={(photos) => update("photos", photos as CoveragePhoto[])}
          maxPhotos={MAX_COVERAGE_PHOTOS}
          title="Adjuntar fotos del evento"
          subtitle="Toca para elegir varias de una vez, o arrastra las imágenes aquí. Se publican en este orden."
          ariaLabel="del evento"
          showCaptions
        />
      </Section>

      <Advanced label="Opciones avanzadas">
        <Field
          label="Dirección del álbum"
          htmlFor="slug"
          hint={`Se verá como /coberturas/${form.slug || "tu-album"}`}
        >
          <div className="flex items-center gap-2">
            <span className="shrink-0 rounded-lg border border-hairline bg-night/60 px-2 py-2 text-[0.72rem] text-muted">
              /coberturas/
            </span>
            <Input
              id="slug"
              value={form.slug}
              onChange={(event) => {
                setSlugTouched(true);
                update("slug", slugify(event.target.value));
              }}
              placeholder="vive-latino-foro-sol"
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

        <Switch
          checked={form.featured}
          onChange={(value) => update("featured", value)}
          label="Destacar en la portada"
          description="El álbum destacado más reciente ocupa el primer lugar de Coberturas."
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
