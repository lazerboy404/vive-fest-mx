"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Badge, Button, EmptyState, Menu, PageHeader } from "./ui";
import {
  deleteCoverage,
  listAllCoverages,
  requestRevalidate,
  setCoverageFeatured,
  toggleCoverageStatus,
} from "@/lib/admin-api";
import { formatDateShort } from "@/lib/format";
import type { Coverage } from "@/lib/types";

type Filter = "all" | "published" | "draft";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Todas" },
  { key: "published", label: "Publicadas" },
  { key: "draft", label: "Borradores" },
];

export function CoveragesTable() {
  const [coverages, setCoverages] = useState<Coverage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCoverages(await listAllCoverages());
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudieron cargar las coberturas: ${err.message}`
          : "No se pudieron cargar las coberturas.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (coverage: Coverage, action: () => Promise<void>, fallback: string) => {
    setBusyId(coverage.id);
    setError(null);
    try {
      await action();
      await requestRevalidate();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : fallback);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (coverage: Coverage) => {
    const confirmed = window.confirm(
      `¿Eliminar el álbum "${coverage.title}"? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;
    await run(coverage, () => deleteCoverage(coverage.id), "Error al eliminar.");
  };

  const counts = useMemo(() => {
    const published = coverages.filter((c) => c.status === "published").length;
    return { all: coverages.length, published, draft: coverages.length - published };
  }, [coverages]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return coverages.filter((coverage) => {
      if (filter !== "all" && coverage.status !== filter) return false;
      if (!needle) return true;
      return (
        coverage.title.toLowerCase().includes(needle) ||
        coverage.event.toLowerCase().includes(needle) ||
        coverage.author.toLowerCase().includes(needle)
      );
    });
  }, [coverages, filter, query]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Coberturas"
        description={`${counts.published} publicadas · ${counts.draft} borradores · Álbumes de eventos ya cubiertos`}
        actions={
          <Link href="/admin/coberturas/nueva">
            <Button>Nueva cobertura</Button>
          </Link>
        }
      />

      {error && (
        <p className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-[0.76rem] text-coral">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto">
          {FILTERS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[0.74rem] font-semibold transition ${
                  active ? "bg-white/[0.1] text-cream" : "text-muted hover:text-cream"
                }`}
              >
                {tab.label}
                <span className="ml-1.5 text-[0.68rem] opacity-60">{counts[tab.key]}</span>
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por título, evento o autor"
          className="w-full rounded-full border border-hairline bg-night/60 px-3.5 py-1.5 text-[0.78rem] text-cream placeholder:text-muted/60 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/15 sm:max-w-[260px]"
        />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="skeleton h-[86px] rounded-2xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          title={coverages.length === 0 ? "Aún no hay coberturas" : "Sin resultados"}
          description={
            coverages.length === 0
              ? "Crea el primer álbum de un evento que ya cubriste: título, fecha y las fotos."
              : "Prueba con otro filtro o borra la búsqueda."
          }
          action={
            coverages.length === 0 ? (
              <Link href="/admin/coberturas/nueva">
                <Button>Crear la primera cobertura</Button>
              </Link>
            ) : (
              <Button
                variant="ghost"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Limpiar filtros
              </Button>
            )
          }
        />
      ) : (
        <ul className="space-y-2">
          {visible.map((coverage) => {
            const busy = busyId === coverage.id;
            const isPublished = coverage.status === "published";

            return (
              <li
                key={coverage.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-hairline bg-surface/60 p-2.5 backdrop-blur-xl transition hover:border-hairline-strong sm:p-3"
              >
                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-hairline bg-night/60 sm:h-16 sm:w-24">
                  {coverage.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={coverage.coverImage}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-[0.58rem] text-muted">
                      Sin imagen
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <Badge tone={isPublished ? "live" : "draft"}>
                      {isPublished ? "Publicada" : "Borrador"}
                    </Badge>
                    {coverage.featured && <Badge tone="warn">Destacada</Badge>}
                    <span className="truncate text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-muted">
                      {coverage.event}
                    </span>
                  </div>

                  <h2 className="clamp-2 mt-1 text-[0.88rem] font-semibold leading-snug text-cream">
                    {coverage.title}
                  </h2>

                  <p className="mt-0.5 truncate text-[0.68rem] text-muted">
                    {coverage.author} · {coverage.photos.length}{" "}
                    {coverage.photos.length === 1 ? "foto" : "fotos"} ·{" "}
                    {formatDateShort(coverage.eventDate ?? coverage.publishedAt)}
                  </p>
                </div>

                <div className="flex w-full shrink-0 items-center gap-1.5 sm:w-auto">
                  <Link href={`/admin/coberturas/${coverage.id}`} className="flex-1 sm:flex-none">
                    <Button size="sm" variant="subtle" className="w-full sm:w-auto">
                      Editar
                    </Button>
                  </Link>

                  <Menu
                    items={[
                      {
                        label: isPublished ? "Ver en el sitio" : "Abrir borrador",
                        onSelect: () => {
                          if (isPublished) {
                            window.open(`/coberturas/${coverage.slug}`, "_blank");
                          }
                        },
                        disabled: !isPublished,
                      },
                      {
                        label: coverage.featured
                          ? "Quitar de destacada"
                          : "Poner en destacada",
                        disabled: busy,
                        onSelect: () =>
                          void run(
                            coverage,
                            () => setCoverageFeatured(coverage, !coverage.featured),
                            "Error al cambiar la destacada.",
                          ),
                      },
                      {
                        label: isPublished ? "Pasar a borrador" : "Publicar",
                        disabled: busy,
                        onSelect: () =>
                          void run(
                            coverage,
                            () => toggleCoverageStatus(coverage),
                            "Error al cambiar el estado.",
                          ),
                      },
                      {
                        label: "Eliminar",
                        tone: "danger",
                        disabled: busy,
                        onSelect: () => void handleDelete(coverage),
                      },
                    ]}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
