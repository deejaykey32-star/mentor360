import React, { useMemo, useState } from "react";
import { BookOpen, Check, CheckCircle2, GraduationCap, Plus, Scale, XCircle } from "lucide-react";
import {
  CEFR_GRAMMAR_LESSONS,
  CEFR_LEVELS,
  CEFR_ORDER,
  CEFR_VOCAB_BANK,
  INDUSTRY_DOMAINS,
} from "../data/cefrCurriculum";
import { SpeakButton } from "../hooks/useAiTts";
import { CefrLevel, IndustryDomain, VocabItem } from "../types/mentor";

interface CefrCourseViewProps {
  initialTab?: "vocab" | "grammar";
  cefrLevel: CefrLevel;
  onChangeCefrLevel: (level: CefrLevel) => void;
  savedWordSet: Set<string>;
  onSaveVocab: (item: VocabItem, stageTitle: string) => void;
  completedGrammarIds: string[];
  onMarkGrammarCompleted: (lessonId: string) => void;
}

export function CefrCourseView({
  initialTab = "vocab",
  cefrLevel,
  onChangeCefrLevel,
  savedWordSet,
  onSaveVocab,
  completedGrammarIds,
  onMarkGrammarCompleted,
}: CefrCourseViewProps) {
  const [tab, setTab] = useState<"vocab" | "grammar">(initialTab);
  const [domainFilter, setDomainFilter] = useState<IndustryDomain | "all">("all");
  const [grammarAnswers, setGrammarAnswers] = useState<Record<string, number>>({});

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const meta = CEFR_LEVELS[cefrLevel];

  const levelVocab = useMemo(() => {
    return CEFR_VOCAB_BANK.filter(
      (v) => v.level === cefrLevel && (domainFilter === "all" || v.domain === domainFilter)
    );
  }, [cefrLevel, domainFilter]);

  const levelGrammar = useMemo(
    () => CEFR_GRAMMAR_LESSONS.filter((g) => g.level === cefrLevel),
    [cefrLevel]
  );

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-6 space-y-6">
      {/* Header & Level Selector */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Kurs Branżowy CEFR A1 → C2 · {meta.weeksRange}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
              Poziom {cefrLevel}: {meta.titlePl}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              {meta.goalPl}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            {CEFR_ORDER.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onChangeCefrLevel(lvl)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                  lvl === cefrLevel
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-tabs: Vocabulary vs Grammar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setTab("vocab")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                tab === "vocab"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Słownictwo branżowe ({cefrLevel})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("grammar")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                tab === "grammar"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Gramatyka IT/Biznes ({levelGrammar.length})</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <GraduationCap className="h-4 w-4 text-emerald-500" />
            <span>
              Cel awansu: <strong>{cefrLevel} → {meta.nextLevel}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* VOCABULARY TAB */}
      {tab === "vocab" && (
        <section className="space-y-4">
          {/* Domain Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDomainFilter("all")}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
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
                className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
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

      {/* GRAMMAR TAB */}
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

                {/* Quick Check */}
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
                      const wrongSelected = isChecked && selected && idx !== lesson.quickCheck.correctIndex;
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
