// ============================================================
// ÂM THANH VÀ NHẠC (bản Online), hai bộ, chọn trong bảng Âm lượng: "goc" bộ ban đầu (mặc định, amgoc.js) · "thu" bộ thu âm (nhạc, âm nền, hiệu ứng dựng bằng ElevenLabs). Dùng bộ nào chỉ tải bộ đó.
//  · Hiệu ứng chung nằm trong bốn bó (assets/am/bo_*.bin): "co" giao diện, bước chân, nhặt đồ, lò rèn · "chien" ra đòn, trúng đòn · "chieu" chiêu lớn, boss · "lon" lên cấp, đột phá, thú cưỡi, đi buôn
//    Bó nào cần trước thì tải trước, tiếng nào được gọi mới giải nén. Mỗi tiếng có vài bản, lần nào cũng đổi bản và lệch cao độ một chút cho khỏi lặp.
//  · Nhạc nền và âm nền của từng vùng: mỗi bài một tệp, nối vòng không hở, đổi bài thì chuyển dần.
//  · Nơi khác chỉ phát sự kiện: bus.emit('sfx', tên | { n: tên, x, y, v, p, d }) · bus.emit('music', bài | cảnh) · bus.emit('am_nen', mã | '')
//    x, y: chỗ phát tiếng trong bản đồ, càng xa càng nhỏ, lệch trái phải theo chỗ đứng · v: độ to · p: cao độ · d: chờ mấy giây
//  · Bảng dịch tên sự kiện sang tiếng, chọn bài theo bản đồ: olam.js
// ============================================================
import { bus, gfx } from './core.js?v=347077';
import { gocMo, gocAm, gocTat, gocTieng, gocNhac, gocCo } from './amgoc.js?v=347077';
import { AM } from './olamd.js?v=347077';

let ac = null, master, B = {};
const doc = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, ghi = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } };
export const audio = { bo: doc('tld_am_kieu', 'goc') === 'thu' ? 'thu' : 'goc', muted: doc('talatade_mute', '0') === '1', started: false, vS: +doc('tld_am_s', 1), vM: +doc('tld_am_m', 1) };   // vS: độ to hiệu ứng, vM: độ to nhạc (0–1)
for (const k of ['vS', 'vM']) if (!(audio[k] >= 0 && audio[k] <= 1)) audio[k] = 1;
const NEN = { sfx: 0.95, ui: 0.85, nhac: 0.62, nen: 0.8 };
function init() {
  if (ac) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { ac = new AC({ latencyHint: 'interactive' }); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = audio.muted ? 0 : 0.9; const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18; comp.connect(master); master.connect(ac.destination);
  for (const k in NEN) { const g = B[k] = ac.createGain(); g.gain.value = NEN[k] * (k === 'nhac' || k === 'nen' ? audio.vM : audio.vS); g.connect(k === 'nhac' || k === 'nen' ? master : comp); }
}
const ng = () => ac && ac.state === 'running' && !audio.muted;
export function unlock() { init(); if (!ac) return; if (ac.state !== 'running') ac.resume().catch(() => {}); if (audio.bo === 'goc') { if (!audio.started) { audio.started = true; gocMo(ac, master, audio.vS, audio.vM); } return; } if (!audio.started) { audio.started = true; taiBo('co'); if (muonNhac) doiNhac(muonNhac); if (muonNen) doiNen(muonNen); } }
for (const e of ['keydown', 'mousedown', 'touchstart', 'touchend', 'pointerup']) addEventListener(e, unlock, { passive: true });
export function toggleMute() { audio.muted = !audio.muted; ghi('talatade_mute', audio.muted ? '1' : '0'); if (master) master.gain.setTargetAtTime(audio.muted ? 0 : 0.9, ac.currentTime, 0.05); if (!audio.muted) { if (muonNhac) doiNhac(muonNhac); if (muonNen) doiNen(muonNen); } }
export function doiBo(b) { if (b === audio.bo) return; audio.bo = b; ghi('tld_am_kieu', b); if (!ac || !audio.started) return; if (b === 'goc') { tat(nutNhac, 0.4); tat(nutNen, 0.4); nutNhac = nutNen = null; dangNhac = dangNen = ''; for (const k in KEO) if (KEO[k].N) { tat(KEO[k].N, 0.2); KEO[k] = { v: 0, N: null }; } gocMo(ac, master, audio.vS, audio.vM); } else { gocTat(); taiBo('co'); if (muonNhac) doiNhac(muonNhac); if (muonNen) doiNen(muonNen); } }
export function datAm(k, v) { audio[k] = Math.max(0, Math.min(1, Math.round(v * 10) / 10)); ghi(k === 'vS' ? 'tld_am_s' : 'tld_am_m', String(audio[k])); if (!ac) return; gocAm(audio.vS, audio.vM); for (const q in NEN) if ((q === 'nhac' || q === 'nen') === (k === 'vM')) B[q].gain.setTargetAtTime(NEN[q] * audio[k], ac.currentTime, 0.06); }
// máy khóa màn hình, chuyển sang ứng dụng khác thì im hẳn, quay lại thì chạy tiếp
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else if (audio.started) ac.resume().catch(() => {}); });

