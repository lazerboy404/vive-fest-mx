"use client";

import { useEffect, useRef, useState } from "react";

import {
  Advanced,
  Button,
  Field,
  Input,
  PageHeader,
  Section,
  Select,
  Switch,
} from "./ui";
import {
  MicrophoneIcon,
  SoundCloudIcon,
  SpotifyIcon,
  YouTubeIcon,
} from "./brand-icons";
import {
  getRadioSettingsDoc,
  requestRevalidate,
  saveRadioSettings,
} from "@/lib/admin-api";
import { isHlsUrl } from "@/lib/radio";
import {
  DEFAULT_RADIO_SETTINGS,
  type RadioProvider,
  type RadioSettings,
} from "@/lib/types";

type TestStatus = "idle" | "loading" | "ok" | "error";

/**
 * Extrae el primer enlace conocido de un texto pegado. Al copiar de la app de
 * Spotify o de YouTube el portapapeles trae texto alrededor (título, "Escucha
 * en…"), así que no basta con parsear el campo entero.
 */
function firstKnownUrl(raw: string): string | null {
  const matches = raw.match(
    /https?:\/\/[^\s"'<>()[\]]+/gi,
  );
  if (!matches) return null;
  for (const candidate of matches) {
    try {
      const host = new URL(candidate).hostname
        .replace(/^www\./, "")
        .toLowerCase();
      if (
        host === "open.spotify.com" ||
        host === "spotify.com" ||
        host === "youtube.com" ||
        host === "m.youtube.com" ||
        host === "music.youtube.com" ||
        host === "youtu.be" ||
        host === "soundcloud.com" ||
        host === "on.soundcloud.com"
      ) {
        return candidate.replace(/[.,;:)]+$/, "");
      }
    } catch {
      continue;
    }
  }
  return null;
}

/** Convierte un enlace normal de Spotify/YouTube/SoundCloud en el iframe para la radio. */
async function urlToIframe(raw: string): Promise<string | null> {
  const found = firstKnownUrl(raw ?? "");
  if (!found) return null;
  let parsed: URL;
  try {
    parsed = new URL(found);
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

  if (host === "spotify.link" || host === "spotify.com") {
    // Link corto de compartir: hay que resolverlo para obtener el id real.
    try {
      const res = await fetch(parsed.toString(), { redirect: "follow" });
      const finalUrl = new URL(res.url);
      const fHost = finalUrl.hostname.replace(/^www\./, "").toLowerCase();
      if (fHost === "open.spotify.com") {
        parsed = finalUrl;
      } else {
        return null;
      }
    } catch {
      return null;
    }
  }

  if (host === "open.spotify.com" || host === "spotify.com") {
    // Acepta open.spotify.com/playlist/ID, /intl-es/playlist/ID y spotify.link/xxx
    const parts = parsed.pathname.split("/").filter(Boolean);
    let type = parts[0] ?? "";
    let id = parts[1] ?? "";
    if (!["track", "album", "playlist", "episode", "show"].includes(type)) {
      // formato con prefijo de idioma: intl-es/playlist/ID
      const idx = parts.findIndex((p) =>
        ["track", "album", "playlist", "episode", "show"].includes(p),
      );
      if (idx >= 0) {
        type = parts[idx];
        id = parts[idx + 1] ?? "";
      }
    }
    if (!id || !["track", "album", "playlist", "episode", "show"].includes(type)) {
      return null;
    }
    return `<iframe src="https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0" style="border-radius:12px" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" loading="lazy" title="Spotify"></iframe>`;
  }

  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    const v = parsed.searchParams.get("v");
    if (v) {
      return `<iframe src="https://www.youtube.com/embed/${v}" style="border-radius:12px" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" title="YouTube"></iframe>`;
    }
    return null;
  }

  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0];
    if (!id) return null;
    return `<iframe src="https://www.youtube.com/embed/${id}" style="border-radius:12px" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" title="YouTube"></iframe>`;
  }

  if (host === "soundcloud.com") {
    const path = parsed.pathname.replace(/^\/+/, "");
    return `<iframe width="100%" height="120" scrolling="no" allow="autoplay" src="https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/${encodeURIComponent(path)}&color=%23ff4d6d&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false"></iframe>`;
  }

  return null;
}

