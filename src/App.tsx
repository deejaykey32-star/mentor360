import { useEffect, useMemo, useState } from "react";
import { Check, Layers, Timer, X } from "lucide-react";
import { CefrCourseView } from "./components/CefrCourseView";
import { CoursesCatalogView } from "./components/CoursesCatalogView";
import { DashboardView } from "./components/DashboardView";
import { FiveSentencesView } from "./components/FiveSentencesView";
import { GlossaryView } from "./components/GlossaryView";
import { MentorChatView } from "./components/MentorChatView";
import { buildEbbinghausWidgetQueue, MobileAppView } from "./components/MobileAppView";
import { MobileBottomNav } from "./components/MobileBottomNav";
import { ProjectSimulatorModal } from "./components/ProjectSimulatorModal";
import { ShadowingView } from "./components/ShadowingView";
import { SidebarNav } from "./components/SidebarNav";
import { SrsReviewView } from "./components/SrsReviewView";
import { StageNavRail } from "./components/StageNavRail";
import { TopBar } from "./components/TopBar";
import { TrainerWorkshopPane } from "./components/TrainerWorkshopPane";
import { VideoTranscriptPane } from "./components/VideoTranscriptPane";
import { WorkspaceToolbar } from "./components/WorkspaceToolbar";
import { STAGES_CURRICULUM } from "./data/curriculum";
import { YoutubeCourseItem } from "./data/youtubeCourses";
import { AiTtsProvider } from "./hooks/useAiTts";
import { useLearningProgress } from "./hooks/useLearningProgress";
import {
  AppSectionId,
  CircleStepDef,
  ProjectSimulatorState,
  SavedVocabEntry,
  VocabItem,
  YouTubeTranscriptAnalysis,
} from "./types/mentor";

