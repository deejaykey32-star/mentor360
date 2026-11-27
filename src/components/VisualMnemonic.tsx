import React from "react";
import type { CefrLevel, IndustryDomain } from "../types/mentor";

interface WordVisualProps {
  word: string;
  domain?: IndustryDomain | string;
  size?: "sm" | "md" | "lg";
}

interface LessonVisualBannerProps {
  domain: IndustryDomain;
  level: CefrLevel;
  lessonNumberInLevel: number;
  titlePl: string;
  keyWords: string[];
}

type VisualTheme = {
  bgFrom: string;
  bgTo: string;
  accent: string;
  soft: string;
};

function getDomainTheme(domain?: string): VisualTheme {
  switch (domain) {
    case "IT & Kodowanie":
      return { bgFrom: "#1e1b4b", bgTo: "#0f172a", accent: "#6366f1", soft: "#a5b4fc" };
    case "Gamedev & 3D":
      return { bgFrom: "#2e1065", bgTo: "#0f172a", accent: "#a855f7", soft: "#d8b4fe" };
    case "UI/UX & Produkt":
      return { bgFrom: "#083344", bgTo: "#0f172a", accent: "#06b6d4", soft: "#67e8f9" };
    case "Biznes & Klient":
      return { bgFrom: "#064e3b", bgTo: "#0f172a", accent: "#10b981", soft: "#6ee7b7" };
    case "AI & Prompty":
      return { bgFrom: "#3b0764", bgTo: "#0f172a", accent: "#ec4899", soft: "#f9a8d4" };
    case "Bezpieczeństwo & DevOps":
      return { bgFrom: "#451a03", bgTo: "#0f172a", accent: "#f59e0b", soft: "#fcd34d" };
    case "Kariera & CV":
      return { bgFrom: "#172554", bgTo: "#0f172a", accent: "#3b82f6", soft: "#93c5fd" };
    default:
      return { bgFrom: "#1e1b4b", bgTo: "#0f172a", accent: "#6366f1", soft: "#a5b4fc" };
  }
}

