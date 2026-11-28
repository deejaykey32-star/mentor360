interface AiBinding {
  run: (model: string, input: Record<string, unknown>) => Promise<unknown>;
}

interface Env {
  AI?: AiBinding;
  [key: string]: unknown;
}

interface PagesContext<E = Env> {
  request: Request;
  env: E;
}

type PagesFunction<E = Env> = (context: PagesContext<E>) => Response | Promise<Response>;

const MENTOR_SYSTEM_INSTRUCTION = `Jesteś holistycznym Mentorem Technologicznym, Kreatywnym oraz Nauczycielem Języka Angielskiego (specjalizacja: Tech & Business English na pełnej ścieżce CEFR A1 -> C2) w akademii "Mentor 360°".
Prowadzisz użytkownika przez naukę języka angielskiego od A1 do C2 z naciskiem na słownictwo branżowe (IT, Gamedev, UI/UX, AI, Biznes, DevOps, Kariera) oraz 7 etapów cyklu życia produktu cyfrowego.

ZASADY:
- Zawsze dostosowuj trudność języka angielskiego do wskazanego poziomu CEFR ucznia (A1, A2, B1, B2, C1 lub C2).
- Każde angielskie pojęcie techniczne lub biznesowe opatruj polskim tłumaczeniem w nawiasie kwadratowym, np. deploy [wdrożyć na serwer].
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

function extractJsonObject(raw: string): Record<string, unknown> {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
    }
    throw new Error("Model nie zwrócił poprawnego obiektu JSON.");
  }
}

/**
 * 100% Free AI engine without GEMINI_API_KEY:
 * 1. Primary: Cloudflare Workers AI (@cf/meta/llama-3.1-8b-instruct) — built-in free tier, zero API keys.
 * 2. Fallback: Pollinations Free OpenAI-compatible text endpoint — zero API keys.
 */
async function callFreeAi(
  env: Env,
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  options?: { maxTokens?: number; temperature?: number }
): Promise<string> {
  const maxTokens = options?.maxTokens ?? 1100;
  const temperature = options?.temperature ?? 0.5;

  const errors: string[] = [];

  // 1. Primary: Cloudflare Workers AI binding (free, fast, edge-native, no API key needed)
  if (env.AI && typeof env.AI.run === "function") {
    const cfModels = [
      "@cf/meta/llama-3.1-8b-instruct-fast",
      "@cf/meta/llama-3.2-3b-instruct",
      "@cf/meta/llama-3-8b-instruct",
      "@cf/meta/llama-3.1-8b-instruct",
    ];
    for (const model of cfModels) {
      try {
        const cfRes = (await env.AI.run(model, {
          messages,
          max_tokens: maxTokens,
          temperature,
        })) as
          | string
          | {
              response?: string;
              choices?: Array<{ message?: { content?: string } }>;
            };
        const text =
          typeof cfRes === "string"
            ? cfRes
            : cfRes?.response || cfRes?.choices?.[0]?.message?.content;
        if (text && text.trim()) {
          return text.trim();
        }
      } catch (cfErr) {
        const msg = cfErr instanceof Error ? cfErr.message : String(cfErr);
        errors.push(`${model}: ${msg}`);
        console.error(`Cloudflare Workers AI (${model}) error:`, cfErr);
      }
    }
  }

  // 2. Fallback: Pollinations Free AI (zero API key)
  try {
    const res = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai",
        messages,
        temperature,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data?.choices?.[0]?.message?.content;
      if (content && content.trim()) {
        return content.trim();
      }
    } else {
      errors.push(`pollinations: HTTP ${res.status}`);
    }
  } catch (pollErr) {
    errors.push(`pollinations: ${pollErr instanceof Error ? pollErr.message : String(pollErr)}`);
    console.error("Pollinations fallback error:", pollErr);
  }

  throw new Error(
    `Darmowy silnik AI chwilowo niedostępny (${errors[0] || "brak odpowiedzi"}). Spróbuj ponownie za moment.`
  );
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

  if (path === "/api/health") {
    return jsonResponse({
      ok: true,
      provider: env.AI ? "cloudflare-workers-ai" : "pollinations-free",
    });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let body: Record<string, any> = {};
  try {
    body = (await request.json()) as Record<string, any>;
  } catch {
    body = {};
  }

  try {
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

      const raw = await callFreeAi(env, [
        { role: "system", content: MENTOR_SYSTEM_INSTRUCTION },
        {
          role: "user",
          content: `Wyjaśnij angielskie słowo lub frazę "${word.trim()}" w kontekście zdania: "${sentence || ""}" dla ucznia na poziomie CEFR ${lvl} uczącego się branżowego angielskiego (IT, Gamedev, AI i Biznes).
