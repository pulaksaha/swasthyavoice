const _langMod =
  typeof require === "function" && typeof window === "undefined"
    ? require("./languages.js")
    : {
        LANGUAGES: typeof LANGUAGES !== "undefined" ? LANGUAGES : [],
        LANG_MAP: typeof LANG_MAP !== "undefined" ? LANG_MAP : {},
        T_ALL: typeof T_ALL !== "undefined" ? T_ALL : {},
        detectScriptLanguage:
          typeof detectScriptLanguage !== "undefined" ? detectScriptLanguage : () => null,
      };

const CODE = Object.fromEntries(
  (_langMod.LANGUAGES || []).map((l) => [l.code, l.bcp47]),
);
if (!CODE.auto) {
  Object.assign(CODE, { auto: "en-IN", en: "en-IN", hi: "hi-IN", kn: "kn-IN" });
}
const T = _langMod.T_ALL;

const SYM = [
  {
    en: "Fever",
    hi: "बुखार",
    kn: "ಜ್ವರ",
    k: [
      "fever",
      "bukhar",
      "bukhaar",
      "बुखार",
      "jwara",
      "jvara",
      "ಜ್ವರ",
      "temperature",
      "kaichal",
      "காய்ச்சல்",
      "jwaram",
      "జ్వరం",
      "pani",
      "പനി",
      "jor",
      "জ্বর",
      "taap",
      "ताप",
      "tav",
      "તાવ",
      "fiebre",
      "fièvre",
      "حمى",
    ],
  },
  {
    en: "Headache",
    hi: "सिर दर्द",
    kn: "ತಲೆನೋವು",
    k: [
      "headache",
      "sir dard",
      "sar dard",
      "sir mein dard",
      "सिर दर्द",
      "सिरदर्द",
      "tale novu",
      "thale novu",
      "ತಲೆನೋವು",
      "ತಲೆ ನೋವು",
      "thalai vali",
      "தலைவலி",
      "tala noppi",
      "తలనొప్పి",
      "thalavedana",
      "തലവേദന",
      "matha byatha",
      "মাথাব্যথা",
      "doke dukhi",
      "डोकेदुखी",
      "dolor de cabeza",
      "mal de tête",
      "صداع",
    ],
  },
  {
    en: "Cough",
    hi: "खांसी",
    kn: "ಕೆಮ್ಮು",
    k: [
      "cough",
      "khansi",
      "khasi",
      "खांसी",
      "खाँसी",
      "kemmu",
      "ಕೆಮ್ಮು",
      "irumal",
      "இருமல்",
      "daggu",
      "దగ్గు",
      "chuma",
      "ചുമ",
      "kashi",
      "কাশি",
      "khokla",
      "खोकला",
      "tos",
      "toux",
      "سعال",
    ],
  },
  {
    en: "Cold / runny nose",
    hi: "सर्दी-जुकाम",
    kn: "ನೆಗಡಿ",
    k: [
      "cold",
      "zukam",
      "jukam",
      "sardi",
      "जुकाम",
      "सर्दी",
      "negadi",
      "ನೆಗಡಿ",
      "sali",
      "சளி",
      "jalubu",
      "జలుబు",
      "jaladosham",
      "ജലദോഷം",
      "thanda",
      "সর্দি",
      "resfriado",
      "rhume",
      "زكام",
    ],
  },
  {
    en: "Stomach pain",
    hi: "पेट दर्द",
    kn: "ಹೊಟ್ಟೆ ನೋವು",
    k: [
      "stomach",
      "pet dard",
      "pet mein dard",
      "पेट दर्द",
      "पेट में दर्द",
      "hotte novu",
      "ಹೊಟ್ಟೆ ನೋವು",
      "ಹೊಟ್ಟೆನೋವು",
      "vayiru vali",
      "வயிற்று வலி",
      "kadupu noppi",
      "కడుపు నొప్పి",
      "vayaru vedana",
      "വയറുവേദന",
      "pet byatha",
      "পেট ব্যথা",
      "pot dukhne",
      "पोटदुखी",
      "dolor de estómago",
      "mal au ventre",
      "ألم في البطن",
    ],
  },
  {
    en: "Vomiting",
    hi: "उल्टी",
    kn: "ವಾಂತಿ",
    k: [
      "vomit",
      "ulti",
      "उल्टी",
      "vanti",
      "vaanthi",
      "ವಾಂತಿ",
      "வாந்தி",
      "వాంతులు",
      "ഛർദ്ദി",
      "বমি",
      "ओकारी",
      "vómito",
      "vomissement",
      "قيء",
    ],
  },
  {
    en: "Loose motions / diarrhoea",
    hi: "दस्त",
    kn: "ಭೇದಿ",
    k: [
      "diarrhea",
      "diarrhoea",
      "loose motion",
      "dast",
      "दस्त",
      "bhedi",
      "ಭೇದಿ",
      "வயிற்றுப்போக்கு",
      "విరేచనాలు",
      "വയറിളക്കം",
      "পাতলা পায়খানা",
      "जुलाब",
      "diarrea",
      "diarrhée",
      "إسهال",
    ],
  },
  {
    en: "Body ache",
    hi: "बदन दर्द",
    kn: "ಮೈ ನೋವು",
    k: [
      "body ache",
      "body pain",
      "badan dard",
      "बदन दर्द",
      "बदनदर्द",
      "mai novu",
      "ಮೈ ನೋವು",
      "ಮೈಕೈ ನೋವು",
      "உடல் வலி",
      "ఒళ్ళు నొప్పులు",
      "ശരീരവേദന",
      "গায়ে ব্যথা",
      "अंगदुखी",
    ],
  },
  {
    en: "Weakness / tiredness",
    hi: "कमज़ोरी",
    kn: "ಸುಸ್ತು",
    k: [
      "weakness",
      "tired",
      "fatigue",
      "kamzori",
      "कमज़ोरी",
      "कमजोरी",
      "sustu",
      "ಸುಸ್ತು",
      "ನಿಶ್ಯಕ್ತಿ",
      "சோர்வு",
      "నీరసం",
      "ക്ഷീണം",
      "দুর্বলতা",
      "अशक्तपणा",
    ],
  },
  {
    en: "Sore throat",
    hi: "गले में दर्द",
    kn: "ಗಂಟಲು ನೋವು",
    k: [
      "sore throat",
      "gale mein dard",
      "gala dard",
      "गले में दर्द",
      "gantalu novu",
      "ಗಂಟಲು ನೋವು",
      "தொண்டை வலி",
      "గొంతు నొప్పి",
      "തൊണ്ടവേദന",
      "গলা ব্যথা",
      "घसा दुखणे",
    ],
  },
  {
    en: "Dizziness / vertigo",
    hi: "चक्कर आना",
    kn: "ತಲೆ ಸುತ್ತು",
    k: [
      "dizzy",
      "dizziness",
      "vertigo",
      "chakkar",
      "चक्कर",
      "tale suttu",
      "ತಲೆ ಸುತ್ತು",
      "தலைச்சுற்றல்",
      "తలతిరగడం",
      "തലകറക്കം",
      "মাথা ঘোরা",
      "चक्कर येणे",
    ],
  },
  {
    en: "Skin rash / itching",
    hi: "खुजली / दाने",
    kn: "ಚರ್ಮದ ದದ್ದು / ತುರಿಕೆ",
    k: ["rash", "itching", "khujli", "खुजली", "दाने", "ತುರಿಕೆ", "அரிப்பு", "దద్దుర్లు", "ചൊറിച്ചിൽ", "চুলকানি"],
  },
  {
    en: "Back / joint pain",
    hi: "कमर / जोड़ों का दर्द",
    kn: "ಬೆನ್ನು / ಕೀಲು ನೋವು",
    k: ["back pain", "joint pain", "kamar dard", "कमर दर्द", "ಜೋಡು ನೋವು", "ಬೆನ್ನು ನೋವು", "முதுகு வலி", "నడుము నొప్పి", "നടുവേദന", "কোমর ব্যথা"],
  },
  {
    en: "Chest pain",
    hi: "सीने में दर्द",
    kn: "ಎದೆ ನೋವು",
    u: 1,
    k: [
      "chest pain",
      "seene mein",
      "seene me",
      "chhati mein",
      "सीने में",
      "ede novu",
      "ಎದೆ ನೋವು",
      "ಎದೆನೋವು",
      "நெஞ்சு வலி",
      "ఛాతీ నొప్పి",
      "നെഞ്ചുവേദന",
      "বুকে ব্যথা",
      "छातीत दुखणे",
      "dolor en el pecho",
      "douleur thoracique",
      "ألم في الصدر",
    ],
  },
  {
    en: "Difficulty breathing",
    hi: "सांस लेने में तकलीफ़",
    kn: "ಉಸಿರಾಟದ ತೊಂದರೆ",
    u: 1,
    k: [
      "breathing",
      "breathless",
      "shortness of breath",
      "saans",
      "sans lene",
      "सांस",
      "साँस",
      "usirata",
      "usiru",
      "ಉಸಿರಾಟ",
      "ಉಸಿರು",
      "மூச்சுத் திணறல்",
      "శ్వాస తీసుకోవడంలో",
      "ശ്വാസതടസ്സം",
      "শ্বাসকষ্ট",
      "श्वास घेण्यास",
      "dificultad para respirar",
      "essoufflement",
      "ضيق في التنفس",
    ],
  },
  {
    en: "Fainting / unconscious",
    hi: "बेहोशी",
    kn: "ಪ್ರಜ್ಞೆ ತಪ್ಪುವುದು",
    u: 1,
    k: [
      "faint",
      "unconscious",
      "behosh",
      "बेहोश",
      "ಪ್ರಜ್ಞೆ",
      "ಮೂರ್ಛೆ",
      "மயக்கம்",
      "స్పృహ కోల్పోవడం",
      "ബോധക്ഷയം",
      "অজ্ঞান",
      "बेशुद्ध",
    ],
  },
  {
    en: "Heavy bleeding",
    hi: "ज़्यादा खून बहना",
    kn: "ತೀವ್ರ ರಕ್ತಸ್ರಾವ",
    u: 1,
    k: [
      "bleeding",
      "khoon",
      "खून",
      "ರಕ್ತ",
      "ரத்தப்போக்கு",
      "రక్తస్రావం",
      "രക്തസ്രാവം",
      "রক্তপাত",
      "रक्तस्राव",
    ],
  },
  {
    en: "Possible stroke signs",
    hi: "लकवे के लक्षण",
    kn: "ಪಾರ್ಶ್ವವಾಯು ಲಕ್ಷಣಗಳು",
    u: 1,
    k: ["slurred speech", "face droop", "facial droop", "one side weak", "paralysis", "lakwa", "लकवा", "stroke"],
  },
];

