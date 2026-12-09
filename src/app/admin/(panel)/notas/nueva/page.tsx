import Link from "next/link";

import { PostForm } from "@/components/admin/post-form";

export default function NewPostPage() {
  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/admin"
          className="text-[0.72rem] text-muted transition hover:text-cream"
        >
          ← Volver a notas
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-cream">
          Nueva nota
        </h1>
        <p className="mt-1 text-[0.8rem] text-muted">
          Escribe, guarda como borrador y publica cuando esté lista.
        </p>
      </div>
      <PostForm />
    </div>
  );
}
