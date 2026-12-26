// Bản Online · BẢNG NHIỆM VỤ: mỗi ngày 6 nhiệm vụ theo cấp người chơi (săn quái từng bãi, tinh anh, boss, thăng cấp, hạ quái bất kỳ).
// Thưởng: kinh nghiệm, đá cường hóa, trang bị theo bậc của người chơi; xong cả 6 thêm 1 món Địa phẩm.
import { W, H, bus } from './core.js?v=251760';
import { ENEMIES, CHARACTERS } from './data.js?v=251760';
const eName = t => { const d = ENEMIES[t]; return d ? (d.name || (CHARACTERS[d.char] || {}).name || t) : t; };
import { ui, button, toast, note, FONT } from './ui.js?v=251760';
import { save } from './quest.js?v=251760';
import { OL_MAPS, olMobExp } from './oldata.js?v=251760';
import { olGainExp } from './online.js?v=251760';
import { ogMake, ogGive, ogState, ogTierOfLv, ogIcon, ogName, OG_Q } from './olgear.js?v=251760';
import { daoCua, addDiem, bac, PT_NAME, PT_COL } from './oldv.js?v=251760';

const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const pick = (a, r) => a[Math.floor(r() * a.length)];
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function mapsFor(lv) {
  const all = Object.entries(OL_MAPS).filter(([, m]) => !m.dyn && !m.vl && (m.lv[0] <= 30 || lv >= m.lv[0])); let ok = all.filter(([, m]) => lv >= m.lv[0] - 3 && lv <= m.lv[1]);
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
  const game = globalThis.__tldGame; if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._oqDone) return; e._oqDone = true; if (e._vl) ghTang('vl');
  const Q = oqState(game.state), sid = String((game.scene && game.scene.id) || '').replace(/_boss$/, '');
  for (const q of Q.list) {
    if (q.claimed || q.have >= q.need) continue;
    const hit = q.kind === 'any' || (q.kind === 'elite' && e.olKind === 'elite') || ((q.kind === 'kill' || q.kind === 'boss') && (e.olType || e.type) === q.type && (!q.map || q.map === sid));
    if (hit) { q.have++; if (q.have >= q.need) note(`Hoàn thành nhiệm vụ: ${q.text} · mở Bảng nhiệm vụ để nhận thưởng`, [255, 226, 138]); }
  }
});
// ---------- VIỆC GIANG HỒ: ba việc mỗi ngày, thưởng danh vọng (chính đạo) hoặc sát nghiệp (ma đạo), không tính vào sáu việc trên ----------
export function ghList(st) {
  const o = st.ol, br = daoCua(o), Q = oqState(st); if (!br) return []; if (Q.gh && Q.ghBr === br) return Q.gh; Q.ghBr = br;
  Q.gh = br === 'p' ? [{ kind: 'dao', need: 3, text: 'Truy sát 3 ma tu trong Vô Luật Thành', d: 40, st: 8 }, { kind: 'vl', need: 60, text: 'Dẹp 60 quái ở Vô Luật Thành', d: 20, st: 6 }, { kind: 'tn', need: 1, text: 'Hoàn thành 1 lệnh truy nã ma tu', d: 25, st: 6 }] : [{ kind: 'dao', need: 3, text: 'Hạ 3 cao thủ chính phái trong Vô Luật Thành', d: 40, st: 8 }, { kind: 'vl', need: 60, text: 'Giết 60 quái ở Vô Luật Thành', d: 20, st: 6 }, { kind: 'tn', need: 1, text: 'Hoàn thành 1 lệnh truy nã người chính đạo', d: 25, st: 6 }];
  Q.gh.forEach((q, i) => { q.id = 'g' + i; q.have = 0; }); return Q.gh;
}
const ghTang = kind => { const g = globalThis.__tldGame; if (!g || !g.state || !g.state.online || !g.state.ol) return; for (const q of ghList(g.state)) if (q.kind === kind && !q.claimed && q.have < q.need) { q.have++; if (q.have >= q.need) note(`Hoàn thành: ${q.text} · mở Bảng nhiệm vụ để nhận thưởng`, [255, 226, 138]); } };
bus.on('ol_vl_ha', ({ dao }) => { const g = globalThis.__tldGame, b = g && g.state && g.state.ol && daoCua(g.state.ol); if (b && dao !== b) ghTang('dao'); }); bus.on('ol_truyna', () => ghTang('tn'));
function claimGh(game, q) { if (q.claimed || q.have < q.need) return; q.claimed = true; ogState(game.state).stone += q.st; addDiem(game.state.ol, q.d, q.text.toLowerCase()); toast(`+${q.d} ${PT_NAME[daoCua(game.state.ol)].toLowerCase()}, +${q.st} đá cường hóa`, true); bus.emit('sfx', 'upgrade'); save(game.state); }
function claim(game, q) {
  const st = game.state, g = ogState(st), lv = (st.ol && st.ol.lv) || 1;
  if (q.claimed || q.have < q.need) return;
  const br = daoCua(st.ol), pts = Math.round(q.rew.pts * (br === 'p' ? 1 + bac(st.ol, 'p').b.q : 1)); q.claimed = true; olGainExp(game, pts); g.stone += q.rew.stone; if (br) addDiem(st.ol, 8, 'nhiệm vụ ngày', true);
  const it = ogMake(st, null, ogTierOfLv(lv), q.rew.gq); ogGive(game, it);
  toast(`Nhận thưởng: +${pts.toLocaleString('vi-VN')} kinh nghiệm, +${q.rew.stone} đá, ${ogName(it)} (${OG_Q[it.q].name})${br ? `, +8 ${PT_NAME[br].toLowerCase()}` : ''}`, true); bus.emit('sfx', 'upgrade');
  const Q = oqState(st);
  if (!Q.bonus && Q.list.every(x => x.claimed)) { Q.bonus = true; const b = ogMake(st, null, ogTierOfLv(lv), 4); ogGive(game, b); if (br) addDiem(st.ol, 30, 'xong cả bảng nhiệm vụ'); toast(`Xong cả bảng hôm nay: thưởng thêm ${ogName(b)} · Địa phẩm!`, true); bus.emit('ol_daily_all'); }
  save(st);
}
function txt(ctx, s, x, y, sz = 14, col = '#f3e9d2', o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
export function drawOqPanel(ctx, game) {
  const st = game.state, Q = oqState(st), g = ogState(st), lv = (st.ol && st.ol.lv) || 1;
  const x = W / 2 - 440, y = 14, w = 880, h = 692, o = st.ol, br = daoCua(o), kT = br === 'p' ? 1 + bac(o, 'p').b.q : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(30,20,12,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, 'Bảng Nhiệm Vụ', x + w / 2, y + 34, 24, '#d9b56a', { align: 'center', bold: true });
  txt(ctx, `Theo cấp ${lv} · làm mới mỗi ngày · xong cả 6 việc trên thưởng thêm 1 món Địa phẩm${br ? ` và 30 ${PT_NAME[br].toLowerCase()}` : ''}${kT > 1 ? ` · bậc danh vọng: thưởng +${Math.round(kT * 100 - 100)}%` : ''}`, x + w / 2, y + 56, 13, '#c9b48a', { align: 'center', max: w - 40 });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  const hang = (q, ry, rh, thuong, col, fn) => {
    const done = q.have >= q.need; ctx.fillStyle = q.claimed ? 'rgba(80,80,80,0.18)' : done ? 'rgba(255,210,120,0.14)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x + 24, ry, w - 48, rh, 10); ctx.fill();
    const icon = { kill: '⚔', elite: '✦', boss: '☠', moc: '☠', any: '∞', dao: '⚔', vl: '☠', tn: '✎' }[q.kind] || '•'; txt(ctx, icon, x + 50, ry + rh / 2 + 9, 25, q.claimed ? '#888' : col || '#ffcf7a', { align: 'center' });
    txt(ctx, q.text, x + 80, ry + 23, 16, q.claimed ? '#999' : '#f3e9d2', { bold: true, max: 560 }); const bw = 190, k = Math.min(1, q.have / q.need), by = ry + rh - 20;
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 80, by, bw, 10); ctx.fillStyle = done ? '#9fe68a' : '#6fb6ff'; ctx.fillRect(x + 80, by, bw * k, 10); txt(ctx, `${Math.min(q.have, q.need)}/${q.need}`, x + 80 + bw + 8, by + 10, 13, '#f3e9d2'); txt(ctx, thuong, x + 338, by + 10, 13, col || '#ffe9b0', { max: 332 });
    if (q.claimed) txt(ctx, 'Đã nhận', x + w - 110, ry + rh / 2 + 5, 14, '#999', { align: 'center' }); else { const di = !done && (q.kind === 'kill' ? OL_MAPS[q.map] : q.kind === 'elite' || q.kind === 'any'); button(ctx, done ? 'Nhận thưởng' : di ? '▶ Tự đi tới' : 'Đang làm', x + w - 178, ry + (rh - 36) / 2, 140, 36, di ? () => { if (globalThis.__olTuDi) globalThis.__olTuDi(game, () => q.have >= q.need ? null : q.kind === 'kill' ? { sid: q.map, fight: true, key: q.type } : { sid: globalThis.__olBaiHop(game.state), fight: true, tinh: q.kind === 'elite' ? 1 : 0 }); } : fn, { size: 14, primary: done, disabled: !done && !di }); }
  };
  Q.list.forEach((q, i) => hang(q, y + 68 + i * 58, 53, `${Math.round(q.rew.pts * kT).toLocaleString('vi-VN')} kinh nghiệm · ${q.rew.stone} đá · 1 đồ ${OG_Q[q.rew.gq].name}${br ? ` · +8 ${PT_NAME[br].toLowerCase()}` : ''}`, OG_Q[q.rew.gq].col, () => claim(game, q)));
  const gy = y + 68 + 6 * 58 + 20, GH = ghList(st); txt(ctx, br === 'm' ? 'Việc của ma đạo' : br ? 'Treo thưởng truy sát ma tu' : 'Việc giang hồ', x + 28, gy + 2, 16, br ? PT_COL[br] : '#9fd8ff', { bold: true }); if (!br) txt(ctx, 'Lên cấp 10 chọn Chính Đạo hoặc Ma Đạo rồi mới nhận được: hạ người khác đạo, săn quái Vô Luật Thành, lệnh truy nã.', x + 28, gy + 34, 14, '#c9b48a', { max: w - 60 });
  else { button(ctx, 'Tới Vô Luật Thành', x + w - 212, gy - 16, 174, 32, () => { ui.ghTab = 'vl'; ui.panel = 'olgh'; }, { size: 13.5 }); GH.forEach((q, i) => hang(q, gy + 20 + i * 57, 53, `+${q.d} ${PT_NAME[br].toLowerCase()} · ${q.st} đá`, PT_COL[br], () => claimGh(game, q))); }
  button(ctx, 'Đổi 6 việc trên · 10 đá', x + 24, y + h - 40, 200, 32, () => {
    if (g.stone < 10) { toast('Cần 10 đá cường hóa.', false); return; } if (Q.list.some(q => q.claimed)) { toast('Đã nhận thưởng hôm nay, không đổi được nữa.', false); return; }
    g.stone -= 10; oqState(st, true); save(st);
  }, { size: 12 });
}
// làm mới nhiệm vụ thăng cấp ngay khi cấp đổi (không cần)
export function oqTick(game) { oqState(game.state); }
