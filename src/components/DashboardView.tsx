import {
  ArrowRight,
  Brain,
  CheckCircle2,
  CircleDot,
  Flame,
  GraduationCap,
  Headphones,
  Layers,
  Mic,
  PenLine,
  Play,
  Sparkles,
  Trophy,
} from "lucide-react";
import { CEFR_LEVELS, CEFR_ORDER, CIRCLE_STEPS } from "../data/cefrCurriculum";
import { CEFR_LESSONS_PATH } from "../data/cefrLessons";
import type { AppSectionId, CefrLevel, CircleStepDef } from "../types/mentor";

interface DashboardViewProps {
  mode: "dashboard" | "circle";
  cefrLevel: CefrLevel;
  onChangeCefrLevel: (level: CefrLevel) => void;
  onSelectSection: (section: AppSectionId) => void;
  streakDays: number;
  totalXp: number;
  todayMinutes: number;
  completedCircleSteps: Array<CircleStepDef["id"]>;
  activeCircleStepId: CircleStepDef["id"] | null;
  onStartCircleStep: (step: CircleStepDef) => void;
  masteredWordsCount: number;
  completedStagesCount: number;
  completedLessonIds: string[];
}

export function DashboardView({
  mode,
  cefrLevel,
  onChangeCefrLevel,
  onSelectSection,
  streakDays,
  totalXp,
  todayMinutes,
  completedCircleSteps,
  activeCircleStepId,
  onStartCircleStep,
  masteredWordsCount,
  completedStagesCount,
  completedLessonIds,
}: DashboardViewProps) {
  const currentMeta = CEFR_LEVELS[cefrLevel];
  const circlePct = Math.round((completedCircleSteps.length / CIRCLE_STEPS.length) * 100);
  const nextLesson =
    CEFR_LESSONS_PATH.find((l) => !completedLessonIds.includes(l.id)) || CEFR_LESSONS_PATH[0];

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-6 space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
                Poziom {cefrLevel} → {currentMeta.nextLevel}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {currentMeta.weeksRange} · Ścieżka A1 → C2 z naciskiem na słownictwo branżowe
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {mode === "circle"
                ? "Krąg 30 minut dziennie — Angielski Branżowy"
                : `Pulpit Nauki: ${currentMeta.titlePl}`}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {mode === "circle"
                ? "6 krótkich bloków dziennie (powtórka SRS, 3 odsłuchy, słownictwo branżowe, shadowing, rozmowa AI, 5 zdań). Regularność 30 min/dzień prowadzi od A1 do C2."
                : currentMeta.goalPl}
            </p>
            {mode === "dashboard" && (
              <p className="text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-500/20 rounded-lg px-3 py-2">
                <strong>Nacisk branżowy ({cefrLevel}):</strong> {currentMeta.industryFocusPl}
              </p>
            )}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-3.5 py-2.5 text-center">
              <Flame className="h-4 w-4 text-amber-500 mx-auto mb-1" />
              <p className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                {streakDays}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Seria dni</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-3.5 py-2.5 text-center">
              <Trophy className="h-4 w-4 text-indigo-500 mx-auto mb-1" />
              <p className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                {totalXp}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">XP łącznie</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-3.5 py-2.5 text-center">
              <CircleDot className="h-4 w-4 text-emerald-500 mx-auto mb-1" />
              <p className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                {todayMinutes}′
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Dziś / 30′</p>
            </div>
          </div>
        </div>
      </section>

      {/* Next Lesson Banner (A1 -> C2 Lesson-by-Lesson Scheme) */}
      {mode === "dashboard" && (
        <section className="rounded-2xl border border-indigo-500/40 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
              Schemat nauki A1 → C2 ({completedLessonIds.length}/{CEFR_LESSONS_PATH.length} lekcji ukończonych)
            </p>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Następna lekcja: #{nextLesson.lessonNumber} ({nextLesson.level}) — {nextLesson.titlePl}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {nextLesson.domain} · {nextLesson.durationMin} min · {nextLesson.goalPl}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectSection("cefr-course")}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0"
          >
            <GraduationCap className="h-4 w-4" />
            <span>Otwórz lekcję #{nextLesson.lessonNumber}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* 30-Minute Daily Circle Section (Prominent on both Dashboard and Circle view) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CircleDot className="h-5 w-5 text-emerald-500" />
              <span>Dzisiejszy Krąg 30 minut ({completedCircleSteps.length}/6 kroków)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kliknij „Start”, aby uruchomić minutnik kroku i przejść od razu do ćwiczenia na poziomie {cefrLevel}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-32 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-[width] duration-300"
                style={{ width: `${circlePct}%` }}
              />
            </div>
            <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {circlePct}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {CIRCLE_STEPS.map((step, index) => {
            const isDone = completedCircleSteps.includes(step.id);
            const isRunning = activeCircleStepId === step.id;
            return (
              <div
                key={step.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  isRunning
                    ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30"
                    : isDone
                      ? "border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/20"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                      <span>0{index + 1}</span>
                      <span>·</span>
                      <span>{step.minutes} min</span>
                    </span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Zaliczone
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {step.titlePl}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.descPl}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onStartCircleStep(step)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isRunning
                        ? "bg-amber-500 text-slate-950"
                        : "bg-indigo-600 hover:bg-indigo-500 text-white"
                    }`}
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>{isRunning ? "W trakcie..." : `Start (${step.minutes} min)`}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectSection(step.targetSection)}
                    className="text-xs font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 inline-flex items-center gap-1"
                  >
                    <span>Otwórz</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {mode === "dashboard" && (
        <>
          {/* Full A1 -> C2 Roadmap Selector */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-indigo-500" />
                  <span>Mapa Poziomów CEFR: A1 → C2 (Plan 104 tygodni)</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Wybierz swój aktualny poziom — wszystkie ćwiczenia, słownictwo branżowe, shadowing i Mentor AI natychmiast się dostosują.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectSection("cefr-course")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20"
              >
                <span>Otwórz Kurs A1→C2</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CEFR_ORDER.map((lvl) => {
                const meta = CEFR_LEVELS[lvl];
                const active = lvl === cefrLevel;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onChangeCefrLevel(lvl)}
                    className={`text-left rounded-xl border p-4 transition-all ${
                      active
                        ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-500/40"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 hover:border-indigo-500/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                          active
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {lvl}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {meta.weeksRange}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {meta.titlePl}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                      {meta.subtitlePl}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Quick Jump Method Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => onSelectSection("shadowing")}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-500/60 transition-colors space-y-2"
            >
              <Mic className="h-5 w-5 text-indigo-500" />
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Shadowing ({cefrLevel})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Powtarzaj zdania branżowe za lektorem AI, trenuj akcent i płynność mówienia.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onSelectSection("three-listen")}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-500/60 transition-colors space-y-2"
            >
              <Headphones className="h-5 w-5 text-emerald-500" />
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Zasada 3 odsłuchów
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Krótkie briefingi IT/Gamedev/Biznes w 3 krokach: kontekst → zwroty → własne słowa.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onSelectSection("srs-review")}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-500/60 transition-colors space-y-2"
            >
              <Brain className="h-5 w-5 text-violet-500" />
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Powtórki SRS ({masteredWordsCount} słów)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inteligentne pudełka Leitnera na słownictwo branżowe i Twoje zapisane fiszki.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onSelectSection("academy")}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-500/60 transition-colors space-y-2"
            >
              <Layers className="h-5 w-5 text-amber-500" />
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Akademia 7 Etapów ({completedStagesCount}/7)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Wideo YouTube, klikalne skrypty, Prompt Studio i Perspektywa 360° dla twórców.
              </p>
            </button>
          </section>

          {/* Bottom motivation banner */}
          <section className="rounded-xl border border-indigo-500/30 bg-indigo-50/60 dark:bg-indigo-950/25 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Sparkles className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <strong>Zasada małych kroków:</strong> 5 własnych zdań dziennie + 3 minuty powtórek SRS budują realną płynność branżową szybciej niż sporadyczne maratony.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSection("five-sentences")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>Napisz 5 zdań ({cefrLevel})</span>
            </button>
          </section>
        </>
      )}
    </main>
  );
}
