/**
 * What a microphone really delivered, from the sound itself. Used by the test
 * page (index.html) in the browser and by its tests in Node, so it touches
 * neither the screen nor a file.
 *
 * The tilawa coach needs a voice that stands clear of the room, is not cut off
 * at the top, has no holes in it, and reaches high enough that it was not
 * squeezed to phone-call quality.
 */

/** What counts as good enough for the coach. First guesses, to be moved by what the real iPad shows. */
export const ENOUGH = { aboveRoomDb: 20, topHz: 4000, clippedShare: 0.001, holes: 0 };

const db = (x) => 20 * Math.log10(Math.max(x, 1e-6));
const FFT = 2048;

/** Power in each frequency step of one frame (Hann window, plain radix-2 FFT). */
function power(samples, from) {
  const re = new Float64Array(FFT);
  const im = new Float64Array(FFT);
  for (let i = 0, j = 0; i < FFT; i += 1) {
    re[j] = samples[from + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / FFT));
    let bit = FFT >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
  }
  for (let size = 2; size <= FFT; size *= 2) {
    for (let start = 0; start < FFT; start += size) {
      for (let k = 0; k < size / 2; k += 1) {
        const angle = (-2 * Math.PI * k) / size;
        const a = start + k;
        const b = a + size / 2;
        const tr = re[b] * Math.cos(angle) - im[b] * Math.sin(angle);
        const ti = re[b] * Math.sin(angle) + im[b] * Math.cos(angle);
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
  return Array.from({ length: FFT / 2 }, (_, i) => re[i] ** 2 + im[i] ** 2);
}

/** `samples` is one channel, −1 to 1. */
export function measure(samples, rate) {
  const step = Math.round(rate * 0.05);
  const levels = [];
  for (let at = 0; at + step <= samples.length; at += step) {
    let sum = 0;
    for (let i = at; i < at + step; i += 1) sum += samples[i] ** 2;
    levels.push({ at, level: Math.sqrt(sum / step) });
  }
  const sorted = [...levels].sort((a, b) => a.level - b.level);
  const pick = (share) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))]?.level ?? 0;
  const roomDb = db(pick(0.1));
  const voiceDb = db(pick(0.9));

  let clipped = 0;
  let holes = 0;
  let zeros = 0;
  const holeLength = rate * 0.005;
  // A hole is 5 ms or more of exact silence with sound on both sides of it.
  let heard = false;
  for (const s of samples) {
    if (Math.abs(s) >= 0.999) clipped += 1;
    if (s === 0) zeros += 1;
    else {
      if (heard && zeros >= holeLength) holes += 1;
      zeros = 0;
      heard = true;
    }
  }

  // The highest pitch the voice reaches: loud moments against quiet ones, in steps of 250 Hz.
  const fits = sorted.filter((l) => l.at + FFT <= samples.length);
  const mean = (frames) => {
    const total = new Float64Array(FFT / 2);
    for (const f of frames) power(samples, f.at).forEach((p, i) => (total[i] += p / frames.length));
    return total;
  };
  const few = Math.max(1, Math.min(20, Math.floor(fits.length * 0.2)));
  let topHz = 0;
  if (fits.length) {
    const quiet = mean(fits.slice(0, few));
    const loud = mean(fits.slice(-few));
    const wide = Math.max(1, Math.round((250 * FFT) / rate));
    for (let i = 0; i + wide <= FFT / 2; i += wide) {
      const sum = (from) => from.slice(i, i + wide).reduce((a, b) => a + b, 0) / wide;
      if (sum(loud) > 4 * sum(quiet) + 1e-6) topHz = Math.round(((i + wide) * rate) / FFT);
    }
  }
  return { seconds: samples.length / rate, rate, roomDb, voiceDb, aboveRoomDb: voiceDb - roomDb, clippedShare: clipped / Math.max(1, samples.length), holes, topHz };
}

/** The problems in plain words; an empty list means good enough. */
export function problems(m) {
  const out = [];
  if (m.voiceDb < -60) return ["Almost nothing was heard. Is the microphone allowed, and not covered?"];
  if (m.aboveRoomDb < ENOUGH.aboveRoomDb) out.push("The voice does not stand clear of the room. Try a quieter place, or closer.");
  if (m.clippedShare > ENOUGH.clippedShare) out.push("The loud parts were cut off. Try a little further away.");
  if (m.holes > ENOUGH.holes) out.push("The sound has holes in it.");
  if (m.topHz < ENOUGH.topHz) out.push("The sound is as thin as a phone call.");
  return out;
}

/** One channel as a WAV file, 16 bits, at the rate it arrived. Nothing is squeezed. */
export function toWav(samples, rate) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return view.buffer;
}
