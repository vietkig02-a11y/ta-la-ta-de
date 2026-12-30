// ============================================================
// BỊ ĐỘNG ĐẶC TRƯNG CỦA SÁU PHÁI (bản Online) — thay toàn bộ hiệu ứng làm chậm, choáng, thiêu đốt cũ
//  Quyền Sư  · Nội Thương            : 20% khiến đối thủ giảm kháng thủ và giảm sát thương gây ra
//  Kiếm Sư   · Huyết Mạch Nghịch Lưu : giảm khả năng hồi khí huyết, chân khí của đối thủ (quái tự hồi máu trong giao chiến cũng bị chặn)
//  Ảnh Sát   · Hấp Huyết             : đối thủ mất máu dần trong 7 giây, tổng bằng một phần sát thương của chính đòn đó
//  Tinh Xạ   · Nghịch Thiên Mệnh     : giảm sát thương của đối thủ
//  Hỏa Pháp  · Nghiệp Hỏa            : đối thủ phải nhận thêm sát thương
//  Băng Tâm  · Tê Cóng               : giảm khí huyết tối đa của đối thủ
//  Cấp bị động = điểm kỹ năng (tối đa 10) + dòng "Kĩ năng phòng thủ" trên trang bị. Lên boss và Yêu Đế chỉ còn một nửa hiệu lực.
//  Ảnh: assets/olu_dt.webp (3×2 ô, Gemini vẽ)
// ============================================================
import { gfx } from './core.js?v=655139';
import { addText } from './combat.js?v=655139';
import { art } from './olart.js?v=655139';