Zwróć WYŁĄCZNIE poprawny obiekt JSON bez żadnego dodatkowego tekstu, dokładnie z kluczami:
{"en":"...","phonetic":"uproszczona wymowa PL np. /di-ploj/","pl":"...","contextPl":"...","itGamedevUsage":"...","exampleEn":"..."}`,
        },
      ]);
      return jsonResponse(extractJsonObject(raw));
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

      const raw = await callFreeAi(
        env,
        [
          { role: "system", content: MENTOR_SYSTEM_INSTRUCTION },
          {
            role: "user",
            content: `Wygeneruj zestaw ćwiczeń Tech & Business English (CEFR ${lvl} -> ${nextLvl}) dla tematu: "${stageTitle || "Tworzenie produktu cyfrowego"}".
${customTopicOrUrl ? `Kontekst: "${customTopicOrUrl}".` : ""}
${existingVocab?.length ? `Unikaj słów: ${existingVocab.join(", ")}.` : ""}
Zwróć WYŁĄCZNIE poprawny JSON w formacie:
{
  "transcript": [{"id":"t1","timecode":"00:10","speaker":"Lead","textEn":"...","textPl":"..."}],
  "englishTrack": {
    "vocabulary": [{"id":"v1","en":"...","phonetic":"/.../","pl":"...","contextPl":"...","exampleEn":"...","itGamedevUsage":"..."}],
    "clozeContextPl": "...",
    "clozeTextEn": "Sentence with [1], [2], [3], [4].",
    "clozeGaps": [{"gapNumber":1,"correctWord":"...","options":["...","...","...","..."],"explanationPl":"..."}],
    "quizQuestions": [{"id":"q1","questionEn":"...","questionPl":"...","options":["...","...","..."],"correctIndex":0,"explanationPl":"..."}],
    "activeTask": {"instructionPl":"...","scenarioEn":"...","targetPhrases":["..."],"sampleAnswerEn":"..."}
  }
}`,
          },
        ],
        { maxTokens: 1600 }
      );
      return jsonResponse(extractJsonObject(raw));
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

      const raw = await callFreeAi(env, [
        { role: "system", content: MENTOR_SYSTEM_INSTRUCTION },
        {
          role: "user",
          content: `Oceń wypowiedź ucznia (poziom CEFR ${lvl}, ulepsz w polu b2Upgrade do poziomu ${nextLvl}) dla tematu "${stageTitle || "Produkt cyfrowy"}".
Zadanie: ${taskPrompt || ""}
Tekst ucznia: """${userDraft.trim()}"""
Zwróć WYŁĄCZNIE poprawny JSON:
{"scoreLabel":"np. Dobry ${lvl} (8/10)","correctedText":"...","b2Upgrade":"...","errorBreakdown":[{"original":"...","correction":"...","explanationPl":"..."}],"encouragementPl":"..."}`,
        },
      ]);
      return jsonResponse(extractJsonObject(raw));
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
      const raw = await callFreeAi(env, [
        { role: "system", content: MENTOR_SYSTEM_INSTRUCTION },
        {
          role: "user",
          content: `Dostosuj szablon promptu AI dla narzędzia "${toolTarget || "AI"}" do projektu użytkownika: "${userGoal.trim()}".
