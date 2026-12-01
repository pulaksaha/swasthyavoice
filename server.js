// SwasthyaVoice server: static files + shared intake storage + multi-provider AI extraction + runtime API key config.
// Starts and works with NO .env file or secret keys: /api/extract returns { mode: "demo" }
// and the frontend uses its built-in multilingual rule-based extraction.
const http = require("http");
const https = require("https");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};
const STATIC = new Set(["/index.html", "/styles.css", "/languages.js", "/app.js", "/advanced.js"]);
const MAX_BODY_BYTES = 1024 * 1024;

const DEFAULT_MODELS = {
  anthropic: "claude-sonnet-4-20250514",
  openai: "gpt-4o-mini",
  gemini: "gemini-2.5-flash",
};

const EXTRACT_SYSTEM_PROMPT = `You are a clinical intake assistant for patients speaking ANY language or code-mixed speech (e.g., Hindi, Kannada, Tamil, Telugu, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Urdu, Hinglish, Kanglish, Tanglish, English, Spanish, Arabic, etc.).
STRICT SAFETY RULES:
- ONLY extract, organize, and translate what the patient explicitly reported.
- NEVER diagnose, suggest causes, recommend medicines, or give medical advice.
- Set urgent=true and add to redFlags for chest pain/pressure, breathing difficulty, fainting/unconsciousness, heavy bleeding, severe allergic reaction, suicidal distress, or stroke signs (facial droop, arm weakness, slurred speech).

Return ONLY valid JSON with this exact schema:
{
  "detectedLang": "ISO 639-1 code (e.g. hi, kn, ta, te, ml, bn, mr, gu, pa, ur, en, es, ar)",
  "detectedLangName": "English name of the language (e.g. Tamil, Hinglish, Hindi)",
  "symptoms": [{"name": "Standard English clinical symptom", "urgent": false, "location": null}],
  "duration": "normalized duration string like '2 days' or null",
  "severity": "Mild" | "Moderate" | "Severe" | null,
  "onset": "sudden" | "gradual" | null,
  "medications": [],
  "history": [],
  "allergies": [],
  "redFlags": [],
  "gist": "One clear English sentence summarizing what the patient said",
  "followUpQuestion": "If duration, severity, or key context is still missing (and not urgent), write a short polite follow-up question in the patient's detected language; otherwise null",
  "uncertain": false
}
Earlier patient statements: `;

function resolveKey(rawKey) {
  const key = String(rawKey || "").trim();
  if (
    !key ||
    key.startsWith("your_") ||
    key === "placeholder" ||
    key.startsWith("replace_with")
  ) {
    return "";
  }
  return key;
}

function maskKey(key) {
  const k = resolveKey(key);
  if (!k) return "";
  if (k.length <= 8) return "••••";
  return `${k.slice(0, 4)}••••${k.slice(-4)}`;
}

function normalizeProvider(p) {
  const v = String(p || "").trim().toLowerCase();
  if (v === "openai" || v === "gpt" || v === "openai-compatible") return "openai";
  if (v === "gemini" || v === "google") return "gemini";
  return "anthropic";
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

async function callAnthropic({ apiKey, model, system, user, maxTokens = 700 }) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: model || DEFAULT_MODELS.anthropic,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Anthropic API HTTP ${response.status}: ${errText.slice(0, 160)}`);
  }
  const data = await response.json();
  return (data.content || []).map((c) => c.text || "").join("");
}

async function callOpenAI({ apiKey, model, baseUrl, system, user, maxTokens = 700 }) {
  const base = String(baseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || DEFAULT_MODELS.openai,
      max_tokens: maxTokens,
      temperature: 0.1,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`OpenAI API HTTP ${response.status}: ${errText.slice(0, 160)}`);
  }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

async function callGemini({ apiKey, model, system, user, maxTokens = 700 }) {
  const m = encodeURIComponent(model || DEFAULT_MODELS.gemini);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { maxOutputTokens: maxTokens, temperature: 0.1 },
    }),
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 160)}`);
  }
  const data = await response.json();
  return (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
}

async function callLLM({ provider, apiKey, model, baseUrl, system, user, maxTokens = 700 }) {
  const p = normalizeProvider(provider);
  if (p === "openai") return callOpenAI({ apiKey, model, baseUrl, system, user, maxTokens });
  if (p === "gemini") return callGemini({ apiKey, model, system, user, maxTokens });
  return callAnthropic({ apiKey, model, system, user, maxTokens });
}