// p: tỉ lệ kích hoạt mỗi đòn (chiêu nhiều nhát tính một lần cho mỗi mục tiêu) · t: giây · v(n): mức theo cấp n
export const DT = {
  tadiem: { id: 'nt', name: 'Nội Thương', ic: 0, col: [255, 170, 70], p: 0.2, t: 6, v: n => ({ take: 0.03 + 0.005 * n, deal: 0.06 + 0.009 * n }), desc: 'Quyền kình đánh lệch kinh mạch: đối thủ giảm kháng thủ và giảm sát thương gây ra.', say: v => `Đối thủ nhận thêm ${pc(v.take)}, gây ít đi ${pc(v.deal)} sát thương` },
  nguykhisuong: { id: 'hm', name: 'Huyết Mạch Nghịch Lưu', ic: 1, col: [225, 50, 60], p: 0.25, t: 8, v: n => ({ heal: 0.3 + 0.04 * n }), desc: 'Kiếm khí làm máu chảy ngược: đối thủ hồi khí huyết và chân khí kém đi.', say: v => `Đối thủ hồi máu, hồi khí kém ${pc(v.heal)}` },
  tantamtu: { id: 'hh', name: 'Hấp Huyết', ic: 2, col: [255, 90, 150], p: 0.25, t: 7, v: n => ({ dot: 0.25 + 0.03 * n }), desc: 'Hoa bỉ ngạn cắm rễ vào vết thương: đối thủ mất máu dần, tính theo sát thương của chính đòn đó.', say: v => `Mất thêm ${pc(v.dot)} sát thương của đòn trong 7 giây` },
  covandao: { id: 'nm', name: 'Nghịch Thiên Mệnh', ic: 3, col: [165, 120, 255], p: 0.25, t: 6, v: n => ({ deal: 0.08 + 0.012 * n }), desc: 'Đảo mệnh bàn của đối thủ: sát thương đối thủ gây ra bị giảm.', say: v => `Đối thủ gây ít đi ${pc(v.deal)} sát thương` },
  duchongnhan: { id: 'nh', name: 'Nghiệp Hỏa', ic: 4, col: [255, 120, 40], p: 0.25, t: 6, v: n => ({ take: 0.05 + 0.009 * n }), desc: 'Nghiệp hỏa bám thân: đối thủ phải nhận thêm sát thương từ mọi nguồn.', say: v => `Đối thủ nhận thêm ${pc(v.take)} sát thương` },
  tadaouan: { id: 'tc', name: 'Tê Cóng', ic: 5, col: [150, 215, 255], p: 0.25, t: 8, v: n => ({ max: 0.05 + 0.007 * n }), desc: 'Hàn khí ngấm vào xương: khí huyết tối đa của đối thủ giảm xuống.', say: v => `Khí huyết tối đa của đối thủ giảm ${pc(v.max)}` },
};
const pc = v => (Math.round(v * 1000) / 10).toLocaleString('vi-VN') + '%';
export const dtText = (cls, n) => { const D = DT[cls], v = D.v(Math.max(1, n)); return `${Math.round(D.p * 100)}% mỗi đòn · ${D.say(v)}${D.id === 'hh' ? '' : ` · ${D.t} giây`}`; };
const G = () => globalThis.__tldGame, BYID = Object.fromEntries(Object.values(DT).map(d => [d.id, d]));
const big = e => !e.isPlayer && !e.isHero && (e.olKind === 'boss' || e.olKind === 'world');
// phái và cấp bị động của bên đánh
function srcOf(src) { if (src.isPlayer) { const o = G().state.ol; return [o.cls, (o.pas && o.pas[3]) || 1, (o.gb && o.gb.skDf) || 0]; } if (src.isHero && src.h && src.h.st) { const o = src.h.st.ol; return [src.cls, (o.pas && o.pas[3]) || 1, (o.gb && o.gb.skDf) || 0]; } return null; }
const LIST = new Set();   // thực thể đang dính hiệu ứng
// hệ số: nhận sát thương · gây sát thương · hồi phục
export function dtTake(e) { let k = 1; if (e._dt) for (const id in e._dt) if (e._dt[id].take) k += e._dt[id].take; return k; }
export function dtDeal(e) { let k = 1; if (e && e._dt) for (const id in e._dt) if (e._dt[id].deal) k *= 1 - e._dt[id].deal; return k; }
export function dtHeal(e) { let k = 1; if (e && e._dt) for (const id in e._dt) if (e._dt[id].heal) k *= 1 - Math.min(0.95, e._dt[id].heal); return k; }
// sau khi đòn đã trúng: có tỉ lệ gây hiệu ứng của phái
export function dtProc(src, t, dealt) {
  if (!src || !t || t.dead || t === src || t.tru || (t.isPlayer && globalThis.__olPhuImm && globalThis.__olPhuImm(t))) return; const S = srcOf(src); if (!S || !DT[S[0]]) return; const D = DT[S[0]]; if (Math.random() >= D.p) return;
  const n = Math.min(15, S[1] + S[2]), v = D.v(n), h = big(t) ? 0.5 : 1, L = t._dt || (t._dt = {}), old = L[D.id], me = src.isPlayer || t.isPlayer; LIST.add(t);
  if (D.id === 'hh') { const Q = (old && old.q) || []; Q.push({ left: dealt * v.dot * h, per: dealt * v.dot * h / D.t }); if (Q.length > 4) Q.shift(); L.hh = { t: D.t, t0: D.t, q: Q, src, tk: old ? old.tk : 0.5, at: performance.now() }; }
  else { const s = L[D.id] = { t: D.t, t0: D.t, at: performance.now() }; for (const k in v) s[k] = v[k] * h; if (D.id === 'tc') { s.mx = old ? old.mx : t.maxHp; const cut = Math.round(s.mx * (1 - v.max * h)); t.maxHp = cut; const lose = Math.min(Math.max(0, t.hp - cut), dealt * 2); t.hp = Math.max(1, t.hp - lose); if (t.hp > t.maxHp) t.maxHp = Math.ceil(t.hp); } }
  if (me && !old) addText(t.x, t.y - 170 * (t.scale || 1), D.name, `rgb(${D.col.join(',')})`, 15);
}
function clear(e, id) { const s = e._dt[id]; if (id === 'tc' && s.mx) { if (e.isPlayer) { if (globalThis.__olRefresh) { delete e._dt[id]; e.maxHp = s.mx; globalThis.__olRefresh(); return; } } e.maxHp = s.mx; } delete e._dt[id]; }
export function dtClear(e) { if (!e || !e._dt) return; for (const id in e._dt) clear(e, id); e._dt = null; LIST.delete(e); }
// quái, boss tự hồi máu trong giao chiến (phần mỗi giây): kiếm sư chặn được
const REG = { mob: 0.01, elite: 0.005, lord: 0.0025, boss: 0.001, world: 0 };   // Yêu Đế thế giới không tự hồi máu
export const maxGoc = e => (e._dt && e._dt.tc && e._dt.tc.mx) || e.maxHp;   // khí huyết tối đa gốc, khi đang bị cắt máu tối đa
export function dtTick(game, dt) {
  for (const e of game.enemies) if (e.group === 'ol' && !e.dead && e.hp < e.maxHp && !e._olRet) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * (REG[e._lord ? 'lord' : e.olKind] ?? REG.mob) * dt * (e._dt ? dtHeal(e) : 1));
  if (!LIST.size) return;
  for (const e of LIST) { if (e.dead || !e._dt || (!e.isPlayer && !game.enemies.includes(e) && !game.allies.includes(e))) { if (e.isPlayer && e._dt) dtClear(e); LIST.delete(e); continue; } let n = 0;
    for (const id in e._dt) { const s = e._dt[id]; s.t -= dt; n++;
      if (s.q) { s.tk -= dt; if (s.tk <= 0) { s.tk += 0.5; let d = 0; for (const q of s.q) { const x = Math.min(q.left, q.per * 0.5); q.left -= x; d += x; } s.q = s.q.filter(q => q.left > 0.5); if (d >= 1 && e.hurt) { const k = Math.min(Math.round(d), Math.max(0, Math.ceil(e.hp) - (e.isPlayer ? 1 : 0))); if (k > 0) { e._dotHit = 1; e.hurt(k, s.src, { projectile: true, dot: 1 }); e._dotHit = 0; } } } if (e.dead) break; }
      if (s.t <= 0 || (s.q && !s.q.length)) clear(e, id); }
    if (!n) { e._dt = null; LIST.delete(e); } }
}
export const dtList = e => e && e._dt ? Object.entries(e._dt).map(([id, s]) => ({ D: BYID[id], left: s.t, s })) : [];
// ---------- vẽ ----------
const cellOf = (g, ic, x, y, w, h) => { const im = art('olu_dt'); if (!im) return false; const s = im.width / 3; g.drawImage(im, (ic % 3) * s, (ic / 3 | 0) * s, s, s, x - w / 2, y - h / 2, w, h); return true; };
export const dtIcon = (g, cls, x, y, s) => cellOf(g, DT[cls].ic, x, y, s, s);
export function dtIconOf(g, D, x, y, s) { return cellOf(g, D.ic, x, y, s, s); }
// ấn dưới chân mục tiêu
export function dtGround(g) {
  if (!LIST.size || gfx.low) return; const now = performance.now(), V = gfx.view0; g.save(); g.globalCompositeOperation = 'lighter';
  for (const e of LIST) { if (e.dead || !e._dt || (V && (e.x < V[0] - 80 || e.x > V[2] + 80 || e.y < V[1] - 80 || e.y > V[3] + 160))) continue; let i = 0; for (const id in e._dt) { const s = e._dt[id], D = BYID[id], k = (now - s.at) / 1000, pop = Math.max(0, 1 - k * 2.6), r = (62 + 70 * pop) * (big(e) ? 1.6 : 1) * (1 - i * 0.14); g.save(); g.globalAlpha = Math.min(1, s.t * 2) * (0.5 + 0.5 * pop) * (gfx.many ? 0.6 : 1); g.translate(e.x, e.y + 2); g.scale(1, 0.46); g.rotate(now / 2600 * (i % 2 ? -1 : 1)); cellOf(g, D.ic, 0, 0, r * 2, r * 2); g.restore(); if (++i > 1) break; } }
  g.restore();
}
// biểu tượng trên đầu
export function dtTop(g) {
  if (!LIST.size) return; const V = gfx.view0;
  for (const e of LIST) { if (e.dead || !e._dt || e.isPlayer || (V && (e.x < V[0] || e.x > V[2] || e.y < V[1] || e.y > V[3] + 160))) continue; const ids = Object.keys(e._dt), y = e.y - (e.isHero ? 172 : 150) * (e.scale || 1) - 26; ids.forEach((id, i) => { const x = e.x + (i - (ids.length - 1) / 2) * 25, s = e._dt[id]; g.save(); g.globalAlpha = Math.min(1, s.t * 1.6); g.fillStyle = 'rgba(8,5,10,0.8)'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); cellOf(g, BYID[id].ic, x, y, 27, 27); g.strokeStyle = `rgba(${BYID[id].col.join(',')},0.95)`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 12.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, s.t / s.t0)); g.stroke(); g.restore(); }); }
}
globalThis.__olDt = { DT, LIST, dtProc, dtClear };
