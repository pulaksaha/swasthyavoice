// Advanced layer: shared server storage, multi-provider AI extraction, runtime API key settings, all-language translation.
// Loaded after languages.js and app.js; wraps its functions. Works with zero keys by degrading cleanly to rule-based demo mode.
let AI = false;
let AI_META = { provider: "anthropic", model: "", keySource: "none", maskedKey: "" };

const PB = [
  { en: "Take your medicine after food.", hi: "दवा खाने के बाद लें।", kn: "ಊಟದ ನಂತರ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಿ." },
  { en: "Drink plenty of water.", hi: "खूब पानी पिएँ।", kn: "ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ." },
  { en: "Take rest.", hi: "आराम करें।", kn: "ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ." },
  { en: "Please get the blood test done.", hi: "कृपया खून की जाँच करवाइए।", kn: "ದಯವಿಟ್ಟು ರಕ್ತ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ." },
  { en: "Come for a check-up after 3 days.", hi: "3 दिन बाद दिखाने आइए।", kn: "3 ದಿನಗಳ ನಂತರ ಪರೀಕ್ಷೆಗೆ ಬನ್ನಿ." },
  { en: "Come back if the problem gets worse.", hi: "तकलीफ़ बढ़े तो वापस आइए।", kn: "ತೊಂದರೆ ಹೆಚ್ಚಾದರೆ ಮತ್ತೆ ಬನ್ನಿ." },
];

const PROVIDER_DEFAULTS = {
  anthropic: "claude-sonnet-4-20250514",
  openai: "gpt-4o-mini",
  gemini: "gemini-2.5-flash",
};

const $a = (id) => document.getElementById(id);
const badgeEl = $a("ai-badge");
const bannerEl = $a("mode-banner");

