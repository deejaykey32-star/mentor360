import { useEffect, useMemo, useState } from "react";
import {
  Brain,
  CheckCircle2,
  Download,
  LayoutGrid,
  RefreshCw,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { CEFR_VOCAB_BANK } from "../data/cefrCurriculum";
import { CEFR_LESSONS_PATH } from "../data/cefrLessons";
import { SpeakButton } from "../hooks/useAiTts";
import { getTodayIso } from "../hooks/useLearningProgress";
import { WordVisual } from "./VisualMnemonic";
import type {
  AppSectionId,
  CefrLevel,
  SavedVocabEntry,
  SrsCardProgress,
} from "../types/mentor";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface AndroidBridgeWindow extends Window {
  Mentor360Android?: {
    isAndroidApp?: () => boolean;
    requestPinWidget?: () => boolean;
    syncWidgetQueue?: (itemsJson: string) => void;
  };
}

export interface WidgetReviewEntry {
  id: string;
  kind: "topic" | "word";
  level: string;
  domain: string;
  title: string;
  phonetic: string;
  subtitle: string;
  exampleEn?: string;
  box: number; // 1..5 Ebbinghaus step
  nextReviewDate: string; // YYYY-MM-DD
  nextReviewEpochDay: number;
}

const EBBINGHAUS_DAYS = [1, 1, 3, 7, 14, 30];

export function buildEbbinghausWidgetQueue(
  cefrLevel: CefrLevel,
  completedLessonIds: string[],
  savedVocab: SavedVocabEntry[],
  srsMap: Record<string, SrsCardProgress>
): WidgetReviewEntry[] {
  const today = getTodayIso();
  const toEpochDay = (iso: string) =>
    Math.floor(new Date(`${iso}T12:00:00Z`).getTime() / 86_400_000);

  const items: WidgetReviewEntry[] = [];

  // 1. Completed lessons (przerobione tematy)
  for (const lessonId of completedLessonIds) {
    const lesson = CEFR_LESSONS_PATH.find((l) => l.id === lessonId);
    if (!lesson) continue;
    const srsId = `topic-${lesson.id}`;
    const srs = srsMap[srsId];
    const nextDate = srs?.nextReviewDate || today;
    items.push({
      id: srsId,
      kind: "topic",
      level: lesson.level,
      domain: lesson.domain,
      title: lesson.titlePl,
      phonetic: `Temat lekcji #${lesson.lessonNumber} · ${lesson.keyWords.slice(0, 2).map((k) => k.en).join(", ")}`,
      subtitle: `${lesson.hardSkillPl}`,
      exampleEn: lesson.sampleAnswerEn,
      box: srs?.box || 1,
      nextReviewDate: nextDate,
      nextReviewEpochDay: toEpochDay(nextDate),
    });
  }

  // 2. Saved & learned words (przerobione słowa)
  for (const w of savedVocab) {
    const srsId = `saved-${w.en.toLowerCase()}`;
    const srs = srsMap[srsId];
    const nextDate = srs?.nextReviewDate || today;
    items.push({
      id: srsId,
      kind: "word",
      level: w.level || cefrLevel,
      domain: w.domain || w.stageTitle,
      title: w.en,
      phonetic: w.phonetic || "",
      subtitle: w.pl,
      exampleEn: w.exampleEn,
      box: srs?.box || 1,
      nextReviewDate: nextDate,
      nextReviewEpochDay: toEpochDay(nextDate),
    });
  }

  // 3. Fallback starter cards from current CEFR level if user hasn't completed anything yet
  if (items.length === 0) {
    const starter = CEFR_VOCAB_BANK.filter((v) => v.level === cefrLevel).slice(0, 6);
    for (const v of starter) {
      const srs = srsMap[v.id];
      const nextDate = srs?.nextReviewDate || today;
      items.push({
        id: v.id,
        kind: "word",
        level: v.level,
        domain: v.domain,
        title: v.en,
        phonetic: v.phonetic,
        subtitle: v.pl,
        exampleEn: v.exampleEn,
        box: srs?.box || 1,
        nextReviewDate: nextDate,
        nextReviewEpochDay: toEpochDay(nextDate),
      });
    }
  }

  // Sort strictly by Ebbinghaus forgetting curve: due today first, lowest box first
  return items.sort((a, b) => {
    const aDue = a.nextReviewDate <= today ? 0 : 1;
    const bDue = b.nextReviewDate <= today ? 0 : 1;
    if (aDue !== bDue) return aDue - bDue;
    if (a.box !== b.box) return a.box - b.box;
    return a.nextReviewDate.localeCompare(b.nextReviewDate);
  });
}

interface MobileAppViewProps {
  cefrLevel: CefrLevel;
  completedLessonIds: string[];
  savedVocab: SavedVocabEntry[];
  srsMap: Record<string, SrsCardProgress>;
  onGradeCard: (wordId: string, remembered: boolean) => void;
  onSelectSection: (section: AppSectionId) => void;
}

const APK_DOWNLOAD_URL = "/downloads/mentor360-android.apk";

export function MobileAppView({
  cefrLevel,
  completedLessonIds,
  savedVocab,
  srsMap,
  onGradeCard,
  onSelectSection,
}: MobileAppViewProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);
  const [widgetIndex, setWidgetIndex] = useState(0);
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);

  const isNativeAndroid = Boolean((window as AndroidBridgeWindow).Mentor360Android?.isAndroidApp?.());
  const today = getTodayIso();

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setPwaInstalled(true));
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const reviewQueue = useMemo(
    () => buildEbbinghausWidgetQueue(cefrLevel, completedLessonIds, savedVocab, srsMap),
    [cefrLevel, completedLessonIds, savedVocab, srsMap]
  );

  const dueCount = useMemo(
    () => reviewQueue.filter((item) => item.nextReviewDate <= today).length,
    [reviewQueue, today]
  );

  const activeItem = reviewQueue[widgetIndex % Math.max(1, reviewQueue.length)];
  const currentInterval = EBBINGHAUS_DAYS[Math.min(5, Math.max(1, activeItem?.box || 1))];
  const hasPersonalProgress = completedLessonIds.length > 0 || savedVocab.length > 0;

  async function handleInstallPwa() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setPwaInstalled(true);
    }
    setDeferredPrompt(null);
  }

  function handlePinWidget() {
    const bridge = (window as AndroidBridgeWindow).Mentor360Android;
    if (bridge?.syncWidgetQueue) {
      bridge.syncWidgetQueue(JSON.stringify(reviewQueue));
    }
    if (bridge?.requestPinWidget) {
      const ok = bridge.requestPinWidget();
      setPinFeedback(
        ok
          ? "Zsynchronizowano krzywą pamięci i otwarto okno Androida — potwierdź dodanie widgetu Mentor 360° na pulpit!"
          : "Przytrzymaj puste miejsce na pulpicie telefonu → Widżety → Mentor 360°."
      );
      return;
    }
    setPinFeedback(
      "Zainstaluj pobrany plik mentor360-android.apk na telefonie Android, otwórz aplikację i kliknij ten przycisk — widget automatycznie wyświetli Twoje przerobione tematy i słowa według krzywej zapamiętywania (1d → 3d → 7d → 14d → 30d)."
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1040px] px-3 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Hero */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
        <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
          <Smartphone className="h-4 w-4" />
          <span>Android APK + Inteligentny Widget Krzywej Zapamiętywania</span>
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Pobierz Mentor 360° (.apk) i powtarzaj na pulpicie
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Widget pulpitu automatycznie pobiera <strong>Twoje przerobione tematy lekcji i zapisane słówka</strong>, planując powtórki zgodnie z <strong>krzywą zapamiętywania Ebbinghausa</strong> (interwały: <strong>1 dzień → 3 dni → 7 dni → 14 dni → 30 dni</strong>).
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: Direct Ready-to-Install Android APK */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                1. Gotowy instalator Android (.apk)
              </h2>
              {isNativeAndroid ? (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  Uruchomiono w APK ✓
                </span>
              ) : (
                <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  v1.1 · Krzywa pamięci
                </span>
              )}
            </div>

            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Automatyczna synchronizacja:</strong> każda ukończona lekcja i zapisane słówko trafiają do kolejki widgetu na pulpicie Androida.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Ocena prosto na pulpicie:</strong> przycisk <em>„Pamiętam ✓”</em> wydłuża odstęp (1d → 3d → 7d → 14d → 30d), a <em>„Powtórz (1d) ↻”</em> przywraca szybką powtórkę.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Darmowy Trener AI i 720 lekcji A1→C2</strong> z 7 filmami YouTube oraz obrazkami mnemotechnicznymi.</span>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <a
              href={APK_DOWNLOAD_URL}
              download="mentor360-android.apk"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition-colors shadow-sm"
            >
              <Download className="h-4 w-4" />
              <span>Pobierz gotowy plik Android (.apk)</span>
            </a>

            {deferredPrompt && !pwaInstalled ? (
              <button
                type="button"
                onClick={() => void handleInstallPwa()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
              >
                <Smartphone className="h-4 w-4" />
                <span>Lub zainstaluj lekką wersję PWA</span>
              </button>
            ) : pwaInstalled ? (
              <p className="text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Wersja PWA jest również zainstalowana ✓
              </p>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                Twoja kolejka widgetu: <strong>{completedLessonIds.length} tematów</strong> · <strong>{savedVocab.length} słówek</strong> · <strong>{dueCount} do powtórki dziś</strong>.
              </p>
            )}
          </div>
        </section>

        {/* Card 2: Interactive Ebbinghaus Forgetting-Curve Widget */}
        <section className="rounded-2xl border border-indigo-500/30 bg-white dark:bg-slate-900 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <LayoutGrid className="h-5 w-5 text-indigo-500" />
                <span>2. Widget Krzywej Zapamiętywania</span>
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
                <Brain className="h-3 w-3" />
                {dueCount} dziś
              </span>
            </div>

            {!hasPersonalProgress && (
              <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
                Podgląd startowy dla poziomu {cefrLevel}. Gdy ukończysz lekcje lub zapiszesz słówka, widget automatycznie wyświetli Twoje przerobione tematy i słowa!
              </p>
            )}

            {/* Live Widget Preview */}
            {activeItem && (
              <div className="rounded-2xl border border-indigo-500/60 bg-slate-950 text-white p-4 shadow-xl space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-indigo-400 truncate">
                    {activeItem.kind === "topic" ? "Przerobiony temat" : "Słówko"} · {activeItem.level} · Krok {activeItem.box}/5 ({currentInterval}d)
                  </span>
                  <SpeakButton
                    id={`widget-prev-${activeItem.id}`}
                    text={activeItem.exampleEn ? `${activeItem.title}. ${activeItem.exampleEn}` : activeItem.title}
                    lang="en"
                    label="EN"
                    compact
                  />
                </div>

                <div className="flex items-start gap-3">
                  <WordVisual word={activeItem.title} domain={activeItem.domain} size="md" />
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold text-white leading-snug">
                      {activeItem.title}
                    </p>
                    {activeItem.phonetic && (
                      <p className="font-mono text-xs text-slate-400 truncate">
                        {activeItem.phonetic}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm font-semibold text-emerald-400 mt-0.5">
                      [{activeItem.subtitle}]
                    </p>
                  </div>
                </div>

                {/* Ebbinghaus 5-step progress indicator */}
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                  {[1, 2, 3, 4, 5].map((step) => (
                    <span
                      key={step}
                      className={`flex-1 rounded py-0.5 text-center ${
                        step <= activeItem.box
                          ? "bg-emerald-500/25 text-emerald-300 font-bold"
                          : "bg-slate-800 text-slate-500"
                      }`}
                    >
                      {EBBINGHAUS_DAYS[step]}d
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onGradeCard(activeItem.id, false);
                      setWidgetIndex((i) => i + 1);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-semibold text-rose-300 transition-colors"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Powtórz (1d)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onGradeCard(activeItem.id, true);
                      setWidgetIndex((i) => i + 1);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Pamiętam ✓</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={handlePinWidget}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-500/50 bg-indigo-500/10 hover:bg-indigo-600 hover:text-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              <span>Dodaj widget na pulpit Androida</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectSection("srs-review")}
              className="w-full text-center text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Otwórz pełną sesję Powtórek SRS →
            </button>

            {pinFeedback && (
              <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-950/70 rounded-xl p-2.5">
                {pinFeedback}
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
