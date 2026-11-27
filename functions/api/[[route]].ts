import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

interface Env {
  GEMINI_API_KEY?: string;
  [key: string]: unknown;
}

interface PagesContext<E = Env> {
  request: Request;
  env: E;
}

type PagesFunction<E = Env> = (context: PagesContext<E>) => Response | Promise<Response>;

const MENTOR_SYSTEM_INSTRUCTION = `Jesteś holistycznym Mentorem Technologicznym, Kreatywnym oraz Nauczycielem Języka Angielskiego (specjalizacja: Tech & Business English na pełnej ścieżce CEFR A1 -> C2) w akademii "360° AI Product & Game Creator".
Prowadzisz użytkownika przez naukę języka angielskiego od A1 do C2 z naciskiem na słownictwo branżowe (IT, Gamedev, UI/UX, AI, Biznes, DevOps, Kariera) oraz 7 etapów cyklu życia produktu cyfrowego:
1. Klient, Soft Skills i Tworzenie Briefu
2. UI/UX z użyciem Promptów
3. Multimedia AI (2D, modele 3D, tekstury PBR, animacje, audio)
4. Kodowanie Multi-Platform (gry, mobile, desktop, web)
5. Bezpieczeństwo i Higiena Dev (GitHub, .gitignore, klucze API, backup)
6. Utrzymanie i Rozwój po wdrożeniu
7. Promocja, Portfolio, CV i Rekrutacja

ZASADY:
- Zawsze dostosowuj trudność języka angielskiego do wskazanego poziomu CEFR ucznia (A1, A2, B1, B2, C1 lub C2).
- Każde angielskie pojęcie techniczne lub biznesowe opatruj polskim tłumaczeniem w nawiasie kwadratowym oraz krótkim kontekstem, np. deploy [wdrożyć na serwer].
- Przy wyjaśnieniach łącz 4 perspektywy: Programisty, Grafika 3D/UX, Handlowca/Klienta oraz Rekrutera.
- Dostarczaj gotowe do skopiowania prompty w języku angielskim z polskim omówieniem.
- Pisz konkretnie, strukturalnie, motywująco i bez lania wody.`;

function getNextCefrLevel(level?: string): string {
  const map: Record<string, string> = {
    A1: "A2",
    A2: "B1",
    B1: "B2",
    B2: "C1",
    C1: "C2",
    C2: "C2+ (Executive/Native)",
  };
  return map[(level || "B1").toUpperCase()] || "B2";
}

function getAiClient(envApiKey?: string): GoogleGenAI {
  const apiKey = envApiKey || (typeof process !== "undefined" ? process.env?.GEMINI_API_KEY : undefined);
  if (!apiKey) {
    throw new Error("Brak klucza GEMINI_API_KEY w środowisku Cloudflare Pages. Dodaj zmienną GEMINI_API_KEY w ustawieniach projektu Pages.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "mentor-360-pages",
      },
    },
  });
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

function handleGeminiError(err: unknown): Response {
  const message = err instanceof Error ? err.message : "Nieznany błąd serwera AI";
  console.error("Gemini API error:", err);
  if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID") || message.includes("Brak klucza")) {
    return jsonResponse({
      error: "Klucz API nie przeszedł weryfikacji lub brak GEMINI_API_KEY w Cloudflare Pages Secrets.",
    }, 401);
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return jsonResponse({
      error: "Chwilowy limit zapytań API. Odczekaj moment i spróbuj ponownie.",
    }, 429);
  }
  return jsonResponse({ error: `Błąd generowania AI: ${message}` }, 500);
}

