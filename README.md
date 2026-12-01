# SwasthyaVoice: Your Voice, Understood. Your Health, Heard.

A voice-first, universal multilingual patient communication assistant.
Patients describe symptoms by speaking or typing in **any language** (30+ built-in Indian & global languages, plus code-mixed speech like Hinglish, Kanglish, Tanglish); the app confirms the text, asks follow-up questions aloud, flags urgent symptoms, and produces a structured intake summary for clinician review.

## Run (one command)

```bash
npm start
# or with Docker:
docker compose up --build
```
Then open **http://localhost:3000** (use Chrome or Edge; `localhost` allows microphone access).
For other devices on your local network (phones/tablets), open the printed **HTTPS** URL (`https://<your-ip>:3443`) and accept the self-signed certificate once so the browser permits microphone access (browsers block the mic on plain `http://0.0.0.0` or `http://<LAN-IP>`).

## Alternate Feature: In-App API Key & Multi-Provider AI
You do **not** need a `.env` file to enable AI mode. Click **⚙ API Key & AI** in the top bar to:
- Choose your provider: **Anthropic (Claude)**, **OpenAI / Compatible** (GPT, Groq, OpenRouter, Ollama), or **Google Gemini**.
- Paste your API key, optionally set a model or custom Base URL, and **Test Connection** before saving.
- Choose between **Save on Server** (shared across patient & doctor devices) or **Browser Session Only (BYOK)** (never written to server disk).
- Clear the key anytime to return to zero-key rule-based demo mode.

You can also still configure keys via `.env` (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `AI_PROVIDER`, `LLM_MODEL`, `AI_BASE_URL`).

## All-Language Support & Accuracy
- **30+ Languages**: Quick chips for English, Hindi, Kannada, Tamil, Telugu, Malayalam, Bengali, Marathi, Gujarati + dropdown for Punjabi, Odia, Urdu, Assamese, Nepali, Sinhala, Spanish, French, German, Portuguese, Arabic, Chinese, Japanese, Korean, Russian, and more.
- **Script & Language Detection**: Automatic Unicode script detection in offline/demo mode and full contextual language detection + localized follow-ups in AI mode.
- **Negation-Aware Rule Engine**: Expanded clinical symptom vocabulary with negation awareness (e.g., `"no fever"` is not flagged as Fever) and stroke red-flag detection.
- **All-Language Doctor Instructions**: Doctors can translate both standard phrases and custom instructions into the patient's language and read them aloud.

## Safety
The assistant only collects, organizes, and translates patient-reported information. It never diagnoses, prescribes, or recommends treatment. Urgent symptoms show a "seek immediate help / call 112" message. Every summary requires professional review.

## Tests
```bash
npm test
```
