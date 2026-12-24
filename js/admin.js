// ADMIN mở rộng: học mọi chiêu (kể cả chiêu độc quyền của boss), dùng mọi pháp tướng, sân thử chiêu riêng, hình nhân Cơ Vân Đạo.
import { W, H, bus, input, assets } from './core.js?v=128460';
import { ENEMIES, CHARACTERS, QUYEN } from './data.js?v=128460';
import { BOSS_EVO, CHAR_PT, TD_PT2, PT_LIB, HELL_SKILLS, BOSS_SUPPORT } from './entities.js?v=128460';
import { damage, addText, addFx, pfx, pfxDir, fitS, applyStatus, clearDebuffs, fx, hitFx, PFX, STATUS } from './combat.js?v=128460';
import { ui, button, FONT } from './ui.js?v=128460';
import { ptOn, ttOf, ttLines } from './thanthong.js?v=128460';

const INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }

// ---------- kho pháp tướng: riêng của nhân vật + boss + 56 pháp tướng tu tiên / thần thoại (giữ cho tiểu thế giới sau này) ----------
let _pts = null;
export function allPT() {
  if (_pts) return _pts;
  const L = [];
  const nm = k => (CHARACTERS[k] && CHARACTERS[k].name) || k;
  for (const k in BOSS_EVO) for (const P of BOSS_EVO[k].pts || (BOSS_EVO[k].pt ? [BOSS_EVO[k]] : [])) L.push({ art: P.pt, name: P.ptName, col: P.col, who: nm(k), kind: 'Boss' });
  for (const k in CHAR_PT) L.push({ art: CHAR_PT[k].pt, name: CHAR_PT[k].ptName, col: CHAR_PT[k].col, who: nm(k), kind: 'Nhân vật' });
  L.push({ art: TD_PT2.pt, name: TD_PT2.ptName, col: TD_PT2.col, who: 'Tạ Diệm', kind: 'Nhân vật' });
  for (const p of PT_LIB) L.push({ ...p, who: '', kind: 'Tu tiên · thần thoại' });
  return (_pts = L);
}
// ---------- mọi chiêu đã từng tạo cho địch / boss ----------
let _bsk = null;
export function allBossSkills() {
  if (_bsk) return _bsk;
  const L = [], seen = new Set();
  const add = (k, who) => { const n = k.name || (k.names && k.names[0]); if (!n || seen.has(n) || !k.type) return; seen.add(n); L.push({ ...k, name: n, who }); };
  for (const id in ENEMIES) { const d = ENEMIES[id]; if (/^admin_/.test(id)) continue; for (const k of d.skills || []) add(k, d.name || id); for (const ph of d.phases || []) for (const k of ph.skills || []) add(k, d.name || id); }
  for (const k in BOSS_EVO) { const E = BOSS_EVO[k], who = (CHARACTERS[k] && CHARACTERS[k].name) || k; if (E.s2) add(E.s2, who); if (E.bt) add({ type: 'bienthan', art: E.bt.art, name: E.bt.name, dur: 12 }, who); if (E.pa) add({ type: 'phaam', art: E.pa.art, name: E.pa.name, r: 260, dmg: 30 }, who); }
  add({ type: 'bienthan', art: 'sk_dhn_nb', name: 'Ma Hóa Biến Thân', dur: 12 }, 'Boss hình thái 4'); add({ type: 'phaam', art: 'sk_phaam', name: 'Phá Ấn Quyết', r: 260, dmg: 30 }, 'Boss hình thái 4');
  for (const k of HELL_SKILLS) add(k, 'Địa ngục'); for (const k of BOSS_SUPPORT) add(k, 'Công pháp phụ trợ của boss');
  return (_bsk = L);
}

