# 🗣️ VoiceSathi: Ek baar bolo, haq lo

**Speak once, claim what's yours.** One spoken conversation, in your own language, finds every government
scheme your family can get and prepares the application pack.

Scaler × Wispr Flow · *India Runs on Voice / Build for Bharat* · Track: **Public infrastructure and civic services**
Read the full problem statement in [PROBLEM_STATEMENT.md](PROBLEM_STATEMENT.md).

---

## ▶️ Run it (one command, no keys)

```bash
docker compose up --build
```

Open **http://localhost:3000** and press the big mic.

- Starts and runs the whole flow **without any API keys** and **without a `.env` file**.
- For voice input, use **Chrome or Edge** (desktop or Android). Android Chrome has voices for all 7 languages.
- Without Docker: `npm install && npm run dev` → http://localhost:5000
- Tests: `npm test` (318 checks: every answer type in all 7 languages, translations of all 113 schemes, eligibility rules)

## 🎯 The core flow

1. **Choose a language:** हिंदी · English · বাংলা · मराठी · தமிழ் · తెలుగు · ಕನ್ನಡ
2. **Answer about 12 questions by voice.** The assistant speaks each question and listens hands-free. Questions
   adapt to earlier answers (land is asked only of farmers, pregnancy only of women aged 18–45).
3. **Or say everything at once.** For example, with Wispr Flow:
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

## ✨ Wispr Flow integration

| Mode | Setup | How it works |
|---|---|---|
| **Wispr Flow API** | Set `WISPR_API_KEY` | The mic records 16 kHz mono WAV in the browser, `POST /api/transcribe` sends it to the Wispr Flow API (the key stays on the server). It passes the chosen language plus English for code-mixing, and a dictionary of welfare terms (Aadhaar, PM-KISAN, Ujjwala…). If Wispr is unreachable, it falls back to browser speech recognition. |
| **Wispr Flow app** (desktop or mobile) | None | Click the text box, hold the Wispr hotkey and speak. Long dictations go through the multi-field extractor. |

How to get a key: see [DEPLOY.md](DEPLOY.md#wispr-flow-api-key).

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

**Optional AI upgrade:** set `LLM_API_KEY` (any OpenAI-compatible API). The model's output is re-checked by the
same parser, and after a 6-second timeout the parser takes over.

## 🏗️ Architecture

```
Browser (React + Vite)                          Server (Express, TypeScript)
 ├─ speechSynthesis → questions spoken aloud      ├─ POST /api/understand  → voice-parser (+ optional LLM)
 ├─ Web Speech API  ─┐                            ├─ POST /api/transcribe  → Wispr Flow API (optional)
 ├─ WAV recorder ────┴─ (Wispr mode) ───────────► ├─ POST /api/cases       → eligibility engine → ref no.
 └─ pages/home.tsx: conversation state machine    ├─ GET  /api/cases/:ref  → shareable pack
                                                  └─ GET  /api/health, /api/status
shared/  i18n.ts · profile.ts (interview) · catalog.ts (113-scheme engine) · voice-parser.ts
```

| File | What it does |
|---|---|
| `shared/profile.ts` | The adaptive spoken interview: 19 questions × 7 languages, with conditional questions |
| `shared/schemes*.ts`, `catalog.ts` | **113 schemes**: 75 central + 38 state schemes across 19 states, with rules, yearly value estimates, documents and where to apply |
| `shared/voice-parser.ts` | Multilingual speech-to-value parser, bulk extraction, intents |
| `server/voice-routes.ts` | API, Wispr proxy, optional LLM, case store, rate limiting |
| `client/src/pages/home.tsx` | Voice conversation, live profile, results, sharing |
| `client/src/hooks/use-voice-loop.ts` | Promise-based `speak()` / `listen()` (browser or Wispr) |
| `client/src/lib/wav-recorder.ts` | Microphone → 16 kHz WAV with end-of-speech detection |

## ⚙️ Dependencies and fallbacks

| Dependency | Cost | If it becomes costly or goes down |
|---|---|---|
| Browser speech (speech-to-text and text-to-speech) | Free | Typing and Wispr dictation still work |
| Wispr Flow API (optional) | Usage-based | Automatic fallback to browser speech recognition |
| LLM (optional) | Per token | Automatic fallback to the offline parser |
| Parser and eligibility engine | Free (our code) | Not applicable |

## 🚀 Deploy

See [DEPLOY.md](DEPLOY.md). The short version: Render → New → Blueprint → this repo (uses `render.yaml`, free, with HTTPS).

> **Prototype note:** eligibility rules are simplified from central guidelines and are indicative only. State
> rules apply. Nothing is submitted to government portals; the pack prepares the citizen for the CSC or portal.
