const CODE = { auto: "en-IN", en: "en-IN", hi: "hi-IN", kn: "kn-IN" };
const T = {
  en: {
    greet: "Hello! Please tell me what is troubling you.",
    dur: "How long have you had this?",
    sev: "How bad is it: mild, moderate or severe?",
    other: "Do you have any other problems?",
    done: "Thank you. Your details have been prepared for the doctor to review.",
    rep: "Sorry, I could not hear that clearly. Could you please say it again?",
    urg: "This may be urgent. Please seek medical help immediately or call 112.",
    conf: "I am not fully sure I understood. Please check the text and correct it if needed.",
  },
  hi: {
    greet: "नमस्ते! बताइए, आपको क्या तकलीफ़ है?",
    dur: "यह कितने समय से है?",
    sev: "तकलीफ़ कितनी है: हल्की, मध्यम या बहुत तेज़?",
    other: "क्या कोई और परेशानी है?",
    done: "धन्यवाद। आपकी जानकारी डॉक्टर के देखने के लिए तैयार है।",
    rep: "माफ़ कीजिए, मुझे साफ़ सुनाई नहीं दिया। कृपया दोबारा बोलिए।",
    urg: "यह आपातकाल हो सकता है। कृपया तुरंत डॉक्टर से मिलें या 112 पर कॉल करें।",
    conf: "मुझे पूरा यकीन नहीं है कि मैंने सही समझा। कृपया लिखा हुआ जाँचें और ठीक करें।",
  },
  kn: {
    greet: "ನಮಸ್ಕಾರ! ನಿಮಗೆ ಏನು ತೊಂದರೆ ಇದೆ ಎಂದು ಹೇಳಿ.",
    dur: "ಇದು ಎಷ್ಟು ದಿನಗಳಿಂದ ಇದೆ?",
    sev: "ತೊಂದರೆ ಎಷ್ಟಿದೆ: ಸ್ವಲ್ಪ, ಮಧ್ಯಮ ಅಥವಾ ತುಂಬಾ?",
    other: "ಬೇರೆ ಯಾವುದಾದರೂ ತೊಂದರೆ ಇದೆಯೇ?",
    done: "ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ವೈದ್ಯರ ಪರಿಶೀಲನೆಗೆ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ.",
    rep: "ಕ್ಷಮಿಸಿ, ಸರಿಯಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.",
    urg: "ಇದು ತುರ್ತು ಆಗಿರಬಹುದು. ತಕ್ಷಣ ವೈದ್ಯರನ್ನು ಭೇಟಿಮಾಡಿ ಅಥವಾ 112 ಗೆ ಕರೆ ಮಾಡಿ.",
    conf: "ನಾನು ಸರಿಯಾಗಿ ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೇನೆ ಎಂದು ಖಚಿತವಿಲ್ಲ. ದಯವಿಟ್ಟು ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ.",
  },
};
const SYM = [
  {
    en: "Fever",
    hi: "बुखार",
    kn: "ಜ್ವರ",
    k: ["fever", "bukhar", "bukhaar", "बुखार", "jwara", "jvara", "ಜ್ವರ", "temperature"],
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
    ],
  },
  {
    en: "Cough",
    hi: "खांसी",
    kn: "ಕೆಮ್ಮು",
    k: ["cough", "khansi", "khasi", "खांसी", "खाँसी", "kemmu", "ಕೆಮ್ಮು"],
  },
  {
    en: "Cold / runny nose",
    hi: "सर्दी-जुकाम",
    kn: "ನೆಗಡಿ",
    k: ["cold", "zukam", "jukam", "sardi", "जुकाम", "सर्दी", "negadi", "ನೆಗಡಿ"],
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
    ],
  },
  {
    en: "Vomiting",
    hi: "उल्टी",
    kn: "ವಾಂತಿ",
    k: ["vomit", "ulti", "उल्टी", "vanti", "vaanthi", "ವಾಂತಿ"],
  },
  {
    en: "Loose motions / diarrhoea",
    hi: "दस्त",
    kn: "ಭೇದಿ",
    k: ["diarrhea", "diarrhoea", "loose motion", "dast", "दस्त", "bhedi", "ಭೇದಿ"],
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
    ],
  },
  {
    en: "Weakness / tiredness",
    hi: "कमज़ोरी",
    kn: "ಸುಸ್ತು",
    k: ["weakness", "tired", "kamzori", "कमज़ोरी", "कमजोरी", "sustu", "ಸುಸ್ತು", "ನಿಶ್ಯಕ್ತಿ"],
  },
  {
    en: "Sore throat",
    hi: "गले में दर्द",
    kn: "ಗಂಟಲು ನೋವು",
    k: ["sore throat", "gale mein dard", "gala dard", "गले में दर्द", "gantalu novu", "ಗಂಟಲು ನೋವು"],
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
      "saans",
      "sans lene",
      "सांस",
      "साँस",
      "usirata",
      "usiru",
      "ಉಸಿರಾಟ",
      "ಉಸಿರು",
    ],
  },
  {
    en: "Fainting / unconscious",
    hi: "बेहोशी",
    kn: "ಪ್ರಜ್ಞೆ ತಪ್ಪುವುದು",
    u: 1,
    k: ["faint", "unconscious", "behosh", "बेहोश", "ಪ್ರಜ್ಞೆ", "ಮೂರ್ಛೆ"],
  },
  {
    en: "Heavy bleeding",
    hi: "ज़्यादा खून बहना",
    kn: "ತೀವ್ರ ರಕ್ತಸ್ರಾವ",
    u: 1,
    k: ["bleeding", "khoon", "खून", "ರಕ್ತ"],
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
      "बहुत",
      "तेज़",
      "तेज",
      "ज़्यादा",
      "ज्यादा",
      "गंभीर",
      "ತುಂಬಾ",
      "ತೀವ್ರ",
    ],
  ],
  ["Moderate", ["moderate", "medium", "madhyam", "मध्यम", "ಮಧ್ಯಮ"]],
  [
    "Mild",
    [
      "mild",
      "halka",
      "thoda",
      "thodi",
      "kam",
      "slight",
      "हल्का",
      "हल्की",
      "थोड़ा",
      "थोड़ी",
      "कम",
      "ಸ್ವಲ್ಪ",
      "ಕಡಿಮೆ",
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
const NEG = ["no", "nahi", "nahin", "nope", "नहीं", "नही", "illa", "ಇಲ್ಲ"];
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
});

