import React from "react";

export type AppView = "academy" | "courses" | "glossary" | "mentor";

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenSimulator: () => void;
}

export function TopBar({ activeView, onSelectView, onOpenSimulator }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectView("academy")}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
        >
          360° Product Creator
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="flex items-center gap-5 sm:gap-7 overflow-x-auto">
          <button
            type="button"
            onClick={() => onSelectView("academy")}
            className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeView === "academy"
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            }`}
          >
            Akademia 7 Etapów
          </button>

          <button
            type="button"
            onClick={() => onSelectView("courses")}
            className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeView === "courses"
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            }`}
          >
            Kursy YouTube
          </button>

          <button
            type="button"
            onClick={() => onSelectView("glossary")}
            className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeView === "glossary"
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            }`}
          >
            Słownik B1→B2
          </button>

          <button
            type="button"
            onClick={() => onSelectView("mentor")}
            className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeView === "mentor"
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            }`}
          >
            Mentor AI
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenSimulator}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            Symulator Projektu
          </button>
        </div>
      </div>
    </header>
  );
}
