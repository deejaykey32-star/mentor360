import { useMemo, useState } from "react";
import { Brain, CheckCircle2, Eye, RefreshCw, XCircle } from "lucide-react";
import { CEFR_ORDER, CEFR_VOCAB_BANK } from "../data/cefrCurriculum";
import { SpeakButton } from "../hooks/useAiTts";
import { getTodayIso } from "../hooks/useLearningProgress";
import { WordVisual } from "./VisualMnemonic";
import { CefrLevel, SavedVocabEntry, SrsCardProgress } from "../types/mentor";

interface SrsReviewViewProps {
  cefrLevel: CefrLevel;
  savedVocab: SavedVocabEntry[];
  srsMap: Record<string, SrsCardProgress>;
  onGradeCard: (wordId: string, remembered: boolean) => void;
}

interface ReviewCard {
  id: string;
  en: string;
  pl: string;
  phonetic?: string;
  exampleEn: string;
  contextPl: string;
  tag: string;
}

export function SrsReviewView({
  cefrLevel,
  savedVocab,
  srsMap,
  onGradeCard,
}: SrsReviewViewProps) {
  const [scope, setScope] = useState<"level" | "saved" | "all">("level");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [typedGuess, setTypedGuess] = useState("");
  const [sessionDone, setSessionDone] = useState(0);

  const today = getTodayIso();

  const deck = useMemo<ReviewCard[]>(() => {
    const savedCards: ReviewCard[] = savedVocab.map((w) => ({
      id: `saved-${w.en.toLowerCase()}`,
      en: w.en,
      pl: w.pl,
      phonetic: w.phonetic,
      exampleEn: w.exampleEn,
      contextPl: w.contextPl,
      tag: w.stageTitle,
    }));

    const bankCards: ReviewCard[] = CEFR_VOCAB_BANK.filter((v) =>
      scope === "level" ? v.level === cefrLevel : true
    ).map((v) => ({
      id: v.id,
      en: v.en,
      pl: v.pl,
      phonetic: v.phonetic,
      exampleEn: v.exampleEn,
      contextPl: v.contextPl,
      tag: `${v.level} · ${v.domain}`,
    }));

    const combined =
      scope === "saved"
        ? savedCards
        : scope === "level"
          ? [...bankCards, ...savedCards.filter((s) => !bankCards.some((b) => b.en.toLowerCase() === s.en.toLowerCase()))]
          : [...savedCards, ...bankCards.filter((b) => !savedCards.some((s) => s.en.toLowerCase() === b.en.toLowerCase()))];

    // Prioritize cards due today or unseen
    return combined.sort((a, b) => {
      const sa = srsMap[a.id];
      const sb = srsMap[b.id];
      const aDue = !sa || sa.nextReviewDate <= today ? 0 : 1;
      const bDue = !sb || sb.nextReviewDate <= today ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      return (sa?.box || 0) - (sb?.box || 0);
    });
  }, [cefrLevel, savedVocab, scope, srsMap, today]);

  const currentCard = deck[index % Math.max(1, deck.length)];
  const currentSrs = currentCard ? srsMap[currentCard.id] : undefined;

  function handleGrade(remembered: boolean) {
    if (!currentCard) return;
    onGradeCard(currentCard.id, remembered);
    setSessionDone((c) => c + 1);
    setRevealed(false);
    setTypedGuess("");
    setIndex((i) => i + 1);
  }

  const guessMatches =
    revealed &&
    typedGuess.trim().length > 0 &&
    typedGuess.trim().toLowerCase() === currentCard?.en.toLowerCase();

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">
            Aktywne przypominanie (Spaced Repetition · Pudełka Leitnera 1–5)
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
            <Brain className="h-6 w-6 text-violet-500" />
            <span>Powtórki SRS — Słownictwo Branżowe</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Najpierw spróbuj przypomnieć sobie angielski zwrot z głowy lub wpisz go, dopiero potem odsłoń odpowiedź.
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
          {[
            { id: "level" as const, label: `Poziom ${cefrLevel}` },
            { id: "saved" as const, label: `Moje zapisane (${savedVocab.length})` },
            { id: "all" as const, label: `Całe A1–C2` },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setScope(opt.id);
                setIndex(0);
                setRevealed(false);
                setTypedGuess("");
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                scope === opt.id
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Session Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Talia: <strong className="text-slate-900 dark:text-white">{deck.length} kart</strong> · W tej sesji powtórzono:{" "}
          <strong className="text-emerald-600 dark:text-emerald-400">{sessionDone}</strong>
        </span>
        <span>
          Poziomy CEFR w bazie: {CEFR_ORDER.join(" · ")}
        </span>
      </div>

      {!currentCard ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
          <p className="font-display text-base font-bold text-slate-900 dark:text-white">
            Brak zapisanych słówek w tej talii
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Przełącz na „Poziom {cefrLevel}” lub zapisz słówka w Kursie A1→C2 albo w Akademii.
          </p>
        </div>
      ) : (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="rounded-full bg-indigo-500/15 px-3 py-0.5 font-semibold text-indigo-700 dark:text-indigo-300">
              {currentCard.tag}
            </span>
            <span className="font-mono text-slate-500 dark:text-slate-400">
              Pudełko SRS: {currentSrs?.box || 1}/5
            </span>
          </div>

          {/* Prompt (Visual memory cue + Polish meaning + context) */}
          <div className="text-center space-y-2.5 py-2 flex flex-col items-center">
            <WordVisual word={currentCard.en} domain={currentCard.tag.split("·")[1]?.trim()} size="lg" />
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">
              Jak powiesz to po angielsku?
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {currentCard.pl}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              {currentCard.contextPl}
            </p>
          </div>

          {/* Optional typing input */}
          {!revealed ? (
            <div className="max-w-md mx-auto space-y-3">
              <input
                type="text"
                value={typedGuess}
                onChange={(e) => setTypedGuess(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && setRevealed(true)}
                placeholder="Wpisz po angielsku (opcjonalnie) i naciśnij Enter..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                <Eye className="h-4 w-4" />
                <span>Pokaż odpowiedź</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-50/60 dark:bg-indigo-950/30 p-5 text-center space-y-2">
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <span className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {currentCard.en}
                  </span>
                  {currentCard.phonetic && (
                    <span className="font-mono text-sm text-indigo-600 dark:text-indigo-400">
                      {currentCard.phonetic}
                    </span>
                  )}
                  <SpeakButton
                    id={`srs-${currentCard.id}`}
                    text={`${currentCard.en}. ${currentCard.exampleEn}`}
                    lang="en"
                    label="Odsłuchaj"
                    compact
                  />
                </div>
                <p className="font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  „{currentCard.exampleEn}”
                </p>
                {typedGuess.trim() && (
                  <p
                    className={`text-xs font-semibold ${
                      guessMatches
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {guessMatches
                      ? "Idealnie! Dokładna odpowiedź."
                      : `Twoja próba: „${typedGuess}”`}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleGrade(false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/10 hover:bg-rose-500/20 px-5 py-2.5 text-sm font-semibold text-rose-700 dark:text-rose-300 transition-colors"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Nie pamiętałem (powtórz szybko)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGrade(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Pamiętam! (+5 XP)</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => {
                setRevealed(false);
                setTypedGuess("");
                setIndex((i) => i + 1);
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-indigo-500"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Pomiń kartę</span>
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