function detectInitialEnvConfig(options = {}) {
  if (options.apiKey !== undefined) {
    const k = resolveKey(options.apiKey);
    const p = normalizeProvider(options.provider || "anthropic");
    return {
      provider: p,
      apiKey: k,
      model: options.model || DEFAULT_MODELS[p],
      baseUrl: options.baseUrl || "",
      keySource: k ? "env" : "none",
    };
  }
  const envAnthropic = resolveKey(process.env.ANTHROPIC_API_KEY);
  const envOpenAI = resolveKey(process.env.OPENAI_API_KEY);
  const envGemini = resolveKey(process.env.GEMINI_API_KEY);
  const requestedProvider = process.env.AI_PROVIDER ? normalizeProvider(process.env.AI_PROVIDER) : null;

  let provider = requestedProvider || (envAnthropic ? "anthropic" : envOpenAI ? "openai" : envGemini ? "gemini" : "anthropic");
  let apiKey =
    provider === "openai"
      ? envOpenAI
      : provider === "gemini"
        ? envGemini
        : envAnthropic;

  return {
    provider,
    apiKey,
    model: options.model || process.env.LLM_MODEL || DEFAULT_MODELS[provider],
    baseUrl: options.baseUrl || process.env.AI_BASE_URL || "",
    keySource: apiKey ? "env" : "none",
  };
}

