import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;

const MENTOR_SYSTEM_INSTRUCTION = `Jesteś holistycznym Mentorem Technologicznym, Kreatywnym oraz Nauczycielem Języka Angielskiego (specjalizacja: Tech & Business English na pełnej ścieżce CEFR A1 -> C2) w akademii "Mentor 360°".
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

async function callFreeLocalAi(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  temperature = 0.5
): Promise<string> {
  const res = await fetch("https://text.pollinations.ai/openai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "openai",
      messages,
      temperature,
    }),
  });
  if (!res.ok) {
    throw new Error(`Darmowy silnik AI zwrócił status ${res.status}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data?.choices?.[0]?.message?.content;
  if (!content || !content.trim()) {
    throw new Error("Brak odpowiedzi od darmowego silnika AI.");
  }
  return content.trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, provider: "pollinations-free" });
  });

  app.post("/api/mentor/inspect-word", async (req, res) => {
    try {
      const { word, sentence, cefrLevel } = req.body as {
        word?: string;
        sentence?: string;
        cefrLevel?: string;
      };
      const lvl = (cefrLevel || "B1").toUpperCase();
      if (!word || !word.trim()) {
        return res.status(400).json({ error: "Brak słowa do wyjaśnienia." });
      }
      const raw = await callFreeLocalAi([
        { role: "system", content: MENTOR_SYSTEM_INSTRUCTION },
        {
          role: "user",
          content: `Wyjaśnij "${word.trim()}" w kontekście "${sentence || ""}" dla poziomu CEFR ${lvl}. Zwróć WYŁĄCZNIE JSON: {"en":"...","phonetic":"/.../","pl":"...","contextPl":"...","itGamedevUsage":"...","exampleEn":"..."}`,
        },
      ]);
      return res.json(extractJsonObject(raw));
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : "Błąd AI" });
    }
  });

  app.post("/api/mentor/review-english", async (req, res) => {
    try {
      const { taskPrompt, userDraft, stageTitle, cefrLevel } = req.body as {
        taskPrompt?: string;
        userDraft?: string;
        stageTitle?: string;
        cefrLevel?: string;
      };
      const lvl = (cefrLevel || "B1").toUpperCase();
      const nextLvl = getNextCefrLevel(lvl);
      if (!userDraft || !userDraft.trim()) {
        return res.status(400).json({ error: "Wpisz najpierw swoją odpowiedź po angielsku." });
      }
      const raw = await callFreeLocalAi([
        { role: "system", content: MENTOR_SYSTEM_INSTRUCTION },
        {
          role: "user",
          content: `Oceń wypowiedź ucznia (${lvl} -> ${nextLvl}) dla "${stageTitle || "Produkt"}". Zadanie: ${taskPrompt || ""}. Tekst: """${userDraft.trim()}""". Zwróć WYŁĄCZNIE JSON: {"scoreLabel":"...","correctedText":"...","b2Upgrade":"...","errorBreakdown":[{"original":"...","correction":"...","explanationPl":"..."}],"encouragementPl":"..."}`,
        },
      ]);
      return res.json(extractJsonObject(raw));
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : "Błąd AI" });
    }
  });

  app.post("/api/mentor/chat", async (req, res) => {
    try {
      const { messages, activeStageTitle, cefrLevel } = req.body as {
        messages?: Array<{ role: "user" | "assistant"; text: string }>;
        activeStageTitle?: string;
        cefrLevel?: string;
      };
      const lvl = (cefrLevel || "B1").toUpperCase();
      if (!messages || messages.length === 0) {
        return res.status(400).json({ error: "Napisz wiadomość do Trenera AI." });
      }
      const systemPrompt = `${MENTOR_SYSTEM_INSTRUCTION}\nPoziom CEFR ucznia: ${lvl} -> ${getNextCefrLevel(lvl)}.\n${activeStageTitle ? `Kontekst: ${activeStageTitle}` : ""}`;
      const reply = await callFreeLocalAi(
        [
          { role: "system", content: systemPrompt },
          ...messages.slice(-10).map((m) => ({
            role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant",
            content: m.text,
          })),
        ],
        0.6
      );
      return res.json({ reply });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : "Błąd AI" });
    }
  });

  app.post("/api/mentor/simulator-step", async (req, res) => {
    try {
      const { projectName, projectType, targetAudience, stageNumber, stageTitle } = req.body as {
        projectName?: string;
        projectType?: string;
        targetAudience?: string;
        stageNumber?: number;
        stageTitle?: string;
      };
      if (!projectName || !projectName.trim()) {
        return res.status(400).json({ error: "Podaj nazwę projektu." });
      }
      const output = await callFreeLocalAi([
        { role: "system", content: MENTOR_SYSTEM_INSTRUCTION },
        {
          role: "user",
          content: `Symulator 360° dla "${projectName}" (${projectType}, ${targetAudience}), Etap ${stageNumber}: ${stageTitle}. Wygeneruj gotowy artefakt z angielskimi terminami [tłumaczenie].`,
        },
      ]);
      return res.json({ output });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : "Błąd AI" });
    }
  });

  app.post("/api/mentor/tts", (_req, res) => {
    return res.status(503).json({
      fallback: "browser-tts",
      error: "Używam darmowego lektora przeglądarki (Web Speech API).",
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mentor 360° listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
