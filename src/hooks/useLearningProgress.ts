import { useCallback, useEffect, useMemo, useState } from "react";
import { CefrLevel, CircleStepDef, SrsCardProgress } from "../types/mentor";

const KEYS = {
  LEVEL: "mentor360_cefr_level",
  ACTIVITY: "mentor360_daily_activity",
  SRS: "mentor360_srs_cards",
  COMPLETED_GRAMMAR: "mentor360_completed_grammar",
  COMPLETED_LESSONS: "mentor360_completed_lessons",
};

interface DayActivity {
  date: string; // YYYY-MM-DD
  minutes: number;
  xp: number;
  circleSteps: Array<CircleStepDef["id"]>;
  sentencesWritten: number;
}

export function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDaysIso(baseIso: string, days: number): string {
  const d = new Date(`${baseIso}T12:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useLearningProgress() {
  const [cefrLevel, setCefrLevel] = useState<CefrLevel>(() => {
    const saved = localStorage.getItem(KEYS.LEVEL) as CefrLevel | null;
    if (saved && ["A1", "A2", "B1", "B2", "C1", "C2"].includes(saved)) {
      return saved;
    }
    return "B1";
  });

  const [activityByDate, setActivityByDate] = useState<Record<string, DayActivity>>(() =>
    loadJson<Record<string, DayActivity>>(KEYS.ACTIVITY, {})
  );

  const [srsMap, setSrsMap] = useState<Record<string, SrsCardProgress>>(() =>
    loadJson<Record<string, SrsCardProgress>>(KEYS.SRS, {})
  );

  const [completedGrammarIds, setCompletedGrammarIds] = useState<string[]>(() =>
    loadJson<string[]>(KEYS.COMPLETED_GRAMMAR, [])
  );

  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() =>
    loadJson<string[]>(KEYS.COMPLETED_LESSONS, [])
  );

  useEffect(() => {
    localStorage.setItem(KEYS.LEVEL, cefrLevel);
  }, [cefrLevel]);

  useEffect(() => {
    localStorage.setItem(KEYS.ACTIVITY, JSON.stringify(activityByDate));
  }, [activityByDate]);

  useEffect(() => {
    localStorage.setItem(KEYS.SRS, JSON.stringify(srsMap));
  }, [srsMap]);

  useEffect(() => {
    localStorage.setItem(KEYS.COMPLETED_GRAMMAR, JSON.stringify(completedGrammarIds));
  }, [completedGrammarIds]);

  useEffect(() => {
    localStorage.setItem(KEYS.COMPLETED_LESSONS, JSON.stringify(completedLessonIds));
  }, [completedLessonIds]);

  const today = getTodayIso();
  const todayActivity: DayActivity = activityByDate[today] || {
    date: today,
    minutes: 0,
    xp: 0,
    circleSteps: [],
    sentencesWritten: 0,
  };

  const logActivity = useCallback(
    (delta: {
      minutes?: number;
      xp?: number;
      circleStep?: CircleStepDef["id"];
      sentencesWritten?: number;
    }) => {
      const dateKey = getTodayIso();
      setActivityByDate((prev) => {
        const cur: DayActivity = prev[dateKey] || {
          date: dateKey,
          minutes: 0,
          xp: 0,
          circleSteps: [],
          sentencesWritten: 0,
        };
        const nextSteps =
          delta.circleStep && !cur.circleSteps.includes(delta.circleStep)
            ? [...cur.circleSteps, delta.circleStep]
            : cur.circleSteps;
        return {
          ...prev,
          [dateKey]: {
            date: dateKey,
            minutes: cur.minutes + (delta.minutes || 0),
            xp: cur.xp + (delta.xp || 0),
            circleSteps: nextSteps,
            sentencesWritten: cur.sentencesWritten + (delta.sentencesWritten || 0),
          },
        };
      });
    },
    []
  );

  const gradeSrsCard = useCallback(
    (wordId: string, remembered: boolean) => {
      const dateKey = getTodayIso();
      // Leitner intervals in days: box 1 -> 1d, box 2 -> 3d, box 3 -> 7d, box 4 -> 14d, box 5 -> 30d
      const intervals = [1, 1, 3, 7, 14, 30];
      setSrsMap((prev) => {
        const cur = prev[wordId] || {
          wordId,
          box: 1,
          nextReviewDate: dateKey,
          correctCount: 0,
          wrongCount: 0,
        };
        const nextBox = remembered ? Math.min(5, cur.box + 1) : 1;
        return {
          ...prev,
          [wordId]: {
            wordId,
            box: nextBox,
            nextReviewDate: addDaysIso(dateKey, remembered ? intervals[nextBox] : 0),
            correctCount: cur.correctCount + (remembered ? 1 : 0),
            wrongCount: cur.wrongCount + (remembered ? 0 : 1),
          },
        };
      });
      logActivity({ xp: remembered ? 5 : 2 });
    },
    [logActivity]
  );

  const markGrammarCompleted = useCallback(
    (lessonId: string) => {
      setCompletedGrammarIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
      logActivity({ xp: 10, minutes: 2 });
    },
    [logActivity]
  );

  const toggleLessonCompleted = useCallback(
    (lessonId: string, durationMin = 10) => {
      setCompletedLessonIds((prev) => {
        const exists = prev.includes(lessonId);
        if (!exists) {
          logActivity({ xp: 25, minutes: Math.min(15, durationMin) });
          return [...prev, lessonId];
        }
        return prev.filter((id) => id !== lessonId);
      });
    },
    [logActivity]
  );

  const streakDays = useMemo(() => {
    let count = 0;
    let cursor = getTodayIso();
    // If today has no activity yet, check starting from yesterday so streak doesn't look broken mid-day
    if (!activityByDate[cursor] || (activityByDate[cursor].xp === 0 && activityByDate[cursor].minutes === 0)) {
      cursor = addDaysIso(cursor, -1);
    }
    while (true) {
      const rec = activityByDate[cursor];
      if (!rec || (rec.xp <= 0 && rec.minutes <= 0 && rec.circleSteps.length === 0)) break;
      count += 1;
      cursor = addDaysIso(cursor, -1);
    }
    return count;
  }, [activityByDate]);

  const totalXp = useMemo(
    () => Object.values(activityByDate).reduce((sum, d) => sum + (d.xp || 0), 0),
    [activityByDate]
  );

  const masteredSrsCount = useMemo(
    () => Object.values(srsMap).filter((c) => c.box >= 3).length,
    [srsMap]
  );

  return {
    cefrLevel,
    setCefrLevel,
    todayActivity,
    streakDays,
    totalXp,
    srsMap,
    masteredSrsCount,
    completedGrammarIds,
    completedLessonIds,
    logActivity,
    gradeSrsCard,
    markGrammarCompleted,
    toggleLessonCompleted,
  };
}
