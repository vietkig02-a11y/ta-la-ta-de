// ============================================================
// BỘ ÂM THANH BAN ĐẦU (bản Online): tiếng và nhạc như lúc game mới có, sfx.js nhận sự kiện rồi gọi vào đây
//  · Tiếng: vài tiếng là tệp thu sẵn (assets/sfx/*.mp3), còn lại dựng bằng Web Audio; tệp nào được gọi tới mới tải
//  · Nhạc: bgm_main là bài mặc định, bgm_battle lúc độ kiếp, bản Online đổi bài theo bản đồ (olam.js gọi gocNhac kèm tên bài); tệp chưa về thì nhạc tự tạo chơi tạm
//  · Các nơi trong game đã đổi sang tên tiếng mới: bảng TEN dịch tên mới về đúng tiếng từng phát ở chỗ đó ngày trước, trống là chỗ ngày trước không có tiếng
// ============================================================
import { KIN } from './hk.js?v=686640';
import { gfx } from './core.js?v=686640';
import { amTat, loaiTieng } from './olamloai.js?v=686640';

let ac = null, sfxBus, musBus, verb, noiseBuf, chay = false;
export const MOC = { kiep: null, trung: null, co: null, dangKiep: null };   // olamkiep.js gắn vào: tiếng riêng lúc độ kiếp · tiếng nhân vật nữ trúng đòn · có đang độ kiếp không
export const amNguon = () => ac && chay ? { ac, bus: sfxBus, mus: musBus, verb, bufs, tai, bo: n => { delete bufs[n]; delete dangTai[n]; } } : null;
const VAN = { s: 0.9, m: 0.42 };
export function gocMo(a, ra, vS, vM) {
  if (!ac) {
    ac = a; const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(ra); sfxBus = ac.createGain(); sfxBus.connect(comp); musBus = ac.createGain(); musBus.connect(comp);
    verb = ac.createConvolver(); const len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }   // vang: xung phản hồi tự tạo
    verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.35; verb.connect(vg); vg.connect(comp); noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  gocAm(vS, vM); if (!chay) { chay = true; bgmCam = camNhac(); motif = makeMotif(MOODS[mood]); nextBeat = ac.currentTime + 0.1; beat = 0; playBgm(mood); setDrone(); setInterval(schedule, 90); }
}
export function gocAm(vS, vM) { if (!ac) return; sfxBus.gain.setTargetAtTime(VAN.s * vS, ac.currentTime, 0.05); musBus.gain.setTargetAtTime(VAN.m * vM, ac.currentTime, 0.05); }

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
  crash(t) { noise(t, 0.9, 0.9, sfxBus, { type: 'lowpass', f0: 3000, f1: 200, wet: 0.4 }); tone(70, 'sine', t, 0.6, 0.9, sfxBus, { glide: 30, wet: 0.2 }); [1700, 2400, 3100].forEach((f, i) => tone(f, 'square', t + 0.05 + i * 0.04, 0.3, 0.04, sfxBus, { wet: 0.5 })); },
  door(t) { noise(t, 0.5, 0.3, sfxBus, { f0: 400, f1: 250, q: 6, wet: 0.3, a: 0.05 }); tone(140, 'triangle', t + 0.4, 0.2, 0.3, sfxBus, { glide: 90, wet: 0.2 }); },
  soul(t) { noise(t, 1.4, 0.35, sfxBus, { f0: 300, f1: 2600, q: 4, wet: 0.8, a: 0.5 }); [0, 3, 7, 10].forEach((s, i) => tone(220 * 2 ** (s / 12), 'sine', t + i * 0.15, 1.2, 0.08, sfxBus, { wet: 0.9 })); },
  memory(t) { [0, 5, 7, 12, 17].forEach((s, i) => tone(392 * 2 ** (s / 12), 'sine', t + i * 0.09, 1.4, 0.07, sfxBus, { wet: 0.9 })); noise(t, 0.6, 0.3, sfxBus, { f0: 5000, q: 0.6, wet: 0.7, a: 0.2 }); },
  thunder(t) { noise(t, 0.09, 0.9, sfxBus, { f0: 6000, q: 0.5, wet: 0.2 }); noise(t + 0.03, 1.7, 0.95, sfxBus, { type: 'lowpass', f0: 1100, f1: 70, wet: 0.5 }); tone(58, 'sine', t, 1.2, 0.85, sfxBus, { glide: 26, wet: 0.2 }); [0.07, 0.15, 0.26].forEach(d => noise(t + d, 0.05, 0.5, sfxBus, { f0: 2500 + Math.random() * 3500, q: 2, wet: 0.2 })); },
  // trầm và đầm: cho chiêu mở khe hư không
  doom(t) { tone(46, 'sine', t, 1.15, 0.95, sfxBus, { glide: 27, wet: 0.35 }); tone(92, 'triangle', t, 0.55, 0.4, sfxBus, { glide: 38, wet: 0.25 }); noise(t, 0.75, 0.6, sfxBus, { type: 'lowpass', f0: 430, f1: 90, wet: 0.35, a: 0.02 }); },
  thud(t) { tone(80, 'sine', t, 0.3, 0.8, sfxBus, { glide: 40, wet: 0.1 }); noise(t, 0.2, 0.5, sfxBus, { type: 'lowpass', f0: 500, wet: 0.05 }); },
  pop(t) { tone(660, 'triangle', t, 0.12, 0.12, sfxBus, { glide: 990, wet: 0.2 }); },
  enemyswing(t) { noise(t, 0.14, 0.32, sfxBus, { f0: 400, f1: 1800, q: 1 }); },
};


