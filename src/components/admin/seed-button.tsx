"use client";

import { useState } from "react";

import { Button } from "./ui";
import { requestRevalidate, seedDemoContent } from "@/lib/admin-api";

/**
 * Carga las 6 notas de prueba y la configuracion de radio de ejemplo.
 * Usa IDs fijos, asi que se puede pulsar varias veces sin duplicar nada.
 */
export function SeedButton({ onDone }: { onDone?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSeed = async () => {
    const confirmed = window.confirm(
      "Se cargarán 6 notas de ejemplo y una configuración de radio de prueba.\n\nSi ya existen, se actualizan (no se duplican). ¿Continuar?",
    );
    if (!confirmed) return;

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const result = await seedDemoContent();
      await requestRevalidate();
      setMessage(
        `${result.posts} notas cargadas${result.radio ? " y radio de prueba configurada" : ""}.`,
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
    <div className="flex flex-col items-end gap-1">
      <Button variant="ghost" onClick={handleSeed} disabled={loading}>
        {loading ? "Cargando…" : "Cargar notas de prueba"}
      </Button>
      {message && <p className="text-[0.68rem] text-mango">{message}</p>}
      {error && <p className="text-[0.68rem] text-coral">{error}</p>}
    </div>
  );
}
