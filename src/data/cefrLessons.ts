import type { CefrLesson, CefrLevel, IndustryDomain } from "../types/mentor";
import { CEFR_VOCAB_BANK } from "./cefrCurriculum";
import { LESSONS_A1_A2 } from "./lessonsA1A2";
import { LESSONS_B1_B2 } from "./lessonsB1B2";
import { LESSONS_C1_C2 } from "./lessonsC1C2";

export const LESSONS_PER_LEVEL = 120;
export const TOTAL_LESSONS_COUNT = LESSONS_PER_LEVEL * 6; // 720 lessons A1 -> C2

export interface LevelModuleMeta {
  moduleNumber: number; // 1..12
  titlePl: string;
  domain: IndustryDomain;
  fromLessonInLevel: number;
  toLessonInLevel: number;
}

export const LEVEL_MODULES: LevelModuleMeta[] = [
  { moduleNumber: 1, titlePl: "Fundamenty i Komunikacja Branżowa", domain: "Biznes & Klient", fromLessonInLevel: 1, toLessonInLevel: 10 },
  { moduleNumber: 2, titlePl: "IT & Kodowanie: Architektura i Praktyka", domain: "IT & Kodowanie", fromLessonInLevel: 11, toLessonInLevel: 20 },
  { moduleNumber: 3, titlePl: "Gamedev & 3D: Produkcja, Grafika i Silniki", domain: "Gamedev & 3D", fromLessonInLevel: 21, toLessonInLevel: 30 },
  { moduleNumber: 4, titlePl: "UI/UX & Produkt: Badania, Design Systemy i Mobile", domain: "UI/UX & Produkt", fromLessonInLevel: 31, toLessonInLevel: 40 },
  { moduleNumber: 5, titlePl: "Biznes & Klient: Wyceny, Umowy i Negocjacje", domain: "Biznes & Klient", fromLessonInLevel: 41, toLessonInLevel: 50 },
  { moduleNumber: 6, titlePl: "AI & Prompty: Inżynieria Kontekstu i Automatyzacja", domain: "AI & Prompty", fromLessonInLevel: 51, toLessonInLevel: 60 },
  { moduleNumber: 7, titlePl: "Bezpieczeństwo & DevOps: Chmura, CI/CD i Audyt", domain: "Bezpieczeństwo & DevOps", fromLessonInLevel: 61, toLessonInLevel: 70 },
  { moduleNumber: 8, titlePl: "Kariera & CV: Portfolio, Rekrutacja i Leadership", domain: "Kariera & CV", fromLessonInLevel: 71, toLessonInLevel: 80 },
  { moduleNumber: 9, titlePl: "Soft Skills: Spotkania, Asertywność i Zespół", domain: "Biznes & Klient", fromLessonInLevel: 81, toLessonInLevel: 90 },
  { moduleNumber: 10, titlePl: "Laboratorium Filmów YouTube (Listening & Notes)", domain: "IT & Kodowanie", fromLessonInLevel: 91, toLessonInLevel: 100 },
  { moduleNumber: 11, titlePl: "Studia Przypadków (Case Labs: 7 Branż)", domain: "UI/UX & Produkt", fromLessonInLevel: 101, toLessonInLevel: 110 },
  { moduleNumber: 12, titlePl: "Projekt Końcowy, Egzamin i Awans CEFR", domain: "Kariera & CV", fromLessonInLevel: 111, toLessonInLevel: 120 },
];