// ---------- tiếng thu sẵn ----------
const TEP = { hgkc: ['hgkc'], heal: ['heal'], dash: ['dash'], parry: ['parry'], soul: ['soul'], palm: ['palm', 'palm_2'], punch: ['palm_2'], kick: ['palm'], swing: ['swing', 'swing_2'], enemyswing: ['swing_2'], phoenix: ['phoenix'], lotus: ['lotus'], ice: ['ice'], crash: ['crash', 'crash_2'], ding: ['ding'], hurt: ['hurt', 'hurt_2'], upgrade: ['upgrade'], death: ['death'], qi3: ['hgkc'] };
const bufs = {}, dangTai = {}, lastPlay = {};
const tai = n => dangTai[n] || (dangTai[n] = fetch('assets/sfx/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => new Promise((ok, no) => { const h = ac.decodeAudioData(b, ok, no); if (h && h.catch) h.catch(() => {}); })).then(b => { bufs[n] = b; return b; }).catch(() => { setTimeout(() => { delete dangTai[n]; }, 15000); }));
// phát tệp thu sẵn: tệp chưa về thì xin tải rồi để tiếng tự dựng kêu thay lần này
function playBuf(name) {
  const L = TEP[name]; if (!L) return false; const co = L.filter(n => bufs[n]); for (const n of L) if (!bufs[n]) tai(n); if (!co.length) return false;
  const now = ac.currentTime; if (lastPlay[name] && now - lastPlay[name] < 0.045) return true; lastPlay[name] = now;
  const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 0.75; s.buffer = bufs[co[Math.floor(Math.random() * co.length)]]; s.playbackRate.value = 0.94 + Math.random() * 0.12; s.connect(g); g.connect(sfxBus); s.start(); return true;
}
// ---------- tên mới → tiếng ngày trước ----------
const TEN = { ui_mo: '', ui_dong: '', ui_cham: 'click', ui_bao: 'ding', ui_loi: 'hurt', ui_chat: 'ding', bac: 'ding', tien_thach: 'upgrade', nhat: 'pop', nhat_hiem: 'upgrade', roi_do: 'ding', roi_hang: 'crash', mac_do: 'ding', ruong: 'upgrade', nv_nhan: 'ding', nv_xong: 'upgrade', hoc_chieu: 'upgrade', len_cap: 'upgrade', thang: 'upgrade', thua: 'death', chet: 'death',
  cuong_ok: 'upgrade', cuong_hong: 'hurt', ngoc_ok: 'upgrade', phu_ok: 'upgrade', bua: 'qihit', uong_thuoc: 'ding', hoi_mau: 'ding', hoi_sinh: 'upgrade', dich_chuyen: 'soul', cong: 'soul', phap_bao: 'soul', ngu_hanh: 'boss', cot_sang: 'boss', dot_pha_ok: 'upgrade', boss_gam: 'boss', boss_dap: 'crash', boss_canh: 'boss', cuop: 'boss', bia_mo: 'soul', buff_chinh: 'soul', buff_ma: 'soul',
  vung: 'swing', trung: 'hit', bidanh: 'hurt', quyen_trung: 'hit', ne: '', phandon: 'parry', luot: 'dash', sao_ban: 'swing', ma_ban: 'hgkc', hac: 'dash', phuong_keu: 'dash', su_tu: 'dash', rong_gam: 'dash', ho_ly: 'dash', ky_lan: 'dash', con_bang: 'dash', kiem_vung: 'swing', bo: 'pop', lua: 'pop', lac_da: 'pop' };
// đông người: cùng một tiếng không chồng nhau trong tích tắc, và mỗi 0,4 giây chỉ phát một số tiếng
const LASTS = {}; let WIN = [];
export function gocTieng(o) {
  if (!ac || !chay || ac.state !== 'running') return; const loai = MOC.dangKiep && MOC.dangKiep() ? 'kiep' : loaiTieng(o), im = !o.thu && amTat(loai);   // loại tiếng người chơi đã tắt (thu: kêu thử trong bảng Âm thanh)
  if (MOC.trung && (o.n === 'bidanh' || o.n === 'trung') && (o.thu || (!amTat('dau') && !(im && loai === 'khac')))) MOC.trung(o); if (im) return; if (MOC.kiep && MOC.kiep(o)) return; let name = o.n === 'va' ? o.k : o.n === 'chieu' ? (o.s && o.s.t === 'proj' ? 'hgkc' : 'soul') : TEN[o.n] ?? o.n; if (!name) return;
  if (KIN.__sfxQuiet && Math.random() < 0.72) return; const by = o.by; if ((name === 'hit' || name === 'swing') && by && !by.isPlayer && !(o.tg && o.tg.isPlayer) && Math.random() < 0.75) return;   // người khác đánh nhau: thưa tiếng
  const now = performance.now(); if (now - (LASTS[name] || -1e9) < (gfx.war ? 95 : 40)) return;
  if (gfx.war) { const q = !!KIN.__sfxQuiet, cap = q ? (gfx.touch ? 3 : 5) : gfx.touch ? 6 : 11; WIN = WIN.filter(w => now - w[0] < 400); let n = 0; for (const w of WIN) if (w[1] === q) n++; if (n >= cap) return; WIN.push([now, q]); } LASTS[name] = now;
  if (MOC.co && MOC.co(o)) return; if (KIN.__amLog) KIN.__amLog.push(name); if (playBuf(name)) return; const f = SFX[name]; if (f) f(ac.currentTime + 0.005);
}

// ---------- nhạc ----------
const BGM_OF = { title: 'bgm_main', boss: 'bgm_battle' }; let bgmCur = null, bgmNode = null, baiRieng = null;   // baiRieng: bài của bản đồ đang đứng (olam.js), thay cho bgm_main
let bgmLui = 1;   // cảnh có nhạc riêng (độ kiếp) thì nhạc nền lùi xuống: 0 = im hẳn, 1 = như thường
export function nhacLui(v) { if (v === bgmLui) return; bgmLui = v; if (!ac) return; if (bgmNode) bgmNode.g.gain.setTargetAtTime(0.55 * v, ac.currentTime, v < 1 ? 0.25 : 1.2); else if (chay) setDrone(); }
let baiNay = '', baiCu = '', loaiNay = 'n_dau', bgmCam = false, epBai = false;   // loaiNay: loại nhạc của nơi đang đứng (olamloai.js) · bgmCam: loại nhạc của nơi này đang bị tắt nên không tải, không phát · epBai: đang nghe thử, kêu dù loại đó đang tắt
const camNhac = () => !epBai && amTat(loaiNay);
export const nhacDang = () => bgmNode ? [bgmNode.n, loaiNay] : ['', ''];   // bài và loại nhạc đang kêu
function playBgm(m) {
  if (bgmCam) { if (bgmNode) { const o = bgmNode; o.g.gain.setTargetAtTime(0, ac.currentTime, 0.25); setTimeout(() => { try { o.s.stop(); } catch (e) { /* bỏ qua */ } }, 1600); bgmNode = null; } bgmCur = null; return; }
  const want = (m !== 'boss' && baiRieng) || BGM_OF[m] || 'bgm_main'; bgmCur = want; if (bgmNode && bgmNode.n === want) return;
  if (!bufs[want]) { tai(want).then(b => { if (b && chay && bgmCur === want) { playBgm(mood); setDrone(); } }); return; }   // bài mới chưa về: bài đang chơi cứ chơi tiếp
  if (bgmNode) { const o = bgmNode; o.g.gain.setTargetAtTime(0, ac.currentTime, 0.7); setTimeout(() => { try { o.s.stop(); } catch (e) { /* bỏ qua */ } }, 3000); bgmNode = null; }
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[want]; s.loop = true; s.loopStart = 0.05; s.loopEnd = s.buffer.duration - 0.03; g.gain.value = 0; s.connect(g); g.connect(musBus); s.start(); g.gain.setTargetAtTime(0.55 * bgmLui, ac.currentTime, 1.2); bgmNode = { s, g, n: want };
  if (want !== baiNay) { baiCu = baiNay; baiNay = want; } for (const n in bufs) if (n.startsWith('bgm_') && n !== baiNay && n !== baiCu) { delete bufs[n]; delete dangTai[n]; }   // mỗi bài giải nén nặng chừng 30 MB: chỉ giữ bài đang kêu và bài trước đó
}
const fileMusic = () => !!bgmNode || bgmLui < 1 || bgmCam;   // đang lùi hay đang tắt nhạc thì nhạc tự tạo cũng nghỉ
const MOODS = {
  title: { bpm: 64, root: 146.83, scale: [0, 3, 5, 7, 10], drone: [0, 7], density: 0.35, flute: 0.25, drum: 0 },
  boss: { bpm: 132, root: 110.0, scale: [0, 3, 5, 7, 10], drone: [0, 1], density: 0.8, flute: 0, drum: 1 },
};
let mood = 'title', nextBeat = 0, beat = 0, motif = [], droneNodes = [];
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

// m: 'kiep' | cảnh thường · bai: tên tệp nhạc riêng của nơi đang đứng (không có thì bgm_main) · loai: loại nhạc để bật tắt · ep: nghe thử
export function gocNhac(m, bai, loai, ep) { loai = m === 'kiep' ? 'n_kiep' : loai || 'n_dau'; m = m === 'kiep' ? 'boss' : 'title'; bai = bai || null; if (m === mood && bai === baiRieng && loai === loaiNay && !!ep === epBai) return; const doi = m !== mood; mood = m; baiRieng = bai; loaiNay = loai; epBai = !!ep; bgmCam = camNhac(); if (ac && chay) { if (doi) { motif = makeMotif(MOODS[mood]); beat = 0; } playBgm(mood); setDrone(); } }
// vừa bật tắt một loại nhạc hay chỉnh độ to: xét lại bài đang kêu
export function gocDoi() { const c = camNhac(); if (c === bgmCam) return; bgmCam = c; if (ac && chay) { playBgm(mood); setDrone(); } }
