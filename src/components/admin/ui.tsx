"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

/* Componentes base del panel. Deliberadamente simples: el editor no debe
   pelear con la interfaz. */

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
    ghost: "border border-hairline text-cream hover:border-hairline-strong hover:bg-white/[0.04]",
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
        <span className="block text-[0.82rem] font-semibold text-cream">{label}</span>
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
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-coral" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-[1.375rem]" : "translate-x-0.5"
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
      className={`rounded-[2px] border border-hairline bg-surface p-4 sm:p-5 ${className}`}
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