const MODULE_SUBTOPICS: Record<number, Array<{ topicPl: string; hardPl: string; softPl: string; scenarioEn: string }>> = {
  2: [
    { topicPl: "Zmienne, typy i czytanie dokumentacji", hardPl: "Typy danych i składnia TypeScript", softPl: "Samodzielne czytanie dokumentacji EN", scenarioEn: "explaining data types in code review" },
    { topicPl: "Komponenty wielokrotnego użytku i props", hardPl: "Architektura komponentów React", softPl: "Wspólne nazewnictwo z zespołem UI", scenarioEn: "reviewing reusable React components" },
    { topicPl: "Zarządzanie stanem i przepływ danych", hardPl: "Hooki stanu i synchronizacja danych", softPl: "Jasne opisywanie logiki biznesowej", scenarioEn: "discussing clean state management" },
    { topicPl: "Pętle asynchroniczne i obsługa API", hardPl: "Async/await, fetch i obsługa błędów HTTP", softPl: "Spokojne raportowanie problemów z API", scenarioEn: "handling async API timeouts" },
    { topicPl: "Debugowanie logów i przypadki brzegowe", hardPl: "Analiza stack trace i edge cases", softPl: "Rzeczowa komunikacja podczas awarii", scenarioEn: "debugging edge cases before release" },
    { topicPl: "Testy jednostkowe i integracyjne", hardPl: "Unit tests i regresja", softPl: "Dbanie o jakość pracy całego zespołu", scenarioEn: "writing automated tests for core flows" },
    { topicPl: "Optymalizacja wydajności i profilowanie", hardPl: "Profiling, bundle size i lazy loading", softPl: "Argumentacja oparta na pomiarach", scenarioEn: "removing a performance bottleneck" },
    { topicPl: "Backend Express i funkcje Edge Serverless", hardPl: "REST API, middleware i Workers", softPl: "Tłumaczenie architektury biznesowi", scenarioEn: "deploying serverless edge endpoints" },
    { topicPl: "Aplikacje mobilne i cross-platform", hardPl: "React Native / PWA / responsywność", softPl: "Empatia wobec użytkownika na telefonie", scenarioEn: "optimizing cross-platform mobile UX" },
    { topicPl: "Refaktoryzacja i przegląd kodu (Code Review)", hardPl: "Clean code, decoupling i dług techniczny", softPl: "Konstruktywny, uprzejmy feedback w PR", scenarioEn: "delivering helpful code review comments" },
  ],
  3: [
    { topicPl: "Pętla gry (Game Loop) i sterowanie postacią", hardPl: "Delta time, input i fizyka ruchu", softPl: "Proste tłumaczenie mechanik graczom", scenarioEn: "tuning character movement feel" },
    { topicPl: "Modelowanie 3D i optymalizacja siatki (Polycount)", hardPl: "Low-poly, retopologia i eksport glTF", softPl: "Współpraca grafika 3D z programistą", scenarioEn: "reducing 3D mesh polycount for WebGL" },
    { topicPl: "Materiały PBR: albedo, roughness i normal maps", hardPl: "Workflow PBR w Blender/Unity/Godot", softPl: "Uzgadnianie stylu artystycznego (art direction)", scenarioEn: "reviewing PBR textures under dynamic light" },
    { topicPl: "Oświetlenie sceny, cienie i klimat", hardPl: "Rim lighting, baked vs real-time light", softPl: "Dawanie konkretnego feedbacku wizualnego", scenarioEn: "balancing lighting within frame budget" },
    { topicPl: "Animacje 2D/3D, sprite sheets i maszyny stanów", hardPl: "Rive, keyframes i blending animacji", softPl: "Koordynacja harmonogramu produkcji", scenarioEn: "integrating smooth character animations" },
    { topicPl: "Udźwiękowienie gry: SFX i bezszwowe pętle audio", hardPl: "Seamless loops, mastering bez clippingu", softPl: "Budowanie emocji przez dźwięk", scenarioEn: "prompting clean ambient audio loops" },
    { topicPl: "Projektowanie poziomów i prowadzenie gracza", hardPl: "Level design, pacing i safe-zones", softPl: "Obserwacja playtesterów bez podpowiadania", scenarioEn: "iterating level flow after playtesting" },
    { topicPl: "HUD i interfejs gry na małych ekranach", hardPl: "Czytelny HUD i 70% wolnego pola widzenia", softPl: "Redukcja przeciążenia informacyjnego", scenarioEn: "simplifying an RPG inventory HUD" },
    { topicPl: "Budżet klatki 16ms i optymalizacja 60 FPS", hardPl: "Frame budget, draw calls i kompresja Draco", softPl: "Świadome kompromisy jakość vs płynność", scenarioEn: "hitting steady 60 FPS on mobile" },
    { topicPl: "Vertical Slice i pitch gry dla wydawcy", hardPl: "Prototyp przekrojowy i eksport multi-platform", softPl: "Przekonująca prezentacja wizji gry", scenarioEn: "pitching a playable vertical slice" },
  ],
  4: [
    { topicPl: "Architektura informacji i mapa ekranów", hardPl: "User flow, sitemap i priorytety treści", softPl: "Słuchanie potrzeb użytkownika przed rysowaniem", scenarioEn: "mapping a frictionless signup flow" },
    { topicPl: "Wireframing i szybkie testy makiet", hardPl: "Low-fidelity wireframes w Figmie", softPl: "Otwartość na wczesne odrzucenie słabego pomysłu", scenarioEn: "validating wireframes with early users" },
    { topicPl: "Hierarchia wizualna, typografia i whitespace", hardPl: "Skala czcionek, siatka 8px i focal point", softPl: "Klarowne uzasadnianie wyborów estetycznych", scenarioEn: "improving visual hierarchy on a landing page" },
    { topicPl: "Tryb ciemny (Dark Mode) i kontrast WCAG AA", hardPl: "Dostępność cyfrowa i bezpieczne palety", softPl: "Projektowanie włączające (inclusive design)", scenarioEn: "auditing dark mode contrast for accessibility" },
    { topicPl: "Design System i tokeny projektowe", hardPl: "Design tokens, warianty i stany komponentów", softPl: "Ułatwianie pracy programistom (handoff)", scenarioEn: "syncing Figma design tokens with Tailwind" },
    { topicPl: "Ergonomia smartfona i strefa kciuka", hardPl: "Dolna nawigacja, pola 48px i zero overflow", softPl: "Empatia dla nauki w ruchu (one-handed UX)", scenarioEn: "redesigning navigation for one-handed phone use" },
    { topicPl: "Obciążenie poznawcze i stopniowe odsłanianie", hardPl: "Cognitive load i progressive disclosure", softPl: "Odwaga do usuwania zbędnych widżetów", scenarioEn: "reducing cognitive load on a busy dashboard" },
    { topicPl: "Onboarding i Time to Value", hardPl: "Pierwsze 30 sekund użytkownika w aplikacji", softPl: "Budowanie zaufania od pierwszego kliknięcia", scenarioEn: "cutting time to value in onboarding" },
    { topicPl: "Badania użyteczności i analiza drop-off", hardPl: "Usability testing i lejki konwersji", softPl: "Zadawanie otwartych pytań bez sugerowania", scenarioEn: "analyzing user drop-off after testing" },
    { topicPl: "Przekazanie projektu (Handoff) i krytyka UX", hardPl: "Specyfikacja stanów loading/empty/error", softPl: "Kultura partnerskiego design critique", scenarioEn: "running a constructive design handoff" },
  ],
  5: [
    { topicPl: "Pierwsza rozmowa z klientem (Discovery Call)", hardPl: "Pytania o cel, grupę docelową i budżet", softPl: "Aktywne słuchanie i parafrazowanie", scenarioEn: "leading a client discovery call" },
    { topicPl: "Tworzenie bezpiecznego Briefu Projektowego", hardPl: "In-Scope, Out-of-Scope i deliverables", softPl: "Jasne stawianie granic na starcie", scenarioEn: "locking MVP deliverables in a brief" },
    { topicPl: "Ochrona przed Scope Creep w trakcie prac", hardPl: "Change request i wycena Fazy 2", softPl: "Asertywne i uprzejme mówienie 'nie'", scenarioEn: "handling an out-of-scope client request" },
    { topicPl: "Wycena etapowa 30/40/30 i Milestones", hardPl: "Podział płatności powiązany z odbiorami", softPl: "Pewna komunikacja finansowa bez stresu", scenarioEn: "proposing a 3-milestone payment schedule" },
    { topicPl: "Praca w Agile/Scrum z klientem", hardPl: "Backlog, sprint review i priorytetyzacja", softPl: "Transparentność postępów co tydzień", scenarioEn: "prioritizing the next sprint backlog" },
    { topicPl: "Uprzejme maile statusowe i podsumowania", hardPl: "Struktura BLUF, action items i ETA", softPl: "Oszczędzanie czasu decydentów", scenarioEn: "sending a concise weekly status email" },
    { topicPl: "Trudne rozmowy o opóźnieniach i ryzykach", hardPl: "Heads-up i plan awaryjny (contingency)", softPl: "Budowanie zaufania przez wczesną szczerość", scenarioEn: "communicating a timeline risk early" },
    { topicPl: "Oferta utrzymania powdrożeniowego (Retainer)", hardPl: "SLA, aktualizacje i stały abonament", softPl: "Sprzedaż bezpieczeństwa i ciągłości biznesu", scenarioEn: "pitching a monthly maintenance retainer" },
    { topicPl: "Negocjacje stawek i wycena wartości (ROI)", hardPl: "Value-based pricing i zwrot z inwestycji", softPl: "Spokojne odpowiadanie na obiekcje cenowe", scenarioEn: "justifying project value through ROI" },
    { topicPl: "Pitch biznesowy i podsumowanie kwartalne", hardPl: "Executive summary i de-risking roadmapy", softPl: "Perswazja oparta na faktach i wynikach", scenarioEn: "delivering an executive project pitch" },
  ],
  6: [
    { topicPl: "Anatomia skutecznego promptu po angielsku", hardPl: "Rola, kontekst, ograniczenia i format", softPl: "Precyzyjne formułowanie myśli", scenarioEn: "writing a structured system prompt" },
    { topicPl: "Ustrukturyzowane odpowiedzi JSON i schematy", hardPl: "Response schemas i deterministic output", softPl: "Dbałość o niezawodność integracji", scenarioEn: "enforcing strict JSON output schemas" },
    { topicPl: "Zarządzanie oknem kontekstowym (Context Engineering)", hardPl: "Kompresja kontekstu i dobór przykładów", softPl: "Selekcja najważniejszych informacji", scenarioEn: "optimizing prompt context window usage" },
    { topicPl: "Promptowanie multimediów: 2D, 3D PBR i Audio", hardPl: "Master Style Block i spójność assetów", softPl: "Kreatywna iteracja z narzędziami AI", scenarioEn: "generating consistent 3D and audio assets" },
    { topicPl: "Kodowanie z AI i przegląd wygenerowanego kodu", hardPl: "Weryfikacja typów, testów i bezpieczeństwa", softPl: "Krytyczne myślenie zamiast ślepego kopiowania", scenarioEn: "auditing AI-generated TypeScript modules" },
    { topicPl: "Ograniczanie halucynacji i Grounding", hardPl: "Osadzanie w źródłach i ewaluacja", softPl: "Uczciwa komunikacja granic AI", scenarioEn: "reducing LLM hallucinations via grounding" },
    { topicPl: "Głosowe AI (TTS) i rozpoznawanie mowy", hardPl: "Audio streaming, cache i fallback przeglądarki", softPl: "Projektowanie naturalnych interakcji głosowych", scenarioEn: "building a reliable AI voice tutor" },
    { topicPl: "Workflow z agentami AI i narzędziami (Tool Calling)", hardPl: "Orkiestracja kroków i guardrails", softPl: "Projektowanie nadzoru human-in-the-loop", scenarioEn: "adding guardrails to an AI agent workflow" },
    { topicPl: "Ewaluacja jakości i kalibracja odpowiedzi AI", hardPl: "Zestawy testowe, latency i koszty tokenów", softPl: "Ciągłe doskonalenie na podstawie danych", scenarioEn: "benchmarking prompt quality and latency" },
    { topicPl: "Strategia AI: Build vs Buy i Vendor Lock-in", hardPl: "Adaptery API, przenośność i defensible moat", softPl: "Długofalowe myślenie produktowe", scenarioEn: "designing vendor-agnostic AI adapters" },
  ],
  7: [
    { topicPl: "Git podstawy: commity, gałęzie i historia", hardPl: "Git flow, czyste opisy commitów EN", softPl: "Przejrzysta współpraca w repozytorium", scenarioEn: "writing clear English commit messages" },
    { topicPl: "Pull Requesty i rozwiązywanie konfliktów", hardPl: "Merge, rebase i małe atomowe PR-y", softPl: "Kultura wzajemnego wsparcia w PR", scenarioEn: "resolving merge conflicts calmly" },
    { topicPl: "Higiena sekretów: .gitignore, .env i klucze API", hardPl: "Ochrona zmiennych środowiskowych", softPl: "Odpowiedzialność za dane firmy i klientów", scenarioEn: "preventing secret leaks on GitHub" },
    { topicPl: "Serwerowe proxy i ochrona endpointów AI", hardPl: "Cloudflare Pages Functions i rate limiting", softPl: "Przewidywanie nadużyć przed premierą", scenarioEn: "securing API keys behind an edge proxy" },
    { topicPl: "Środowisko Staging i kopie zapasowe (Backup)", hardPl: "Preview deploys i testy przed produkcją", softPl: "Dyscyplina checklisty wdrożeniowej", scenarioEn: "verifying a release on staging first" },
    { topicPl: "Wdrożenia CI/CD i Cloudflare Wrangler", hardPl: "Automatyczne buildy i instant rollback", softPl: "Spokój podczas publikacji nowej wersji", scenarioEn: "automating Cloudflare Pages deployments" },
    { topicPl: "Konteneryzacja (Docker) i spójność środowisk", hardPl: "Obrazy, zmienne i powtarzalne buildy", softPl: "Eliminowanie wymówki 'u mnie działa'", scenarioEn: "standardizing local and production builds" },
    { topicPl: "Monitoring, logi i obserwowalność produkcji", hardPl: "Error tracking, alerty i metryki uptime", softPl: "Proaktywne wykrywanie usterek", scenarioEn: "tracing production API errors with logs" },
    { topicPl: "Raporty po incydentach (Blameless Post-mortem)", hardPl: "Root cause analysis i plan naprawczy", softPl: "Bezpieczeństwo psychologiczne zespołu", scenarioEn: "leading a blameless incident post-mortem" },
    { topicPl: "Architektura Zero-Trust i zasada Least Privilege", hardPl: "Tokeny o zawężonym zakresie i audyt", softPl: "Komunikacja ryzyka na poziomie audytu", scenarioEn: "hardening deployments under zero-trust" },
  ],
  8: [
    { topicPl: "Autoprezentacja i profil zawodowy po angielsku", hardPl: "Bio, headline LinkedIn i podsumowanie roli", softPl: "Naturalna pewność siebie bez przechwalania", scenarioEn: "introducing your background in 60 seconds" },
    { topicPl: "Budowanie Portfolio i czystego README na GitHub", hardPl: "Live demo, zrzuty ekranu i instrukcja", softPl: "Dbałość o pierwsze wrażenie rekrutera", scenarioEn: "polishing a GitHub project README" },
    { topicPl: "Case Study: Wyzwanie → Rozwiązanie → Wynik", hardPl: "Opisywanie procesu i mierzalnych metryk", softPl: "Storytelling pokazujący myślenie produktowe", scenarioEn: "writing an impactful portfolio case study" },
    { topicPl: "Punktatory CV w formule XYZ po angielsku", hardPl: "Czasowniki akcji i liczby w CV", softPl: "Zwięzłe pokazywanie realnego wpływu", scenarioEn: "upgrading CV bullets with measurable impact" },
    { topicPl: "Pytania behawioralne i metoda STAR", hardPl: "Situation, Task, Action, Result", softPl: "Spokojne omawianie trudnych sytuacji", scenarioEn: "answering behavioral questions using STAR" },
    { topicPl: "Rozmowa techniczna: głośne myślenie (Think Out Loud)", hardPl: "Analiza problemu i kompromisów na żywo", softPl: "Współpraca z rekruterem podczas zadania", scenarioEn: "thinking out loud during a tech interview" },
    { topicPl: "Omawianie kompromisów (Trade-offs) na rozmowie", hardPl: "Architektura, czas i koszty decyzji", softPl: "Dojrzałość inżynierska i pokora", scenarioEn: "explaining a difficult architectural trade-off" },
    { topicPl: "Rozmowa o wynagrodzeniu i warunkach współpracy", hardPl: "Widełki, B2B/UoP i zakres obowiązków", softPl: "Rzeczowe negocjacje bez skrępowania", scenarioEn: "discussing compensation expectations professionally" },
    { topicPl: "Mentoring, Code Review i inicjatywy lidera", hardPl: "Spearheading i wpływ międzyzespołowy", softPl: "Wspieranie rozwoju młodszych kolegów", scenarioEn: "describing technical leadership in interviews" },
    { topicPl: "Pozycjonowanie Senior/Principal i wystąpienia", hardPl: "Force multiplier, RFC i tech talks", softPl: "Budowanie marki eksperta w branży", scenarioEn: "positioning your impact as a force multiplier" },
  ],
  9: [
    { topicPl: "Aktywne słuchanie i parafrazowanie ustaleń", hardPl: "Notatki ze spotkania i podsumowanie", softPl: "Upewnianie się, że obie strony rozumieją to samo", scenarioEn: "confirming shared understanding after a call" },
    { topicPl: "Zadawanie trafnych pytań doprecyzowujących", hardPl: "Pytania otwarte o kontekst i priorytety", softPl: "Ciekawość bez oceniania rozmówcy", scenarioEn: "asking sharp clarifying questions" },
    { topicPl: "Uprzejme przerywanie i przejmowanie głosu na callu", hardPl: "Zwroty dyskusyjne EN na spotkaniach", softPl: "Kultura prowadzenia wieloosobowego spotkania", scenarioEn: "jumping into a fast remote discussion politely" },
    { topicPl: "Dawanie konstruktywnego feedbacku bez ranienia", hardPl: "Model SBI (Situation–Behavior–Impact)", softPl: "Oddzielanie problemu od osoby", scenarioEn: "giving actionable peer feedback kindly" },
    { topicPl: "Przyjmowanie krytyki i zamiana jej w akcję", hardPl: "Lista poprawek i potwierdzenie wdrożenia", softPl: "Dojrzałość emocjonalna bez defensywy", scenarioEn: "responding constructively to tough critique" },
    { topicPl: "Asertywne zarządzanie czasem i priorytetami", hardPl: "Macierz pilne/ważne i realistyczne ETA", softPl: "Ochrona skupienia (deep work) w zespole", scenarioEn: "pushing back on unrealistic rush requests" },
    { topicPl: "Komunikacja asynchroniczna na Slacku i Teams", hardPl: "Jedna kompletna wiadomość zamiast 'Hi'", softPl: "Szacunek dla czasu kolegów z innych stref", scenarioEn: "writing crystal-clear async Slack updates" },
    { topicPl: "Facylitacja burzy mózgów i podejmowanie decyzji", hardPl: "Głosowanie, konsensus i właściciel decyzji", softPl: "Włączanie cichszych osób do dyskusji", scenarioEn: "facilitating a remote decision workshop" },
    { topicPl: "Rozwiązywanie sporów technicznych w zespole", hardPl: "Porównanie opcji w tabeli plusów/minusów", softPl: "Szukanie wspólnego celu zamiast racji", scenarioEn: "mediating a technical disagreement objectively" },
    { topicPl: "Praca w środowisku wielokulturowym po angielsku", hardPl: "Różnice stylu bezpośredniego i pośredniego", softPl: "Takt, jasność i brak nieporozumień", scenarioEn: "collaborating smoothly across global cultures" },
  ],
  10: [
    { topicPl: "Słuchanie ze zrozumieniem: kursy IT i React na YouTube", hardPl: "Wyłapywanie słów kluczowych z tutorialu", softPl: "Cierpliwość przy szybkim tempie natywnym", scenarioEn: "summarizing a YouTube coding tutorial" },
    { topicPl: "Słuchanie ze zrozumieniem: Blender i Gamedev (Brackeys)", hardPl: "Łączenie instrukcji głosowych z akcją na ekranie", softPl: "Notowanie skrótów i terminów w locie", scenarioEn: "following a 3D gamedev walkthrough in English" },
    { topicPl: "Słuchanie ze zrozumieniem: krytyka UI/UX (DesignCourse)", hardPl: "Rozpoznawanie argumentów wizualnych EN", softPl: "Wyciąganie zasad zamiast kopiowania 1:1", scenarioEn: "extracting UX rules from a design review video" },
    { topicPl: "Słuchanie ze zrozumieniem: Business & Soft Skills IT", hardPl: "Zwroty ze spotkań i rozmów z klientem", softPl: "Kopiowanie naturalnej intonacji i rytmu", scenarioEn: "shadowing polite client call phrases" },
    { topicPl: "Słuchanie ze zrozumieniem: Agile, Scrum i zarządzanie", hardPl: "Słownictwo procesowe z wykładów Google", softPl: "Syntetyzowanie 45-minutowego filmu w 5 punktów", scenarioEn: "distilling key takeaways from an Agile talk" },
    { topicPl: "Słuchanie ze zrozumieniem: AI, Gemini CLI i automatyzacja", hardPl: "Nowe pojęcia inżynierii AI z wideo", softPl: "Szybka adaptacja do nowych narzędzi", scenarioEn: "learning a new AI CLI workflow from video" },
    { topicPl: "Słuchanie ze zrozumieniem: Git, Docker i Cyberbezpieczeństwo", hardPl: "Zrozumienie diagramów architektury z filmów", softPl: "Zadawanie pytań sprawdzających zrozumienie", scenarioEn: "explaining a Docker architecture diagram" },
    { topicPl: "Słuchanie ze zrozumieniem: rozmowy rekrutacyjne (Interview)", hardPl: "Wzorce odpowiedzi z Business English Pod", softPl: "Płynność mówienia bez długich pauz", scenarioEn: "practicing interview answers after listening" },
    { topicPl: "Słuchanie ze zrozumieniem: wykłady akademickie (CS50)", hardPl: "Dłuższe wywody techniczne bez napisów PL", softPl: "Utrzymanie koncentracji przez 15 minut", scenarioEn: "taking structured notes during a CS50 lecture" },
    { topicPl: "Słuchanie ze zrozumieniem: wystąpienia i panele branżowe", hardPl: "Rozumienie różnych akcentów i szybkiej debaty", softPl: "Krytyczna analiza usłyszanych argumentów", scenarioEn: "debating key points from a tech panel" },
  ],
  11: [
    { topicPl: "Case Lab: Od pomysłu klienta do klikalnego MVP w 14 dni", hardPl: "Brief + wireframe + prototyp", softPl: "Zarządzanie oczekiwaniami przy krótkim terminie", scenarioEn: "scoping a 14-day MVP delivery" },
    { topicPl: "Case Lab: Naprawa konwersji i ergonomii na smartfonach", hardPl: "Audyt mobile UX + dolna nawigacja", softPl: "Prezentacja zmian przed i po", scenarioEn: "presenting a mobile UX turnaround" },
    { topicPl: "Case Lab: Optymalizacja gry 3D z 18 FPS do 60 FPS", hardPl: "Redukcja polycount + kompresja tekstur", softPl: "Komunikacja postępu optymalizacji", scenarioEn: "reporting a 3D performance rescue" },
    { topicPl: "Case Lab: Wyciek klucza API — reakcja i zabezpieczenie", hardPl: "Rotacja klucza + proxy + .gitignore", softPl: "Spokojne zarządzanie incydentem", scenarioEn: "handling an accidental API key leak" },
    { topicPl: "Case Lab: Integracja Lektora AI z awaryjnym fallbackiem", hardPl: "Caching audio + Web Speech fallback", softPl: "Dbanie o nieprzerwane doświadczenie ucznia", scenarioEn: "explaining resilient AI voice architecture" },
    { topicPl: "Case Lab: Wdrożenie na Cloudflare Pages i obsługa ruchu", hardPl: "Edge assets + Functions + monitoring", softPl: "Pewne raportowanie gotowości do premiery", scenarioEn: "verifying a global Cloudflare Pages launch" },
    { topicPl: "Case Lab: Negocjacja rozszerzenia projektu o Fazę 2", hardPl: "Nowa wycena + harmonogram + retainer", softPl: "Win-win w rozmowie handlowej", scenarioEn: "closing a Phase 2 contract expansion" },
    { topicPl: "Case Lab: Skalowanie aplikacji z 10 do 720 lekcji", hardPl: "Architektura data-driven + paginacja", softPl: "Planowanie rozwoju bez długu technicznego", scenarioEn: "scaling a modular curriculum architecture" },
    { topicPl: "Case Lab: Przeprowadzenie rekrutacji i ocena zadania", hardPl: "Kryteria techniczne i pytania pogłębiające", softPl: "Życzliwy i sprawiedliwy feedback kandydatowi", scenarioEn: "delivering structured interview feedback" },
    { topicPl: "Case Lab: Audyt 360° produktu (Dev + UX + Biznes + CV)", hardPl: "Holistyczny przegląd gotowości rynkowej", softPl: "Łączenie 4 perspektyw w spójny plan", scenarioEn: "synthesizing a 360-degree product review" },
  ],
  12: [
    { topicPl: "Powtórka słownictwa: IT & Kodowanie", hardPl: "Przegląd kluczowych terminów programistycznych", softPl: "Szybkie przywoływanie zwrotów w rozmowie", scenarioEn: "reviewing core software engineering terms" },
    { topicPl: "Powtórka słownictwa: Gamedev & 3D + UI/UX", hardPl: "Terminologia graficzna i produktowa", softPl: "Swobodna rozmowa z działem kreatywnym", scenarioEn: "bridging 3D art and UI design vocabulary" },
    { topicPl: "Powtórka słownictwa: Biznes, Klient & Soft Skills", hardPl: "Zwroty z maili, wycen i spotkań", softPl: "Pewna komunikacja z klientem zagranicznym", scenarioEn: "polishing client and negotiation phrasing" },
    { topicPl: "Powtórka słownictwa: AI, Bezpieczeństwo & DevOps", hardPl: "Terminy chmurowe, API i prompt engineering", softPl: "Rzeczowe omawianie ryzyk technicznych", scenarioEn: "reviewing cloud, security, and AI fluency" },
    { topicPl: "Powtórka gramatyki branżowej w praktyce", hardPl: "Czasy, tryby warunkowe i struktury poziomu", softPl: "Naturalność wypowiedzi bez blokady", scenarioEn: "applying level grammar in real scenarios" },
    { topicPl: "Symulacja rozmowy z klientem zagranicznym", hardPl: "Brief, zakres i harmonogram po angielsku", softPl: "Opanowanie i jasność podczas calla", scenarioEn: "completing a simulated client discovery call" },
    { topicPl: "Symulacja Code Review i spotkania zespołowego", hardPl: "Omawianie architektury i poprawek", softPl: "Kultura współpracy i konstruktywny ton", scenarioEn: "leading a simulated team review" },
    { topicPl: "Symulacja rozmowy rekrutacyjnej po angielsku", hardPl: "Prezentacja portfolio i metoda STAR", softPl: "Autoprezentacja i reagowanie na trudne pytania", scenarioEn: "passing a mock English job interview" },
    { topicPl: "Projekt końcowy poziomu: prezentacja 360°", hardPl: "Pełny opis produktu od briefu po wdrożenie", softPl: "Płynna prezentacja w docelowym rejestrze", scenarioEn: "presenting your capstone 360 project" },
    { topicPl: "Egzamin podsumowujący poziom i awans CEFR", hardPl: "Weryfikacja rozumienia filmów i słownictwa", softPl: "Świadome zaplanowanie kolejnego etapu nauki", scenarioEn: "graduating to the next CEFR milestone" },
  ],
};

