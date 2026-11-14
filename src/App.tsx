import React, { useEffect, useMemo, useState } from "react";
import { Layers } from "lucide-react";
import { CoursesCatalogView } from "./components/CoursesCatalogView";
import { GlossaryView } from "./components/GlossaryView";
import { MentorChatView } from "./components/MentorChatView";
import { ProjectSimulatorModal } from "./components/ProjectSimulatorModal";
import { StageNavRail } from "./components/StageNavRail";
import { AppView, TopBar } from "./components/TopBar";
import { TrainerWorkshopPane } from "./components/TrainerWorkshopPane";
import { VideoTranscriptPane } from "./components/VideoTranscriptPane";
import { WorkspaceToolbar } from "./components/WorkspaceToolbar";
import { STAGES_CURRICULUM } from "./data/curriculum";
import { YoutubeCourseItem } from "./data/youtubeCourses";
import { AiTtsProvider } from "./hooks/useAiTts";
import {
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

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    return saved === "light" ? "light" : "dark";
  });

  const [activeView, setActiveView] = useState<AppView>("academy");
  const [activeStageId, setActiveStageId] = useState<string>(STAGES_CURRICULUM[0].id);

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
        },
        ...prev,
      ];
    });
  }

  function handleRemoveVocab(id: string) {
    setSavedVocab((prev) => prev.filter((item) => item.id !== id));
  }

  function handleToggleStageComplete(stageId: string) {
    setCompletedStages((prev) =>
      prev.includes(stageId) ? prev.filter((id) => id !== stageId) : [...prev, stageId]
    );
  }

  function handleLaunchCourseInAcademy(course: YoutubeCourseItem) {
    const targetStage =
      STAGES_CURRICULUM.find((s) => s.stageNumber === course.stageNumber) ||
      STAGES_CURRICULUM[0];
    setActiveStageId(targetStage.id);
    setSelectedCourseByStage((prev) => ({ ...prev, [targetStage.id]: course.id }));
    setYtAnalysesByStage((prev) => ({ ...prev, [targetStage.id]: null }));
    setActiveView("academy");
  }

  const simulatorDoneCount = STAGES_CURRICULUM.filter((s) =>
    Boolean(simulator.stageOutputs[s.stageNumber]?.trim())
  ).length;

  return (
    <AiTtsProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <TopBar
          activeView={activeView}
          onSelectView={setActiveView}
          onOpenSimulator={() => setSimulatorOpen(true)}
        />

        <WorkspaceToolbar
          completedStagesCount={completedStages.length}
          totalStagesCount={STAGES_CURRICULUM.length}
          masteredWordsCount={savedVocab.length}
          targetWordsGoal={35}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        />

        {activeView === "academy" && (
          <>
            <StageNavRail
              stages={STAGES_CURRICULUM}
              activeStageId={activeStageId}
              completedStages={completedStages}
              onSelectStage={setActiveStageId}
            />

            <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Video, Lesson Settings (YT + Transcript), Interactive Script */}
                <div className="lg:col-span-6">
                  <VideoTranscriptPane
                    stage={activeStage}
                    ytAnalysis={ytAnalysesByStage[activeStage.id] || null}
                    onApplyYtAnalysis={(analysis) =>
                      setYtAnalysesByStage((prev) => ({ ...prev, [activeStage.id]: analysis }))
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

                {/* Right Column: Tab A (B1 Trainer), Tab B (Prompt Studio), Tab C (360° Perspectives) */}
                <div className="lg:col-span-6">
                  <TrainerWorkshopPane
                    stage={activeStage}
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

        {activeView === "courses" && (
          <div className="flex-1">
            <CoursesCatalogView onLaunchCourseInAcademy={handleLaunchCourseInAcademy} />
          </div>
        )}

        {activeView === "glossary" && (
          <div className="flex-1">
            <GlossaryView savedVocab={savedVocab} onRemoveVocab={handleRemoveVocab} />
          </div>
        )}

        {activeView === "mentor" && (
          <div className="flex-1">
            <MentorChatView activeStageTitle={`Etap ${activeStage.stageNumber}: ${activeStage.title}`} />
          </div>
        )}

        {/* Compact Bottom Project Simulator Bar */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                <Layers className="h-4 w-4 text-indigo-500" />
                <span>Twój Projekt w Symulatorze:</span>
              </span>
              <span className="font-medium text-indigo-600 dark:text-indigo-400">
                {simulator.projectName || "Nowy projekt"}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">{simulator.projectType}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {simulatorDoneCount}/7 etapów wygenerowanych
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSimulatorOpen(true)}
              className="rounded-lg border border-indigo-500/50 bg-indigo-500/10 hover:bg-indigo-600 hover:text-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 transition-colors whitespace-nowrap"
            >
              Przejdź do Symulatora (Brief → GitHub → Portfolio i CV)
            </button>
          </div>
        </footer>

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
