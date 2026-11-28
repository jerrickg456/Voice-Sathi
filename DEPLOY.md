# Deploying VoiceSathi

The app is a single Docker container: an Express API plus a static React build on one port.
The microphone only works over **HTTPS** (or on localhost), so use a host that provides HTTPS.

## Option A: Render (recommended, free, HTTPS included)

1. Push this repo to GitHub (it must be public for the hackathon anyway).
2. Go to https://dashboard.render.com, sign in with GitHub, then **New → Blueprint**.
3. Pick the repo. Render reads `render.yaml` and creates the `voicesathi` web service from the `Dockerfile`.
4. Click **Apply**. The first build takes about 5 minutes. You get a URL like `https://voicesathi.onrender.com`.
5. Optional: under **Environment**, set `WISPR_API_KEY` and/or `LLM_API_KEY` and save. Render redeploys automatically.

Notes: the free plan sleeps after 15 minutes idle, so the first visit after that takes about 50 seconds. Open the
link a minute before your demo. Saved cases reset on redeploy on the free plan, which is fine for a prototype.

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
| `WISPR_API_KEY` | none | Turns on Wispr Flow speech-to-text |
| `WISPR_API_URL` | `https://platform-api.wisprflow.ai/api/v1/dash/api` | Wispr REST endpoint |
| `LLM_API_KEY` | none | Turns on AI understanding (any OpenAI-compatible API) |
| `LLM_BASE_URL` | NVIDIA NIM | e.g. `https://api.openai.com/v1`, `https://api.groq.com/openai/v1` |
| `LLM_MODEL` | `meta/llama-3.1-8b-instruct` | Model name for that provider |

---

## Wispr Flow API key

The Wispr Flow API is **invite-only**. The docs say "Flow API is only available by exclusive access", and an
organisation must be approved before it can use the developer dashboard.

1. **Ask the hackathon organisers first.** Scaler × Wispr may have API access for Round 2 or finale teams. Ask in
   the hackathon Discord/WhatsApp or during the Wispr master class.
2. **Request access directly.** Email **enterprise@wisprflow.ai**. Suggested text:
   > Subject: Flow API access – India Runs on Voice hackathon (Scaler × Wispr Flow)
   >
   > Hi Wispr team, we are building VoiceSathi for the India Runs on Voice hackathon: a voice-first assistant that
   > helps low-literacy citizens find and apply for government welfare schemes in 7 Indian languages. We'd like to
   > use the Flow REST transcription API for code-mixed Hindi/English and regional-language speech. Could our
   > organisation get developer access? Repo: https://github.com/jerrickg456/Voice-Sathi
3. **Once approved:** log in at **https://platform.wisprflow.ai**, go to **API Keys → Create new key**, and copy it.
   It is shown only once.
4. **Add it:**
   - Local: create `.env` with `WISPR_API_KEY=fl-...` and restart.
   - Render: Service → Environment → `WISPR_API_KEY` → Save.
5. **Check:** `GET /api/status` should show `"stt": "wispr"`, and the app shows "Wispr Flow STT" under the mic.

**Until then**, Wispr Flow still fits the demo with no key: install the free **Wispr Flow app**
(https://wisprflow.ai), click VoiceSathi's text box, hold the Wispr hotkey and speak the whole profile in one sentence.