const LEVEL_DIALOGUE_STYLE: Record<CefrLevel, { qPrefix: string; aPrefix: string; grammarHint: string }> = {
  A1: {
    qPrefix: "Can you tell me about",
    aPrefix: "Yes! I work on",
    grammarHint: "Na poziomie A1 buduj krótkie, jasne zdania w Present Simple i z 'can'.",
  },
  A2: {
    qPrefix: "What did you update yesterday while",
    aPrefix: "Yesterday I finished a clear step for",
    grammarHint: "Na poziomie A2 łącz Past Simple (wczoraj) z 'going to' (plan na dziś).",
  },
  B1: {
    qPrefix: "How do we keep the timeline realistic when",
    aPrefix: "If we agree on clear milestones,",
    grammarHint: "Na poziomie B1 używaj 1. trybu warunkowego (If... will...) i Present Perfect.",
  },
  B2: {
    qPrefix: "What trade-off should we consider when",
    aPrefix: "If we prioritized measurable impact,",
    grammarHint: "Na poziomie B2 stosuj stronę bierną, 2. tryb warunkowy i argumentację opartą na danych.",
  },
  C1: {
    qPrefix: "From a scalability standpoint, how do we approach",
    aPrefix: "Not only should we standardize the workflow for",
    grammarHint: "Na poziomie C1 stosuj inwersję ('Not only...') oraz dyplomatyczny hedging ('It might be worth...').",
  },
  C2: {
    qPrefix: "What ultimately de-risks our strategy when",
    aPrefix: "What truly sets our approach apart when",
    grammarHint: "Na poziomie C2 swobodnie zmieniaj rejestr, używaj zdań rozszczepionych (What-cleft) i formalnego subjunctive.",
  },
};