export const onRequestOptions: PagesFunction = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
};

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");

  if (request.method === "OPTIONS") {
    return onRequestOptions(context);
  }

  // Health check
  if (path === "/api/health") {
    return jsonResponse({ ok: true });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let body: Record<string, any> = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  try {
    const ai = getAiClient(env.GEMINI_API_KEY);

    // 1. Word / Phrase contextual inspector
    if (path === "/api/mentor/inspect-word") {
      const { word, sentence, cefrLevel } = body as {
        word?: string;
        sentence?: string;
        cefrLevel?: string;
      };
      const lvl = (cefrLevel || "B1").toUpperCase();
      if (!word || !word.trim()) {
        return jsonResponse({ error: "Brak słowa do wyjaśnienia." }, 400);
      }
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Wyjaśnij angielskie słowo lub frazę "${word.trim()}" w kontekście zdania: "${sentence || ""}" dla ucznia na poziomie CEFR ${lvl} uczącego się branżowego angielskiego (IT, Gamedev, AI i Biznes).`,
        config: {
          systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              en: { type: Type.STRING },
              phonetic: { type: Type.STRING, description: "Uproszczona wymowa dla Polaka, np. /di-ploj/" },
              pl: { type: Type.STRING },
              contextPl: { type: Type.STRING },
              itGamedevUsage: { type: Type.STRING },
              exampleEn: { type: Type.STRING },
            },
            required: ["en", "phonetic", "pl", "contextPl", "itGamedevUsage", "exampleEn"],
          },
        },
      });
      return jsonResponse(JSON.parse((response.text ?? "{}").trim()));
    }

    // 2. Generate fresh exercises
    if (path === "/api/mentor/generate-exercises") {
      const { stageTitle, customTopicOrUrl, existingVocab, cefrLevel } = body as {
        stageTitle?: string;
        customTopicOrUrl?: string;
        existingVocab?: string[];
        cefrLevel?: string;
      };
      const lvl = (cefrLevel || "B1").toUpperCase();
      const nextLvl = getNextCefrLevel(lvl);
      const prompt = `Wygeneruj świeży, interaktywny zestaw do nauki Tech & Business English (poziom CEFR ${lvl} -> ${nextLvl}) dla etapu: "${stageTitle || "Tworzenie produktu cyfrowego"}".
${customTopicOrUrl ? `Dodatkowy temat / link YouTube / kontekst od użytkownika: "${customTopicOrUrl}"` : ""}
${existingVocab?.length ? `Postaraj się użyć innych słów niż te już znane: ${existingVocab.join(", ")}.` : ""}

Zwróć:
- vocabulary: dokładnie 5 fiszek (en, phonetic uproszczona dla Polaka, pl, contextPl, exampleEn, itGamedevUsage).
- transcript: 3 krótkie segmenty dialogu/wypowiedzi z lekcji (timecode np. "00:15", speaker, textEn, textPl).
- clozeContextPl: krótki opis sceny po polsku.
- clozeTextEn: akapit 3-4 zdania po angielsku z lukami dokładnie w formacie [1], [2], [3], [4].
- clozeGaps: 4 obiekty (gapNumber 1..4, correctWord, options z 4 słowami w tym poprawnym, explanationPl).
- quizQuestions: 2 pytania sprawdzające zrozumienie (questionEn, questionPl, options 3 odpowiedzi po angielsku, correctIndex 0..2, explanationPl).
- activeTask: zadanie napisania krótkiej odpowiedzi lub promptu po angielsku (instructionPl, scenarioEn, targetPhrases, sampleAnswerEn).`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    timecode: { type: Type.STRING },
                    speaker: { type: Type.STRING },
                    textEn: { type: Type.STRING },
                    textPl: { type: Type.STRING },
                  },
                  required: ["id", "timecode", "speaker", "textEn", "textPl"],
                },
              },
              englishTrack: {
                type: Type.OBJECT,
                properties: {
                  vocabulary: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        en: { type: Type.STRING },
                        phonetic: { type: Type.STRING },
                        pl: { type: Type.STRING },
                        contextPl: { type: Type.STRING },
                        exampleEn: { type: Type.STRING },
                        itGamedevUsage: { type: Type.STRING },
                      },
                      required: ["id", "en", "phonetic", "pl", "contextPl", "exampleEn", "itGamedevUsage"],
                    },
                  },
                  clozeContextPl: { type: Type.STRING },
                  clozeTextEn: { type: Type.STRING },
                  clozeGaps: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        gapNumber: { type: Type.INTEGER },
                        correctWord: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        explanationPl: { type: Type.STRING },
                      },
                      required: ["gapNumber", "correctWord", "options", "explanationPl"],
                    },
                  },
                  quizQuestions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        questionEn: { type: Type.STRING },
                        questionPl: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        correctIndex: { type: Type.INTEGER },
                        explanationPl: { type: Type.STRING },
                      },
                      required: ["id", "questionEn", "questionPl", "options", "correctIndex", "explanationPl"],
                    },
                  },
                  activeTask: {
                    type: Type.OBJECT,
                    properties: {
                      instructionPl: { type: Type.STRING },
                      scenarioEn: { type: Type.STRING },
                      targetPhrases: { type: Type.ARRAY, items: { type: Type.STRING } },
                      sampleAnswerEn: { type: Type.STRING },
                    },
                    required: ["instructionPl", "scenarioEn", "targetPhrases", "sampleAnswerEn"],
                  },
                },
                required: ["vocabulary", "clozeContextPl", "clozeTextEn", "clozeGaps", "quizQuestions", "activeTask"],
              },
            },
            required: ["transcript", "englishTrack"],
          },
        },
      });
      return jsonResponse(JSON.parse((response.text ?? "{}").trim()));
    }

    // 3. Review English
    if (path === "/api/mentor/review-english") {
      const { taskPrompt, userDraft, stageTitle, cefrLevel } = body as {
        taskPrompt?: string;
        userDraft?: string;
        stageTitle?: string;
        cefrLevel?: string;
      };
      const lvl = (cefrLevel || "B1").toUpperCase();
      const nextLvl = getNextCefrLevel(lvl);
      if (!userDraft || !userDraft.trim()) {
        return jsonResponse({ error: "Wpisz najpierw swoją odpowiedź po angielsku." }, 400);
      }
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Oceń wypowiedź ucznia (aktualny poziom CEFR ${lvl}, cel ulepszenia w polu b2Upgrade: poziom ${nextLvl}) dla etapu/tematu "${stageTitle || "Produkt cyfrowy"}".
Zadanie: ${taskPrompt || ""}
Tekst ucznia: """${userDraft.trim()}"""`,
        config: {
          systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scoreLabel: { type: Type.STRING },
              correctedText: { type: Type.STRING },
              b2Upgrade: { type: Type.STRING },
              errorBreakdown: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    correction: { type: Type.STRING },
                    explanationPl: { type: Type.STRING },
                  },
                  required: ["original", "correction", "explanationPl"],
                },
              },
              encouragementPl: { type: Type.STRING },
            },
            required: ["scoreLabel", "correctedText", "b2Upgrade", "errorBreakdown", "encouragementPl"],
          },
        },
      });
      return jsonResponse(JSON.parse((response.text ?? "{}").trim()));
    }

    // 4. Customize prompt
    if (path === "/api/mentor/customize-prompt") {
      const { basePrompt, userGoal, toolTarget } = body as {
        basePrompt?: string;
        userGoal?: string;
        toolTarget?: string;
      };
      if (!userGoal || !userGoal.trim()) {
        return jsonResponse({ error: "Opisz krótko swój projekt lub cel." }, 400);
      }
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Dostosuj szablon promptu AI dla narzędzia "${toolTarget || "AI"}" do projektu użytkownika: "${userGoal.trim()}".
Szablon bazowy: """${basePrompt || ""}"""`,
        config: {
          systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              customPromptEn: { type: Type.STRING },
              explanationPl: { type: Type.STRING },
              keyPhrases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    en: { type: Type.STRING },
                    pl: { type: Type.STRING },
                    context: { type: Type.STRING },
                  },
                  required: ["en", "pl", "context"],
                },
              },
            },
            required: ["customPromptEn", "explanationPl", "keyPhrases"],
          },
        },
      });
      return jsonResponse(JSON.parse((response.text ?? "{}").trim()));
    }

    // 5. Simulator Step
    if (path === "/api/mentor/simulator-step") {
      const { projectName, projectType, targetAudience, stageNumber, stageTitle, previousSummary } = body as {
        projectName?: string;
        projectType?: string;
        targetAudience?: string;
        stageNumber?: number;
        stageTitle?: string;
        previousSummary?: string;
      };
      if (!projectName || !projectName.trim()) {
        return jsonResponse({ error: "Podaj nazwę swojego projektu w Symulatorze." }, 400);
      }

      const stageDirectives: Record<number, string> = {
        1: "Wygeneruj gotowy Brief Projektowy (Problem, MVP In-Scope vs Out-of-Scope, Milestones) + 1 krótką wiadomość otwierającą do klienta po angielsku (poziom B2 z polskim tłumaczeniem fraz).",
        2: "Wygeneruj specyfikację architektury UI/UX (ekrany, flow użytkownika, zasady kontrastu) + gotowy prompt do wygenerowania design systemu po angielsku.",
        3: "Wygeneruj pakiet 3 konkretnych promptów do multimediów AI: 1) grafika 2D/ikony, 2) model 3D z teksturami PBR, 3) animacja/audio — wszystko po angielsku z polskim omówieniem.",
        4: "Wygeneruj architekturę kodu multi-platform (podział modułów, zarządzanie stanem, pętla gry lub warstwa API) + prompt do wygenerowania szkieletu modułu.",
        5: "Wygeneruj kompletny plik .gitignore, szablon .env.example oraz 5-punktową checklistę bezpieczeństwa GitHub i kluczy API dla tego projektu.",
        6: "Wygeneruj plan utrzymania powdrożeniowego: monitoring błędów, harmonogram aktualizacji, backupy oraz propozycję miesięcznego abonamentu (retainer) dla klienta.",
        7: "Wygeneruj gotowy wpis do Portfolio (Case Study: Wyzwanie -> Rozwiązanie -> Rezultat po angielsku z polskimi objaśnieniami w nawiasach) ORAZ 3 gotowe punktatory do CV w formule XYZ po angielsku + 2 pytania rekrutacyjne z wzorcowymi odpowiedziami.",
      };

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Jesteś Symulatorem Cyklu Produktu 360°.
Projekt użytkownika: "${projectName}" (${projectType || "Produkt cyfrowy"}), grupa docelowa: "${targetAudience || "Użytkownicy globalni"}".
Aktualny etap: Etap ${stageNumber} — ${stageTitle}.
${previousSummary ? `Kontekst poprzednich kroków:\n${previousSummary.slice(0, 1500)}` : ""}

ZADANIE NA TEN ETAP:
${stageDirectives[stageNumber || 1] || stageDirectives[1]}

Pisz przejrzystymi sekcjami bez zbędnego formatowania markdown, opatrując angielskie terminy techniczne i biznesowe polskim tłumaczeniem w nawiasie kwadratowym [tłumaczenie].`,
        config: {
          systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        },
      });

      return jsonResponse({ output: response.text ?? "Brak wygenerowanej treści." });
    }

    // 6. Mentor Chat
    if (path === "/api/mentor/chat") {
      const { messages, activeStageTitle, cefrLevel } = body as {
        messages?: Array<{ role: "user" | "assistant"; text: string }>;
        activeStageTitle?: string;
        cefrLevel?: string;
      };
      const lvl = (cefrLevel || "B1").toUpperCase();
      if (!messages || messages.length === 0) {
        return jsonResponse({ error: "Napisz wiadomość do Mentora." }, 400);
      }
      const historyContext = messages
        .slice(-10)
        .map((m) => `${m.role === "user" ? "UŻYTKOWNIK" : "MENTOR"}: ${m.text}`)
        .join("\n\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Aktualny poziom CEFR ucznia: ${lvl} (cel: ${getNextCefrLevel(lvl)}).\n${activeStageTitle ? `Aktualnie przeglądany etap/sekcja: ${activeStageTitle}.\n\n` : ""}${historyContext}\n\nOdpowiedz jako Mentor 360° dostosowany do poziomu ${lvl} (konkretne mikro-kroki, angielskie zwroty branżowe zawsze w formie phrase [tłumaczenie], perspektywy gdy to pomocne, gotowy prompt po angielsku gdy potrzebny).`,
        config: {
          systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        },
      });
      return jsonResponse({ reply: response.text ?? "Brak odpowiedzi od modelu." });
    }

    // 7. YouTube Transcript Analyzer
    if (path === "/api/mentor/analyze-youtube-transcript") {
      const { youtubeUrl, transcriptText, stageTitle, cefrLevel } = body as {
        youtubeUrl?: string;
        transcriptText?: string;
        stageTitle?: string;
        cefrLevel?: string;
      };
      const lvl = (cefrLevel || "B1").toUpperCase();
      if (!transcriptText || !transcriptText.trim()) {
        return jsonResponse({ error: "Wklej transkrypcję lub napisy z filmu YouTube." }, 400);
      }
      const prompt = `Przeanalizuj poniższą angielską transkrypcję filmu z YouTube (kontekst etapu: "${stageTitle || "Tworzenie produktów cyfrowych"}", poziom ucznia: CEFR ${lvl}).
Link YT: ${youtubeUrl || "brak"}

Transkrypcja:
"""
${transcriptText.trim().slice(0, 14000)}
"""

WYMAGANIA ŚCISŁE:
1. lessonTitlePl: zwięzły tytuł po polsku opisujący temat wideo.
2. technicalSummaryPl: tablica dokładnie 4-5 najważniejszych wniosków technicznych po polsku (każdy konkretny, z angielskimi terminami w formacie term [tłumaczenie]).
3. hardestWords: dokładnie 10 najtrudniejszych słów lub zwrotów branżowych z tej transkrypcji dla użytkownika na poziomie CEFR ${lvl} (każdy element: id, en, phonetic uproszczona polska wymowa np. /di-ploj/, pl, contextPl, exampleEn, itGamedevUsage).
4. clozeExercises: dokładnie 5 oddzielnych ćwiczeń z lukami (gapNumber 1..5), gdzie każde zdanie (sentenceWithBlank) pochodzi z tematyki tego filmu i ma dokładnie jedną lukę oznaczoną jako ___, do tego correctWord, 4 opcje wyboru (options, w tym poprawna) oraz explanationPl po polsku.
5. transcriptSegments: podziel wklejoną transkrypcję na 3-6 logicznych segmentów (id, timecode np. "00:00", speaker np. "Speaker", textEn, textPl z wiernym tłumaczeniem na polski).`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              lessonTitlePl: { type: Type.STRING },
              technicalSummaryPl: { type: Type.ARRAY, items: { type: Type.STRING } },
              hardestWords: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    en: { type: Type.STRING },
                    phonetic: { type: Type.STRING },
                    pl: { type: Type.STRING },
                    contextPl: { type: Type.STRING },
                    exampleEn: { type: Type.STRING },
                    itGamedevUsage: { type: Type.STRING },
                  },
                  required: ["id", "en", "phonetic", "pl", "contextPl", "exampleEn", "itGamedevUsage"],
                },
              },
              clozeExercises: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    gapNumber: { type: Type.INTEGER },
                    sentenceWithBlank: { type: Type.STRING },
                    correctWord: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    explanationPl: { type: Type.STRING },
                  },
                  required: ["id", "gapNumber", "sentenceWithBlank", "correctWord", "options", "explanationPl"],
                },
              },
              transcriptSegments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    timecode: { type: Type.STRING },
                    speaker: { type: Type.STRING },
                    textEn: { type: Type.STRING },
                    textPl: { type: Type.STRING },
                  },
                  required: ["id", "timecode", "speaker", "textEn", "textPl"],
                },
              },
            },
            required: ["lessonTitlePl", "technicalSummaryPl", "hardestWords", "clozeExercises", "transcriptSegments"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      return jsonResponse(parsed);
    }

    // 8. TTS
    if (path === "/api/mentor/tts") {
      const { text, lang, voice } = body as {
        text?: string;
        lang?: "pl" | "en" | "auto";
        voice?: "Kore" | "Puck" | "Zephyr" | "Charon" | "Fenrir";
      };
      if (!text || !text.trim()) {
        return jsonResponse({ error: "Brak tekstu do odczytania." }, 400);
      }

      const cleanText = text.trim().slice(0, 2200);
      const styleInstruction =
        lang === "en"
          ? "Clear, patient, articulate English tech mentor speaking at a comfortable B1 learner pace"
          : lang === "pl"
            ? "Clear, warm, natural Polish educational mentor speaking clearly"
            : "Clear, natural bilingual tech mentor";

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: styleInstruction,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice || "Kore" },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        return jsonResponse({ error: "Model TTS nie zwrócił strumienia audio." }, 502);
      }
      return jsonResponse({
        audioBase64: base64Audio,
        mimeType: "audio/wav",
      });
    }

    return jsonResponse({ error: "Not found" }, 404);
  } catch (err) {
    return handleGeminiError(err);
  }
};
