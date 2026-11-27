import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Wand2,
  XCircle,
} from "lucide-react";
import { CEFR_LEVELS } from "../data/cefrCurriculum";
import { SpeakButton } from "../hooks/useAiTts";
import {
  CefrLevel,
  EnglishReviewResult,
  EnglishTrack,
  PerspectiveKey,
  StageLesson,
  VocabItem,
  YouTubeTranscriptAnalysis,
} from "../types/mentor";

type TrainerTab = "english" | "prompts" | "perspectives";

interface TrainerWorkshopPaneProps {
  stage: StageLesson;
  cefrLevel: CefrLevel;
  ytAnalysis: YouTubeTranscriptAnalysis | null;
  savedWordSet: Set<string>;
  onSaveVocab: (item: VocabItem, stageTitle: string) => void;
  onMarkStageCompleted: (stageId: string) => void;
  isStageCompleted: boolean;
}

export function TrainerWorkshopPane({
  stage,
  cefrLevel,
  ytAnalysis,
  savedWordSet,
  onSaveVocab,
  onMarkStageCompleted,
  isStageCompleted,
}: TrainerWorkshopPaneProps) {
  const levelMeta = CEFR_LEVELS[cefrLevel];
  const [activeTab, setActiveTab] = useState<TrainerTab>("english");
  const [customTrack, setCustomTrack] = useState<EnglishTrack | null>(null);
  const [generatingExercises, setGeneratingExercises] = useState(false);
  const [exerciseError, setExerciseError] = useState<string | null>(null);

  // Cloze & Quiz state
  const [clozeAnswers, setClozeAnswers] = useState<Record<number, string>>({});
  const [clozeChecked, setClozeChecked] = useState(false);
  const [ytClozeAnswers, setYtClozeAnswers] = useState<Record<number, string>>({});
  const [ytClozeChecked, setYtClozeChecked] = useState(false);

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState(false);

  // Active Writing B1 -> B2 Review
  const [userDraft, setUserDraft] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewResult, setReviewResult] = useState<EnglishReviewResult | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Prompt Studio state
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [customPromptGoal, setCustomPromptGoal] = useState("");
  const [customizingPromptId, setCustomizingPromptId] = useState<string | null>(null);
  const [customizedOutput, setCustomizedOutput] = useState<{
    promptId: string;
    customPromptEn: string;
    explanationPl: string;
    keyPhrases: Array<{ en: string; pl: string; context: string }>;
  } | null>(null);
  const [customizeError, setCustomizeError] = useState<string | null>(null);

  // 360 Perspectives state
  const [activePerspective, setActivePerspective] = useState<PerspectiveKey>("dev");

  useEffect(() => {
    setCustomTrack(null);
    setClozeAnswers({});
    setClozeChecked(false);
    setQuizAnswers({});
    setQuizChecked(false);
    setUserDraft("");
    setReviewResult(null);
    setReviewError(null);
    setCustomizedOutput(null);
    setCustomizeError(null);
  }, [stage.id]);

  useEffect(() => {
    setYtClozeAnswers({});
    setYtClozeChecked(false);
  }, [ytAnalysis]);

  const activeTrack = customTrack || stage.englishTrack;
  const activeVocabulary: VocabItem[] = ytAnalysis?.hardestWords?.length
    ? ytAnalysis.hardestWords
    : activeTrack.vocabulary;

  async function handleGenerateFreshExercises() {
    setGeneratingExercises(true);
    setExerciseError(null);
    try {
      const res = await fetch("/api/mentor/generate-exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stageTitle: stage.title,
          cefrLevel,
          existingVocab: activeTrack.vocabulary.map((v) => v.en),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Błąd generowania ćwiczeń.");
      }
      if (data.englishTrack) {
        setCustomTrack(data.englishTrack as EnglishTrack);
        setClozeAnswers({});
        setClozeChecked(false);
        setQuizAnswers({});
        setQuizChecked(false);
      }
    } catch (err) {
      setExerciseError(err instanceof Error ? err.message : "Nie udało się wygenerować ćwiczeń.");
    } finally {
      setGeneratingExercises(false);
    }
  }

  async function handleReviewEnglish(e: React.FormEvent) {
    e.preventDefault();
    if (!userDraft.trim()) {
      setReviewError("Wpisz najpierw swoją odpowiedź po angielsku.");
      return;
    }
    setReviewLoading(true);
    setReviewError(null);
    try {
      const res = await fetch("/api/mentor/review-english", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskPrompt: activeTrack.activeTask.instructionPl,
          userDraft: userDraft.trim(),
          stageTitle: stage.title,
          cefrLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Nie udało się ocenić wypowiedzi.");
      }
      setReviewResult(data as EnglishReviewResult);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : "Błąd sprawdzania odpowiedzi.");
    } finally {
      setReviewLoading(false);
    }
  }

  async function handleCustomizePrompt(promptId: string, basePrompt: string, toolTarget: string) {
    if (!customPromptGoal.trim()) {
      setCustomizeError("Opisz krótko swój projekt (np. gra 2D platformówka albo aplikacja fitness).");
      return;
    }
    setCustomizingPromptId(promptId);
    setCustomizeError(null);
    try {
      const res = await fetch("/api/mentor/customize-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          basePrompt,
          userGoal: customPromptGoal.trim(),
          toolTarget,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Nie udało się dostosować promptu.");
      }
      setCustomizedOutput({
        promptId,
        customPromptEn: data.customPromptEn,
        explanationPl: data.explanationPl,
        keyPhrases: data.keyPhrases || [],
      });
    } catch (err) {
      setCustomizeError(err instanceof Error ? err.message : "Błąd dostosowania promptu.");
    } finally {
      setCustomizingPromptId(null);
    }
  }

  function copyToClipboard(id: string, text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedPromptId(id);
      setTimeout(() => setCopiedPromptId(null), 1800);
    });
  }

  // Render stage Cloze text with inline dropdown selectors
  function renderStageClozeText() {
    const parts = activeTrack.clozeTextEn.split(/(\[\d+\])/g);
    return (
      <div className="text-sm sm:text-[15px] leading-8 text-slate-900 dark:text-slate-100">
        {parts.map((part, idx) => {
          const match = part.match(/^\[(\d+)\]$/);
          if (!match) return <span key={idx}>{part}</span>;
          const gapNum = Number(match[1]);
          const gapObj = activeTrack.clozeGaps.find((g) => g.gapNumber === gapNum);
          if (!gapObj) return <span key={idx}>{part}</span>;
          const selected = clozeAnswers[gapNum] || "";
          const isCorrect = clozeChecked && selected === gapObj.correctWord;
          const isWrong = clozeChecked && selected !== gapObj.correctWord;

          return (
            <select
              key={idx}
              aria-label={`Luka numer ${gapNum}`}
              value={selected}
              onChange={(e) => {
                setClozeAnswers((prev) => ({ ...prev, [gapNum]: e.target.value }));
                setClozeChecked(false);
              }}
              className={`mx-1 inline-block rounded-md border px-2 py-0.5 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : isWrong
                    ? "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                    : "border-indigo-400/50 bg-indigo-50 dark:bg-slate-800 text-indigo-800 dark:text-indigo-200"
              }`}
            >
              <option value="">[{gapNum}] wybierz...</option>
              {gapObj.options.map((opt) => (
                <option key={opt} value={opt} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  {opt}
                </option>
              ))}
            </select>
          );
        })}
      </div>
    );
  }

  const clozeCorrectCount = activeTrack.clozeGaps.filter(
    (g) => clozeAnswers[g.gapNumber] === g.correctWord
  ).length;

  const ytClozeCorrectCount = ytAnalysis
    ? ytAnalysis.clozeExercises.filter((ex) => ytClozeAnswers[ex.gapNumber] === ex.correctWord).length
    : 0;

  const quizCorrectCount = activeTrack.quizQuestions.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;

  const activePerspectiveData = stage.perspectives[activePerspective];

  return (
    <section className="flex flex-col gap-5">
      {/* Main Tab Switcher + Stage Complete Action */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab("english")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === "english"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>A. Słowniczek &amp; Ćwiczenia {cefrLevel}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("prompts")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === "prompts"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>B. Prompt Studio</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("perspectives")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === "perspectives"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>C. Perspektywa 360°</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onMarkStageCompleted(stage.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isStageCompleted
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-500/60"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isStageCompleted ? "Etap zaliczony" : "Oznacz etap jako ukończony"}</span>
          </button>
        </div>

        {/* TAB A: SŁOWNICZEK & ĆWICZENIA B1 */}
        {activeTab === "english" && (
          <div className="space-y-6">
            {/* Step 1: Flashcards */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    {ytAnalysis
                      ? `1. 10 najtrudniejszych słów ${cefrLevel} z filmu (${ytAnalysis.hardestWords.length})`
                      : `1. Fiszki kluczowe ${cefrLevel} → ${levelMeta.nextLevel} przed obejrzeniem (${activeVocabulary.length})`}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Odsłuchaj wymowę Lektora AI i zapisz słówka do swojego paska postępu B1→B2.
                  </p>
                </div>

                {!ytAnalysis && (
                  <button
                    type="button"
                    onClick={handleGenerateFreshExercises}
                    disabled={generatingExercises}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 disabled:opacity-60 transition-colors"
                  >
                    {generatingExercises ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Generuję w Gemini...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Nowy zestaw z Gemini</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {exerciseError && (
                <p role="alert" className="mb-3 text-xs text-rose-600 dark:text-rose-400">
                  {exerciseError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-3">
                {activeVocabulary.map((vocab) => {
                  const isSaved = savedWordSet.has(vocab.en.toLowerCase());
                  return (
                    <div
                      key={vocab.id || vocab.en}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                              {vocab.en}
                            </span>
                            <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                              {vocab.phonetic}
                            </span>
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              [{vocab.pl}]
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{vocab.contextPl}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <SpeakButton
                            id={`vocab-${vocab.en}`}
                            text={`${vocab.en}. ${vocab.exampleEn}`}
                            lang="en"
                            label="EN"
                            compact
                          />
                          <button
                            type="button"
                            onClick={() => onSaveVocab(vocab, stage.shortTitle)}
                            disabled={isSaved}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                              isSaved
                                ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                                : "bg-indigo-600 hover:bg-indigo-500 text-white"
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Opanowane</span>
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                <span>Zapisz B1→B2</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                        <p className="font-mono text-slate-700 dark:text-slate-300">„{vocab.exampleEn}”</p>
                        <p>
                          <span className="font-semibold text-indigo-600 dark:text-indigo-400">IT/Gamedev:</span>{" "}
                          {vocab.itGamedevUsage}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Cloze Test (5 YouTube exercises OR Stage Cloze) */}
            <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
              {ytAnalysis && ytAnalysis.clozeExercises.length > 0 ? (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                        2. 5 ćwiczeń z lukami z wklejonego filmu YouTube
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Wybierz brakujące słowo w każdym z 5 zdań i sprawdź wynik.
                      </p>
                    </div>
                    <SpeakButton
                      id="yt-cloze-all-tts"
                      text={ytAnalysis.clozeExercises
                        .map((ex) => ex.sentenceWithBlank.replace("___", ex.correctWord))
                        .join(" ")}
                      lang="en"
                      label="Odsłuchaj 5 zdań"
                      compact
                    />
                  </div>

                  <div className="space-y-3">
                    {ytAnalysis.clozeExercises.map((ex) => {
                      const selected = ytClozeAnswers[ex.gapNumber] || "";
                      const isCorrect = ytClozeChecked && selected === ex.correctWord;
                      const isWrong = ytClozeChecked && selected !== ex.correctWord;
                      const parts = ex.sentenceWithBlank.split("___");
                      return (
                        <div
                          key={ex.id || ex.gapNumber}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm text-slate-900 dark:text-slate-100 leading-7">
                              <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 mr-2 tabular-nums">
                                0{ex.gapNumber}.
                              </span>
                              {parts[0]}
                              <select
                                aria-label={`Wybierz słowo do luki ${ex.gapNumber}`}
                                value={selected}
                                onChange={(e) => {
                                  setYtClozeAnswers((prev) => ({
                                    ...prev,
                                    [ex.gapNumber]: e.target.value,
                                  }));
                                  setYtClozeChecked(false);
                                }}
                                className={`mx-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                  isCorrect
                                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : isWrong
                                      ? "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                      : "border-indigo-400/50 bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-200"
                                }`}
                              >
                                <option value="">wybierz...</option>
                                {ex.options.map((opt) => (
                                  <option key={opt} value={opt} className="bg-white dark:bg-slate-900">
                                    {opt}
                                  </option>
                                ))}
                              </select>
                              {parts[1] || ""}
                            </p>
                          </div>

                          {ytClozeChecked && (
                            <p
                              className={`mt-2 text-xs flex items-center gap-1.5 ${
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
                              <span>
                                {!isCorrect && `Poprawnie: ${ex.correctWord}. `}
                                {ex.explanationPl}
                              </span>
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setYtClozeChecked(true)}
                      className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      Sprawdź 5 luk
                    </button>
                    {ytClozeChecked && (
                      <span className="font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        Wynik: {ytClozeCorrectCount}/{ytAnalysis.clozeExercises.length} poprawnych
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                        2. Ćwiczenie z lukami (Cloze test)
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {activeTrack.clozeContextPl}
                      </p>
                    </div>
                    <SpeakButton
                      id={`cloze-tts-${stage.id}`}
                      text={activeTrack.clozeTextEn.replace(/\[(\d+)\]/g, (_, n) => {
                        const g = activeTrack.clozeGaps.find((x) => x.gapNumber === Number(n));
                        return g ? g.correctWord : "";
                      })}
                      lang="en"
                      label="Odsłuchaj rozwiązanie"
                      compact
                    />
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
                    {renderStageClozeText()}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-3">
                      <button
                        type="button"
                        onClick={() => setClozeChecked(true)}
                        className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
                      >
                        Sprawdź luki
                      </button>
                      {clozeChecked && (
                        <span className="font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                          Wynik: {clozeCorrectCount}/{activeTrack.clozeGaps.length} poprawnych
                        </span>
                      )}
                    </div>

                    {clozeChecked && (
                      <div className="mt-3 space-y-1.5 text-xs">
                        {activeTrack.clozeGaps.map((g) => {
                          const ok = clozeAnswers[g.gapNumber] === g.correctWord;
                          return (
                            <p
                              key={g.gapNumber}
                              className={`flex items-start gap-1.5 ${
                                ok
                                  ? "text-emerald-700 dark:text-emerald-300"
                                  : "text-rose-700 dark:text-rose-300"
                              }`}
                            >
                              {ok ? (
                                <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                              )}
                              <span>
                                [{g.gapNumber}] {g.correctWord}: {g.explanationPl}
                              </span>
                            </p>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Comprehension Quiz */}
            <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
                3. Quiz zrozumienia materiału
              </h3>
              <div className="space-y-3">
                {activeTrack.quizQuestions.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {qIdx + 1}. {q.questionEn}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{q.questionPl}</p>
                        </div>
                        <SpeakButton
                          id={`quiz-q-${q.id}`}
                          text={q.questionEn}
                          lang="en"
                          label="EN"
                          compact
                        />
                      </div>

                      <div className="space-y-1.5 mt-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrectOpt = quizChecked && optIdx === q.correctIndex;
                          const isWrongSelected = quizChecked && isSelected && optIdx !== q.correctIndex;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => {
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                                setQuizChecked(false);
                              }}
                              className={`w-full text-left rounded-lg border px-3 py-2 text-xs sm:text-sm transition-colors ${
                                isCorrectOpt
                                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"
                                  : isWrongSelected
                                    ? "border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200"
                                    : isSelected
                                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-900 dark:text-indigo-200"
                                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {quizChecked && (
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                          Wyjaśnienie: {q.explanationPl}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setQuizChecked(true)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-500 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
                >
                  Sprawdź quiz
                </button>
                {quizChecked && (
                  <span className="font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    Quiz: {quizCorrectCount}/{activeTrack.quizQuestions.length}
                  </span>
                )}
              </div>
            </div>

            {/* Step 4: Active English Writing + AI Correction */}
            <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  4. Aktywne użycie — napisz po angielsku i sprawdź z Gemini AI
                </h3>
                <SpeakButton
                  id={`task-scenario-${stage.id}`}
                  text={activeTrack.activeTask.scenarioEn}
                  lang="en"
                  label="Odsłuchaj scenariusz"
                  compact
                />
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                  {activeTrack.activeTask.instructionPl}
                </p>
                <p className="font-mono text-xs text-indigo-700 dark:text-indigo-300">
                  {activeTrack.activeTask.scenarioEn}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sugerowane zwroty: {activeTrack.activeTask.targetPhrases.join(" · ")}
                </p>

                <form onSubmit={handleReviewEnglish} className="space-y-3">
                  <textarea
                    rows={3}
                    value={userDraft}
                    onChange={(e) => setUserDraft(e.target.value)}
                    placeholder="Wpisz swoją odpowiedź lub prompt po angielsku (2–3 zdania)..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                  />
                  {reviewError && (
                    <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                      {reviewError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setUserDraft(activeTrack.activeTask.sampleAnswerEn)}
                      className="text-xs font-medium text-slate-500 hover:text-indigo-500 transition-colors"
                    >
                      Podgląd przykładowej odpowiedzi
                    </button>

                    <button
                      type="submit"
                      disabled={reviewLoading}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      {reviewLoading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Sprawdzam błędy...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" />
                          <span>Popraw i ulepsz do {levelMeta.nextLevel}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {reviewResult && (
                  <div className="mt-4 space-y-3 border-t border-slate-200 dark:border-slate-800 pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        Ocena: {reviewResult.scoreLabel}
                      </span>
                      <SpeakButton
                        id="review-b2-tts"
                        text={reviewResult.b2Upgrade}
                        lang="en"
                        label="Odsłuchaj wersję B2"
                        compact
                      />
                    </div>

                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Poprawiona wersja (czysta gramatyka):
                      </p>
                      <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">
                        {reviewResult.correctedText}
                      </p>
                    </div>

                    <div className="rounded-lg border border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-950/30 p-3">
                      <p className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                        Ulepszenie do naturalnego poziomu B2:
                      </p>
                      <p className="text-sm font-medium text-slate-900 dark:text-white mt-1">
                        {reviewResult.b2Upgrade}
                      </p>
                    </div>

                    {reviewResult.errorBreakdown.length > 0 && (
                      <div className="space-y-1.5 text-xs">
                        {reviewResult.errorBreakdown.map((item, i) => (
                          <div key={i} className="text-slate-700 dark:text-slate-300">
                            <span className="line-through text-rose-600 dark:text-rose-400 mr-1.5">
                              {item.original}
                            </span>
                            <span className="font-semibold text-emerald-700 dark:text-emerald-300 mr-1.5">
                              → {item.correction}
                            </span>
                            <span className="text-slate-600 dark:text-slate-400">({item.explanationPl})</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {reviewResult.encouragementPl}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB B: PROMPT STUDIO */}
        {activeTab === "prompts" && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Gotowe szablony promptów dla Etapu {stage.stageNumber}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Skopiuj profesjonalny prompt po angielsku albo dostosuj go w Gemini do własnego projektu.
              </p>
            </div>

            {/* Customizer Goal Input */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
              <label
                htmlFor="prompt-goal-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Opisz swój pomysł/projekt (opcjonalnie, aby spersonalizować poniższe prompty):
              </label>
              <input
                id="prompt-goal-input"
                type="text"
                value={customPromptGoal}
                onChange={(e) => setCustomPromptGoal(e.target.value)}
                placeholder="Np. Gra survival 3D w kosmosie albo aplikacja mobilna do nauki akordów..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
              {customizeError && (
                <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  {customizeError}
                </p>
              )}
            </div>

            {stage.prompts.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      {p.toolTarget}
                    </p>
                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                      {p.titlePl}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <SpeakButton
                      id={`prompt-tts-${p.id}`}
                      text={`${p.promptEn}. Omówienie po polsku: ${p.explanationPl}`}
                      lang="auto"
                      label="Odsłuchaj"
                      compact
                    />
                    <button
                      type="button"
                      onClick={() => copyToClipboard(p.id, p.promptEn)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                    >
                      {copiedPromptId === p.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Skopiowano</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Kopiuj prompt</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  {p.promptEn}
                </pre>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">Dlaczego działa: </span>
                  {p.explanationPl}
                </p>

                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                  {p.keyPhrases.map((kp, i) => (
                    <p key={i}>· {kp}</p>
                  ))}
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => handleCustomizePrompt(p.id, p.promptEn, p.toolTarget)}
                    disabled={customizingPromptId === p.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 disabled:opacity-60 transition-colors"
                  >
                    {customizingPromptId === p.id ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Dopasowuję do projektu...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="h-3.5 w-3.5" />
                        <span>Dostosuj prompt do mojego pomysłu</span>
                      </>
                    )}
                  </button>
                </div>

                {customizedOutput && customizedOutput.promptId === p.id && (
                  <div className="mt-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        Spersonalizowany prompt AI:
                      </span>
                      <div className="flex items-center gap-2">
                        <SpeakButton
                          id={`custom-prompt-tts-${p.id}`}
                          text={customizedOutput.customPromptEn}
                          lang="en"
                          label="EN"
                          compact
                        />
                        <button
                          type="button"
                          onClick={() => copyToClipboard(`${p.id}-custom`, customizedOutput.customPromptEn)}
                          className="inline-flex items-center gap-1 rounded bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          <Copy className="h-3 w-3" />
                          <span>{copiedPromptId === `${p.id}-custom` ? "Skopiowano" : "Kopiuj"}</span>
                        </button>
                      </div>
                    </div>
                    <pre className="whitespace-pre-wrap rounded border border-emerald-500/30 bg-white dark:bg-slate-900 p-2.5 font-mono text-xs text-slate-900 dark:text-slate-100">
                      {customizedOutput.customPromptEn}
                    </pre>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      {customizedOutput.explanationPl}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB C: PERSPEKTYWA 360° */}
        {activeTab === "perspectives" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  Perspektywa 360° — 4 role w tym samym etapie
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Zobacz to samo zagadnienie oczami Programisty, Grafika 3D/UX, Handlowca i Rekrutera.
                </p>
              </div>
              <SpeakButton
                id={`persp-tts-${stage.id}-${activePerspective}`}
                text={`${activePerspectiveData.roleLabel}. ${activePerspectiveData.headline}. ${activePerspectiveData.summary}. Kroki: ${activePerspectiveData.actionSteps.join(". ")}`}
                lang="pl"
                label="Odsłuchaj rolę"
                compact
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(["dev", "artist", "business", "recruiter"] as PerspectiveKey[]).map((key) => {
                const detail = stage.perspectives[key];
                const isActive = activePerspective === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActivePerspective(key)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors text-center ${
                      isActive
                        ? "border-indigo-500 bg-indigo-600 text-white"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-indigo-500/50"
                    }`}
                  >
                    {detail.roleLabel}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Layers className="h-4 w-4" />
                <span>Oczami: {activePerspectiveData.roleLabel}</span>
              </div>

              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {activePerspectiveData.headline}
              </h3>

              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {activePerspectiveData.summary}
              </p>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  Konkretne kroki do wykonania:
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {activePerspectiveData.actionSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 mt-0.5 tabular-nums">
                        0{i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400 mr-2">
                  Kluczowe pojęcia:
                </span>
                {activePerspectiveData.keyTerms.join(" · ")}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
