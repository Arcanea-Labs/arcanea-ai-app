// Original stereo score. Node + ffmpeg, run from the repository root.
// One 24-second circular movement per room and a 48-second concert arrangement.
const fs = require("node:fs"),
  { execFileSync } = require("node:child_process");
const out = "apps/web/public/exhibitions/hope-2126/bridge/";
const sr = 44100,
  length = sr * 24,
  piece = new Float32Array(sr * 2 * 48);
const tau = 2 * Math.PI;
let state = 2126;
function random() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
}
const wrap = (t, l) => ((t % l) + l) % l;
const wave = (t) => Math.sin(tau * t);
function finish(buf, path) {
  const data = Buffer.alloc(buf.length * 2);
  let peak = 0;
  for (const v of buf) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < buf.length; i++)
    data.writeInt16LE(
      Math.round(24100 * Math.tanh((buf[i] * 1.4) / peak)),
      i * 2,
    );
  execFileSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "s16le",
      "-ar",
      String(sr),
      "-ac",
      "2",
      "-i",
      "pipe:0",
      "-c:a",
      "libmp3lame",
      "-b:a",
      path.includes("score") ? "160k" : "80k",
      "-map_metadata",
      "-1",
      path,
    ],
    { input: data },
  );
}
const note = (n) => 440 * 2 ** ((n - 69) / 12);
for (let room = 0; room < 4; room++) {
  const samples = new Float32Array(length * 2);
  function add(index, val, pan) {
    const k = 2 * wrap(index, length);
    samples[k] += val * (1 - pan);
    samples[k + 1] += val * (1 + pan);
  }
  function voice(
    at,
    dur,
    f,
    gain,
    pan,
    attack,
    decay,
    drift = 0,
    vibrato = 0.024,
  ) {
    for (let j = 0; j < dur * sr; j++) {
      const t = j / sr,
        env =
          (1 - Math.exp(-t / attack)) *
          Math.exp(-t / decay) *
          Math.min(1, (dur - t) / 0.8);
      const v =
        wave(f * t + (drift * t * t) / 2 + vibrato * wave(t * 0.26)) *
        env *
        gain;
      add(Math.round(at * sr) + j, v, pan);
    }
  }
  function hit(at, m, gain, pan, hard = 0) {
    const f = note(m);
    for (const [k, h, d] of [
      [1, 1, 3.8],
      [2.003, 0.39, 1.9],
      [2.99, 0.18, 1.3],
      [4.12, 0.07, 0.6],
      [5.29, 0.042, 0.21],
    ]) {
      voice(
        at,
        8,
        f * k,
        h * gain,
        pan,
        0.009 + hard * 0.17,
        d * (1 - hard * 0.44),
      );
      voice(at + 0.27, 8, f * k, h * gain * 0.21, -pan, 0.16, d);
      voice(at + 0.63, 8, f * k, h * gain * 0.11, pan * 0.4, 0.26, d);
    }
  }
  // Filtered sea air and pier reflections.
  for (let c = 0; c < 2; c++) {
    let bass = 0,
      mid = 0,
      top = 0;
    for (let j = 0; j < length; j++) {
      const t = j / sr,
        u = random() - 0.5;
      bass += 0.014 * (u - bass);
      mid += 0.075 * (u - mid);
      top += 0.31 * (u - top);
      const surf =
        0.58 + 0.27 * wave(t / 6 + c * 0.05) + 0.13 * wave(t / 4 + c * 0.08);
      samples[2 * j + c] +=
        (0.31 * (mid - bass) + (room === 1 ? 0.121 : 0.032) * (top - mid)) *
        surf *
        Math.min(1, t * 20, (24 - t) * 20);
    }
  }
  const chords = [
    [
      [38, 45, 52, 57],
      [34, 41, 50, 53],
      [41, 48, 55, 57],
      [36, 43, 50, 52],
    ],
    [
      [34, 41, 48, 53],
      [38, 45, 53, 60],
      [31, 38, 48, 53],
      [36, 43, 48, 52],
    ],
    [
      [33, 40, 47, 52],
      [29, 36, 45, 52],
      [36, 43, 50, 55],
      [31, 38, 45, 50],
    ],
    [
      [38, 45, 52, 57],
      [41, 48, 55, 60],
      [36, 43, 52, 55],
      [38, 45, 52, 59],
    ],
  ][room];
  for (let k = 0; k < 4; k++)
    chords[k].forEach((m, j) => {
      const f = note(m),
        p = (j - 1.6) * 0.23;
      for (const [ratio, amp] of [
        [1, 0.107],
        [1.002, 0.048],
        [2, 0.022],
        [3, 0.008],
      ])
        voice(
          k * 6 - 1 + j * 0.21,
          10,
          f * ratio,
          amp * (1 - j * 0.12),
          p,
          1.6,
          6,
          0,
          0.092,
        );
    });
  if (room === 0)
    for (let k = 0; k < 2; k++) {
      hit(0.46 + k * 12, 62, 0.115, -0.28);
      voice(0.51 + k * 12, 9, note(62) + 1.4, 0.064, 0.24, 0.02, 3);
      hit(4.5 + k * 12, 69, 0.034, 0.33);
      hit(7.5 + k * 12, 64, 0.061, -0.12, 0.2);
      voice(1 + k * 12, 8, 121, 0.09, 0.13, 1.8, 4, -3, 0.85);
    }
  if (room === 1) {
    for (let j = 0; j < 16; j++) {
      let t = j * 1.5 + (j % 4) * 0.06;
      voice(t, 0.7, 142, 0.15, -0.3, 0.019, 0.19, -54);
      voice(t + 0.31, 0.35, 409, 0.043, 0.4, 0.009, 0.05, -45);
    }
    [65, 62, 60, 57, 58, 60, 62, 55].forEach((m, j) =>
      hit(0.33 + j * 3, m, 0.083, 0.32 * wave(j / 5), 0.44),
    );
    for (let j = 0; j < 300; j++)
      voice(
        random() * 24,
        0.23,
        900 + random() * 3300,
        0.055,
        random() - 0.5,
        0.002,
        0.048,
        1600,
      );
  }
  if (room === 2) {
    [69, 76, 71, 64, 67, 62].forEach((m, j) => {
      hit(0.67 + j * 4, m, 0.076, 0.31 * wave(j / 3));
      voice(0.9 + j * 4, 7, note(m - 12), 0.065, -0.25, 1.1, 3.7, -0.035, 0.13);
    });
  }
  if (room === 3) {
    [62, 69, 76, 81, 77, 74, 72, 69, 67, 64, 62, 69, 76, 74].forEach((m, j) =>
      hit(
        0.25 + [0, 1.5, 2.25, 3, 5, 6, 9, 10, 12, 13.5, 15, 16.5, 18, 19.5][j],
        m,
        0.067,
        0.4 * wave(j / 5),
        0.1,
      ),
    );
    voice(2, 12, 167, 0.092, -0.3, 1.8, 6, -5, 1.35);
    voice(11, 10, 101, 0.115, 0.38, 1.3, 6, 2.8, 0.7);
  }
  // Short, cross-fed reflections keep movement without discontinuous loop tails.
  for (const ms of [159, 313, 527, 797]) {
    const src = samples.slice(),
      offset = Math.round((sr * ms) / 1000);
    for (let j = 0; j < length; j++)
      for (let c = 0; c < 2; c++)
        samples[2 * j + c] += 0.115 * src[2 * wrap(j - offset, length) + 1 - c];
  }
  for (let j = -sr; j < 13 * sr; j++) {
    let k = room * 12 * sr + j;
    if (k < 0 || k >= 48 * sr) continue;
    const mix = Math.min(
      1,
      0.5 + j / sr / 2,
      0.5 + (12 * sr - j) / sr / 2,
      (k / sr) * 2,
      (48 * sr - k) / sr / 2.5,
    );
    for (let c = 0; c < 2; c++)
      piece[k * 2 + c] += samples[2 * wrap(j, length) + c] * mix;
  }
  finish(samples, out + "room-" + (room + 1) + ".mp3");
}
finish(piece, "score.mp3");
