// Âm thanh: toàn bộ hiệu ứng và nhạc nền tổng hợp bằng Web Audio, không cần file âm thanh.
// Hệ thống khác chỉ phát sự kiện bus.emit('sfx', tên) và bus.emit('music', cảnh).
import { bus, gfx } from './core.js?v=210184';

let ac = null, master, sfxBus, musBus, verb, noiseBuf;
export const audio = { muted: false, started: false };
try { audio.muted = localStorage.getItem('talatade_mute') === '1'; } catch (e) { /* bỏ qua */ }

function init() {
  if (ac) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  master = ac.createGain(); master.gain.value = audio.muted ? 0 : 0.8; master.connect(ac.destination);
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(master);
  sfxBus = ac.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(comp);
  musBus = ac.createGain(); musBus.gain.value = 0.42; musBus.connect(comp);
  // vang: xung phản hồi tự tạo
  verb = ac.createConvolver();
  const len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  verb.buffer = ir;
  const vg = ac.createGain(); vg.gain.value = 0.35; verb.connect(vg); vg.connect(comp);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
}

export function unlock() {
  init(); if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  if (!audio.started) { audio.started = true; startMusic(); }
}
addEventListener('keydown', unlock); addEventListener('mousedown', unlock); addEventListener('touchstart', unlock);

export function toggleMute() {
  audio.muted = !audio.muted;
  try { localStorage.setItem('talatade_mute', audio.muted ? '1' : '0'); } catch (e) { /* bỏ qua */ }
  if (master) master.gain.setTargetAtTime(audio.muted ? 0 : 0.8, ac.currentTime, 0.05);
}

// ---------- khối dựng âm ----------
function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function tone(freq, type, t, dur, vol, out, { glide, wet = 0.2, a = 0.005 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
  env(g, t, a, dur, vol); o.connect(g); g.connect(out);
  if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); }
  o.start(t); o.stop(t + a + dur + 0.05);
}
function noise(t, dur, vol, out, { type = 'bandpass', f0 = 1200, f1, q = 1, wet = 0.15, a = 0.005 } = {}) {
  const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t);
  if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ac.createGain(); env(g, t, a, dur, vol);
  s.connect(f); f.connect(g); g.connect(out);
  if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); }
  s.start(t, Math.random() * 0.5); s.stop(t + a + dur + 0.05);
}
// tiếng gảy kiểu đàn tranh: hai dao động tắt nhanh, cao độ hơi trượt xuống
function pluck(freq, t, vol, out, wet = 0.45) {
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(freq * 7, t); f.frequency.exponentialRampToValueAtTime(freq * 1.6, t + 0.9);
  const g = ac.createGain(); env(g, t, 0.004, 1.6, vol);
  for (const [m, ty, v] of [[1, 'triangle', 1], [2, 'sine', 0.35], [3.01, 'sine', 0.12]]) {
    const o = ac.createOscillator(), og = ac.createGain(); og.gain.value = v;
    o.type = ty; o.frequency.setValueAtTime(freq * m * 1.012, t); o.frequency.exponentialRampToValueAtTime(freq * m, t + 0.06);
    o.connect(og); og.connect(f); o.start(t); o.stop(t + 1.7);
  }
  f.connect(g); g.connect(out);
  const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb);
}
function flute(freq, t, dur, vol, out) {
  const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
  o.type = 'sine'; o.frequency.value = freq; lfo.frequency.value = 5.2; lg.gain.value = freq * 0.012;
  lfo.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.12); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); const w = ac.createGain(); w.gain.value = 0.6; g.connect(w); w.connect(verb);
  o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  noise(t, 0.12, vol * 0.25, out, { f0: freq * 3, q: 2, wet: 0 });
}
function drum(t, vol, out, low = 70) {
  tone(low * 2.2, 'sine', t, 0.32, vol, out, { glide: low, wet: 0.25 });
  noise(t, 0.08, vol * 0.4, out, { type: 'lowpass', f0: 900, wet: 0.1 });
}

