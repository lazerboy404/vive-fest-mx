"use client";

import { useCallback, useRef, useState } from "react";

import { isCloudinaryConfigured, cloudinaryConfig } from "@/lib/firebase/config";
import { UploadImageIcon } from "./brand-icons";

export const MAX_GALLERY_PHOTOS = 12;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

/**
 * Apartado "Fotos del festival": adjuntar varias imagenes de una vez, fuera
 * del recuadro de texto. Sube a Cloudinary (preset unsigned) en serie y
 * guarda solo las URLs en la nota. Las fotos se muestran al final del
 * articulo, en el orden que deja el editor.
 */
export function GalleryField({
  value,
  onChange,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
}) {
  const [uploading, setUploading] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  // Ultimo arreglo conocido: las subidas en serie se encadenan sin esperar
  // re-renders, asi que se lee de aqui en vez de la prop (que va atrasada).
  const valueRef = useRef(value);
  valueRef.current = value;

  const uploadFile = useCallback(async (file: File): Promise<string | null> => {
    if (!isCloudinaryConfigured) {
      setError(
        "La subida no está configurada (falta Cloudinary). Por ahora pega la URL de una foto que ya esté publicada en internet.",
      );
      return null;
    }
    if (!file.type.startsWith("image/")) {
      setError(`"${file.name}" no es una imagen.`);
      return null;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError(`"${file.name}" pesa más de 10 MB. Redúcela e inténtalo de nuevo.`);
      return null;
    }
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
      return payload.secure_url;
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudo subir "${file.name}": ${err.message}`
          : `No se pudo subir "${file.name}".`,
      );
      return null;
    }
  }, []);

  const handleFiles = useCallback(
    async (files: File[]) => {
      const images = files.filter((f) => f.type.startsWith("image/"));
      if (images.length === 0) {
        setError("No se detectó ninguna imagen en esos archivos.");
        return;
      }
      const room = MAX_GALLERY_PHOTOS - valueRef.current.length;
      if (room <= 0) {
        setError(`La nota ya tiene ${MAX_GALLERY_PHOTOS} fotos, el máximo.`);
        return;
      }
      if (images.length > room) {
        setError(
          `Solo caben ${room} foto${room === 1 ? "" : "s"} más; se suben las primeras ${room}.`,
        );
      }
      const queue = images.slice(0, room);
      setError(null);
      setUploading(queue.length);
      try {
        for (const file of queue) {
          const url = await uploadFile(file);
          if (url) {
            const next = [...valueRef.current, url];
            valueRef.current = next;
            onChange(next);
          }
        }
      } finally {
        setUploading(0);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [onChange, uploadFile],
  );

  const removeAt = (index: number) => {
    const next = value.filter((_, i) => i !== index);
    valueRef.current = next;
    onChange(next);
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    valueRef.current = next;
    onChange(next);
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    if (valueRef.current.length >= MAX_GALLERY_PHOTOS) {
      setError(`La nota ya tiene ${MAX_GALLERY_PHOTOS} fotos, el máximo.`);
      return;
    }
    if (valueRef.current.includes(url)) {
      setError("Esa foto ya está en la galería.");
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      setError("La URL debe empezar con https://");
      return;
    }
    const next = [...valueRef.current, url];
    valueRef.current = next;
    onChange(next);
    setUrlInput("");
    setError(null);
  };

  const busy = uploading > 0;

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          if (Array.from(e.dataTransfer.types).includes("Files")) {
            e.preventDefault();
            setDragOver(true);
          }
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const files = Array.from(e.dataTransfer.files ?? []);
          if (files.length) void handleFiles(files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-7 text-center transition ${
          dragOver
            ? "border-coral bg-coral/10"
            : "border-hairline bg-night/40 hover:border-hairline-strong hover:bg-night/60"
        }`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-coral/15 text-coral">
          <UploadImageIcon className="h-6 w-6" />
        </span>
        <span className="font-display text-[0.95rem] font-semibold text-cream">
          {busy
            ? `Subiendo ${uploading} foto${uploading === 1 ? "" : "s"}…`
            : "Adjuntar fotos del festival"}
        </span>
        <span className="max-w-xs text-[0.72rem] leading-relaxed text-muted">
          Toca para elegir varias de una vez, o arrastra las imágenes aquí.
          Se publican al final de la nota, en este orden.
        </span>
        <span className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-muted">
          {value.length}/{MAX_GALLERY_PHOTOS} fotos · máx. 10 MB c/u
          {isCloudinaryConfigured ? " · Cloudinary listo" : " · Cloudinary sin configurar"}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          disabled={busy}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) void handleFiles(files);
            e.target.value = "";
          }}
        />
      </div>

      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {value.map((url, index) => (
            <li
              key={`${url}-${index}`}
              className="group relative overflow-hidden rounded-xl border border-hairline bg-night/60"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Foto ${index + 1} del festival`}
                className="aspect-[4/3] w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.opacity = "0.25";
                }}
              />
              <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[0.65rem] font-bold text-cream">
                {index + 1}
              </span>
              <div className="absolute bottom-2 right-2 flex gap-1.5 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                <button
                  type="button"
                  aria-label={`Mover foto ${index + 1} antes`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-cream transition hover:bg-coral disabled:opacity-35"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m14 6-6 6 6 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={`Mover foto ${index + 1} después`}
                  disabled={index === value.length - 1}
                  onClick={() => move(index, 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-cream transition hover:bg-coral disabled:opacity-35"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m10 6 6 6-6 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={`Quitar foto ${index + 1}`}
                  onClick={() => removeAt(index)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-cream transition hover:bg-coral"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addUrl();
            }
          }}
          placeholder="…o pega aquí la URL de una foto ya publicada"
          className="min-w-0 flex-1 rounded-xl border border-hairline bg-night/60 px-3 py-2 text-[0.8rem] text-cream placeholder:text-muted/60 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/15"
        />
        <button
          type="button"
          onClick={addUrl}
          disabled={!urlInput.trim() || busy}
          className="shrink-0 rounded-full border border-hairline px-4 py-2 text-[0.78rem] font-semibold text-cream transition hover:border-hairline-strong disabled:opacity-50"
        >
          Agregar por URL
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-[0.75rem] leading-relaxed text-coral">
          {error}
        </p>
      )}
    </div>
  );
}
