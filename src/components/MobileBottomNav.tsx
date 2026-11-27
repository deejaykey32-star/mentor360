import React from "react";
import { Brain, GraduationCap, Home, LayoutGrid, Mic } from "lucide-react";
import { AppSectionId } from "../types/mentor";

interface MobileBottomNavProps {
  activeSection: AppSectionId;
  onSelectSection: (section: AppSectionId) => void;
  onOpenMoreMenu: () => void;
}

export function MobileBottomNav({
  activeSection,
  onSelectSection,
  onOpenMoreMenu,
}: MobileBottomNavProps) {
  const items: Array<{
    id: AppSectionId | "more";
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "dashboard", label: "Pulpit", icon: Home },
    { id: "cefr-course", label: "Kurs", icon: GraduationCap },
    { id: "shadowing", label: "Mów", icon: Mic },
    { id: "srs-review", label: "Powtórki", icon: Brain },
    { id: "more", label: "Więcej", icon: LayoutGrid },
  ];

  const primaryIds = new Set<AppSectionId>([
    "dashboard",
    "cefr-course",
    "shadowing",
    "srs-review",
  ]);

  return (
    <nav
      aria-label="Dolna nawigacja mobilna"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-5 gap-1 px-1.5 pt-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isMore = item.id === "more";
          const isActive = isMore
            ? !primaryIds.has(activeSection)
            : activeSection === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => (isMore ? onOpenMoreMenu() : onSelectSection(item.id as AppSectionId))}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 min-h-[48px] transition-colors ${
                isActive
                  ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50/80 dark:bg-indigo-950/40"
                  : "text-slate-500 dark:text-slate-400 active:bg-slate-100 dark:active:bg-slate-800/70"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-semibold leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
