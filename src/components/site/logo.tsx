import Image from "next/image";

/**
 * Emblema circular de Vive Fest MX.
 *
 * El archivo original tiene fondo blanco en las esquinas; el recorte circular
 * (`rounded-full object-cover`) + el anillo degradado atardecer lo integran
 * limpio sobre el fondo oscuro.
 */

interface LogoProps {
  size?: number;
  className?: string;
  /** Anillo degradado alrededor del emblema. */
  ring?: boolean;
  priority?: boolean;
  alt?: string;
}

export function Logo({
  size = 40,
  className = "",
  ring = true,
  priority = false,
  alt = "Vive Fest MX",
}: LogoProps) {
  const image = (
    <Image
      src="/images/logo.jpg"
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      sizes={`${size}px`}
      className="rounded-full object-cover"
    />
  );

  if (!ring) {
    return (
      <span
        className={`inline-flex shrink-0 overflow-hidden rounded-full ${className}`}
        style={{ width: size, height: size }}
      >
        {image}
      </span>
    );
  }

  return (
    <span
      className={`logo-ring inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-night">
        {image}
      </span>
    </span>
  );
}

export function BrandLockup({
  size = 40,
  showTagline = true,
  className = "",
}: {
  size?: number;
  showTagline?: boolean;
  className?: string;
}) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <Logo size={size} priority />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.15rem] font-semibold tracking-[-0.03em] text-cream sm:text-[1.28rem]">
          Vive Fest
          <span className="ml-1 text-coral">MX</span>
        </span>
        {showTagline && (
          <span className="mt-1 hidden font-serif text-[0.78rem] italic leading-none text-muted sm:block">
            Revista de festivales
          </span>
        )}
      </span>
    </span>
  );
}
