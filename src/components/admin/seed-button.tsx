"use client";

import { useState } from "react";

import { requestRevalidate, seedDemoContent } from "@/lib/admin-api";

/**
 * Carga las notas de ejemplo y la configuracion de radio de prueba.
 * Usa IDs fijos, asi que se puede pulsar varias veces sin duplicar nada.
 *
 * Vive al pie de la lista, como enlace discreto: es una herramienta de puesta
 * en marcha, no algo que el editor use a diario.
 */
export function SeedButton({ onDone }: { onDone?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSeed = async () => {
    const confirmed = window.confirm(
      "Se cargarán las notas de ejemplo y una configuración de radio de prueba.\n\nSi ya existen, se actualizan (no se duplican). ¿Continuar?",
    );
    if (!confirmed) return;

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const result = await seedDemoContent();
      await requestRevalidate();
      setMessage(
        `${result.posts} notas cargadas${result.radio ? " y radio configurada" : ""}.`,
      );
      onDone?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudo cargar: ${err.message}`
          : "No se pudo cargar el contenido de prueba.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-right">
      <button
        type="button"
        onClick={handleSeed}
        disabled={loading}
        className="text-[0.7rem] text-muted/70 underline decoration-dotted underline-offset-4 transition hover:text-cream disabled:opacity-50"
      >
        {loading ? "Cargando…" : "Cargar notas de ejemplo"}
      </button>
      {message && <p className="mt-1 text-[0.68rem] text-mango">{message}</p>}
      {error && <p className="mt-1 text-[0.68rem] text-coral">{error}</p>}
    </div>
  );
}