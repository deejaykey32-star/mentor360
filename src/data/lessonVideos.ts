import type { CefrLevel, IndustryDomain, LessonVideoItem } from "../types/mentor";

interface DomainVideoSource {
  title: string;
  creator: string;
  videoId?: string;
  playlistId?: string;
  durationLabel: string;
  skillFocusPl: string;
}

const DOMAIN_VIDEO_POOLS: Record<IndustryDomain, DomainVideoSource[]> = {
  "IT & Kodowanie": [
    {
      title: "Full Modern React Tutorial — Web Apps",
      creator: "Net Ninja",
      videoId: "j942wKiXFu8",
      playlistId: "PL4cUxeGkcC9gZD-Tvwfod2gaISzfRiP9d",
      durationLabel: "Playlista · 32 lekcje",
      skillFocusPl: "Komponenty, stan, architektura aplikacji webowych i czytanie kodu EN",
    },
    {
      title: "React & TypeScript — Budowa Aplikacji",
      creator: "freeCodeCamp.org",
      videoId: "FJDVKeh7RJI",
      durationLabel: "2 godz.",
      skillFocusPl: "Typowanie interfejsów, bezpieczeństwo kodu i nazywanie zmiennych po angielsku",
    },
    {
      title: "Node.js & Express Backend Crash Course",
      creator: "Net Ninja",
      videoId: "zb3Qk8SG5Ms",
      playlistId: "PL4cUxeGkcC9jsz4LDYc6kv3ymONOKxwBU",
      durationLabel: "Playlista · 12 lekcji",
      skillFocusPl: "Tworzenie API, middleware i komunikacja klient–serwer",
    },
    {
      title: "React Native — Aplikacje Mobilne iOS & Android",
      creator: "Net Ninja",
      videoId: "ur6I5m2nTvk",
      playlistId: "PL4cUxeGkcC9ixPU-QkScoRBVxtPPzVjrQ",
      durationLabel: "Playlista · 35 lekcji",
      skillFocusPl: "Projektowanie aplikacji mobilnych i nawigacja dotykowa",
    },
    {
      title: "Next.js Full-Stack Production & Maintenance",
      creator: "Net Ninja",
      videoId: "A63UxsQsEbU",
      playlistId: "PL4cUxeGkcC9g9gP2onazU5-2M-AzA8eBw",
      durationLabel: "Playlista · 14 lekcji",
      skillFocusPl: "Architektura produkcyjna, cache, obsługa błędów i wydajność",
    },
  ],
  "Gamedev & 3D": [
    {
      title: "Godot 4 Beginner Tutorials — Gry 2D/3D",
      creator: "Brackeys",
      videoId: "htRjt505sPg",
      playlistId: "PLPV2KyIb3jR7ecat0FBEMv2EZgsDg6Wcv",
      durationLabel: "Playlista · 5 lekcji",
      skillFocusPl: "Pętla gry, kolizje, sygnały i zrozumiały angielski gamedev",
    },
    {
      title: "Blender 4.0 — Modelowanie 3D, Materiały PBR i Światło",
      creator: "Blender Guru",
      videoId: "B0J27sf9N1Y",
      playlistId: "PLjEaoINr3zgEPv5y--4MKpciLaoQYZB1Z",
      durationLabel: "Playlista · 14 lekcji",
      skillFocusPl: "Siatki 3D, tekstury PBR, światło studyjne i słownictwo grafików",
    },
    {
      title: "Game Design & Visual Storytelling Fundamentals",
      creator: "Brackeys",
      videoId: "G8AT01tuyrk",
      playlistId: "PLPV2KyIb3jR5kPzHBi90byfhPfPqaDW9s",
      durationLabel: "Playlista · 6 lekcji",
      skillFocusPl: "Projektowanie poziomów, game feel i myślenie projektowe",
    },
    {
      title: "How to Make a Video Game in Unity (3D)",
      creator: "Brackeys",
      videoId: "j48LtUkZRjU",
      playlistId: "PLPV2KyIb3jR53Jce9hP7G5xC4O9AgnOuL",
      durationLabel: "Playlista · 11 lekcji",
      skillFocusPl: "Fizyka 3D, sterowanie graczem i eksport wieloplatformowy",
    },
    {
      title: "Harvard CS50 Game Development — Sprites, Audio & 3D",
      creator: "Harvard CS50",
      videoId: "b16rgLIf8I4",
      playlistId: "PLhQjrBD2T383Vx9-4vJYFsJbvZ_D17Qzh",
      durationLabel: "Playlista · 13 wykładów",
      skillFocusPl: "Wykłady akademickie EN: architektura gier, audio, shadery",
    },
  ],
  "UI/UX & Produkt": [
    {
      title: "Learn UI/UX Design in 30 Days",
      creator: "DesignCourse",
      videoId: "X-_eMAaPv5I",
      playlistId: "PL0lNJEnwfVVOQ8qKmLoT7tLdTDKhEDzmG",
      durationLabel: "Playlista · 30 lekcji",
      skillFocusPl: "Hierarchia wizualna, kontrast, whitespace i krytyka UI po angielsku",
    },
    {
      title: "Figma UI Design — Pełny Kurs od Zera",
      creator: "freeCodeCamp.org",
      videoId: "c9Wg6Cb_YlU",
      durationLabel: "10 godz.",
      skillFocusPl: "Wireframing, AutoLayout, Design Systemy i przekazywanie do kodu",
    },
    {
      title: "HTML & CSS Modern Layout Crash Course",
      creator: "Net Ninja",
      videoId: "hu-q2zYwEYs",
      playlistId: "PL4cUxeGkcC9ivBf_eKCPIAYXWzLlPAm6G",
      durationLabel: "Playlista · 11 lekcji",
      skillFocusPl: "Semantyczny HTML, Flexbox, Grid i responsywność mobile-first",
    },
    {
      title: "Rive — Interaktywne Animacje 2D do Aplikacji i Gier",
      creator: "DesignCourse",
      videoId: "NOiD8HtvczA",
      playlistId: "PL0lNJEnwfVVOo98c_UQYzWWCjo0a9clFr",
      durationLabel: "Playlista · 18 lekcji",
      skillFocusPl: "Mikrointerakcje, maszyny stanów i płynność UX",
    },
  ],
  "Biznes & Klient": [
    {
      title: "English Communication and Soft Skills for Tech",
      creator: "English For IT™",
      videoId: "KmLKazPdUns",
      playlistId: "PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77",
      durationLabel: "Playlista · 18 lekcji",
      skillFocusPl: "Soft skills: prowadzenie spotkań, asertywność, negocjacje z klientem",
    },
    {
      title: "Vocabulary for Tech Professionals",
      creator: "English For IT™",
      videoId: "987EkZVmGEc",
      playlistId: "PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT",
      durationLabel: "Playlista · 14 lekcji",
      skillFocusPl: "Słownictwo biznesowe, maile, prezentacje i idiomy IT",
    },
    {
      title: "Agile Management — Google Project Management",
      creator: "Grow with Google",
      videoId: "km7n3DI5IWk",
      durationLabel: "1 godz.",
      skillFocusPl: "User Stories, praca iteracyjna, współpraca z Product Ownerem",
    },
    {
      title: "Project Management & Scope Control",
      creator: "Simplilearn",
      videoId: "1-P7fbsOJZM",
      playlistId: "PLaOE7Si60zG0-80PvajfSuR_ai4VclMQy",
      durationLabel: "Playlista · 8 lekcji",
      skillFocusPl: "Kontrola zakresu (scope creep), budżet, wyceny i zarządzanie ryzykiem",
    },
    {
      title: "Scrum Master Tutorial w Praktyce",
      creator: "Grow with Google",
      videoId: "eYLf0z3Xhok",
      durationLabel: "45 min.",
      skillFocusPl: "Daily stand-up, facylitacja zespołu i dowożenie wartości",
    },
  ],
  "AI & Prompty": [
    {
      title: "Gemini CLI & AI-Assisted Development Workflow",
      creator: "Net Ninja",
      videoId: "1AF5pFGwRTM",
      playlistId: "PL4cUxeGkcC9h-AKdBSCRpqjD3y6T7Xgrb",
      durationLabel: "Playlista · 10 lekcji",
      skillFocusPl: "Inżynieria kontekstu, praca z agentem AI i automatyzacja",
    },
    {
      title: "Git Worktrees — Praca Równoległa z Agentami AI",
      creator: "Net Ninja",
      videoId: "Vf_0QpLsFRs",
      playlistId: "PL4cUxeGkcC9iUtQh7Aja3TGfbdd7Z-K0W",
      durationLabel: "Playlista · 5 lekcji",
      skillFocusPl: "Bezpieczne eksperymenty z AI na izolowanych gałęziach",
    },
    {
      title: "IT English Grammar for Prompts & Specs",
      creator: "English For IT™",
      videoId: "7E8z3foknhM",
      playlistId: "PLJEIgjwNUwH_m1KmCedjoaNmDCC0InJmI",
      durationLabel: "Playlista · 6 lekcji",
      skillFocusPl: "Precyzyjna gramatyka angielska do pisania jasnych promptów i specyfikacji",
    },
  ],
  "Bezpieczeństwo & DevOps": [
    {
      title: "Git and GitHub for Beginners — Crash Course",
      creator: "freeCodeCamp.org",
      videoId: "RGOj5yH7evk",
      durationLabel: "1.2 godz.",
      skillFocusPl: "Commity, branchowanie, Pull Requesty i higiena repozytorium",
    },
    {
      title: "Docker, Kontenery i Wdrażanie Produkcyjne",
      creator: "TechWorld with Nana",
      videoId: "jPdIRX6q4jA",
      playlistId: "PLy7NrYWoggjwPggqtFsI_zMAwvG0SqYCb",
      durationLabel: "Playlista · 33 lekcje",
      skillFocusPl: "Wdrażanie zero-downtime, konteneryzacja i architektura produkcji",
    },
    {
      title: "Cyber Security Full Course — Ochrona Aplikacji i Kluczy",
      creator: "Simplilearn",
      videoId: "inWWhr5tnEA",
      playlistId: "PLEiEAq2VkUUJfPOj5nRounXvf3n17PCft",
      durationLabel: "Playlista · 100 lekcji",
      skillFocusPl: "Ochrona API, szyfrowanie, uwierzytelnianie i modelowanie zagrożeń",
    },
    {
      title: "DevOps Zero to Hero — Sekrety, Chmura i CI/CD",
      creator: "Abhishek Veeramalla",
      videoId: "neG2MFVFji0",
      playlistId: "PLdpzxOOAlwvIKMhk8WhzN1pYoJ1YU8Csa",
      durationLabel: "Playlista · 59 lekcji",
      skillFocusPl: "Automatyzacja wdrożeń, sekrety .env i niezawodność systemów",
    },
  ],
  "Kariera & CV": [
    {
      title: "Job Interview English — Odpowiedzi Rekrutacyjne",
      creator: "Business English Pod",
      videoId: "AKUxbgjR9sg",
      playlistId: "PLh0bLFae5jiqVXPHV9ijs-3z7QsSaXzUw",
      durationLabel: "Playlista · 3 lekcje",
      skillFocusPl: "Metoda STAR, pytania behawioralne i autoprezentacja po angielsku",
    },
    {
      title: "GitHub Portfolio & Open Source Workflow",
      creator: "freeCodeCamp.org",
      videoId: "apGV9Kg7ics",
      durationLabel: "1.1 godz.",
      skillFocusPl: "Budowanie profesjonalnego portfolio, README i opisywanie projektów",
    },
    {
      title: "Tech Interview & Problem Solving (Think Out Loud)",
      creator: "NeetCode",
      videoId: "KLlXCFG5TnA",
      playlistId: "PLot-Xpze53ldVwtstag2TL4HQhAnC8ATf",
      durationLabel: "Playlista · 75 zadań",
      skillFocusPl: "Głośne myślenie po angielsku na rozmowie technicznej i analiza rozwiązań",
    },
  ],
};