// pháp tướng đang chọn: tự chọn trong bảng Pháp tướng (nhân vật đang điều khiển có pháp tướng riêng thì dùng làm mặc định)
export function myPT(game) { const p = game.player, c = game.state.ptCfg; return (c && c.art && allPT().find(x => x.art === c.art)) || (p && p.hero && p.hero.pt && allPT().find(x => x.art === p.hero.pt)) || allPT().find(x => x.art === 'pt_td'); }
// ---------- Tạ Diệm mở pháp tướng ----------
export function playerPT(game, P, dur = 28) {
  const p = game.player; if (!p || p.dead || !P || !PFX[P.art]) return false;
  if (p.ptT > 0) { addText(p.x, p.y - 150, 'Pháp tướng đang hiện thân · không thể thi triển chồng', DIM, 14); return false; }   // mỗi lúc chỉ một pháp tướng
  p.ptT = p.ptMax = dur; p.ptArt = P.art; p.ptName = P.name; p.ptCol = P.col || [255, 210, 120];
  addText(p.x, p.y - 210, '【' + P.name + '】', `rgb(${p.ptCol.join(',')})`, 30); addFx('shock', p.x, p.y, { life: 0.8, R: 320, col: p.ptCol, world: true });
  ptOn(p, game);
  (game.ultCast = game.ultCast || []).push({ name: P.name, t: 2.2, col: p.ptCol }); fx.shake = Math.max(fx.shake, 12); bus.emit('sfx', 'soul');
  return true;
}

