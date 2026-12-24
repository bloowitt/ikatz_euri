// All sound is synthesised, so there are no audio files to load.
let ac, out, timer, beat = 0;
let on = { music: true, fx: true }; // fx: everything but the music, meows included

export function unlock() {
  if (ac) { ac.resume(); return; }
  try { ac = new AudioContext(); } catch { return; }
  out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination);
  timer = setInterval(music, 230);
}
export function setSound(choices) { on = { ...on, ...choices }; }

function tone(f0, f1, dur, type = 'sine', vol = 0.2, delay = 0) {
  if (!ac || ac.state !== 'running') return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, freq, vol = 0.25) {
  if (!ac || ac.state !== 'running') return;
  const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(out); s.start();
}
function meow(base) {
  tone(base, base * 1.55, 0.13, 'sawtooth', 0.06); tone(base * 1.55, base * 0.85, 0.3, 'sawtooth', 0.07, 0.11);
  tone(base * 2, base * 3, 0.13, 'sine', 0.05); tone(base * 3, base * 1.7, 0.3, 'sine', 0.05, 0.11);
}

export function play(type, cat) {
  if (!on.fx) return;
  switch (type) {
    case 'jump': return tone(300, 560, 0.13, 'triangle', 0.16);
    case 'door': noise(0.07, 700, 0.25); return tone(150, 95, 0.16, 'triangle', 0.2);
    case 'push': return noise(0.2, 240, 0.3);
    case 'slam': noise(0.18, 420, 0.6); return tone(110, 55, 0.22, 'triangle', 0.3);
    case 'drop': return tone(430, 230, 0.14, 'triangle', 0.1);
    case 'land': return noise(0.06, 300, 0.12);
    case 'pounce': return noise(0.22, 1300, 0.3);
    case 'smash': noise(0.25, 500, 0.6); return tone(160, 60, 0.2, 'square', 0.08);
    case 'treat': tone(880, 900, 0.07, 'sine', 0.12); return tone(1320, 1330, 0.11, 'sine', 0.12, 0.06);
    case 'can': return [660, 880, 1100, 1320].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.16, i * 0.07));
    case 'boing': return tone(160, 900, 0.32, 'sine', 0.3);
    case 'spray': case 'splash': return noise(0.1, 3500, 0.12);
    case 'hurt': case 'fall': return meow(520);
    case 'grab': noise(0.08, 900, 0.4); return tone(240, 420, 0.12, 'square', 0.06);
    case 'knock': noise(0.12, 600, 0.4); return tone(300, 120, 0.2, 'triangle', 0.2);
    case 'free': return tone(260, 640, 0.18, 'triangle', 0.16);
    case 'clunk': case 'coo': return tone(420, 180, 0.18, 'triangle', 0.22);
    case 'swap': case 'meow': return meow(cat === 'ikatz' ? 620 : 470);
    case 'bed': [330, 440, 550].forEach((f, i) => tone(f, f, 0.35, 'sine', 0.14, i * 0.1)); return;
    case 'win': return [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.26, 'triangle', 0.18, i * 0.12));
    case 'over': return [392, 330, 262].forEach((f, i) => tone(f, f * 0.98, 0.4, 'triangle', 0.18, i * 0.2));
  }
}

// A quiet, wandering tune over four chords.
const CHORDS = [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]];
function music() {
  if (!on.music || document.hidden) return;
  const ch = CHORDS[Math.floor(beat / 16) % 4], hz = n => 196 * 2 ** (n / 12);
  if (beat % 8 === 0) tone(hz(ch[0] - 12), hz(ch[0] - 12), 0.9, 'sine', 0.1);
  if (beat % 2 === 0 || Math.random() < 0.25) {
    const n = ch[Math.floor(Math.random() * 4)] + (Math.random() < 0.4 ? 12 : 0);
    tone(hz(n), hz(n), 0.45, 'triangle', 0.035);
  }
  beat++;
}
