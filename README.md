# 🗣️ VoiceSathi: Ek baar bolo, haq lo

**Speak once, claim what's yours.** One spoken conversation, in your own language, finds every government
scheme your family can get and prepares the application pack.

Scaler × Wispr Flow · *India Runs on Voice / Build for Bharat* · Track: **Public infrastructure and civic services**
Read the full problem statement in [PROBLEM_STATEMENT.md](PROBLEM_STATEMENT.md).

**🌐 Live demo: https://voicesathi-fls5.onrender.com** (free hosting: the first load after a quiet spell takes ~50 s to wake up)

---

## ▶️ Run it (one command, no keys)

```bash
docker compose up --build
```

Open **http://localhost:3000** and press the big mic.

- Starts and runs the whole flow **without any API keys** and **without a `.env` file**.
- Optional AI understanding: create a `.env` file with `GROQ_API_KEY=your_key` (free at console.groq.com), then run the same command.
- Optional natural voices for bn/mr/ta/te/kn: `docker compose --profile voice up --build`
- For voice input, use **Chrome or Edge** (desktop or Android). Android Chrome has voices for all 7 languages.
- Without Docker: `npm install && npm run dev` → http://localhost:5000
- Tests: `npm test` (318 checks: every answer type in all 7 languages, translations of all 113 schemes, eligibility rules)

## 🎯 The core flow

1. **Choose a language:** हिंदी · English · বাংলা · मराठी · தமிழ் · తెలుగు · ಕನ್ನಡ
2. **Answer about 12 questions by voice.** The assistant speaks each question and listens hands-free. Questions
   adapt to earlier answers (land is asked only of farmers, pregnancy only of women aged 18–45).
3. **Or say everything at once.** For example, dictating with Wispr Flow into the text box:
   > *"Mera naam Sunita Devi hai, umar 52 saal, gaon mein rehti hoon, UP, kheti karti hoon, 3 acre zameen, 80 hazaar kamai, 5 log"*

   This fills 8 fields in one go. VoiceSathi then asks only what is missing.
4. **Spoken review.** Say "haan" to continue, or "umar badlo" to correct one answer.
5. **Results.** For example: *"Sunita, your family may get 23 schemes worth about ₹45,000 a year, plus ₹11 lakh
   cover"*, with one-time grants such as the ₹1.2 lakh housing aid shown separately, grouped by category (health, women, farming, pension…) with filter chips. Each scheme comes with the reason, where to apply, the helpline, and one combined document checklist.
6. **Ask by voice:** "PM Kisan ke baare mein batao", "documents", "WhatsApp pe bhejo", "print".
7. **Share:** a reference number, a link at `/case/VS-XXXX-XXXX`, a WhatsApp summary in the user's language, and a
   printable pack.

Voice commands work at any step: *repeat / dobara*, *back / peeche*, *help / madad*, *skip / chhodo*, *start over*.

## 🗂️ 113 schemes, central and state

- **75 central schemes:** income support, food (NFSA, AAY, Annapurna), health (Ayushman, Jan Aushadhi, ABHA,
  free check-ups), housing and energy (PMAY, Ujjwala, Surya Ghar, toilets), pensions (old age, widow, disability,
  APY, PM-SYM, Kisan and trader Maan-dhan), insurance, farming and fishing (PM-KISAN, PMFBY, KCC, KUSUM, drip,
  machinery, e-NAM, PMMSY), loans and livelihoods (Mudra, SVANidhi, Vishwakarma, PMEGP, Stand-Up India, NRLM,
  NULM), skills and education (PMKVY, DDU-GKY, apprenticeships, PM Internship, scholarships), and women's and
  children's schemes (PMMVY, JSY, PMSMA, Sukanya, 181 helpline, free legal aid).
- **38 state schemes in 19 states:** shown only to residents of that state. Examples: Maharashtra Ladki Bahin,
  MP Ladli Behna, Karnataka's Gruha Lakshmi, Shakti, Gruha Jyothi, Anna Bhagya and Yuva Nidhi, Tamil Nadu's Magalir
  Urimai and Pudhumai Penn, Telangana's Rythu Bharosa and Aarogyasri, Andhra's NTR Bharosa, Bengal's Lakshmir
  Bhandar, Kanyashree and Krishak Bandhu, Odisha Subhadra, Assam Orunodoi, Jharkhand Maiyan Samman, Chhattisgarh
  Mahtari Vandan, plus schemes in Delhi, Punjab, Kerala, Gujarat, Rajasthan, UP, Bihar and Haryana.
- Amounts are as last announced and change often. Every card links to the official portal and helpline.

## 🔊 Natural voices in every language, no keys

| Language | Voice |
|---|---|
| Hindi, English | The browser's own voices (Chrome and Edge) |
| Bengali, Marathi, Tamil, Telugu, Kannada | The browser voice if it has one (Edge and Android do). Otherwise the **neural voice service** (`tts-service/`, Meta MMS-TTS, free and offline) with numbers and ₹ read as words. If that is not running, **eSpeak NG** (robotic, but never silent). |

