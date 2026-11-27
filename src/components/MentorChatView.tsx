import React, { useState } from "react";
import { Loader2, MessageSquare, Send, Trash2 } from "lucide-react";
import { SpeakButton } from "../hooks/useAiTts";
import { CEFR_LEVELS } from "../data/cefrCurriculum";
import { CefrLevel, ChatMessage } from "../types/mentor";

interface MentorChatViewProps {
  activeStageTitle: string;
  cefrLevel: CefrLevel;
}

const QUICK_STARTERS = [
  "Przeprowadź ze mną krótki dialog z zagranicznym klientem na moim poziomie CEFR — zacznij od 1 pytania.",
  "Popraw i ulepsz moją wiadomość do klienta o przesunięciu terminu na wyższy poziom.",
  "Rozpisz mój pomysł na aplikację z 4 perspektyw (Dev, 3D/UX, Klient, CV) + podaj słówka branżowe.",
  "Przeprowadź ze mną próbną rozmowę rekrutacyjną po angielsku — zadaj 1 pytanie.",
];

export function MentorChatView({ activeStageTitle, cefrLevel }: MentorChatViewProps) {
  const levelMeta = CEFR_LEVELS[cefrLevel];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-mentor",
      role: "assistant",
      text: `Cześć! Jestem Twoim Mentorem 360° (Tech & Business English A1→C2, Twój aktywny poziom: ${cefrLevel} → ${levelMeta.nextLevel}). Napisz nad czym pracujesz lub wklej angielskie zdanie do poprawy. Każdą frazę branżową od razu wytłumaczę w nawiasie kwadratowym, a każdą odpowiedź możesz odsłuchać przez Lektora AI.`,
      timestamp: new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/mentor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          activeStageTitle,
          cefrLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Błąd połączenia z Mentorem AI.");
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: data.reply || "Brak odpowiedzi.",
        timestamp: new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nie udało się uzyskać odpowiedzi.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <main className="mx-auto max-w-[1000px] px-4 sm:px-6 py-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Kontekst: {activeStageTitle}
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Mentor AI 1-na-1 (Angielski Branżowy {cefrLevel} → {levelMeta.nextLevel})
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setMessages((prev) => prev.slice(0, 1))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-rose-500/50 hover:text-rose-500"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Wyczyść czat</span>
        </button>
      </div>

      {/* Starter Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {QUICK_STARTERS.map((starter, i) => (
          <button
            key={i}
            type="button"
            onClick={() => void sendMessage(starter)}
            className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:border-indigo-500/60 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
          >
            {starter}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 min-h-[360px] max-h-[520px] overflow-y-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-xl border p-4 ${
              m.role === "user"
                ? "ml-auto max-w-2xl border-indigo-500/40 bg-indigo-50/70 dark:bg-indigo-950/30"
                : "mr-auto max-w-3xl border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />
                <span>{m.role === "user" ? "Ty" : "Mentor 360°"}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{m.timestamp}</span>
              </span>

              {m.role === "assistant" && (
                <SpeakButton
                  id={`chat-tts-${m.id}`}
                  text={m.text}
                  lang="auto"
                  label="Lektor AI"
                  compact
                />
              )}
            </div>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-900 dark:text-slate-100">
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
            <span>Mentor 360° przygotowuje mikro-lekcję...</span>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Zadaj pytanie techniczne, biznesowe, o grę 3D albo wklej angielskie zdanie do korekty..."
          className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap"
        >
          <Send className="h-4 w-4" />
          <span>Wyślij</span>
        </button>
      </form>
    </main>
  );
}
