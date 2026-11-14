import React from "react";
import { Check } from "lucide-react";
import { StageLesson } from "../types/mentor";

interface StageNavRailProps {
  stages: StageLesson[];
  activeStageId: string;
  completedStages: string[];
  onSelectStage: (stageId: string) => void;
}

export function StageNavRail({
  stages,
  activeStageId,
  completedStages,
  onSelectStage,
}: StageNavRailProps) {
  return (
    <nav
      aria-label="Ścieżka 7 Etapów Cyklu Życia Projektu"
      className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {stages.map((stage) => {
            const isActive = stage.id === activeStageId;
            const isDone = completedStages.includes(stage.id);
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectStage(stage.id)}
                className={`group flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isActive
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-200"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded text-[11px] font-mono font-semibold tabular-nums ${
                    isDone
                      ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                      : isActive
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : stage.stageNumber}
                </span>
                <span className="text-xs sm:text-sm font-medium">{stage.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