export function RadioForm() {
  const [settings, setSettings] = useState<RadioSettings>(DEFAULT_RADIO_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [testStatus, setTestStatus] = useState<TestStatus>("idle");
  const [testMessage, setTestMessage] = useState<string | null>(null);
  const [playerUrl, setPlayerUrl] = useState("");
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [playerBusy, setPlayerBusy] = useState(false);
  const testAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    getRadioSettingsDoc()
      .then((doc) => setSettings(doc))
      .catch((err) =>
        setError(
          err instanceof Error
            ? `No se pudo leer la configuración: ${err.message}`
            : "No se pudo leer la configuración.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const update = <K extends keyof RadioSettings>(
    key: K,
    value: RadioSettings[K],
  ) => setSettings((prev) => ({ ...prev, [key]: value }));

  const streamIsHttps = /^https:\/\//i.test(settings.streamUrl.trim());
  const streamIsHttp = /^http:\/\//i.test(settings.streamUrl.trim());

  const stopTest = () => {
    const audio = testAudioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setTestStatus("idle");
    setTestMessage(null);
  };

  /** Convierte la URL pegada (Spotify/YouTube/SoundCloud) en el reproductor y la guarda. */
  const applyPlayerUrl = async () => {
    setPlayerError(null);
    setPlayerBusy(true);
    setMessage(null);
    try {
      const iframe = await urlToIframe(playerUrl);
      if (!iframe) {
        setPlayerError(
          "No encontré un enlace válido ahí. Copia el link de Spotify, YouTube o SoundCloud (por ejemplo open.spotify.com/playlist/…) y vuelve a intentarlo.",
        );
        return;
      }
      const next: RadioSettings = {
        ...settings,
        embedCode: iframe,
        mode: "embed",
      };
      setSettings(next);
      // Guardamos de una vez: el usuario no debería tener que pulsar «Guardar cambios».
      const saved = await persistWith(next);
      if (saved) {
        setMessage("✓ Reproductor configurado y guardado. Ya se ve en el sitio.");
        setPlayerUrl("");
      }
    } finally {
      setPlayerBusy(false);
    }
  };

  const testStream = async () => {
    const url = settings.streamUrl.trim();

    if (!url) {
      setTestStatus("error");
      setTestMessage("Pega primero la dirección del stream.");
      return;
    }
    if (!streamIsHttps) {
      setTestStatus("error");
      setTestMessage(
        "La dirección debe empezar con https:// — el navegador bloquea audio mixto en un sitio HTTPS.",
      );
      return;
    }

    stopTest();
    setTestStatus("loading");
    setTestMessage("Conectando con el servidor de radio…");

    const audio = new Audio();
    testAudioRef.current = audio;
    audio.preload = "none";
    audio.volume = 0.7;
    audio.crossOrigin = "anonymous";

    const timeout = setTimeout(() => {
      setTestStatus("error");
      setTestMessage(
        "Sin respuesta en 12 s. Revisa la dirección, que el servidor esté al aire y que permita CORS.",
      );
      audio.pause();
    }, 12000);

    audio.addEventListener("playing", () => {
      clearTimeout(timeout);
      setTestStatus("ok");
      setTestMessage("¡Suena! El stream responde y se puede reproducir.");
    });

    audio.addEventListener("error", () => {
      clearTimeout(timeout);
      setTestStatus("error");
      setTestMessage(
        "El navegador no pudo reproducir esa dirección. Verifica el formato (MP3/AAC/HLS) y que sea HTTPS.",
      );
    });

    try {
      if (isHlsUrl(url) && !audio.canPlayType("application/vnd.apple.mpegurl")) {
        const { default: Hls } = await import("hls.js");
        if (Hls.isSupported()) {
          const hls = new Hls();
          hls.loadSource(url);
          hls.attachMedia(audio);
        } else {
          audio.src = url;
        }
      } else {
        audio.src = url;
      }
      await audio.play();
    } catch {
      clearTimeout(timeout);
      setTestStatus("error");
      setTestMessage(
        "No se pudo iniciar la reproducción. Puede ser un bloqueo de autoplay o un problema de CORS del servidor.",
      );
    }
  };

  useEffect(() => {
    return () => {
      const audio = testAudioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
      }
    };
  }, []);

  /** Guarda una configuración dada. Devuelve true si salió bien. */
  const persistWith = async (target: RadioSettings): Promise<boolean> => {
    setError(null);
    setMessage(null);

    if (target.mode === "stream") {
      if (!target.streamUrl.trim()) {
        setError("Falta la dirección del stream.");
        return false;
      }
      if (!/^https:\/\//i.test(target.streamUrl.trim())) {
        setError(
          "La dirección del stream debe ser https:// para funcionar en Vercel.",
        );
        return false;
      }
    }

    if (target.mode === "embed" && !target.embedCode.trim()) {
      setError("Pega el código del reproductor externo.");
      return false;
    }

    setSaving(true);
    try {
      const { updatedAt: _updatedAt, ...payload } = target;
      await saveRadioSettings(payload);
      await requestRevalidate();
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudo guardar: ${err.message}`
          : "No se pudo guardar la configuración.",
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    const ok = await persistWith(settings);
    if (ok) setMessage("Guardado. Recarga el sitio para ver la barra.");
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="skeleton h-24 rounded-2xl" />
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-24">
      <PageHeader
        title="Radio"
        description="El reproductor que suena abajo en todo el sitio."
      />

      <Section>
        <Switch
          checked={settings.enabled}
          onChange={(value) => update("enabled", value)}
          label="Mostrar la barra de radio en el sitio"
          description="Si lo apagas, el reproductor desaparece de todas las páginas."
        />
      </Section>

      <Section
        title="¿Qué va a sonar en la radio?"
        description="Elige la fuente y pega el enlace. No necesitas saber de código."
        bodyClassName="space-y-6"
      >
        {/* Selector de fuente: emisora propia o reproductor de Spotify */}
        <div className="rounded-2xl border border-hairline bg-night/40 p-4 space-y-3">
          <div>
            <p className="text-[0.9rem] font-semibold text-cream">
              Fuente de la radio
            </p>
            <p className="mt-0.5 text-[0.75rem] leading-relaxed text-muted">
              Decide qué se muestra en la barra de abajo del sitio.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => update("mode", "stream")}
              className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                settings.mode === "stream"
                  ? "border-coral/60 bg-coral/10"
                  : "border-hairline bg-night/50 hover:border-white/20"
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  settings.mode === "stream"
                    ? "bg-coral/20 text-coral"
                    : "bg-white/5 text-muted"
                }`}
              >
                <MicrophoneIcon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[0.8rem] font-semibold text-cream">
                  Mi emisora (stream de audio)
                </span>
                <span className="mt-0.5 block text-[0.7rem] leading-relaxed text-muted">
                  Suena sola al abrir el sitio. Necesita la URL del stream.
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => update("mode", "embed")}
              className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                settings.mode === "embed"
                  ? "border-coral/60 bg-coral/10"
                  : "border-hairline bg-night/50 hover:border-white/20"
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  settings.mode === "embed"
                    ? "bg-coral/20 text-coral"
                    : "bg-white/5 text-muted"
                }`}
              >
                <SpotifyIcon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[0.8rem] font-semibold text-cream">
                  Reproductor de Spotify
                </span>
                <span className="mt-0.5 block text-[0.7rem] leading-relaxed text-muted">
                  Muestra el embed oficial. El visitante da play una vez.
                </span>
              </span>
            </button>
          </div>
          {settings.mode === "stream" && !settings.streamUrl.trim() && (
            <p className="text-[0.72rem] leading-relaxed text-coral">
              Falta la URL del stream. Pega una abajo o cambia a Spotify.
            </p>
          )}
          {settings.mode === "embed" && !settings.embedCode.trim() && (
            <p className="text-[0.72rem] leading-relaxed text-coral">
              Falta el enlace de Spotify. Pégalo abajo y dale a «Usar este
              enlace».
            </p>
          )}
        </div>
        {/* Solo si la fuente elegida es el reproductor de Spotify */}
        {settings.mode === "embed" && (
        <div className="rounded-2xl border border-hairline bg-night/40 p-4 space-y-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-coral/20 text-coral">
              <SpotifyIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.9rem] font-semibold text-cream">
                Enlace de Spotify, YouTube o SoundCloud
              </p>
              <p className="mt-0.5 text-[0.75rem] leading-relaxed text-muted">
                Para una playlist, un álbum, un video o un set. Se muestra el
                reproductor oficial en la barra de radio.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center gap-2 text-muted">
                <SpotifyIcon className="h-3.5 w-3.5" />
                <YouTubeIcon className="h-3.5 w-3.5" />
                <SoundCloudIcon className="h-3.5 w-3.5" />
              </span>
              <Input
                id="playerUrl"
                type="url"
                value={playerUrl}
                onChange={(event) => setPlayerUrl(event.target.value)}
                placeholder="Pega el link: playlist, video o set…"
                className="flex-1 pl-[4.75rem]"
              />
            </div>
            <Button
              type="button"
              variant="primary"
              onClick={applyPlayerUrl}
              disabled={playerBusy || !playerUrl.trim()}
            >
              {playerBusy ? "Guardando…" : "Usar y guardar"}
            </Button>
          </div>
          {playerError && (
            <p className="text-[0.72rem] leading-relaxed text-coral">
              {playerError}
            </p>
          )}
          {settings.mode === "embed" && settings.embedCode.trim() && (
            <p className="text-[0.72rem] leading-relaxed text-mango">
              ✓ Hay un reproductor configurado. Se muestra abajo en todo el
              sitio.
            </p>
          )}
        </div>
        )}

        {/* Solo si la fuente elegida es tu emisora */}
        {settings.mode === "stream" && (
        <div className="rounded-2xl border border-hairline bg-night/40 p-4 space-y-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-coral/20 text-coral">
              <MicrophoneIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.9rem] font-semibold text-cream">
                URL del stream de tu emisora
              </p>
              <p className="mt-0.5 text-[0.75rem] leading-relaxed text-muted">
                El enlace de Zeno.fm, AzuraCast o tu propio servidor. Debe
                terminar en .mp3, .aac o .m3u8.
              </p>
            </div>
          </div>
          <Field
            label="Pegar URL de stream de radio"
            htmlFor="streamUrl"
            hint="Ej: https://stream.zeno.fm/xxxxx · https://tu-servidor.com/radio.mp3"
            error={
              streamIsHttp
                ? "Debe ser https:// — el sitio usa HTTPS y el navegador bloquea audio mixto."
                : null
            }
          >
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                <MicrophoneIcon className="h-3.5 w-3.5" />
              </span>
              <Input
                id="streamUrl"
                type="url"
                value={settings.streamUrl}
                onChange={(event) => update("streamUrl", event.target.value)}
                placeholder="https://stream.zeno.fm/xxxxx · https://tu-servidor.com/radio.mp3"
                className={`pl-8 ${streamIsHttp ? "border-coral/60" : ""}`}
              />
            </div>
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="subtle"
              onClick={testStream}
              disabled={testStatus === "loading" || !settings.streamUrl.trim()}
            >
              {testStatus === "loading" ? "Probando…" : "Probar el stream"}
            </Button>
            {testStatus !== "idle" && (
              <Button type="button" variant="subtle" onClick={stopTest}>
                Detener
              </Button>
            )}
            {testStatus === "ok" && (
              <span className="text-[0.72rem] font-semibold text-mango">
                ✓ Conectado
              </span>
            )}
          </div>
          {testMessage && (
            <p
              className={`text-[0.72rem] leading-relaxed ${
                testStatus === "error"
                  ? "text-coral"
                  : testStatus === "ok"
                    ? "text-mango"
                    : "text-muted"
              }`}
            >
              {testMessage}
            </p>
          )}
        </div>
        )}

        {/* Código avanzado, solo para el reproductor de Spotify */}
        {settings.mode === "embed" && (
          <Advanced label="Código del reproductor (avanzado)">
            <Field
              label="Código iframe del reproductor"
              htmlFor="embedCode"
              hint="Se llena solo al usar un enlace de arriba. También puedes pegar el iframe a mano."
            >
              <textarea
                id="embedCode"
                rows={4}
                value={settings.embedCode}
                onChange={(event) => update("embedCode", event.target.value)}
                placeholder='<iframe src="https://…" width="100%" height="152"></iframe>'
                className="w-full rounded-xl border border-hairline bg-night/60 px-3 py-2 font-mono text-[0.75rem] text-cream placeholder:text-muted/50 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/15"
              />
            </Field>
          </Advanced>
        )}
      </Section>

      <Section title="Nombre de la estación" bodyClassName="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre" htmlFor="stationName" hint="Se muestra si no hay datos de la canción.">
            <Input
              id="stationName"
              value={settings.stationName}
              onChange={(event) => update("stationName", event.target.value)}
              placeholder="Vive Fest Radio"
            />
          </Field>

          <Field label="Eslogan" htmlFor="tagline">
            <Input
              id="tagline"
              value={settings.tagline}
              onChange={(event) => update("tagline", event.target.value)}
              placeholder="La banda sonora del festival"
            />
          </Field>
        </div>
      </Section>

      <Advanced label="Datos de la canción y respaldo">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Proveedor"
            hint="Define cómo se leen los datos de la canción."
          >
            <Select
              value={settings.provider}
              onChange={(event) =>
                update("provider", event.target.value as RadioProvider)
              }
            >
              <option value="azuracast">AzuraCast</option>
              <option value="icecast">Zeno.fm / Icecast genérico</option>
            </Select>
          </Field>

          <Field
            label="Dirección de datos (opcional)"
            htmlFor="nowPlayingUrl"
            hint="AzuraCast: /api/nowplaying/{station} · Icecast: /status-json.xsl"
          >
            <Input
              id="nowPlayingUrl"
              type="url"
              value={settings.nowPlayingUrl}
              onChange={(event) => update("nowPlayingUrl", event.target.value)}
              placeholder="https://…/api/nowplaying/vivefest"
            />
          </Field>
        </div>

        <Field
          label="Imagen de respaldo"
          htmlFor="fallbackArtwork"
          hint="Se muestra cuando no hay carátula. Por defecto, el logo."
        >
          <Input
            id="fallbackArtwork"
            value={settings.fallbackArtwork}
            onChange={(event) => update("fallbackArtwork", event.target.value)}
            placeholder="/images/logo.jpg"
          />
        </Field>
      </Advanced>

      {error && (
        <p className="rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-[0.8rem] text-coral">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-xl border border-mango/30 bg-mango/10 px-4 py-3 text-[0.8rem] text-mango">
          {message}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-night/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-3 px-4 py-3 sm:px-6">
          <Button type="button" onClick={handleSave} disabled={saving}>
            {saving ? "Guardando…" : "Guardar cambios"}
          </Button>
        </div>
      </div>
    </div>
  );
}