- Locally: run `npm run voice` in a second terminal (first run downloads the models).
- Docker: `docker compose --profile voice up --build`.
- Long answers are spoken sentence by sentence while the next sentence is fetched, and fixed questions are
  pre-fetched when a language is chosen, so speech starts in about a second.

## ✨ Built for Wispr Flow dictation

Wispr Flow types speech into whatever text box is focused, so VoiceSathi is designed around that:

- **Say it all in one breath.** Hold the Wispr hotkey over VoiceSathi's text box and describe your situation in
  any language or mix. The multi-field extractor pulls out every answer it can find (name, age, state, village or
  city, work, land, income, family size, house type, phone) and the assistant asks only what is missing.
- **No Enter key.** A burst of dictated text is detected and sent automatically after a short pause, so the whole
  interview can be done hands-free with Flow.
- **Code-mixing is normal:** "80 hazaar kamai", "2 acre zameen", "kiraye ka ghar" all parse correctly.

Wispr does not offer a public transcription API (confirmed by Wispr support), so there is no Wispr key to set.
The built-in mic uses the browser's free speech recognition.

## 🧠 How it understands speech without AI

`shared/voice-parser.ts` is a rule-based parser for **Hindi, English, Bengali, Marathi, Tamil, Telugu, Kannada and Hinglish**:

| Spoken | Understood as |
|---|---|
| "डेढ़ लाख", "৮০ হাজার টাকা", "two lakh fifty thousand", "₹1,20,000" | 150000 · 80000 · 250000 · 120000 |
| "पैंतालीस साल", "৪৫ বছর", "೪೫ ವರ್ಷ", "forty five" | 45 |
| "nine double eight seven…", "+91 98765 43210" | a validated 10-digit mobile number |
| "हाँ है", "हो आहे", "হ্যাঁ", "இல்லை", "అవును", "ಇಲ್ಲ" | yes / no |
| "dihadi mazdoor", "ತಳ್ಳುಗಾಡಿ", "kiraye ka ghar" | labourer · street vendor · no own house |
| "Bengaluru", "UP se hoon", "পশ্চিমবঙ্গ" | Karnataka · Uttar Pradesh · West Bengal |

**Optional AI upgrade:** set `GROQ_API_KEY` (free) or `LLM_API_KEY` (any OpenAI-compatible API). The AI reads long, messy, code-mixed answers ("gehun ugata hoon do bigha mein, mahine ka 6 hazaar") and free-form follow-up questions ("is there help for my daughter's studies?") in all 7 languages. The model's output is re-checked by the
same parser, and after a 6-second timeout the parser takes over.

## 🏗️ Architecture

```
Browser (React + Vite)                          Server (Express, TypeScript)
 ├─ speechSynthesis → questions spoken aloud      ├─ POST /api/understand  → voice-parser (+ optional LLM)
 ├─ Web Speech API → answers by mic               ├─ POST /api/cases       → eligibility engine → ref no.
 ├─ Wispr Flow dictation → text box (auto-send)   ├─ GET  /api/tts         → offline eSpeak NG voice
 └─ pages/home.tsx: conversation state machine    ├─ GET  /api/cases/:ref  → shareable pack
                                                  └─ GET  /api/health, /api/status
shared/  i18n.ts · profile.ts (interview) · catalog.ts (113-scheme engine) · voice-parser.ts
```

| File | What it does |
|---|---|
| `shared/profile.ts` | The adaptive spoken interview: 19 questions × 7 languages, with conditional questions |
| `shared/schemes*.ts`, `catalog.ts` | **113 schemes**: 75 central + 38 state schemes across 19 states, with rules, yearly value estimates, documents and where to apply |
| `shared/voice-parser.ts` | Multilingual speech-to-value parser, bulk extraction, intents |
| `server/voice-routes.ts` | API, optional LLM, case store, rate limiting |
| `server/tts.ts` | Offline eSpeak NG voice for languages a browser cannot speak |
| `client/src/pages/home.tsx` | Voice conversation, live profile, results, sharing |
| `client/src/hooks/use-voice-loop.ts` | Promise-based `speak()` / `listen()` (browser voices, server voice fallback) |

## ⚙️ Dependencies and fallbacks

| Dependency | Cost | If it becomes costly or goes down |
|---|---|---|
| Browser speech (speech-to-text and text-to-speech) | Free | Typing and Wispr dictation still work |
| Neural voice service (Meta MMS-TTS) | Free, open weights, runs on our server | Falls back to eSpeak NG |
| eSpeak NG offline voice | Free, open source, in the Docker image | Text stays on screen |
| LLM (optional) | Per token | Automatic fallback to the offline parser |
| Parser and eligibility engine | Free (our code) | Not applicable |

## 🚀 Deploy

See [DEPLOY.md](DEPLOY.md). The short version: Render → New → Blueprint → this repo (uses `render.yaml`, free, with HTTPS).

> **Prototype note:** eligibility rules are simplified from central guidelines and are indicative only. State
> rules apply. Nothing is submitted to government portals; the pack prepares the citizen for the CSC or portal.
