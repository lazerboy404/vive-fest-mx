/**
 * Lista blanca del equipo editorial (lado cliente).
 *
 * IMPORTANTE: esta lista es solo para dar un mensaje claro en la interfaz.
 * La seguridad real vive en `firestore.rules`, que es la que impide escribir.
 * Si agregas a alguien, hay que tocar LOS DOS lugares:
 *
 *   1. `src/lib/editors.ts`  (este archivo) — para que el panel lo deje pasar
 *   2. `firestore.rules`     (funcion isEditor) — para que Firestore lo deje escribir
 *
 * Si solo tocas este archivo, la persona entra al panel y todo le da error de
 * permisos. Si solo tocas las reglas, la persona no puede ni entrar.
 */
export const EDITOR_EMAILS = [
  "ntcrckrs@gmail.com",
  // "segundo-correo@gmail.com",
] as const;

/** Compara sin distinguir mayusculas: los correos no son sensibles a eso. */
export function isEditorEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return EDITOR_EMAILS.some((allowed) => allowed.toLowerCase() === normalized);
}
