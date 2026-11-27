import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  ListChecks,
  MessageSquare,
  Plus,
  Scale,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  CEFR_GRAMMAR_LESSONS,
  CEFR_LEVELS,
  CEFR_ORDER,
  CEFR_VOCAB_BANK,
  INDUSTRY_DOMAINS,
} from "../data/cefrCurriculum";
import { CEFR_LESSONS_PATH } from "../data/cefrLessons";
import { SpeakButton } from "../hooks/useAiTts";
import type { CefrLesson, CefrLevel, IndustryDomain, VocabItem } from "../types/mentor";

interface CefrCourseViewProps {
  initialTab?: "lessons" | "vocab" | "grammar";
  cefrLevel: CefrLevel;
  onChangeCefrLevel: (level: CefrLevel) => void;
  savedWordSet: Set<string>;
  onSaveVocab: (item: VocabItem, stageTitle: string) => void;
  completedGrammarIds: string[];
  onMarkGrammarCompleted: (lessonId: string) => void;
  completedLessonIds: string[];
  onToggleLessonCompleted: (lessonId: string, durationMin: number) => void;
}

export function CefrCourseView({
  initialTab = "lessons",
  cefrLevel,
  onChangeCefrLevel,
  savedWordSet,
  onSaveVocab,
  completedGrammarIds,
  onMarkGrammarCompleted,
  completedLessonIds,
  onToggleLessonCompleted,
}: CefrCourseViewProps) {
  const [tab, setTab] = useState<"lessons" | "vocab" | "grammar">(initialTab);
  const [showAllLevels, setShowAllLevels] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [lessonCheckAnswer, setLessonCheckAnswer] = useState<number | null>(null);
  const [showSample, setShowSample] = useState(false);

  const [domainFilter, setDomainFilter] = useState<IndustryDomain | "all">("all");
  const [grammarAnswers, setGrammarAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const meta = CEFR_LEVELS[cefrLevel];

  const activeLesson: CefrLesson | null = useMemo(
    () => CEFR_LESSONS_PATH.find((l) => l.id === activeLessonId) || null,
    [activeLessonId]
  );

  const nextRecommendedLesson = useMemo(
    () => CEFR_LESSONS_PATH.find((l) => !completedLessonIds.includes(l.id)) || CEFR_LESSONS_PATH[0],
    [completedLessonIds]
  );

  const visibleLessons = useMemo(() => {
    if (showAllLevels) return CEFR_LESSONS_PATH;
    return CEFR_LESSONS_PATH.filter((l) => l.level === cefrLevel);
  }, [showAllLevels, cefrLevel]);

  const levelVocab = useMemo(() => {
    return CEFR_VOCAB_BANK.filter(
      (v) => v.level === cefrLevel && (domainFilter === "all" || v.domain === domainFilter)
    );
  }, [cefrLevel, domainFilter]);

  const levelGrammar = useMemo(
    () => CEFR_GRAMMAR_LESSONS.filter((g) => g.level === cefrLevel),
    [cefrLevel]
  );

  const totalCompletedPct = Math.round(
    (completedLessonIds.length / Math.max(1, CEFR_LESSONS_PATH.length)) * 100
  );

  function openLesson(lesson: CefrLesson) {
    setActiveLessonId(lesson.id);
    setLessonCheckAnswer(null);
    setShowSample(false);
    if (lesson.level !== cefrLevel) {
      onChangeCefrLevel(lesson.level);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==================== SINGLE LESSON INTERACTIVE VIEW ====================
  if (tab === "lessons" && activeLesson) {
    const isDone = completedLessonIds.includes(activeLesson.id);
    const nextLesson = CEFR_LESSONS_PATH.find(
      (l) => l.lessonNumber === activeLesson.lessonNumber + 1
    );
    const checkCorrect =
      lessonCheckAnswer !== null && lessonCheckAnswer === activeLesson.checkQuestion.correctIndex;

    return (
      <main className="mx-auto w-full max-w-[980px] px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveLessonId(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Wróć do schematu A1→C2</span>
          </button>

          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            Lekcja {activeLesson.lessonNumber} / {CEFR_LESSONS_PATH.length} · {activeLesson.level}
          </span>
        </div>

        {/* Lesson Header */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
              {activeLesson.level} · Lekcja {String(activeLesson.lessonNumber).padStart(2, "0")}
            </span>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              {activeLesson.domain}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {activeLesson.durationMin} min
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {activeLesson.titlePl}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{activeLesson.goalPl}</p>
        </section>

        {/* Krok 1: Kluczowe słówka branżowe */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Krok 1 · Kluczowe słownictwo branżowe ({activeLesson.keyWords.length})
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {activeLesson.keyWords.map((kw, idx) => {
              const isSaved = savedWordSet.has(kw.en.toLowerCase());
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {kw.en}
                      </span>
                      <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                        {kw.phonetic}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        [{kw.pl}]
                      </span>
                    </div>
                    <p className="font-mono text-xs text-slate-700 dark:text-slate-300">
                      „{kw.exampleEn}”
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <SpeakButton
                      id={`lkw-${activeLesson.id}-${idx}`}
                      text={`${kw.en}. ${kw.exampleEn}`}
                      lang="en"
                      label="EN"
                      compact
                    />
                    <button
                      type="button"
                      disabled={isSaved}
                      onClick={() =>
                        onSaveVocab(
                          {
                            id: `l-${activeLesson.id}-${idx}`,
                            en: kw.en,
                            phonetic: kw.phonetic,
                            pl: kw.pl,
                            contextPl: activeLesson.titlePl,
                            exampleEn: kw.exampleEn,
                            itGamedevUsage: activeLesson.domain,
                            level: activeLesson.level,
                            domain: activeLesson.domain,
                          },
                          `Lekcja ${activeLesson.lessonNumber} (${activeLesson.level})`
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                        isSaved
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          : "bg-indigo-600 hover:bg-indigo-500 text-white"
                      }`}
                    >
                      {isSaved ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      <span>{isSaved ? "W SRS" : "Zapisz"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Krok 2: Mikro-dialog z pracy */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-indigo-500" />
              <span>Krok 2 · Mikro-dialog z projektu</span>
            </h2>
            <SpeakButton
              id={`ldlg-all-${activeLesson.id}`}
              text={activeLesson.dialogue.map((d) => d.en).join(" ")}
              lang="en"
              label="Odsłuchaj dialog"
              compact
            />
          </div>

          <div className="space-y-2.5">
            {activeLesson.dialogue.map((line, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {line.speaker}
                  </span>
                  <SpeakButton
                    id={`ldlg-${activeLesson.id}-${i}`}
                    text={line.en}
                    lang="en"
                    label="EN"
                    compact
                  />
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{line.en}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{line.pl}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Krok 3: Szybki test */}
        <section className="rounded-2xl border border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/20 p-5 space-y-3">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Krok 3 · Szybki test sprawdzający
          </h2>
          <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
            {activeLesson.checkQuestion.promptEn}
          </p>
          <div className="flex flex-wrap gap-2">
            {activeLesson.checkQuestion.options.map((opt, idx) => {
              const selected = lessonCheckAnswer === idx;
              const isCorrectOpt =
                lessonCheckAnswer !== null && idx === activeLesson.checkQuestion.correctIndex;
              const isWrongSelected =
                lessonCheckAnswer !== null &&
                selected &&
                idx !== activeLesson.checkQuestion.correctIndex;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setLessonCheckAnswer(idx)}
                  className={`rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    isCorrectOpt
                      ? "border-emerald-500 bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
                      : isWrongSelected
                        ? "border-rose-500 bg-rose-500/20 text-rose-800 dark:text-rose-200"
                        : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-500"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {lessonCheckAnswer !== null && (
            <p
              className={`text-xs flex items-center gap-1.5 ${
                checkCorrect
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-rose-700 dark:text-rose-300"
              }`}
            >
              {checkCorrect ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{activeLesson.checkQuestion.explanationPl}</span>
            </p>
          )}
        </section>

        {/* Krok 4: Zadanie praktyczne + Zaliczenie */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Krok 4 · Zadanie praktyczne (powiedz na głos lub zapisz)</span>
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {activeLesson.practiceTaskPl}
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowSample((p) => !p)}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {showSample ? "Ukryj przykładową odpowiedź" : "Pokaż wzorcową odpowiedź EN"}
            </button>
            {showSample && (
              <div className="mt-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs sm:text-sm text-slate-900 dark:text-white">
                  „{activeLesson.sampleAnswerEn}”
                </p>
                <SpeakButton
                  id={`lsample-${activeLesson.id}`}
                  text={activeLesson.sampleAnswerEn}
                  lang="en"
                  label="Odsłuchaj"
                  compact
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onToggleLessonCompleted(activeLesson.id, activeLesson.durationMin)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                isDone
                  ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isDone ? "Lekcja ukończona ✓" : "Zalicz lekcję (+25 XP)"}</span>
            </button>

            {nextLesson && (
              <button
                type="button"
                onClick={() => openLesson(nextLesson)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white"
              >
                <span>
                  Następna: Lekcja {nextLesson.lessonNumber} ({nextLesson.level})
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>
      </main>
    );
  }

  // ==================== MAIN COURSE HUB ====================
  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header & Level Selector */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Schemat nauki CEFR A1 → C2 · 24 lekcje krok po kroku
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
              Kurs Branżowy A1 → C2 ({completedLessonIds.length}/{CEFR_LESSONS_PATH.length} lekcji)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              {meta.goalPl}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openLesson(nextRecommendedLesson)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white whitespace-nowrap"
          >
            <GraduationCap className="h-4 w-4" />
            <span>
              Kontynuuj: Lekcja {nextRecommendedLesson.lessonNumber} ({nextRecommendedLesson.level})
            </span>
          </button>
        </div>

        {/* Overall Progress Bar + Per-Level Counters */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-400">
              Postęp całego schematu A1 → C2
            </span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {totalCompletedPct}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-[width] duration-300"
              style={{ width: `${totalCompletedPct}%` }}
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
            {CEFR_ORDER.map((lvl) => {
              const lvlLessons = CEFR_LESSONS_PATH.filter((l) => l.level === lvl);
              const doneInLvl = lvlLessons.filter((l) => completedLessonIds.includes(l.id)).length;
              const isSelected = lvl === cefrLevel;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    onChangeCefrLevel(lvl);
                    setShowAllLevels(false);
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-center transition-colors ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-indigo-500/40"
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{lvl}</p>
                  <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {doneInLvl}/{lvlLessons.length}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sub-tabs: Lessons Path vs Vocabulary vs Grammar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar max-w-full">
            <button
              type="button"
              onClick={() => setTab("lessons")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === "lessons"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" />
              <span>Schemat lekcji (1–24)</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("vocab")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === "vocab"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Słownictwo ({cefrLevel})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("grammar")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === "grammar"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Gramatyka ({cefrLevel})</span>
            </button>
          </div>

          {tab === "lessons" && (
            <button
              type="button"
              onClick={() => setShowAllLevels((p) => !p)}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {showAllLevels
                ? `Pokaż tylko poziom ${cefrLevel} (4 lekcje)`
                : "Pokaż cały schemat A1 → C2 (24 lekcje)"}
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: LESSON-BY-LESSON PATH */}
      {tab === "lessons" && (
        <section className="space-y-6">
          {(showAllLevels ? CEFR_ORDER : [cefrLevel]).map((lvl) => {
            const groupLessons = visibleLessons.filter((l) => l.level === lvl);
            const lvlMeta = CEFR_LEVELS[lvl];
            return (
              <div key={lvl} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
                      Poziom {lvl}
                    </span>
                    <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {lvlMeta.titlePl}
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {lvlMeta.weeksRange}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {groupLessons.map((lesson) => {
                    const isDone = completedLessonIds.includes(lesson.id);
                    const isNext = lesson.id === nextRecommendedLesson.id;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => openLesson(lesson)}
                        className={`text-left rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                          isNext
                            ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30 ring-1 ring-indigo-500/40"
                            : isDone
                              ? "border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/15"
                              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500/50"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              Lekcja {String(lesson.lessonNumber).padStart(2, "0")} · {lesson.domain}
                            </span>
                            {isDone ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Ukończona
                              </span>
                            ) : isNext ? (
                              <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                NASTĘPNA
                              </span>
                            ) : (
                              <span className="text-slate-400 font-mono">{lesson.durationMin} min</span>
                            )}
                          </div>

                          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                            {lesson.titlePl}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                            {lesson.goalPl}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs">
                          <span className="text-slate-500 dark:text-slate-400 truncate">
                            Słówka: {lesson.keyWords.map((k) => k.en).join(", ")}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                            <span>Otwórz</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* TAB 2: VOCABULARY */}
      {tab === "vocab" && (
        <section className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setDomainFilter("all")}
              className={`rounded-full px-3 py-1.5 text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
                domainFilter === "all"
                  ? "border-indigo-500 bg-indigo-600 text-white"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
              }`}
            >
              Wszystkie branże
            </button>
            {INDUSTRY_DOMAINS.map((dom) => (
              <button
                key={dom}
                type="button"
                onClick={() => setDomainFilter(dom)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
                  domainFilter === dom
                    ? "border-indigo-500 bg-indigo-600 text-white"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500/50"
                }`}
              >
                {dom}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {levelVocab.map((item) => {
              const isSaved = savedWordSet.has(item.en.toLowerCase());
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                            {item.level}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {item.domain}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                            {item.en}
                          </h2>
                          <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                            {item.phonetic}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                          [{item.pl}]
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <SpeakButton
                          id={`course-v-${item.id}`}
                          text={`${item.en}. ${item.exampleEn}`}
                          lang="en"
                          label="EN"
                          compact
                        />
                        <button
                          type="button"
                          onClick={() => onSaveVocab(item, `${item.level} · ${item.domain}`)}
                          disabled={isSaved}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            isSaved
                              ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                              : "bg-indigo-600 hover:bg-indigo-500 text-white"
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>W SRS</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>Dodaj</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                      {item.contextPl}
                    </p>
                  </div>

                  <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5 space-y-1 text-xs">
                    <p className="font-mono text-slate-800 dark:text-slate-200">„{item.exampleEn}”</p>
                    <p className="text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                        W branży:
                      </span>{" "}
                      {item.itGamedevUsage}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: GRAMMAR */}
      {tab === "grammar" && (
        <section className="space-y-4">
          {levelGrammar.map((lesson) => {
            const chosen = grammarAnswers[lesson.id];
            const isChecked = chosen !== undefined;
            const isCorrect = chosen === lesson.quickCheck.correctIndex;
            const isDone = completedGrammarIds.includes(lesson.id);

            return (
              <article
                key={lesson.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">
                        {lesson.level}
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Opanowane
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                      {lesson.titlePl}
                    </h2>
                    <p className="font-mono text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                      Wzór: {lesson.patternEn}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lesson.explanationPl}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {lesson.industryExamples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 flex items-start justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{ex.en}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{ex.pl}</p>
                      </div>
                      <SpeakButton
                        id={`gr-ex-${lesson.id}-${i}`}
                        text={ex.en}
                        lang="en"
                        label="EN"
                        compact
                      />
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 space-y-3">
                  <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    Szybki test (kliknij poprawną odpowiedź):
                  </p>
                  <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                    {lesson.quickCheck.promptEn}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {lesson.quickCheck.options.map((opt, idx) => {
                      const selected = chosen === idx;
                      const correctOpt = isChecked && idx === lesson.quickCheck.correctIndex;
                      const wrongSelected =
                        isChecked && selected && idx !== lesson.quickCheck.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setGrammarAnswers((prev) => ({ ...prev, [lesson.id]: idx }));
                            if (idx === lesson.quickCheck.correctIndex) {
                              onMarkGrammarCompleted(lesson.id);
                            }
                          }}
                          className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                            correctOpt
                              ? "border-emerald-500 bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
                              : wrongSelected
                                ? "border-rose-500 bg-rose-500/20 text-rose-800 dark:text-rose-200"
                                : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-500"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isChecked && (
                    <p
                      className={`text-xs flex items-center gap-1.5 ${
                        isCorrect
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{lesson.quickCheck.explanationPl}</span>
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