const CEFR_WATCH_TIPS: Record<CefrLevel, string> = {
  A1: "Poziom A1: ustaw tempo 0.75x i włącz napisy angielskie (CC). Obejrzyj 3–4 minuty i wyłap 3–4 podstawowe słowa z ekranu.",
  A2: "Poziom A2: oglądaj w tempie 0.85x z napisami EN. Zatrzymaj film po 5 minutach i powiedz 2 zdania, co autor właśnie pokazał.",
  B1: "Poziom B1: oglądaj w tempie 0.9x–1.0x z napisami EN. Zapisuj nieznane zwroty branżowe do SRS i powtarzaj definicje na głos.",
  B2: "Poziom B2: obejrzyj 5-minutowy fragment raz bez napisów, potem z napisami EN. Zwróć uwagę na argumentację i słowa łączące.",
  C1: "Poziom C1: oglądaj w tempie 1.0x–1.15x bez napisów. Analizuj styl wypowiedzi, hedging w dyskusji i precyzję terminów architektonicznych.",
  C2: "Poziom C2: oglądaj bez napisów w tempie natywnym (1.15x). Zwracaj uwagę na rejestr, niuanse strategiczne i sposób przekonywania odbiorcy.",
};

const ALL_DOMAINS: IndustryDomain[] = [
  "IT & Kodowanie",
  "Gamedev & 3D",
  "UI/UX & Produkt",
  "Biznes & Klient",
  "AI & Prompty",
  "Bezpieczeństwo & DevOps",
  "Kariera & CV",
];

