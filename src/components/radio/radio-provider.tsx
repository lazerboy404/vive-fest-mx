"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { isHlsUrl, isSecureStreamUrl } from "@/lib/radio";
import type { RadioSettings } from "@/lib/types";

/**
 * Reproductor de radio persistente.
 *
 * Vive en el Root Layout: el elemento <audio> nunca se desmonta al navegar,
 * asi que el audio no se corta entre portada, categorias y articulos.
 *
 * Es agnostico al proveedor: solo necesita una URL de stream HTTPS. Si la URL
 * es un manifiesto HLS (.m3u8) carga hls.js bajo demanda.
 */

export type RadioStatus =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "reconnecting"
  | "offline";

interface RadioContextValue {
  settings: RadioSettings;
  status: RadioStatus;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  errorMessage: string | null;
  isExpanded: boolean;
  hasStream: boolean;
  toggle: () => void;
  play: () => void;
  pause: () => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  retry: () => void;
  setExpanded: (value: boolean) => void;
}

const RadioContext = createContext<RadioContextValue | null>(null);

const VOLUME_KEY = "vivefest:radio-volume";
const RECONNECT_DELAYS = [1500, 3000, 6000];

export function RadioProvider({
  settings,
  children,
}: {
  settings: RadioSettings;
  children: React.ReactNode;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const hlsRef = useRef<any>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wantsPlayback = useRef(false);

  const [status, setStatus] = useState<RadioStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.8);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isExpanded, setExpanded] = useState(false);

  const hasStream =
    settings.enabled &&
    settings.mode === "stream" &&
    isSecureStreamUrl(settings.streamUrl);

  /* ------------------------------------------------------------------ */
  /* Refs puente: permiten que los callbacks se llamen entre si sin       */
  /* depender del orden de declaracion ni recrear listeners.              */
  /* ------------------------------------------------------------------ */

  const attachSourceRef = useRef<() => void>(() => {});
  const scheduleReconnectRef = useRef<() => void>(() => {});

  const attachSource = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !hasStream) return;

    const url = settings.streamUrl.trim();

    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch {
        /* noop */
      }
      hlsRef.current = null;
    }

    if (isHlsUrl(url)) {
      // Safari reproduce .m3u8 de forma nativa; el resto necesita hls.js.
      if (audio.canPlayType("application/vnd.apple.mpegurl")) {
        audio.src = url;
        return;
      }
      void import("hls.js").then(({ default: Hls }) => {
        if (!Hls.isSupported()) {
          audio.src = url;
          return;
        }
        const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
        hls.loadSource(url);
        hls.attachMedia(audio);
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            setErrorMessage("Se perdió la señal. Reintentando…");
            scheduleReconnectRef.current();
          }
        });
        hlsRef.current = hls;
      });
      return;
    }

    audio.src = url;
    audio.load();
  }, [hasStream, settings.streamUrl]);

  const scheduleReconnect = useCallback(() => {
    if (!wantsPlayback.current) return;
    if (reconnectTimer.current) clearTimeout(reconnectTimer.current);

    const attempt = reconnectAttempts.current;
    if (attempt >= RECONNECT_DELAYS.length) {
      setStatus("offline");
      setErrorMessage(
        "No pudimos reconectar con la estación. Revisa tu conexión o intenta de nuevo.",
      );
      return;
    }

    const delay = RECONNECT_DELAYS[attempt];
    reconnectAttempts.current = attempt + 1;
    setStatus("reconnecting");

    reconnectTimer.current = setTimeout(() => {
      const audio = audioRef.current;
      if (!audio) return;
      attachSourceRef.current();
      audio.load();
      void audio.play().catch(() => scheduleReconnectRef.current());
    }, delay);
  }, []);

  useEffect(() => {
    attachSourceRef.current = attachSource;
    scheduleReconnectRef.current = scheduleReconnect;
  }, [attachSource, scheduleReconnect]);

  /* ------------------------------------------------------------------ */
  /* Volumen persistido                                                  */
  /* ------------------------------------------------------------------ */

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(VOLUME_KEY);
      if (stored) {
        const parsed = Number(stored);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
          setVolumeState(parsed);
        }
      }
    } catch {
      /* localStorage puede estar bloqueado */
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
      audio.muted = isMuted;
    }
    try {
      window.localStorage.setItem(VOLUME_KEY, String(volume));
    } catch {
      /* noop */
    }
  }, [volume, isMuted]);

  /* ------------------------------------------------------------------ */
  /* Controles                                                           */
  /* ------------------------------------------------------------------ */

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !hasStream) return;

    wantsPlayback.current = true;
    setErrorMessage(null);

    if (!audio.src) attachSourceRef.current();

    setStatus("loading");
    void audio
      .play()
      .then(() => {
        reconnectAttempts.current = 0;
        setStatus("playing");
      })
      .catch((error: unknown) => {
        const name = (error as { name?: string })?.name;
        if (name === "NotAllowedError") {
          // Autoplay bloqueado: el usuario tiene que pulsar play.
          setStatus("paused");
          setErrorMessage("Pulsa play para escuchar la radio.");
          wantsPlayback.current = false;
          return;
        }
        scheduleReconnectRef.current();
      });
  }, [hasStream]);

  const pause = useCallback(() => {
    wantsPlayback.current = false;
    if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    reconnectAttempts.current = 0;
    audioRef.current?.pause();
    setStatus("paused");
  }, []);

  const toggle = useCallback(() => {
    if (status === "playing" || status === "loading") pause();
    else play();
  }, [pause, play, status]);

  const retry = useCallback(() => {
    reconnectAttempts.current = 0;
    setErrorMessage(null);
    attachSourceRef.current();
    play();
  }, [play]);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.min(1, Math.max(0, value));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => setIsMuted((prev) => !prev), []);

  /* ------------------------------------------------------------------ */
  /* Eventos del elemento <audio>                                        */
  /* ------------------------------------------------------------------ */

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlaying = () => {
      reconnectAttempts.current = 0;
      setStatus("playing");
      setErrorMessage(null);
    };
    const onWaiting = () => {
      if (wantsPlayback.current) setStatus("loading");
    };
    const onPause = () => {
      if (!wantsPlayback.current) setStatus("paused");
    };
    const onError = () => {
      if (!wantsPlayback.current) return;
      setErrorMessage("Se perdió la señal. Reintentando…");
      scheduleReconnectRef.current();
    };
    const onStalled = () => {
      if (!wantsPlayback.current) return;
      setStatus("reconnecting");
      scheduleReconnectRef.current();
    };

    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);
    audio.addEventListener("stalled", onStalled);

    return () => {
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("stalled", onStalled);
    };
  }, []);

  /* Si el admin guarda otra URL, recargar la fuente */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!hasStream) {
      audio.pause();
      audio.removeAttribute("src");
      setStatus("idle");
      return;
    }
    attachSourceRef.current();
    if (wantsPlayback.current) play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.streamUrl, settings.mode, settings.enabled]);

  /* Limpieza al desmontar */
  useEffect(() => {
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (hlsRef.current) {
        try {
          hlsRef.current.destroy();
        } catch {
          /* noop */
        }
      }
    };
  }, []);

  const value = useMemo<RadioContextValue>(
    () => ({
      settings,
      status,
      isPlaying: status === "playing" || status === "loading",
      isMuted,
      volume,
      errorMessage,
      isExpanded,
      hasStream,
      toggle,
      play,
      pause,
      setVolume,
      toggleMute,
      retry,
      setExpanded,
    }),
    [
      settings,
      status,
      isMuted,
      volume,
      errorMessage,
      isExpanded,
      hasStream,
      toggle,
      play,
      pause,
      setVolume,
      toggleMute,
      retry,
    ],
  );

  return (
    <RadioContext.Provider value={value}>
      {/* El <audio> vive aqui, fuera de cualquier ruta: nunca se desmonta. */}
      <audio ref={audioRef} preload="none" />
      {children}
    </RadioContext.Provider>
  );
}

export function useRadio(): RadioContextValue {
  const context = useContext(RadioContext);
  if (!context) {
    throw new Error("useRadio debe usarse dentro de <RadioProvider>");
  }
  return context;
}
