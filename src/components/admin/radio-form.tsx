"use client";

import { useEffect, useRef, useState } from "react";

import { Button, Card, Field, Input, Select, Switch } from "./ui";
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

export function RadioForm() {
  const [settings, setSettings] = useState<RadioSettings>(DEFAULT_RADIO_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [testStatus, setTestStatus] = useState<TestStatus>("idle");
  const [testMessage, setTestMessage] = useState<string | null>(null);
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

  /* ------------------------------------------------------------------ */
  /* Prueba de stream                                                    */
  /* ------------------------------------------------------------------ */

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

  const testStream = async () => {
    const url = settings.streamUrl.trim();

    if (!url) {
      setTestStatus("error");
      setTestMessage("Pega primero la URL del stream.");
      return;
    }
    if (!streamIsHttps) {
      setTestStatus("error");
      setTestMessage(
        "La URL debe empezar con https:// — el navegador bloquea audio mixto en un sitio HTTPS.",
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
        "Sin respuesta en 12 s. Revisa la URL, que el servidor esté al aire y que permita CORS.",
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
        "El navegador no pudo reproducir esa URL. Verifica el formato (MP3/AAC/HLS) y que sea HTTPS.",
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

  /* ------------------------------------------------------------------ */
  /* Guardar                                                             */
  /* ------------------------------------------------------------------ */

  const handleSave = async () => {
    setError(null);
    setMessage(null);

    if (settings.mode === "stream") {
      if (!settings.streamUrl.trim()) {
        setError("Falta la URL del stream.");
        return;
      }
      if (!streamIsHttps) {
        setError("La URL del stream debe ser https:// para funcionar en Vercel.");
        return;
      }
    }

    if (settings.mode === "embed" && !settings.embedCode.trim()) {
      setError("Pega el código iframe del reproductor externo.");
      return;
    }

    setSaving(true);
    try {
      const { updatedAt: _updatedAt, ...payload } = settings;
      await saveRadioSettings(payload);
      await requestRevalidate();
      setMessage("Configuración guardada. Recarga el sitio para ver la barra.");
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudo guardar: ${err.message}`
          : "No se pudo guardar la configuración.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="skeleton h-24 rounded-[2px]" />
        <div className="skeleton h-64 rounded-[2px]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-cream">
          Configuración de radio
        </h1>
        <p className="mt-1 max-w-2xl text-[0.8rem] leading-relaxed text-muted">
          El reproductor es agnóstico al proveedor: funciona con AzuraCast,
          Zeno.fm, Icecast, Shoutcast o cualquier stream HTTPS. Cambia de
          servidor sin tocar código.
        </p>
      </div>

      <Card className="space-y-4">
        <Switch
          checked={settings.enabled}
          onChange={(value) => update("enabled", value)}
          label="Mostrar la barra de radio en el sitio"
          description="Si lo apagas, el reproductor desaparece de todas las páginas."
        />

        <Field label="Modo del reproductor" required>
          <div className="grid gap-2 sm:grid-cols-2">
            <ModeOption
              active={settings.mode === "stream"}
              onClick={() => update("mode", "stream")}
              title="Stream de audio"
              description="AutoDJ / en vivo. Recomendado: control total y metadatos."
            />
            <ModeOption
              active={settings.mode === "embed"}
              onClick={() => update("mode", "embed")}
              title="Código embed"
              description="Pega el iframe de un reproductor externo."
            />
          </div>
        </Field>
      </Card>

      {settings.mode === "stream" ? (
        <>
          <Card className="space-y-4">
            <h2 className="font-display text-[0.95rem] font-semibold text-cream">
              Identidad de la estación
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Nombre de la estación"
                htmlFor="stationName"
                hint="Se muestra cuando no hay metadatos."
              >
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
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-[0.95rem] font-semibold text-cream">
              Servidor de streaming
            </h2>

            <Field
              label="URL del stream (HTTPS)"
              htmlFor="streamUrl"
              required
              hint="Ej: https://tu-servidor.com/listen/vivefest/radio.mp3"
              error={
                streamIsHttp
                  ? "Debe ser https:// — Vercel sirve el sitio por HTTPS y el navegador bloquea audio mixto."
                  : null
              }
            >
              <Input
                id="streamUrl"
                type="url"
                value={settings.streamUrl}
                onChange={(event) => update("streamUrl", event.target.value)}
                placeholder="https://…/listen/estacion/radio.mp3"
                className={streamIsHttp ? "border-coral/60" : ""}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Proveedor"
                hint="Define cómo se leen los metadatos de Now Playing."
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
                label="URL de API Now Playing (opcional)"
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

            <div className="rounded-[2px] border border-hairline bg-night/40 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={testStream}
                  disabled={testStatus === "loading"}
                >
                  {testStatus === "loading" ? "Probando…" : "Probar stream"}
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
                  className={`mt-2 text-[0.72rem] leading-relaxed ${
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
          </Card>
        </>
      ) : (
        <Card className="space-y-4">
          <h2 className="font-display text-[0.95rem] font-semibold text-cream">
            Código embed
          </h2>
          <Field
            label="Iframe del reproductor"
            htmlFor="embedCode"
            required
            hint="Solo se permiten iframes https de reproductores conocidos (AzuraCast, Zeno.fm, Radio.co, SoundCloud, Spotify…)."
          >
            <textarea
              id="embedCode"
              rows={6}
              value={settings.embedCode}
              onChange={(event) => update("embedCode", event.target.value)}
              placeholder={'<iframe src="https://…" width="100%" height="120" frameborder="0"></iframe>'}
              className="w-full rounded-[2px] border border-hairline bg-night/60 px-3 py-2 font-mono text-[0.75rem] text-cream placeholder:text-muted/50 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/15"
            />
          </Field>
        </Card>
      )}

      <Card className="space-y-3">
        <h2 className="font-display text-[0.95rem] font-semibold text-cream">
          Respaldo visual
        </h2>
        <Field
          label="Imagen de respaldo"
          htmlFor="fallbackArtwork"
          hint="Se muestra cuando no hay carátula. Por defecto, el logo de Vive Fest MX."
        >
          <Input
            id="fallbackArtwork"
            value={settings.fallbackArtwork}
            onChange={(event) => update("fallbackArtwork", event.target.value)}
            placeholder="/images/logo.jpg"
          />
        </Field>
      </Card>

      {error && (
        <p className="rounded-[2px] border border-coral/30 bg-coral/10 px-4 py-3 text-[0.8rem] text-coral">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-[2px] border border-mango/30 bg-mango/10 px-4 py-3 text-[0.8rem] text-mango">
          {message}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="button" onClick={handleSave} disabled={saving}>
          {saving ? "Guardando…" : "Guardar configuración"}
        </Button>
      </div>
    </div>
  );
}

function ModeOption({
  active,
  onClick,
  title,
  description,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[2px] border p-3 text-left transition ${
        active
          ? "border-coral/50 bg-coral/10"
          : "border-hairline bg-night/40 hover:border-hairline-strong"
      }`}
    >
      <span
        className={`block text-[0.82rem] font-semibold ${
          active ? "text-coral" : "text-cream"
        }`}
      >
        {title}
      </span>
      <span className="mt-0.5 block text-[0.72rem] leading-relaxed text-muted">
        {description}
      </span>
    </button>
  );
}
