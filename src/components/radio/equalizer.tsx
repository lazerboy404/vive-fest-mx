"use client";

/**
 * Ecualizador animado sutil. Cinco barras con delays escalonados que solo
 * se mueven cuando la radio esta reproduciendo.
 */
export function Equalizer({
  active,
  bars = 4,
  className = "",
}: {
  active: boolean;
  bars?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-4 items-end gap-[2px] ${className}`}
    >
      {Array.from({ length: bars }).map((_, index) => (
        <span
          key={index}
          className="w-[3px] origin-bottom rounded-full bg-gradient-to-t from-coral to-mango transition-opacity"
          style={{
            height: "100%",
            opacity: active ? 1 : 0.28,
            animation: active
              ? `vf-eq ${620 + index * 130}ms ease-in-out ${index * 90}ms infinite`
              : "none",
            transform: active ? undefined : "scaleY(0.3)",
          }}
        />
      ))}
    </span>
  );
}
