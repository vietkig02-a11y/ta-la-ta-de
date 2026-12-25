// Bản Online · BẢNG NHIỆM VỤ: mỗi ngày 6 nhiệm vụ theo cấp người chơi (săn quái từng bãi, tinh anh, boss, thăng cấp, hạ quái bất kỳ).
// Thưởng: kinh nghiệm, đá cường hóa, trang bị theo bậc của người chơi; xong cả 6 thêm 1 món Địa phẩm.
import { W, H, bus } from './core.js?v=164042';
import { ENEMIES, CHARACTERS } from './data.js?v=164042';
const eName = t => { const d = ENEMIES[t]; return d ? (d.name || (CHARACTERS[d.char] || {}).name || t) : t; };
import { ui, button, toast, note, FONT } from './ui.js?v=164042';
import { save } from './quest.js?v=164042';
import { OL_MAPS, olMobExp } from './oldata.js?v=164042';
import { olGainExp } from './online.js?v=164042';
import { ogMake, ogGive, ogState, ogTierOfLv, ogIcon, ogName, OG_Q } from './olgear.js?v=164042';

const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const pick = (a, r) => a[Math.floor(r() * a.length)];
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function mapsFor(lv) {
  const all = Object.entries(OL_MAPS).filter(([, m]) => !m.dyn && (m.lv[0] <= 30 || lv >= m.lv[0])); let ok = all.filter(([, m]) => lv >= m.lv[0] - 3 && lv <= m.lv[1]);
  if (!ok.length) ok = [all.sort((a, b) => Math.abs(a[1].lv[0] - lv) - Math.abs(b[1].lv[0] - lv))[0]];
  return ok;
}
export function oqState(st, force) {
  const o = st.ol = st.ol || {}, lv = o.lv || 1;
  const Q0 = o.q && o.q.day === today() && o.q.list && o.q.list.length ? o.q : null;
  if (!force && Q0) { if (Q0.lv == null) { const m = OL_MAPS[(Q0.list[0] || {}).map]; Q0.lv = m ? m.lv[1] : lv; } if (Math.abs(lv - Q0.lv) < 8) return Q0; }
  const r = rng(Date.now() % 100000 + lv * 7919), ms = mapsFor(lv), list = [], R = olMobExp(lv);
  const add = (q) => { q.id = list.length; q.have = 0; list.push(q); };
  for (let i = 0; i < 3; i++) { const [sid, m] = ms[i % ms.length], mb = pick(m.mobs, r), type = mb[0], need = 20 + 10 * Math.floor(r() * 3);
    add({ kind: 'kill', map: sid, type, need, text: `Săn ${need} ${mb[1]} ở ${m.name}`, rew: { pts: Math.round(R * need * 0.7), stone: 3 + i, gq: 1 + (r() < 0.4 ? 1 : 0) } }); }
  { const [sid, m] = ms[0]; add({ kind: 'elite', map: null, need: 4, text: `Hạ 4 quái tinh anh bất kỳ`, rew: { pts: Math.round(R * 25), stone: 6, gq: 3 } });
    add({ kind: 'moc', map: null, need: 1, text: 'Hạ một boss trong phòng boss (hoặc đánh Yêu Đế tới mốc rơi bảo vật)', rew: { pts: Math.round(R * 40), stone: 10, gq: 3 } }); }
  add({ kind: 'any', need: 120, text: 'Hạ 120 quái bất kỳ (treo máy)', rew: { pts: Math.round(R * 50), stone: 8, gq: 2 } });
  // lên nhiều cấp trong ngày: chỉ đổi những việc chưa làm sang quái hợp cấp mới, việc đã xong / đang dở giữ nguyên
  if (!force && Q0) { const far = Math.abs(lv - Q0.lv) >= 15; Q0.list = Q0.list.map((q, i) => q.claimed || q.have >= q.need || (q.have > 0 && !far) ? q : list[i] || q).map((q, i) => { q.id = i; return q; }); Q0.lv = lv; return Q0; }
  o.q = { day: today(), lv, list, bonus: false };
  return o.q;
}
bus.on('ol_moc', () => { const g = globalThis.__tldGame; if (!g || !g.state || !g.state.online || !g.state.ol.q) return; for (const q of g.state.ol.q.list) if (q.kind === 'moc' && q.have < q.need) q.have++; });
bus.on('enemy_dead', ({ e }) => {
  const game = globalThis.__tldGame; if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._oqDone) return; e._oqDone = true;
  const Q = oqState(game.state), sid = String((game.scene && game.scene.id) || '').replace(/_boss$/, '');
  for (const q of Q.list) {
    if (q.claimed || q.have >= q.need) continue;
    const hit = q.kind === 'any' || (q.kind === 'elite' && e.olKind === 'elite') || ((q.kind === 'kill' || q.kind === 'boss') && (e.olType || e.type) === q.type && (!q.map || q.map === sid));
    if (hit) { q.have++; if (q.have >= q.need) note(`Hoàn thành nhiệm vụ: ${q.text} · mở Bảng nhiệm vụ để nhận thưởng`, [255, 226, 138]); }
  }
});
function claim(game, q) {
  const st = game.state, g = ogState(st), lv = (st.ol && st.ol.lv) || 1;
  if (q.claimed || q.have < q.need) return;
  q.claimed = true; olGainExp(game, q.rew.pts); g.stone += q.rew.stone;
  const it = ogMake(st, null, ogTierOfLv(lv), q.rew.gq); ogGive(game, it);
  toast(`Nhận thưởng: +${q.rew.pts} kinh nghiệm, +${q.rew.stone} đá, ${ogName(it)} (${OG_Q[it.q].name})`, true); bus.emit('sfx', 'upgrade');
  const Q = oqState(st);
  if (!Q.bonus && Q.list.every(x => x.claimed)) { Q.bonus = true; const b = ogMake(st, null, ogTierOfLv(lv), 4); ogGive(game, b); toast(`Xong cả bảng hôm nay: thưởng thêm ${ogName(b)} · Địa phẩm!`, true); bus.emit('ol_daily_all'); }
  save(st);
}
function txt(ctx, s, x, y, sz = 14, col = '#f3e9d2', o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
export function drawOqPanel(ctx, game) {
  const st = game.state, Q = oqState(st), g = ogState(st), lv = (st.ol && st.ol.lv) || 1;
  const x = W / 2 - 440, y = 60, w = 880, h = 600;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(30,20,12,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, 'Bảng Nhiệm Vụ', x + w / 2, y + 36, 24, '#d9b56a', { align: 'center', bold: true });
  txt(ctx, `Nhiệm vụ hôm nay theo cấp ${lv} · làm mới mỗi ngày · xong cả 6 thưởng thêm 1 món Địa phẩm`, x + w / 2, y + 60, 13, '#c9b48a', { align: 'center' });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  Q.list.forEach((q, i) => {
    const ry = y + 84 + i * 80, done = q.have >= q.need;
    ctx.fillStyle = q.claimed ? 'rgba(80,80,80,0.18)' : done ? 'rgba(255,210,120,0.12)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x + 24, ry, w - 48, 70, 10); ctx.fill();
    const icon = { kill: '⚔', elite: '✦', boss: '☠', moc: '☠', any: '∞' }[q.kind] || '•';
    txt(ctx, icon, x + 50, ry + 44, 28, q.claimed ? '#888' : '#ffcf7a', { align: 'center' });
    txt(ctx, q.text, x + 80, ry + 28, 16, q.claimed ? '#999' : '#f3e9d2', { bold: true, max: 470 });
    const bw = 300, k = Math.min(1, q.have / q.need);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 80, ry + 40, bw, 12); ctx.fillStyle = done ? '#9fe68a' : '#6fb6ff'; ctx.fillRect(x + 80, ry + 40, bw * k, 12);
    txt(ctx, `${Math.min(q.have, q.need)}/${q.need}`, x + 80 + bw + 8, ry + 51, 12, '#f3e9d2');
    txt(ctx, `Thưởng: ${q.rew.pts} kinh nghiệm · ${q.rew.stone} đá · 1 trang bị ${OG_Q[q.rew.gq].name} phẩm`, x + 80, ry + 66, 11, OG_Q[q.rew.gq].col, { max: 470 });
    if (q.claimed) txt(ctx, 'Đã nhận', x + w - 110, ry + 42, 14, '#999', { align: 'center' });
    else button(ctx, done ? 'Nhận thưởng' : 'Đang làm', x + w - 180, ry + 20, 140, 32, () => claim(game, q), { size: 13, primary: done, disabled: !done });
  });
  button(ctx, 'Đổi danh sách · 10 đá', x + 24, y + h - 44, 190, 32, () => {
    if (g.stone < 10) { toast('Cần 10 đá cường hóa.', false); return; } if (Q.list.some(q => q.claimed)) { toast('Đã nhận thưởng hôm nay, không đổi được nữa.', false); return; }
    g.stone -= 10; oqState(st, true); save(st);
  }, { size: 12 });
}
// làm mới nhiệm vụ thăng cấp ngay khi cấp đổi (không cần)
export function oqTick(game) { oqState(game.state); }
