import { useState } from "react";
import { ChevronDown, ChevronUp, Moon, Square, Sun, Volume2 } from "lucide-react";
import { CEFR_LEVELS } from "../data/cefrCurriculum";
import { type TtsVoice, useAiTts } from "../hooks/useAiTts";
import type { CefrLevel } from "../types/mentor";

interface WorkspaceToolbarProps {
  cefrLevel: CefrLevel;
  completedStagesCount: number;
  totalStagesCount: number;
  masteredWordsCount: number;
  targetWordsGoal: number;
  todayMinutes: number;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export function WorkspaceToolbar({
  cefrLevel,
  completedStagesCount,
  totalStagesCount,
  masteredWordsCount,
  targetWordsGoal,
  todayMinutes,
  theme,
  onToggleTheme,
}: WorkspaceToolbarProps) {
  const { activeId, stop, voice, setVoice, playbackRate, setPlaybackRate } = useAiTts();
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const levelMeta = CEFR_LEVELS[cefrLevel];

  const techPct = Math.round((completedStagesCount / Math.max(1, totalStagesCount)) * 100);
  const langPct = Math.min(100, Math.round((masteredWordsCount / Math.max(1, targetWordsGoal)) * 100));
  const dailyPct = Math.min(100, Math.round((todayMinutes / 30) * 100));

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/40">
      {/* Compact Mobile Summary Row (keeps smartphone viewport uncluttered!) */}
      <div className="sm:hidden flex items-center justify-between gap-2 px-3 py-2">
        <div className="flex items-center gap-2.5 min-w-0 text-[11px]">
          <span className="font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums whitespace-nowrap">
            {todayMinutes}/30′
          </span>
          <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-amber-500" style={{ width: `${dailyPct}%` }} />
          </div>
          <span className="text-slate-500 dark:text-slate-400 truncate">
            {masteredWordsCount} słów · {cefrLevel}→{levelMeta.nextLevel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activeId && (
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
            >
              <Square className="h-2.5 w-2.5 fill-current" />
              <span>Stop</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileExpanded((p) => !p)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300"
          >
            <Volume2 className="h-3 w-3 text-indigo-500" />
            <span>Lektor</span>
            {mobileExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
      </div>

      {/* Full Toolbar (Always shown on sm+, expandable on mobile) */}
      <div
        className={`${
          mobileExpanded ? "flex" : "hidden sm:flex"
        } mx-auto max-w-[1600px] flex-wrap items-center justify-between gap-3 sm:gap-4 px-3 sm:px-6 py-2.5 sm:py-2 border-t sm:border-t-0 border-slate-200/80 dark:border-slate-800/80`}
      >
        {/* Progress Bars: Daily 30m Circle + CEFR Vocab + Technical Stages */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-5 w-full sm:w-auto">
          <div className="min-w-[140px] flex-1 sm:flex-initial">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-medium text-slate-700 dark:text-slate-300">Cel dzienny</span>
              <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                {todayMinutes}/30 min ({dailyPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-amber-500 transition-[width] duration-300"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>

          <div className="min-w-[155px] flex-1 sm:flex-initial">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Słownictwo {cefrLevel} → {levelMeta.nextLevel}
              </span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {masteredWordsCount}/{targetWordsGoal} ({langPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-[width] duration-300"
                style={{ width: `${langPct}%` }}
              />
            </div>
          </div>

          <div className="min-w-[150px] hidden xl:block">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-medium text-slate-700 dark:text-slate-300">Akademia 7 Etapów</span>
              <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                {completedStagesCount}/{totalStagesCount} ({techPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-500 transition-[width] duration-300"
                style={{ width: `${techPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* AI TTS Controls + Dark/Light Mode Switch */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          {activeId && (
            <button
              type="button"
              onClick={stop}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap shrink-0"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>Zatrzymaj</span>
            </button>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 sm:py-1 flex-1 sm:flex-initial justify-between">
            <div className="flex items-center gap-1.5">
              <Volume2 className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
              <select
                aria-label="Głos lektora AI"
                value={voice}
                onChange={(e) => setVoice(e.target.value as TtsVoice)}
                className="bg-transparent text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none"
              >
                <option value="Kore" className="bg-white dark:bg-slate-900">Kore (Neutral)</option>
                <option value="Puck" className="bg-white dark:bg-slate-900">Puck (Energetic)</option>
                <option value="Zephyr" className="bg-white dark:bg-slate-900">Zephyr (Calm)</option>
                <option value="Charon" className="bg-white dark:bg-slate-900">Charon (Deep)</option>
                <option value="Fenrir" className="bg-white dark:bg-slate-900">Fenrir (Firm)</option>
              </select>
            </div>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
            <select
              aria-label="Tempo lektora AI"
              value={playbackRate}
              onChange={(e) => setPlaybackRate(Number(e.target.value))}
              className="bg-transparent font-mono text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value={0.75} className="bg-white dark:bg-slate-900">0.75x A1</option>
              <option value={0.85} className="bg-white dark:bg-slate-900">0.85x A2/B1</option>
              <option value={1} className="bg-white dark:bg-slate-900">1.0x B2</option>
              <option value={1.15} className="bg-white dark:bg-slate-900">1.15x C1/C2</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Przełącz na tryb jasny" : "Przełącz na tryb ciemny"}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Jasny</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-indigo-600" />
                <span>Ciemny</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
