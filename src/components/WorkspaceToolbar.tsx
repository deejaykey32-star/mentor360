import React from "react";
import { Moon, Square, Sun, Volume2 } from "lucide-react";
import { TtsVoice, useAiTts } from "../hooks/useAiTts";

interface WorkspaceToolbarProps {
  completedStagesCount: number;
  totalStagesCount: number;
  masteredWordsCount: number;
  targetWordsGoal: number;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export function WorkspaceToolbar({
  completedStagesCount,
  totalStagesCount,
  masteredWordsCount,
  targetWordsGoal,
  theme,
  onToggleTheme,
}: WorkspaceToolbarProps) {
  const { activeId, stop, voice, setVoice, playbackRate, setPlaybackRate } = useAiTts();

  const techPct = Math.round((completedStagesCount / Math.max(1, totalStagesCount)) * 100);
  const langPct = Math.min(100, Math.round((masteredWordsCount / Math.max(1, targetWordsGoal)) * 100));

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/40">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-2.5">
        {/* Progress Bars: Technical + English B1 -> B2 */}
        <div className="flex flex-wrap items-center gap-6">
          <div className="min-w-[190px]">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Postęp Techniczny</span>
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

          <div className="min-w-[205px]">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Angielski B1 → B2</span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {masteredWordsCount}/{targetWordsGoal} słów ({langPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-[width] duration-300"
                style={{ width: `${langPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* AI TTS Controls + Dark/Light Mode Switch */}
        <div className="flex flex-wrap items-center gap-3">
          {activeId && (
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap shrink-0"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>Zatrzymaj lektora</span>
            </button>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1">
            <Volume2 className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
            <label htmlFor="tts-voice-select" className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
              Lektor AI:
            </label>
            <select
              id="tts-voice-select"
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
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
            <select
              aria-label="Tempo lektora AI"
              value={playbackRate}
              onChange={(e) => setPlaybackRate(Number(e.target.value))}
              className="bg-transparent font-mono text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value={0.85} className="bg-white dark:bg-slate-900">0.85x B1</option>
              <option value={1} className="bg-white dark:bg-slate-900">1.0x</option>
              <option value={1.15} className="bg-white dark:bg-slate-900">1.15x</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Przełącz na tryb jasny" : "Przełącz na tryb ciemny"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Tryb jasny</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-indigo-600" />
                <span>Tryb ciemny</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