function detect(t) {
  if (/[\u0C80-\u0CFF]/.test(t)) return "kn";
  if (/[\u0900-\u097F]/.test(t)) return "hi";
  return null;
}

function extract(t) {
  const x = String(t || "").toLowerCase(),
    r = { syms: [], dur: null, sev: null, neg: false };
  SYM.forEach((s, i) => {
    if (s.k.some((k) => x.includes(k))) r.syms.push(i);
  });
  const m = x.match(
    /(\d+|ek|do|teen|char|paanch|one|two|three|four|five|एक|दो|तीन|चार|पांच|ಒಂದು|ಎರಡು|ಮೂರು|ನಾಲ್ಕು|ಐದು)\s*(days?|din|दिन|ದಿನ|weeks?|hafte|haphte|हफ्ते|ವಾರ|months?|mahine|महीने|ತಿಂಗಳ)/,
  );
  if (m) {
    const n = NUM[m[1]] || m[1];
    const u = m[2];
    const w = /week|hafte|haphte|हफ्ते|ವಾರ/.test(u)
      ? "week"
      : /month|mahine|महीने|ತಿಂಗಳ/.test(u)
        ? "month"
        : "day";
    r.dur = n + " " + w + (n == 1 ? "" : "s");
  } else if (/yesterday|kal se|कल से|ninne|ನಿನ್ನೆ/.test(x)) r.dur = "1 day";
  else if (/today|aaj|आज|indu|ಇಂದು/.test(x)) r.dur = "since today";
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
  if (!p.length) p.push(r.neg ? "Patient answered “no”." : "(not machine-translated: " + t + ")");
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

  function say(txt) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = CODE[L()];
      u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function add(role, txt, speak) {
    const d = document.createElement("div");
    d.className = "m " + role;
    d.textContent = txt;
    $("chat").appendChild(d);
    $("chat").scrollTop = 1e6;
    if (speak) say(txt);
  }
  window.add = add;

  function setStatus(s) {
    $("status").textContent = s;
  }
  window.setStatus = setStatus;

  function pick(l) {
    demoToken++;
    lang = l;
    document
      .querySelectorAll("#langs .chip")
      .forEach((c) => c.setAttribute("aria-pressed", c.dataset.l === l));
    S = S0();
    $("chat").innerHTML = "";
    $("sum").classList.add("hide");
    $("urgent").classList.add("hide");
    $("lowc").classList.add("hide");
    add("b", T[L()].greet, true);
    setStatus({ en: "Tap the mic and speak.", hi: "माइक दबाकर बोलिए।", kn: "ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ." }[L()]);
  }

  document.querySelectorAll("#langs .chip").forEach((c) => (c.onclick = () => pick(c.dataset.l)));

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  $("mic").onclick = () => {
    if (recording) {
      rec && rec.stop();
      return;
    }
    if (!SR) {
      setStatus(
        "Speech recognition is not supported in this browser. Please type below or use Chrome.",
      );
      $("ta").focus();
      return;
    }
    try {
      speechSynthesis.cancel();
    } catch (e) {}
    rec = new SR();
    rec.lang = CODE[lang];
    rec.interimResults = true;
    conf = 1;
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
      if (["no-speech", "audio-capture", "not-allowed"].includes(e.error)) {
        setStatus(
          e.error === "not-allowed" ? "Microphone permission is blocked. You can type instead." : "",
        );
        if (e.error !== "not-allowed") add("b", T[L()].rep, true);
      }
    };
    rec.onend = () => {
      recording = false;
      $("mic").classList.remove("rec");
      setStatus("Check the text below, then press Send.");
      if ($("ta").value && conf < 0.75) {
        $("lowc").textContent = "⚠ " + T[L()].conf + " (confidence " + Math.round(conf * 100) + "%)";
        $("lowc").classList.remove("hide");
      }
    };
    rec.start();
  };

  window.handle = function (text) {
    text = text.trim();
    if (!text) return;
    const d = detect(text);
    if (d && lang === "auto") {
      S.det = d;
    }
    const Ln = lang === "auto" && S.det ? S.det : L();
    const tt = T[Ln];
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
      say(tt.urg);
      add("b", tt.urg, false);
      window.finish(Ln, true);
      return;
    }
    ask(Ln);
  };

  function ask(Ln) {
    const tt = T[Ln];
    let q;
    if (!S.symptoms.length && S.stage === "sym") {
      q = tt.rep;
    } else if (!S.duration && S.durTries < 2) {
      S.stage = "dur";
      S.durTries++;
      q = tt.dur;
    } else if (!S.severity && !S.asked.sev) {
      S.asked.sev = 1;
      S.stage = "sev";
      q = tt.sev;
    } else if (!S.asked.other) {
      S.asked.other = 1;
      S.stage = "other";
      q = tt.other;
    } else {
      window.finish(Ln, false);
      return;
    }
    add("b", q, true);
  }

  window.finish = function (Ln, urgent) {
    if (S.done) return;
    S.done = true;
    const tt = T[Ln];
    if (!urgent) add("b", tt.done, true);
    const rec = {
      id: Date.now(),
      time: new Date().toLocaleString(),
      lang: Ln,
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
      "</b></p><p style='color:var(--mut);font-size:14px'>A healthcare professional will review this. This tool does not diagnose or prescribe.</p>";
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
        ? "AI-assisted intake summary. Review and edit before clinical use."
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
      esc(p.lang) +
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
