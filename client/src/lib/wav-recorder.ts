// client/src/lib/wav-recorder.ts
// Records one spoken answer from the mic and returns it as base64 16 kHz mono 16-bit WAV,
// the format the Wispr Flow transcription API expects. Stops automatically after the
// speaker goes quiet (end-of-speech detection) or when stop() is called.

export interface Recording {
  promise: Promise<string | null>; // base64 WAV, or null if nothing was said / cancelled
  stop: () => void;                // finish now and keep the audio
  cancel: () => void;              // finish now and discard
}

const TARGET_RATE = 16000;

export function recordAnswer(opts: { maxMs?: number; silenceMs?: number; onLevel?: (v: number) => void } = {}): Recording {
  const maxMs = opts.maxMs ?? 15000;
  const silenceMs = opts.silenceMs ?? 1400;
  let finish: (keep: boolean) => void = () => {};

  const promise = new Promise<string | null>(async (resolve) => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      return resolve(null);
    }
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    const chunks: Float32Array[] = [];
    let heardSpeech = false;
    let lastLoud = performance.now();
    const started = performance.now();
    let done = false;

    processor.onaudioprocess = (e) => {
      const data = new Float32Array(e.inputBuffer.getChannelData(0));
      chunks.push(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
      const rms = Math.sqrt(sum / data.length);
      opts.onLevel?.(rms);
      const now = performance.now();
      if (rms > 0.02) { heardSpeech = true; lastLoud = now; }
      if ((heardSpeech && now - lastLoud > silenceMs) || now - started > maxMs || (!heardSpeech && now - started > 7000)) {
        finish(heardSpeech);
      }
    };
    source.connect(processor);
    processor.connect(ctx.destination);

    finish = (keep: boolean) => {
      if (done) return;
      done = true;
      processor.disconnect();
      source.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      const rate = ctx.sampleRate;
      ctx.close();
      if (!keep || !chunks.length) return resolve(null);
      resolve(toBase64Wav(chunks, rate));
    };
  });

  return { promise, stop: () => finish(true), cancel: () => finish(false) };
}

function toBase64Wav(chunks: Float32Array[], inRate: number): string {
  const length = chunks.reduce((n, c) => n + c.length, 0);
  const merged = new Float32Array(length);
  let off = 0;
  for (const c of chunks) { merged.set(c, off); off += c.length; }

  // linear-interpolation resample to 16 kHz
  const ratio = inRate / TARGET_RATE;
  const outLen = Math.floor(merged.length / ratio);
  const pcm = new Int16Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const i1 = Math.min(i0 + 1, merged.length - 1);
    const s = merged[i0] + (merged[i1] - merged[i0]) * (pos - i0);
    pcm[i] = Math.max(-1, Math.min(1, s)) * 0x7fff;
  }

  const buffer = new ArrayBuffer(44 + pcm.length * 2);
  const v = new DataView(buffer);
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); str(8, "WAVE");
  str(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, TARGET_RATE, true); v.setUint32(28, TARGET_RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, "data"); v.setUint32(40, pcm.length * 2, true);
  new Int16Array(buffer, 44).set(pcm);

  const bytes = new Uint8Array(buffer);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + 0x8000)));
  return btoa(bin);
}
