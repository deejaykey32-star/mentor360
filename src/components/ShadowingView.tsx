import React, { useMemo, useState } from "react";
import { CheckCircle2, Eye, EyeOff, Headphones, Mic, RefreshCw } from "lucide-react";
import {
  CEFR_LEVELS,
  CEFR_ORDER,
  SHADOWING_PHRASES,
  THREE_LISTEN_ITEMS,
} from "../data/cefrCurriculum";
import { SpeakButton, useAiTts } from "../hooks/useAiTts";
import { CefrLevel } from "../types/mentor";

interface ShadowingViewProps {
  mode: "shadowing" | "three-listen";
  cefrLevel: CefrLevel;
  onChangeCefrLevel: (level: CefrLevel) => void;
  onLogPractice: (xp: number, minutes: number) => void;
}

export function ShadowingView({
  mode,
  cefrLevel,
  onChangeCefrLevel,
  onLogPractice,
}: ShadowingViewProps) {
  const { setPlaybackRate, playbackRate } = useAiTts();
  const [practicedIds, setPracticedIds] = useState<string[]>([]);
  const [listenStep, setListenStep] = useState<1 | 2 | 3>(1);
  const [showAnswer, setShowAnswer] = useState(false);
  const [spokenResult, setSpokenResult] = useState<Record<string, string>>({});
  const [recordingId, setRecordingId] = useState<string | null>(null);

  const meta = CEFR_LEVELS[cefrLevel];

  const phrases = useMemo(
    () => SHADOWING_PHRASES.filter((p) => p.level === cefrLevel),
    [cefrLevel]
  );

  const listenItem = useMemo(
    () => THREE_LISTEN_ITEMS.find((t) => t.level === cefrLevel) || THREE_LISTEN_ITEMS[0],
    [cefrLevel]
  );

  function handleMarkPracticed(id: string) {
    if (!practicedIds.includes(id)) {
      setPracticedIds((prev) => [...prev, id]);
      onLogPractice(8, 2);
    }
  }

  function handleVoiceCheck(phraseId: string) {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setSpokenResult((prev) => ({
        ...prev,
        [phraseId]: "Rozpoznawanie mowy działa w przeglądarkach Chrome / Edge. Ćwicz głośno razem z Lektorem AI!",
      }));
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setRecordingId(phraseId);

    rec.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || "";
      setSpokenResult((prev) => ({ ...prev, [phraseId]: transcript }));
      handleMarkPracticed(phraseId);
      setRecordingId(null);
    };
    rec.onerror = () => {
      setRecordingId(null);
    };
    rec.onend = () => {
      setRecordingId(null);
    };
    rec.start();
  }

  return (
    <main className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {mode === "shadowing"
                ? `Mówienie i rytm · Poziom ${cefrLevel}`
                : `Słuchanie ze zrozumieniem · Poziom ${cefrLevel}`}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
              {mode === "shadowing" ? (
                <>
                  <Mic className="h-6 w-6 text-indigo-500" />
                  <span>Shadowing Branżowy ({cefrLevel})</span>
                </>
              ) : (
                <>
                  <Headphones className="h-6 w-6 text-emerald-500" />
                  <span>Zasada 3 Odsłuchów ({cefrLevel})</span>
                </>
              )}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              {mode === "shadowing"
                ? "Wysłuchaj zdania, a następnie mów razem z Lektorem AI, kopiując akcent (WIELKIE LITERY) i melodię zdania. Możesz zwolnić tempo do 0.75x."
                : "Słuchaj tego samego krótkiego nagrania branżowego 3 razy, za każdym razem z innym celem: 1) główna myśl, 2) zwroty branżowe, 3) własne podsumowanie."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            {CEFR_ORDER.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  onChangeCefrLevel(lvl);
                  setListenStep(1);
                  setShowAnswer(false);
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                  lvl === cefrLevel
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Speed presets */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Tempo Lektora AI:</span>
          {[0.75, 0.85, 1, 1.15].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setPlaybackRate(rate)}
              className={`rounded-md px-2.5 py-1 font-mono font-semibold border transition-colors ${
                playbackRate === rate
                  ? "border-indigo-500 bg-indigo-600 text-white"
                  : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
              }`}
            >
              {rate}x
            </button>
          ))}
          <span className="text-slate-400 ml-1">
            (Zalecane dla {cefrLevel}: {meta.recommendedRate}x)
          </span>
        </div>
      </div>

      {/* SHADOWING MODE */}
      {mode === "shadowing" && (
        <div className="space-y-4">
          {phrases.map((p, idx) => {
            const done = practicedIds.includes(p.id);
            const isRec = recordingId === p.id;
            return (
              <article
                key={p.id}
                className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                  done
                    ? "border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/15"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      0{idx + 1}
                    </span>
                    <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-medium text-slate-700 dark:text-slate-300">
                      {p.domain}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">{p.contextPl}</span>
                  </div>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Przećwiczone
                    </span>
                  )}
                </div>

                <p className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                  {p.en}
                </p>

                <div className="rounded-lg bg-slate-100 dark:bg-slate-950/70 px-3 py-2 space-y-1">
                  <p className="font-mono text-xs text-indigo-700 dark:text-indigo-300">
                    Akcent i rytm: {p.stressHint}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{p.pl}</p>
                </div>

                {spokenResult[p.id] && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 rounded-lg px-3 py-2">
                    <strong>Usłyszano:</strong> „{spokenResult[p.id]}”
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <SpeakButton
                    id={`shadow-${p.id}`}
                    text={p.en}
                    lang="en"
                    label="1. Odsłuchaj i powtarzaj"
                  />
                  <button
                    type="button"
                    onClick={() => handleVoiceCheck(p.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isRec
                        ? "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500"
                    }`}
                  >
                    <Mic className="h-3.5 w-3.5" />
                    <span>{isRec ? "Słucham..." : "2. Sprawdź mikrofonem"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkPracticed(p.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Zaliczone (+8 XP)</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* THREE LISTEN MODE */}
      {mode === "three-listen" && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                {listenItem.level} · {listenItem.domain}
              </span>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1.5">
                {listenItem.titlePl}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mówi: {listenItem.speaker}
              </p>
            </div>

            <SpeakButton
              id={`tl-play-${listenItem.id}`}
              text={listenItem.textEn}
              lang="en"
              label={`Odtwórz nagranie (Odsłuch ${listenStep}/3)`}
            />
          </div>

          {/* 3-Step Stepper */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { step: 1 as const, title: "1. Główna myśl", desc: "Słuchaj bez tekstu i wyłap sens" },
              { step: 2 as const, title: "2. Zwroty branżowe", desc: "Słuchaj z tekstem EN + PL" },
              { step: 3 as const, title: "3. Mówienie", desc: "Streszcz własnymi słowami" },
            ].map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setListenStep(s.step)}
                className={`text-left rounded-xl border p-3 transition-colors ${
                  listenStep === s.step
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60"
                }`}
              >
                <p className="text-xs font-bold text-slate-900 dark:text-white">{s.title}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{s.desc}</p>
              </button>
            ))}
          </div>

          {/* Step 1 Content */}
          {listenStep === 1 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Zadanie na 1. odsłuch (bez podglądania tekstu):
              </p>
              <p className="text-sm text-indigo-700 dark:text-indigo-300">
                {listenItem.comprehensionQuestionPl}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAnswer((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  {showAnswer ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showAnswer ? "Ukryj odpowiedź" : "Sprawdź odpowiedź"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setListenStep(2)}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Przejdź do Odsłuchu 2 →
                </button>
              </div>
              {showAnswer && (
                <p className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 pt-1">
                  <strong>Odpowiedź:</strong> {listenItem.comprehensionAnswerPl}
                </p>
              )}
            </div>
          )}

          {/* Step 2 Content */}
          {listenStep === 2 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2.5">
                <p className="text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed">
                  {listenItem.textEn}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2">
                  {listenItem.textPl}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Kluczowe zwroty branżowe z nagrania:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {listenItem.keyPhrases.map((kp, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/20 p-3"
                    >
                      <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {kp.en}
                      </p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                        [{kp.pl}]
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setListenStep(3)}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
              >
                Przejdź do Odsłuchu 3 (Mówienie) →
              </button>
            </div>
          )}

          {/* Step 3 Content */}
          {listenStep === 3 && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                3. Odsłuch — aktywne mówienie:
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {listenItem.retellPromptPl}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onLogPractice(15, 5);
                    setListenStep(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Zakończ 3 odsłuchy (+15 XP)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setListenStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Zacznij od nowa</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
