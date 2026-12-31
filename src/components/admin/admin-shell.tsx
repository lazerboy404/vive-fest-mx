"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/components/admin/auth-provider";
import { Logo } from "@/components/site/logo";

const NAV = [
  { href: "/admin", label: "Notas" },
  { href: "/admin/coberturas", label: "Coberturas" },
  { href: "/admin/radio", label: "Radio" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOutUser } = useAuth();

  const handleSignOut = async () => {
    await signOutUser();
    router.replace("/admin/login");
  };

  return (
    <div className="min-h-dvh bg-night">
      <header className="sticky top-0 z-30 border-b border-hairline bg-night/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:gap-4 sm:px-6">
          <Link
            href="/admin"
            aria-label="Panel editorial"
            className="flex shrink-0 items-center gap-2"
          >
            <Logo size={28} />
            <span className="hidden font-display text-[0.92rem] font-bold text-cream md:inline">
              Panel <span className="brand-text">editorial</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            {NAV.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin" || pathname.startsWith("/admin/notas")
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-2.5 py-1.5 text-[0.78rem] font-semibold transition sm:px-3 ${
                    active
                      ? "bg-white/[0.1] text-cream"
                      : "text-muted hover:bg-white/[0.04] hover:text-cream"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <Link
              href="/"
              target="_blank"
              className="hidden rounded-full border border-hairline px-3 py-1.5 text-[0.7rem] font-medium text-muted transition hover:text-cream lg:inline-block"
            >
              Ver sitio
            </Link>
            <Link
              href="/admin/notas/nueva"
              className="rounded-full bg-coral px-3 py-1.5 text-[0.72rem] font-semibold text-white transition hover:bg-mango"
            >
              Escribir
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              title={user?.email ? `Salir de ${user.email}` : "Salir"}
              aria-label="Salir"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline text-muted transition hover:border-coral/40 hover:text-coral"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  d="M15 17l5-5-5-5M20 12H9M12 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-7">{children}</div>
    </div>
  );
}