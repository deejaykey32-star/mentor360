import { useEffect, useState } from "react";
import { Bot, Loader2, Mic, Send, Sparkles, Trash2 } from "lucide-react";
import { CEFR_LEVELS } from "../data/cefrCurriculum";
import { SpeakButton } from "../hooks/useAiTts";
import type { CefrLesson, ChatMessage, LessonVideoItem } from "../types/mentor";

interface LessonAiCoachPanelProps {
  lesson: CefrLesson;
  activeVideo: LessonVideoItem;
}

export function LessonAiCoachPanel({ lesson, activeVideo }: LessonAiCoachPanelProps) {
  const levelMeta = CEFR_LEVELS[lesson.level];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMessages([
      {
        id: `coach-welcome-${lesson.id}`,
        role: "assistant",
        text: `Cześć! Jestem Twoim Trenerem AI dla lekcji #${lesson.lessonNumber} (${lesson.level}): „${lesson.titlePl}” oraz wybranego filmu „${activeVideo.title}” (${activeVideo.domain}). Napisz lub powiedz po angielsku (albo po polsku), co zapamiętałeś z filmu i lekcji, a sprawdzę Twoje zrozumienie treści i słownictwa!`,
        timestamp: new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setError(null);
  }, [lesson.id, activeVideo.title, activeVideo.domain, lesson.lessonNumber, lesson.level, lesson.titlePl]);

  const starters = [
    `Sprawdź moje zrozumienie filmu „${activeVideo.title}” (${activeVideo.domain}) — zadaj mi 1 pytanie na poziomie ${lesson.level}.`,
    `Przeprowadź ze mną krótki dialog (${lesson.level} → ${levelMeta.nextLevel}) ze słówkami: ${lesson.keyWords.map((k) => k.en).join(", ")}.`,
    `Streszczę Ci główną myśl tej lekcji po angielsku — oceń moje zrozumienie treści i popraw ewentualne błędy.`,
  ];

  const coachContextHeader = [
    `ROLA: Jesteś Trenerem AI weryfikującym zrozumienie lekcji i filmu YouTube.`,
    `Poziom CEFR ucznia: ${lesson.level} (cel: ${levelMeta.nextLevel}).`,
    `Lekcja #${lesson.lessonNumber}: "${lesson.titlePl}" (Branża: ${lesson.domain}).`,
    `Hard Skill: ${lesson.hardSkillPl}. Soft Skill: ${lesson.softSkillPl}.`,
    `Słówka z lekcji: ${lesson.keyWords.map((k) => `${k.en} [${k.pl}]`).join("; ")}.`,
    `Aktualny film YouTube: "${activeVideo.title}" (${activeVideo.creator}, branża: ${activeVideo.domain}, cel: ${activeVideo.skillFocusPl}).`,
    `ZASADY: Zadawaj po 1 konkretnym pytaniu sprawdzającym zrozumienie filmu/lekcji, oceniaj merytorycznie odpowiedź ucznia (czy dobrze zrozumiał treść), poprawiaj angielski i pokazuj naturalną wersję na poziomie ${levelMeta.nextLevel}.`,
  ].join(" ");

  async function sendToCoach(textToSend: string) {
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
          cefrLevel: lesson.level,
          activeStageTitle: coachContextHeader,
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Nie udało się połączyć z Trenerem AI.");
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply || "Brak odpowiedzi.",
          timestamp: new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Błąd rozmowy z Trenerem AI.");
    } finally {
      setLoading(false);
    }
  }

  function handleVoiceInput() {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setError("Rozpoznawanie mowy działa w przeglądarkach Chrome / Edge. Możesz wpisać odpowiedź ręcznie.");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setRecording(true);
    setError(null);

    rec.onresult = (event: any) => {
      const spoken = event?.results?.[0]?.[0]?.transcript || "";
      if (spoken) {
        setInput((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
      setRecording(false);
    };
    rec.onerror = () => setRecording(false);
    rec.onend = () => setRecording(false);
    rec.start();
  }

  return (
    <section
      id="lesson-ai-coach"
      className="rounded-2xl border border-indigo-500/40 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Bot className="h-4 w-4" />
            <span>Krok 6 · Rozmowa z Trenerem AI (weryfikacja lekcji i filmu)</span>
          </p>
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            Trener AI: „{activeVideo.domain}” · Poziom {lesson.level} → {levelMeta.nextLevel}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Porozmawiaj głosowo lub tekstowo o tej lekcji i oglądanym filmie — Trener AI sprawdzi, czy dobrze rozumiesz treść oraz poprawi Twój angielski.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMessages((prev) => prev.slice(0, 1))}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs text-slate-500 hover:text-rose-500"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Quick Comprehension Starters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {starters.map((st, idx) => (
          <button
            key={idx}
            type="button"
            disabled={loading}
            onClick={() => void sendToCoach(st)}
            className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-indigo-500/60 p-2.5 text-xs text-slate-700 dark:text-slate-300 transition-colors flex items-start gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
            <span>{st}</span>
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-3 max-h-[380px] overflow-y-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-xl border p-3 text-xs sm:text-sm ${
              m.role === "user"
                ? "ml-auto max-w-[90%] border-indigo-500/40 bg-indigo-50 dark:bg-indigo-950/40 text-slate-900 dark:text-white"
                : "mr-auto max-w-[95%] border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-semibold">
                {m.role === "user" ? "Ty" : "Trener AI"} · {m.timestamp}
              </span>
              {m.role === "assistant" && (
                <SpeakButton
                  id={`lcoach-${m.id}`}
                  text={m.text}
                  lang="auto"
                  label="Odsłuchaj"
                  compact
                />
              )}
            </div>
            <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
            <span>Trener AI analizuje Twoje zrozumienie treści...</span>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      {/* Input + Voice Mic + Send */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendToCoach(input);
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <div className="flex flex-1 gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Odpowiedz Trenerowi AI po angielsku lub zapytaj o treść filmu..."
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleVoiceInput}
            aria-label="Mów po angielsku (mikrofon)"
            className={`inline-flex items-center justify-center rounded-xl border px-3 py-2.5 transition-colors shrink-0 ${
              recording
                ? "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300"
                : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500"
            }`}
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white whitespace-nowrap"
        >
          <Send className="h-4 w-4" />
          <span>Wyślij</span>
        </button>
      </form>
    </section>
  );
}
