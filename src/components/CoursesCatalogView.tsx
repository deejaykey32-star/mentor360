import React, { useMemo, useState } from "react";
import { ExternalLink, Play, Search, Youtube } from "lucide-react";
import {
  getTotalCatalogVideoCount,
  YOUTUBE_COURSES_CATALOG,
  YoutubeCourseItem,
} from "../data/youtubeCourses";
import { SpeakButton } from "../hooks/useAiTts";

interface CoursesCatalogViewProps {
  onLaunchCourseInAcademy: (course: YoutubeCourseItem) => void;
}

export function CoursesCatalogView({ onLaunchCourseInAcademy }: CoursesCatalogViewProps) {
  const [stageFilter, setStageFilter] = useState<number | "all">("all");
  const [langFilter, setLangFilter] = useState<"all" | "EN" | "PL">("all");
  const [query, setQuery] = useState("");

  const totalVideos = useMemo(() => getTotalCatalogVideoCount(), []);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return YOUTUBE_COURSES_CATALOG.filter((course) => {
      if (stageFilter !== "all" && course.stageNumber !== stageFilter) return false;
      if (langFilter !== "all" && course.language !== langFilter) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.creator.toLowerCase().includes(q) ||
        course.descriptionPl.toLowerCase().includes(q) ||
        course.topicsCovered.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [stageFilter, langFilter, query]);

  const filteredVideoSum = useMemo(
    () => filteredCourses.reduce((sum, c) => sum + c.videoCount, 0),
    [filteredCourses]
  );

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 space-y-6">
      {/* Header & Summary Metrics */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Pełne darmowe ścieżki kursowe YouTube
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">
            Biblioteka Kursów Wideo 360° ({totalVideos}+ darmowych lekcji)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Sprawdzone playlisty i pełne kursy z YouTube obejmujące wszystkie 7 etapów: od briefu i Business English, przez Figmę, Blendera 3D, gry i aplikacje multi-platform, aż po GitHub, Docker i rozmowy rekrutacyjne.
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs sm:text-sm">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Kursy i playlisty</p>
            <p className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {YOUTUBE_COURSES_CATALOG.length}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <p className="text-slate-500 dark:text-slate-400">Łącznie filmów</p>
            <p className="font-mono text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {totalVideos}+
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <p className="text-slate-500 dark:text-slate-400">Widocznych lekcji</p>
            <p className="font-mono text-lg font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
              {filteredVideoSum}
            </p>
          </div>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setStageFilter("all")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              stageFilter === "all"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Wszystkie 7 etapów
          </button>
          {[1, 2, 3, 4, 5, 6, 7].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setStageFilter(num)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium font-mono tabular-nums transition-colors whitespace-nowrap ${
                stageFilter === num
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Etap {num}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
            {(["all", "EN", "PL"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLangFilter(lang)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  langFilter === lang
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                {lang === "all" ? "EN + PL" : lang}
              </button>
            ))}
          </div>

          <div className="relative min-w-[240px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj kursu, twórcy lub tematu..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Brak kursów spełniających wybrane filtry
          </p>
          <button
            type="button"
            onClick={() => {
              setStageFilter("all");
              setLangFilter("all");
              setQuery("");
            }}
            className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Wyczyść filtry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCourses.map((course) => (
            <article
              key={course.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                {/* Unboxed metadata line */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-indigo-600 dark:text-indigo-400">
                    {course.stageLabel}
                  </span>
                  <span className="font-mono tabular-nums">
                    {course.language} · {course.videoCount}{" "}
                    {course.videoCount === 1 ? "film" : course.videoCount < 5 ? "filmy" : "filmów"} ·{" "}
                    {course.totalDurationLabel}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {course.title}
                  </h2>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                    <Youtube className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                    <span>{course.creator}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.format}</span>
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {course.descriptionPl}
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Zakres: </span>
                  {course.topicsCovered.join(" · ")}
                </p>

                <p className="text-xs text-emerald-700 dark:text-emerald-400 border-t border-slate-200/80 dark:border-slate-800 pt-2.5">
                  Wskazówka B1→B2: {course.b1TipsPl}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <SpeakButton
                    id={`course-tts-${course.id}`}
                    text={`${course.title}. ${course.descriptionPl}. Wskazówka językowa: ${course.b1TipsPl}`}
                    lang="pl"
                    label="Opis"
                    compact
                  />
                  <a
                    href={course.youtubeWatchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-500/60"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>YouTube</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchCourseInAcademy(course)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Oglądaj w Akademii</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