const STORAGE_KEYS = {
  THEME: "mentor360_theme",
  COMPLETED_STAGES: "mentor360_completed_stages",
  SAVED_VOCAB: "mentor360_saved_vocab",
  SIMULATOR: "mentor360_project_simulator",
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    return saved === "light" ? "light" : "dark";
  });

  const [activeSection, setActiveSection] = useState<AppSectionId>(() => {
    const params = new URLSearchParams(window.location.search);
    const sec = params.get("section") as AppSectionId | null;
    const allowed: AppSectionId[] = [
      "dashboard",
      "cefr-course",
      "circle",
      "academy",
      "shadowing",
      "three-listen",
      "srs-review",
      "glossary",
      "grammar",
      "five-sentences",
      "courses",
      "mentor",
      "mobile-app",
    ];
    return sec && allowed.includes(sec) ? sec : "dashboard";
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeStageId, setActiveStageId] = useState<string>(STAGES_CURRICULUM[0].id);

  const {
    cefrLevel,
    setCefrLevel,
    todayActivity,
    streakDays,
    totalXp,
    srsMap,
    masteredSrsCount,
    completedGrammarIds,
    completedLessonIds,
    logActivity,
    gradeSrsCard,
    markGrammarCompleted,
    toggleLessonCompleted,
  } = useLearningProgress();

  // Floating 30-minute Circle step timer (LangEduDei style)
  const [activeTimer, setActiveTimer] = useState<{
    step: CircleStepDef;
    secondsLeft: number;
  } | null>(null);

  const [completedStages, setCompletedStages] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.COMPLETED_STAGES, [])
  );
  const [savedVocab, setSavedVocab] = useState<SavedVocabEntry[]>(() =>
    loadJson<SavedVocabEntry[]>(STORAGE_KEYS.SAVED_VOCAB, [])
  );
  const [ytAnalysesByStage, setYtAnalysesByStage] = useState<
    Record<string, YouTubeTranscriptAnalysis | null>
  >({});
  const [selectedCourseByStage, setSelectedCourseByStage] = useState<
    Record<string, string | null>
  >({});

  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [simulator, setSimulator] = useState<ProjectSimulatorState>(() =>
    loadJson<ProjectSimulatorState>(STORAGE_KEYS.SIMULATOR, {
      projectName: "Neon Drift 3D",
      projectType: "Gra 2D/3D",
      targetAudience: "Gracze desktopowi i przeglądarkowi",
      stageOutputs: {},
    })
  );

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMPLETED_STAGES, JSON.stringify(completedStages));
  }, [completedStages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SAVED_VOCAB, JSON.stringify(savedVocab));
  }, [savedVocab]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SIMULATOR, JSON.stringify(simulator));
  }, [simulator]);

  // Automatically sync completed topics & SRS words (Ebbinghaus forgetting curve) to the native Android Home Screen Widget
  useEffect(() => {
    const bridge = (
      window as unknown as {
        Mentor360Android?: { syncWidgetQueue?: (itemsJson: string) => void };
      }
    ).Mentor360Android;
    if (!bridge?.syncWidgetQueue) return;
    const queue = buildEbbinghausWidgetQueue(
      cefrLevel,
      completedLessonIds,
      savedVocab,
      srsMap
    );
    bridge.syncWidgetQueue(JSON.stringify(queue));
  }, [cefrLevel, completedLessonIds, savedVocab, srsMap]);

  // Countdown tick for the 30-min circle step timer
  useEffect(() => {
    if (!activeTimer) return;
    const id = window.setInterval(() => {
      setActiveTimer((prev) => {
        if (!prev) return null;
        if (prev.secondsLeft <= 1) {
          logActivity({
            minutes: prev.step.minutes,
            xp: 15,
            circleStep: prev.step.id,
          });
          return null;
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTimer, logActivity]);

  function handleStartCircleStep(step: CircleStepDef) {
    setActiveTimer({ step, secondsLeft: step.minutes * 60 });
    setActiveSection(step.targetSection);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCompleteTimerEarly() {
    if (!activeTimer) return;
    const elapsedMin = Math.max(
      1,
      Math.round((activeTimer.step.minutes * 60 - activeTimer.secondsLeft) / 60)
    );
    logActivity({
      minutes: elapsedMin,
      xp: 15,
      circleStep: activeTimer.step.id,
    });
    setActiveTimer(null);
  }

  const activeStage = useMemo(
    () => STAGES_CURRICULUM.find((s) => s.id === activeStageId) || STAGES_CURRICULUM[0],
    [activeStageId]
  );

  const savedWordSet = useMemo(
    () => new Set(savedVocab.map((w) => w.en.toLowerCase())),
    [savedVocab]
  );

  function handleSaveVocab(item: VocabItem, stageTitle: string) {
    setSavedVocab((prev) => {
      if (prev.some((w) => w.en.toLowerCase() === item.en.toLowerCase())) return prev;
      logActivity({ xp: 3 });
      return [
        {
          id: `${item.en.toLowerCase()}-${Date.now()}`,
          en: item.en,
          pl: item.pl,
          phonetic: item.phonetic,
          contextPl: item.contextPl,
          exampleEn: item.exampleEn,
          stageTitle,
          savedAt: new Date().toISOString(),
          level: item.level || cefrLevel,
          domain: item.domain,
        },
        ...prev,
      ];
    });
  }

  function handleRemoveVocab(id: string) {
    setSavedVocab((prev) => prev.filter((item) => item.id !== id));
  }

  function handleToggleStageComplete(stageId: string) {
    setCompletedStages((prev) => {
      const exists = prev.includes(stageId);
      if (!exists) logActivity({ xp: 20, minutes: 5 });
      return exists ? prev.filter((id) => id !== stageId) : [...prev, stageId];
    });
  }

  function handleLaunchCourseInAcademy(course: YoutubeCourseItem) {
    const targetStage =
      STAGES_CURRICULUM.find((s) => s.stageNumber === course.stageNumber) ||
      STAGES_CURRICULUM[0];
    setActiveStageId(targetStage.id);
    setSelectedCourseByStage((prev) => ({ ...prev, [targetStage.id]: course.id }));
    setYtAnalysesByStage((prev) => ({ ...prev, [targetStage.id]: null }));
    setActiveSection("academy");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSelectSection(section: AppSectionId) {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const simulatorDoneCount = STAGES_CURRICULUM.filter((s) =>
    Boolean(simulator.stageOutputs[s.stageNumber]?.trim())
  ).length;

  const totalMasteredWords = savedVocab.length + masteredSrsCount;

  return (
    <AiTtsProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <TopBar
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          cefrLevel={cefrLevel}
          onChangeCefrLevel={setCefrLevel}
          streakDays={streakDays}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
          onOpenSimulator={() => setSimulatorOpen(true)}
          onToggleMobileNav={() => setMobileNavOpen((prev) => !prev)}
        />

        <WorkspaceToolbar
          cefrLevel={cefrLevel}
          completedStagesCount={completedStages.length}
          totalStagesCount={STAGES_CURRICULUM.length}
          masteredWordsCount={totalMasteredWords}
          targetWordsGoal={48}
          todayMinutes={todayActivity.minutes}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        />

        {/* Main App Body: Sidebar + Active Section */}
        <div className="flex flex-1 min-w-0">
          <SidebarNav
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
            cefrLevel={cefrLevel}
            streakDays={streakDays}
            circleDoneCount={todayActivity.circleSteps.length}
            totalXp={totalXp}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
          />

          <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
            {(activeSection === "dashboard" || activeSection === "circle") && (
              <DashboardView
                mode={activeSection}
                cefrLevel={cefrLevel}
                onChangeCefrLevel={setCefrLevel}
                onSelectSection={handleSelectSection}
                streakDays={streakDays}
                totalXp={totalXp}
                todayMinutes={todayActivity.minutes}
                completedCircleSteps={todayActivity.circleSteps}
                activeCircleStepId={activeTimer?.step.id || null}
                onStartCircleStep={handleStartCircleStep}
                masteredWordsCount={totalMasteredWords}
                completedStagesCount={completedStages.length}
                completedLessonIds={completedLessonIds}
              />
            )}

            {(activeSection === "cefr-course" || activeSection === "grammar") && (
              <CefrCourseView
                initialTab={activeSection === "grammar" ? "grammar" : "lessons"}
                cefrLevel={cefrLevel}
                onChangeCefrLevel={setCefrLevel}
                savedWordSet={savedWordSet}
                onSaveVocab={handleSaveVocab}
                completedGrammarIds={completedGrammarIds}
                onMarkGrammarCompleted={markGrammarCompleted}
                completedLessonIds={completedLessonIds}
                onToggleLessonCompleted={toggleLessonCompleted}
              />
            )}

            {(activeSection === "shadowing" || activeSection === "three-listen") && (
              <ShadowingView
                mode={activeSection}
                cefrLevel={cefrLevel}
                onChangeCefrLevel={setCefrLevel}
                onLogPractice={(xp, minutes) => logActivity({ xp, minutes })}
              />
            )}

            {activeSection === "srs-review" && (
              <SrsReviewView
                cefrLevel={cefrLevel}
                savedVocab={savedVocab}
                srsMap={srsMap}
                onGradeCard={gradeSrsCard}
              />
            )}

            {activeSection === "five-sentences" && (
              <FiveSentencesView
                cefrLevel={cefrLevel}
                onChangeCefrLevel={setCefrLevel}
                onLogSentences={(count) =>
                  logActivity({ xp: count * 4, minutes: 3, sentencesWritten: count })
                }
              />
            )}

            {activeSection === "academy" && (
              <>
                <StageNavRail
                  stages={STAGES_CURRICULUM}
                  activeStageId={activeStageId}
                  completedStages={completedStages}
                  onSelectStage={setActiveStageId}
                />

                <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 sm:px-6 py-5 sm:py-6">
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                    <div className="xl:col-span-6">
                      <VideoTranscriptPane
                        stage={activeStage}
                        cefrLevel={cefrLevel}
                        ytAnalysis={ytAnalysesByStage[activeStage.id] || null}
                        onApplyYtAnalysis={(analysis) =>
                          setYtAnalysesByStage((prev) => ({
                            ...prev,
                            [activeStage.id]: analysis,
                          }))
                        }
                        onSaveVocab={handleSaveVocab}
                        savedWordSet={savedWordSet}
                        selectedCourseId={selectedCourseByStage[activeStage.id] || null}
                        onSelectCourse={(courseId) =>
                          setSelectedCourseByStage((prev) => ({
                            ...prev,
                            [activeStage.id]: courseId,
                          }))
                        }
                      />
                    </div>

                    <div className="xl:col-span-6">
                      <TrainerWorkshopPane
                        stage={activeStage}
                        cefrLevel={cefrLevel}
                        ytAnalysis={ytAnalysesByStage[activeStage.id] || null}
                        savedWordSet={savedWordSet}
                        onSaveVocab={handleSaveVocab}
                        onMarkStageCompleted={handleToggleStageComplete}
                        isStageCompleted={completedStages.includes(activeStage.id)}
                      />
                    </div>
                  </div>
                </main>
              </>
            )}

            {activeSection === "courses" && (
              <div className="flex-1">
                <CoursesCatalogView onLaunchCourseInAcademy={handleLaunchCourseInAcademy} />
              </div>
            )}

            {activeSection === "glossary" && (
              <div className="flex-1">
                <GlossaryView
                  cefrLevel={cefrLevel}
                  savedVocab={savedVocab}
                  savedWordSet={savedWordSet}
                  onSaveVocab={handleSaveVocab}
                  onRemoveVocab={handleRemoveVocab}
                />
              </div>
            )}

            {activeSection === "mentor" && (
              <div className="flex-1">
                <MentorChatView
                  cefrLevel={cefrLevel}
                  activeStageTitle={`Poziom ${cefrLevel} · Etap ${activeStage.stageNumber}: ${activeStage.title}`}
                />
              </div>
            )}

            {activeSection === "mobile-app" && (
              <div className="flex-1">
                <MobileAppView
                  cefrLevel={cefrLevel}
                  completedLessonIds={completedLessonIds}
                  savedVocab={savedVocab}
                  srsMap={srsMap}
                  onGradeCard={gradeSrsCard}
                  onSelectSection={handleSelectSection}
                />
              </div>
            )}

            {/* Compact Bottom Project Simulator Bar */}
            <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90">
              <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                    <Layers className="h-4 w-4 text-indigo-500" />
                    <span>Symulator 360°:</span>
                  </span>
                  <span className="font-medium text-indigo-600 dark:text-indigo-400">
                    {simulator.projectName || "Nowy projekt"}
                  </span>
                  <span aria-hidden="true" className="text-slate-400 hidden sm:inline">·</span>
                  <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                    {simulatorDoneCount}/7 etapów
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSimulatorOpen(true)}
                  className="rounded-lg border border-indigo-500/50 bg-indigo-500/10 hover:bg-indigo-600 hover:text-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 transition-colors whitespace-nowrap"
                >
                  Otwórz Symulator (Brief → Portfolio i CV)
                </button>
              </div>
            </footer>
          </div>
        </div>

        {/* Floating 30-Min Circle Timer Widget (sits above MobileBottomNav on phones) */}
        {activeTimer && (
          <div className="fixed bottom-20 lg:bottom-5 right-3 sm:right-5 z-40 flex items-center gap-2.5 rounded-2xl border border-indigo-500/50 bg-slate-900/95 text-white shadow-2xl backdrop-blur-md px-3.5 py-2.5">
            <Timer className="h-4 w-4 text-amber-400 shrink-0" />
            <div className="text-xs leading-tight">
              <p className="font-semibold max-w-[130px] sm:max-w-none truncate">
                {activeTimer.step.titlePl}
              </p>
              <p className="font-mono text-amber-300 font-bold tabular-nums">
                {formatTimer(activeTimer.secondsLeft)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCompleteTimerEarly}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1.5 text-xs font-semibold text-white"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Gotowe</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTimer(null)}
              aria-label="Zatrzymaj minutnik"
              className="rounded-lg p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Smartphone Thumb-Friendly Bottom Navigation Bar */}
        <MobileBottomNav
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          onOpenMoreMenu={() => setMobileNavOpen(true)}
        />

        <ProjectSimulatorModal
          isOpen={simulatorOpen}
          onClose={() => setSimulatorOpen(false)}
          stages={STAGES_CURRICULUM}
          simulator={simulator}
          onUpdateSimulator={setSimulator}
        />
      </div>
    </AiTtsProvider>
  );
}
