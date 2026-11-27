import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  ExternalLink,
  Languages,
  Link2,
  Loader2,
  Play,
  Plus,
  Settings2,
  Sparkles,
  X,
  Youtube,
} from "lucide-react";
import {
  getCourseEmbedUrl,
  YOUTUBE_COURSES_CATALOG,
  YoutubeCourseItem,
} from "../data/youtubeCourses";
import { SpeakButton } from "../hooks/useAiTts";
import {
  CefrLevel,
  StageLesson,
  TranscriptSegment,
  VocabItem,
  YouTubeTranscriptAnalysis,
} from "../types/mentor";

export function parseYoutubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes("youtu.be")) {
      const seg = parsed.pathname.split("/").filter(Boolean)[0];
      return seg && seg.length >= 11 ? seg.slice(0, 11) : null;
    }
    const v = parsed.searchParams.get("v");
    if (v && v.length >= 11) return v.slice(0, 11);
    const parts = parsed.pathname.split("/").filter(Boolean);
    const embedIdx = parts.findIndex((p) => p === "embed" || p === "shorts" || p === "live");
    if (embedIdx !== -1 && parts[embedIdx + 1]) {
      return parts[embedIdx + 1].slice(0, 11);
    }
  } catch {
    const match = trimmed.match(/(?:v=|\/)([0-9A-Za-z_-]{11})(?:[?&/]|$)/);
    return match ? match[1] : null;
  }
  return null;
}

interface InspectedWordData {
  en: string;
  phonetic: string;
  pl: string;
  contextPl: string;
  itGamedevUsage: string;
  exampleEn: string;
}

interface VideoTranscriptPaneProps {
  stage: StageLesson;
  cefrLevel: CefrLevel;
  ytAnalysis: YouTubeTranscriptAnalysis | null;
  onApplyYtAnalysis: (analysis: YouTubeTranscriptAnalysis | null) => void;
  onSaveVocab: (item: VocabItem, stageTitle: string) => void;
  savedWordSet: Set<string>;
  selectedCourseId: string | null;
  onSelectCourse: (courseId: string | null) => void;
}

const SAMPLE_YT_TRANSCRIPT = `When building a cross-platform game or SaaS product, you should always decouple your core state management from the UI rendering layer. Many beginners hardcode API keys directly in their React frontend, which creates an immediate security vulnerability on GitHub. Instead, place your credentials inside environment variables and route external AI calls through a server-side proxy. Before deploying to production, test edge cases in a staging environment to prevent costly downtime and ensure a quick rollback if needed.`;

