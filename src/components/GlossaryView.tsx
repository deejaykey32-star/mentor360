import React, { useMemo, useState } from "react";
import { BookOpen, Search, Trash2 } from "lucide-react";
import { SpeakButton } from "../hooks/useAiTts";
import { SavedVocabEntry } from "../types/mentor";

interface GlossaryViewProps {
  savedVocab: SavedVocabEntry[];
  onRemoveVocab: (id: string) => void;
}

export function GlossaryView({ savedVocab, onRemoveVocab }: GlossaryViewProps) {
  const [query, setQuery] = useState("");
  const [hideTranslations, setHideTranslations] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return savedVocab;
    return savedVocab.filter(
      (item) =>
        item.en.toLowerCase().includes(q) ||
        item.pl.toLowerCase().includes(q) ||
        item.stageTitle.toLowerCase().includes(q)
    );
  }, [savedVocab, query]);

  const readAllText = useMemo(() => {
    return filtered.map((w) => `${w.en}. ${w.exampleEn}`).join(" ");
  }, [filtered]);

  return (
    <main className="mx-auto max-w-[1200px] px-4 sm:px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Baza słownictwa B1 → B2
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Twój Słownik Tech &amp; Business English
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Wszystkie zwroty zapisane ze skryptów wideo, fiszek oraz wklejonych filmów YouTube.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {filtered.length > 0 && (
            <SpeakButton
              id="glossary-read-all"
              text={readAllText}
              lang="en"
              label="Odsłuchaj listę EN"
            />
          )}
          <button
            type="button"
            onClick={() => setHideTranslations((prev) => !prev)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500/60"
          >
            {hideTranslations ? "Pokaż tłumaczenia PL" : "Tryb powtórki (ukryj PL)"}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Szukaj po angielsku, po polsku lub po etapie..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-slate-400 mb-2" />
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Brak zapisanych słówek
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Klikaj słowa w skrypcie lekcji albo przycisk „Zapisz B1→B2” na fiszkach w Akademii.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {entry.en}
                      </h2>
                      {entry.phonetic && (
                        <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                          {entry.phonetic}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {entry.stageTitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <SpeakButton
                      id={`gloss-${entry.id}`}
                      text={`${entry.en}. ${entry.exampleEn}`}
                      lang="en"
                      label="EN"
                      compact
                    />
                    <button
                      type="button"
                      onClick={() => onRemoveVocab(entry.id)}
                      aria-label={`Usuń słowo ${entry.en}`}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {!hideTranslations ? (
                  <p className="mt-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    [{entry.pl}]
                  </p>
                ) : (
                  <p className="mt-2 text-xs italic text-slate-400">
                    (Tłumaczenie ukryte — sprawdź siebie przed odsłonięciem)
                  </p>
                )}

                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{entry.contextPl}</p>
              </div>

              <p className="border-t border-slate-200 dark:border-slate-800 pt-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                „{entry.exampleEn}”
              </p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
