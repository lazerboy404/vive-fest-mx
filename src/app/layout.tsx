import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Sans,
  Instrument_Serif,
} from "next/font/google";

import { RadioBar } from "@/components/radio/radio-bar";
import { RadioProvider } from "@/components/radio/radio-provider";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { siteConfig } from "@/lib/firebase/config";
import { getRadioSettings } from "@/lib/posts";

import "./globals.css";

// Display: Bricolage Grotesque. Grotesca variable con eje óptico — a tamaños
// grandes se vuelve expresiva y algo irregular, como titulación de cartel
// impreso; a tamaños chicos se ordena sola. No es la geométrica de siempre.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  axes: ["opsz"],
});

// Cuerpo: Instrument Sans. Neutra con detalles humanistas, aguanta 17-19px
// de lectura larga sin volverse genérica.
const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

// Voz editorial: Instrument Serif en cursiva. Solo para antetítulos, citas y
// el pie de foto. Es el acento de personalidad, no un segundo display.
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Revista de música y festivales`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "festivales México",
    "música en vivo",
    "Vive Latino",
    "Corona Capital",
    "radio de festival",
    "reseñas de discos",
  ],
  authors: [{ name: siteConfig.name }],
  icons: {
    icon: [{ url: "/images/logo.jpg", type: "image/jpeg" }],
    shortcut: [{ url: "/images/logo.jpg" }],
    apple: [{ url: "/images/logo.jpg" }],
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Revista de música y festivales`,
    description: siteConfig.description,
    images: [
      {
        url: "/images/logo.jpg",
        width: 1200,
        height: 1200,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: siteConfig.twitter,
    title: `${siteConfig.name} — Revista de música y festivales`,
    description: siteConfig.description,
    images: ["/images/logo.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#150F22",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // La configuracion de radio se lee en el servidor y se pasa al provider:
  // asi la barra aparece ya configurada en el primer render.
  const radio = await getRadioSettings();

  return (
    <html
      lang="es-MX"
      className={`${bricolage.variable} ${instrument.variable} ${instrumentSerif.variable}`}
    >
      <body className="min-h-dvh bg-night text-cream antialiased">
        <RadioProvider settings={radio}>
          <a
            href="#contenido"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-coral focus:px-5 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            Saltar al contenido
          </a>
          <SiteHeader />
          <main id="contenido" className="min-h-[60vh]">
            {children}
          </main>
          <SiteFooter />
          <RadioBar />
        </RadioProvider>
      </body>
    </html>
  );
}