// ---------- Tạ Diệm thi triển chiêu của boss ----------
function foes(game) { return game.enemies.filter(e => !e.dead && !e.yielded && !(e.ch && e.ch.hidden)); }
function nearestFoe(game, p, R = 1000) { let b = null, bd = R; for (const e of foes(game)) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; b = e; } } return b; }
export function castBossSkill(game, k) {
  const p = game.player; if (!p || p.dead || !k) return;
  const tg = nearestFoe(game, p), fd = p.dir != null ? p.dir : 0;
  const ang = tg ? Math.atan2(tg.y - p.y, tg.x - p.x) : [Math.PI / 2, Math.PI * 0.75, Math.PI, -Math.PI * 0.75, -Math.PI / 2, -Math.PI / 4, 0, Math.PI / 4][fd] || 0;
  const tx = tg ? tg.x : p.x + Math.cos(ang) * 260, ty = tg ? tg.y : p.y + Math.sin(ang) * 180;
  const dmg = (k.dmg || 26) * 1.6, art = k.art && PFX[k.art] ? k.art : 'g_heavy', col = k.col || [255, 210, 140];
  const hitAt = (x, y, r, mul = 1, st = 0.35) => { for (const e of foes(game)) if (Math.hypot(e.x - x, (e.y - y) * 1.6) < r) { if (damage(e, dmg * mul, p, { stagger: st, art })) hitFx(e, Math.atan2(e.y - y, e.x - x), col); } };
  addText(p.x, p.y - 170, k.name, '#ffd27a', 22); bus.emit('sfx', k.sfx || 'palm'); p.face && p.face(Math.cos(ang), Math.sin(ang), 0, true);
  const T = k.type;
  if (T === 'multi') { const n = k.n || 4; for (let i = 0; i < n; i++) { const a = k.ring ? i / n * Math.PI * 2 : Math.random() * Math.PI * 2, r = k.ring ? (k.spreadR || 180) : (i ? Math.random() * (k.spreadR || 180) : 0), x = tx + Math.cos(a) * r, y = ty + Math.sin(a) * r * 0.7;
      pfx(art, x, y + (k.r || 90) * 0.12, { s: fitS(art, (k.r || 90) * 2), speed: 1.2, world: true, delay: i * 0.06 }); hitAt(x, y, k.r || 90, 0.8); } fx.shake = Math.max(fx.shake, 9); }
  else if (T === 'ult') { const r = k.r || 300, x = k.self ? p.x : tx, y = k.self ? p.y : ty; pfx(art, x, y + r * 0.2, { s: fitS(art, r * 2.4), speed: 0.85, world: true }); addFx('shock', x, y, { life: 0.8, R: r * 1.1, col, world: true }); hitAt(x, y, r, 1.6, 0.8); fx.shake = Math.max(fx.shake, 16); (game.ultCast = game.ultCast || []).push({ name: k.name, t: 2, col }); }
  else if (T === 'nova') { const r = k.r || 230; pfx(art, p.x, p.y, { s: fitS(art, r * 2), speed: 1.1, world: true }); addFx('shock', p.x, p.y, { life: 0.5, R: r, col, world: true }); hitAt(p.x, p.y, r, 1, 0.5); fx.shake = Math.max(fx.shake, 10); }
  else if (T === 'aoe') { const r = k.r || 120; pfx(art, tx, ty + r * 0.12, { s: fitS(art, r * 2), speed: 1.2, world: true }); hitAt(tx, ty, r); fx.shake = Math.max(fx.shake, 7); }
  else if (T === 'wave' || T === 'beam') { const L = Math.min(k.range || 640, 900), cnt = k.count || 1;
    for (let n = 0; n < cnt; n++) { const a = ang + (n - (cnt - 1) / 2) * (k.spread || 0.25);
      for (let s = 1; s <= 5; s++) pfxDir(art, p.x + Math.cos(a) * L * s / 5, p.y - 50 + Math.sin(a) * L * s / 5, a, { s: fitS(art, 110), speed: 1.6, world: true, delay: s * 0.05 });
      for (const e of foes(game)) { const dx = e.x - p.x, dy = e.y - p.y, along = dx * Math.cos(a) + dy * Math.sin(a), off = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (along > 0 && along < L && off < 70) { if (damage(e, dmg * (cnt > 1 ? 0.6 : 1), p, { stagger: 0.3, art })) hitFx(e, a, col); } } } }
  else if (T === 'blink' || T === 'dash') { if (tg) { pfx('dexp', p.x, p.y, { s: 0.5, world: true }); const a0 = ang; p.x = tg.x - Math.cos(a0) * 70; p.y = tg.y - Math.sin(a0) * 40; game.scene && game.scene.collide && game.scene.collide(p);
      pfxDir(T === 'dash' ? art : 'g_slash', tg.x, tg.y - 40, a0, { s: fitS('g_slash', 150), world: true, speed: 1.5 }); if (damage(tg, dmg, p, { stagger: 0.4 })) hitFx(tg, a0, col); } }
  else if (T === 'heal') { const h = Math.round(p.maxHp * (k.pct || 0.12)); p.hp = Math.min(p.maxHp, p.hp + h); addText(p.x, p.y - 140, '+' + h, '#9ff0b0', 22); pfx('g_nbc', p.x, p.y - 40, { s: 0.9, world: true }); }
  else if (T === 'buff') { if (STATUS[k.st || 'cuong']) applyStatus(p, k.st || 'cuong', k.dur || 9); addFx('ring', p.x, p.y - 40, { color: '#ff9a6a', life: 0.6, world: true }); }
  else if (T === 'ward') { p.shieldT = Math.max(p.shieldT || 0, k.dur || 6); addFx('ring', p.x, p.y - 40, { color: '#ffe08a', life: 0.7, world: true }); }
  else if (T === 'bienthan') { clearDebuffs(p); if (STATUS.cuong) applyStatus(p, 'cuong', k.dur || 12); const h = Math.round(p.maxHp * 0.08); p.hp = Math.min(p.maxHp, p.hp + h); pfx(art, p.x, p.y + 10, { s: fitS(art, 320), world: true }); fx.shake = Math.max(fx.shake, 10); }
  else if (T === 'phaam') { const r = k.r || 260; pfx(art, p.x, p.y + 10, { s: fitS(art, r * 2.3), world: true, speed: 1.1 }); addFx('shock', p.x, p.y, { life: 0.6, R: r, col: [255, 200, 220], world: true });
    for (const e of foes(game)) if (Math.hypot(e.x - p.x, (e.y - p.y) * 1.4) < r) { damage(e, dmg, p, { stagger: 0.4 }); e.ptT = 0; e.btT = 0; e.wardT = 0; if (e.st2) for (const id in e.st2) if (STATUS[id] && STATUS[id].buff) delete e.st2[id]; addText(e.x, e.y - 150, 'Phá ấn!', '#ff9ad0', 18); } }
  else if (T === 'phaptuong') { const P = allPT().find(x => x.art === k.art) || { art: k.art, name: k.name, col: k.col }; playerPT(game, P); }
  else { pfx(art, tx, ty, { s: fitS(art, 220), world: true }); hitAt(tx, ty, 120); }
}

