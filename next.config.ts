import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // En Vercel la optimizacion de imagenes remotas es la principal fuente de
  // errores 402/500 con URLs arbitrarias. Desactivada: las imagenes se sirven
  // tal cual desde su origen (Cloudinary, Unsplash, etc.).
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