function getByokConfig() {
  try {
    const raw = sessionStorage.getItem("sv_byok_cfg");
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setByokConfig(cfg) {
  try {
    if (cfg) sessionStorage.setItem("sv_byok_cfg", JSON.stringify(cfg));
    else sessionStorage.removeItem("sv_byok_cfg");
  } catch (e) {}
}

function aiHeaders() {
  const h = { "content-type": "application/json" };
  const byok = getByokConfig();
  if (byok && byok.apiKey) {
    h["x-ai-key"] = byok.apiKey;
    h["x-ai-provider"] = byok.provider || "anthropic";
    if (byok.model) h["x-ai-model"] = byok.model;
    if (byok.baseUrl) h["x-ai-base-url"] = byok.baseUrl;
  }
  return h;
}

function updateModeUI(statusObj) {
  const byok = getByokConfig();
  const byokActive = Boolean(byok && byok.apiKey);
  AI = Boolean((statusObj && statusObj.aiEnabled) || byokActive);
  AI_META = {
    provider: byokActive ? byok.provider : (statusObj && statusObj.provider) || "anthropic",
    model: byokActive ? byok.model : (statusObj && statusObj.model) || "",
    keySource: byokActive ? "browser-session" : (statusObj && statusObj.keySource) || "none",
    maskedKey: byokActive ? "session BYOK" : (statusObj && statusObj.maskedKey) || "",
  };

  if (badgeEl) {
    if (AI) {
      badgeEl.textContent = `🤖 AI ON (${AI_META.provider})`;
      badgeEl.className = "badge ok";
    } else {
      badgeEl.textContent = "AI key not set · demo mode (rule-based)";
      badgeEl.className = "badge";
    }
  }
  if (bannerEl) {
    bannerEl.innerHTML = AI
      ? `<b>AI mode active (${esc(AI_META.provider)} · ${esc(AI_META.model || PROVIDER_DEFAULTS[AI_META.provider])}).</b> Speech uses Web Speech API or text input. Extraction, red-flag checks, and translation work across <b>all languages</b>. Not a diagnostic tool.`
      : "<b>Demo mode (AI key not set).</b> Speech uses your browser’s Web Speech API (Chrome/Edge recommended) or text input below. Symptom extraction and summaries use built-in multilingual rule-based logic. Click <b>⚙ API Key &amp; AI</b> above to connect an API key for all-language AI accuracy.";
  }
}

function refreshStatus() {
  return fetch("/api/status")
    .then((r) => r.json())
    .then((s) => {
      updateModeUI(s);
      if (typeof window.updateSecureMicWarning === "function") {
        window.updateSecureMicWarning(s && s.httpsPort);
      }
      return s;
    })
    .catch(() => {
      const byok = getByokConfig();
      if (byok && byok.apiKey) updateModeUI({ aiEnabled: false });
      else if (badgeEl) badgeEl.textContent = "Offline mode (browser storage only)";
    });
}

refreshStatus();

// ---- Alternate Feature: Runtime API Key & Provider Settings Modal ----
(function initSettingsModal() {
  const modal = $a("settings-modal");
  if (!modal) return;
  const provEl = $a("cfg-provider");
  const keyEl = $a("cfg-key");
  const modelEl = $a("cfg-model");
  const baseUrlWrap = $a("cfg-baseurl-wrap");
  const baseUrlEl = $a("cfg-baseurl");
  const storageEl = $a("cfg-storage");
  const statusEl = $a("cfg-status");

  function syncProviderFields() {
    const p = provEl.value;
    modelEl.placeholder = PROVIDER_DEFAULTS[p] || "";
    baseUrlWrap.classList.toggle("hide", p !== "openai");
  }

  function showModalStatus(msg, isError) {
    statusEl.textContent = msg;
    statusEl.className = isError ? "alert" : "demo";
    statusEl.classList.remove("hide");
  }

  function openModal() {
    const byok = getByokConfig();
    if (byok && byok.apiKey) {
      provEl.value = byok.provider || "anthropic";
      keyEl.value = byok.apiKey;
      modelEl.value = byok.model || "";
      baseUrlEl.value = byok.baseUrl || "";
      storageEl.value = "session";
    } else {
      provEl.value = AI_META.provider || "anthropic";
      keyEl.value = "";
      keyEl.placeholder = AI_META.maskedKey
        ? `Current server key: ${AI_META.maskedKey} (enter new key to replace)`
        : "Paste your API key (e.g. sk-ant-..., sk-..., AIza...)";
      modelEl.value = AI_META.model || "";
      storageEl.value = "server";
    }
    syncProviderFields();
    statusEl.classList.add("hide");
    modal.classList.remove("hide");
    keyEl.focus();
  }

  function closeModal() {
    modal.classList.add("hide");
  }

  $a("btn-settings").onclick = openModal;
  $a("cfg-close").onclick = closeModal;
  $a("cfg-backdrop").onclick = closeModal;
  provEl.onchange = syncProviderFields;

  $a("cfg-toggle-key").onclick = () => {
    const isPwd = keyEl.type === "password";
    keyEl.type = isPwd ? "text" : "password";
    $a("cfg-toggle-key").textContent = isPwd ? "Hide" : "Show";
  };

  $a("cfg-test").onclick = async () => {
    const apiKey = keyEl.value.trim();
    if (!apiKey && !AI) {
      showModalStatus("Please enter an API key first to test.", true);
      return;
    }
    showModalStatus("Testing connection…", false);
    try {
      const res = await fetch("/api/test-key", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          provider: provEl.value,
          apiKey: apiKey || undefined,
          model: modelEl.value.trim(),
          baseUrl: baseUrlEl.value.trim(),
        }),
      });
      const d = await res.json();
      if (d.ok) {
        showModalStatus(`✓ Connected to ${d.provider} (${d.model}) in ${d.latencyMs}ms.`, false);
      } else {
        showModalStatus(`Connection failed: ${d.error || "Unknown error"}`, true);
      }
    } catch (e) {
      showModalStatus("Network error while testing key.", true);
    }
  };

  $a("cfg-save").onclick = async () => {
    const apiKey = keyEl.value.trim();
    if (!apiKey) {
      showModalStatus("Please paste a valid API key.", true);
      return;
    }
    const provider = provEl.value;
    const model = modelEl.value.trim() || PROVIDER_DEFAULTS[provider];
    const baseUrl = baseUrlEl.value.trim();

    if (storageEl.value === "session") {
      setByokConfig({ provider, apiKey, model, baseUrl });
      await refreshStatus();
      showModalStatus("✓ Saved in browser session only (BYOK). AI mode is now active!", false);
      setTimeout(closeModal, 700);
      return;
    }

    try {
      setByokConfig(null);
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider, apiKey, model, baseUrl, persist: true }),
      });
      const d = await res.json();
      if (d.ok) {
        await refreshStatus();
        showModalStatus("✓ Key saved on server and activated!", false);
        setTimeout(closeModal, 700);
      } else {
        showModalStatus(`Failed to save: ${d.error || "Invalid key"}`, true);
      }
    } catch (e) {
      showModalStatus("Could not reach server to save key.", true);
    }
  };

  $a("cfg-clear").onclick = async () => {
    setByokConfig(null);
    keyEl.value = "";
    try {
      await fetch("/api/config", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clear: true }),
      });
    } catch (e) {}
    await refreshStatus();
    showModalStatus("API key cleared. Switched back to rule-based demo mode.", false);
  };
})();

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
  let aiFollowUp = null;
  if (AI) {
    window.setStatus("Understanding…");
    try {
      const langObj = typeof LANG_MAP !== "undefined" ? LANG_MAP[lang] : null;
      const d = await (
        await fetch("/api/extract", {
          method: "POST",
          headers: aiHeaders(),
          body: JSON.stringify({
            text,
            lang,
            langName: langObj ? langObj.name : lang,
            context: S.turns.map((t) => t.text).slice(-6),
          }),
        })
      ).json();
      if (d.mode === "ai") {
        aiRes = { text, d };
        if (d.detectedLang && lang === "auto") {
          S.det = d.detectedLang;
        }
        if (d.detectedLangName) {
          S.detName = d.detectedLangName;
        }
        if (d.followUpQuestion) {
          aiFollowUp = d.followUpQuestion;
        }
      }
    } catch (e) {}
    window.setStatus("");
  }
  if (aiRes) {
    const a = aiRes.d;
    S.extra = S.extra || { medications: [], history: [], allergies: [], redFlags: [], onset: null };
    ["medications", "history", "allergies", "redFlags"].forEach((k) =>
      (a[k] || []).forEach((v) => {
        if (v && !S.extra[k].includes(v)) S.extra[k].push(v);
      }),
    );
    if (a.onset && !S.extra.onset) S.extra.onset = a.onset;
  }
  _h(text, aiFollowUp);
  if (aiRes) {
    const t = S.turns[S.turns.length - 1];
    if (t && aiRes.d.gist) {
      t.gist = aiRes.d.gist + (aiRes.d.uncertain ? " ⚠ AI unsure, please confirm" : "");
    }
    if (aiRes.d.uncertain) {
      const Ln = lang === "auto" && S.det ? S.det : lang === "auto" ? "en" : lang;
      const msg = (T[Ln] || T.en).conf;
      window.add("b", msg, false);
    }
  }
};

