# SwasthyaVoice: Your Voice, Understood. Your Health, Heard.

A voice-first, multilingual (Hindi, Kannada, English, Hinglish) patient communication assistant for India.
Patients describe symptoms by speaking; the app confirms the text, asks follow-up questions aloud,
flags urgent symptoms, and produces a structured intake summary that a doctor can review and edit.

## Run (one command)

```
docker compose up --build
```
Then open http://localhost:3000 (use Chrome or Edge; `localhost` allows microphone access).

No secret keys or `.env` file are needed. Without Docker: open `index.html` or run `python3 -m http.server 3000`.

## What is real and what is demo
- Real: browser speech recognition and text-to-speech (Web Speech API), editable transcript, follow-up question flow,
  urgent-symptom alert, doctor dashboard with editing and review status (stored in the browser's localStorage).
- Demo: symptom extraction and the English "understood as" translation are rule-based keyword logic (`app.js`).
  Production plan: replace with a speech model and an LLM behind a server (keys would then be optional env vars).

## Safety
The assistant only collects, organises and translates patient-reported information. It never diagnoses,
prescribes or recommends treatment. Urgent symptoms show a "seek immediate help / call 112" message.
Every summary needs professional review.

## Files
- `index.html`, `styles.css`, `app.js`: the app
- `Dockerfile`, `docker-compose.yml`: nginx serving the app on port 3000

## Advanced mode (optional AI)
Run `docker compose up --build`. Without a key the app runs in demo mode (rule-based extraction).
To enable AI extraction/translation, copy `.env.example` to `.env`, set `ANTHROPIC_API_KEY`, and restart.
The key stays on the server and is never sent to the browser.
Intakes are stored by the server (`./data`), so the patient phone and doctor screen can be different devices.
Doctors can pick standard instructions that are shown and read aloud in the patient's language.
