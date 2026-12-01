// Netlify serverless API for SwasthyaVoice (v2 function syntax).
// AI calls go through Netlify AI Gateway, which injects Anthropic credentials at runtime.
// If AI is unavailable, the app falls back to demo mode (rule-based logic + browser localStorage).
import Anthropic from "@anthropic-ai/sdk";

const EXTRACT_SYSTEM_PROMPT =
  'You are a medical intake assistant for patients in India who may speak Hindi, Kannada, English or a mix. ONLY extract and translate what the patient said. NEVER diagnose, suggest causes, medicines or treatment. Return ONLY JSON: {"symptoms":[{"name":"English name","urgent":false}],"duration":null,"severity":null,"medications":[],"history":[],"allergies":[],"gist":"one English sentence of what the patient said","uncertain":false}. severity is Mild, Moderate, Severe or null. urgent is true for chest pain, breathing difficulty, fainting, heavy bleeding, stroke signs. Set uncertain true if the meaning is unclear. Earlier patient statements: ';

const MODEL = process.env.LLM_MODEL || "claude-sonnet-5-5";

let anthropic;
function getClient() {
  if (!anthropic) anthropic = new Anthropic();
  return anthropic;
}

function aiAvailable() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function json(status, payload) {
  return Response.json(payload, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

async function callAnthropic({ system, user }) {
  const message = await getClient().messages.create({
    model: MODEL,
    max_tokens: 600,
    system,
    messages: [{ role: "user", content: user }],
  });
  return (message.content || []).map((c) => (c.type === "text" ? c.text : "")).join("");
}

export default async (req) => {
  const { pathname } = new URL(req.url);
  const route = pathname.replace(/^\/(\.netlify\/functions\/api|api)/, "") || "/";
  const method = req.method;

  let body = {};
  if (method === "POST") {
    try {
      body = await req.json();
    } catch (_err) {
      body = {};
    }
  }

  if (route === "/status" && method === "GET") {
    const enabled = aiAvailable();
    return json(200, {
      ok: true,
      aiEnabled: enabled,
      mode: enabled ? "ai" : "demo",
      model: enabled ? MODEL : "",
      storage: "browser",
    });
  }

  if (route === "/extract" && method === "POST") {
    try {
      const context = Array.isArray(body.context) ? body.context.slice(-4) : [];
      const text = String(body.text || "").slice(0, 1500);
      const raw = await callAnthropic({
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

  if (route === "/translate" && method === "POST") {
    const langNames = { hi: "Hindi", kn: "Kannada", en: "English" };
    const targetLang = langNames[body.lang] || "English";
    try {
      const translated = await callAnthropic({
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

export const config = {
  path: "/api/*",
};
