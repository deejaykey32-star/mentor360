import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  HeartHandshake,
  ListChecks,
  MessageSquare,
  Plus,
  Scale,
  Search,
  Sparkles,
  Wrench,
  XCircle,
  Youtube,
} from "lucide-react";
import {
  CEFR_GRAMMAR_LESSONS,
  CEFR_LEVELS,
  CEFR_ORDER,
  CEFR_VOCAB_BANK,
  INDUSTRY_DOMAINS,
} from "../data/cefrCurriculum";
import {
  CEFR_LESSONS_PATH,
  LESSONS_PER_LEVEL,
  LEVEL_MODULES,
} from "../data/cefrLessons";
import { getLessonIndustryVideos } from "../data/lessonVideos";
import { SpeakButton } from "../hooks/useAiTts";
import { LessonAiCoachPanel } from "./LessonAiCoachPanel";
import { LessonVisualBanner, WordVisual } from "./VisualMnemonic";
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
  const [selectedModule, setSelectedModule] = useState<number>(1);
  const [lessonSearch, setLessonSearch] = useState("");
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  // Single-lesson interactive state
  const [activeVideoIdx, setActiveVideoIdx] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [clozeAnswers, setClozeAnswers] = useState<Record<number, string>>({});
  const [exercisesChecked, setExercisesChecked] = useState(false);
  const [showSample, setShowSample] = useState(false);

  const [domainFilter, setDomainFilter] = useState<IndustryDomain | "all">("all");
  const [grammarAnswers, setGrammarAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const meta = CEFR_LEVELS[cefrLevel];

  const levelLessons = useMemo(
    () => CEFR_LESSONS_PATH.filter((l) => l.level === cefrLevel),
    [cefrLevel]
  );

  const activeLesson: CefrLesson | null = useMemo(
    () => CEFR_LESSONS_PATH.find((l) => l.id === activeLessonId) || null,
    [activeLessonId]
  );

  const nextLessonInLevel = useMemo(
    () => levelLessons.find((l) => !completedLessonIds.includes(l.id)) || levelLessons[0],
    [levelLessons, completedLessonIds]
  );

  const filteredLevelLessons = useMemo(() => {
    const q = lessonSearch.trim().toLowerCase();
    if (q) {
      return levelLessons.filter(
        (l) =>
          l.titlePl.toLowerCase().includes(q) ||
          l.domain.toLowerCase().includes(q) ||
          l.hardSkillPl.toLowerCase().includes(q) ||
          l.softSkillPl.toLowerCase().includes(q) ||
          l.keyWords.some((k) => k.en.toLowerCase().includes(q) || k.pl.toLowerCase().includes(q))
      );
    }
    const mod = LEVEL_MODULES.find((m) => m.moduleNumber === selectedModule) || LEVEL_MODULES[0];
    return levelLessons.slice(mod.fromLessonInLevel - 1, mod.toLessonInLevel);
  }, [levelLessons, lessonSearch, selectedModule]);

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
    setActiveVideoIdx(0);
    setQuizAnswers({});
    setClozeAnswers({});
    setExercisesChecked(false);
    setShowSample(false);
    if (lesson.level !== cefrLevel) {
      onChangeCefrLevel(lesson.level);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==================== SINGLE LESSON 5-STEP INTERACTIVE VIEW ====================
  if (tab === "lessons" && activeLesson) {
    const isDone = completedLessonIds.includes(activeLesson.id);
    const nextLesson = CEFR_LESSONS_PATH.find(
      (l) => l.lessonNumber === activeLesson.lessonNumber + 1
    );
    const industryVideos = getLessonIndustryVideos(
      activeLesson.lessonNumber,
      activeLesson.level,
      activeLesson.domain
    );
    const activeVideo = industryVideos[activeVideoIdx] || industryVideos[0];

    const quizCorrect = activeLesson.comprehensionQuestions.filter(
      (q, i) => quizAnswers[i] === q.correctIndex
    ).length;
    const clozeCorrect = activeLesson.vocabCloze.filter(
      (c, i) => clozeAnswers[i] === c.correctWord
    ).length;
    const totalChecks =
      activeLesson.comprehensionQuestions.length + activeLesson.vocabCloze.length;
    const totalScore = quizCorrect + clozeCorrect;

    const lessonInLevelNum = ((activeLesson.lessonNumber - 1) % LESSONS_PER_LEVEL) + 1;

    return (
      <main className="mx-auto w-full max-w-[1060px] px-3 sm:px-6 py-4 sm:py-6 space-y-5">
        {/* Top Back Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveLessonId(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Wróć do {activeLesson.level} (120 lekcji)</span>
          </button>

          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {activeLesson.level} · Lekcja {lessonInLevelNum}/{LESSONS_PER_LEVEL} (#{activeLesson.lessonNumber}/720)
          </span>
        </div>

        {/* Lesson Visual Mnemonic Banner */}
        <LessonVisualBanner
          domain={activeLesson.domain}
          level={activeLesson.level}
          lessonNumberInLevel={lessonInLevelNum}
          titlePl={activeLesson.titlePl}
          keyWords={activeLesson.keyWords.map((k) => k.en)}
        />

        {/* Lesson Header + Hard & Soft Skill Badges */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
              {activeLesson.level} · Lekcja {String(lessonInLevelNum).padStart(3, "0")}
            </span>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              {activeLesson.domain}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {activeLesson.durationMin} min
            </span>
          </div>

          <h1 className="font-display text-lg sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            {activeLesson.titlePl}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {activeLesson.goalPl}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div className="rounded-xl border border-indigo-500/25 bg-indigo-50/60 dark:bg-indigo-950/25 px-3 py-2 flex items-start gap-2">
              <Wrench className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-indigo-700 dark:text-indigo-300">Umiejętność twarda (Hard Skill)</p>
                <p className="text-slate-700 dark:text-slate-300">{activeLesson.hardSkillPl}</p>
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-50/60 dark:bg-emerald-950/25 px-3 py-2 flex items-start gap-2">
              <HeartHandshake className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-emerald-700 dark:text-emerald-300">Umiejętność miękka (Soft Skill)</p>
                <p className="text-slate-700 dark:text-slate-300">{activeLesson.softSkillPl}</p>
              </div>
            </div>
          </div>
        </section>

        {/* KROK 1: 7-INDUSTRY YOUTUBE VIDEO DECK (1 VIDEO PER BRANCH!) */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Youtube className="h-5 w-5 text-rose-500 shrink-0" />
                <span>Krok 1 · Filmy branżowe YouTube (7 branż w tej lekcji)</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Wybierz branżę, aby obejrzeć dopasowany film YouTube i ćwiczyć rozumienie ze słuchu na poziomie {activeLesson.level}.
              </p>
            </div>
            <a
              href={activeVideo.watchUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>Otwórz na YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* 7 Industry Switcher Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {industryVideos.map((vid, idx) => {
              const selected = idx === activeVideoIdx;
              return (
                <button
                  key={vid.domain}
                  type="button"
                  onClick={() => setActiveVideoIdx(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "border-indigo-500 bg-indigo-600 text-white"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-indigo-500/50"
                  }`}
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>{vid.domain}</span>
                </button>
              );
            })}
          </div>

          {/* Embedded YouTube Player */}
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 aspect-video">
            <iframe
              key={activeVideo.embedUrl}
              title={`${activeVideo.domain}: ${activeVideo.title}`}
              src={activeVideo.embedUrl}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          {/* Video Metadata + CEFR Listening Guide */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3.5 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-slate-900 dark:text-white">
                {activeVideo.title} <span className="font-normal text-slate-500">· {activeVideo.creator}</span>
              </p>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">
                {activeVideo.durationLabel}
              </span>
            </div>
            <p className="text-slate-700 dark:text-slate-300">
              <strong>Rozwój umiejętności:</strong> {activeVideo.skillFocusPl}
            </p>
            <p className="text-emerald-700 dark:text-emerald-400">
              <strong>Jak oglądać ({activeLesson.level}):</strong> {activeVideo.cefrWatchTipPl}
            </p>
            <div className="pt-1.5">
              <a
                href="#lesson-ai-coach"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Porozmawiaj z Trenerem AI o tym filmie ({activeVideo.domain})</span>
              </a>
            </div>
          </div>
        </section>

        {/* KROK 2: SŁOWNICTWO BRANŻOWE */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Krok 2 · Kluczowe słownictwo branżowe ({activeLesson.keyWords.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeLesson.keyWords.map((kw, idx) => {
              const isSaved = savedWordSet.has(kw.en.toLowerCase());
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-3 min-w-0">
                      <WordVisual word={kw.en} domain={activeLesson.domain} size="md" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {kw.en}
                          </span>
                          <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                            {kw.phonetic}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                          [{kw.pl}]
                        </p>
                      </div>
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
                              itGamedevUsage: activeLesson.hardSkillPl,
                              level: activeLesson.level,
                              domain: activeLesson.domain,
                            },
                            `${activeLesson.level} · Lekcja ${lessonInLevelNum}`
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                          isSaved
                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white"
                        }`}
                      >
                        {isSaved ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        <span>{isSaved ? "SRS" : "Zapisz"}</span>
                      </button>
                    </div>
                  </div>
                  <p className="font-mono text-xs text-slate-700 dark:text-slate-300 border-t border-slate-200/80 dark:border-slate-800 pt-2">
                    „{kw.exampleEn}”
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* KROK 3: MIKRO-DIALOG Z PRACY */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-indigo-500" />
              <span>Krok 3 · Dialog branżowy (EN + PL)</span>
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

        {/* KROK 4: ĆWICZENIA POTWIERDZAJĄCE ROZUMIENIE TREŚCI I SŁOWNICTWA */}
        <section className="rounded-2xl border border-indigo-500/30 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Krok 4 · Ćwiczenia sprawdzające zrozumienie treści i słownictwa
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Rozwiąż 2 pytania na rozumienie treści oraz 2 luki słownikowe, a potem kliknij „Sprawdź odpowiedzi”.
              </p>
            </div>
            {exercisesChecked && (
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                Wynik: {totalScore}/{totalChecks}
              </span>
            )}
          </div>

          {/* Part A: Comprehension Questions */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              A. Rozumienie treści i filmu
            </p>
            {activeLesson.comprehensionQuestions.map((q, qIdx) => {
              const chosen = quizAnswers[qIdx];
              const isCorrect = exercisesChecked && chosen === q.correctIndex;
              return (
                <div
                  key={qIdx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2.5"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {qIdx + 1}. {q.promptEn}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const selected = chosen === optIdx;
                      const correctOpt = exercisesChecked && optIdx === q.correctIndex;
                      const wrongSel = exercisesChecked && selected && optIdx !== q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
                            setExercisesChecked(false);
                          }}
                          className={`text-left rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                            correctOpt
                              ? "border-emerald-500 bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
                              : wrongSel
                                ? "border-rose-500 bg-rose-500/20 text-rose-800 dark:text-rose-200"
                                : selected
                                  ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200"
                                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {exercisesChecked && (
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
                      <span>{q.explanationPl}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Part B: Vocabulary Cloze */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              B. Słownictwo branżowe w kontekście (uzupełnij luki)
            </p>
            {activeLesson.vocabCloze.map((c, cIdx) => {
              const selected = clozeAnswers[cIdx] || "";
              const isCorrect = exercisesChecked && selected === c.correctWord;
              const isWrong = exercisesChecked && selected !== c.correctWord;
              const parts = c.sentenceWithBlank.split("___");
              return (
                <div
                  key={cIdx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2"
                >
                  <p className="text-sm text-slate-900 dark:text-white leading-7">
                    <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 mr-1.5">
                      0{cIdx + 1}.
                    </span>
                    {parts[0]}
                    <select
                      aria-label={`Wybierz słowo do luki ${cIdx + 1}`}
                      value={selected}
                      onChange={(e) => {
                        setClozeAnswers((prev) => ({ ...prev, [cIdx]: e.target.value }));
                        setExercisesChecked(false);
                      }}
                      className={`mx-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        isCorrect
                          ? "border-emerald-500 bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
                          : isWrong
                            ? "border-rose-500 bg-rose-500/20 text-rose-800 dark:text-rose-200"
                            : "border-indigo-400/50 bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-200"
                      }`}
                    >
                      <option value="">wybierz...</option>
                      {c.options.map((opt) => (
                        <option key={opt} value={opt} className="bg-white dark:bg-slate-900">
                          {opt}
                        </option>
                      ))}
                    </select>
                    {parts[1] || ""}
                  </p>
                  {exercisesChecked && (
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
                      <span>{c.explanationPl}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setExercisesChecked(true)}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            Sprawdź odpowiedzi ({totalChecks} zadania)
          </button>
        </section>

        {/* KROK 5: ZADANIE PRAKTYCZNE + ZALICZENIE */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Krok 5 · Zadanie praktyczne (Hard + Soft Skill)</span>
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
              {showSample ? "Ukryj wzorcową odpowiedź" : "Pokaż wzorcową odpowiedź EN"}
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
                  Następna: Lekcja #{nextLesson.lessonNumber} ({nextLesson.level})
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>

        {/* KROK 6: INTERAKTYWNA ROZMOWA Z TRENEREM AI O LEKCJI I FILMIE */}
        <LessonAiCoachPanel lesson={activeLesson} activeVideo={activeVideo} />
      </main>
    );
  }

  // ==================== MAIN COURSE HUB (720 LESSONS = 120 PER LEVEL) ====================
  return (
    <main className="mx-auto w-full max-w-[1280px] px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Header & Progress */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Kompletny program CEFR A1 → C2 · 120 lekcji na każdy poziom (720 lekcji łącznie)
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
              Poziom {cefrLevel}: {meta.titlePl}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              Każda lekcja zawiera <strong>7 filmów branżowych YouTube</strong> (po 1 z każdej branży), umiejętności twarde i miękkie, słownictwo z lektorem AI oraz ćwiczenia potwierdzające zrozumienie.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openLesson(nextLessonInLevel)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white whitespace-nowrap"
          >
            <GraduationCap className="h-4 w-4" />
            <span>
              Kontynuuj {cefrLevel}: Lekcja {((nextLessonInLevel.lessonNumber - 1) % LESSONS_PER_LEVEL) + 1}
            </span>
          </button>
        </div>

        {/* Overall 720-Lesson Progress + 6 CEFR Level Cards (120 each) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-400">
              Postęp całego kursu A1 → C2 ({completedLessonIds.length}/{CEFR_LESSONS_PATH.length} lekcji)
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
              const lvlList = CEFR_LESSONS_PATH.filter((l) => l.level === lvl);
              const doneInLvl = lvlList.filter((l) => completedLessonIds.includes(l.id)).length;
              const isSelected = lvl === cefrLevel;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    onChangeCefrLevel(lvl);
                    setSelectedModule(1);
                    setLessonSearch("");
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-center transition-colors ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500/40"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-indigo-500/40"
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{lvl}</p>
                  <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {doneInLvl}/{LESSONS_PER_LEVEL}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sub-tabs */}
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
              <span>120 Lekcji {cefrLevel} (12 modułów)</span>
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
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={lessonSearch}
                onChange={(e) => setLessonSearch(e.target.value)}
                placeholder={`Szukaj w 120 lekcjach ${cefrLevel}...`}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-1.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: 12 MODULES x 10 LESSONS = 120 LESSONS FOR ACTIVE LEVEL */}
      {tab === "lessons" && (
        <section className="space-y-4">
          {/* 12-Module Selector Rail */}
          {!lessonSearch.trim() && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Wybierz moduł tematyczny dla poziomu {cefrLevel} (12 modułów × 10 lekcji = 120 lekcji):
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {LEVEL_MODULES.map((mod) => {
                  const active = mod.moduleNumber === selectedModule;
                  const modSlice = levelLessons.slice(
                    mod.fromLessonInLevel - 1,
                    mod.toLessonInLevel
                  );
                  const modDone = modSlice.filter((l) =>
                    completedLessonIds.includes(l.id)
                  ).length;
                  return (
                    <button
                      key={mod.moduleNumber}
                      type="button"
                      onClick={() => setSelectedModule(mod.moduleNumber)}
                      className={`text-left rounded-xl border p-3 transition-colors ${
                        active
                          ? "border-indigo-500 bg-indigo-600 text-white shadow-sm"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-500/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
                        <span>
                          Moduł {String(mod.moduleNumber).padStart(2, "0")} ({mod.fromLessonInLevel}–{mod.toLessonInLevel})
                        </span>
                        <span className={active ? "text-emerald-200 font-bold" : "text-emerald-600 dark:text-emerald-400 font-bold"}>
                          {modDone}/10
                        </span>
                      </div>
                      <p className="text-xs font-semibold mt-1 line-clamp-2 leading-snug">
                        {mod.titlePl}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Lessons Grid (10 lessons for selected module, or search results) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredLevelLessons.map((lesson) => {
              const isDone = completedLessonIds.includes(lesson.id);
              const isNext = lesson.id === nextLessonInLevel.id;
              const numInLevel = ((lesson.lessonNumber - 1) % LESSONS_PER_LEVEL) + 1;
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
                        {lesson.level} · Lekcja {String(numInLevel).padStart(3, "0")} · {lesson.domain}
                      </span>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          OK
                        </span>
                      ) : isNext ? (
                        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          NASTĘPNA
                        </span>
                      ) : (
                        <span className="text-slate-400 font-mono">{lesson.durationMin}′</span>
                      )}
                    </div>

                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug flex items-center gap-2.5">
                      <WordVisual word={lesson.keyWords[0]?.en || lesson.domain} domain={lesson.domain} size="sm" />
                      <span>{lesson.titlePl}</span>
                    </h3>

                    <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5">
                      <p className="truncate">
                        <strong className="text-indigo-600 dark:text-indigo-400">Hard:</strong> {lesson.hardSkillPl}
                      </p>
                      <p className="truncate">
                        <strong className="text-emerald-600 dark:text-emerald-400">Soft:</strong> {lesson.softSkillPl}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs">
                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                      <Youtube className="h-3.5 w-3.5" />
                      <span>7 filmów branżowych + 4 testy</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                      <span>Start</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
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
                      <div className="flex items-start gap-3 min-w-0">
                        <WordVisual word={item.en} domain={item.domain} size="md" />
                        <div className="min-w-0">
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
