import React, { useState } from "react";
import { Check, Copy, Layers, Loader2, Sparkles, X } from "lucide-react";
import { SpeakButton } from "../hooks/useAiTts";
import { ProjectSimulatorState, StageLesson } from "../types/mentor";

interface ProjectSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  stages: StageLesson[];
  simulator: ProjectSimulatorState;
  onUpdateSimulator: (next: ProjectSimulatorState) => void;
}

export function ProjectSimulatorModal({
  isOpen,
  onClose,
  stages,
  simulator,
  onUpdateSimulator,
}: ProjectSimulatorModalProps) {
  const [activeStageNum, setActiveStageNum] = useState<number>(1);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentStage = stages.find((s) => s.stageNumber === activeStageNum) || stages[0];
  const currentOutput = simulator.stageOutputs[activeStageNum] || "";
  const completedCount = stages.filter((s) => Boolean(simulator.stageOutputs[s.stageNumber]?.trim())).length;

  async function handleGenerateStep() {
    if (!simulator.projectName.trim()) {
      setError("Wpisz najpierw nazwę swojego projektu (np. Neon Drift 3D lub TaskFlow).");
      return;
    }
    setError(null);
    setGenerating(true);

    const previousSummary = stages
      .filter((s) => s.stageNumber < activeStageNum && simulator.stageOutputs[s.stageNumber])
      .map((s) => `Etap ${s.stageNumber}: ${simulator.stageOutputs[s.stageNumber].slice(0, 350)}`)
      .join("\n");

    try {
      const res = await fetch("/api/mentor/simulator-step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName: simulator.projectName.trim(),
          projectType: simulator.projectType,
          targetAudience: simulator.targetAudience.trim(),
          stageNumber: activeStageNum,
          stageTitle: currentStage.title,
          previousSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Nie udało się wygenerować artefaktu dla etapu.");
      }
      onUpdateSimulator({
        ...simulator,
        stageOutputs: {
          ...simulator.stageOutputs,
          [activeStageNum]: data.output || "",
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Błąd generatora Symulatora.");
    } finally {
      setGenerating(false);
    }
  }

  function handleCopyOutput() {
    if (!currentOutput) return;
    navigator.clipboard.writeText(currentOutput).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interaktywny Symulator Projektu 360"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-6"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-500" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Interaktywny Symulator Projektu (7 Etapów)
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Przeprowadź własną grę lub aplikację od briefu klienta i .gitignore aż po gotowy wpis do Portfolio i CV.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {completedCount}/7 etapów gotowych
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Zamknij Symulator Projektu"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Project Definition Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-5 py-3.5">
          <div>
            <label htmlFor="sim-name" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Nazwa Twojego projektu
            </label>
            <input
              id="sim-name"
              type="text"
              value={simulator.projectName}
              onChange={(e) => onUpdateSimulator({ ...simulator, projectName: e.target.value })}
              placeholder="np. Neon Drift 3D / FinBuddy"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="sim-type" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Typ produktu
            </label>
            <select
              id="sim-type"
              value={simulator.projectType}
              onChange={(e) =>
                onUpdateSimulator({
                  ...simulator,
                  projectType: e.target.value as ProjectSimulatorState["projectType"],
                })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="Gra 2D/3D">Gra 2D/3D (Web / Mobile / PC)</option>
              <option value="Aplikacja Web/SaaS">Aplikacja Web / SaaS z AI</option>
              <option value="Aplikacja Mobilna / Desktop">Aplikacja Mobilna / Desktop</option>
            </select>
          </div>

          <div>
            <label htmlFor="sim-audience" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Klient lub grupa docelowa
            </label>
            <input
              id="sim-audience"
              type="text"
              value={simulator.targetAudience}
              onChange={(e) => onUpdateSimulator({ ...simulator, targetAudience: e.target.value })}
              placeholder="np. Gracze indie / Małe agencje"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Body: 7 Steps Rail + Active Artifact Output */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-[240px_1fr]">
          <div className="border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 p-3 space-y-1.5 bg-slate-50/50 dark:bg-slate-950/30">
            {stages.map((s) => {
              const hasOutput = Boolean(simulator.stageOutputs[s.stageNumber]?.trim());
              const isSelected = activeStageNum === s.stageNumber;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveStageNum(s.stageNumber)}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                    isSelected
                      ? "bg-indigo-600 text-white"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono mr-1.5 tabular-nums">{s.stageNumber}.</span>
                    {s.shortTitle}
                  </span>
                  {hasOutput && (
                    <Check className={`h-3.5 w-3.5 shrink-0 ${isSelected ? "text-white" : "text-emerald-500"}`} />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Etap {currentStage.stageNumber} Symulatora
                </p>
                <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {currentStage.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {currentOutput && (
                  <>
                    <SpeakButton
                      id={`sim-tts-${activeStageNum}`}
                      text={currentOutput}
                      lang="auto"
                      label="Odsłuchaj wynik"
                      compact
                    />
                    <button
                      type="button"
                      onClick={handleCopyOutput}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? "Skopiowano" : "Kopiuj"}</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleGenerateStep}
                  disabled={generating}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white transition-colors"
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Generuję artefakt...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {activeStageNum === 7
                          ? "Generuj Case Study + CV XYZ"
                          : `Wygeneruj Etap ${activeStageNum} z AI`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}

            <textarea
              rows={12}
              value={currentOutput}
              onChange={(e) =>
                onUpdateSimulator({
                  ...simulator,
                  stageOutputs: {
                    ...simulator.stageOutputs,
                    [activeStageNum]: e.target.value,
                  },
                })
              }
              placeholder={`Kliknij "Wygeneruj Etap ${activeStageNum} z AI", aby utworzyć gotowy dokument dla "${simulator.projectName || "Twojego projektu"}" — lub wpisz własne notatki...`}
              className="w-full flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs sm:text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
