# Deploying VoiceSathi

The app is a single Docker container: an Express API plus a static React build on one port.
The microphone only works over **HTTPS** (or on localhost), so use a host that provides HTTPS.

## Option A: Render (recommended, free, HTTPS included)

1. Push this repo to GitHub (it must be public for the hackathon anyway).
2. Go to https://dashboard.render.com, sign in with GitHub, then **New → Blueprint**.
3. Pick the repo. Render reads `render.yaml` and creates the `voicesathi` web service from the `Dockerfile`.
4. Click **Apply**. The first build takes about 5 minutes. You get a URL like `https://voicesathi.onrender.com`.
5. Optional: under **Environment**, set `GROQ_API_KEY` (free at console.groq.com) and save. Render redeploys automatically. No key is needed.

Notes: the free plan sleeps after 15 minutes idle, so the first visit after that takes about 50 seconds. Open the
link a minute before your demo. Saved cases reset on redeploy on the free plan, which is fine for a prototype.

### Natural voices on the live site (optional, free)
Render's free plan cannot hold the voice models. Deploy `tts-service/` as a free **Hugging Face Docker Space**
(CPU basic): create a Space, choose Docker, upload the folder's files, and wait for the build. Then set
`NEURAL_TTS_URL=https://<you>-<space>.hf.space` in Render's Environment. Without it, the live site uses Edge or
Android voices, or eSpeak NG.

## Option B: Railway / Fly.io / any Docker host

- **Railway:** New Project → Deploy from GitHub repo. It detects the `Dockerfile`. Add variables in Settings.
  Generate a domain under Networking.
- **Any VM:** `git clone … && docker compose up -d --build`, then put Caddy or nginx with TLS in front of port 3000.

## Option C: local demo

```bash
docker compose up --build        # http://localhost:3000
# or
npm install && npm run dev       # http://localhost:5000
```

## Environment variables (all optional)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | 3000 (Render sets its own) | HTTP port |
| `HOST` | `0.0.0.0` in Docker | Bind address |
| `DATA_DIR` | `./data` | Where `cases.json` (saved packs) is written |
| `ESPEAK_BIN` | `espeak-ng` | Offline voice binary (installed in the Docker image) |
| `NEURAL_TTS_URL` | `http://127.0.0.1:5050` | Neural voice service for bn/mr/ta/te/kn (see `tts-service/README.md`) |
| `GROQ_API_KEY` | none | Turns on AI understanding via Groq (`openai/gpt-oss-120b`) |
| `LLM_API_KEY` | none | Or use any other OpenAI-compatible API |
| `LLM_BASE_URL` | Groq if `GROQ_API_KEY` is set, else NVIDIA NIM | e.g. `https://api.openai.com/v1`, `https://api.groq.com/openai/v1` |
| `LLM_MODEL` | `openai/gpt-oss-120b` on Groq | Model name for that provider |

---

## Using Wispr Flow in the demo

Wispr Flow is a dictation app (Mac, Windows, iPhone, Android) that types your speech into whatever text box is
focused. Wispr support confirmed it does **not** offer a public transcription API, so VoiceSathi integrates with
Flow the way Flow is designed to be used:

1. Install Wispr Flow from https://wisprflow.ai and sign in (Round 1 builders have free Flow Pro).
2. Open VoiceSathi, click the text box under the mic, hold the Wispr hotkey and speak, in any language or
   code-mixed: *"Mera naam Sunita Devi hai, umar 52 saal, gaon mein rehti hoon, UP, kheti karti hoon, 3 acre,
   80 hazaar kamai, 5 log"*.
3. Release the hotkey. Flow types the sentence, and VoiceSathi **sends it automatically** after a short pause.
   It fills every field it heard and asks only what is missing.

Without Wispr Flow, the built-in mic (browser speech recognition, no key) does the same job one answer at a time.
