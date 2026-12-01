// Advanced layer: shared server storage across devices, optional AI extraction, doctor-to-patient instructions.
// Loaded after app.js; wraps its functions. Works with zero keys by degrading cleanly to rule-based demo mode.
let AI = false;
const PB = [
  { en: "Take your medicine after food.", hi: "दवा खाने के बाद लें।", kn: "ಊಟದ ನಂತರ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಿ." },
  { en: "Drink plenty of water.", hi: "खूब पानी पिएँ।", kn: "ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ." },
  { en: "Take rest.", hi: "आराम करें।", kn: "ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ." },
  { en: "Please get the blood test done.", hi: "कृपया खून की जाँच करवाइए।", kn: "ದಯವಿಟ್ಟು ರಕ್ತ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ." },
  { en: "Come for a check-up after 3 days.", hi: "3 दिन बाद दिखाने आइए।", kn: "3 ದಿನಗಳ ನಂತರ ಪರೀಕ್ಷೆಗೆ ಬನ್ನಿ." },
  { en: "Come back if the problem gets worse.", hi: "तकलीफ़ बढ़े तो वापस आइए।", kn: "ತೊಂದರೆ ಹೆಚ್ಚಾದರೆ ಮತ್ತೆ ಬನ್ನಿ." },
];

const $a = (id) => document.getElementById(id);
const badgeEl = $a("ai-badge");
const bannerEl = $a("mode-banner");

fetch("/api/status")
  .then((r) => r.json())
  .then((s) => {
    AI = !!s.aiEnabled;
    if (badgeEl) {
      badgeEl.textContent = AI ? "🤖 AI extraction ON" : "AI key not set · demo mode (rule-based)";
      badgeEl.className = "badge" + (AI ? " ok" : "");
    }
    if (bannerEl) {
      bannerEl.innerHTML = AI
        ? "<b>AI mode active.</b> Speech uses your browser’s Web Speech API (Chrome/Edge recommended) or text input below. Symptom extraction and custom doctor translation use the server-side AI model. Not a diagnostic tool."
        : "<b>Demo mode (AI key not set).</b> Speech uses your browser’s Web Speech API (Chrome/Edge recommended) or text input below. Symptom extraction and summaries use built-in multilingual rule-based logic with no external API keys required. Not a diagnostic tool.";
    }
  })
  .catch(() => {
    if (badgeEl) badgeEl.textContent = "Offline mode (browser storage only)";
  });

// ---- shared storage + live dashboard
let known = new Set(saved.map((r) => r.id));
let lastPoll = "";

window.persist = function () {
  try {
    localStorage.setItem("sv_intakes", JSON.stringify(saved));
  } catch (e) {}
  const ids = new Set(saved.map((r) => r.id));
  const deleted = [...known].filter((i) => !ids.has(i));
  known = ids;
  fetch("/api/sync", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ records: saved, deleted }),
  }).catch(() => {});
};

async function pollServer() {
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA/.test(a.tagName) && !$a("dv").classList.contains("hide")) return;
  try {
    const d = await (await fetch("/api/intakes")).json();
    const k = JSON.stringify(d);
    if (k === lastPoll) return;
    lastPoll = k;
    saved = d;
    known = new Set(d.map((r) => r.id));
    try {
      localStorage.setItem("sv_intakes", JSON.stringify(saved));
    } catch (e) {}
    window.renderList();
    if (!$a("dv").classList.contains("hide") && selId) window.renderDetail();
  } catch (e) {}
}

pollServer();
setInterval(pollServer, 4000);

// ---- optional AI extraction merged with rule-based extraction
const _ex = window.extract,
  _h = window.handle,
  _f = window.finish,
  _rd = window.renderDetail;
let aiRes = null;

window.extract = function (t) {
  const r = _ex(t);
  if (aiRes && aiRes.text === t) {
    const a = aiRes.d;
    (a.symptoms || []).forEach((s) => {
      let i = SYM.findIndex((x) => x.en.toLowerCase() === String(s.name).toLowerCase());
      if (i < 0) {
        SYM.push({ en: s.name, hi: s.name, kn: s.name, k: [], u: s.urgent ? 1 : 0 });
        i = SYM.length - 1;
      }
      if (s.urgent) SYM[i].u = 1;
      if (!r.syms.includes(i)) r.syms.push(i);
    });
    if (a.duration && !r.dur) r.dur = a.duration;
    if (a.severity && !r.sev) r.sev = a.severity;
  }
  return r;
};