// ---------- phím tắt khi bật Admin: 7 · 8 · 9 = chiêu boss đã gán, O = pháp tướng đã chọn ----------
export function updateAdmin(game, dt) {
  const p = game.player; if (!p) return;
  if (p.ptT > 0) p.ptT -= dt;
  const A = game.state.admin;
  // Tạ Diệm tự có pháp tướng khi đã vào Tiên Thiên (hồi 90 giây); bật Admin thì dùng được mọi lúc, mọi loại
  if (game.pvp) return;   // 1 đấu 1: pháp tướng do pvp.js điều khiển
  // pháp tướng (phím O, R hoặc 4): không còn cần Tiên Thiên; mỗi lần hiện thân hồi 90 giây
  if (!A) { p.ptCd = (p.ptCd || 0) - dt; if (!game.cutscene && game.mode === 'play' && !p.dead && (input.hit('o') || input.hit('4') || (input.hit('r') && !(p.hero && p.hero.r)))) {
      if (p.ptT > 0) {} else if (p.ptCd > 0) addText(p.x, p.y - 150, `Pháp tướng hồi lại sau ${Math.ceil(p.ptCd)}s`, DIM, 14); else if (playerPT(game, myPT(game))) p.ptCd = 90; } return; }
  if (game.cutscene || game.mode !== 'play') return;
  const L = allBossSkills();
  ['7', '8', '9'].forEach((key, i) => { if (input.hit(key)) { const k = L.find(x => x.name === (A.bsk || [])[i]); if (k) castBossSkill(game, k); else addText(p.x, p.y - 150, 'Chưa gán chiêu cho phím ' + key + ' (bảng Admin → Chiêu boss)', DIM, 14); } });
  if (input.hit('o')) { const P = allPT().find(x => x.art === A.pt) || allPT().find(x => x.art === 'pt_td'); if (p.ptT > 0) p.ptT = Math.min(p.ptT, 1.1); else playerPT(game, P); }
}