export function VideoTranscriptPane({
  stage,
  cefrLevel,
  ytAnalysis,
  onApplyYtAnalysis,
  onSaveVocab,
  savedWordSet,
  selectedCourseId,
  onSelectCourse,
}: VideoTranscriptPaneProps) {
  const [videoLang, setVideoLang] = useState<"en" | "pl">("en");
  const [playerMode, setPlayerMode] = useState<"youtube" | "studio">("youtube");
  const [showTranslations, setShowTranslations] = useState(true);
  const [showLessonSettings, setShowLessonSettings] = useState(false);

  const [youtubeUrlInput, setYoutubeUrlInput] = useState("");
  const [transcriptInput, setTranscriptInput] = useState("");
  const [analyzingYt, setAnalyzingYt] = useState(false);
  const [ytError, setYtError] = useState<string | null>(null);

  const [inspectedWord, setInspectedWord] = useState<InspectedWordData | null>(null);
  const [inspectingLoading, setInspectingLoading] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState<number>(0);

  const stageCourses = useMemo(
    () => YOUTUBE_COURSES_CATALOG.filter((c) => c.stageNumber === stage.stageNumber),
    [stage.stageNumber]
  );

  const activeCourse: YoutubeCourseItem | null = useMemo(() => {
    if (selectedCourseId) {
      const found = YOUTUBE_COURSES_CATALOG.find((c) => c.id === selectedCourseId);
      if (found) return found;
    }
    if (videoLang === "pl") {
      const plCourse = stageCourses.find((c) => c.language === "PL");
      if (plCourse) return plCourse;
    }
    return stageCourses[0] || null;
  }, [selectedCourseId, stageCourses, videoLang]);

  const customYoutubeEmbedUrl = useMemo(() => {
    const rawUrl = ytAnalysis?.youtubeUrl || youtubeUrlInput;
    const vid = ytAnalysis?.videoId || parseYoutubeId(youtubeUrlInput);
    try {
      if (rawUrl.trim()) {
        const parsed = new URL(rawUrl.trim());
        const listId = parsed.searchParams.get("list");
        if (vid && listId) {
          return `https://www.youtube.com/embed/${vid}?list=${encodeURIComponent(listId)}&rel=0`;
        }
        if (listId) {
          return `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}&rel=0`;
        }
      }
    } catch {
      // Fallback to extracted video ID
    }
    if (vid) {
      return `https://www.youtube.com/embed/${vid}?rel=0`;
    }
    return null;
  }, [ytAnalysis, youtubeUrlInput]);

  const embedSrc = useMemo(() => {
    if (customYoutubeEmbedUrl) {
      return customYoutubeEmbedUrl;
    }
    if (activeCourse) {
      return getCourseEmbedUrl(activeCourse);
    }
    return "";
  }, [customYoutubeEmbedUrl, activeCourse]);

  const activeVideoMeta = videoLang === "pl" ? stage.videos.pl : stage.videos.en;
  const displaySegments: TranscriptSegment[] =
    ytAnalysis && ytAnalysis.transcriptSegments.length > 0
      ? ytAnalysis.transcriptSegments
      : stage.transcript;

  const fullScriptTextForTts = useMemo(() => {
    return displaySegments
      .map((s) => (videoLang === "pl" ? s.textPl : s.textEn))
      .join(" ");
  }, [displaySegments, videoLang]);

  async function handleWordClick(rawWord: string, sentence: string) {
    const clean = rawWord.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, "");
    if (!clean || clean.length < 2) return;

    setInspectError(null);
    const localPool = [...stage.englishTrack.vocabulary, ...(ytAnalysis?.hardestWords ?? [])];
    const matchedLocal = localPool.find(
      (v) =>
        v.en.toLowerCase() === clean.toLowerCase() ||
        v.en.toLowerCase().split(/\s+/).includes(clean.toLowerCase())
    );

    if (matchedLocal) {
      setInspectedWord({
        en: matchedLocal.en,
        phonetic: matchedLocal.phonetic,
        pl: matchedLocal.pl,
        contextPl: matchedLocal.contextPl,
        itGamedevUsage: matchedLocal.itGamedevUsage,
        exampleEn: matchedLocal.exampleEn,
      });
      return;
    }

    setInspectingLoading(true);
    setInspectedWord({
      en: clean,
      phonetic: "...",
      pl: "Sprawdzam tłumaczenie w Gemini...",
      contextPl: sentence,
      itGamedevUsage: "",
      exampleEn: sentence,
    });

    try {
      const res = await fetch("/api/mentor/inspect-word", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: clean, sentence, cefrLevel }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Błąd inspekcji słowa");
      }
      setInspectedWord(data as InspectedWordData);
    } catch (err) {
      setInspectError(err instanceof Error ? err.message : "Nie udało się pobrać tłumaczenia.");
    } finally {
      setInspectingLoading(false);
    }
  }

  async function handleAnalyzeYoutubeTranscript(e: React.FormEvent) {
    e.preventDefault();
    if (!transcriptInput.trim()) {
      setYtError("Wklej napisy lub transkrypcję wideo po angielsku.");
      return;
    }
    setYtError(null);
    setAnalyzingYt(true);

    try {
      const res = await fetch("/api/mentor/analyze-youtube-transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtubeUrl: youtubeUrlInput.trim(),
          transcriptText: transcriptInput.trim(),
          stageTitle: stage.title,
          cefrLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Nie udało się przeanalizować transkrypcji.");
      }
      const parsedId = parseYoutubeId(youtubeUrlInput);
      onApplyYtAnalysis({
        youtubeUrl: youtubeUrlInput.trim(),
        videoId: parsedId,
        lessonTitlePl: data.lessonTitlePl,
        technicalSummaryPl: data.technicalSummaryPl || [],
        hardestWords: data.hardestWords || [],
        clozeExercises: data.clozeExercises || [],
        transcriptSegments: data.transcriptSegments || [],
      });
      setShowLessonSettings(false);
    } catch (err) {
      setYtError(err instanceof Error ? err.message : "Błąd analizy transkrypcji.");
    } finally {
      setAnalyzingYt(false);
    }
  }

  const stageCoverImg =
    stage.stageNumber % 2 === 1
      ? "/src/assets/images/mentor_studio_hero_1794671194307.jpg"
      : "/src/assets/images/stage_product_cycle_1794671193804.jpg";

  return (
    <section className="flex flex-col gap-5">
      {/* Header & Video Mode Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Etap {stage.stageNumber} · Strefa Wideo i Transkrypcji
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {ytAnalysis ? ytAnalysis.lessonTitlePl : stage.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{stage.subtitlePl}</p>
          </div>

          <button
            type="button"
            onClick={() => setShowLessonSettings((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              showLessonSettings
                ? "border-indigo-500 bg-indigo-600 text-white"
                : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500/60"
            }`}
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span>Ustawienia lekcji (YouTube + Napisy)</span>
          </button>
        </div>

        {/* Collapsible Lesson Settings: Paste YouTube link + Transcript */}
        {showLessonSettings && (
          <form
            onSubmit={handleAnalyzeYoutubeTranscript}
            className="mb-5 rounded-xl border border-indigo-500/30 bg-indigo-50/50 dark:bg-slate-950/70 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Link2 className="h-4 w-4 text-indigo-500" />
                <span>Wklej link z YouTube + wklej transkrypcję/napisy z filmu</span>
              </div>
              <button
                type="button"
                onClick={() => setShowLessonSettings(false)}
                aria-label="Zamknij ustawienia lekcji"
                className="rounded-md p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="yt-url-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Link do filmu na YouTube (opcjonalnie do osadzenia odtwarzacza)
              </label>
              <input
                id="yt-url-input"
                type="url"
                value={youtubeUrlInput}
                onChange={(e) => setYoutubeUrlInput(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor="yt-transcript-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Wklej transkrypcję / napisy angielskie z filmu (Gemini wyciągnie 10 słów B1, 5 luk i wnioski PL)
                </label>
                <button
                  type="button"
                  onClick={() => setTranscriptInput(SAMPLE_YT_TRANSCRIPT)}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                >
                  Wstaw przykładową transkrypcję
                </button>
              </div>
              <textarea
                id="yt-transcript-input"
                rows={4}
                value={transcriptInput}
                onChange={(e) => setTranscriptInput(e.target.value)}
                placeholder="Wklej angielskie napisy z YouTube..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {ytError && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {ytError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Wynik pojawi się automatycznie w skrypcie po lewej oraz w Trenerze B1 po prawej.
              </p>
              <button
                type="submit"
                disabled={analyzingYt}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white transition-colors"
              >
                {analyzingYt ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Analizuję w Gemini AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Analizuj film (10 słów B1 + 5 luk + wnioski PL)</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Language Toggle Bar: [PL - Zrozumienie koncepcji] vs [EN - Zanurzenie w języku] */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setVideoLang("pl")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                videoLang === "pl"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              PL — Zrozumienie koncepcji
            </button>
            <button
              type="button"
              onClick={() => setVideoLang("en")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                videoLang === "en"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              EN — Zanurzenie w języku
            </button>
          </div>

          <div className="flex items-center gap-2">
            {ytAnalysis && (
              <button
                type="button"
                onClick={() => onApplyYtAnalysis(null)}
                className="text-xs font-medium text-slate-500 hover:text-rose-500 transition-colors"
              >
                Przywróć lekcję domyślną
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setPlayerMode((prev) => (prev === "youtube" ? "studio" : "youtube"))
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500/60 whitespace-nowrap"
            >
              {playerMode === "youtube" ? "Tryb Audio Briefing" : "Odtwarzacz YouTube"}
            </button>

            <SpeakButton
              id={`video-brief-${stage.id}-${videoLang}`}
              text={fullScriptTextForTts}
              lang={videoLang}
              label={videoLang === "en" ? "Lektor EN" : "Lektor PL"}
            />
          </div>
        </div>

        {/* Embedded YouTube Playlist/Video Player OR Built-in Interactive Studio Player */}
        <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 aspect-video">
          {playerMode === "youtube" && embedSrc ? (
            <iframe
              key={embedSrc}
              title={ytAnalysis?.lessonTitlePl || activeCourse?.title || activeVideoMeta.title}
              src={embedSrc}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="relative h-full w-full">
              <img
                src={stageCoverImg}
                alt={activeVideoMeta.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/30" />
              <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6">
                <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
                  <span className="font-mono">
                    {activeVideoMeta.channel} · {activeVideoMeta.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLessonSettings(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white hover:border-indigo-400 transition-colors"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    <span>Osadź własny film YouTube</span>
                  </button>
                </div>

                <div className="max-w-xl">
                  <p className="text-xs font-medium text-indigo-300 mb-1">
                    {videoLang === "pl" ? "Moduł koncepcyjny (PL)" : "Immersja językowa B1 → B2 (EN)"}
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                    {activeVideoMeta.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1.5 line-clamp-2">
                    {activeVideoMeta.descriptionPl}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    <SpeakButton
                      id={`hero-play-${stage.id}-${videoLang}`}
                      text={fullScriptTextForTts}
                      lang={videoLang}
                      label="Odtwórz ścieżkę Lektora AI"
                    />
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Play className="h-3 w-3" />
                      Klikaj dowolne słowa poniżej, aby zobaczyć tłumaczenie
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Built-in Free YouTube Playlists Strip for This Stage */}
        {stageCourses.length > 0 && !customYoutubeEmbedUrl && (
          <div className="mt-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Youtube className="h-4 w-4 text-rose-500" />
                <span>Darmowe playlisty i pełne kursy YouTube do Etapu {stage.stageNumber}:</span>
              </div>
              {activeCourse && (
                <a
                  href={activeCourse.youtubeWatchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <span>Otwórz na YouTube</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {stageCourses.map((course) => {
                const isSelected = activeCourse?.id === course.id;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => {
                      onSelectCourse(course.id);
                      setPlayerMode("youtube");
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-600 text-white"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-500/50"
                    }`}
                  >
                    <span className="font-semibold">{course.creator}</span>
                    <span className="mx-1 opacity-70">·</span>
                    <span className="truncate max-w-[200px] inline-block align-bottom">
                      {course.title}
                    </span>
                    <span className="ml-1.5 font-mono text-[11px] opacity-85 tabular-nums">
                      ({course.language} · {course.videoCount}{" "}
                      {course.videoCount === 1 ? "film" : course.videoCount < 5 ? "filmy" : "filmów"})
                    </span>
                  </button>
                );
              })}
            </div>

            {activeCourse && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  Wskazówka B1→B2:{" "}
                </span>
                {activeCourse.b1TipsPl}
              </p>
            )}
          </div>
        )}

        {/* Polish Technical Summary from Pasted YouTube Transcript */}
        {ytAnalysis && ytAnalysis.technicalSummaryPl.length > 0 && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Najważniejsze wnioski techniczne z filmu (PL)</span>
              </h3>
              <SpeakButton
                id="yt-summary-tts"
                text={ytAnalysis.technicalSummaryPl.join(" ")}
                lang="pl"
                label="Odsłuchaj wnioski"
                compact
              />
            </div>
            <ul className="space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
              {ytAnalysis.technicalSummaryPl.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Interactive Clickable Script Section */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Interaktywny skrypt lekcji
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kliknij dowolne angielskie słowo, aby poznać tłumaczenie, wymowę i przykład z IT/Gamedev.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowTranslations((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500/60 transition-colors"
          >
            <Languages className="h-3.5 w-3.5 text-indigo-500" />
            <span>{showTranslations ? "Ukryj tłumaczenia PL" : "Pokaż tłumaczenia PL"}</span>
          </button>
        </div>

        {/* Word Inspector Card (when a word is clicked) */}
        {inspectedWord && (
          <div className="mb-4 rounded-xl border border-indigo-500/40 bg-indigo-50/70 dark:bg-indigo-950/30 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {inspectedWord.en}
                  </span>
                  <span className="font-mono text-xs text-indigo-600 dark:text-indigo-300">
                    {inspectedWord.phonetic}
                  </span>
                  <SpeakButton
                    id={`inspect-word-${inspectedWord.en}`}
                    text={`${inspectedWord.en}. ${inspectedWord.exampleEn}`}
                    lang="en"
                    label="Wymowa EN"
                    compact
                  />
                </div>
                <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300 mt-1">
                  [{inspectedWord.pl}]
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!inspectingLoading && (
                  <button
                    type="button"
                    onClick={() =>
                      onSaveVocab(
                        {
                          id: `word-${inspectedWord.en.toLowerCase()}`,
                          en: inspectedWord.en,
                          phonetic: inspectedWord.phonetic,
                          pl: inspectedWord.pl,
                          contextPl: inspectedWord.contextPl,
                          exampleEn: inspectedWord.exampleEn,
                          itGamedevUsage: inspectedWord.itGamedevUsage || inspectedWord.contextPl,
                        },
                        stage.shortTitle
                      )
                    }
                    disabled={savedWordSet.has(inspectedWord.en.toLowerCase())}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/40 px-2.5 py-1.5 text-xs font-medium text-white transition-colors"
                  >
                    {savedWordSet.has(inspectedWord.en.toLowerCase()) ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>W słowniku</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>Zapisz słówko</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInspectedWord(null)}
                  aria-label="Zamknij dymek tłumaczenia"
                  className="rounded-md p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {inspectingLoading ? (
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                <span>Analizuję kontekst IT / Gamedev w Gemini...</span>
              </div>
            ) : (
              <div className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <p>{inspectedWord.contextPl}</p>
                {inspectedWord.itGamedevUsage && (
                  <p className="text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">IT / Gamedev:</span>{" "}
                    {inspectedWord.itGamedevUsage}
                  </p>
                )}
                <p className="font-mono text-xs text-slate-700 dark:text-slate-300 pt-1">
                  „{inspectedWord.exampleEn}”
                </p>
                {inspectError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{inspectError}</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Transcript Segments */}
        <div className="space-y-3">
          {displaySegments.map((seg, idx) => {
            const words = seg.textEn.split(/(\s+)/);
            const isSelected = activeSegmentIdx === idx;
            return (
              <div
                key={seg.id || idx}
                onClick={() => setActiveSegmentIdx(idx)}
                className={`rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  isSelected
                    ? "border-indigo-500/50 bg-slate-50 dark:bg-slate-950/80"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                      {seg.timecode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">{seg.speaker}</span>
                  </div>
                  <SpeakButton
                    id={`seg-${seg.id || idx}`}
                    text={seg.textEn}
                    lang="en"
                    label="Czytaj EN"
                    compact
                  />
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-900 dark:text-slate-100">
                  {words.map((token, wIdx) => {
                    if (/^\s+$/.test(token)) return token;
                    return (
                      <button
                        key={wIdx}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleWordClick(token, seg.textEn);
                        }}
                        className="inline rounded px-0.5 py-0.5 hover:bg-indigo-500/20 hover:text-indigo-600 dark:hover:text-indigo-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
                      >
                        {token}
                      </button>
                    );
                  })}
                </p>

                {showTranslations && (
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800 pt-2">
                    {seg.textPl}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