window.finish = function (l, u) {
  _f(l, u);
  const r = saved[0];
  if (r && (S.extra || AI)) {
    if (S.extra) r.extra = S.extra;
    r.ai = true;
    r.aiProvider = AI_META.provider;
    window.persist();
  }
};

// ---- doctor: instructions translated into ANY patient language and read aloud
window.renderDetail = function () {
  _rd();
  const p = saved.find((x) => x.id === selId);
  if (!p) return;
  let h = "";
  if (p.extra) {
    h +=
      "<h4>Also mentioned (AI-extracted)</h4>" +
      (p.extra.onset ? `<div><small>onset:</small> <span class='tag'>${esc(p.extra.onset)}</span></div>` : "") +
      ["medications", "history", "allergies", "redFlags"]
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
    "<h4>Instructions for the patient (" +
    esc(p.langName || p.lang) +
    ")</h4>" +
    PB.map(
      (x, i) =>
        "<label style='display:flex;gap:8px;align-items:center;font-size:16px;color:var(--tx)'><input type='checkbox' style='width:auto' class='ins' value='" +
        i +
        "'>" +
        esc(x.en) +
        "</label>",
    ).join("") +
    "<label for='ci'>Custom instruction " +
    (AI ? "(AI-translated to any language, please verify)" : "(AI key not set — add via ⚙ API Key & AI)") +
    "</label><input id='ci' " +
    (AI ? "placeholder='Type any instruction in English to translate…'" : "disabled placeholder='Add API key in ⚙ API Key & AI to enable all-language translation'") +
    ">" +
    "<div style='margin-top:8px;display:flex;gap:8px;flex-wrap:wrap'>" +
    "<button type='button' class='btn g' id='pv2'>Preview</button>" +
    "<button type='button' class='btn p g' id='pl'>🔊 Read aloud to patient</button>" +
    "<button type='button' class='btn g' id='cp-sum'>📋 Copy summary</button>" +
    "</div><div id='out' class='card' style='margin-top:8px'></div>";
  $a("detail").insertAdjacentHTML("beforeend", h);

  const build = async () => {
    const l = p.lang === "auto" ? "en" : p.lang || "en";
    const langInfo = typeof LANG_MAP !== "undefined" ? LANG_MAP[l] : null;
    const langName = p.langName || (langInfo ? langInfo.name : l);
    const checked = [...document.querySelectorAll(".ins:checked")];
    const parts = [];
    const needTranslate = [];

    for (const c of checked) {
      const phrase = PB[c.value];
      if (phrase[l]) parts.push(phrase[l]);
      else needTranslate.push(phrase.en);
    }
    const custom = $a("ci").value.trim();
    if (custom) needTranslate.push(custom);

    if (needTranslate.length && AI) {
      try {
        const r = await (
          await fetch("/api/translate", {
            method: "POST",
            headers: aiHeaders(),
            body: JSON.stringify({ text: needTranslate.join(" "), lang: l, langName }),
          })
        ).json();
        if (r.text) parts.push(r.text);
      } catch (e) {}
    } else if (needTranslate.length && !AI) {
      parts.push(...needTranslate);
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
      u.lang = CODE[b.l] || b.l || "en-IN";
      u.rate = 0.85;
      speechSynthesis.speak(u);
    } catch (e) {}
  };
  $a("cp-sum").onclick = async () => {
    const summaryText = [
      `SwasthyaVoice Patient Intake (${p.time})`,
      `Language: ${p.langName || p.lang}`,
      `Urgent: ${p.urgent ? "YES" : "No"}`,
      `Symptoms: ${p.symptoms.join(", ") || "None"}`,
      `Duration: ${p.duration}`,
      `Severity: ${p.severity}`,
      `Other: ${p.other}`,
      p.notes ? `Doctor Notes: ${p.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(summaryText);
      $a("out").textContent = "✓ Clinical summary copied to clipboard.";
    } catch (e) {
      $a("out").textContent = summaryText;
    }
  };
};