window.handle = async function (text) {
  text = text.trim();
  if (!text) return;
  aiRes = null;
  if (AI) {
    window.setStatus("Understanding…");
    try {
      const d = await (
        await fetch("/api/extract", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text, context: S.turns.map((t) => t.text).slice(-4) }),
        })
      ).json();
      if (d.mode === "ai") aiRes = { text, d };
    } catch (e) {}
    window.setStatus("");
  }
  if (aiRes) {
    const a = aiRes.d;
    S.extra = S.extra || { medications: [], history: [], allergies: [] };
    ["medications", "history", "allergies"].forEach((k) =>
      (a[k] || []).forEach((v) => {
        if (!S.extra[k].includes(v)) S.extra[k].push(v);
      }),
    );
  }
  _h(text);
  if (aiRes) {
    const t = S.turns[S.turns.length - 1];
    if (t && aiRes.d.gist) {
      t.gist = aiRes.d.gist + (aiRes.d.uncertain ? " ⚠ AI unsure, please confirm" : "");
    }
    if (aiRes.d.uncertain) {
      const Ln = lang === "auto" && S.det ? S.det : lang === "auto" ? "en" : lang;
      window.add("b", T[Ln].conf, false);
    }
  }
};

window.finish = function (l, u) {
  _f(l, u);
  const r = saved[0];
  if (r && S.extra) {
    r.extra = S.extra;
    r.ai = true;
    window.persist();
  }
};

// ---- doctor: instructions translated into the patient's language and read aloud
window.renderDetail = function () {
  _rd();
  const p = saved.find((x) => x.id === selId);
  if (!p) return;
  let h = "";
  if (p.extra) {
    h +=
      "<h4>Also mentioned (AI-extracted)</h4>" +
      ["medications", "history", "allergies"]
        .map(
          (k) =>
            "<div><small>" +
            k +
            ":</small> " +
            ((p.extra[k] || []).map((v) => "<span class='tag'>" + esc(v) + "</span>").join("") ||
              "—") +
            "</div>",
        )
        .join("");
  }
  h +=
    "<h4>Instructions for the patient (their language)</h4>" +
    PB.map(
      (x, i) =>
        "<label style='display:flex;gap:8px;align-items:center;font-size:16px;color:var(--tx)'><input type='checkbox' style='width:auto' class='ins' value='" +
        i +
        "'>" +
        esc(x.en) +
        "</label>",
    ).join("") +
    "<label for='ci'>Custom instruction " +
    (AI ? "(AI-translated, please verify)" : "(AI key not set — use standard phrases above)") +
    "</label><input id='ci' " +
    (AI ? "" : "disabled placeholder='Set ANTHROPIC_API_KEY in .env to enable custom AI translation'") +
    ">" +
    "<div style='margin-top:8px;display:flex;gap:8px;flex-wrap:wrap'><button type='button' class='btn g' id='pv2'>Preview</button><button type='button' class='btn p g' id='pl'>🔊 Read aloud to patient</button></div><div id='out' class='card' style='margin-top:8px'></div>";
  $a("detail").insertAdjacentHTML("beforeend", h);
  const build = async () => {
    const l = p.lang === "auto" ? "en" : p.lang;
    const parts = [...document.querySelectorAll(".ins:checked")].map((c) => PB[c.value][l]);
    const c = $a("ci").value.trim();
    if (c && AI) {
      try {
        const r = await (
          await fetch("/api/translate", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ text: c, lang: l }),
          })
        ).json();
        if (r.text) parts.push(r.text);
      } catch (e) {}
    }
    return { l, t: parts.join(" ") };
  };
  $a("pv2").onclick = async () => {
    $a("out").textContent = (await build()).t || "Select at least one instruction above.";
  };
  $a("pl").onclick = async () => {
    const b = await build();
    $a("out").textContent = b.t || "Select at least one instruction above.";
    if (!b.t) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(b.t);
      u.lang = CODE[b.l];
      u.rate = 0.85;
      speechSynthesis.speak(u);
    } catch (e) {}
  };
};
