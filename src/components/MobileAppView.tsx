import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  FolderArchive,
  LayoutGrid,
  RefreshCw,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { CEFR_VOCAB_BANK } from "../data/cefrCurriculum";
import { SpeakButton } from "../hooks/useAiTts";
import type { AppSectionId, CefrLevel } from "../types/mentor";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface AndroidBridgeWindow extends Window {
  Mentor360Android?: {
    isAndroidApp?: () => boolean;
    requestPinWidget?: () => boolean;
  };
}

interface MobileAppViewProps {
  cefrLevel: CefrLevel;
  onSelectSection: (section: AppSectionId) => void;
}

const LOCAL_APK_PATH = "/downloads/mentor360-android.apk";
const ANDROID_SOURCE_ZIP_PATH = "/downloads/mentor360-android-source.zip";

export function MobileAppView({ cefrLevel, onSelectSection }: MobileAppViewProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);
  const [apkAvailable, setApkAvailable] = useState<boolean>(false);
  const [widgetIndex, setWidgetIndex] = useState(0);
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);

  const isNativeAndroid = Boolean((window as AndroidBridgeWindow).Mentor360Android?.isAndroidApp?.());

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setPwaInstalled(true));

    // Verify if compiled binary APK is hosted at /downloads/mentor360-android.apk (avoiding 404s)
    fetch(LOCAL_APK_PATH, { method: "HEAD" })
      .then((res) => {
        const ct = res.headers.get("content-type") || "";
        setApkAvailable(res.ok && !ct.includes("text/html"));
      })
      .catch(() => setApkAvailable(false));

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const widgetWords = useMemo(() => {
    const forLevel = CEFR_VOCAB_BANK.filter((v) => v.level === cefrLevel);
    return forLevel.length > 0 ? forLevel : CEFR_VOCAB_BANK;
  }, [cefrLevel]);

  const activeWord = widgetWords[widgetIndex % widgetWords.length];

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
    if (bridge?.requestPinWidget) {
      const ok = bridge.requestPinWidget();
      setPinFeedback(
        ok
          ? "Otwarto systemowe okno Androida — potwierdź dodanie widgetu Mentor 360° na pulpit!"
          : "Przytrzymaj puste miejsce na pulpicie telefonu → Widżety → Mentor 360°."
      );
      return;
    }
    setPinFeedback(
      "Natywny widget pulpitu (4×2) działa po zainstalowaniu skompilowanego pliku APK na Androidzie — po instalacji kliknij ten przycisk w aplikacji albo przytrzymaj pulpit telefonu → Widżety → Mentor 360°."
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1040px] px-3 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Hero */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
        <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
          <Smartphone className="h-4 w-4" />
          <span>Wersja Mobilna · PWA (natychmiast) + Projekt Android APK z Widgetem</span>
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Mentor 360° na smartfona (APK i Widget pulpitu)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Zainstaluj aplikację natychmiast na ekranie głównym (PWA) lub pobierz gotowy projekt Android z natywnym widgetem 4×2 na pulpit.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: PWA Install + APK / Android Studio ZIP Download */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                1. Instalacja na telefonie i pakiet Android
              </h2>
              {isNativeAndroid && (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  Uruchomiono w APK ✓
                </span>
              )}
            </div>

            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>PWA (działa od razu):</strong> pełnoekranowa ikona na Androidzie i iOS, 720 lekcji A1→C2, 7 filmów YouTube na lekcję i Trener AI.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Natywny Android (`android-app/`):</strong> gotowy kod Kotlin + natywny <strong>Widget 4×2 na pulpit</strong> + mikrofon dla Trenera AI.</span>
              </li>
            </ul>

            {!apkAvailable && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Binarny plik <code>mentor360-android.apk</code> wymaga jednorazowej kompilacji w <strong>GitHub Actions</strong> (<code>.github/workflows/build-apk.yml</code>) lub w <strong>Android Studio</strong>. Poniżej możesz pobrać kompletny, działający pakiet projektu Android (ZIP) lub zainstalować wersję PWA od razu.
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            {apkAvailable ? (
              <a
                href={LOCAL_APK_PATH}
                download="mentor360-android.apk"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Pobierz gotowy plik Android (.apk)</span>
              </a>
            ) : (
              <a
                href={ANDROID_SOURCE_ZIP_PATH}
                download="mentor360-android-source.zip"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition-colors"
              >
                <FolderArchive className="h-4 w-4" />
                <span>Pobierz projekt Android z Widgetem (.zip)</span>
              </a>
            )}

            {deferredPrompt && !pwaInstalled ? (
              <button
                type="button"
                onClick={() => void handleInstallPwa()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
              >
                <Smartphone className="h-4 w-4" />
                <span>Zainstaluj teraz jako aplikację na telefonie (PWA)</span>
              </button>
            ) : pwaInstalled ? (
              <p className="text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Aplikacja PWA jest już zainstalowana na ekranie głównym ✓
              </p>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                Instalacja na telefonie teraz: menu przeglądarki (⋮ w Chrome / Udostępnij w Safari) → <strong>„Dodaj do ekranu głównego”</strong>.
              </p>
            )}
          </div>
        </section>

        {/* Card 2: Interactive Home Screen Widget Preview & Pin Button */}
        <section className="rounded-2xl border border-indigo-500/30 bg-white dark:bg-slate-900 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <LayoutGrid className="h-5 w-5 text-indigo-500" />
              <span>2. Widget na pulpit urządzenia (Podgląd 4×2)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tak wygląda widget Mentor 360° na ekranie głównym telefonu. Przełączaj słówka branżowe prosto z pulpitu lub wejdź jednym stuknięciem do powtórek SRS.
            </p>

            {/* Live Widget Preview */}
            <div className="rounded-2xl border border-indigo-500/60 bg-slate-950 text-white p-4 shadow-xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-indigo-400">
                  Mentor 360° · {activeWord.level} · {activeWord.domain}
                </span>
                <SpeakButton
                  id={`widget-prev-${activeWord.id}`}
                  text={`${activeWord.en}. ${activeWord.exampleEn}`}
                  lang="en"
                  label="EN"
                  compact
                />
              </div>

              <div>
                <p className="font-display text-xl font-bold text-white leading-tight">
                  {activeWord.en}
                </p>
                <p className="font-mono text-xs text-slate-400">{activeWord.phonetic}</p>
                <p className="text-sm font-semibold text-emerald-400 mt-0.5">
                  [{activeWord.pl}]
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1.5">
                <button
                  type="button"
                  onClick={() => setWidgetIndex((i) => i + 1)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-100 transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Następne</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection("srs-review")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-xs font-semibold text-white transition-colors"
                >
                  <span>Ćwicz SRS</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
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
