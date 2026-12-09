"use client";

import { useCallback, useState } from "react";

import { isCloudinaryConfigured, cloudinaryConfig } from "@/lib/firebase/config";

/**
 * Campo de imagen: URL directa o subida a Cloudinary (unsigned preset).
 *
 * No se usa Firebase Storage a proposito: exige plan Blaze. Cloudinary tiene
 * capa gratuita y su preset "unsigned" permite subir desde el navegador sin
 * exponer secretos.
 */
export function ImageField({
  value,
  onChange,
  label = "Imagen de portada",
  hint,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = useCallback(
    async (file: File) => {
      if (!isCloudinaryConfigured) {
        setError(
          "Cloudinary no está configurado. Pega una URL de imagen o agrega NEXT_PUBLIC_CLOUDINARY_* en .env.local.",
        );
        return;
      }

      setUploading(true);
      setError(null);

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
        if (!payload.secure_url) throw new Error("Sin URL en la respuesta");
        onChange(payload.secure_url);
      } catch (err) {
        setError(
          err instanceof Error
            ? `No se pudo subir: ${err.message}`
            : "No se pudo subir la imagen.",
        );
      } finally {
        setUploading(false);
      }
    },
    [onChange],
  );

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-1 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-muted">
        {label}
      </label>

      <div className="flex gap-3">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-hairline bg-night/60">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Vista previa"
              className="h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.style.opacity = "0.2";
              }}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-[0.62rem] text-muted">
              Sin imagen
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="url"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="https://res.cloudinary.com/… o cualquier URL https"
            className="w-full rounded-xl border border-hairline bg-night/60 px-3 py-2 text-[0.8rem] text-cream placeholder:text-muted/60 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/15"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5 text-[0.7rem] font-semibold transition hover:border-hairline-strong ${
                uploading ? "opacity-60" : "text-cream"
              }`}
            >
              {uploading ? "Subiendo…" : "Subir imagen"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void handleUpload(file);
                  event.target.value = "";
                }}
              />
            </label>

            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="rounded-full border border-hairline px-3 py-1.5 text-[0.7rem] font-medium text-muted transition hover:border-coral/40 hover:text-coral"
              >
                Quitar
              </button>
            )}

            {isCloudinaryConfigured ? (
              <span className="text-[0.65rem] text-muted/70">
                Cloudinary listo
              </span>
            ) : (
              <span className="text-[0.65rem] text-muted/70">
                Solo URL (Cloudinary sin configurar)
              </span>
            )}
          </div>
        </div>
      </div>

      {hint && !error && (
        <p className="text-[0.7rem] leading-relaxed text-muted/80">{hint}</p>
      )}
      {error && <p className="text-[0.7rem] font-medium text-coral">{error}</p>}
    </div>
  );
}