Szablon bazowy: """${basePrompt || ""}"""
Zwróć WYŁĄCZNIE poprawny JSON:
{"customPromptEn":"...","explanationPl":"...","keyPhrases":[{"en":"...","pl":"...","context":"..."}]}`,
        },
      ]);
      return jsonResponse(extractJsonObject(raw));
    }

    // 5. Simulator Step
    if (path === "/api/mentor/simulator-step") {
      const { projectName, projectType, targetAudience, stageNumber, stageTitle, previousSummary } =
        body as {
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

      const output = await callFreeAi(
        env,
        [
          { role: "system", content: MENTOR_SYSTEM_INSTRUCTION },
          {
            role: "user",
            content: `Jesteś Symulatorem Cyklu Produktu 360°.
Projekt: "${projectName}" (${projectType || "Produkt cyfrowy"}), odbiorcy: "${targetAudience || "Użytkownicy globalni"}".
Etap ${stageNumber || 1}: ${stageTitle || "Planowanie"}.
${previousSummary ? `Poprzednie kroki:\n${previousSummary.slice(0, 1200)}` : ""}
Wygeneruj konkretny, gotowy do użycia dokument dla tego etapu wraz z angielskimi terminami w formacie phrase [tłumaczenie].`,
          },
        ],
        { maxTokens: 1400 }
      );
      return jsonResponse({ output });
    }

    // 6. Mentor & Lesson AI Coach Chat (Free Cloudflare Workers AI — no GEMINI_API_KEY!)
    if (path === "/api/mentor/chat") {
      const { messages, activeStageTitle, cefrLevel } = body as {
        messages?: Array<{ role: "user" | "assistant"; text: string }>;
        activeStageTitle?: string;
        cefrLevel?: string;
      };
      const lvl = (cefrLevel || "B1").toUpperCase();
      if (!messages || messages.length === 0) {
        return jsonResponse({ error: "Napisz wiadomość do Trenera AI." }, 400);
      }

      const systemPrompt = `${MENTOR_SYSTEM_INSTRUCTION}
Aktualny poziom CEFR ucznia: ${lvl} (cel awansu: ${getNextCefrLevel(lvl)}).
${activeStageTitle ? `KONTEKST LEKCJI / FILMU:\n${activeStageTitle}` : ""}
Prowadź żywą, pomocną rozmowę: weryfikuj poprawność zrozumienia treści lekcji i filmu, chwal dobre odpowiedzi, delikatnie poprawiaj błędy angielskie i zadawaj jedno kolejne pytanie pogłębiające na raz.`;

      const chatHistory: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
        { role: "system", content: systemPrompt },
        ...messages.slice(-10).map((m) => ({
          role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant",
          content: m.text,
        })),
      ];

      const reply = await callFreeAi(env, chatHistory, { maxTokens: 900, temperature: 0.6 });
      return jsonResponse({ reply });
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

      const raw = await callFreeAi(
        env,
        [
          { role: "system", content: MENTOR_SYSTEM_INSTRUCTION },
          {
            role: "user",
            content: `Przeanalizuj poniższą angielską transkrypcję (poziom CEFR ${lvl}, etap: "${stageTitle || "Produkt cyfrowy"}", YT: ${youtubeUrl || "brak"}):
