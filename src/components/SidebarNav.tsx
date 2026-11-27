import React from "react";
import {
  BookMarked,
  BookOpen,
  Brain,
  CircleDot,
  Flame,
  GraduationCap,
  Headphones,
  Home,
  Layers,
  MessageSquare,
  Mic,
  PenLine,
  Scale,
  Smartphone,
  X,
  Youtube,
} from "lucide-react";
import { CEFR_LEVELS } from "../data/cefrCurriculum";
import { AppSectionId, CefrLevel } from "../types/mentor";

interface SidebarNavProps {
  activeSection: AppSectionId;
  onSelectSection: (section: AppSectionId) => void;
  cefrLevel: CefrLevel;
  streakDays: number;
  circleDoneCount: number;
  totalXp: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: AppSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Pulpit", icon: Home, group: "Start" },
  { id: "cefr-course", label: "Kurs A1 → C2", icon: GraduationCap, group: "Start" },
  { id: "circle", label: "Krąg 30 minut", icon: CircleDot, group: "Start" },

  { id: "shadowing", label: "Shadowing", icon: Mic, group: "Mówienie i Słuchanie" },
  { id: "three-listen", label: "Zasada 3 odsłuchów", icon: Headphones, group: "Mówienie i Słuchanie" },
  { id: "mentor", label: "Rozmowa z Mentorem AI", icon: MessageSquare, group: "Mówienie i Słuchanie" },

  { id: "srs-review", label: "Powtórki SRS (pamięć)", icon: Brain, group: "Słownictwo branżowe" },
  { id: "glossary", label: "Słownik A1–C2", icon: BookMarked, group: "Słownictwo branżowe" },
  { id: "grammar", label: "Gramatyka IT/Biznes", icon: Scale, group: "Słownictwo branżowe" },

  { id: "five-sentences", label: "5 zdań dziennie", icon: PenLine, group: "Pisanie i Akademia 360°" },
  { id: "academy", label: "Akademia 7 Etapów", icon: Layers, group: "Pisanie i Akademia 360°" },
  { id: "courses", label: "Kursy YouTube", icon: Youtube, group: "Pisanie i Akademia 360°" },
  { id: "mobile-app", label: "Android APK i Widget", icon: Smartphone, group: "Pisanie i Akademia 360°" },
];

export function SidebarNav({
  activeSection,
  onSelectSection,
  cefrLevel,
  streakDays,
  circleDoneCount,
  totalXp,
  mobileOpen,
  onCloseMobile,
}: SidebarNavProps) {
  const levelMeta = CEFR_LEVELS[cefrLevel];

  const groups = Array.from(new Set(NAV_ITEMS.map((item) => item.group)));

  const navContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900/95 border-r border-slate-200 dark:border-slate-800">
      {/* Status Pills (LangEduDei style: Level, Streak, Circle, XP) */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between lg:hidden">
          <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Nawigacja A1 → C2
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Zamknij menu"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
            CEFR {cefrLevel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
            <Flame className="h-3 w-3" />
            {streakDays} {streakDays === 1 ? "dzień" : "dni"}
          </span>
          <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {circleDoneCount}/6 krąg
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="truncate">{levelMeta.weeksRange} · cel: {levelMeta.nextLevel}</span>
          <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
            {totalXp} XP
          </span>
        </div>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Sekcje nauki" className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {groups.map((group) => (
          <div key={group}>
            <p className="px-2.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {group}
            </p>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs sm:text-[13px] font-medium transition-colors ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-white" : "text-slate-400 dark:text-slate-500"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Tip Box */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <div className="rounded-lg bg-slate-100 dark:bg-slate-950/70 p-2.5 text-[11px] text-slate-600 dark:text-slate-400 flex items-start gap-2">
          <BookOpen className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
          <span>
            Słownictwo branżowe IT, Gamedev, AI i Biznes na ścieżce <strong>A1 → C2</strong>.
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-[57px] h-[calc(100vh-57px)]">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