function createAppServer(options = {}) {
  const dataDir = options.dataDir || process.env.DATA_DIR || path.join(__dirname, "data");
  const dataFile = path.join(dataDir, "intakes.json");
  const configFile = path.join(dataDir, "config.json");

  let runtimeConfig = detectInitialEnvConfig(options);

  // Load persisted runtime config from disk unless options explicitly provided an apiKey (e.g., tests)
  if (options.apiKey === undefined) {
    try {
      const savedCfg = JSON.parse(fs.readFileSync(configFile, "utf8"));
      if (savedCfg && resolveKey(savedCfg.apiKey)) {
        const p = normalizeProvider(savedCfg.provider);
        runtimeConfig = {
          provider: p,
          apiKey: resolveKey(savedCfg.apiKey),
          model: savedCfg.model || DEFAULT_MODELS[p],
          baseUrl: savedCfg.baseUrl || "",
          keySource: "saved",
        };
      }
    } catch (_err) {
      // No saved config yet.
    }
  }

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

  function saveConfigToDisk(cfg) {
    try {
      fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(configFile, JSON.stringify(cfg, null, 2), { mode: 0o600 });
    } catch (_err) {
      // Non-fatal if filesystem is read-only.
    }
  }

  function removeConfigFromDisk() {
    try {
      if (fs.existsSync(configFile)) fs.unlinkSync(configFile);
    } catch (_err) {}
  }

  function resolveEffectiveAI(req) {
    const headerKey = resolveKey(req.headers["x-ai-key"]);
    if (headerKey) {
      const p = normalizeProvider(req.headers["x-ai-provider"] || runtimeConfig.provider);
      return {
        provider: p,
        apiKey: headerKey,
        model: String(req.headers["x-ai-model"] || "").trim() || DEFAULT_MODELS[p],
        baseUrl: String(req.headers["x-ai-base-url"] || "").trim(),
        keySource: "byok",
      };
    }
    return runtimeConfig;
  }

  function sendJson(res, payload, statusCode = 200) {
    res.writeHead(statusCode, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    });
    res.end(JSON.stringify(payload));
  }

  let activeHttpsPort = options.httpsPort ? Number(options.httpsPort) : null;

  const requestHandler = async (req, res) => {
    const urlPath = (req.url || "/").split("?")[0];

    if (urlPath === "/api/status" && req.method === "GET") {
      const aiEnabled = Boolean(runtimeConfig.apiKey);
      return sendJson(res, {
        ok: true,
        aiEnabled,
        mode: aiEnabled ? "ai" : "demo",
        provider: runtimeConfig.provider,
        model: runtimeConfig.model,
        baseUrl: runtimeConfig.baseUrl || "",
        keySource: runtimeConfig.keySource,
        maskedKey: maskKey(runtimeConfig.apiKey),
        intakeCount: db.length,
        httpsPort: activeHttpsPort,
      });
    }

    if (urlPath === "/api/config" && req.method === "POST") {
      const payload = await readJsonBody(req);
      if (payload.__tooLarge) return sendJson(res, { error: "payload_too_large" }, 413);
      if (payload.clear) {
        removeConfigFromDisk();
        runtimeConfig = detectInitialEnvConfig(options.apiKey !== undefined ? { apiKey: "" } : {});
        return sendJson(res, {
          ok: true,
          aiEnabled: Boolean(runtimeConfig.apiKey),
          provider: runtimeConfig.provider,
          model: runtimeConfig.model,
          keySource: runtimeConfig.keySource,
          maskedKey: maskKey(runtimeConfig.apiKey),
        });
      }
      const p = normalizeProvider(payload.provider || runtimeConfig.provider);
      const nextKey = resolveKey(payload.apiKey);
      if (!nextKey) {
        return sendJson(res, { ok: false, error: "invalid_or_empty_key" }, 400);
      }
      const nextModel = String(payload.model || "").trim() || DEFAULT_MODELS[p];
      const nextBaseUrl = String(payload.baseUrl || "").trim();
      runtimeConfig = {
        provider: p,
        apiKey: nextKey,
        model: nextModel,
        baseUrl: nextBaseUrl,
        keySource: payload.persist ? "saved" : "runtime",
      };
      if (payload.persist) {
        saveConfigToDisk({
          provider: p,
          apiKey: nextKey,
          model: nextModel,
          baseUrl: nextBaseUrl,
        });
      }
      return sendJson(res, {
        ok: true,
        aiEnabled: true,
        provider: runtimeConfig.provider,
        model: runtimeConfig.model,
        baseUrl: runtimeConfig.baseUrl,
        keySource: runtimeConfig.keySource,
        maskedKey: maskKey(runtimeConfig.apiKey),
      });
    }

    if (urlPath === "/api/test-key" && req.method === "POST") {
      const payload = await readJsonBody(req);
      if (payload.__tooLarge) return sendJson(res, { error: "payload_too_large" }, 413);
      const p = normalizeProvider(payload.provider || runtimeConfig.provider);
      const key = resolveKey(payload.apiKey) || runtimeConfig.apiKey;
      const model = String(payload.model || "").trim() || DEFAULT_MODELS[p];
      const baseUrl = String(payload.baseUrl || "").trim() || runtimeConfig.baseUrl;
      if (!key) {
        return sendJson(res, { ok: false, error: "API key is required" }, 400);
      }
      const start = Date.now();
      try {
        await callLLM({
          provider: p,
          apiKey: key,
          model,
          baseUrl,
          system: "Reply with exactly: OK",
          user: "Ping",
          maxTokens: 16,
        });
        return sendJson(res, { ok: true, provider: p, model, latencyMs: Date.now() - start });
      } catch (err) {
        return sendJson(res, { ok: false, error: err.message || "Connection failed" }, 400);
      }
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
      const ai = resolveEffectiveAI(req);
      if (!ai.apiKey) return sendJson(res, { mode: "demo", reason: "key_not_set" });
      const payload = await readJsonBody(req);
      if (payload.__tooLarge) return sendJson(res, { error: "payload_too_large" }, 413);
      try {
        const context = Array.isArray(payload.context) ? payload.context.slice(-6) : [];
        const text = String(payload.text || "").slice(0, 2000);
        const langHint = payload.langName ? ` (Selected UI language hint: ${payload.langName})` : "";
        const raw = await callLLM({
          provider: ai.provider,
          apiKey: ai.apiKey,
          model: ai.model,
          baseUrl: ai.baseUrl,
          system: EXTRACT_SYSTEM_PROMPT + JSON.stringify(context) + langHint,
          user: text,
          maxTokens: 700,
        });
        const match = raw.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("No JSON object in AI response");
        return sendJson(res, { mode: "ai", provider: ai.provider, ...JSON.parse(match[0]) });
      } catch (_err) {
        return sendJson(res, { mode: "demo", error: "ai_failed" });
      }
    }

    if (urlPath === "/api/translate" && req.method === "POST") {
      const ai = resolveEffectiveAI(req);
      if (!ai.apiKey) return sendJson(res, { text: "", reason: "key_not_set" });
      const payload = await readJsonBody(req);
      if (payload.__tooLarge) return sendJson(res, { error: "payload_too_large" }, 413);
      const fallbackNames = {
        hi: "Hindi",
        kn: "Kannada",
        ta: "Tamil",
        te: "Telugu",
        ml: "Malayalam",
        bn: "Bengali",
        mr: "Marathi",
        gu: "Gujarati",
        pa: "Punjabi",
        or: "Odia",
        ur: "Urdu",
        en: "English",
        es: "Spanish",
        fr: "French",
        de: "German",
        ar: "Arabic",
        zh: "Chinese",
        ja: "Japanese",
        ko: "Korean",
        ru: "Russian",
      };
      const targetLang = String(payload.langName || "").trim() || fallbackNames[payload.lang] || payload.lang || "English";
      try {
        const translated = await callLLM({
          provider: ai.provider,
          apiKey: ai.apiKey,
          model: ai.model,
          baseUrl: ai.baseUrl,
          system: `Translate the doctor's instruction into simple, clear, patient-friendly ${targetLang}. Do not add, remove, or change any medical content. Output ONLY the translation.`,
          user: String(payload.text || "").slice(0, 800),
          maxTokens: 400,
        });
        return sendJson(res, { text: translated.trim(), lang: payload.lang, langName: targetLang });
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
  };

  const server = options.https
    ? https.createServer(options.https, requestHandler)
    : http.createServer(requestHandler);
  server.requestHandler = requestHandler;
  server.setHttpsPort = (port) => {
    activeHttpsPort = port ? Number(port) : null;
  };
  return server;
}

/** Collect non-internal IPv4 addresses for LAN access and certificate SANs. */
function getLanAddresses() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const entries of Object.values(nets)) {
    for (const net of entries || []) {
      if (net.family === "IPv4" && !net.internal && net.address) {
        ips.push(net.address);
      }
    }
  }
  return [...new Set(ips)];
}

