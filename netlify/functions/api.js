// Netlify serverless adapter for SwasthyaVoice.
// Works with zero environment variables (demo mode + browser localStorage).
// Optionally set ANTHROPIC_API_KEY in Netlify Site Settings -> Environment variables.

const EXTRACT_SYSTEM_PROMPT =
  'You are a medical intake assistant for patients in India who may speak Hindi, Kannada, English or a mix. ONLY extract and translate what the patient said. NEVER diagnose, suggest causes, medicines or treatment. Return ONLY JSON: {"symptoms":[{"name":"English name","urgent":false}],"duration":null,"severity":null,"medications":[],"history":[],"allergies":[],"gist":"one English sentence of what the patient said","uncertain":false}. severity is Mild, Moderate, Severe or null. urgent is true for chest pain, breathing difficulty, fainting, heavy bleeding, stroke signs. Set uncertain true if the meaning is unclear. Earlier patient statements: ';

function resolveKey(rawKey) {
  const key = String(rawKey || "").trim();
  if (!key || key.startsWith("your_") || key === "placeholder") return "";
  return key;
}

function json(statusCode, payload) {
  return {
    statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
    body: JSON.stringify(payload),
  };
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
  if (!response.ok) throw new Error(`Anthropic HTTP ${response.status}`);
  const data = await response.json();
  return (data.content || []).map((c) => c.text || "").join("");
}

exports.handler = async (event) => {
  const apiKey = resolveKey(process.env.ANTHROPIC_API_KEY);
  const model = process.env.LLM_MODEL || "claude-sonnet-4-20250514";
  const rawPath = event.path || "";
  const route = rawPath.replace(/^\/(\.netlify\/functions\/api|api)/, "") || "/";

  let body = {};
  if (event.body) {
    try {
      body = JSON.parse(event.body);
    } catch (_err) {
      body = {};
    }
  }

  if (route === "/status" && event.httpMethod === "GET") {
    return json(200, {
      ok: true,
      aiEnabled: Boolean(apiKey),
      mode: apiKey ? "ai" : "demo",
      storage: "browser",
    });
  }

  if (route === "/extract" && event.httpMethod === "POST") {
    if (!apiKey) return json(200, { mode: "demo", reason: "key_not_set" });
    try {
      const context = Array.isArray(body.context) ? body.context.slice(-4) : [];
      const text = String(body.text || "").slice(0, 1500);
      const raw = await callAnthropic({
        apiKey,
        model,
        system: EXTRACT_SYSTEM_PROMPT + JSON.stringify(context),
        user: text,
      });
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("No JSON in AI response");
      return json(200, { mode: "ai", ...JSON.parse(match[0]) });
    } catch (_err) {
      return json(200, { mode: "demo", error: "ai_failed" });
    }
  }

  if (route === "/translate" && event.httpMethod === "POST") {
    if (!apiKey) return json(200, { text: "", reason: "key_not_set" });
    const langNames = { hi: "Hindi", kn: "Kannada", en: "English" };
    const targetLang = langNames[body.lang] || "English";
    try {
      const translated = await callAnthropic({
        apiKey,
        model,
        system: `Translate the doctor's instruction into simple ${targetLang}. Do not add, remove or change any medical content. Output only the translation.`,
        user: String(body.text || "").slice(0, 500),
      });
      return json(200, { text: translated.trim() });
    } catch (_err) {
      return json(200, { text: "", error: "ai_failed" });
    }
  }

  return json(404, { error: "not_found" });
};