// ---------- hiệu ứng ----------
const SFX = {
  // phát súng trường (Càn Minh)
  gun(t) { noise(t, 0.09, 0.9, sfxBus, { type: 'highpass', f0: 900, wet: 0.35 }); tone(70, 'square', t, 0.12, 0.35, sfxBus, { glide: 40, wet: 0.2 }); },
  swing(t) { noise(t, 0.16, 0.5, sfxBus, { f0: 600, f1: 3200, q: 1.2 }); },
  hit(t) { tone(160, 'sine', t, 0.14, 0.7, sfxBus, { glide: 60, wet: 0.05 }); noise(t, 0.07, 0.45, sfxBus, { f0: 2400, q: 0.7, wet: 0.05 }); },
  hurt(t) { tone(110, 'sawtooth', t, 0.22, 0.25, sfxBus, { glide: 55, wet: 0.05 }); noise(t, 0.12, 0.35, sfxBus, { type: 'lowpass', f0: 700 }); },
  death(t) { tone(220, 'triangle', t, 0.5, 0.3, sfxBus, { glide: 70 }); noise(t + 0.05, 0.4, 0.25, sfxBus, { type: 'lowpass', f0: 500 }); },
  dash(t) { noise(t, 0.28, 0.55, sfxBus, { f0: 300, f1: 2600, q: 0.8, wet: 0.25 }); },
  parry(t) { [1, 2.76, 5.4].forEach((m, i) => tone(820 * m, 'sine', t, 0.9 - i * 0.2, 0.28 / (i + 1), sfxBus, { wet: 0.5 })); noise(t, 0.05, 0.6, sfxBus, { f0: 5000, q: 0.5 }); },
  heal(t) { [0, 4, 7, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), 'sine', t + i * 0.07, 0.7, 0.16, sfxBus, { wet: 0.7 })); },
  qi1(t) { SFX.qi(t, 1); }, qi2(t) { SFX.qi(t, 1.15); }, qi3(t) { SFX.qi(t, 1.3); },
  qi(t, k = 1) {
    noise(t, 0.35, 0.45, sfxBus, { f0: 900, f1: 5200, q: 1.5, wet: 0.4 });
    [0, 7, 12, 19].forEach((s, i) => tone(660 * k * 2 ** (s / 12), 'sine', t + i * 0.035, 0.45, 0.11, sfxBus, { wet: 0.8 }));
  },
  qihit(t) { tone(1320, 'sine', t, 0.35, 0.12, sfxBus, { wet: 0.8 }); noise(t, 0.18, 0.35, sfxBus, { f0: 3500, q: 1, wet: 0.4 }); tone(140, 'sine', t, 0.12, 0.4, sfxBus, { glide: 70, wet: 0 }); },
  ding(t) { tone(1568, 'sine', t, 0.5, 0.18, sfxBus, { wet: 0.6 }); tone(2093, 'sine', t + 0.09, 0.8, 0.16, sfxBus, { wet: 0.6 }); },
  blip(t) { tone(880, 'triangle', t, 0.05, 0.06, sfxBus, { wet: 0 }); },
  click(t) { tone(1200, 'square', t, 0.03, 0.05, sfxBus, { wet: 0 }); },
  step(t) { noise(t, 0.05, 0.08, sfxBus, { type: 'lowpass', f0: 500 + Math.random() * 300, wet: 0 }); },
  portal(t) { noise(t, 1.2, 0.4, sfxBus, { f0: 200, f1: 4000, q: 3, wet: 0.6, a: 0.4 }); [0, 5, 10, 15, 20].forEach((s, i) => tone(330 * 2 ** (s / 12), 'sine', t + i * 0.12, 0.9, 0.09, sfxBus, { wet: 0.8 })); },
  boss(t) { drum(t, 0.9, sfxBus, 45); drum(t + 0.35, 0.9, sfxBus, 45); tone(73, 'sawtooth', t, 1.4, 0.18, sfxBus, { glide: 55, a: 0.2 }); },
  victory(t) { [0, 2, 4, 7, 9, 12].forEach((s, i) => pluck(392 * 2 ** (s / 12), t + i * 0.11, 0.3, sfxBus)); },
  upgrade(t) { SFX.ding(t); [0, 4, 7, 11, 14].forEach((s, i) => tone(523 * 2 ** (s / 12), 'triangle', t + 0.15 + i * 0.06, 0.6, 0.1, sfxBus, { wet: 0.7 })); },
  punch(t) { noise(t, 0.09, 0.5, sfxBus, { f0: 1800, f1: 600, q: 0.9, wet: 0.1 }); tone(180, 'sine', t, 0.12, 0.55, sfxBus, { glide: 70, wet: 0.05 }); },
  kick(t) { noise(t, 0.2, 0.5, sfxBus, { f0: 500, f1: 2400, q: 1, wet: 0.2 }); tone(120, 'sine', t + 0.05, 0.18, 0.7, sfxBus, { glide: 45, wet: 0.05 }); },
  palm(t) { tone(90, 'sine', t, 0.3, 0.7, sfxBus, { glide: 50, wet: 0.2 }); [0, 7, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), 'triangle', t + i * 0.02, 0.4, 0.08, sfxBus, { wet: 0.7 })); },
  horn(t) { [311, 370].forEach(f => tone(f, 'sawtooth', t, 0.9, 0.12, sfxBus, { wet: 0.2, a: 0.03 })); noise(t + 0.3, 0.7, 0.25, sfxBus, { type: 'lowpass', f0: 300, f1: 1200, wet: 0.1, a: 0.3 }); },
  crash(t) { noise(t, 0.9, 0.9, sfxBus, { type: 'lowpass', f0: 3000, f1: 200, wet: 0.4 }); tone(70, 'sine', t, 0.6, 0.9, sfxBus, { glide: 30, wet: 0.2 }); [1700, 2400, 3100].forEach((f, i) => tone(f, 'square', t + 0.05 + i * 0.04, 0.3, 0.04, sfxBus, { wet: 0.5 })); },
  door(t) { noise(t, 0.5, 0.3, sfxBus, { f0: 400, f1: 250, q: 6, wet: 0.3, a: 0.05 }); tone(140, 'triangle', t + 0.4, 0.2, 0.3, sfxBus, { glide: 90, wet: 0.2 }); },
  choke(t) { tone(95, 'sine', t, 0.25, 0.8, sfxBus, { glide: 55, wet: 0.1 }); noise(t, 0.15, 0.4, sfxBus, { type: 'lowpass', f0: 600, wet: 0 }); },
  soul(t) { noise(t, 1.4, 0.35, sfxBus, { f0: 300, f1: 2600, q: 4, wet: 0.8, a: 0.5 }); [0, 3, 7, 10].forEach((s, i) => tone(220 * 2 ** (s / 12), 'sine', t + i * 0.15, 1.2, 0.08, sfxBus, { wet: 0.9 })); },
  memory(t) { [0, 5, 7, 12, 17].forEach((s, i) => tone(392 * 2 ** (s / 12), 'sine', t + i * 0.09, 1.4, 0.07, sfxBus, { wet: 0.9 })); noise(t, 0.6, 0.3, sfxBus, { f0: 5000, q: 0.6, wet: 0.7, a: 0.2 }); },
  boot(t) { noise(t, 0.8, 0.3, sfxBus, { f0: 200, f1: 6000, q: 2, wet: 0.5, a: 0.3 }); [0, 4, 7, 12, 16, 19].forEach((s, i) => tone(392 * 2 ** (s / 12), 'square', t + 0.3 + i * 0.07, 0.35, 0.05, sfxBus, { wet: 0.6 })); tone(1568, 'sine', t + 0.8, 1.2, 0.15, sfxBus, { wet: 0.7 }); },
  thunder(t) { noise(t, 0.09, 0.9, sfxBus, { f0: 6000, q: 0.5, wet: 0.2 }); noise(t + 0.03, 1.7, 0.95, sfxBus, { type: 'lowpass', f0: 1100, f1: 70, wet: 0.5 }); tone(58, 'sine', t, 1.2, 0.85, sfxBus, { glide: 26, wet: 0.2 }); [0.07, 0.15, 0.26].forEach(d => noise(t + d, 0.05, 0.5, sfxBus, { f0: 2500 + Math.random() * 3500, q: 2, wet: 0.2 })); },
  // trầm và đầm: cho chiêu mở khe hư không
  doom(t) { tone(46, 'sine', t, 1.15, 0.95, sfxBus, { glide: 27, wet: 0.35 }); tone(92, 'triangle', t, 0.55, 0.4, sfxBus, { glide: 38, wet: 0.25 }); noise(t, 0.75, 0.6, sfxBus, { type: 'lowpass', f0: 430, f1: 90, wet: 0.35, a: 0.02 }); },
  thud(t) { tone(80, 'sine', t, 0.3, 0.8, sfxBus, { glide: 40, wet: 0.1 }); noise(t, 0.2, 0.5, sfxBus, { type: 'lowpass', f0: 500, wet: 0.05 }); },
  pop(t) { tone(660, 'triangle', t, 0.12, 0.12, sfxBus, { glide: 990, wet: 0.2 }); },
  enemyswing(t) { noise(t, 0.14, 0.32, sfxBus, { f0: 400, f1: 1800, q: 1 }); },
};

