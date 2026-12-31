"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { CoverageForm } from "@/components/admin/coverage-form";
import { getCoverageById } from "@/lib/admin-api";
import type { Coverage } from "@/lib/types";

export default function EditCoveragePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [coverage, setCoverage] = useState<Coverage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    getCoverageById(id)
      .then((result) => {
        if (cancelled) return;
        if (!result) setError("Esa cobertura no existe o fue eliminada.");
        else setCoverage(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar la cobertura.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="skeleton h-24 rounded-2xl" />
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-[0.8rem] text-coral">
        {error}
      </div>
    );
  }

  return coverage ? <CoverageForm coverage={coverage} /> : null;
}