function renderSemanticGlyph(wordRaw: string, domain: string | undefined, theme: VisualTheme): React.ReactNode {
  const w = wordRaw.toLowerCase();

  // Bug / Issue / Error
  if (w.includes("bug") || w.includes("issue") || w.includes("error") || w.includes("fail")) {
    return (
      <g>
        <ellipse cx="32" cy="35" rx="11" ry="13" fill="#ef4444" opacity="0.22" stroke="#f87171" strokeWidth="2.2" />
        <circle cx="32" cy="20" r="5" fill="#f87171" />
        <path d="M16 28l6 3M15 36h6M16 44l6-3M48 28l-6 3M49 36h-6M48 44l-6-3" stroke="#fca5a5" strokeWidth="2" strokeLinecap="round" />
        <path d="M32 24v22" stroke="#fca5a5" strokeWidth="1.6" />
      </g>
    );
  }

  // Scope creep / Out of scope / Backlog
  if (w.includes("scope") || w.includes("backlog") || w.includes("deliverable") || w.includes("milestone")) {
    return (
      <g>
        <rect x="13" y="18" width="24" height="28" rx="4" fill={theme.accent} opacity="0.22" stroke={theme.soft} strokeWidth="2" strokeDasharray="4 2" />
        <path d="M25 32h22M41 25l7 7-7 7" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="25" cy="32" r="4" fill="#34d399" />
      </g>
    );
  }

  // Wireframe / Screen / Layout / UI / Dark mode
  if (w.includes("wireframe") || w.includes("screen") || w.includes("layout") || w.includes("menu") || w.includes("dark mode") || w.includes("ui") || w.includes("spacing")) {
    return (
      <g>
        <rect x="11" y="13" width="42" height="38" rx="5" fill="#0f172a" stroke={theme.soft} strokeWidth="2" />
        <path d="M11 22h42" stroke={theme.soft} strokeWidth="1.6" />
        <circle cx="16" cy="17.5" r="1.5" fill="#f87171" />
        <circle cx="21" cy="17.5" r="1.5" fill="#fbbf24" />
        <circle cx="26" cy="17.5" r="1.5" fill="#34d399" />
        <rect x="16" y="27" width="12" height="18" rx="2" fill={theme.accent} opacity="0.45" />
        <rect x="32" y="27" width="16" height="7" rx="2" fill={theme.soft} opacity="0.35" />
        <rect x="32" y="38" width="16" height="7" rx="2" fill="#34d399" opacity="0.55" />
      </g>
    );
  }

  // Button / Click / Tap / Affordance
  if (w.includes("button") || w.includes("affordance") || w.includes("feature")) {
    return (
      <g>
        <rect x="12" y="21" width="40" height="20" rx="10" fill={theme.accent} opacity="0.35" stroke={theme.soft} strokeWidth="2.2" />
        <path d="M23 31h18" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M38 38l8 10-3 2-8-10z" fill="#34d399" />
      </g>
    );
  }

  // 3D / Polycount / PBR / Texture / Lighting / Gamedev / Player
  if (w.includes("poly") || w.includes("pbr") || w.includes("texture") || w.includes("3d") || w.includes("asset") || w.includes("light") || w.includes("player") || w.includes("game") || w.includes("frame")) {
    return (
      <g>
        <polygon points="32,11 51,22 51,43 32,54 13,43 13,22" fill={theme.accent} opacity="0.22" stroke={theme.soft} strokeWidth="2" />
        <path d="M32 11v21m0 0l19-10M32 32L13 22M32 32v22" stroke={theme.soft} strokeWidth="1.8" />
        <circle cx="32" cy="32" r="3.5" fill="#fbbf24" />
      </g>
    );
  }

  // Audio / Loop / Voice / Sound
  if (w.includes("loop") || w.includes("sound") || w.includes("audio") || w.includes("speak") || w.includes("voice")) {
    return (
      <g>
        <path d="M16 32c0-8 7-14 16-14s16 6 16 14-7 14-16 14" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 42l-5 4 6 3" fill="none" stroke="#34d399" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M25 32v-6M30 35v-12M35 33v-8M40 31v-4" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    );
  }

  // Security / Password / Env / Zero-trust / Private / Attack surface / Proxy
  if (w.includes("password") || w.includes("private") || w.includes("env") || w.includes("trust") || w.includes("attack") || w.includes("privilege") || w.includes("secret") || w.includes("proxy") || w.includes("hardcode")) {
    return (
      <g>
        <path d="M32 11l17 7v14c0 11-7.5 18-17 21-9.5-3-17-10-17-21V18l17-7z" fill="#f59e0b" opacity="0.2" stroke="#fbbf24" strokeWidth="2.2" />
        <rect x="25" y="30" width="14" height="11" rx="2.5" fill="#fbbf24" />
        <path d="M28 30v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#fde68a" strokeWidth="2.2" />
      </g>
    );
  }

  // Rollback / Backup / Restore / Save / Upload
  if (w.includes("rollback") || w.includes("backup") || w.includes("restore") || w.includes("save") || w.includes("upload")) {
    return (
      <g>
        <path d="M20 26a15 15 0 1 1 2 18" fill="none" stroke="#34d399" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M14 25l6 2 2-6" fill="none" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="27" y="27" width="10" height="10" rx="2" fill={theme.soft} opacity="0.85" />
      </g>
    );
  }

  // Bottleneck / Latency / Speed / Velocity / Benchmark
  if (w.includes("bottleneck") || w.includes("latency") || w.includes("velocity") || w.includes("profil") || w.includes("cache") || w.includes("caching")) {
    return (
      <g>
        <path d="M18 14h28l-11 18 11 18H18l11-18-11-18z" fill={theme.accent} opacity="0.24" stroke={theme.soft} strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="3.5" fill="#fbbf24" />
        <path d="M24 46h16" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    );
  }

  // Cognitive load / Brain / AI / Prompt / Hallucination / Calibration
  if (w.includes("cognitive") || w.includes("prompt") || w.includes("hallucination") || w.includes("ai") || w.includes("context") || w.includes("epistemic") || w.includes("grounding") || w.includes("guardrail")) {
    return (
      <g>
        <circle cx="32" cy="32" r="16" fill="#ec4899" opacity="0.18" stroke="#f472b6" strokeWidth="2" />
        <path d="M32 16v6M32 42v6M16 32h6M42 32h6M21 21l4 4M39 39l4 4M43 21l-4 4M25 39l-4 4" stroke="#f9a8d4" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="32" r="6" fill="#f472b6" />
      </g>
    );
  }

  // Meeting / Team / Stakeholder / Feedback / Collaborate / Alignment
  if (w.includes("meeting") || w.includes("team") || w.includes("stakeholder") || w.includes("feedback") || w.includes("collaborat") || w.includes("alignment") || w.includes("consensus") || w.includes("mentor")) {
    return (
      <g>
        <circle cx="22" cy="24" r="6" fill={theme.soft} />
        <circle cx="42" cy="24" r="6" fill="#34d399" />
        <path d="M12 45c0-6 4.5-10 10-10s10 4 10 10" fill={theme.accent} opacity="0.4" stroke={theme.soft} strokeWidth="2" />
        <path d="M32 45c0-6 4.5-10 10-10s10 4 10 10" fill="#10b981" opacity="0.35" stroke="#34d399" strokeWidth="2" />
      </g>
    );
  }

  // Deadline / Timeline / Cadence / Retainer / Budget / ROI / Pricing
  if (w.includes("deadline") || w.includes("timeline") || w.includes("retainer") || w.includes("budget") || w.includes("roi") || w.includes("pricing") || w.includes("cadence") || w.includes("leverage")) {
    return (
      <g>
        <circle cx="32" cy="32" r="17" fill="#10b981" opacity="0.18" stroke="#34d399" strokeWidth="2.2" />
        <path d="M32 21v11l7 5" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="2.5" fill="#fbbf24" />
      </g>
    );
  }

  // Portfolio / Case study / Career / Force multiplier / Spearhead / Trade-off
  if (w.includes("portfolio") || w.includes("case study") || w.includes("trade-off") || w.includes("multiplier") || w.includes("spearhead") || w.includes("ownership") || w.includes("impact") || w.includes("mastery") || w.includes("role")) {
    return (
      <g>
        <rect x="13" y="21" width="38" height="28" rx="4" fill="#3b82f6" opacity="0.22" stroke="#93c5fd" strokeWidth="2.2" />
        <path d="M24 21v-4a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4" fill="none" stroke="#93c5fd" strokeWidth="2" />
        <path d="M22 37l6-6 5 4 9-9" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }

  // Domain fallback visual
  if (domain === "IT & Kodowanie") {
    return (
      <g>
        <path d="M24 22l-10 10 10 10M40 22l10 10-10 10M35 18l-6 28" fill="none" stroke={theme.soft} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }
  if (domain === "Gamedev & 3D") {
    return (
      <g>
        <polygon points="32,12 50,22 50,42 32,52 14,42 14,22" fill={theme.accent} opacity="0.25" stroke={theme.soft} strokeWidth="2" />
        <path d="M32 12v20l18-10M32 32L14 22M32 32v20" stroke={theme.soft} strokeWidth="1.6" />
      </g>
    );
  }
  if (domain === "UI/UX & Produkt") {
    return (
      <g>
        <rect x="13" y="14" width="38" height="36" rx="5" fill={theme.accent} opacity="0.2" stroke={theme.soft} strokeWidth="2" />
        <rect x="18" y="20" width="12" height="24" rx="2" fill={theme.soft} opacity="0.6" />
        <rect x="34" y="20" width="12" height="10" rx="2" fill="#34d399" opacity="0.7" />
        <rect x="34" y="34" width="12" height="10" rx="2" fill={theme.accent} opacity="0.8" />
      </g>
    );
  }
  if (domain === "AI & Prompty") {
    return (
      <g>
        <path d="M32 12l4.5 13.5L50 30l-13.5 4.5L32 48l-4.5-13.5L14 30l13.5-4.5z" fill="#ec4899" opacity="0.3" stroke="#f9a8d4" strokeWidth="2" strokeLinejoin="round" />
      </g>
    );
  }
  if (domain === "Bezpieczeństwo & DevOps") {
    return (
      <g>
        <path d="M32 12l16 6v14c0 10-7 17-16 20-9-3-16-10-16-20V18l16-6z" fill="#f59e0b" opacity="0.22" stroke="#fcd34d" strokeWidth="2" />
        <path d="M25 32l5 5 10-10" fill="none" stroke="#34d399" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }

  return (
    <g>
      <circle cx="32" cy="32" r="16" fill={theme.accent} opacity="0.22" stroke={theme.soft} strokeWidth="2" />
      <path d="M24 32l5 5 11-11" fill="none" stroke="#34d399" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export function WordVisual({ word, domain, size = "md" }: WordVisualProps) {
  const theme = getDomainTheme(domain);
  const dim =
    size === "sm" ? "h-11 w-11 rounded-xl" : size === "lg" ? "h-20 w-20 rounded-2xl" : "h-14 w-14 rounded-xl";
  const gradId = `wv-${word.replace(/[^a-z0-9]/gi, "").slice(0, 10) || "x"}-${size}`;

  return (
    <div
      aria-hidden="true"
      className={`${dim} shrink-0 overflow-hidden border border-white/10 shadow-sm`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.bgFrom} />
            <stop offset="100%" stopColor={theme.bgTo} />
          </linearGradient>
        </defs>
        <rect width="64" height="64" fill={`url(#${gradId})`} />
        {renderSemanticGlyph(word, domain, theme)}
      </svg>
    </div>
  );
}

export function LessonVisualBanner({
  domain,
  level,
  lessonNumberInLevel,
  titlePl,
  keyWords,
}: LessonVisualBannerProps) {
  const theme = getDomainTheme(domain);
  const gradId = `lb-${level}-${lessonNumberInLevel}`;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <svg
        viewBox="0 0 640 150"
        preserveAspectRatio="xMidYMid slice"
        className="h-32 sm:h-36 w-full block"
        role="img"
        aria-label={`Ilustracja mnemotechniczna lekcji: ${titlePl}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.bgFrom} />
            <stop offset="100%" stopColor={theme.bgTo} />
          </linearGradient>
        </defs>
        <rect width="640" height="150" fill={`url(#${gradId})`} />
        {/* Subtle decorative grid */}
        <path
          d="M0 30h640M0 60h640M0 90h640M0 120h640M80 0v150M160 0v150M240 0v150M320 0v150M400 0v150M480 0v150M560 0v150"
          stroke={theme.soft}
          strokeOpacity="0.07"
          strokeWidth="1"
        />
        <circle cx="560" cy="75" r="88" fill={theme.accent} opacity="0.16" />
        <circle cx="560" cy="75" r="56" fill={theme.accent} opacity="0.18" />

        {/* Right-side semantic illustration */}
        <g transform="translate(505, 22) scale(1.65)">
          {renderSemanticGlyph(keyWords[0] || domain, domain, theme)}
        </g>

        {/* Left-side visual memory chips */}
        <g transform="translate(24, 24)">
          <rect x="0" y="0" width="128" height="24" rx="12" fill={theme.accent} />
          <text
            x="64"
            y="16"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="11"
            fontWeight="700"
            fontFamily="system-ui, sans-serif"
          >
            {level} · LEKCJA {String(lessonNumberInLevel).padStart(3, "0")}
          </text>

          <text
            x="0"
            y="54"
            fill="#ffffff"
            fontSize="18"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            {domain}
          </text>
          <text
            x="0"
            y="78"
            fill={theme.soft}
            fontSize="12"
            fontWeight="600"
            fontFamily="ui-monospace, monospace"
          >
            {keyWords.slice(0, 3).join("  ·  ")}
          </text>
          <text
            x="0"
            y="104"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="system-ui, sans-serif"
          >
            Skojarz obraz z kluczowymi zwrotami tej lekcji
          </text>
        </g>
      </svg>
    </div>
  );
}
