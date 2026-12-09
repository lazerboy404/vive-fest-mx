"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/components/admin/auth-provider";
import { Logo } from "@/components/site/logo";

const NAV = [
  { href: "/admin", label: "Notas", icon: "list" },
  { href: "/admin/notas/nueva", label: "Nueva nota", icon: "plus" },
  { href: "/admin/radio", label: "Radio", icon: "radio" },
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
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Logo size={30} />
            <span className="font-display text-[0.95rem] font-bold text-cream">
              Panel <span className="brand-text">editorial</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden max-w-[180px] truncate text-[0.7rem] text-muted sm:block">
              {user?.email}
            </span>
            <Link
              href="/"
              target="_blank"
              className="rounded-full border border-hairline px-3 py-1.5 text-[0.7rem] font-medium text-muted transition hover:text-cream"
            >
              Ver sitio
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-full border border-hairline px-3 py-1.5 text-[0.7rem] font-medium text-muted transition hover:border-coral/40 hover:text-coral"
            >
              Salir
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[0.75rem] font-semibold transition ${
                  active
                    ? "bg-white/[0.08] text-cream"
                    : "text-muted hover:bg-white/[0.04] hover:text-cream"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
    </div>
  );
}