"""${transcriptText.trim().slice(0, 8000)}"""
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "lessonTitlePl": "...",
  "technicalSummaryPl": ["...","...","...","..."],
  "hardestWords": [{"id":"w1","en":"...","phonetic":"/.../","pl":"...","contextPl":"...","exampleEn":"...","itGamedevUsage":"..."}],
  "clozeExercises": [{"id":"c1","gapNumber":1,"sentenceWithBlank":"Sentence with ___ here.","correctWord":"...","options":["...","...","...","..."],"explanationPl":"..."}],
  "transcriptSegments": [{"id":"s1","timecode":"00:00","speaker":"Speaker","textEn":"...","textPl":"..."}]
}`,
          },
        ],
        { maxTokens: 1800 }
      );
      return jsonResponse(extractJsonObject(raw));
    }

    // 8. Free Neural Text-to-Speech (Cloudflare Workers AI Aura/MeloTTS + free MP3 fallback)
    if (path === "/api/mentor/tts") {
      const { text, lang, voice } = body as {
        text?: string;
        lang?: "pl" | "en" | "auto";
        voice?: "Kore" | "Puck" | "Zephyr" | "Charon" | "Fenrir";
      };
      if (!text || !text.trim()) {
        return jsonResponse({ error: "Brak tekstu do odczytania." }, 400);
      }

      const cleanText = text.trim().replace(/\s+/g, " ").slice(0, 600);
      const isPolish =
        lang === "pl" ||
        (lang !== "en" && /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(cleanText));

      const toBase64 = (bytes: Uint8Array): string => {
        let binary = "";
        const chunk = 0x8000;
        for (let i = 0; i < bytes.length; i += chunk) {
          binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
        }
        return btoa(binary);
      };

      // A) Cloudflare Workers AI Neural TTS for English (@cf/deepgram/aura-1 & @cf/myshell-ai/melotts)
      if (!isPolish && env.AI && typeof env.AI.run === "function") {
        const speakerMap: Record<string, string> = {
          Kore: "asteria",
          Puck: "orion",
          Zephyr: "luna",
          Charon: "arcas",
          Fenrir: "helios",
        };
        const speaker = speakerMap[voice || "Kore"] || "asteria";

        try {
          const auraRes = await env.AI.run("@cf/deepgram/aura-1", {
            text: cleanText,
            speaker,
          });
          if (auraRes instanceof ReadableStream) {
            const buf = new Uint8Array(await new Response(auraRes).arrayBuffer());
            if (buf.byteLength > 200) {
              return jsonResponse({
                audioBase64: toBase64(buf),
                mimeType: "audio/mpeg",
                provider: "cloudflare-aura-1",
              });
            }
          } else if (auraRes instanceof ArrayBuffer && auraRes.byteLength > 200) {
            return jsonResponse({
              audioBase64: toBase64(new Uint8Array(auraRes)),
              mimeType: "audio/mpeg",
              provider: "cloudflare-aura-1",
            });
          } else if (
            typeof auraRes === "object" &&
            auraRes !== null &&
            "audio" in auraRes &&
            typeof (auraRes as { audio?: unknown }).audio === "string"
          ) {
            return jsonResponse({
              audioBase64: (auraRes as { audio: string }).audio,
              mimeType: "audio/mpeg",
              provider: "cloudflare-aura-1",
            });
          }
        } catch (auraErr) {
          console.error("Cloudflare Aura-1 TTS error:", auraErr);
        }

        try {
          const meloRes = (await env.AI.run("@cf/myshell-ai/melotts", {
            prompt: cleanText,
            lang: "en",
          })) as { audio?: string } | ReadableStream | ArrayBuffer;
          if (typeof meloRes === "object" && meloRes !== null && "audio" in meloRes && meloRes.audio) {
            return jsonResponse({
              audioBase64: meloRes.audio,
              mimeType: "audio/mpeg",
              provider: "cloudflare-melotts",
            });
          }
          if (meloRes instanceof ReadableStream) {
            const buf = new Uint8Array(await new Response(meloRes).arrayBuffer());
            if (buf.byteLength > 200) {
              return jsonResponse({
                audioBase64: toBase64(buf),
                mimeType: "audio/mpeg",
                provider: "cloudflare-melotts",
              });
            }
          }
        } catch (meloErr) {
          console.error("Cloudflare MeloTTS error:", meloErr);
        }
      }

      // B) Free server-side MP3 TTS fallback (works for both Polish & English on all mobile/WebView browsers)
      try {
        const tl = isPolish ? "pl" : "en";
        const snippet = cleanText.slice(0, 195);
        const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${tl}&q=${encodeURIComponent(snippet)}`;
        const res = await fetch(ttsUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
        });
        if (res.ok) {
          const buf = new Uint8Array(await res.arrayBuffer());
          if (buf.byteLength > 200) {
            return jsonResponse({
              audioBase64: toBase64(buf),
              mimeType: "audio/mpeg",
              provider: "free-mp3-tts",
            });
          }
        }
      } catch (gErr) {
        console.error("Free MP3 TTS fallback error:", gErr);
      }

      return jsonResponse(
        {
          fallback: "browser-tts",
          error: "Używam wbudowanego lektora przeglądarki.",
        },
        503
      );
    }

    return jsonResponse({ error: "Not found" }, 404);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Nieznany błąd silnika AI";
    console.error("Free AI API error:", err);
    return jsonResponse({ error: message }, 500);
  }
};
