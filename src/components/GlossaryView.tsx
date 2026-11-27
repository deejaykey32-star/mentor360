import { useMemo, useState } from "react";
import { BookOpen, Check, Plus, Search, Trash2 } from "lucide-react";
import { CEFR_ORDER, CEFR_VOCAB_BANK } from "../data/cefrCurriculum";
import { SpeakButton } from "../hooks/useAiTts";
import { WordVisual } from "./VisualMnemonic";
import { CefrLevel, SavedVocabEntry, VocabItem } from "../types/mentor";

interface GlossaryViewProps {
  cefrLevel: CefrLevel;
  savedVocab: SavedVocabEntry[];
  savedWordSet: Set<string>;
  onSaveVocab: (item: VocabItem, stageTitle: string) => void;
  onRemoveVocab: (id: string) => void;
}

export function GlossaryView({
  cefrLevel,
  savedVocab,
  savedWordSet,
  onSaveVocab,
  onRemoveVocab,
}: GlossaryViewProps) {
  const [tab, setTab] = useState<"bank" | "saved">("bank");
  const [levelFilter, setLevelFilter] = useState<CefrLevel | "all">(cefrLevel);
  const [query, setQuery] = useState("");
  const [hideTranslations, setHideTranslations] = useState(false);

  const filteredBank = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CEFR_VOCAB_BANK.filter((item) => {
      if (levelFilter !== "all" && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.en.toLowerCase().includes(q) ||
        item.pl.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.contextPl.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, query]);

  const filteredSaved = useMemo(() => {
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
    const list = tab === "bank" ? filteredBank : filteredSaved;
    return list
      .slice(0, 12)
      .map((w) => `${w.en}. ${w.exampleEn}`)
      .join(" ");
  }, [tab, filteredBank, filteredSaved]);

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Baza słownictwa branżowego CEFR A1 → C2
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Słownik Tech, Gamedev &amp; Business English
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Przeglądaj pełną bazę A1–C2 z wymową Lektora AI lub powtarzaj własne zapisane zwroty.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {readAllText && (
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
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500/60"
          >
            {hideTranslations ? "Pokaż tłumaczenia PL" : "Tryb powtórki (ukryj PL)"}
          </button>
        </div>
      </div>

      {/* Mode Switch + Level Filter + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setTab("bank")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === "bank"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Baza branżowa A1–C2 ({CEFR_VOCAB_BANK.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("saved")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === "saved"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Moje zapisane ({savedVocab.length})
          </button>
        </div>

        <div className="relative flex-1 md:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Szukaj po angielsku, polsku lub branży..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {tab === "bank" && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setLevelFilter("all")}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold border whitespace-nowrap shrink-0 ${
              levelFilter === "all"
                ? "border-indigo-500 bg-indigo-600 text-white"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
            }`}
          >
            Wszystkie A1–C2
          </button>
          {CEFR_ORDER.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border whitespace-nowrap shrink-0 ${
                levelFilter === lvl
                  ? "border-indigo-500 bg-indigo-600 text-white"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      )}

      {/* Bank List */}
      {tab === "bank" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredBank.map((entry) => {
            const isSaved = savedWordSet.has(entry.en.toLowerCase());
            return (
              <article
                key={entry.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <WordVisual word={entry.en} domain={entry.domain} size="md" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                            {entry.level}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {entry.domain}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {entry.en}
                          </h2>
                          <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                            {entry.phonetic}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <SpeakButton
                        id={`bank-${entry.id}`}
                        text={`${entry.en}. ${entry.exampleEn}`}
                        lang="en"
                        label="EN"
                        compact
                      />
                      <button
                        type="button"
                        onClick={() => onSaveVocab(entry, `${entry.level} · ${entry.domain}`)}
                        disabled={isSaved}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                          isSaved
                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white"
                        }`}
                      >
                        {isSaved ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        <span>{isSaved ? "Zapisane" : "Zapisz"}</span>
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
            );
          })}
        </div>
      ) : filteredSaved.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-slate-400 mb-2" />
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Brak zapisanych słówek
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Zapisuj słówka z bazy A1–C2, skryptów lekcji albo fiszek w Akademii.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredSaved.map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    <WordVisual word={entry.en} domain={entry.domain} size="md" />
                    <div className="min-w-0">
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
