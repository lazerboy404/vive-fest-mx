"use client";

import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { useEffect, useRef, useState } from "react";

/* Componentes base del panel.

   Regla de la casa: una accion principal por pantalla. Lo secundario vive en
   un menu de tres puntos o dentro de "Opciones avanzadas". Si algo no cambia
   lo que el editor tiene que decidir, no se muestra. */

/* -------------------------------------------------------------------------- */
/* Botones                                                                    */
/* -------------------------------------------------------------------------- */

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger" | "subtle";
  size?: "sm" | "md";
}) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-full font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
  const sizes = {
    sm: "px-3 py-1.5 text-[0.72rem]",
    md: "px-4 py-2 text-[0.8rem]",
  };
  const variants = {
    primary: "bg-coral text-white hover:bg-mango",
    ghost:
      "border border-hairline text-cream hover:border-hairline-strong hover:bg-white/[0.04]",
    subtle: "bg-white/[0.06] text-cream hover:bg-white/[0.1]",
    danger: "border border-coral/40 text-coral hover:bg-coral/10",
  };

  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Estructura de pagina                                                       */
/* -------------------------------------------------------------------------- */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-[1.35rem] font-bold tracking-tight text-cream sm:text-2xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-[0.78rem] leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Tarjeta con titulo. Si no hay titulo, es solo una tarjeta. */
export function Section({
  title,
  description,
  actions,
  children,
  className = "",
  bodyClassName = "",
}: {
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-hairline bg-surface/60 backdrop-blur-xl ${className}`}
    >
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-3 sm:px-5">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-[0.92rem] font-semibold text-cream">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-0.5 text-[0.72rem] leading-relaxed text-muted">
                {description}
              </p>
            )}
          </div>
          {actions}
        </div>
      )}
      <div className={`px-4 py-4 sm:px-5 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

/** Contenedor plegable para lo que no se toca a diario. */
export function Advanced({
  label = "Opciones avanzadas",
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <details className="group rounded-2xl border border-hairline bg-surface/40">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-[0.78rem] font-semibold text-muted transition hover:text-cream sm:px-5">
        {label}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="space-y-4 border-t border-hairline px-4 py-4 sm:px-5">
        {children}
      </div>
    </details>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-hairline bg-surface/30 px-6 py-12 text-center">
      <p className="text-[0.9rem] font-semibold text-cream">{title}</p>
      {description && (
        <p className="mx-auto mt-1 max-w-sm text-[0.78rem] leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Menu de acciones secundarias                                               */
/* -------------------------------------------------------------------------- */

export type MenuItem = {
  label: string;
  onSelect: () => void;
  tone?: "default" | "danger";
  disabled?: boolean;
};

export function Menu({
  items,
  label = "Mas acciones",
}: {
  items: MenuItem[];
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
          open
            ? "border-hairline-strong bg-white/[0.08] text-cream"
            : "border-hairline text-muted hover:border-hairline-strong hover:text-cream"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <circle cx="5" cy="12" r="1.7" />
          <circle cx="12" cy="12" r="1.7" />
          <circle cx="19" cy="12" r="1.7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-40 w-48 overflow-hidden rounded-xl border border-hairline bg-surface-2 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.8)]">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={`block w-full px-3.5 py-2.5 text-left text-[0.78rem] font-medium transition disabled:opacity-40 ${
                item.tone === "danger"
                  ? "text-coral hover:bg-coral/10"
                  : "text-cream hover:bg-white/[0.06]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Campos                                                                     */
/* -------------------------------------------------------------------------- */

export function Field({
  label,
  hint,
  error,
  required,
  children,
  htmlFor,
}: {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  required?: boolean;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-muted"
      >
        {label}
        {required && <span className="text-coral">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-[0.7rem] leading-relaxed text-muted/80">{hint}</p>
      )}
      {error && <p className="text-[0.7rem] font-medium text-coral">{error}</p>}
    </div>
  );
}

const inputBase =
  "w-full rounded-xl border border-hairline bg-night/60 px-3 py-2 text-[0.85rem] text-cream placeholder:text-muted/60 transition focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/15";

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${inputBase} ${className}`} {...props} />;
}

export function Textarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${inputBase} resize-y ${className}`} {...props} />;
}

export function Select({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${inputBase} pr-8 ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-hairline bg-night/40 px-3.5 py-3">
      <span className="min-w-0">
        <span className="block text-[0.82rem] font-semibold text-cream">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-[0.72rem] leading-relaxed text-muted">
            {description}
          </span>
        )}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 overflow-hidden rounded-full transition-colors ${
          checked ? "bg-coral" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-[1.125rem]" : "translate-x-0"
          }`}
        />
      </button>
    </label>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-hairline bg-surface/60 backdrop-blur-xl ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "live" | "draft" | "warn";
}) {
  const tones = {
    neutral: "bg-white/[0.06] text-muted",
    live: "bg-coral/15 text-coral",
    draft: "bg-white/[0.06] text-muted",
    warn: "bg-mango/15 text-mango",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}