const SEV = [
  [
    "Severe",
    [
      "severe",
      "bahut",
      "tez",
      "zyada",
      "jyada",
      "unbearable",
      "extreme",
      "intense",
      "बहुत",
      "तेज़",
      "तेज",
      "ज़्यादा",
      "ज्यादा",
      "गंभीर",
      "ತುಂಬಾ",
      "ತೀವ್ರ",
      "கடுமையான",
      "తీవ్రమైన",
      "കഠിനമായ",
      "তীব্র",
      "तीव्र",
      "गंभीर",
      "شديد",
      "grave",
      "sévère",
    ],
  ],
  [
    "Moderate",
    [
      "moderate",
      "medium",
      "madhyam",
      "मध्यम",
      "ಮಧ್ಯಮ",
      "மிதமான",
      "మధ్యస్థం",
      "ഇടത്തരം",
      "মাঝারি",
      "मध्यम",
      "moderado",
      "modéré",
      "متوسط",
    ],
  ],
  [
    "Mild",
    [
      "mild",
      "halka",
      "thoda",
      "thodi",
      "kam",
      "slight",
      "little",
      "हल्का",
      "हल्की",
      "थोड़ा",
      "थोड़ी",
      "कम",
      "ಸ್ವಲ್ಪ",
      "ಕಡಿಮೆ",
      "லேசான",
      "తక్కువ",
      "ചെറിയ",
      "হালকা",
      "सौम्य",
      "leve",
      "léger",
      "خفيف",
    ],
  ],
];

