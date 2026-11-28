import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { Loader2, Square, Volume2 } from "lucide-react";

export type TtsVoice = "Kore" | "Puck" | "Zephyr" | "Charon" | "Fenrir";

interface TtsContextValue {
  activeId: string | null;
  loadingId: string | null;
  voice: TtsVoice;
  setVoice: (v: TtsVoice) => void;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
  errorMsg: string | null;
  speak: (id: string, text: string, lang?: "pl" | "en" | "auto") => Promise<void>;
  stop: () => void;
}

const TtsContext = createContext<TtsContextValue | null>(null);

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function AiTtsProvider({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [voice, setVoice] = useState<TtsVoice>("Kore");
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, { url: string }>>(new Map());
  const requestSeqRef = useRef<number>(0);

  const stop = useCallback(() => {
    requestSeqRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setActiveId(null);
    setLoadingId(null);
  }, []);

  const fallbackBrowserSpeak = useCallback(
    (id: string, text: string, lang: "pl" | "en" | "auto") => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setErrorMsg("Przeglądarka nie obsługuje syntezy mowy.");
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();
      synth.resume();

      const isPl = lang === "pl" || (lang === "auto" && /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(text));
      const targetPrefix = isPl ? "pl" : "en";
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = isPl ? "pl-PL" : "en-US";
      utterance.rate = playbackRate;

      const voices = synth.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix) && v.localService) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
      if (matched) {
        utterance.voice = matched;
      }

      utterance.onend = () => setActiveId(null);
      utterance.onerror = () => setActiveId(null);
      setActiveId(id);
      synth.speak(utterance);
    },
    [playbackRate]
  );

  const speak = useCallback(
    async (id: string, text: string, lang: "pl" | "en" | "auto" = "auto") => {
      const clean = text.trim();
      if (!clean) return;

      if (activeId === id || loadingId === id) {
        stop();
        return;
      }

      stop();
      const seq = requestSeqRef.current;
      setErrorMsg(null);
      setLoadingId(id);

      // Reuse a single Audio element created/unlocked synchronously inside the tap gesture (crucial on mobile/WebView)
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;

      const cacheKey = `${voice}::${lang}::${clean.slice(0, 600)}`;
      try {
        let blobUrl = cacheRef.current.get(cacheKey)?.url;
        if (!blobUrl) {
          const res = await fetch("/api/mentor/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: clean, lang, voice }),
          });
          if (!res.ok) {
            throw new Error("TTS API error");
          }
          const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
          if (!data.audioBase64) {
            throw new Error("Brak audio");
          }
          blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || "audio/mpeg");
          cacheRef.current.set(cacheKey, { url: blobUrl });
        }

        if (requestSeqRef.current !== seq) return;

        audio.src = blobUrl;
        audio.playbackRate = playbackRate;
        audio.onended = () => {
          if (requestSeqRef.current === seq) {
            setActiveId(null);
          }
        };
        audio.onerror = () => {
          if (requestSeqRef.current === seq) {
            setActiveId(null);
            fallbackBrowserSpeak(id, clean, lang);
          }
        };

        setLoadingId(null);
        setActiveId(id);
        await audio.play();
      } catch {
        if (requestSeqRef.current !== seq) return;
        setLoadingId(null);
        fallbackBrowserSpeak(id, clean, lang);
      }
    },
    [activeId, loadingId, stop, voice, playbackRate, fallbackBrowserSpeak]
  );

  return (
    <TtsContext.Provider
      value={{
        activeId,
        loadingId,
        voice,
        setVoice,
        playbackRate,
        setPlaybackRate,
        errorMsg,
        speak,
        stop,
      }}
    >
      {children}
    </TtsContext.Provider>
  );
}

export function useAiTts(): TtsContextValue {
  const ctx = useContext(TtsContext);
  if (!ctx) {
    throw new Error("useAiTts must be used inside AiTtsProvider");
  }
  return ctx;
}

interface SpeakButtonProps {
  id: string;
  text: string;
  lang?: "pl" | "en" | "auto";
  label?: string;
  compact?: boolean;
  className?: string;
}

export function SpeakButton({
  id,
  text,
  lang = "auto",
  label = "Lektor AI",
  compact = false,
  className = "",
}: SpeakButtonProps) {
  const { activeId, loadingId, speak } = useAiTts();
  const isPlaying = activeId === id;
  const isLoading = loadingId === id;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        void speak(id, text, lang);
      }}
      title={isPlaying ? "Zatrzymaj lektora AI" : "Odsłuchaj przez Lektora AI TTS"}
      aria-label={isPlaying ? "Zatrzymaj lektora AI" : `Odsłuchaj: ${label}`}
      className={`inline-flex items-center gap-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        compact ? "px-2.5 py-1.5" : "px-3 py-1.5"
      } ${
        isPlaying
          ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
          : isLoading
            ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
            : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-indigo-500/60 hover:text-indigo-600 dark:hover:text-indigo-300"
      } ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Generuję głos...</span>
        </>
      ) : isPlaying ? (
        <>
          <Square className="h-3 w-3 fill-current" />
          <span>Stop</span>
        </>
      ) : (
        <>
          <Volume2 className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
