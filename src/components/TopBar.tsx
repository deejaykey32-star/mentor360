import { Flame, Layers, Menu, Moon, Sun } from "lucide-react";
import { CEFR_ORDER } from "../data/cefrCurriculum";
import type { AppSectionId, CefrLevel } from "../types/mentor";

export type AppView = AppSectionId;

interface TopBarProps {
  activeSection: AppSectionId;
  onSelectSection: (section: AppSectionId) => void;
  cefrLevel: CefrLevel;
  onChangeCefrLevel: (level: CefrLevel) => void;
  streakDays: number;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenSimulator: () => void;
  onToggleMobileNav: () => void;
}

export function TopBar({
  onSelectSection,
  cefrLevel,
  onChangeCefrLevel,
  streakDays,
  theme,
  onToggleTheme,
  onOpenSimulator,
  onToggleMobileNav,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-3 sm:px-6 py-2.5">
        {/* Left: Mobile Menu + Brand */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileNav}
            aria-label="Otwórz pełne menu sekcji"
            className="lg:hidden inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 h-10 w-10 text-slate-700 dark:text-slate-200 active:bg-slate-100 dark:active:bg-slate-800 shrink-0"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => onSelectSection("dashboard")}
            className="flex items-center gap-1 font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
          >
            <span className="text-indigo-600 dark:text-indigo-400">Mentor</span>
            <span className="text-emerald-600 dark:text-emerald-400">360°</span>
            <span className="hidden xl:inline text-slate-500 dark:text-slate-400 font-medium text-xs ml-1.5">
              English A1→C2
            </span>
          </button>
        </div>

        {/* Desktop Center (lg+ only so it never collides with brand on phones/tablets) */}
        <div
          role="group"
          aria-label="Wybierz poziom CEFR A1 do C2"
          className="hidden lg:flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 shrink-0"
        >
          {CEFR_ORDER.map((lvl) => {
            const active = lvl === cefrLevel;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => onChangeCefrLevel(lvl)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        {/* Right: Compact Level Select (< lg), Streak, Theme, Simulator */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Mobile & Tablet Compact CEFR Dropdown */}
          <label className="lg:hidden inline-flex items-center rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-2.5 h-10 sm:h-9">
            <span className="sr-only">Poziom CEFR</span>
            <select
              value={cefrLevel}
              onChange={(e) => onChangeCefrLevel(e.target.value as CefrLevel)}
              className="bg-transparent text-xs font-bold text-indigo-700 dark:text-indigo-300 focus:outline-none cursor-pointer"
            >
              {CEFR_ORDER.map((lvl) => (
                <option
                  key={lvl}
                  value={lvl}
                  className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  Poziom {lvl}
                </option>
              ))}
            </select>
          </label>

          {/* Mobile Streak Pill */}
          <span className="sm:hidden inline-flex items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2 h-10 text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums">
            <Flame className="h-3.5 w-3.5" />
            {streakDays}
          </span>

          {/* Quick Theme Toggle on Mobile */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Przełącz na tryb jasny" : "Przełącz na tryb ciemny"}
            className="sm:hidden inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 h-10 w-10 text-slate-700 dark:text-slate-200"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSimulator}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 h-10 sm:h-9 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <Layers className="h-3.5 w-3.5 sm:hidden" />
            <span className="hidden sm:inline">Symulator 360°</span>
            <span className="sm:hidden">360°</span>
          </button>
        </div>
      </div>
    </header>
  );
}
