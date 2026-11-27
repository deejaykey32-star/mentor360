import React, { useState } from "react";
import { CheckCircle2, Loader2, PenLine, Send } from "lucide-react";
import { CEFR_LEVELS, CEFR_ORDER, FIVE_SENTENCES_PROMPTS } from "../data/cefrCurriculum";
import { SpeakButton } from "../hooks/useAiTts";
import { CefrLevel, EnglishReviewResult } from "../types/mentor";

interface FiveSentencesViewProps {
  cefrLevel: CefrLevel;
  onChangeCefrLevel: (level: CefrLevel) => void;
  onLogSentences: (count: number) => void;
}

export function FiveSentencesView({
  cefrLevel,
  onChangeCefrLevel,
  onLogSentences,
}: FiveSentencesViewProps) {
  const [sentences, setSentences] = useState<string[]>(["", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EnglishReviewResult | null>(null);

  const meta = CEFR_LEVELS[cefrLevel];
  const promptPack = FIVE_SENTENCES_PROMPTS[cefrLevel];
  const filledCount = sentences.filter((s) => s.trim().length > 3).length;

  async function handleReview(e: React.FormEvent) {
    e.preventDefault();
    const combined = sentences
      .map((s, i) => (s.trim() ? `${i + 1}. ${s.trim()}` : ""))
      .filter(Boolean)
      .join("\n");

    if (!combined) {
      setError("Napisz przynajmniej jedno zdanie po angielsku.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/mentor/review-english", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cefrLevel,
          stageTitle: `5 zdań dziennie (${cefrLevel} → ${meta.nextLevel})`,
          taskPrompt: `${promptPack.titlePl}. Słowa kluczowe: ${promptPack.targetKeywords.join(", ")}.`,
          userDraft: combined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Nie udało się sprawdzić zdań.");
      }
      setResult(data as EnglishReviewResult);
      onLogSentences(filledCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Błąd sprawdzania z Gemini AI.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1000px] px-4 sm:px-6 py-6 space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Pisanie codzienne · Awans {cefrLevel} → {meta.nextLevel}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
              <PenLine className="h-6 w-6 text-indigo-500" />
              <span>5 zdań dziennie — {promptPack.titlePl}</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Napisz 5 praktycznych zdań z Twojej pracy lub projektu. Gemini AI poprawi błędy i pokaże naturalną wersję na poziomie {meta.nextLevel}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            {CEFR_ORDER.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  onChangeCefrLevel(lvl);
                  setResult(null);
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                  lvl === cefrLevel
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-400">
            Słowa branżowe do użycia ({cefrLevel}):
          </span>
          {promptPack.targetKeywords.map((kw) => (
            <span
              key={kw}
              className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-indigo-700 dark:text-indigo-300"
            >
              {kw}
            </span>
          ))}
        </div>
      </div>

      <form onSubmit={handleReview} className="space-y-3">
        {sentences.map((val, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
          >
            <label
              htmlFor={`five-s-${idx}`}
              className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              <span>
                <strong className="font-mono text-indigo-600 dark:text-indigo-400 mr-1.5">
                  0{idx + 1}.
                </strong>
                {promptPack.starterIdeasPl[idx]}
              </span>
              {val.trim().length > 3 && (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              )}
            </label>
            <input
              id={`five-s-${idx}`}
              type="text"
              value={val}
              onChange={(e) => {
                const next = [...sentences];
                next[idx] = e.target.value;
                setSentences(next);
              }}
              placeholder="Write your English sentence here..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
        ))}

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Wpisano: <strong className="font-mono text-slate-900 dark:text-white">{filledCount}/5</strong> zdań
          </span>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Sprawdzam z Gemini AI...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Popraw i ulepsz do {meta.nextLevel}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {result && (
        <section className="rounded-2xl border border-emerald-500/40 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
              Ocena: {result.scoreLabel}
            </span>
            <SpeakButton
              id="five-s-upgrade-tts"
              text={result.b2Upgrade}
              lang="en"
              label={`Odsłuchaj wersję ${meta.nextLevel}`}
              compact
            />
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Poprawiona wersja (gramatyka i styl):
            </p>
            <p className="text-sm text-slate-900 dark:text-white mt-1 whitespace-pre-wrap">
              {result.correctedText}
            </p>
          </div>

          <div className="rounded-xl border border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-950/30 p-4">
            <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              Wersja branżowa na poziom {meta.nextLevel}:
            </p>
            <p className="text-sm font-medium text-slate-900 dark:text-white mt-1 whitespace-pre-wrap">
              {result.b2Upgrade}
            </p>
          </div>

          {result.errorBreakdown?.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Konkretne poprawki:
              </p>
              {result.errorBreakdown.map((eb, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1"
                >
                  <p>
                    <span className="line-through text-rose-600 dark:text-rose-400">{eb.original}</span>
                    {" → "}
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {eb.correction}
                    </span>
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">{eb.explanationPl}</p>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-slate-600 dark:text-slate-300 italic">
            {result.encouragementPl}
          </p>
        </section>
      )}
    </main>
  );
}