/** Load or generate a local self-signed TLS certificate for HTTPS/LAN microphone access. */
function ensureHttpsCredentials({ dataDir, keyPath, certPath } = {}) {
  const explicitKey = keyPath || process.env.SSL_KEY;
  const explicitCert = certPath || process.env.SSL_CERT;
  if (explicitKey && explicitCert) {
    return {
      key: fs.readFileSync(explicitKey),
      cert: fs.readFileSync(explicitCert),
      source: "custom",
    };
  }

  const dir = dataDir || process.env.DATA_DIR || path.join(__dirname, "data");
  const defaultKey = path.join(dir, "ssl-key.pem");
  const defaultCert = path.join(dir, "ssl-cert.pem");

  if (fs.existsSync(defaultKey) && fs.existsSync(defaultCert)) {
    return {
      key: fs.readFileSync(defaultKey),
      cert: fs.readFileSync(defaultCert),
      source: "cached",
    };
  }

  fs.mkdirSync(dir, { recursive: true });
  const sanEntries = ["DNS:localhost", "IP:127.0.0.1", "IP:::1", ...getLanAddresses().map((ip) => `IP:${ip}`)];
  const baseArgs = [
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-nodes",
    "-sha256",
    "-days",
    "365",
    "-subj",
    "/CN=localhost/O=SwasthyaVoice Local",
    "-keyout",
    defaultKey,
    "-out",
    defaultCert,
  ];
  try {
    execFileSync("openssl", [...baseArgs, "-addext", `subjectAltName=${sanEntries.join(",")}`], {
      stdio: "ignore",
    });
  } catch (_err) {
    execFileSync("openssl", baseArgs, { stdio: "ignore" });
  }
  try {
    fs.chmodSync(defaultKey, 0o600);
  } catch (_err) {}
  return {
    key: fs.readFileSync(defaultKey),
    cert: fs.readFileSync(defaultCert),
    source: "generated",
  };
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || "0.0.0.0";
  const httpsOnly = process.env.HTTPS_ONLY === "true" || process.argv.includes("--https-only");
  const httpsDisabled = process.env.HTTPS === "false" || process.argv.includes("--no-https");
  const httpsPort = Number(process.env.HTTPS_PORT) || (httpsOnly ? port : 3443);
  const displayHost = host === "0.0.0.0" || host === "::" ? "localhost" : host;
  const dataDir = process.env.DATA_DIR || path.join(__dirname, "data");

  const server = createAppServer({ dataDir });
  const initial = detectInitialEnvConfig();
  const modeLabel = initial.apiKey
    ? `AI extraction enabled (${initial.provider})`
    : "demo mode (AI key not set — add via .env or UI Settings)";

  const runningServers = [];

  if (!httpsOnly) {
    server.listen(port, host, () => {
      console.log(`SwasthyaVoice listening on http://${displayHost}:${port} (${modeLabel})`);
    });
    runningServers.push(server);
  }

  if (!httpsDisabled) {
    try {
      const creds = ensureHttpsCredentials({ dataDir });
      const httpsServer = https.createServer(creds, server.requestHandler);
      httpsServer.on("error", (err) => {
        server.setHttpsPort(null);
        console.warn(`HTTPS listener skipped on port ${httpsPort}: ${err.message}`);
      });
      httpsServer.listen(httpsPort, host, () => {
        server.setHttpsPort(httpsPort);
        const lanUrls = getLanAddresses().map((ip) => `https://${ip}:${httpsPort}`);
        const extra = lanUrls.length ? ` | LAN: ${lanUrls.join(", ")}` : "";
        console.log(`SwasthyaVoice HTTPS listening on https://${displayHost}:${httpsPort}${extra}`);
      });
      runningServers.push(httpsServer);
    } catch (err) {
      if (httpsOnly) {
        console.error(`Failed to start HTTPS server: ${err.message}`);
        process.exit(1);
      }
      console.warn(`HTTPS listener unavailable (${err.message}); use http://${displayHost}:${port} for microphone access.`);
    }
  }

  const shutdown = () => {
    let remaining = runningServers.length;
    if (!remaining) return process.exit(0);
    for (const s of runningServers) {
      s.close(() => {
        remaining -= 1;
        if (remaining <= 0) process.exit(0);
      });
    }
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = {
  createAppServer,
  ensureHttpsCredentials,
  getLanAddresses,
  resolveKey,
  maskKey,
  normalizeProvider,
  DEFAULT_MODELS,
};
