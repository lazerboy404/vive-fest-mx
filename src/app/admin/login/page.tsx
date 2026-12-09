"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/admin/auth-provider";
import { Button, Field, Input } from "@/components/admin/ui";
import { Logo } from "@/components/site/logo";

export default function LoginPage() {
  const { signIn, user, loading, error, configured } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/admin");
  }, [user, loading, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      router.replace("/admin");
    } catch {
      /* el mensaje ya esta en el contexto */
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-night px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <Logo size={64} />
          <h1 className="mt-4 font-display text-xl font-bold tracking-tight text-cream">
            Panel editorial
          </h1>
          <p className="mt-1 text-[0.8rem] text-muted">
            Vive Fest MX · acceso restringido
          </p>
        </div>

        {!configured ? (
          <div className="mt-8 rounded-[2px] border border-mango/30 bg-mango/10 p-5 text-[0.8rem] leading-relaxed text-mango/90">
            Firebase no está configurado. Agrega las variables{" "}
            <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_FIREBASE_*</code>{" "}
            en <code className="rounded bg-black/30 px-1">.env.local</code> y
            reinicia el servidor. Los pasos están en el README.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <Field label="Correo" htmlFor="email" required>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@correo.com"
              />
            </Field>

            <Field label="Contraseña" htmlFor="password" required>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
              />
            </Field>

            {error && (
              <p className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-[0.75rem] leading-relaxed text-coral">
                {error}
              </p>
            )}

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Entrando…" : "Entrar"}
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-[0.7rem] text-muted">
          <Link href="/" className="transition hover:text-cream">
            ← Volver al sitio
          </Link>
        </p>
      </div>
    </div>
  );
}
