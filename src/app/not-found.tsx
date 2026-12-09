import Link from "next/link";

import { Logo } from "@/components/site/logo";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-start px-4 py-24 sm:px-6">
      <Logo size={64} />
      <p className="mt-8 font-serif text-[1.05rem] italic text-mango-soft">
        Error 404
      </p>
      <h1 className="mt-1 font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.035em] text-cream">
        Esta nota no existe
      </h1>
      <p className="mt-3 text-[0.92rem] leading-relaxed text-muted">
        Puede que la hayan despublicado o que el enlace esté mal escrito.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <Link
          href="/"
          className="border-b border-coral pb-1 text-sm font-semibold text-coral"
        >
          Volver a la portada
        </Link>
        <Link
          href="/radio"
          className="border-b border-hairline-strong pb-1 text-sm font-medium text-cream transition-colors hover:border-cream"
        >
          Escuchar la radio
        </Link>
      </div>
    </div>
  );
}
