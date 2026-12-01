const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { createAppServer, resolveKey } = require("../server.js");
const { SYM, detect, extract, gist, esc } = require("../app.js");

function startTestServer(opts = {}) {
  const dataDir = opts.dataDir || fs.mkdtempSync(path.join(os.tmpdir(), "sv-test-"));
  const server = createAppServer({ ...opts, dataDir });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        dataDir,
        close: () =>
          new Promise((done) => {
            server.close(() => {
              fs.rmSync(dataDir, { recursive: true, force: true });
              done();
            });
          }),
      });
    });
  });
}

test("resolveKey treats empty and placeholder values as unset", () => {
  assert.equal(resolveKey(""), "");
  assert.equal(resolveKey("   "), "");
  assert.equal(resolveKey("your_anthropic_api_key_here"), "");
  assert.equal(resolveKey("placeholder"), "");
  assert.equal(resolveKey("sk-ant-real-looking-key"), "sk-ant-real-looking-key");
});

test("server starts without any secret keys or .env and serves the app on root", async () => {
  const srv = await startTestServer({ apiKey: "" });
  try {
    const home = await fetch(`${srv.baseUrl}/`);
    assert.equal(home.status, 200);
    assert.match(home.headers.get("content-type"), /text\/html/);
    const html = await home.text();
    assert.match(html, /SwasthyaVoice/);
    assert.match(html, /AI key not set/);

    for (const file of ["/styles.css", "/app.js", "/advanced.js"]) {
      const res = await fetch(`${srv.baseUrl}${file}`);
      assert.equal(res.status, 200, `${file} should return 200`);
    }

    const missing = await fetch(`${srv.baseUrl}/does-not-exist`);
    assert.equal(missing.status, 404);
  } finally {
    await srv.close();
  }
});

test("API works in demo mode without keys and persists intakes on disk", async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "sv-persist-"));
  const srv = await startTestServer({ apiKey: "your_anthropic_api_key_here", dataDir });
  try {
    const statusRes = await fetch(`${srv.baseUrl}/api/status`);
    assert.equal(statusRes.status, 200);
    const status = await statusRes.json();
    assert.equal(status.ok, true);
    assert.equal(status.aiEnabled, false);
    assert.equal(status.mode, "demo");

    const extractRes = await fetch(`${srv.baseUrl}/api/extract`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "Mujhe do din se bukhar hai" }),
    });
    assert.equal((await extractRes.json()).mode, "demo");

    const translateRes = await fetch(`${srv.baseUrl}/api/translate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "Take rest", lang: "hi" }),
    });
    assert.equal((await translateRes.json()).text, "");

    const sampleRecord = {
      id: 1700000001,
      time: "12/1/2026, 10:00:00 PM",
      lang: "hi",
      symptoms: ["Fever", "Headache"],
      duration: "2 days",
      severity: "Severe",
      other: "—",
      turns: [],
      urgent: false,
      reviewed: false,
      notes: "",
    };

    const syncRes = await fetch(`${srv.baseUrl}/api/sync`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ records: [sampleRecord], deleted: [] }),
    });
    const synced = await syncRes.json();
    assert.equal(synced.length, 1);
    assert.equal(synced[0].id, 1700000001);

    const listRes = await fetch(`${srv.baseUrl}/api/intakes`);
    const list = await listRes.json();
    assert.equal(list.length, 1);
    assert.deepEqual(list[0].symptoms, ["Fever", "Headache"]);

    const diskData = JSON.parse(fs.readFileSync(path.join(dataDir, "intakes.json"), "utf8"));
    assert.equal(diskData.length, 1);

    const delRes = await fetch(`${srv.baseUrl}/api/sync`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ records: [], deleted: [1700000001] }),
    });
    assert.deepEqual(await delRes.json(), []);
  } finally {
    await srv.close();
  }
});

test("multilingual rule-based extraction handles Hinglish, Hindi, Kannada, and urgent flags", () => {
  assert.equal(detect("ನನಗೆ ಜ್ವರ ಇದೆ"), "kn");
  assert.equal(detect("मुझे बुखार है"), "hi");
  assert.equal(detect("Mujhe bukhar hai"), null);

  const r1 = extract("Mujhe do din se bukhar aur sir dard hai");
  assert.deepEqual(
    r1.syms.map((i) => SYM[i].en),
    ["Fever", "Headache"],
  );
  assert.equal(r1.dur, "2 days");
  assert.equal(r1.sev, null);

  const r2 = extract("bahut tez");
  assert.equal(r2.sev, "Severe");

  const r3 = extract("ನನಗೆ 3 ದಿನಗಳಿಂದ ತೀವ್ರ ತಲೆನೋವು ಇದೆ");
  assert.ok(r3.syms.some((i) => SYM[i].en === "Headache"));
  assert.equal(r3.dur, "3 days");
  assert.equal(r3.sev, "Severe");

  const urgent = extract("Seene mein bahut tez dard hai aur saans lene mein takleef hai");
  assert.ok(urgent.syms.some((i) => SYM[i].en === "Chest pain" && SYM[i].u === 1));
  assert.ok(urgent.syms.some((i) => SYM[i].en === "Difficulty breathing" && SYM[i].u === 1));

  assert.match(gist(r1, "test"), /Symptoms: Fever, Headache/);
  assert.equal(esc(`<script>"a"&b</script>`), "&lt;script&gt;&quot;a&quot;&amp;b&lt;/script&gt;");
});