// ---------- HIỆU ỨNG ----------
const url = f => `assets/am/${f}?h=${AM.h[f] || 0}`, KHO = {}, O = {};   // KHO: bó đã tải · O: tên tiếng → bó
for (const b in AM.bo) for (const n in AM.bo[b]) O[n] = b;
export function taiBo(b) { if (audio.bo === 'goc') return Promise.resolve(); const K = KHO[b]; if (K) return K.w; const q = KHO[b] = { d: null, w: null }; q.w = fetch(url(`bo_${b}.bin`)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(d => { q.d = d; }).catch(() => { setTimeout(() => { delete KHO[b]; }, 15000); }); return q.w; }
const GIAI = new Map();   // "tên:bản" → { buf, t } đã giải nén, lâu không dùng thì bỏ
function giai(n, i) { const k = n + ':' + i, G = GIAI.get(k); if (G) { G.t = performance.now(); return G; } const K = KHO[O[n]]; if (!K || !K.d) { taiBo(O[n]); return null; } const [o, l] = AM.bo[O[n]][n][i], q = { buf: null, t: performance.now() }; GIAI.set(k, q);
  try { const h = ac.decodeAudioData(K.d.slice(o, o + l), b => { q.buf = b; }, () => { GIAI.delete(k); }); if (h && h.catch) h.catch(() => {}); } catch (e) { GIAI.delete(k); }
  if (GIAI.size > (gfx.touch ? 90 : 150)) { const L = [...GIAI.entries()].sort((x, y) => x[1].t - y[1].t).slice(0, 25); for (const [z, v] of L) if (performance.now() - v.t > 20000) GIAI.delete(z); } return q; }
const CUOI = {}, BAN = {}; let DANG = [];   // lần phát cuối, bản vừa phát của mỗi tiếng, các tiếng đang kêu
const RIENG = /^(ui_|nv_|bac$|tien_thach$|nhat|mac_do$|cuong_|ngoc_ok$|phu_ok$|hoc_chieu$|len_cap$|dot_pha|thang$|thua$|bua$|ruong$)/;   // tiếng của giao diện và việc riêng: không lệch cao độ, không tính xa gần
// phát một tiếng. o: { x, y, v, p, d, gap, giu (giữ gần đúng nhịp: tiếng chiêu khớp với hình) }
export function phat(n, o = {}) {
  if (audio.bo === 'goc') { gocTieng({ ...o, n }); return true; } if (!ng() || !O[n]) { if (O[n]) taiBo(O[n]); return false; } const t0 = performance.now(), rg = RIENG.test(n); let v = o.v ?? 1, pan = 0;
  if (o.x != null) { const P = globalThis.__olTai ? globalThis.__olTai() : null; if (P) { const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy * 1.2); if (d > 1250) return false; v *= 1 / (1 + (d / 420) ** 2); pan = Math.max(-0.75, Math.min(0.75, dx / 820)); } }
  if (v < 0.035 || t0 - (CUOI[n] ?? -1e9) < (o.gap ?? (gfx.war ? 90 : 46))) return false; const L = AM.bo[O[n]][n], i = L.length < 2 ? 0 : (BAN[n] = ((BAN[n] ?? Math.floor(Math.random() * L.length)) + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length), G = giai(n, i); if (!G) return false; CUOI[n] = t0; if (globalThis.__amLog) globalThis.__amLog.push(n);
  // đông người: chừa chỗ cho tiếng của mình và tiếng to
  DANG = DANG.filter(q => q.het > ac.currentTime); const cap = gfx.touch ? (gfx.war ? 12 : 18) : gfx.war ? 20 : 30; if (DANG.length >= cap) { const y = DANG.reduce((a, b) => b.v < a.v ? b : a); if (y.v >= v && !rg) return false; try { y.s.stop(ac.currentTime + 0.03); } catch (e) { /* bỏ qua */ } DANG.splice(DANG.indexOf(y), 1); }
  const chay = () => { if (!ng() || !G.buf) return; const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + (o.d || 0); s.buffer = G.buf; s.playbackRate.value = (o.p || 1) * (rg ? 1 : o.giu ? 0.985 + Math.random() * 0.03 : 0.955 + Math.random() * 0.09); g.gain.value = Math.min(1.5, v) * (rg ? 1 : 0.92 + Math.random() * 0.16); s.connect(g);
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(B[rg ? 'ui' : 'sfx']); } else g.connect(B[rg ? 'ui' : 'sfx']); s.start(t); DANG.push({ s, v, het: t + G.buf.duration / s.playbackRate.value }); };
  if (G.buf) chay(); else { const han = t0 + 260 + (o.d || 0) * 1000, cho = () => { if (G.buf) { if (performance.now() < han) chay(); } else if (performance.now() < han) setTimeout(cho, 16); }; setTimeout(cho, 12); } return true;
}
// giải nén sẵn những tiếng sắp dùng để lần đầu khỏi trễ
export function giaiSan(L) { if (!ac || audio.bo === 'goc') return; let k = 0; for (const n of L) if (O[n]) AM.bo[O[n]][n].forEach((_, i) => setTimeout(() => giai(n, i), 60 * k++)); }

