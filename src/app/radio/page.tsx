import type { Metadata } from "next";

import { RadioPageClient } from "./radio-client";
import { getRadioSettings } from "@/lib/posts";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Radio",
  description:
    "Vive Fest Radio: la banda sonora del festival, todo el día. AutoDJ y transmisiones en vivo.",
  alternates: { canonical: "/radio" },
};

export default async function RadioPage() {
  const settings = await getRadioSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 pb-10 pt-8 sm:px-6 sm:pt-12">
      <header className="border-b-2 border-cream/90 pb-5">
        <p className="kicker inline-flex items-center gap-2">
          <span className="animate-live-dot h-1.5 w-1.5 rounded-full bg-coral" />
          Al aire, todo el día
        </p>
        <h1 className="mt-2 font-display text-[2.4rem] font-semibold leading-[0.95] tracking-[-0.035em] text-cream sm:text-[3.6rem]">
          {settings.stationName || "Vive Fest Radio"}
        </h1>
        <p className="mt-3 max-w-[52ch] font-serif text-[1.1rem] italic leading-relaxed text-cream/70">
          {settings.tagline || "La banda sonora del festival, todo el día."}
        </p>
      </header>

      <RadioPageClient />
    </div>
  );
}