// ---------- bảng chọn trong Admin ----------
const view = { tab: 0, page: 0 };
export function drawAdminExtra(ctx, game, x0, y0, back) {
  const st = game.state, A = st.admin = st.admin || {};
  if (view.tab === 1) {
    const L = allBossSkills(), per = 24, pages = Math.ceil(L.length / per); view.page = Math.min(view.page, pages - 1);
    text(ctx, `Mọi chiêu của boss / địch (${L.length}) · bấm để gán vào phím 7 · 8 · 9 (lần lượt) · nhấn phím để thi triển`, x0, y0 + 14, 15, '#9fe6ff', { bold: true, max: 880 });
    text(ctx, `Đang gán: 7 = ${(A.bsk || [])[0] || '—'} · 8 = ${(A.bsk || [])[1] || '—'} · 9 = ${(A.bsk || [])[2] || '—'}`, x0, y0 + 36, 12, DIM, { max: 880 });
    L.slice(view.page * per, view.page * per + per).forEach((k, i) => {
      const on = (A.bsk || []).includes(k.name);
      button(ctx, `${on ? '✓ ' : ''}${k.name} · ${k.who}`, x0 + (i % 3) * 292, y0 + 48 + Math.floor(i / 3) * 34, 284, 30, () => { A.bsk = A.bsk || []; if (on) A.bsk = A.bsk.filter(n => n !== k.name); else { A.bsk.push(k.name); if (A.bsk.length > 3) A.bsk.shift(); } }, { size: 11, primary: on });
    });
    button(ctx, '◀', x0, y0 + 330, 60, 30, () => { view.page = (view.page + pages - 1) % pages; }, { size: 14 });
    text(ctx, `${view.page + 1}/${pages}`, x0 + 100, y0 + 351, 14, INK, { align: 'center' });
    button(ctx, '▶', x0 + 140, y0 + 330, 60, 30, () => { view.page = (view.page + 1) % pages; }, { size: 14 });
  } else if (view.tab === 2) {
    const L = allPT(), per = 18, pages = Math.ceil(L.length / per); view.page = Math.min(view.page, pages - 1);
    text(ctx, `Mọi pháp tướng (${L.length}) · chọn rồi nhấn phím O để mở / thu pháp tướng`, x0, y0 + 14, 15, '#9fe6ff', { bold: true, max: 880 });
    L.slice(view.page * per, view.page * per + per).forEach((P, i) => {
      const on = A.pt === P.art;
      button(ctx, `${on ? '✓ ' : ''}${P.name}${P.who ? ' · ' + P.who : ''}`, x0 + (i % 3) * 230, y0 + 28 + Math.floor(i / 3) * 44, 222, 38, () => { A.pt = P.art; }, { size: 11, primary: on });
    });
    // xem trước pháp tướng đang chọn
    const P = L.find(x => x.art === A.pt), im = P && assets.img['pfx/pfx_' + P.art + '_b'], m = P && PFX[P.art];
    if (im && m) { const h = 180, s = h / m.fh; ctx.drawImage(im, 0, 0, m.fw, m.fh, x0 + 700 + (180 - m.fw * s) / 2, y0 + 20, m.fw * s, h); text(ctx, P.kind, x0 + 790, y0 + 214, 12, DIM, { align: 'center' });
      const tt = ttOf(P.art, P.name); text(ctx, 'Thần thông · ' + tt.name, x0 + 700, y0 + 230, 12, '#ffd27a', { bold: true, max: 180 }); ttLines(tt).forEach((l, j) => text(ctx, '· ' + l, x0 + 700, y0 + 244 + j * 11, 10, INK, { max: 185 })); }
    button(ctx, '◀', x0, y0 + 330, 60, 30, () => { view.page = (view.page + pages - 1) % pages; }, { size: 14 });
    text(ctx, `${view.page + 1}/${pages}`, x0 + 100, y0 + 351, 14, INK, { align: 'center' });
    button(ctx, '▶', x0 + 140, y0 + 330, 60, 30, () => { view.page = (view.page + 1) % pages; }, { size: 14 });
    button(ctx, 'Mở pháp tướng ngay', x0 + 220, y0 + 330, 200, 30, () => { playerPT(game, P || L[0]); }, { size: 13, primary: true });
  }
  else if (view.tab === 3) {
    const L = globalThis.__bigChapters ? globalThis.__bigChapters() : [];
    text(ctx, 'Bắt đầu nhiệm vụ ở các chương lớn · tiến tới: nhận đủ cờ / thưởng như bỏ qua chương · lùi lại: chạy lại từ đầu chương', x0, y0 + 14, 15, '#9fe6ff', { bold: true, max: 880 });
    L.forEach(([c, n], i) => button(ctx, `Chương ${c} · ${n}`, x0 + (i % 3) * 292, y0 + 32 + Math.floor(i / 3) * 40, 284, 34, () => { ui.panel = null; view.tab = 0; globalThis.__jumpChapter && globalThis.__jumpChapter(c); }, { size: 13, primary: true }));
  }
  if (view.tab) button(ctx, '← Quay lại', x0 + 700, y0 + 330, 160, 30, () => { view.tab = 0; view.page = 0; }, { size: 13 });
  return !!view.tab;
}
export function adminTab(t) { view.tab = t; view.page = 0; }

// ---------- sân thử chiêu riêng + hình nhân Cơ Vân Đạo ----------
ENEMIES.admin_cvd = { char: 'covandao', name: 'Hình nhân Cơ Vân Đạo', realm: 0, hp: 120000, dmg: 0, speed: 0, sight: 0, reach: 0, windup: 99, scale: 1.15, still: true, boss: true, tint: null };
export function learnAll(st) {
  st.quyen = st.quyen || { cur: 'coban', own: { coban: 1 } }; for (const q of QUYEN) st.quyen.own[q.id] = Math.max(st.quyen.own[q.id] || 0, 1);
  st.admin = st.admin || {}; st.admin.allSide = true;
}