// ---------- VÒNG LẶP: NHẠC, ÂM NỀN, ÂM KÉO DÀI ----------
const DEM = 0.25, VL = new Map();   // hai đầu tệp có đệm nửa giây: vòng chạy từ 0,25 tới 0,25 + số giây của vòng, nối không hở
function taiVong(f) { let q = VL.get(f); if (q) { q.t = performance.now(); return q.w; } q = { t: performance.now(), buf: null }; VL.set(f, q); q.w = fetch(url(f)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(d => new Promise((ok, no) => { const h = ac.decodeAudioData(d, ok, no); if (h && h.catch) h.catch(() => {}); })).then(b => { q.buf = b; return b; }).catch(e => { VL.delete(f); throw e; });
  const L = [...VL.entries()].filter(e => e[0] !== f && !e[1].dang).sort((a, b) => a[1].t - b[1].t); while (VL.size > (gfx.touch ? 4 : 7) && L.length) VL.delete(L.shift()[0]); return q.w; }
function vong(f, L, out, v, vao) { const q = VL.get(f), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = q.buf; s.loop = true; s.loopStart = DEM; s.loopEnd = Math.min(q.buf.duration, DEM + L); g.gain.value = 0.0001; s.connect(g); g.connect(out); s.start(ac.currentTime + 0.02, DEM); g.gain.setTargetAtTime(v, ac.currentTime, vao); q.dang = (q.dang || 0) + 1; return { f, s, g, v }; }
function tat(N, ra) { if (!N) return; const q = VL.get(N.f); if (q) q.dang = Math.max(0, (q.dang || 1) - 1); try { N.g.gain.cancelScheduledValues(ac.currentTime); N.g.gain.setTargetAtTime(0, ac.currentTime, ra); N.s.stop(ac.currentTime + ra * 5); } catch (e) { /* bỏ qua */ } }
let muonNhac = '', dangNhac = '', nutNhac = null, muonNen = '', dangNen = '', nutNen = null;
function doiNhac(m) { muonNhac = m; gocNhac(m); if (audio.bo === 'goc' || !ac || audio.muted || !audio.started || m === dangNhac || !AM.nhac[m]) return; dangNhac = m; const f = `n_${m}.mp3`; taiVong(f).then(() => { if (dangNhac !== m) return; tat(nutNhac, 0.9); nutNhac = vong(f, AM.nhac[m], B.nhac, m === 'boss' || m === 'battle' || m === 'kiep' ? 1 : 0.82, 1.1); }).catch(() => { if (dangNhac === m) dangNhac = ''; }); }
function doiNen(m) { muonNen = m; if (audio.bo === 'goc' || !ac || audio.muted || !audio.started || m === dangNen) return; dangNen = m; if (!m || !AM.lap['am_' + m]) { tat(nutNen, 0.9); nutNen = null; return; } const f = `am_${m}.mp3`; taiVong(f).then(() => { if (dangNen !== m) return; tat(nutNen, 1); nutNen = vong(f, AM.lap['am_' + m], B.nen, 1, 1.4); }).catch(() => { if (dangNen === m) dangNen = ''; }); }
// âm kéo dài theo việc đang diễn ra (mây kiếp, linh khí tụ, kiếm bay, lục lạc của thú): gọi mỗi nhịp với độ to mong muốn, 0 là tắt dần
const KEO = {}; export function keo(n, v) { if (audio.bo === 'goc' || !ac || !AM.lap[n]) return; const K = KEO[n] || (KEO[n] = { v: 0, N: null }); if (audio.muted) v = 0; if (Math.abs(v - K.v) < 0.02 && !!K.N === v > 0) return; K.v = v; if (v <= 0) { if (K.N) { tat(K.N, 0.35); K.N = null; } return; } if (K.N) { K.N.g.gain.setTargetAtTime(v, ac.currentTime, 0.25); return; } if (K.cho) return; K.cho = 1; const f = n + '.mp3'; taiVong(f).then(() => { K.cho = 0; if (K.v > 0 && !K.N && ng()) K.N = vong(f, AM.lap[n], B.sfx, K.v, 0.3); }).catch(() => { K.cho = 0; }); }
export const chonNhac = m => { if (AM.nhac[m]) doiNhac(m); }, chonNen = m => doiNen(m || '');
export const amCo = () => ({ ac: ac ? ac.state : '', kieu: audio.bo, goc: gocCo(), bo: Object.keys(KHO).filter(b => KHO[b].d), nhac: dangNhac, chay: !!nutNhac, nen: dangNen, nenChay: !!nutNen, giai: GIAI.size, dang: DANG.length, keo: Object.keys(KEO).filter(k => KEO[k].N) });   // cho bài thử

// ---------- NHẬN SỰ KIỆN ----------
// dịch sự kiện sang tiếng do olam.js lo (globalThis.__olTieng). q: chuỗi hoặc { n, … }
bus.on('sfx', q => { if (globalThis.__silent || !ac || audio.muted) return; const o = typeof q === 'string' ? { n: q } : q; if (!o || !o.n) return; if (audio.bo === 'goc') return gocTieng(o); if (globalThis.__sfxQuiet) { if (Math.random() < 0.5) return; o.v = (o.v ?? 1) * 0.4; } const f = globalThis.__olTieng; if (f) f(o, phat); else phat(o.n, o); });
bus.on('music', m => { if (globalThis.__olNhac) globalThis.__olNhac(m); else chonNhac(m === 'title' ? 'title' : m === 'boss' ? 'boss' : 'title'); });