// âm thanh ElevenLabs (nếu có file assets/sfx/<tên>.mp3 thì dùng thay cho âm tổng hợp)
// nhạc nền dạng file (soạn sẵn): main cho đi lại/cốt truyện, battle cho trận lớn & boss
const BGM_OF = { title: 'bgm_main', city: 'bgm_main', matinh: 'bgm_main', vanson: 'bgm_main', phong: 'bgm_main', boss: 'bgm_battle' };
let bgmCur = null, bgmNode = null;
function playBgm(m) {
  const want = BGM_OF[m] || null;
  if (want === bgmCur && bgmNode) return; bgmCur = want;
  if (bgmNode) { const o = bgmNode; o.g.gain.setTargetAtTime(0, ac.currentTime, 0.7); setTimeout(() => { try { o.s.stop(); } catch (e) {} }, 3000); bgmNode = null; }
  if (!want || !bufs[want]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[want]; s.loop = true; s.loopStart = 0.05; s.loopEnd = s.buffer.duration - 0.03;
  g.gain.value = 0; s.connect(g); g.connect(musBus); s.start(); g.gain.setTargetAtTime(want === 'bgm_battle' ? 0.62 : 0.55, ac.currentTime, 1.2); bgmNode = { s, g };
}
const fileMusic = () => !!(bgmNode && BGM_OF[mood]);
const FILE_SFX = { hgkc: ['hgkc'], heal: ['heal'], dash: ['dash'], parry: ['parry'], soul: ['soul'], palm: ['palm', 'palm_2'], punch: ['palm_2'], kick: ['palm'], swing: ['swing', 'swing_2'], enemyswing: ['swing_2'], phoenix: ['phoenix'], lotus: ['lotus'], ice: ['ice'], crash: ['crash', 'crash_2'], ding: ['ding'], hurt: ['hurt', 'hurt_2'], upgrade: ['upgrade'], death: ['death'], qi3: ['hgkc'] };
const bufs = {}; let filesLoaded = false;
function loadFiles() {
  if (filesLoaded || !ac) return; filesLoaded = true;
  const all = new Set(Object.values(FILE_SFX).flat().concat(['battle', 'bgm_main', 'bgm_battle']));
  for (const n of all) fetch('assets/sfx/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && ac.decodeAudioData(b)).then(buf => { if (buf) { bufs[n] = buf; if (n.startsWith('bgm_') && audio.started && BGM_OF[mood] === n) { playBgm(mood); setDrone(); } } }).catch(() => {});
}
const lastPlay = {};
function playBuf(name) {
  const list = (FILE_SFX[name] || []).filter(n => bufs[n]); if (!list.length) return false;
  const now = ac.currentTime; if (lastPlay[name] && now - lastPlay[name] < 0.045) return true; lastPlay[name] = now;
  const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 0.75; s.buffer = bufs[list[Math.floor(Math.random() * list.length)]]; s.playbackRate.value = 0.94 + Math.random() * 0.12; s.connect(g); g.connect(sfxBus); s.start(); return true;
}
// tiếng chiến trường nền (lặp) cho các trận đại chiến
let amb = null;
export function battleAmbience(on) {
  if (!ac) return; loadFiles();
  if (on && !amb && bufs.battle) { const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 0; s.buffer = bufs.battle; s.loop = true; s.connect(g); g.connect(sfxBus); s.start(); g.gain.setTargetAtTime(0.45, ac.currentTime, 0.8); amb = { s, g }; }
  else if (!on && amb) { const a = amb; amb = null; a.g.gain.setTargetAtTime(0, ac.currentTime, 0.6); setTimeout(() => { try { a.s.stop(); } catch (e) {} }, 2500); }
}
bus.on('ambience', on => battleAmbience(on));
// đông người: cùng một tiếng không chồng nhau trong tích tắc, và mỗi 0,4 giây chỉ phát một số tiếng — mỗi tiếng là cả chục nút âm thanh, dồn lại làm rè và khựng máy
const LASTS = {}; let WIN = [];
bus.on('sfx', name => { if (globalThis.__silent || (globalThis.__sfxQuiet && Math.random() < 0.72)) return;
  if (!ac || audio.muted || ac.state !== 'running') return;
  const now = performance.now(); if (now - (LASTS[name] || -1e9) < (gfx.war ? 95 : 40)) return;
  if (gfx.war) { const q = !!globalThis.__sfxQuiet, cap = q ? (gfx.touch ? 3 : 5) : gfx.touch ? 6 : 11; WIN = WIN.filter(w => now - w[0] < 400); let n = 0; for (const w of WIN) if (w[1] === q) n++; if (n >= cap) return; WIN.push([now, q]); } LASTS[name] = now;   // tiếng chiêu của mình tính riêng, không bị tiếng người khác lấn mất
  loadFiles(); if (playBuf(name)) return;
  const f = SFX[name]; if (f) f(ac.currentTime + 0.005);
});

// ---------- nhạc nền tạo theo luật, đổi theo cảnh ----------
const MOODS = {
  city: { bpm: 96, root: 220.0, scale: [0, 2, 4, 7, 9], drone: [0, 7], density: 0.4, flute: 0, drum: 0.4 },
  silence: { bpm: 50, root: 110.0, scale: [0, 3, 5, 7, 10], drone: [0, 7], density: 0.12, flute: 0, drum: 0 },
  phong: { bpm: 60, root: 146.83, scale: [0, 1, 5, 7, 8], drone: [0, 7], density: 0.28, flute: 0.15, drum: 0 },
  title: { bpm: 64, root: 146.83, scale: [0, 3, 5, 7, 10], drone: [0, 7], density: 0.35, flute: 0.25, drum: 0 },
  matinh: { bpm: 72, root: 164.81, scale: [0, 3, 5, 7, 10], drone: [0, 7], density: 0.5, flute: 0.2, drum: 0.3 },
  vanson: { bpm: 92, root: 196.0, scale: [0, 2, 4, 7, 9], drone: [0, 7], density: 0.65, flute: 0.35, drum: 0.5 },
  boss: { bpm: 132, root: 110.0, scale: [0, 3, 5, 7, 10], drone: [0, 1], density: 0.8, flute: 0, drum: 1 },
};
let mood = 'title', nextBeat = 0, beat = 0, motif = [], droneNodes = [], timer = null;

function makeMotif(m) {
  // một mô-típ 16 nhịp, lặp lại có biến tấu để nghe ra giai điệu
  const out = []; let deg = 2;
  for (let i = 0; i < 16; i++) {
    if (Math.random() < m.density) { deg = Math.max(0, Math.min(9, deg + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); out.push(deg); } else out.push(null);
  }
  return out;
}
function noteFreq(m, deg) { const oct = Math.floor(deg / 5), s = m.scale[deg % 5] + 12 * oct; return m.root * 2 ** (s / 12); }

function setDrone() {
  droneNodes.forEach(n => { try { n.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.6); n.o.stop(ac.currentTime + 3); } catch (e) { /* bỏ qua */ } });
  droneNodes = [];
  const m = MOODS[mood]; if (fileMusic()) return;
  for (const s of m.drone) for (const det of [-4, 4]) {
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = m.root / 2 * 2 ** (s / 12); o.detune.value = det;
    f.type = 'lowpass'; f.frequency.value = mood === 'boss' ? 420 : 300;
    g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.setTargetAtTime(mood === 'boss' ? 0.05 : 0.035, ac.currentTime, 1.5);
    o.connect(f); f.connect(g); g.connect(musBus); const w = ac.createGain(); w.gain.value = 0.5; g.connect(w); w.connect(verb);
    o.start(); droneNodes.push({ o, g });
  }
}

function schedule() {
  if (!ac || ac.state !== 'running') return;
  if (fileMusic()) { nextBeat = Math.max(nextBeat, ac.currentTime); return; }
  const m = MOODS[mood], spb = 60 / m.bpm / 2; // nốt móc đơn
  while (nextBeat < ac.currentTime + 0.25) {
    const i = beat % 16, bar = Math.floor(beat / 16);
    let deg = motif[i];
    if (deg != null && bar % 4 === 3 && Math.random() < 0.4) deg = Math.max(0, deg + (Math.random() < 0.5 ? -1 : 1));
    if (deg != null) pluck(noteFreq(m, deg), nextBeat, 0.16, musBus);
    if (i === 0 && bar % 2 === 0) pluck(noteFreq(m, 0) / 2, nextBeat, 0.14, musBus, 0.6);
    if (m.flute && i === 0 && bar % 4 === 2 && Math.random() < m.flute * 2) flute(noteFreq(m, 5 + Math.floor(Math.random() * 4)), nextBeat, spb * 6, 0.05, musBus);
    if (m.drum) {
      if (i % 8 === 0) drum(nextBeat, 0.32 * m.drum, musBus, mood === 'boss' ? 50 : 65);
      if (mood === 'boss' && i % 4 === 2) drum(nextBeat, 0.18, musBus, 80);
      if (i % 4 === 2 && m.drum < 1) noise(nextBeat, 0.04, 0.05 * m.drum, musBus, { f0: 6000, q: 0.8, wet: 0.2 });
    }
    if (beat % 64 === 63) motif = makeMotif(m);
    nextBeat += spb; beat++;
  }
}

function startMusic() {
  if (!ac) return;
  loadFiles(); motif = makeMotif(MOODS[mood]); nextBeat = ac.currentTime + 0.1; beat = 0; playBgm(mood); setDrone();
  if (!timer) timer = setInterval(schedule, 90);
}
bus.on('music', name => {
  if (!MOODS[name] || name === mood) return;
  mood = name;
  if (ac && audio.started) { motif = makeMotif(MOODS[mood]); beat = 0; playBgm(mood); setDrone(); }
});
