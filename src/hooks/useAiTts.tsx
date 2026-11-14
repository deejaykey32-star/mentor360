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

export function AiTtsProvider({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [voice, setVoice] = useState<TtsVoice>("Kore");
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());
  const requestSeqRef = useRef<number>(0);

  const stop = useCallback(() => {
    requestSeqRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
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
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === "en" ? "en-US" : "pl-PL";
      utterance.rate = playbackRate;
      utterance.onend = () => setActiveId(null);
      utterance.onerror = () => setActiveId(null);
      setActiveId(id);
      window.speechSynthesis.speak(utterance);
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

      const cacheKey = `${voice}::${lang}::${clean.slice(0, 2200)}`;
      try {
        let base64 = cacheRef.current.get(cacheKey);
        if (!base64) {
          const res = await fetch("/api/mentor/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: clean, lang, voice }),
          });
          if (!res.ok) {
            throw new Error("TTS API error");
          }
          const data = (await res.json()) as { audioBase64?: string };
          if (!data.audioBase64) {
            throw new Error("Brak audio");
          }
          base64 = data.audioBase64;
          cacheRef.current.set(cacheKey, base64);
        }

        if (requestSeqRef.current !== seq) return;

        const audio = new Audio(`data:audio/wav;base64,${base64}`);
        audio.playbackRate = playbackRate;
        audioRef.current = audio;

        audio.onended = () => {
          if (audioRef.current === audio) {
            setActiveId(null);
            audioRef.current = null;
          }
        };
        audio.onerror = () => {
          if (audioRef.current === audio) {
            setActiveId(null);
            audioRef.current = null;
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