function buildLevelLessons(level: CefrLevel, levelIndex: number, flagship10: CefrLesson[]): CefrLesson[] {
  const offset = levelIndex * LESSONS_PER_LEVEL; // 0, 120, 240, 360, 480, 600
  const result: CefrLesson[] = [];

  // Module 1 (Lessons 1..10 of this level): Handcrafted flagship lessons with global numbering
  flagship10.forEach((base, idx) => {
    const globalNum = offset + idx + 1;
    result.push({
      ...base,
      id: `lesson-${String(globalNum).padStart(3, "0")}-${level.toLowerCase()}`,
      lessonNumber: globalNum,
    });
  });

  // Pool of vocabulary for this CEFR level + adjacent levels for variety
  const levelPool = CEFR_VOCAB_BANK.filter((v) => v.level === level);
  const allPool = CEFR_VOCAB_BANK;
  const style = LEVEL_DIALOGUE_STYLE[level];

  // Modules 2..12 (Lessons 11..120 of this level)
  for (let modNum = 2; modNum <= 12; modNum++) {
    const modMeta = LEVEL_MODULES[modNum - 1];
    const subtopics = MODULE_SUBTOPICS[modNum];

    for (let sIdx = 0; sIdx < 10; sIdx++) {
      const lessonInLevel = (modNum - 1) * 10 + sIdx + 1; // 11..120
      const globalNum = offset + lessonInLevel;
      const sub = subtopics[sIdx];

      // Pick 4 relevant vocabulary items (preferring domain & level matches)
      const domainMatches = allPool.filter(
        (v) => v.domain === modMeta.domain && v.level === level
      );
      const pickedVocab: typeof allPool = [];
      for (const item of [...domainMatches, ...levelPool, ...allPool]) {
        if (pickedVocab.length >= 4) break;
        const shifted =
          levelPool[(lessonInLevel + pickedVocab.length * 3) % Math.max(1, levelPool.length)];
        const candidate = pickedVocab.length === 0 && domainMatches[0] ? domainMatches[0] : shifted || item;
        if (!pickedVocab.some((p) => p.en === candidate.en)) {
          pickedVocab.push(candidate);
        }
      }
      while (pickedVocab.length < 4) {
        const fallback = allPool[(globalNum + pickedVocab.length * 5) % allPool.length];
        if (!pickedVocab.some((p) => p.en === fallback.en)) {
          pickedVocab.push(fallback);
        } else {
          pickedVocab.push(allPool[pickedVocab.length]);
        }
      }

      const kw0 = pickedVocab[0];
      const kw1 = pickedVocab[1];
      const kw2 = pickedVocab[2];
      const kw3 = pickedVocab[3];

      const d1En = `${style.qPrefix} ${sub.scenarioEn} using "${kw0.en}" and "${kw1.en}"?`;
      const d1Pl = `Jak podejść do tematu „${sub.topicPl}”, wykorzystując w praktyce ${kw0.en} [${kw0.pl}] oraz ${kw1.en} [${kw1.pl}]?`;
      const d2En = `${style.aPrefix} ${sub.scenarioEn}: ${kw0.exampleEn} In addition, ${kw1.exampleEn}`;
      const d2Pl = `W praktyce (${sub.hardPl}): stosujemy ${kw0.en} [${kw0.pl}] oraz dbamy o ${sub.softPl.toLowerCase()}.`;

      result.push({
        id: `lesson-${String(globalNum).padStart(3, "0")}-${level.toLowerCase()}`,
        lessonNumber: globalNum,
        level,
        domain: modMeta.domain,
        titlePl: `${sub.topicPl} (${level} · Moduł ${modNum})`,
        durationMin: level === "A1" || level === "A2" ? 12 : level === "B1" || level === "B2" ? 15 : 18,
        goalPl: `Opanujesz temat „${sub.topicPl}” na poziomie ${level}: zrozumiesz filmy branżowe z 7 dziedzin i przećwiczysz ${sub.hardPl.toLowerCase()} oraz ${sub.softPl.toLowerCase()}.`,
        hardSkillPl: sub.hardPl,
        softSkillPl: sub.softPl,
        keyWords: pickedVocab.map((v) => ({
          en: v.en,
          phonetic: v.phonetic,
          pl: v.pl,
          exampleEn: v.exampleEn,
        })),
        dialogue: [
          { speaker: "Mentor / Lead", en: d1En, pl: d1Pl },
          { speaker: "Specjalista", en: d2En, pl: d2Pl },
        ],
        comprehensionQuestions: [
          {
            promptEn: `What does "${kw0.en}" mean in the context of ${modMeta.domain}?`,
            options: [kw0.pl, kw2.pl, kw3.pl],
            correctIndex: 0,
            explanationPl: `„${kw0.en}” oznacza: ${kw0.pl}. ${kw0.contextPl}`,
          },
          {
            promptEn: `Which soft & hard skill pair is the focus of Lesson ${lessonInLevel} (${level})?`,
            options: [
              `${sub.hardPl} + ${sub.softPl}`,
              "Wyłącznie czytanie bez praktyki",
              "Pomijanie testów i komunikacji w zespole",
            ],
            correctIndex: 0,
            explanationPl: `Ta lekcja łączy umiejętność twardą (${sub.hardPl}) z miękką (${sub.softPl}). ${style.grammarHint}`,
          },
        ],
        vocabCloze: [
          {
            sentenceWithBlank: kw0.exampleEn.toLowerCase().includes(kw0.en.toLowerCase())
              ? kw0.exampleEn.replace(new RegExp(kw0.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "___")
              : `In ${modMeta.domain}, teams rely on ___ to work effectively.`,
            correctWord: kw0.en,
            options: [kw0.en, kw2.en, kw3.en],
            explanationPl: `Poprawny zwrot to „${kw0.en}” [${kw0.pl}].`,
          },
          {
            sentenceWithBlank: kw1.exampleEn.toLowerCase().includes(kw1.en.toLowerCase())
              ? kw1.exampleEn.replace(new RegExp(kw1.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "___")
              : `To succeed at level ${level}, practice ___ in real project scenarios.`,
            correctWord: kw1.en,
            options: [kw1.en, kw0.en, kw3.en],
            explanationPl: `W tym kontekście pasuje „${kw1.en}” [${kw1.pl}].`,
          },
        ],
        practiceTaskPl: `Po obejrzeniu wybranego filmu branżowego YouTube napisz lub powiedz 2–3 zdania (${level}) na temat „${sub.topicPl}”, używając zwrotów: ${kw0.en}, ${kw1.en}.`,
        sampleAnswerEn: `${kw0.exampleEn} ${kw1.exampleEn}`,
      });
    }
  }

  return result;
}

const FLAGSHIP_BY_LEVEL: Record<CefrLevel, CefrLesson[]> = {
  A1: LESSONS_A1_A2.filter((l) => l.level === "A1"),
  A2: LESSONS_A1_A2.filter((l) => l.level === "A2"),
  B1: LESSONS_B1_B2.filter((l) => l.level === "B1"),
  B2: LESSONS_B1_B2.filter((l) => l.level === "B2"),
  C1: LESSONS_C1_C2.filter((l) => l.level === "C1"),
  C2: LESSONS_C1_C2.filter((l) => l.level === "C2"),
};

export const CEFR_LESSONS_PATH: CefrLesson[] = [
  ...buildLevelLessons("A1", 0, FLAGSHIP_BY_LEVEL.A1),
  ...buildLevelLessons("A2", 1, FLAGSHIP_BY_LEVEL.A2),
  ...buildLevelLessons("B1", 2, FLAGSHIP_BY_LEVEL.B1),
  ...buildLevelLessons("B2", 3, FLAGSHIP_BY_LEVEL.B2),
  ...buildLevelLessons("C1", 4, FLAGSHIP_BY_LEVEL.C1),
  ...buildLevelLessons("C2", 5, FLAGSHIP_BY_LEVEL.C2),
];
