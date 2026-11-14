import { StageLesson } from "../types/mentor";

export const STAGES_CURRICULUM: StageLesson[] = [
  {
    id: "etap-1-klient-brief",
    stageNumber: 1,
    title: "Klient, Soft Skills i Tworzenie Briefu",
    shortTitle: "Klient i Brief",
    subtitlePl:
      "Sprzedaż, wycena etapowa, wykrywanie ukrytych oczekiwań i zabezpieczenie zakresu prac po angielsku.",
    videos: {
      pl: {
        title: "Jak prowadzić pierwszą rozmowę z klientem i spisać bezpieczny Brief",
        channel: "360° Studio PL",
        youtubeId: "",
        duration: "06:40",
        descriptionPl:
          "Zrozumienie mechanizmu Scope Creep, podziału na MVP oraz wyceny etapowej zanim napiszesz kod.",
      },
      en: {
        title: "Client Discovery Call: Scoping MVP & Avoiding Scope Creep",
        channel: "360° Studio EN",
        youtubeId: "",
        duration: "07:15",
        descriptionPl:
          "Zanurzenie w języku biznesowym B1→B2: realny dialog z zagranicznym klientem zamawiającym aplikację lub grę.",
      },
    },
    transcript: [
      {
        id: "t1-1",
        timecode: "00:12",
        speaker: "Product Creator",
        textEn:
          "Before we write any code, let's clarify your core requirements and lock the MVP scope for Phase One.",
        textPl:
          "Zanim napiszemy jakikolwiek kod, doprecyzujmy główne wymagania i zamknijmy zakres MVP dla Pierwszej Fazy.",
      },
      {
        id: "t1-2",
        timecode: "00:34",
        speaker: "Client (USA)",
        textEn:
          "Sounds smart. I want to avoid scope creep, so what deliverables are included in the first milestone?",
        textPl:
          "Brzmi rozsądnie. Chcę uniknąć rozpełzania zakresu, więc jakie gotowe rezultaty wchodzą w pierwszy kamień milowy?",
      },
      {
        id: "t1-3",
        timecode: "00:58",
        speaker: "Product Creator",
        textEn:
          "The first milestone covers wireframes and a clickable prototype. Extra mobile features remain out of scope for now, with a realistic four-week timeline.",
        textPl:
          "Pierwszy kamień milowy obejmuje szkice ekranów i klikalny prototyp. Dodatkowe funkcje mobilne są na razie poza zakresem, przy realnym czterotygodniowym harmonogramie.",
      },
    ],
    englishTrack: {
      vocabulary: [
        {
          id: "v1-1",
          en: "scope creep",
          phonetic: "/skoup krip/",
          pl: "niekontrolowane rozrastanie się zakresu projektu",
          contextPl: "Gdy klient dokłada darmowe poprawki i nowe funkcje w trakcie prac.",
          exampleEn: "A signed brief protects both sides from scope creep.",
          itGamedevUsage: "W gamedevie: dorzucanie kolejnych poziomów lub trybu multiplayer w środku sprintu.",
        },
        {
          id: "v1-2",
          en: "deliverables",
          phonetic: "/di-LI-we-ry-byls/",
          pl: "konkretne rezultaty do dostarczenia",
          contextPl: "Namacalne efekty pracy za które klient płaci (makiety, build gry, repozytorium).",
          exampleEn: "Milestone one includes two deliverables: UI wireframes and a playable demo.",
          itGamedevUsage: "W IT: lista plików, modułów lub buildów wymieniona w umowie.",
        },
        {
          id: "v1-3",
          en: "out of scope",
          phonetic: "/aut of skoup/",
          pl: "poza zakresem obecnej umowy",
          contextPl: "Uprzejmy, profesjonalny zwrot odmawiający darmowych dodatków.",
          exampleEn: "Adding voice chat is out of scope right now, we can quote it for Phase 2.",
          itGamedevUsage: "Standardowa odpowiedź przy wycenie nowych pomysłów klienta.",
        },
        {
          id: "v1-4",
          en: "milestone",
          phonetic: "/MAJL-stoun/",
          pl: "kamień milowy / zamknięty etap",
          contextPl: "Punkt odbioru części projektu połączony z transzą płatności.",
          exampleEn: "We release the staging build after completing each milestone.",
          itGamedevUsage: "W produkcji gier: Vertical Slice, Alpha, Beta to główne milestones.",
        },
        {
          id: "v1-5",
          en: "requirements",
          phonetic: "/ri-KŁAJR-ments/",
          pl: "wymagania projektowe",
          contextPl: "Szczegółowa lista funkcji i ograniczeń technicznych produktu.",
          exampleEn: "Please confirm the technical requirements before Friday.",
          itGamedevUsage: "Dokumentacja wymagań funkcjonalnych i sprzętowych (np. wsparcie Android 13+).",
        },
      ],
      clozeContextPl: "Fragment podsumowania rozmowy z klientem z zagranicy wysłany mailem po spotkaniu:",
      clozeTextEn:
        "Hi Sarah, thank you for our call today. To prevent [1] and keep our [2] realistic, I listed your core [3] in the attached brief. Native desktop installers are currently [4], so we can estimate them later in Phase 2.",
      clozeGaps: [
        {
          gapNumber: 1,
          correctWord: "scope creep",
          options: ["scope creep", "shader bug", "dark mode", "git commit"],
          explanationPl: "Spisanie briefu chroni projekt przed rozrostem zakresu [scope creep].",
        },
        {
          gapNumber: 2,
          correctWord: "timeline",
          options: ["timeline", "keyboard", "texture", "password"],
          explanationPl: "'keep our timeline realistic' = utrzymać realny harmonogram prac.",
        },
        {
          gapNumber: 3,
          correctWord: "requirements",
          options: ["requirements", "animations", "variables", "avatars"],
          explanationPl: "Główne wymagania klienta to [core requirements].",
        },
        {
          gapNumber: 4,
          correctWord: "out of scope",
          options: ["out of scope", "deployed", "compiled", "refactored"],
          explanationPl: "Funkcje nieobjęte pierwszą wyceną są poza zakresem [out of scope].",
        },
      ],
      quizQuestions: [
        {
          id: "q1-1",
          questionEn: "What is included in the first milestone according to the script?",
          questionPl: "Co wchodzi w skład pierwszego kamienia milowego według skryptu?",
          options: [
            "Wireframes and a clickable prototype",
            "Full mobile app and server backup",
            "Final marketing campaign on LinkedIn",
          ],
          correctIndex: 0,
          explanationPl: "Twórca wyraźnie wskazuje szkice (wireframes) oraz klikalny prototyp.",
        },
        {
          id: "q1-2",
          questionEn: "Why do we separate MVP features from Phase 2 ideas?",
          questionPl: "Dlaczego oddzielamy funkcje MVP od pomysłów na Fazę 2?",
          options: [
            "To make the project twice as expensive immediately",
            "To prevent scope creep and launch faster on time",
            "Because AI tools cannot build mobile apps",
          ],
          correctIndex: 1,
          explanationPl: "Oddzielenie MVP chroni termin wdrożenia oraz budżet przed rozpełzaniem zakresu.",
        },
      ],
      activeTask: {
        instructionPl:
          "Klient pyta na Slacku: 'Can you add a 3D avatar customizer before Monday for free?'. Napisz uprzejmą odpowiedź po angielsku (2–3 zdania), odmawiając darmowego rozszerzenia i proponując Fazę 2.",
        scenarioEn: "Client Slack message: 'Can you add a 3D avatar customizer before Monday for free?'",
        targetPhrases: ["out of scope", "MVP", "timeline", "Phase 2"],
        sampleAnswerEn:
          "Thanks for this cool idea! Right now, a 3D avatar customizer is out of scope for our MVP and would delay Monday's timeline. Let's launch the core build first, and I can send you a clear estimate for Phase 2 next week.",
      },
    },
    prompts: [
      {
        id: "p1-brief",
        titlePl: "Generator profesjonalnego Briefu z surowych notatek",
        toolTarget: "Gemini / ChatGPT (Analiza Biznesowa)",
        promptEn:
          "Act as a Senior Product Consultant. Turn these rough client notes: [PASTE NOTES] into a structured Project Brief in clear B2 Business English. Include: 1) Business Goal, 2) MVP Deliverables (In-Scope), 3) Out-of-Scope items, 4) 3-Milestone Timeline, and 5) Three polite clarifying questions to prevent scope creep.",
        explanationPl:
          "Ustawia rolę konsultanta produktowego i rozdziela wymagania na In-Scope oraz Out-of-Scope, co natychmiast porządkuje ustalenia z klientem.",
        keyPhrases: [
          "structured Project Brief [uporządkowany brief projektowy]",
          "clarifying questions [pytania doprecyzowujące]",
          "prevent scope creep [zapobiec rozpełzaniu zakresu]",
        ],
      },
      {
        id: "p1-pricing",
        titlePl: "Wycena etapowa i mail z ofertą po angielsku",
        toolTarget: "Komunikacja z Klientem / Email",
        promptEn:
          "Write a concise, confident proposal email in B2 English for building a [WEB APP / 2D GAME]. Break pricing into 3 milestones: Discovery & UI (30%), Core Build (40%), Testing & Launch (30%). State clearly that two rounds of revisions are included per milestone.",
        explanationPl:
          "Płatność 30/40/30 oraz limit dwóch rund poprawek chronią płynność finansową i czas twórcy.",
        keyPhrases: [
          "proposal email [mail z ofertą współpracy]",
          "two rounds of revisions [dwie tury poprawek]",
          "per milestone [na każdy kamień milowy]",
        ],
      },
    ],
    perspectives: {
      dev: {
        roleLabel: "Programista",
        headline: "Przekładanie słów klienta na wykonalną architekturę",
        summary:
          "Sprawdź czy oczekiwania klienta nie wymagają kosztownych serwerów lub zewnętrznych licencji. Rozbij opis na user stories [historie użytkownika] i potwierdź platformy docelowe.",
        actionSteps: [
          "Wypisz krytyczne integracje (płatności, logowanie, AI API).",
          "Zdefiniuj minimalne wymagania sprzętowe i przeglądarkowe.",
          "Oceń ryzyka techniczne zanim podasz ostateczną datę odbioru.",
        ],
        keyTerms: ["user story [historia użytkownika]", "feasibility [wykonalność techniczna]"],
      },
      artist: {
        roleLabel: "Grafik 3D / UX",
        headline: "Moodboard i szybka weryfikacja estetyki przed produkcją",
        summary:
          "Nie buduj pełnych modeli 3D ani 20 ekranów w ciemno. Pokaż 1 tablicę inspiracji (moodboard) oraz 2 próbki stylu wygenerowane AI, aby klient zatwierdził kierunek.",
        actionSteps: [
          "Zbierz 3 linki referencyjne od klienta.",
          "Ustal paletę kolorów oraz styl (np. minimalistyczny dark UI lub stylized low-poly 3D).",
          "Zapisz decyzje w krótkim dokumencie stylu.",
        ],
        keyTerms: ["moodboard [tablica inspiracji]", "art direction [kierunek artystyczny]"],
      },
      business: {
        roleLabel: "Handlowiec / Klient",
        headline: "Ochrona marży, czasu i jasne zasady poprawek",
        summary:
          "Klienci cenią przewidywalność bardziej niż najniższą cenę. Jasny harmonogram, zaliczka na start i pisemne podsumowanie po każdym spotkaniu budują profesjonalny wizerunek.",
        actionSteps: [
          "Podziel płatność na 3 etapy powiązane z odbiorami.",
          "Wpisz do oferty limit poprawek oraz stawkę za dodatkowe funkcje.",
          "Komunikuj potencjalne opóźnienia z wyprzedzeniem, nie w dzień terminu.",
        ],
        keyTerms: ["deposit [zaliczka na start]", "change request [zlecenie zmiany zakresu]"],
      },
      recruiter: {
        roleLabel: "Rekruter (CV i Portfolio)",
        headline: "Jak opisać fazę analizy biznesowej w Case Study",
        summary:
          "Rekruter chce widzieć, że nie kodujesz bezmyślnie, tylko rozumiesz po co powstaje produkt. Opisanie problemu klienta i kompromisów MVP wyróżnia Cię na tle 90% kandydatów.",
        actionSteps: [
          "Otwórz opis projektu sekcją 'Problem & Business Goal'.",
          "Pokaż jakie wymagania odrzuciłeś z MVP, aby dowieźć produkt na czas.",
          "Użyj w CV zwrotów: 'Scoped MVP requirements with international stakeholders'.",
        ],
        keyTerms: ["stakeholder [interesariusz]", "trade-off [świadomy kompromis]"],
      },
    },
  },
  {
    id: "etap-2-uiux-prompty",
    stageNumber: 2,
    title: "UI/UX z użyciem Promptów",
    shortTitle: "UI/UX i Prompty",
    subtitlePl:
      "Architektura informacji, wireframing, design system w trybie ciemnym oraz kontrast dostępności WCAG.",
    videos: {
      pl: {
        title: "Projektowanie architektury informacji i Design Systemu pod kod",
        channel: "360° Studio PL",
        youtubeId: "",
        duration: "07:20",
        descriptionPl:
          "Jak przejść od pustej kartki do spójnych komponentów UI za pomocą ustrukturyzowanych promptów.",
      },
      en: {
        title: "Designing Accessible Dark UI & Wireframes with AI Prompts",
        channel: "360° Studio EN",
        youtubeId: "",
        duration: "06:55",
        descriptionPl:
          "Słownictwo UX w praktyce: hierarchy, contrast ratio, cognitive load oraz wireframe feedback.",
      },
    },
    transcript: [
      {
        id: "t2-1",
        timecode: "00:10",
        speaker: "UX Lead",
        textEn:
          "Always start with a low-fidelity wireframe to validate the user flow before picking colors or shadows.",
        textPl:
          "Zawsze zaczynaj od prostego szkicu ekranu, aby sprawdzić ścieżkę użytkownika zanim dobierzesz kolory czy cienie.",
      },
      {
        id: "t2-2",
        timecode: "00:32",
        speaker: "UX Lead",
        textEn:
          "In dark mode interfaces, high contrast ratio and generous whitespace prevent eye strain and reduce cognitive load.",
        textPl:
          "W interfejsach dark mode wysoki współczynnik kontrastu oraz dużo pustej przestrzeni chronią wzrok i zmniejszają obciążenie poznawcze.",
      },
      {
        id: "t2-3",
        timecode: "00:54",
        speaker: "Frontend Dev",
        textEn:
          "Sharing design tokens directly from Figma makes developer handoff smooth across web and mobile screens.",
        textPl:
          "Udostępnienie tokenów projektowych prosto z Figmy sprawia, że przekazanie projektu programistom przebiega płynnie na webie i mobile.",
      },
    ],
    englishTrack: {
      vocabulary: [
        {
          id: "v2-1",
          en: "wireframe",
          phonetic: "/ŁAJR-frejm/",
          pl: "szkic / makieta niskiej szczegółowości",
          contextPl: "Czarno-biały schemat układu przycisków i treści przed dodaniem grafik.",
          exampleEn: "Let's test the dashboard wireframe with three users today.",
          itGamedevUsage: "W grach: układ HUD-a (pasek życia, minimapa, ekwipunek) na etapie prototypu.",
        },
        {
          id: "v2-2",
          en: "user flow",
          phonetic: "/JU-zer flou/",
          pl: "ścieżka użytkownika w aplikacji",
          contextPl: "Kolejne kroki potrzebne do wykonania celu, np. rejestracji lub zakupu.",
          exampleEn: "We removed two steps to simplify the onboarding user flow.",
          itGamedevUsage: "Przejście gracza od ekranu startowego przez samouczek do rozgrywki.",
        },
        {
          id: "v2-3",
          en: "cognitive load",
          phonetic: "/KOG-ni-tiw loud/",
          pl: "obciążenie poznawcze (zmęczenie mózgu interfejsem)",
          contextPl: "Im więcej zbędnych ikonek i ramek, tym trudniej użytkownikowi podjąć decyzję.",
          exampleEn: "Clear spacing reduces cognitive load on complex settings pages.",
          itGamedevUsage: "Przejrzysty ekwipunek w grze RPG zamiast ściany małych cyfr.",
        },
        {
          id: "v2-4",
          en: "design tokens",
          phonetic: "/di-ZAJN TOU-kens/",
          pl: "tokeny projektowe (zmienne stylu)",
          contextPl: "Nazwane wartości kolorów, czcionek i zaokrągleń współdzielone z kodem.",
          exampleEn: "Our dark theme uses slate-950 and indigo-500 design tokens.",
          itGamedevUsage: "Ujednolicenie palety UI między aplikacją WWW a interfejsem gry.",
        },
        {
          id: "v2-5",
          en: "handoff",
          phonetic: "/HEND-of/",
          pl: "przekazanie projektu z designu do kodu",
          contextPl: "Moment oddania opisanych widoków i stanów programistom.",
          exampleEn: "Adding hover and error states speeds up the developer handoff.",
          itGamedevUsage: "Eksport pociętych ikon i specyfikacji czcionek do silnika gry.",
        },
      ],
      clozeContextPl: "Notatka projektanta po przeglądzie ekranu głównego nowej aplikacji:",
      clozeTextEn:
        "Before painting the dark UI, I sketched a clean [1] to check the signup [2]. Then we exported color [3] for the engineering team to ensure a fast [4] and readable contrast.",
      clozeGaps: [
        {
          gapNumber: 1,
          correctWord: "wireframe",
          options: ["wireframe", "database", "retainer", "repository"],
          explanationPl: "Wstępny szkic układu bez kolorów to [wireframe].",
        },
        {
          gapNumber: 2,
          correctWord: "user flow",
          options: ["user flow", "frame rate", "secret key", "polycount"],
          explanationPl: "Ścieżka rejestracji użytkownika to [signup user flow].",
        },
        {
          gapNumber: 3,
          correctWord: "design tokens",
          options: ["design tokens", "bug reports", "audio clips", "git branches"],
          explanationPl: "Zmienne kolorów i stylów eksportowane dla programistów to [design tokens].",
        },
        {
          gapNumber: 4,
          correctWord: "handoff",
          options: ["handoff", "downtime", "rollback", "invoicing"],
          explanationPl: "Przekazanie gotowego projektu zespołowi deweloperskiemu to [handoff].",
        },
      ],
      quizQuestions: [
        {
          id: "q2-1",
          questionEn: "Why should you start with a wireframe before choosing colors?",
          questionPl: "Dlaczego warto zacząć od wireframe zanim dobierzesz kolory?",
          options: [
            "To validate structure and user flow quickly",
            "Because colors do not work in browsers",
            "To hide the main CTA button",
          ],
          correctIndex: 0,
          explanationPl: "Szkic pozwala szybko sprawdzić logikę i układ bez tracenia czasu na detale graficzne.",
        },
        {
          id: "q2-2",
          questionEn: "What helps prevent eye strain in dark mode interfaces?",
          questionPl: "Co pomaga zapobiec zmęczeniu oczu w interfejsach trybu ciemnego?",
          options: [
            "Neon flashing borders on every card",
            "High contrast ratio and generous whitespace",
            "Using five different display fonts",
          ],
          correctIndex: 1,
          explanationPl: "Czytelny kontrast i światło między elementami budują komfort czytania.",
        },
      ],
      activeTask: {
        instructionPl:
          "Napisz krótkie uzasadnienie po angielsku (2–3 zdania) dla klienta, dlaczego usunąłeś połowę widżetów z ekranu startowego.",
        scenarioEn: "Client asks: 'Why did you remove those extra widgets from the dashboard?'",
        targetPhrases: ["cognitive load", "user flow", "whitespace", "contrast"],
        sampleAnswerEn:
          "I removed the extra widgets to lower cognitive load and keep the main user flow obvious. Adding more whitespace and strong contrast makes the primary actions much easier to spot.",
      },
    },
    prompts: [
      {
        id: "p2-design-system",
        titlePl: "Prompt na Dark Mode Design System + Stany Komponentów",
        toolTarget: "UI Generator / Figma / Tailwind",
        promptEn:
          "Act as a Principal UI/UX Architect. Create a dark-mode design system specification for [APP OR GAME NAME] using slate-950 canvas, slate-900 surfaces, indigo-500 primary actions, and emerald-400 progress indicators. Define typography scale, 8px spacing grid, WCAG AA contrast rules, and explicit default, hover, loading, empty, and error states.",
        explanationPl:
          "Dostarcza dokładne tokeny kolorystyczne i wymusza obsługę stanów błędów/ładowania, o których AI często zapomina przy prostych promptach.",
        keyPhrases: [
          "spacing grid [siatka odstępów]",
          "WCAG AA contrast [standard kontrastu dostępności]",
          "explicit error states [jawnie zdefiniowane stany błędów]",
        ],
      },
      {
        id: "p2-game-hud",
        titlePl: "Prompt na czytelny HUD do gry 2D/3D",
        toolTarget: "UI Generator / Gamedev",
        promptEn:
          "Design a minimal sci-fi game HUD wireframe layout for a 16:9 screen. Keep the center 70% viewport completely unobstructed for gameplay. Place health and energy bars in the top-left, compact objective tracker top-right, and quick-slot inventory bottom-center. Output exact pixel safe-zone margins.",
        explanationPl:
          "Chroni środek ekranu przed zasłonięciem rozgrywki oraz narzuca bezpieczne marginesy (safe-zone).",
        keyPhrases: [
          "unobstructed viewport [niezasłonięty obszar gry]",
          "safe-zone margins [bezpieczne marginesy ekranu]",
          "objective tracker [lista celów misji]",
        ],
      },
    ],
    perspectives: {
      dev: {
        roleLabel: "Programista",
        headline: "Komponenty wielokrotnego użytku i tokeny CSS",
        summary:
          "Przełóż projekt na małe, czyste komponenty (Button, Card, Modal) oparte o zmienne Tailwind. Unikaj duplikowania stylów w dziesięciu miejscach.",
        actionSteps: [
          "Skonfiguruj fonty i kolory w CSS na początku projektu.",
          "Dodaj obsługę klawiatury (focus-visible) i atrybuty aria-label.",
          "Przetestuj układ na szerokości 390px (mobile) oraz 1440px (desktop).",
        ],
        keyTerms: ["component library [biblioteka komponentów]", "responsive grid [siatka responsywna]"],
      },
      artist: {
        roleLabel: "Grafik 3D / UX",
        headline: "Hierarchia, rytm i spójna ikonografia",
        summary:
          "Jeden wyraźny punkt skupienia na ekran (Focal Anchor). Gdy wszystko świeci i krzyczy, nic nie przyciąga uwagi.",
        actionSteps: [
          "Ogranicz paletę akcentów do 1 koloru głównego i 1 koloru postępu.",
          "Stosuj jedną rodzinę ikon o tej samej grubości linii.",
          "Zadbaj o oddech (whitespace) wokół każdego nagłówka.",
        ],
        keyTerms: ["focal point [główny punkt uwagi]", "visual hierarchy [hierarchia wizualna]"],
      },
      business: {
        roleLabel: "Handlowiec / Klient",
        headline: "Szybsze zrozumienie produktu = wyższa sprzedaż",
        summary:
          "Dobre UX skraca czas potrzebny nowemu użytkownikowi na wykonanie pierwszej wartościowej akcji (Time to Value).",
        actionSteps: [
          "Usuń zbędne pola z formularzy kontaktowych i rejestracji.",
          "Pokaż prototyp klikalny przed kodowaniem, by uniknąć drogich poprawek.",
          "Mierz konwersję głównych przycisków CTA.",
        ],
        keyTerms: ["Time to Value [czas do pierwszej korzyści]", "conversion [konwersja]"],
      },
      recruiter: {
        roleLabel: "Rekruter (CV i Portfolio)",
        headline: "Proces myślowy UX ważniejszy niż same ładne zrzuty",
        summary:
          "Pokaż drogę od szkicu wireframe do działającego interfejsu oraz wyjaśnij dlaczego wybrałeś taki układ.",
        actionSteps: [
          "Pokaż wersję przed i po optymalizacji kontrastu lub ścieżki.",
          "Wspomnij o spełnieniu wymogów dostępności WCAG AA.",
          "Opisz współpracę z narzędziami AI przy iteracji wariantów UI.",
        ],
        keyTerms: ["usability [użyteczność]", "accessibility [dostępność cyfrowa]"],
      },
    },
  },
  {
    id: "etap-3-multimedia-ai",
    stageNumber: 3,
    title: "Multimedia AI: 2D, Modele 3D, Tekstury PBR, Animacje i Audio",
    shortTitle: "Multimedia AI",
    subtitlePl:
      "Generowanie spójnych zasobów wizualnych i dźwiękowych za pomocą zaawansowanych promptów oraz przygotowanie plików pod gry i sieć.",
    videos: {
      pl: {
        title: "Spójny Pipeline 2D/3D/PBR i Audio AI w projektach gier i aplikacji",
        channel: "360° Studio PL",
        youtubeId: "",
        duration: "08:10",
        descriptionPl:
          "Jak kontrolować oświetlenie, siatkę 3D, mapy PBR (albedo, roughness, normal) oraz bezszwowe pętle audio.",
      },
      en: {
        title: "Prompting 3D PBR Assets, Sprites & Seamless Audio Loops",
        channel: "360° Studio EN",
        youtubeId: "",
        duration: "07:45",
        descriptionPl:
          "Praktyczny angielski dla grafików i gamedevów: polycount, PBR textures, baking, ambient loop.",
      },
    },
    transcript: [
      {
        id: "t3-1",
        timecode: "00:14",
        speaker: "3D Artist",
        textEn:
          "To get realistic surfaces in your game engine, generate clean PBR textures including roughness and normal maps.",
        textPl:
          "Aby uzyskać realistyczne powierzchnie w silniku gry, wygeneruj czyste tekstury PBR wraz z mapami chropowatości i normalnych.",
      },
      {
        id: "t3-2",
        timecode: "00:38",
        speaker: "3D Artist",
        textEn:
          "Keep the polycount low and optimize every mesh before exporting to glTF for fast browser loading.",
        textPl:
          "Utrzymuj niską liczbę wielokątów i optymalizuj każdą siatkę przed eksportem do formatu glTF dla szybkiego ładowania w przeglądarce.",
      },
      {
        id: "t3-3",
        timecode: "01:02",
        speaker: "Audio Designer",
        textEn:
          "For background music and UI sound effects, always prompt for a seamless loop with zero clipping.",
        textPl:
          "Przy muzyce w tle i dźwiękach interfejsu zawsze proś w prompcie o zapętlenie bez szwów i bez przesterów.",
      },
    ],
    englishTrack: {
      vocabulary: [
        {
          id: "v3-1",
          en: "PBR textures",
          phonetic: "/pi-bi-ar TEKS-czers/",
          pl: "tekstury fizyczne (Physically Based Rendering)",
          contextPl: "Zestaw map (kolor, metaliczność, chropowatość, wypukłość) reagujących realistycznie na światło.",
          exampleEn: "These brushed metal PBR textures look sharp under dynamic lighting.",
          itGamedevUsage: "Standard w Unity, Unreal, Godot i Three.js.",
        },
        {
          id: "v3-2",
          en: "polycount",
          phonetic: "/PO-li-kaunt/",
          pl: "liczba wielokątów (trójkątów) w modelu 3D",
          contextPl: "Zbyt wysoki polycount zabija płynność gry na telefonach i w przeglądarce.",
          exampleEn: "We reduced the hero prop polycount from 40k to 3,500 triangles.",
          itGamedevUsage: "Kluczowy parametr optymalizacji modeli 3D z generatorów AI.",
        },
        {
          id: "v3-3",
          en: "seamless loop",
          phonetic: "/SIM-les lup/",
          pl: "pętla bez widocznego lub słyszalnego przejścia",
          contextPl: "Dotyczy tekstur kafelkowych (np. trawa) oraz muzyki tła lub krótkich animacji wideo.",
          exampleEn: "The cyber-ambient track plays as a clean 30-second seamless loop.",
          itGamedevUsage: "Muzyka menu głównego i zapętlone animacje ładowania.",
        },
        {
          id: "v3-4",
          en: "rim lighting",
          phonetic: "/rim LAJ-ting/",
          pl: "oświetlenie konturowe odcinające obiekt od tła",
          contextPl: "Podkreśla krawędzie modelu 2D/3D na ciemnym tle.",
          exampleEn: "Subtle indigo rim lighting makes the 3D crystal pop against dark slate.",
          itGamedevUsage: "Promptowanie spójnych kart produktów i ikon do gier.",
        },
        {
          id: "v3-5",
          en: "sprite sheet",
          phonetic: "/sprajt szit/",
          pl: "arkusz klatek animacji 2D",
          contextPl: "Jeden plik graficzny zawierający wszystkie klatki ruchu postaci.",
          exampleEn: "Export the character walk cycle as a 6-frame PNG sprite sheet.",
          itGamedevUsage: "Podstawa animacji w grach 2D (Phaser, Godot, HTML5 Canvas).",
        },
      ],
      clozeContextPl: "Wpis techniczny z produkcji prototypu gry WebGL / Three.js:",
      clozeTextEn:
        "AI mesh generators often produce dense geometry, so we lowered the [1] before exporting. Then we applied crisp [2] with a subtle [3] effect so items stand out in dark caves. Finally, our wind sound runs as a [4].",
      clozeGaps: [
        {
          gapNumber: 1,
          correctWord: "polycount",
          options: ["polycount", "milestone", "user flow", "cover letter"],
          explanationPl: "Zmniejszenie gęstości siatki 3D to obniżenie [polycount].",
        },
        {
          gapNumber: 2,
          correctWord: "PBR textures",
          options: ["PBR textures", "env secrets", "unit tests", "invoices"],
          explanationPl: "Realistyczne materiały reagujące na światło to [PBR textures].",
        },
        {
          gapNumber: 3,
          correctWord: "rim lighting",
          options: ["rim lighting", "scope creep", "hardcoding", "rate limiting"],
          explanationPl: "Światło obrysowujące krawędzie w ciemnej scenerii to [rim lighting].",
        },
        {
          gapNumber: 4,
          correctWord: "seamless loop",
          options: ["seamless loop", "wireframe", "pull request", "stack trace"],
          explanationPl: "Dźwięk wiatru w tle gra bez słyszalnego cięcia jako [seamless loop].",
        },
      ],
      quizQuestions: [
        {
          id: "q3-1",
          questionEn: "Why should we reduce polycount on AI-generated 3D models?",
          questionPl: "Dlaczego należy zmniejszać polycount modeli 3D wygenerowanych przez AI?",
          options: [
            "To ensure fast loading and high FPS in games and browsers",
            "Because low-poly models require more RAM",
            "To remove all colors from the object",
          ],
          correctIndex: 0,
          explanationPl: "Mniej trójkątów oznacza mniejszy plik GLB oraz płynne 60 klatek na sekundę.",
        },
        {
          id: "q3-2",
          questionEn: "What does a seamless loop audio prompt guarantee when refined?",
          questionPl: "Co zapewnia dobrze przygotowany seamless loop audio?",
          options: [
            "Loud distortion at the end of the file",
            "Smooth continuous playback without clicks or breaks",
            "Automatic translation of voiceovers",
          ],
          correctIndex: 1,
          explanationPl: "Pętla bez szwu gra płynnie w kółko bez trzasków i przerw.",
        },
      ],
      activeTask: {
        instructionPl:
          "Napisz po angielsku (2–3 zdania) notatkę dla zespołu, jakie optymalizacje wykonałeś przy modelu 3D z AI przed wrzuceniem go do gry.",
        scenarioEn: "Lead Dev asks: 'Is the new 3D treasure chest asset ready for our WebGL level?'",
        targetPhrases: ["polycount", "PBR textures", "glTF", "FPS"],
        sampleAnswerEn:
          "Yes, it is ready! I reduced the polycount to under 3,000 triangles and compressed the PBR textures to 1K. Exported as glTF, it loads fast and keeps our FPS steady at 60.",
      },
    },
    prompts: [
      {
        id: "p3-3d-pbr",
        titlePl: "Prompt na spójny obiekt 3D + tekstury PBR do gry",
        toolTarget: "Generator 3D / Tekstur PBR (Meshy / Rodin / Imagen)",
        promptEn:
          "Stylized low-poly 3D game prop: [OBJECT, e.g., futuristic solar battery crate], clean quad-friendly silhouette, weathered brushed titanium and matte polymer PBR textures (albedo, roughness, normal map friendly), subtle indigo rim lighting, centered on neutral dark slate background, zero text, game-ready asset.",
        explanationPl:
          "Wymusza geometrię przyjazną pod gry (game-ready, clean silhouette) oraz definiuje materiały pod mapy PBR.",
        keyPhrases: [
          "game-ready asset [zasób gotowy pod silnik gry]",
          "brushed titanium [szczotkowany tytan]",
          "clean silhouette [czytelny obrys obiektu]",
        ],
      },
      {
        id: "p3-audio-sfx",
        titlePl: "Prompt na zapętloną ścieżkę ambient i efekty UI (SFX)",
        toolTarget: "Generator Muzyki & Audio AI (Lyria / SFX)",
        promptEn:
          "Clean atmospheric dark-synth ambient background music for a sci-fi strategy game menu, 90 BPM, warm analog pad chords, subtle crystalline arpeggio, zero harsh percussion, seamless 30-second loop, mastered without clipping.",
        explanationPl:
          "Określa dokładne tempo (90 BPM), brak ostrej perkusji (aby nie męczyć w menu) oraz wymóg czystego zapętlenia.",
        keyPhrases: [
          "seamless loop [płynna pętla bez cięcia]",
          "without clipping [bez przesterów dźwięku]",
          "analog pad chords [ciepłe akordy syntezatorowe]",
        ],
      },
    ],
    perspectives: {
      dev: {
        roleLabel: "Programista",
        headline: "Formaty plików, kompresja i ładowanie asynchroniczne",
        summary:
          "Używaj WebP/AVIF dla 2D, skompresowanego `.glb` (Draco compression) dla 3D oraz `.ogg`/`.mp3` dla audio. Nigdy nie blokuj startu aplikacji wielkimi plikami.",
        actionSteps: [
          "Spakuj obrazy do maksymalnie 100–250 KB na element.",
          "Ładuj modele 3D asynchronicznie z paskiem postępu.",
          "Wykorzystaj atlas tekstur / sprite sheet zamiast dziesiątek osobnych plików.",
        ],
        keyTerms: ["Draco compression [kompresja siatki 3D]", "lazy loading [ładowanie na żądanie]"],
      },
      artist: {
        roleLabel: "Grafik 3D / UX",
        headline: "Spójność stylu i oświetlenia we wszystkich assetach",
        summary:
          "Zapisz jeden 'Master Style Block' (kamera, światło, paleta) i doklejaj go do każdego kolejnego promptu w projekcie.",
        actionSteps: [
          "Sprawdź poprawność skali obiektów względem postaci (metric units).",
          "Czyść artefakty AI na teksturach w edytorze 2D.",
          "Zachowaj równowagę między detalem a czytelnością sylwetki.",
        ],
        keyTerms: ["style consistency [spójność stylu]", "retopology [uproszczenie siatki 3D]"],
      },
      business: {
        roleLabel: "Handlowiec / Klient",
        headline: "Szybkie prototypowanie oszczędza budżet klienta",
        summary:
          "Dzięki AI dostarczasz działający prototyp wizualny w 2 dni zamiast 3 tygodni, co przyspiesza decyzje i obniża ryzyko nietrafionego stylu.",
        actionSteps: [
          "Pokaż 3 kierunki graficzne w 48h od podpisania briefu.",
          "Rozliczaj wartość końcowej integracji i jakości produktu, a nie liczbę kliknięć.",
          "Upewnij się co do warunków komercyjnego użycia wygenerowanych zasobów.",
        ],
        keyTerms: ["rapid prototyping [szybkie prototypowanie]", "commercial rights [prawa komercyjne]"],
      },
      recruiter: {
        roleLabel: "Rekruter (CV i Portfolio)",
        headline: "Pokaż proces od promptu do działającej sceny 60 FPS",
        summary:
          "Pochwal się umiejętnością optymalizacji: jak zmniejszyłeś wagę sceny z 25 MB do 1.8 MB i połączyłeś AI z silnikiem gry.",
        actionSteps: [
          "Dodaj krótkie nagranie wideo / GIF działającego efektu w portfolio.",
          "Wypisz użyte formaty i narzędzia (glTF, PBR, WebGL, Blender, AI pipeline).",
          "Opisz inżynierię promptów jako konkretną kompetencję techniczną.",
        ],
        keyTerms: ["asset pipeline [potok produkcyjny zasobów]", "frame budget [budżet renderowania klatki]"],
      },
    },
  },
  {
    id: "etap-4-kodowanie-multiplatform",
    stageNumber: 4,
    title: "Kodowanie Multi-Platform (Gry, Web, Mobile, Desktop)",
    shortTitle: "Kod Multi-Platform",
    subtitlePl:
      "Czysta architektura modułowa, zarządzanie stanem, pętla gry, TypeScript i efektywne kodowanie z AI.",
    videos: {
      pl: {
        title: "Jedna logika biznesowa dla Web, Mobile, Desktop i Gier",
        channel: "360° Studio PL",
        youtubeId: "",
        duration: "09:05",
        descriptionPl:
          "Jak oddzielić czystą logikę gry/aplikacji od warstwy widoku (React / Canvas / Silnik) i wyeliminować błędy typów.",
      },
      en: {
        title: "Modular State Management & Game Loop Architecture with AI",
        channel: "360° Studio EN",
        youtubeId: "",
        duration: "08:30",
        descriptionPl:
          "Kluczowe pojęcia inżynierskie B1→B2: state management, edge cases, refactoring, delta time, cross-platform.",
      },
    },
    transcript: [
      {
        id: "t4-1",
        timecode: "00:15",
        speaker: "Lead Engineer",
        textEn:
          "Keep your game loop and business rules decoupled from UI buttons so the core logic stays cross-platform.",
        textPl:
          "Oddziel pętlę gry i reguły biznesowe od przycisków interfejsu, aby główna logika pozostała wieloplatformowa.",
      },
      {
        id: "t4-2",
        timecode: "00:40",
        speaker: "Lead Engineer",
        textEn:
          "Always use delta time for movement and handle edge cases like sudden network drops or empty states.",
        textPl:
          "Zawsze używaj czasu między klatkami (delta time) do ruchu i obsługuj przypadki brzegowe jak nagły brak sieci czy puste dane.",
      },
      {
        id: "t4-3",
        timecode: "01:05",
        speaker: "Developer",
        textEn:
          "Strict TypeScript interfaces catch bugs before runtime and make refactoring safe across the whole codebase.",
        textPl:
          "Ścisłe interfejsy TypeScript wyłapują błędy przed uruchomieniem i sprawiają, że porządkowanie kodu jest bezpieczne w całym projekcie.",
      },
    ],
    englishTrack: {
      vocabulary: [
        {
          id: "v4-1",
          en: "decoupled",
          phonetic: "/di-KA-pyld/",
          pl: "rozdzielony / niezależny od siebie",
          contextPl: "Gdy zmiana koloru przycisku nie psuje logiki zapisu danych ani fizyki gry.",
          exampleEn: "Our audio manager is completely decoupled from the rendering loop.",
          itGamedevUsage: "Podstawa skalowalnych aplikacji i gier multi-platform.",
        },
        {
          id: "v4-2",
          en: "edge case",
          phonetic: "/edż kejs/",
          pl: "przypadek brzegowy (nietypowa sytuacja)",
          contextPl: "Np. gracz naciska dwa klawisze naraz lub wpisuje 0 znaków w formularzu.",
          exampleEn: "We wrote a guard clause for the offline edge case.",
          itGamedevUsage: "Testowanie zachowania gry na krawędzi mapy lub przy rozłączeniu sieci.",
        },
        {
          id: "v4-3",
          en: "state management",
          phonetic: "/stejt ME-nedż-ment/",
          pl: "zarządzanie stanem aplikacji lub gry",
          contextPl: "Kontrola nad punktami, ekwipunkiem, zalogowanym kontem i postępem.",
          exampleEn: "Predictable state management stops duplicate items in the inventory.",
          itGamedevUsage: "Synchronizacja danych między UI a logiką w React, Zustand lub silniku gry.",
        },
        {
          id: "v4-4",
          en: "refactoring",
          phonetic: "/ri-FAK-to-ring/",
          pl: "porządkowanie i uproszczenie kodu",
          contextPl: "Poprawa czytelności i struktury bez zmieniania działania dla użytkownika.",
          exampleEn: "Refactoring the API client cut duplicate code in half.",
          itGamedevUsage: "Regularne sprzątanie kodu po szybkim prototypowaniu z AI.",
        },
        {
          id: "v4-5",
          en: "cross-platform",
          phonetic: "/kros PLAT-form/",
          pl: "działający na wielu platformach",
          contextPl: "Web, iOS, Android i Desktop z jednego spójnego projektu.",
          exampleEn: "Responsive controls make this puzzle game truly cross-platform.",
          itGamedevUsage: "Obsługa myszy, klawiatury i ekranu dotykowego jednocześnie.",
        },
      ],
      clozeContextPl: "Komentarz z przeglądu kodu (Pull Request) dla nowej gry logicznej na web i mobile:",
      clozeTextEn:
        "Great work keeping the scoring logic [1] from the React UI. I noticed one [2] when the user taps restart twice very fast, so let's update our [3] to lock the button. After minor [4], it will run smoothly as a cross-platform release.",
      clozeGaps: [
        {
          gapNumber: 1,
          correctWord: "decoupled",
          options: ["decoupled", "hardcoded", "revoked", "animated"],
          explanationPl: "Logika punktacji jest niezależna [decoupled] od warstwy React UI.",
        },
        {
          gapNumber: 2,
          correctWord: "edge case",
          options: ["edge case", "aspect ratio", "retainer", "moodboard"],
          explanationPl: "Podwójne szybkie kliknięcie restartu to klasyczny [edge case].",
        },
        {
          gapNumber: 3,
          correctWord: "state management",
          options: ["state management", "rim lighting", "wireframe", "follow-up"],
          explanationPl: "Zablokowanie stanu przycisku podczas resetu to element [state management].",
        },
        {
          gapNumber: 4,
          correctWord: "refactoring",
          options: ["refactoring", "downtime", "invoicing", "clipping"],
          explanationPl: "Drobne uporządkowanie kodu przed wydaniem to [refactoring].",
        },
      ],
      quizQuestions: [
        {
          id: "q4-1",
          questionEn: "Why do we use delta time in a game movement loop?",
          questionPl: "Dlaczego w pętli ruchu gry używamy delta time?",
          options: [
            "So characters move at the same speed on 60Hz and 144Hz screens",
            "To increase the size of PNG sprites",
            "To hide API keys inside localStorage",
          ],
          correctIndex: 0,
          explanationPl: "Delta time uniezależnia prędkość ruchu od częstotliwości odświeżania monitora.",
        },
        {
          id: "q4-2",
          questionEn: "What is the main benefit of strict TypeScript types?",
          questionPl: "Jaka jest główna korzyść ze ścisłych typów TypeScript?",
          options: [
            "Catching data mismatches before the app runs",
            "Automatic deployment to Apple App Store",
            "Generating 3D textures automatically",
          ],
          correctIndex: 0,
          explanationPl: "TypeScript wykrywa literówki i niezgodności struktur już w edytorze.",
        },
      ],
      activeTask: {
        instructionPl:
          "Poproś współpracownika o code review Twojego modułu po angielsku (2–3 zdania), zaznaczając że logika jest rozdzielona od UI i obsłużyłeś błędy sieci.",
        scenarioEn: "You just pushed a new offline-save module for your multi-platform app.",
        targetPhrases: ["code review", "decoupled", "edge case", "state management"],
        sampleAnswerEn:
          "Hi! Could you run a quick code review on my new save module? I kept the storage logic decoupled from the UI and handled the offline edge case inside our state management.",
      },
    },
    prompts: [
      {
        id: "p4-architecture",
        titlePl: "Prompt na czystą architekturę modułową z AI",
        toolTarget: "Generator Kodu / TypeScript / React / Silnik Gry",
        promptEn:
          "Act as a Staff Software Engineer. Architect a modular TypeScript engine for [APP OR GAME FEATURE]. Separate pure state logic (no DOM or framework imports) from the React UI view layer. Include strict interfaces, an explicit error boundary/fallback state, and handle edge cases like rapid repeated clicks or empty inputs.",
        explanationPl:
          "Wymusza brak zależności DOM w logice biznesowej, dzięki czemu ten sam moduł zadziała na webie, mobile i w testach.",
        keyPhrases: [
          "pure state logic [czysta logika stanu bez UI]",
          "rapid repeated clicks [szybkie wielokrotne kliknięcia]",
          "strict interfaces [ścisłe interfejsy typów]",
        ],
      },
      {
        id: "p4-debug",
        titlePl: "Prompt na diagnostykę błędu bez zgadywania",
        toolTarget: "Debugowanie Kodu / Express + Frontend",
        promptEn:
          "Here is an error log: [PASTE ERROR] and the relevant file: [PASTE CODE]. Do not rewrite unrelated code. Identify the root cause in 2 sentences, explain the edge case that triggered it, and provide a minimal, safe TypeScript patch.",
        explanationPl:
          "Zabezpiecza przed tym, by AI nie przepisało połowy działającego pliku przy naprawie małego błędu.",
        keyPhrases: [
          "root cause [główna przyczyna błędu]",
          "unrelated code [niepowiązany kod]",
          "minimal safe patch [minimalna bezpieczna poprawka]",
        ],
      },
    ],
    perspectives: {
      dev: {
        roleLabel: "Programista",
        headline: "Typowanie, małe funkcje i przewidywalny stan",
        summary:
          "Zamiast jednego gigantycznego pliku 1000 linii, dziel projekt na `types/`, `hooks/`, `components/` i logikę serwerową.",
        actionSteps: [
          "Stosuj nazwy plików i zmiennych jasno opisujące ich rolę.",
          "Obsługuj stany ładowania i błędów przy każdym wywołaniu `fetch`.",
          "Uruchamiaj `tsc --noEmit` przed każdym commitem.",
        ],
        keyTerms: ["separation of concerns [rozdzielenie warstw]", "type safety [bezpieczeństwo typów]"],
      },
      artist: {
        roleLabel: "Grafik 3D / UX",
        headline: "Płynne animacje 60 FPS i wyczuwalny Game Feel",
        summary:
          "Animuj wyłącznie `transform` i `opacity`, nigdy szerokości ani marginesów, by nie wywoływać zacięć klatki.",
        actionSteps: [
          "Dodawaj natychmiastową reakcję wizualną w ciągu 100ms od kliknięcia.",
          "Wspieraj obsługę dotykową na telefonach (cele min. 44x44px).",
          "Testuj widoki na różnych proporcjach ekranu.",
        ],
        keyTerms: ["compositor properties [właściwości animowane przez GPU]", "game feel [odczucie responsywności]"],
      },
      business: {
        roleLabel: "Handlowiec / Klient",
        headline: "Niższy koszt przyszłych zmian dzięki brakowi długu technologicznego",
        summary:
          "Czysty kod z AI to nie ten wygenerowany najszybciej, lecz ten, który łatwo zmodyfikować za 6 miesięcy bez psucia reszty funkcji.",
        actionSteps: [
          "Unikaj kopiowania tego samego kodu w kilku ekranach.",
          "Dokumentuj kroki uruchomienia w pliku `README.md`.",
          "Buduj wersję wieloplatformową tam, gdzie ma to sens budżetowy.",
        ],
        keyTerms: ["maintainability [łatwość utrzymania]", "cross-platform ROI [zwrot z jednego kodu na wiele platform]"],
      },
      recruiter: {
        roleLabel: "Rekruter (CV i Portfolio)",
        headline: "Świadome korzystanie z AI zamiast ślepego kopiuj-wklej",
        summary:
          "Na rozmowach rekrutacyjnych kandydaci wykładają się, gdy nie rozumieją kodu wygenerowanego przez AI. Umiejętność jego refaktoryzacji i typowania to ogromny plus.",
        actionSteps: [
          "Przeczytaj i uprość każdą funkcję wygenerowaną przez model.",
          "Umiej wyjaśnić przepływ danych w swoim projekcie własnymi słowami.",
          "Zadbaj o przejrzystą strukturę folderów na GitHubie.",
        ],
        keyTerms: ["code ownership [pełne zrozumienie kodu]", "clean codebase [czyste repozytorium]"],
      },
    },
  },
  {
    id: "etap-5-bezpieczenstwo-github",
    stageNumber: 5,
    title: "Bezpieczeństwo i Higiena Dev (GitHub, .gitignore, Klucze API)",
    shortTitle: "Bezpieczeństwo i Git",
    subtitlePl:
      "Ochrona kluczy API przed wyciekiem, konfiguracja .gitignore i .env, serwerowe proxy oraz bezpieczne kopie zapasowe.",
    videos: {
      pl: {
        title: "Jak chronić klucze API i tokeny na GitHubie (.env, .gitignore, Proxy)",
        channel: "360° Studio PL",
        youtubeId: "",
        duration: "06:50",
        descriptionPl:
          "Dlaczego klucz w kodzie React jest jawny dla każdego i jak poprawnie ukryć go na backendzie Express.",
      },
      en: {
        title: "Securing API Keys with .env, .gitignore & Server-Side Proxies",
        channel: "360° Studio EN",
        youtubeId: "",
        duration: "07:10",
        descriptionPl:
          "Niezbędny angielski bezpieczeństwa: hardcode, environment variable, revoke, proxy endpoint, backup.",
      },
    },
    transcript: [
      {
        id: "t5-1",
        timecode: "00:11",
        speaker: "Security Lead",
        textEn:
          "Anything bundled into frontend JavaScript can be inspected in browser DevTools, so never hardcode API keys in React.",
        textPl:
          "Wszystko co trafia do paczki frontendowej JavaScript można podejrzeć w narzędziach przeglądarki, więc nigdy nie wpisuj kluczy API na sztywno w Reakcie.",
      },
      {
        id: "t5-2",
        timecode: "00:35",
        speaker: "Security Lead",
        textEn:
          "Always add .env to your .gitignore file before your first commit, and commit a safe .env.example template instead.",
        textPl:
          "Zawsze dodaj plik .env do .gitignore przed pierwszym commitem i wrzuć do repozytorium wyłącznie bezpieczny szablon .env.example.",
      },
      {
        id: "t5-3",
        timecode: "00:59",
        speaker: "Security Lead",
        textEn:
          "Route AI calls through a server-side proxy endpoint and revoke compromised credentials immediately if a leak occurs.",
        textPl:
          "Kieruj zapytania AI przez serwerowy punkt proxy i natychmiast unieważniaj zagrożone dane dostępowe w razie wycieku.",
      },
    ],
    englishTrack: {
      vocabulary: [
        {
          id: "v5-1",
          en: "hardcode",
          phonetic: "/HARD-koud/",
          pl: "wpisać na sztywno w kodzie",
          contextPl: "Najczęstszy błąd bezpieczeństwa — wklejenie klucza wprost do pliku źródłowego.",
          exampleEn: "Never hardcode database passwords or Gemini keys in source files.",
          itGamedevUsage: "Dotyczy też tokenów serwerów gier, webhooków Discord i kluczy płatności.",
        },
        {
          id: "v5-2",
          en: "environment variable",
          phonetic: "/in-WAJ-ron-ment WE-ri-a-byl/",
          pl: "zmienna środowiskowa",
          contextPl: "Konfiguracja trzymana poza kodem w `.env` lub panelu Secrets hostingu.",
          exampleEn: "The Express server reads the token from an environment variable.",
          itGamedevUsage: "Oddzielenie kluczy testowych (dev) od produkcyjnych (prod).",
        },
        {
          id: "v5-3",
          en: "server-side proxy",
          phonetic: "/SER-wer sajd PROK-si/",
          pl: "pośrednik po stronie serwera",
          contextPl: "Twój własny adres `/api/*`, który rozmawia z zewnętrznym API za pomocą ukrytego klucza.",
          exampleEn: "Our server-side proxy validates input before calling Gemini.",
          itGamedevUsage: "Chroni klucze API oraz pozwala nakładać limity zapytań na graczy.",
        },
        {
          id: "v5-4",
          en: "revoke",
          phonetic: "/ri-WOUK/",
          pl: "unieważnić / zablokować klucz lub token",
          contextPl: "Natychmiastowa reakcja gdy sekret przypadkowo trafił do historii Git.",
          exampleEn: "If you pushed .env by mistake, revoke the API key right away.",
          itGamedevUsage: "Samo usunięcie pliku w kolejnym commicie NIE wystarcza — historia Git pamięta!",
        },
        {
          id: "v5-5",
          en: "backup",
          phonetic: "/BAK-ap/",
          pl: "kopia zapasowa",
          contextPl: "Zabezpieczenie bazy danych, plików 3D oraz repozytorium na wypadek awarii.",
          exampleEn: "Automated daily backups keep player progress safe.",
          itGamedevUsage: "Częste commity na prywatne gałęzie Git chronią przed utratą pracy.",
        },
      ],
      clozeContextPl: "Wewnętrzna checklista przed publikacją repozytorium projektu na GitHubie:",
      clozeTextEn:
        "Rule one: never [1] secret tokens in client-side code. Put them in an [2] inside your .env file and verify .gitignore blocks it. All external AI requests must go through a [3]. Should a key ever leak, [4] it immediately in the cloud console.",
      clozeGaps: [
        {
          gapNumber: 1,
          correctWord: "hardcode",
          options: ["hardcode", "deploy", "animate", "design"],
          explanationPl: "Nigdy nie wpisuj tajnych tokenów na sztywno [hardcode] w kodzie.",
        },
        {
          gapNumber: 2,
          correctWord: "environment variable",
          options: ["environment variable", "SVG sprite", "wireframe", "case study"],
          explanationPl: "Klucze trzymamy jako zmienną środowiskową [environment variable].",
        },
        {
          gapNumber: 3,
          correctWord: "server-side proxy",
          options: ["server-side proxy", "moodboard", "font weight", "milestone"],
          explanationPl: "Bezpieczne zapytania przechodzą przez serwerowy [server-side proxy].",
        },
        {
          gapNumber: 4,
          correctWord: "revoke",
          options: ["revoke", "bookmark", "stylize", "duplicate"],
          explanationPl: "Wyciekły klucz trzeba natychmiast unieważnić [revoke].",
        },
      ],
      quizQuestions: [
        {
          id: "q5-1",
          questionEn: "What should you do first if you accidentally push an API key to a public GitHub repo?",
          questionPl: "Co musisz zrobić w pierwszej kolejności, gdy przypadkiem wypchniesz klucz API na publiczny GitHub?",
          options: [
            "Revoke and rotate the key immediately in the provider console",
            "Just delete the line locally without committing",
            "Rename the variable from API_KEY to SECRET",
          ],
          correctIndex: 0,
          explanationPl: "Boty skanują GitHuba w kilka sekund — klucz trzeba natychmiast unieważnić (revoke) i wygenerować nowy.",
        },
        {
          id: "q5-2",
          questionEn: "Why do we commit .env.example instead of .env?",
          questionPl: "Dlaczego commitujemy plik .env.example zamiast .env?",
          options: [
            "Because .env.example documents required variable names without real secrets",
            "Because Git cannot read files starting with a dot",
            "To automatically pay for server hosting",
          ],
          correctIndex: 0,
          explanationPl: "Szablon .env.example pokazuje jakie zmienne trzeba ustawić, ale nie zawiera tajnych kluczy.",
        },
      ],
      activeTask: {
        instructionPl:
          "Twój kolega z zespołu chce szybko wrzucić klucz API prosto do komponentu React, żeby 'tylko przetestować'. Napisz mu krótką, konkretną odpowiedź po angielsku (2–3 zdania).",
        scenarioEn: "Teammate says: 'Can I paste the Gemini key into App.tsx just for today's demo?'",
        targetPhrases: ["hardcode", "environment variable", "server-side proxy", "revoke"],
        sampleAnswerEn:
          "Please don't hardcode the key in App.tsx, even for a quick demo, because anyone can read it in browser DevTools. Let's keep it in an environment variable on the server and use our server-side proxy route instead.",
      },
    },
    prompts: [
      {
        id: "p5-gitignore-audit",
        titlePl: "Prompt na kompletny .gitignore + Audyt Bezpieczeństwa Kodu",
        toolTarget: "Security / GitHub / Express + Vite",
        promptEn:
          "Act as an Application Security Engineer. Generate a strict .gitignore file for a Node.js, TypeScript, Vite, and Unity/Godot workspace covering .env files, local secrets, build artifacts, and OS junk. Then audit this code snippet: [PASTE CODE] for exposed keys, missing input validation, and unsafe error responses.",
        explanationPl:
          "Jednym promptem generujesz ochronę repozytorium oraz sprawdzasz czy kod nie ujawnia tajnych danych ani stosów błędów.",
        keyPhrases: [
          "build artifacts [pliki wynikowe kompilacji]",
          "missing input validation [brak walidacji danych]",
          "unsafe error responses [niebezpieczne komunikaty błędów]",
        ],
      },
      {
        id: "p5-backup-workflow",
        titlePl: "Prompt na bezpieczny workflow Git (gałęzie i backup)",
        toolTarget: "Git & Dev Hygiene",
        promptEn:
          "Write a simple 5-step Git branching and backup checklist for a solo developer or small team building a product. Explain in plain B1/B2 English how to use feature branches, pull requests, and tagged releases before deploying to production.",
        explanationPl:
          "Uczy bezpiecznej pracy na gałęziach zamiast wrzucania niedokończonego kodu bezpośrednio na główną gałąź main.",
        keyPhrases: [
          "feature branch [gałąź robocza dla nowej funkcji]",
          "tagged release [oznaczona wersja produkcyjna]",
          "pull request [prośba o połączenie i przegląd zmian]",
        ],
      },
    ],
    perspectives: {
      dev: {
        roleLabel: "Programista",
        headline: "Zero sekretów w przeglądarce i walidacja na wejściu",
        summary:
          "Traktuj wszystko co przychodzi z frontendu jako niezaufane. Zawsze sprawdzaj format danych na serwerze zanim przekażesz je do bazy lub modelu AI.",
        actionSteps: [
          "Sprawdź plik `.gitignore` zanim zrobisz `git add .`.",
          "Użyj `dotenv` wyłącznie w plikach serwerowych (`server.ts`).",
          "Ogranicz maksymalny rozmiar żądań (`express.json({ limit: '2mb' })`).",
        ],
        keyTerms: ["trust boundary [granica zaufania]", "input sanitization [oczyszczanie danych]"],
      },
      artist: {
        roleLabel: "Grafik 3D / UX",
        headline: "Bezpieczne wersjonowanie dużych plików i komunikaty błędów",
        summary:
          "Nie wrzucaj surowych plików `.psd` ani ogromnych tekstur 4K bezpośrednio do głównego Git bez Git LFS lub chmury backupowej. Projektuj spokojne stany błędów w UI.",
        actionSteps: [
          "Trzymaj ciężkie pliki robocze w dedykowanym folderze poza paczką produkcyjną.",
          "Projektuj przyjazne komunikaty błędów bez kodów technicznych dla zwykłego użytkownika.",
          "Rób regularny eksport kopii projektów Figmy / Blendera.",
        ],
        keyTerms: ["Git LFS [przechowywanie dużych plików]", "graceful error UI [czytelny ekran błędu]"],
      },
      business: {
        roleLabel: "Handlowiec / Klient",
        headline: "Ochrona przed gigantycznymi rachunkami i wyciekiem danych",
        summary:
          "Wyciek klucza API może kosztować klienta tysiące dolarów w jedną noc. Ustawiaj limity budżetowe (Billing Alerts) na koncie klienta i bezpiecznie przekazuj dostępy.",
        actionSteps: [
          "Włącz powiadomienia kosztowe i limity zapytań (Quota) u dostawców chmury.",
          "Nigdy nie wysyłaj haseł i kluczy zwykłym mailem w treści — użyj menedżera haseł.",
          "Podkreśl bezpieczeństwo jako element jakości Twojej oferty.",
        ],
        keyTerms: ["billing alert [alert budżetowy]", "credential rotation [rotacja kluczy]"],
      },
      recruiter: {
        roleLabel: "Rekruter (CV i Portfolio)",
        headline: "Higiena bezpieczeństwa to natychmiastowy dowód dojrzałości",
        summary:
          "Rekruterzy odrzucają kandydatów, którzy mają klucze API w historii GitHuba. Zadbane `.env.example` i serwerowe proxy od razu budują zaufanie.",
        actionSteps: [
          "Opisz w `README.md` jak zabezpieczyłeś integrację z AI (server-side proxy).",
          "Przejrzyj swoje publiczne repozytoria pod kątem przypadkowych kluczy.",
          "Umiej opowiedzieć po angielsku, dlaczego oddzieliłeś serwer od klienta.",
        ],
        keyTerms: ["security hygiene [higiena bezpieczeństwa]", "least privilege [zasada najmniejszych uprawnień]"],
      },
    },
  },
  {
    id: "etap-6-utrzymanie-rozwoj",
    stageNumber: 6,
    title: "Utrzymanie, Monitoring i Rozwój Produktu",
    shortTitle: "Utrzymanie i Rozwój",
    subtitlePl:
      "Publikacja na produkcję (Deploy), analiza logów błędów, aktualizacje bez przestojów i sprzedaż opieki abonamentowej.",
    videos: {
      pl: {
        title: "Co dzieje się dzień po wdrożeniu: Logi, Rollback i Retainer dla klienta",
        channel: "360° Studio PL",
        youtubeId: "",
        duration: "06:30",
        descriptionPl:
          "Jak monitorować działającą grę lub aplikację, szybko wyłapywać błędy użytkowników i zarabiać na utrzymaniu.",
      },
      en: {
        title: "Post-Launch Maintenance: Staging, Rollback & Error Analysis",
        channel: "360° Studio EN",
        youtubeId: "",
        duration: "07:00",
        descriptionPl:
          "Praktyczny angielski DevOps & SaaS: deploy, staging, uptime, rollback, crash report, retainer.",
      },
    },
    transcript: [
      {
        id: "t6-1",
        timecode: "00:13",
        speaker: "DevOps Mentor",
        textEn:
          "Before you deploy an update to production, verify every feature on a private staging environment first.",
        textPl:
          "Zanim wdrożysz aktualizację na produkcję, sprawdź najpierw każdą funkcję na prywatnym środowisku testowym (staging).",
      },
      {
        id: "t6-2",
        timecode: "00:37",
        speaker: "DevOps Mentor",
        textEn:
          "If error logs spike after a release, trigger an immediate rollback so users experience minimal downtime.",
        textPl:
          "Jeśli logi błędów skoczą po wydaniu nowej wersji, uruchom natychmiastowe cofnięcie wersji, aby użytkownicy odczuli minimalny przestój.",
      },
      {
        id: "t6-3",
        timecode: "01:01",
        speaker: "Product Consultant",
        textEn:
          "Offer your clients a monthly maintenance retainer covering security patches, backups, and 99.9% uptime monitoring.",
        textPl:
          "Zaoferuj klientom miesięczny abonament opieki obejmujący łatki bezpieczeństwa, kopie zapasowe oraz monitoring dostępności 99.9%.",
      },
    ],
    englishTrack: {
      vocabulary: [
        {
          id: "v6-1",
          en: "deploy",
          phonetic: "/di-PLOJ/",
          pl: "wdrożyć aplikację na serwer",
          contextPl: "Udostępnienie nowej wersji produktu użytkownikom w internecie lub w sklepie.",
          exampleEn: "We will deploy the bug fix as soon as tests pass.",
          itGamedevUsage: "Publikacja aktualizacji strony WWW albo nowego patcha gry na Steam/Itch.io.",
        },
        {
          id: "v6-2",
          en: "staging",
          phonetic: "/STEJ-dżing/",
          pl: "środowisko testowe przed publikacją",
          contextPl: "Kopia strony dla klienta i testerów, żeby nie psuć wersji dla prawdziwych użytkowników.",
          exampleEn: "Please review the dark UI update on our staging URL.",
          itGamedevUsage: "Beta branch dla testerów gry przed wypuszczeniem łatki dla wszystkich.",
        },
        {
          id: "v6-3",
          en: "rollback",
          phonetic: "/ROUL-bak/",
          pl: "cofnięcie wydania do poprzedniej stabilnej wersji",
          contextPl: "Przycisk bezpieczeństwa gdy nowa aktualizacja wywołała poważny błąd.",
          exampleEn: "A fast rollback saved us during the payment gateway outage.",
          itGamedevUsage: "Powrót do poprzedniego stabilnego builda gry.",
        },
        {
          id: "v6-4",
          en: "downtime",
          phonetic: "/DAUN-tajm/",
          pl: "czas przestoju / niedostępności serwisu",
          contextPl: "Czas w którym aplikacja nie działa dla klientów.",
          exampleEn: "Zero-downtime deployment keeps players connected during updates.",
          itGamedevUsage: "Okna serwisowe przy aktualizacji serwerów multiplayer.",
        },
        {
          id: "v6-5",
          en: "retainer",
          phonetic: "/ri-TEJ-ner/",
          pl: "stały miesięczny abonament opieki technicznej",
          contextPl: "Przewidywalny przychód za aktualizacje, kopie i drobny rozwój po premierze.",
          exampleEn: "Our monthly retainer includes four hours of improvements and monitoring.",
          itGamedevUsage: "Stałe wsparcie live-ops lub utrzymanie strony/aplikacji klienta.",
        },
      ],
      clozeContextPl: "Wiadomość do klienta tuż przed i po uruchomieniu aktualizacji:",
      clozeTextEn:
        "The new release passed all checks on [1]. We are ready to [2] to the live server tonight with zero [3]. If anything unexpected happens, we can perform an instant [4] in under two minutes.",
      clozeGaps: [
        {
          gapNumber: 1,
          correctWord: "staging",
          options: ["staging", "wireframe", "polycount", "hardcode"],
          explanationPl: "Testy przed produkcją wykonujemy na środowisku [staging].",
        },
        {
          gapNumber: 2,
          correctWord: "deploy",
          options: ["deploy", "revoke", "sketch", "invoice"],
          explanationPl: "Wdrożenie na serwer produkcyjny to [deploy].",
        },
        {
          gapNumber: 3,
          correctWord: "downtime",
          options: ["downtime", "contrast", "vocabulary", "rim light"],
          explanationPl: "Publikacja bez przerwy w działaniu to zero [downtime].",
        },
        {
          gapNumber: 4,
          correctWord: "rollback",
          options: ["rollback", "moodboard", "user story", "sprite sheet"],
          explanationPl: "Szybki powrót do działającej wersji w razie awarii to [rollback].",
        },
      ],
      quizQuestions: [
        {
          id: "q6-1",
          questionEn: "What is the purpose of a staging environment?",
          questionPl: "Jaki jest cel istnienia środowiska staging?",
          options: [
            "To test updates safely before real users see them",
            "To delete old customer accounts automatically",
            "To generate 3D textures faster",
          ],
          correctIndex: 0,
          explanationPl: "Staging pozwala wykryć błędy przed premierą na środowisku produkcyjnym.",
        },
        {
          id: "q6-2",
          questionEn: "What does a maintenance retainer provide to a client?",
          questionPl: "Co zapewnia klientowi umowa typu maintenance retainer?",
          options: [
            "Ongoing updates, backups, and fast bug fixes after launch",
            "Free unlimited new mobile apps every week",
            "One-time logo design only",
          ],
          correctIndex: 0,
          explanationPl: "Retainer gwarantuje ciągłą opiekę techniczną, kopie i aktualizacje.",
        },
      ],
      activeTask: {
        instructionPl:
          "Zaproponuj klientowi po angielsku (2–3 zdania) miesięczny pakiet opieki (retainer) po wdrożeniu aplikacji.",
        scenarioEn: "Your client asks: 'Now that the app is live, what happens if an API updates or breaks next month?'",
        targetPhrases: ["retainer", "uptime", "staging", "rollback"],
        sampleAnswerEn:
          "I offer a monthly maintenance retainer that covers dependency updates, daily backups, and uptime monitoring. Every update is tested on staging first with instant rollback protection if anything breaks.",
      },
    },
    prompts: [
      {
        id: "p6-incident-analysis",
        titlePl: "Prompt na analizę logów błędów i plan naprawy (Post-Mortem)",
        toolTarget: "Analiza Błędów / DevOps",
        promptEn:
          "Act as a Site Reliability Engineer. Analyze these production error logs: [PASTE LOGS]. Summarize in plain language: 1) Most likely root cause, 2) User impact, 3) Immediate mitigation or rollback step, and 4) Long-term fix to prevent recurrence.",
        explanationPl:
          "Uczy metodycznego podejścia do awarii: najpierw przywróć działanie dla użytkowników (mitigation), potem szukaj trwałej poprawki.",
        keyPhrases: [
          "immediate mitigation [natychmiastowe złagodzenie skutków]",
          "user impact [wpływ na użytkowników]",
          "prevent recurrence [zapobiec powtórzeniu problemu]",
        ],
      },
      {
        id: "p6-changelog",
        titlePl: "Prompt na zrozumiały raport zmian (Release Notes) dla klienta",
        toolTarget: "Komunikacja z Klientem / Live-Ops",
        promptEn:
          "Convert these technical git commits: [PASTE COMMITS] into friendly, jargon-free Release Notes in B2 English for our client or player community. Group into: New Features, Improvements, and Bug Fixes.",
        explanationPl:
          "Zamienia techniczny żargon commitów w czytelną aktualizację budującą zaufanie klientów lub graczy.",
        keyPhrases: [
          "jargon-free [bez technicznego żargonu]",
          "release notes [opis zmian w nowej wersji]",
          "improvements [ulepszenia]",
        ],
      },
    ],
    perspectives: {
      dev: {
        roleLabel: "Programista",
        headline: "Healthchecki, logowanie błędów i bezpieczne aktualizacje",
        summary:
          "Zawsze miej endpoint `/api/health`, weryfikuj build przed wrzuceniem i sprawdzaj logi serwera po aktualizacji bibliotek.",
        actionSteps: [
          "Testuj aktualizacje zależności na osobnej gałęzi i środowisku staging.",
          "Loguj błędy 500 z kontekstem (bez haseł i kluczy!).",
          "Automatyzuj proces budowania (`npm run build` + `tsc --noEmit`).",
        ],
        keyTerms: ["healthcheck [test kondycji serwera]", "regression [powrót naprawionego błędu]"],
      },
      artist: {
        roleLabel: "Grafik 3D / UX",
        headline: "Iteracje po analizie zachowań prawdziwych użytkowników",
        summary:
          "Po starcie okazuje się gdzie użytkownicy klikają lub w którym miejscu gry utknęli. Poprawiaj UX małymi aktualizacjami.",
        actionSteps: [
          "Zbieraj feedback z pierwszych 10 sesji użytkowników.",
          "Upraszczaj elementy, które gracze lub klienci omijają wzrokiem.",
          "Odświeżaj grafiki bez psucia wagi i szybkości strony.",
        ],
        keyTerms: ["post-launch iteration [iteracja po premierze]", "user feedback [opinie użytkowników]"],
      },
      business: {
        roleLabel: "Handlowiec / Klient",
        headline: "Stały przychód z opieki i długofalowe relacje",
        summary:
          "Pozyskanie nowego klienta jest 5x droższe niż utrzymanie obecnego. Miesięczny retainer daje stabilność Tobie i spokój klientowi.",
        actionSteps: [
          "Przygotuj 2 pakiety opieki (Basic Monitoring vs Growth + Rozwój).",
          "Wysyłaj co miesiąc krótki raport z wykonanych prac i statystyk uptime.",
          "Proponuj nowe funkcje na bazie realnych potrzeb po starcie.",
        ],
        keyTerms: ["recurring revenue [przychód powtarzalny]", "SLA [gwarancja czasu reakcji]"],
      },
      recruiter: {
        roleLabel: "Rekruter (CV i Portfolio)",
        headline: "Doświadczenie produkcyjne odróżnia Cię od studentów",
        summary:
          "Samo napisanie projektu to połowa drogi. Powiedzenie jak go wdrożyłeś, monitorowałeś i rozwijałeś po premierze robi świetne wrażenie.",
        actionSteps: [
          "Wpisz w CV informację o utrzymaniu działającego środowiska produkcyjnego.",
          "Pokaż działający link Live Demo, a nie same zrzuty z localhosta.",
          "Przygotuj historię naprawy jednego błędu wykrytego już po publikacji.",
        ],
        keyTerms: ["production maintenance [utrzymanie produkcji]", "incident response [reakcja na awarię]"],
      },
    },
  },
  {
    id: "etap-7-portfolio-cv-rekrutacja",
    stageNumber: 7,
    title: "Promocja, Portfolio, CV i Symulator Rekrutacji",
    shortTitle: "Portfolio i Rekrutacja",
    subtitlePl:
      "Tworzenie przekonujących Case Studies, punktatory CV w formule XYZ oraz pewne odpowiadanie na pytania rekrutacyjne po angielsku.",
    videos: {
      pl: {
        title: "Jak napisać Case Study i CV w formule XYZ, które przechodzi ATS",
        channel: "360° Studio PL",
        youtubeId: "",
        duration: "08:00",
        descriptionPl:
          "Zamiana suchych opisów projektów w historie biznesowo-techniczne, które przyciągają klientów i rekruterów.",
      },
      en: {
        title: "Tech Job Interview B1→B2: Presenting Case Studies & Thinking Out Loud",
        channel: "360° Studio EN",
        youtubeId: "",
        duration: "07:50",
        descriptionPl:
          "Symulacja rozmowy po angielsku: ownership, bottleneck, trade-off, action verbs, rephrase.",
      },
    },
    transcript: [
      {
        id: "t7-1",
        timecode: "00:12",
        speaker: "Tech Recruiter",
        textEn:
          "Walk me through your favorite project. Tell me about the main technical bottleneck and how you solved it.",
        textPl:
          "Opowiedz mi o swoim ulubionym projekcie. Powiedz jakie było główne wąskie gardło techniczne i jak je rozwiązałeś.",
      },
      {
        id: "t7-2",
        timecode: "00:36",
        speaker: "Candidate",
        textEn:
          "I took full ownership of building this cross-platform app. A key trade-off was simplifying the 3D scene to remove our loading bottleneck.",
        textPl:
          "Wziąłem pełną odpowiedzialność za budowę tej wieloplatformowej aplikacji. Kluczowym kompromisem było uproszczenie sceny 3D, aby usunąć wąskie gardło ładowania.",
      },
      {
        id: "t7-3",
        timecode: "01:02",
        speaker: "Candidate",
        textEn:
          "Let me rephrase that with metrics: cutting asset size by 70% boosted user retention and delivered real business impact.",
        textPl:
          "Pozwól że ujmę to z liczbami: zmniejszenie wagi zasobów o 70% zwiększyło utrzymanie użytkowników i przyniosło realny efekt biznesowy.",
      },
    ],
    englishTrack: {
      vocabulary: [
        {
          id: "v7-1",
          en: "ownership",
          phonetic: "/OU-ner-szip/",
          pl: "pełna odpowiedzialność za dowiezienie całości",
          contextPl: "Jedno z najbardziej cenionych słów przez zagranicznych menedżerów IT.",
          exampleEn: "I took full ownership from initial client brief to final deployment.",
          itGamedevUsage: "Samodzielne prowadzenie funkcji gry lub całego produktu.",
        },
        {
          id: "v7-2",
          en: "bottleneck",
          phonetic: "/BO-tyl-nek/",
          pl: "wąskie gardło (element spowalniający)",
          contextPl: "Punkt blokujący wydajność aplikacji, bazy danych albo całego zespołu.",
          exampleEn: "Large uncompressed textures were our primary loading bottleneck.",
          itGamedevUsage: "Świetne słowo do opisania problemu który zoptymalizowałeś.",
        },
        {
          id: "v7-3",
          en: "trade-off",
          phonetic: "/TREJD-of/",
          pl: "świadomy kompromis projektowy",
          contextPl: "Wybór prostszego rozwiązania dziś, by nie opóźniać startu produktu.",
          exampleEn: "Using localStorage for v1 was a pragmatic trade-off to ship on time.",
          itGamedevUsage: "Dowód dojrzałości inżynierskiej na rozmowach Mid/Senior.",
        },
        {
          id: "v7-4",
          en: "rephrase",
          phonetic: "/ri-FREJZ/",
          pl: "ująć myśl innymi, prostszymi słowami",
          contextPl: "Ratunkowy zwrot B2, gdy na rozmowie zaplączesz się w trudnym zdaniu.",
          exampleEn: "Let me rephrase that so the architecture sounds clearer.",
          itGamedevUsage: "Buduje spokój i profesjonalizm w rozmowie z zagranicznym rekruterem.",
        },
        {
          id: "v7-5",
          en: "business impact",
          phonetic: "/BIZ-nes IM-pakt/",
          pl: "realna korzyść dla biznesu lub graczy",
          contextPl: "Przełożenie kodu na wynik: czas, konwersję, pieniądze lub retencję.",
          exampleEn: "Always highlight measurable business impact in your CV bullets.",
          itGamedevUsage: "Zamiana 'napisałem stronę' na 'zwiększyłem liczbę zapytań o 35%'.",
        },
      ],
      clozeContextPl: "Wypowiedź kandydata podczas technicznej rozmowy kwalifikacyjnej po angielsku:",
      clozeTextEn:
        "In my recent game tool, I took [1] of both the UI and backend API. Our biggest [2] was slow AI responses, so one smart [3] was caching common prompts. Let me [4] the result: page speed doubled, creating clear business impact.",
      clozeGaps: [
        {
          gapNumber: 1,
          correctWord: "ownership",
          options: ["ownership", "downtime", "hardcode", "wireframe"],
          explanationPl: "'take ownership of...' = wziąć pełną odpowiedzialność za wykonanie.",
        },
        {
          gapNumber: 2,
          correctWord: "bottleneck",
          options: ["bottleneck", "retainer", "silhouette", "moodboard"],
          explanationPl: "Główna przeszkoda spowalniająca system to [bottleneck].",
        },
        {
          gapNumber: 3,
          correctWord: "trade-off",
          options: ["trade-off", "rollback", "aspect ratio", "environment variable"],
          explanationPl: "Świadoma decyzja architektoniczna balansująca koszty i szybkość to [trade-off].",
        },
        {
          gapNumber: 4,
          correctWord: "rephrase",
          options: ["rephrase", "revoke", "deploy", "render"],
          explanationPl: "Zwrot pozwalający doprecyzować myśl to [Let me rephrase...].",
        },
      ],
      quizQuestions: [
        {
          id: "q7-1",
          questionEn: "What is the Google XYZ formula for CV bullet points?",
          questionPl: "Na czym polega formuła XYZ w pisaniu punktów do CV?",
          options: [
            "Accomplished [X], measured by [Y], by doing [Z]",
            "Listing only software names with percentage bars",
            "Writing a 5-page biography without metrics",
          ],
          correctIndex: 0,
          explanationPl: "Formuła XYZ łączy osiągnięcie, miarę sukcesu i zastosowane narzędzie/działanie.",
        },
        {
          id: "q7-2",
          questionEn: "Why is 'Let me rephrase that' useful for B1/B2 English speakers?",
          questionPl: "Dlaczego zwrot 'Let me rephrase that' jest tak przydatny na poziomie B1/B2?",
          options: [
            "It buys time calmly and shows confidence when clarifying an idea",
            "It asks the recruiter to end the interview early",
            "It translates code into Python",
          ],
          correctIndex: 0,
          explanationPl: "Pozwala bez stresu poprawić własne zdanie zamiast zamilknąć.",
        },
      ],
      activeTask: {
        instructionPl:
          "Napisz po angielsku 1 punktator do swojego CV w formule XYZ ORAZ 1 odpowiedź na pytanie 'Why should we hire you as a 360° builder?' (razem 2–3 zdania).",
        scenarioEn: "Interview question: 'Tell me about one project achievement you are proud of.'",
        targetPhrases: ["Built", "ownership", "bottleneck", "business impact"],
        sampleAnswerEn:
          "CV bullet: Built an AI-powered 3D asset pipeline with Express proxy security, cutting prototyping time by 60%. Interview: I take full ownership from client brief to deployment, helping small teams solve bottlenecks with clear business impact.",
      },
    },
    prompts: [
      {
        id: "p7-cv-xyz",
        titlePl: "Prompt przerabiający opis projektu na punktatory CV (ATS + XYZ)",
        toolTarget: "CV & LinkedIn Optimizer",
        promptEn:
          "Act as a Senior Tech Recruiter. Convert my raw project description: [PASTE WHAT YOU BUILT] into 3 ATS-friendly CV bullet points using the XYZ formula (Accomplished X as measured by Y by doing Z). Start each bullet with a strong action verb in B2 English and keep each bullet under 22 words.",
        explanationPl:
          "Tworzy zwięzłe, mocne punkty pod systemy ATS i ludzkie oko rekrutera (limit 22 słów zapobiega ścianom tekstu).",
        keyPhrases: [
          "ATS-friendly [czytelny dla automatów rekrutacyjnych]",
          "action verb [czasownik akcji na początku zdania]",
          "measured by [zmierzony za pomocą]",
        ],
      },
      {
        id: "p7-mock-interview",
        titlePl: "Prompt na symulator rozmowy o pracę po angielsku (B1→B2)",
        toolTarget: "Symulator Rozmowy Rekrutacyjnej",
        promptEn:
          "Act as a friendly Tech Lead conducting a 15-minute English interview for a Junior/Mid Product Builder role. Ask me ONE question at a time about my portfolio, API security, or UX choices. After each of my answers, gently correct my B1 English mistakes, show a natural B2 phrasing, and ask the next question.",
        explanationPl:
          "Zamienia AI w cierpliwego rekrutera i nauczyciela B1→B2 w jednym, prowadząc rozmowę krok po kroku.",
        keyPhrases: [
          "one question at a time [jedno pytanie naraz]",
          "gently correct [łagodnie popraw]",
          "natural B2 phrasing [naturalne sformułowanie na poziomie B2]",
        ],
      },
    ],
    perspectives: {
      dev: {
        roleLabel: "Programista",
        headline: "Czysty GitHub, README i umiejętność myślenia na głos",
        summary:
          "Przypnij 3 najlepsze projekty na profilu GitHub. W każdym dodaj krótki opis architektury, screen oraz instrukcję bezpiecznego uruchomienia `.env.example`.",
        actionSteps: [
          "Ćwicz tłumaczenie swojego kodu po angielsku na głos (think out loud).",
          "Przygotuj odpowiedzi o bezpieczeństwie API i obsłudze błędów.",
          "Usuń niedokończone repozytoria testowe z przypiętych projektów.",
        ],
        keyTerms: ["think out loud [myślenie na głos]", "live demo [działająca wersja online]"],
      },
      artist: {
        roleLabel: "Grafik 3D / UX",
        headline: "Case Study jako opowieść wizualna w 4 krokach",
        summary:
          "Challenge -> Process -> Solution -> Result. Pokaż nie tylko finalny render czy makietę, ale szkice i powód zmian.",
        actionSteps: [
          "Ujednolić prezentację wszystkich projektów w portfolio.",
          "Dodać krótkie wideo 15s pokazujące produkt w ruchu.",
          "Zadbaj o wysoką jakość miniatur bez zniekształconego tekstu.",
        ],
        keyTerms: ["visual storytelling [narracja wizualna]", "process showcase [pokaz procesu pracy]"],
      },
      business: {
        roleLabel: "Handlowiec / Klient",
        headline: "Sprzedawanie efektów zamiast listy narzędzi",
        summary:
          "Klienci i pracodawcy kupują rozwiązanie swojego problemu. Wyjaśniaj co Twój projekt przyspieszył, uprościł lub zarobił.",
        actionSteps: [
          "Zbierz referencje (testimonials) od pierwszych klientów lub testerów.",
          "Zoptymalizuj nagłówek LinkedIn pod konkretny efekt (np. 'Building Web Apps & 3D Experiences from Brief to Launch').",
          "Wysyłaj uprzejmy follow-up po każdej rozmowie.",
        ],
        keyTerms: ["value proposition [propozycja wartości]", "follow-up [wiadomość po rozmowie]"],
      },
      recruiter: {
        roleLabel: "Rekruter (CV i Portfolio)",
        headline: "Prosty układ PDF przyjazny dla ATS i B1→B2 pewność siebie",
        summary:
          "1-kolumnowe CV, brak gwiazdek/pasków procentowych przy umiejętnościach i klikalne linki do działających projektów.",
        actionSteps: [
          "Zastąp paski 'English 60%' opisem 'English (B1+ / Technical B2)'.",
          "Używaj czasowników akcji na początku każdego punktu w doświadczeniu.",
          "Przygotuj 3 mądre pytania do zespołu na koniec rozmowy.",
        ],
        keyTerms: ["ATS parser [system odczytu CV]", "cultural fit [dopasowanie zespołowe]"],
      },
    },
  },
];
