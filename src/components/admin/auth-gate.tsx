"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "./auth-provider";
import { Logo } from "@/components/site/logo";
import { isEditorEmail } from "@/lib/editors";

/**
 * Protege todo el panel salvo /admin/login.
 *
 * Comprueba dos cosas, no solo una:
 *  1. Que haya sesion iniciada.
 *  2. Que el correo este en la lista del equipo editorial.
 *
 * Lo segundo importa: con la lista blanca en Firestore, una cuenta que no esta
 * en ella puede autenticarse pero no puede escribir nada. Sin esta comprobacion
 * entraria a un panel donde cada boton falla con "permiso denegado" y sin
 * explicacion. Mejor decirle de frente que no tiene acceso.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading, configured, signOutUser } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isLoginRoute = pathname === "/admin/login";
  const hasAccess = Boolean(user) && isEditorEmail(user?.email);

  useEffect(() => {
    if (loading) return;
    if (!user && !isLoginRoute) router.replace("/admin/login");
    if (hasAccess && isLoginRoute) router.replace("/admin");
  }, [user, loading, hasAccess, isLoginRoute, router]);

  if (!configured) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20">
        <div className="glass-panel-lg overflow-hidden p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-mango/25 blur-[70px]"
          />
          <div className="relative">
            <Logo size={48} />
            <h1 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em] text-cream">
              Firebase no está configurado
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-cream/70">
              El sitio público está corriendo en modo demo. Para usar el panel
              necesitas crear un proyecto de Firebase (plan Spark) y agregar las
              variables{" "}
              <code className="rounded bg-black/40 px-1.5 py-0.5 text-mango-soft">
                NEXT_PUBLIC_FIREBASE_*
              </code>{" "}
              en{" "}
              <code className="rounded bg-black/40 px-1.5 py-0.5 text-mango-soft">
                .env.local
              </code>
              .
            </p>
            <p className="mt-3 text-sm text-cream/55">
              Los pasos exactos están en el README del proyecto.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-sm font-medium text-cream backdrop-blur-md transition-colors hover:bg-white/[0.1]"
            >
              Volver al sitio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-coral" />
          <p className="text-xs text-muted">Verificando sesión…</p>
        </div>
      </div>
    );
  }

  // Sesion iniciada pero el correo no esta en el equipo.
  if (user && !hasAccess) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4">
        <div className="glass-panel-lg relative w-full overflow-hidden p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-coral/25 blur-[70px]"
          />
          <div className="relative">
            <Logo size={44} />
            <h1 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em] text-cream">
              Esta cuenta no tiene acceso al panel
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-cream/70">
              Iniciaste sesión como{" "}
              <span className="font-semibold text-cream">{user.email}</span>, pero
              ese correo no está en la lista del equipo editorial.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-cream/55">
              Si deberías tener acceso, pide que agreguen tu correo a{" "}
              <code className="rounded bg-black/40 px-1.5 py-0.5 text-mango-soft">
                firestore.rules
              </code>{" "}
              y a{" "}
              <code className="rounded bg-black/40 px-1.5 py-0.5 text-mango-soft">
                src/lib/editors.ts
              </code>
              , y que vuelvan a publicar las reglas.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="rounded-full brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-glow-coral"
              >
                Entrar con otra cuenta
              </button>
              <Link
                href="/"
                className="rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-sm font-medium text-cream backdrop-blur-md transition-colors hover:bg-white/[0.1]"
              >
                Volver al sitio
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user && !isLoginRoute) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-muted">Redirigiendo al inicio de sesión…</p>
      </div>
    );
  }

  return <>{children}</>;
}
