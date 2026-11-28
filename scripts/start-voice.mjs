// npm run voice – starts the neural voice service (tts-service/) on port 5050.
// First run: creates tts-service/.venv and installs requirements (downloads ~1 GB incl. models).
import { spawnSync, spawn } from "child_process";
import { existsSync } from "fs";
import path from "path";

const dir = path.resolve("tts-service");
const win = process.platform === "win32";
const py = path.join(dir, ".venv", win ? "Scripts/python.exe" : "bin/python");
const run = (cmd, args) => { const r = spawnSync(cmd, args, { cwd: dir, stdio: "inherit" }); if (r.status !== 0) process.exit(r.status ?? 1); };

if (!existsSync(py)) {
  console.log("Setting up the voice service (first time only)…");
  run(win ? "python" : "python3", ["-m", "venv", ".venv"]);
  run(py, ["-m", "pip", "install", "-r", "requirements.txt"]);
}
console.log("Starting natural voices for bn/mr/ta/te/kn on http://127.0.0.1:5050 …");
spawn(py, ["-m", "uvicorn", "app:app", "--host", "127.0.0.1", "--port", "5050"], { cwd: dir, stdio: "inherit", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