function buildEmbedUrl(src: DomainVideoSource): string {
  if (src.playlistId && src.videoId) {
    return `https://www.youtube.com/embed/${src.videoId}?list=${src.playlistId}&rel=0`;
  }
  if (src.playlistId) {
    return `https://www.youtube.com/embed/videoseries?list=${src.playlistId}&rel=0`;
  }
  if (src.videoId) {
    return `https://www.youtube.com/embed/${src.videoId}?rel=0`;
  }
  return "";
}

function buildWatchUrl(src: DomainVideoSource): string {
  if (src.playlistId) {
    return `https://www.youtube.com/playlist?list=${src.playlistId}`;
  }
  if (src.videoId) {
    return `https://www.youtube.com/watch?v=${src.videoId}`;
  }
  return "https://www.youtube.com";
}

/**
 * Returns 7 curated YouTube videos for any lesson (1 per industry domain),
 * placing the lesson's primary domain first so the learner starts with their main topic
 * and can switch across all 7 industries inside the same lesson.
 */
export function getLessonIndustryVideos(
  lessonNumber: number,
  level: CefrLevel,
  primaryDomain: IndustryDomain
): LessonVideoItem[] {
  const orderedDomains: IndustryDomain[] = [
    primaryDomain,
    ...ALL_DOMAINS.filter((d) => d !== primaryDomain),
  ];

  return orderedDomains.map((domain, domIdx) => {
    const pool = DOMAIN_VIDEO_POOLS[domain];
    const picked = pool[(lessonNumber + domIdx - 1) % pool.length];
    return {
      domain,
      title: picked.title,
      creator: picked.creator,
      embedUrl: buildEmbedUrl(picked),
      watchUrl: buildWatchUrl(picked),
      durationLabel: picked.durationLabel,
      skillFocusPl: picked.skillFocusPl,
      cefrWatchTipPl: CEFR_WATCH_TIPS[level],
    };
  });
}
