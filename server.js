// SwasthyaVoice server: static files + shared intake storage + optional AI extraction.
// Starts and works with NO .env file or secret keys: /api/extract returns { mode: "demo" }
// and the frontend uses its built-in multilingual rule-based extraction.
const http = require("http");
const fs = require("fs");
const path = require("path");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};
const STATIC = new Set(["/index.html", "/styles.css", "/app.js", "/advanced.js"]);
const MAX_BODY_BYTES = 1024 * 1024;

const EXTRACT_SYSTEM_PROMPT =
  'You are a medical intake assistant for patients in India who may speak Hindi, Kannada, English or a mix. ONLY extract and translate what the patient said. NEVER diagnose, suggest causes, medicines or treatment. Return ONLY JSON: {"symptoms":[{"name":"English name","urgent":false}],"duration":null,"severity":null,"medications":[],"history":[],"allergies":[],"gist":"one English sentence of what the patient said","uncertain":false}. severity is Mild, Moderate, Severe or null. urgent is true for chest pain, breathing difficulty, fainting, heavy bleeding, stroke signs. Set uncertain true if the meaning is unclear. Earlier patient statements: ';

function resolveKey(rawKey) {
  const key = String(rawKey || "").trim();
  if (!key || key.startsWith("your_") || key === "placeholder") return "";
  return key;
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let body = "";
    let size = 0;
    let aborted = false;
    req.on("data", (chunk) => {
      if (aborted) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        aborted = true;
        resolve({ __tooLarge: true });
        return;
      }
      body += chunk;
    });
    req.on("end", () => {
      if (aborted) return;
      try {
        resolve(JSON.parse(body || "{}"));
      } catch (_err) {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

async function callAnthropic({ apiKey, model, system, user }) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 600,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!response.ok) {
    throw new Error(`Anthropic API HTTP ${response.status}`);
  }
  const data = await response.json();
  return (data.content || []).map((c) => c.text || "").join("");
}

function createAppServer(options = {}) {
  const apiKey = resolveKey(options.apiKey ?? process.env.ANTHROPIC_API_KEY);
  const model = options.model || process.env.LLM_MODEL || "claude-sonnet-4-20250514";
  const dataDir = options.dataDir || process.env.DATA_DIR || path.join(__dirname, "data");
  const dataFile = path.join(dataDir, "intakes.json");

  let db = [];
  try {
    const parsed = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    if (Array.isArray(parsed)) db = parsed;
  } catch (_err) {
    db = [];
  }

  function saveDb() {
    try {
      fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(dataFile, JSON.stringify(db, null, 2));
    } catch (_err) {
      // Non-fatal if filesystem is read-only; in-memory store continues working.
    }
  }

  function sendJson(res, payload, statusCode = 200) {
    res.writeHead(statusCode, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    });
    res.end(JSON.stringify(payload));
  }

  const server = http.createServer(async (req, res) => {
    const urlPath = (req.url || "/").split("?")[0];

    if (urlPath === "/api/status" && req.method === "GET") {
      return sendJson(res, {
        ok: true,
        aiEnabled: Boolean(apiKey),
        mode: apiKey ? "ai" : "demo",
        intakeCount: db.length,
      });
    }

    if (urlPath === "/api/intakes" && req.method === "GET") {
      return sendJson(res, db);
    }

    if (urlPath === "/api/sync" && req.method === "POST") {
      const payload = await readJsonBody(req);
      if (payload.__tooLarge) return sendJson(res, { error: "payload_too_large" }, 413);
      if (Array.isArray(payload.records)) {
        for (const rec of payload.records) {
          if (!rec || rec.id == null) continue;
          const idx = db.findIndex((item) => item.id === rec.id);
          if (idx < 0) db.unshift(rec);
          else db[idx] = rec;
        }
      }
      if (Array.isArray(payload.deleted) && payload.deleted.length) {
        const deletedSet = new Set(payload.deleted);
        db = db.filter((item) => !deletedSet.has(item.id));
      }
      db.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
      saveDb();
      return sendJson(res, db);
    }

    if (urlPath === "/api/extract" && req.method === "POST") {
      if (!apiKey) return sendJson(res, { mode: "demo", reason: "key_not_set" });
      const payload = await readJsonBody(req);
      if (payload.__tooLarge) return sendJson(res, { error: "payload_too_large" }, 413);
      try {
        const context = Array.isArray(payload.context) ? payload.context.slice(-4) : [];
        const text = String(payload.text || "").slice(0, 1500);
        const raw = await callAnthropic({
          apiKey,
          model,
          system: EXTRACT_SYSTEM_PROMPT + JSON.stringify(context),
          user: text,
        });
        const match = raw.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("No JSON object in AI response");
        return sendJson(res, { mode: "ai", ...JSON.parse(match[0]) });
      } catch (_err) {
        return sendJson(res, { mode: "demo", error: "ai_failed" });
      }
    }

    if (urlPath === "/api/translate" && req.method === "POST") {
      if (!apiKey) return sendJson(res, { text: "", reason: "key_not_set" });
      const payload = await readJsonBody(req);
      if (payload.__tooLarge) return sendJson(res, { error: "payload_too_large" }, 413);
      const langNames = { hi: "Hindi", kn: "Kannada", en: "English" };
      const targetLang = langNames[payload.lang] || "English";
      try {
        const translated = await callAnthropic({
          apiKey,
          model,
          system: `Translate the doctor's instruction into simple ${targetLang}. Do not add, remove or change any medical content. Output only the translation.`,
          user: String(payload.text || "").slice(0, 500),
        });
        return sendJson(res, { text: translated.trim() });
      } catch (_err) {
        return sendJson(res, { text: "", error: "ai_failed" });
      }
    }

    const staticPath = urlPath === "/" ? "/index.html" : urlPath;
    if (!STATIC.has(staticPath)) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      return res.end("Not found");
    }

    const filePath = path.join(__dirname, staticPath);
    res.writeHead(200, {
      "content-type": MIME[path.extname(staticPath)],
      "x-content-type-options": "nosniff",
    });
    fs.createReadStream(filePath).pipe(res);
  });

  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || "0.0.0.0";
  const server = createAppServer();
  const modeLabel = resolveKey(process.env.ANTHROPIC_API_KEY)
    ? "AI extraction enabled"
    : "demo mode (AI key not set)";

  server.listen(port, host, () => {
    console.log(`SwasthyaVoice listening on http://${host}:${port} (${modeLabel})`);
  });

  const shutdown = () => server.close(() => process.exit(0));
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = { createAppServer, resolveKey };
