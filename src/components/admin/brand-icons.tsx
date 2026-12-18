/**
 * Iconos de marca para el panel de radio.
 * Todos son SVG inline (sin dependencias) y heredan el color con currentColor.
 */

type IconProps = { className?: string };

/** Spotify — tres arcos sobre un círculo. */
export function SpotifyIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0Zm5.5 17.32a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.56-1.16a.75.75 0 1 1-.33-1.46c4.57-1.04 8.5-.59 11.67 1.34.35.21.46.67.25 1.03Zm1.47-3.27a.94.94 0 0 1-1.29.31c-3.23-1.98-8.15-2.56-11.97-1.4a.94.94 0 1 1-.55-1.8c4.38-1.33 9.84-.68 13.5 1.57.44.27.58.85.31 1.32Zm.13-3.4C15.24 8.33 8.83 8.11 5.17 9.23a1.13 1.13 0 0 1-.65-2.15c4.25-1.29 11.36-1.04 15.84 1.6a1.13 1.13 0 0 1-1.16 1.94Z" />
    </svg>
  );
}

/** YouTube — rectángulo redondeado con el triángulo. */
export function YouTubeIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M23.6 7.2a3 3 0 0 0-2.11-2.13C19.6 4.55 12 4.55 12 4.55s-7.6 0-9.49.52A3 3 0 0 0 .4 7.2C0 9.1 0 12 0 12s0 2.9.4 4.8a3 3 0 0 0 2.11 2.13c1.89.52 9.49.52 9.49.52s7.6 0 9.49-.52a3 3 0 0 0 2.11-2.13C24 14.9 24 12 24 12s0-2.9-.4-4.8ZM9.6 15.6V8.4l6.35 3.6L9.6 15.6Z" />
    </svg>
  );
}

/** SoundCloud — nube con las barras del ecualizador. */
export function SoundCloudIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M1.2 13.6c-.16 0-.29.13-.3.3l-.2 2.4.2 2.5a.3.3 0 0 0 .6 0l.23-2.5-.23-2.4a.3.3 0 0 0-.3-.3Zm2.2-.9a.32.32 0 0 0-.6 0l-.2 3.2.2 2.5a.32.32 0 0 0 .6 0l.23-2.5-.23-3.2Zm2.2-1.3a.34.34 0 0 0-.63 0l-.18 4.5.18 2.5a.34.34 0 0 0 .63 0l.2-2.5-.2-4.5Zm2.2-1.4a.36.36 0 0 0-.66 0l-.15 5.9.15 2.5a.36.36 0 0 0 .66 0l.18-2.5-.18-5.9Zm2.4-2.3a.4.4 0 0 0-.7 0c-.05.3-.15 5.9-.15 5.9l.15 2.6a.4.4 0 0 0 .7 0l.17-2.6s-.12-5.75-.17-5.9Zm2.5 8.5.15-2.6s-.1-5.3-.16-5.6a.42.42 0 0 0-.73 0c-.06.3-.16 5.6-.16 5.6l.16 2.6a.42.42 0 0 0 .74 0Zm4.6-8.9c-.62 0-1.2.13-1.74.36-.36-4.05-3.75-7.2-7.86-7.2-.55 0-1.1.06-1.62.18a.5.5 0 0 0-.4.48v14.7c.02.26.23.47.49.49h11.13A4.36 4.36 0 0 0 24 9.79a4.36 4.36 0 0 0-4.38-4.39Z" />
    </svg>
  );
}

/* ---- Iconos de la barra del editor de notas (linea 1.8, currentColor) ---- */

type StrokeProps = { className?: string };

function stroke(className: string) {
  return {
    viewBox: "0 0 24 24",
    className,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
}

/** Enlace — dos eslabones de cadena. */
export function LinkIcon({ className = "h-4 w-4" }: StrokeProps) {
  return (
    <svg {...stroke(className)}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

/** Imagen por URL — marco con montana y sol. */
export function ImageIcon({ className = "h-4 w-4" }: StrokeProps) {
  return (
    <svg {...stroke(className)}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="m21 15-5-5L5 21" />
    </svg>
  );
}

/** Subir imagen — imagen con flecha hacia arriba. */
export function UploadImageIcon({ className = "h-4 w-4" }: StrokeProps) {
  return (
    <svg {...stroke(className)}>
      <rect x="3" y="7" width="14" height="14" rx="2" />
      <circle cx="8" cy="12" r="1.4" />
      <path d="m17 17-3.5-3.5L7 20" />
      <path d="M14 3h7v7" />
      <path d="M21 3 13 11" />
    </svg>
  );
}

/** Lista con bullets. */
export function BulletListIcon({ className = "h-4 w-4" }: StrokeProps) {
  return (
    <svg {...stroke(className)}>
      <path d="M9 6h12" />
      <path d="M9 12h12" />
      <path d="M9 18h12" />
      <circle cx="4" cy="6" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="4" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="4" cy="18" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Lista numerada. */
export function OrderedListIcon({ className = "h-4 w-4" }: StrokeProps) {
  return (
    <svg {...stroke(className)}>
      <path d="M10 6h11" />
      <path d="M10 12h11" />
      <path d="M10 18h11" />
      <path d="M4 6h1.5v4" strokeWidth="1.5" />
      <path d="M4 14.5h2.6L4 17.8h2.8" strokeWidth="1.5" />
    </svg>
  );
}

/** Cita destacada — comillas. */
export function QuoteIcon({ className = "h-4 w-4" }: StrokeProps) {
  return (
    <svg {...stroke(className)}>
      <path d="M10 8c-2.5.5-4 2-4 5v3h4v-5H7.5c0-1.5.8-2.5 2.5-3Z" fill="currentColor" stroke="none" />
      <path d="M18 8c-2.5.5-4 2-4 5v3h4v-5h-2.5c0-1.5.8-2.5 2.5-3Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Separador — linea horizontal. */
export function RuleIcon({ className = "h-4 w-4" }: StrokeProps) {
  return (
    <svg {...stroke(className)}>
      <path d="M4 12h16" />
      <path d="M4 7h4" strokeOpacity="0.45" />
      <path d="M16 17h4" strokeOpacity="0.45" />
    </svg>
  );
}

/** Deshacer — flecha curvada a la izquierda. */
export function UndoIcon({ className = "h-4 w-4" }: StrokeProps) {
  return (
    <svg {...stroke(className)}>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5A5.5 5.5 0 0 1 20 14.5 5.5 5.5 0 0 1 14.5 20H11" />
    </svg>
  );
}

/** Rehacer — flecha curvada a la derecha. */
export function RedoIcon({ className = "h-4 w-4" }: StrokeProps) {
  return (
    <svg {...stroke(className)}>
      <path d="m15 14 5-5-5-5" />
      <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13" />
    </svg>
  );
}

/** Micrófono — para la emisora propia (stream de audio). */
export function MicrophoneIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="2" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v4" />
      <path d="M8.5 22h7" />
    </svg>
  );
}