const NUM = {
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  paanch: 5,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  एक: 1,
  दो: 2,
  तीन: 3,
  चार: 4,
  पांच: 5,
  ಒಂದು: 1,
  ಎರಡು: 2,
  ಮೂರು: 3,
  ನಾಲ್ಕು: 4,
  ಐದು: 5,
};
const NEG = [
  "no",
  "not",
  "nahi",
  "nahin",
  "nope",
  "नहीं",
  "नही",
  "illa",
  "ಇಲ್ಲ",
  "illai",
  "இல்லை",
  "ledu",
  "లేదు",
  "alla",
  "ഇല്ല",
  "na",
  "नाही",
  "नव्हे",
];
const S0 = () => ({
  symptoms: [],
  duration: null,
  severity: null,
  other: "",
  asked: {},
  stage: "sym",
  turns: [],
  urgent: false,
  done: false,
  durTries: 0,
  det: null,
  detName: null,
});

function detect(t) {
  return _langMod.detectScriptLanguage(t);
}

function isNegated(text, kw) {
  const idx = text.indexOf(kw);
  if (idx < 0) return false;
  const before = text.slice(Math.max(0, idx - 18), idx);
  const after = text.slice(idx + kw.length, idx + kw.length + 18);
  return (
    /\b(no|not|without|don't have|dont have)\s*$/i.test(before) ||
    /^\s*(nahi|nahin|illa|illai|ledu|नहीं|नही|ಇಲ್ಲ|இல்லை|లేదు|नाही)\b/i.test(after)
  );
}

function extract(t) {
  const x = String(t || "").toLowerCase(),
    r = { syms: [], dur: null, sev: null, neg: false };
  SYM.forEach((s, i) => {
    const matched = s.k.some((k) => x.includes(k) && !isNegated(x, k));
    if (matched) r.syms.push(i);
  });
  const m = x.match(
    /(\d+|ek|do|teen|char|paanch|one|two|three|four|five|एक|दो|तीन|चार|पांच|ಒಂದು|ಎರಡು|ಮೂರು|ನಾಲ್ಕು|ಐದು)\s*(days?|din|दिन|ದಿನ|நாள்|நாட்கள்|రోజులు|ദിവസം|দিন|दिवस|weeks?|hafte|haphte|हफ्ते|ವಾರ|வார|వారాలు|ആഴ്ച|সপ্তাহ|months?|mahine|महीने|ತಿಂಗಳ|மாதம்|నెలలు|മാസം|মাস)/,
  );
  if (m) {
    const n = NUM[m[1]] || m[1];
    const u = m[2];
    const w = /week|hafte|haphte|हफ्ते|ವಾರ|வார|వారాలు|ആഴ്ച|সপ্তাহ/.test(u)
      ? "week"
      : /month|mahine|महीने|ತಿಂಗಳ|மாதம்|నెలలు|മാസം|মাস/.test(u)
        ? "month"
        : "day";
    r.dur = n + " " + w + (n == 1 ? "" : "s");
  } else if (/yesterday|kal se|कल से|ninne|ನಿನ್ನೆ|நேற்று|నిన్న|ഇന്നലെ/.test(x)) r.dur = "1 day";
  else if (/today|aaj|आज|indu|ಇಂದು|இன்று|ఈరోజు|ഇന്ന്/.test(x)) r.dur = "since today";
  for (const [n, ks] of SEV) {
    if (ks.some((k) => x.includes(k))) {
      r.sev = n;
      break;
    }
  }
  r.neg = NEG.some((n) => new RegExp("(^|\\s)" + n + "($|\\s|[.!])").test(x));
  return r;
}

function gist(r, t) {
  const p = [];
  if (r.syms.length) p.push("Symptoms: " + r.syms.map((i) => SYM[i].en).join(", "));
  if (r.dur) p.push("Duration: " + r.dur);
  if (r.sev) p.push("Severity: " + r.sev);
  if (!p.length) p.push(r.neg ? "Patient answered “no”." : "(raw: " + t + ")");
  return p.join(" · ");
}

function esc(s) {
  return String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
}

let lang = "auto",
  S = S0(),
  conf = 1,
  rec = null,
  recording = false,
  saved = [],
  selId = null,
  demoToken = 0;

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  try {
    saved = JSON.parse(localStorage.getItem("sv_intakes") || "[]");
  } catch (e) {
    saved = [];
  }

  window.persist = function () {
    try {
      localStorage.setItem("sv_intakes", JSON.stringify(saved));
    } catch (e) {}
  };

  function L() {
    return lang === "auto" ? "en" : lang;
  }

  function stringsFor(code) {
    return T[code] || T.en;
  }

  function say(txt, codeOverride) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      const targetCode = codeOverride || (lang === "auto" && S.det ? S.det : L());
      u.lang = CODE[targetCode] || targetCode || "en-IN";
      u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  window.say = say;

  function add(role, txt, speak, langOverride) {
    const d = document.createElement("div");
    d.className = "m " + role;
    d.textContent = txt;
    $("chat").appendChild(d);
    $("chat").scrollTop = 1e6;
    if (speak) say(txt, langOverride);
  }
  window.add = add;

  function setStatus(s) {
    $("status").textContent = s;
  }
  window.setStatus = setStatus;

  function syncLangUI(l) {
    document
      .querySelectorAll("#langs .chip")
      .forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.l === l)));
    const sel = $("lang-more");
    if (sel) {
      const hasOpt = [...sel.options].some((o) => o.value === l);
      sel.value = hasOpt ? l : "";
    }
  }

  function pick(l) {
    demoToken++;
    lang = l || "auto";
    syncLangUI(lang);
    S = S0();
    $("chat").innerHTML = "";
    $("sum").classList.add("hide");
    $("urgent").classList.add("hide");
    $("lowc").classList.add("hide");
    const st = stringsFor(L());
    add("b", st.greet, true, L());
    setStatus(st.tapMic || "Tap the mic and speak.");
  }
  window.pickLanguage = pick;

  document.querySelectorAll("#langs .chip").forEach((c) => (c.onclick = () => pick(c.dataset.l)));
  if ($("lang-more")) {
    $("lang-more").onchange = (e) => {
      if (e.target.value) pick(e.target.value);
    };
  }

  function showMicWarning(msg, linkHref, linkLabel) {
    const w = $("sec-warn");
    if (!w) return;
    w.textContent = msg;
    if (linkHref && linkLabel) {
      w.appendChild(document.createTextNode(" "));
      const a = document.createElement("a");
      a.href = linkHref;
      a.textContent = linkLabel;
      a.style.fontWeight = "600";
      w.appendChild(a);
    }
    w.classList.remove("hide");
  }

  function hideMicWarning() {
    const w = $("sec-warn");
    if (w) w.classList.add("hide");
  }

  window.updateSecureMicWarning = function (httpsPort) {
    if (typeof window === "undefined") return;
    if (httpsPort) window.SV_HTTPS_PORT = httpsPort;
    const portHint = httpsPort || window.SV_HTTPS_PORT;

    if (window.isSecureContext === false) {
      const host = location.hostname;
      if (host === "0.0.0.0" || host === "::" || host === "[::]") {
        const safeUrl =
          "http://localhost" +
          (location.port ? ":" + location.port : "") +
          location.pathname +
          location.search;
        showMicWarning(
          "⚠ Browsers mark 0.0.0.0 as not secure and block the microphone.",
          safeUrl,
          `Open ${safeUrl}`,
        );
      } else if (portHint && location.protocol === "http:") {
        const httpsUrl =
          "https://" + host + ":" + portHint + location.pathname + location.search;
        showMicWarning(
          "⚠ This page is over plain HTTP (not secure), so the browser blocks the microphone.",
          httpsUrl,
          `Switch to HTTPS (${httpsUrl})`,
        );
      } else {
        showMicWarning(
          "⚠ Browsers block the microphone on plain HTTP outside localhost. Open via http://localhost or HTTPS, or type below.",
        );
      }
      return;
    }

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: "microphone" })
        .then((perm) => {
          const syncPerm = () => {
            if (perm.state === "denied") {
              showMicWarning(
                "⚠ Microphone permission is blocked for this site. Allow Microphone in your browser's site settings (and macOS System Settings → Privacy & Security → Microphone), or type below.",
              );
            } else {
              hideMicWarning();
            }
          };
          syncPerm();
          perm.onchange = syncPerm;
        })
        .catch(() => {});
    }
  };
  window.updateSecureMicWarning();

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  $("mic").onclick = () => {
    if (recording) {
      rec && rec.stop();
      return;
    }
    if (window.isSecureContext === false) {
      window.updateSecureMicWarning(window.SV_HTTPS_PORT);
      setStatus("Microphone blocked on insecure HTTP. Use localhost or HTTPS above, or type below.");
      $("ta").focus();
      return;
    }
    if (!SR) {
      setStatus(
        "Speech recognition is not supported in this browser. Please type below or use Chrome/Edge.",
      );
      $("ta").focus();
      return;
    }
    try {
      speechSynthesis.cancel();
    } catch (e) {}
    rec = new SR();
    rec.lang = CODE[lang] || lang || "en-IN";
    rec.interimResults = true;
    conf = 1;
    let recError = null;
    $("lowc").classList.add("hide");
    rec.onstart = () => {
      recording = true;
      $("mic").classList.add("rec");
      setStatus("● Listening… tap to stop");
    };
    rec.onresult = (e) => {
      let t = "",
        c = 1;
      for (const r of e.results) {
        t += r[0].transcript;
        if (r[0].confidence) c = Math.min(c, r[0].confidence);
      }
      $("ta").value = t;
      conf = c;
    };
    rec.onerror = (e) => {
      recError = e.error || "unknown";
      if (recError === "not-allowed" || recError === "service-not-allowed") {
        const msg =
          "Microphone permission is blocked. Allow Microphone in browser site settings (and macOS Privacy & Security → Microphone), or type below.";
        showMicWarning("⚠ " + msg);
        setStatus(msg);
      } else if (recError === "audio-capture") {
        setStatus("No microphone was found. Check your audio input device or type below.");
      } else if (recError === "network") {
        setStatus("Speech recognition network error. Check internet access or type below.");
      } else if (recError === "no-speech") {
        setStatus("No speech detected. Tap the mic to try again, or type below.");
        add("b", stringsFor(L()).rep, true, L());
      } else if (recError !== "aborted") {
        setStatus(`Speech recognition error (${recError}). You can type below instead.`);
      }
    };
    rec.onend = () => {
      recording = false;
      $("mic").classList.remove("rec");
      if ($("ta").value.trim() || !recError) {
        setStatus("Check the text below, then press Send.");
      }
      if ($("ta").value && conf < 0.75) {
        $("lowc").textContent =
          "⚠ " + stringsFor(L()).conf + " (confidence " + Math.round(conf * 100) + "%)";
        $("lowc").classList.remove("hide");
      }
    };
    try {
      rec.start();
    } catch (err) {
      recording = false;
      $("mic").classList.remove("rec");
      setStatus("Could not start microphone: " + (err && err.message ? err.message : "try typing below."));
    }
  };

  window.handle = function (text, aiFollowUp) {
    text = text.trim();
    if (!text) return;
    const d = detect(text);
    if (d && lang === "auto") {
      S.det = d;
    }
    const Ln = lang === "auto" && S.det ? S.det : L();
    const tt = stringsFor(Ln);
    const r = extract(text);
    add("u", text);
    S.turns.push({ text, gist: gist(r, text), conf: Math.round(conf * 100) });
    r.syms.forEach((i) => {
      if (!S.symptoms.includes(i)) S.symptoms.push(i);
    });
    if (r.dur) S.duration = r.dur;
    // Preserve an earlier explicit severity answer so words like "thodi khansi" in follow-up don't downgrade "Severe".
    if (r.sev && (!S.severity || S.stage === "sev")) S.severity = r.sev;
    if (S.stage === "other" && !r.syms.length) {
      S.other = r.neg ? "None" : text;
    }
    if (S.symptoms.some((i) => SYM[i].u)) {
      S.urgent = true;
      const u = $("urgent");
      u.textContent = "⚠ " + tt.urg;
      u.classList.remove("hide");
      say(tt.urg, Ln);
      add("b", tt.urg, false);
      window.finish(Ln, true);
      return;
    }
    ask(Ln, aiFollowUp);
  };

  function ask(Ln, aiFollowUp) {
    const tt = stringsFor(Ln);
    let q;
    if (!S.symptoms.length && S.stage === "sym") {
      q = aiFollowUp || tt.rep;
    } else if (!S.duration && S.durTries < 2) {
      S.stage = "dur";
      S.durTries++;
      q = aiFollowUp || tt.dur;
    } else if (!S.severity && !S.asked.sev) {
      S.asked.sev = 1;
      S.stage = "sev";
      q = aiFollowUp || tt.sev;
    } else if (!S.asked.other) {
      S.asked.other = 1;
      S.stage = "other";
      q = aiFollowUp || tt.other;
    } else {
      window.finish(Ln, false);
      return;
    }
    add("b", q, true, Ln);
  }

  window.finish = function (Ln, urgent) {
    if (S.done) return;
    S.done = true;
    const tt = stringsFor(Ln);
    if (!urgent) add("b", tt.done, true, Ln);
    const langInfo = (_langMod.LANG_MAP || {})[Ln];
    const rec = {
      id: Date.now(),
      time: new Date().toLocaleString(),
      lang: Ln,
      langName: S.detName || (langInfo ? langInfo.name : Ln),
      symptoms: S.symptoms.map((i) => SYM[i].en),
      sx: S.symptoms.slice(),
      duration: S.duration || "Not clear — please confirm",
      severity: S.severity || "Not stated",
      other: S.other || "—",
      turns: S.turns,
      urgent: urgent,
      reviewed: false,
      notes: "",
    };
    saved.unshift(rec);
    window.persist();
    const el = $("sum");
    el.classList.remove("hide");
    el.innerHTML =
      "<h3 style='margin-top:0'>Your summary (sent to doctor)</h3>" +
      (urgent
        ? "<div class='alert' role='alert'>⚠ Possible urgent symptom. Please seek immediate medical help / call 112.</div>"
        : "") +
      "<div>" +
      rec.symptoms.map((s) => "<span class='tag'>" + esc(s) + "</span>").join("") +
      "</div><p>Duration: <b>" +
      esc(rec.duration) +
      "</b> · Severity: <b>" +
      esc(rec.severity) +
      "</b>" +
      (rec.langName ? " · Language: <b>" + esc(rec.langName) + "</b>" : "") +
      "</p><p style='color:var(--mut);font-size:14px'>A healthcare professional will review this. This tool does not diagnose or prescribe.</p>";
    window.renderList();
  };

  async function runDemo(targetLang, seq) {
    pick(targetLang);
    const token = ++demoToken;
    for (const s of seq) {
      await new Promise((r) => setTimeout(r, 1500));
      if (token !== demoToken) return;
      $("ta").value = s;
      await new Promise((r) => setTimeout(r, 600));
      if (token !== demoToken) return;
      $("ta").value = "";
      $("lowc").classList.add("hide");
      await window.handle(s);
    }
  }

  $("send").onclick = () => {
    demoToken++;
    const v = $("ta").value;
    if (!v.trim()) return;
    if (S.done) {
      S = S0();
      $("sum").classList.add("hide");
      $("urgent").classList.add("hide");
    }
    $("ta").value = "";
    $("lowc").classList.add("hide");
    window.handle(v);
  };

  $("ta").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      $("send").click();
    }
  });

  $("reset").onclick = () => {
    pick(lang);
    $("ta").value = "";
  };

  $("demo").onclick = () =>
    runDemo("hi", [
      "Mujhe do din se bukhar aur sir dard hai",
      "bahut tez",
      "haan, thodi khansi bhi hai",
    ]);

  $("demo-urgent").onclick = () =>
    runDemo("hi", ["Seene mein bahut tez dard hai aur saans lene mein takleef hai"]);

  window.renderList = function () {
    $("list").innerHTML = saved.length
      ? saved
          .map(
            (p) =>
              "<button type='button' class='row" +
              (p.id === selId ? " sel" : "") +
              "' data-id='" +
              p.id +
              "'><b>" +
              esc(p.symptoms.join(", ") || "No symptoms") +
              "</b><br><small>" +
              esc(p.time) +
              (p.langName ? " · " + esc(p.langName) : "") +
              "</small><br>" +
              (p.urgent ? "<span class='badge ur'>Urgent</span> " : "") +
              "<span class='badge" +
              (p.reviewed ? " ok" : "") +
              "'>" +
              (p.reviewed ? "Reviewed" : "Needs review") +
              "</span></button>",
          )
          .join("")
      : "<i style='color:var(--mut)'>No intakes yet. Complete one in the Patient tab.</i>";
    document.querySelectorAll(".row").forEach(
      (r) =>
        (r.onclick = () => {
          selId = +r.dataset.id;
          window.renderList();
          window.renderDetail();
        }),
    );
  };

  window.renderDetail = function () {
    const p = saved.find((x) => x.id === selId);
    if (!p) return;
    $("detail").innerHTML =
      "<h3 style='margin-top:0'>Patient intake " +
      (p.urgent ? "<span class='badge ur'>Urgent symptom reported</span>" : "") +
      "</h3><div class='demo'>" +
      (p.ai
        ? "AI-assisted intake summary" +
          (p.aiProvider ? " (" + esc(p.aiProvider) + ")" : "") +
          ". Review and edit before clinical use."
        : "Rule-based demo extraction (AI key not set). Review and edit before clinical use.") +
      "</div>" +
      "<label for='e1'>Symptoms (comma separated, English)</label><input id='e1' value='" +
      esc(p.symptoms.join(", ")) +
      "'>" +
      "<div class='grid'><div><label for='e2'>Duration</label><input id='e2' value='" +
      esc(p.duration) +
      "'></div><div><label for='e3'>Severity</label><input id='e3' value='" +
      esc(p.severity) +
      "'></div></div>" +
      "<label for='e4'>Other concerns</label><input id='e4' value='" +
      esc(p.other) +
      "'><label for='e5'>Doctor’s notes</label><textarea id='e5' rows='2'>" +
      esc(p.notes) +
      "</textarea>" +
      "<h4>Patient statements (language: " +
      esc(p.langName || p.lang) +
      ")</h4><div class='grid'><b>Original</b><b>English (understood as)</b>" +
      p.turns
        .map(
          (t) =>
            "<div class='card' style='margin:0'>" +
            esc(t.text) +
            "<br><small style='color:var(--mut)'>speech confidence " +
            esc(t.conf) +
            "%</small></div><div class='card' style='margin:0'>" +
            esc(t.gist) +
            "</div>",
        )
        .join("") +
      "</div>" +
      "<div style='margin-top:12px;display:flex;gap:8px;flex-wrap:wrap'><button type='button' class='btn p g' id='sv'>Save edits &amp; mark reviewed</button><button type='button' class='btn g' id='dl'>Delete</button></div>";
    $("sv").onclick = () => {
      p.symptoms = $("e1")
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      p.duration = $("e2").value;
      p.severity = $("e3").value;
      p.other = $("e4").value;
      p.notes = $("e5").value;
      p.reviewed = true;
      window.persist();
      window.renderList();
      window.renderDetail();
    };
    $("dl").onclick = () => {
      saved = saved.filter((x) => x.id !== p.id);
      selId = null;
      window.persist();
      window.renderList();
      $("detail").innerHTML = "<i style='color:var(--mut)'>Select a patient to review.</i>";
    };
  };

  function tab(n) {
    const isPatient = n === 1;
    $("pv").classList.toggle("hide", !isPatient);
    $("pv").hidden = !isPatient;
    $("dv").classList.toggle("hide", isPatient);
    $("dv").hidden = isPatient;
    $("t1").setAttribute("aria-selected", String(isPatient));
    $("t1").tabIndex = isPatient ? 0 : -1;
    $("t2").setAttribute("aria-selected", String(!isPatient));
    $("t2").tabIndex = !isPatient ? 0 : -1;
    if (!isPatient) window.renderList();
  }

  $("t1").onclick = () => tab(1);
  $("t2").onclick = () => tab(2);
  const tabs = [$("t1"), $("t2")];
  tabs.forEach((btn, idx) => {
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
        e.preventDefault();
        const nextIdx =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? tabs.length - 1
              : (idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        tab(nextIdx + 1);
      }
    });
  });

  window.renderList();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CODE, T, SYM, SEV, NUM, NEG, detect, extract, gist, esc };
}
