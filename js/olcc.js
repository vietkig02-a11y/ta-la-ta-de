// ============================================================
// TRẠNG THÁI KHỐNG CHẾ (bản Online): do linh thú gây ra khi ra đòn (của mình lên quái, boss; của đối thủ lên mình)
//  Ngủ mê · Choáng · Hóa đá: đứng im · Trói chân: không đi được, vẫn đánh được · Khiếp sợ: bỏ chạy · Câm lặng: không dùng được chiêu · Mê hoặc: nửa số đòn đánh hụt
//  Boss chịu nửa thời gian, Yêu Đế hai phần năm, người chơi ba phần năm; hết trạng thái thì miễn nhiễm vài giây. Hộ Thần Phù chặn tất cả.
//  Ảnh: olu_cc_ngu, olu_cc_choang (4×2 khung) · olu_cc (3×2 dấu ấn) — Gemini vẽ
// ============================================================
import { KIN } from './hk.js?v=724349';
import { bus, gfx } from './core.js?v=724349';
import { addText, addFx } from './combat.js?v=724349';
import { art, cell } from './olart.js?v=724349';
import { skImg } from './olskfx.js?v=724349';

export const CC = {
  ngu: { name: 'Ngủ mê', col: [190, 140, 255], stop: 1, sh: 'olu_cc_ngu', wake: 3, w: 118, up: 26 },
  choang: { name: 'Choáng', col: [255, 216, 100], stop: 1, sh: 'olu_cc_choang', w: 128, up: 8 },
  da: { name: 'Hóa đá', col: [205, 205, 210], stop: 1, take: 0.1, ic: 1, foot: 1 },
  troi: { name: 'Trói chân', col: [140, 230, 130], root: 1, ic: 0, foot: 1 },
  so: { name: 'Khiếp sợ', col: [170, 215, 255], flee: 1, ic: 2 },
  cam: { name: 'Câm lặng', col: [255, 226, 130], mute: 1, ic: 3 },
  me: { name: 'Mê hoặc', col: [255, 140, 215], miss: 0.3, ic: 4 },
};
const LIST = new Set(), now = () => performance.now(), big = e => e.olKind === 'boss' || e.olKind === 'world';
export const ccOf = e => { const s = e && e._cc; if (!s) return null; if (s.end <= now() || e.dead) { e._cc = null; LIST.delete(e); return null; } return CC[s.k]; };
export function ccSet(t, k, sec, src, full) { if (t && t.tru) return;   // full: người chơi chịu đủ thời gian (chiêu trói chân cấp 90)
  if (!t || t.dead || !CC[k] || t.invuln > 0) return false; const n = now(); if (t._cc && t._cc.end > n) return false; if ((t._ccIm || 0) > n) return false;
  if (t.isPlayer && KIN.__olPhuImm && KIN.__olPhuImm(t)) { addText(t.x, t.y - 170, 'Miễn khống chế', '#ffe28a', 16); return false; }
  const man = t.isPlayer || t.isHero, T = sec * (t.olKind === 'world' ? 0.4 : big(t) ? 0.5 : man && !full ? 0.6 : 1); if (big(t) && CC[k].flee) k = 'choang';
  t._cc = { k, t0: n, end: n + T * 1000, src, hit: 0 }; t._ccIm = n + T * 1000 + (big(t) ? 7000 : man ? 5000 : 2500); LIST.add(t); const C = CC[k]; if (C.sh) art(C.sh); else art('olu_cc');
  if (C.stop || C.flee) { t._olAk = null; if (t.isPlayer) t.combo = null; if (t.pose) t.pose = null; } addText(t.x, t.y - 178 * (t.scale || 1), C.name, `rgb(${C.col.join(',')})`, 17); addFx('ring', t.x, t.y - 20, { color: `rgb(${C.col.join(',')})`, life: 0.5 }); return true;
}
// trúng đòn khi đang ngủ: đủ số đòn thì tỉnh
export function ccHit(t) { const s = t && t._cc; if (!s) return; const C = CC[s.k]; if (C.wake && ++s.hit >= C.wake) { t._cc = null; LIST.delete(t); addText(t.x, t.y - 170 * (t.scale || 1), 'Tỉnh giấc', '#e6d8ff', 14); } }
// ---------- CHIÊU TRÓI CHÂN CẤP 90: khung 1–4 trồi lên, 5–12 lặp khi đang trói, 13–16 vỡ ra ----------
const TR = [];
export function troiCast(p, s, list, k, hitOne) {
  const im = s.art.slice(4), HT = s.hitT || 0.55; skImg(im);
  list.forEach((e, j) => { const n = now() + j * 60, q = { e, im, t0: n, hit: n + HT * 1000, end: 0 }; for (const o of TR) if (o.e === e) o.end = Math.min(o.end || n, n); TR.push(q); if (TR.length > 24) TR.shift();
    setTimeout(() => { q.end = now(); if (e.dead) return; const ok = hitOne(e, k); bus.emit('sfx', { n: 'va', k: 'qihit' }); if (ok === false || e.dead) return; if (ccSet(e, 'troi', s.troi, p, 1)) { q.end = e._cc.end; e._cc.fx = q; } }, HT * 1000 + j * 60); });
}
function troiDraw(g, n, V) {
  for (let i = TR.length - 1; i >= 0; i--) { const q = TR[i], e = q.e; if (n < q.t0) continue; if (q.end && (e.dead || (e._cc && e._cc.fx === q ? false : n > q.end)) && !q.br) { q.br = n; } if (q.end && n >= q.end && !q.br) q.br = q.end; if (q.br && n - q.br > 460) { TR.splice(i, 1); continue; } if (!q.end && n - q.hit > 1500) { TR.splice(i, 1); continue; }
    if (V && (e.x < V[0] - 100 || e.x > V[2] + 100 || e.y < V[1] - 60 || e.y > V[3] + 160)) continue; const im = skImg(q.im); if (!im) continue; const cw = im.width / 4, sc = Math.max(0.85, Math.min(2, e.scale || 0.85)), w = 196 * sc, f = q.br ? 12 + Math.min(3.99, (n - q.br) / 115) : n < q.hit ? (n - q.t0) / (q.hit - q.t0) * 4 : 4 + (n - q.hit) / 105 % 8, x = e.x - w / 2, y = e.y + 10 * sc - w * 0.8;
    const put = (k, a) => { if (a < 0.02) return; g.globalAlpha = a; g.drawImage(im, (k % 4) * cw, (k >> 2) * cw, cw, cw, x, y, w, w); }, b = Math.floor(f), r = f - b; g.save(); if (!q.br && n >= q.hit) { put(4 + (b - 4) % 8, 1 - r * 0.5); put(4 + (b - 3) % 8, r); } else put(Math.min(15, b), 1); g.restore(); }
}
export const ccMiss = src => { const C = ccOf(src); return !!(C && C.miss && Math.random() < C.miss); };
export const ccTake = t => { const C = ccOf(t); return C && C.take ? 1 + C.take : 1; };
// hướng bỏ chạy khi khiếp sợ
export function fleeDir(e) { const s = e._cc && e._cc.src, dx = s ? e.x - s.x : 1, dy = s ? e.y - s.y : 0, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }
export function ccDraw(g) {
  const n = now(), t = n / 1000, V = gfx.view0; if (TR.length) troiDraw(g, n, V); if (!LIST.size) return;
  for (const e of LIST) { const C = ccOf(e); if (!C || e._cc.fx) continue; if (V && (e.x < V[0] - 60 || e.x > V[2] + 60 || e.y < V[1] - 40 || e.y > V[3] + 180)) continue; const s = e._cc, a = Math.min(1, (n - s.t0) / 160, (s.end - n) / 200), sc = Math.max(0.8, Math.min(1.7, e.scale || 0.85)), top = e.y - (e._up || e._thuUp || 0) - 138 * sc;
    if (C.sh) { const f = t * 9, b = Math.floor(f), k = f - b; for (const [i, q] of [[b, 1 - k], [b + 1, k]]) cell(g, C.sh, 4, 2, i % 8, e.x, top - C.up * sc + 8, C.w * sc, { a: a * q }); }
    else if (C.foot) {   // dây leo quấn quanh chân · mặt đá nứt dưới chân (dẹt theo góc nhìn), dấu ấn nhỏ trên đầu
      const q = 0.92 + 0.08 * Math.sin(t * 5), w = (C.take ? 132 : 126) * sc * Math.min(1, (n - s.t0) / 220) * q; g.save(); g.translate(e.x, e.y - 4 * sc); g.scale(1, 0.46); cell(g, 'olu_cc', 3, 2, C.ic, 0, 0, w, { a: a * (C.take ? 0.78 : 0.95) }); g.restore(); if (!C.take) { g.save(); g.translate(e.x, e.y - 26 * sc); g.scale(1, 0.4); cell(g, 'olu_cc', 3, 2, C.ic, 0, 0, w * 0.72, { a: a * 0.9, rot: 0.8 }); g.restore(); }
      cell(g, 'olu_cc', 3, 2, C.ic, e.x, top - 22 + Math.sin(t * 4) * 4, 52 * sc, { a }); }
    else cell(g, 'olu_cc', 3, 2, C.ic, e.x, top - 22 + Math.sin(t * 4) * 4, 66 * sc, { a }); }
}
export const ccReset = () => { for (const e of LIST) e._cc = null; LIST.clear(); TR.length = 0; };
