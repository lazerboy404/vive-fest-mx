import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

/**
 * Refresco bajo demanda del contenido publico.
 *
 * El panel /admin lo llama despues de guardar una nota o la configuracion de
 * radio, para que el cambio se vea al instante sin esperar los 60 s del ISR.
 *
 * En Vercel conviene protegerlo con REVALIDATE_SECRET; si la variable no esta
 * definida el endpoint funciona igual (solo invalida cache, no expone datos).
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;

  if (secret) {
    const provided =
      request.headers.get("x-revalidate-secret") ??
      new URL(request.url).searchParams.get("secret");
    if (provided !== secret) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
  }

  const paths = ["/", "/radio", "/categoria/festivales", "/categoria/noticias", "/categoria/resenas", "/categoria/coberturas"];

  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch {
      /* noop */
    }
  }

  return NextResponse.json({ ok: true, revalidated: paths, now: Date.now() });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    hint: "POST a este endpoint para invalidar el cache del sitio publico.",
  });
}
