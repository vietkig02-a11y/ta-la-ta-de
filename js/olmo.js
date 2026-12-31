// ============================================================
// BIA MỘ (bản Online): ai gục ngã thì chỗ ấy mọc lên một tấm bia, sống lại thì bia chìm xuống đất
//  · Của mình, của người chơi khác, của đạo hữu máy đều có; ma đạo dựng bia ma. Luận võ, tâm ma là so tài nên không dựng
//  · Trong lúc gục: kéo màn hình (hoặc nút di chuyển, W A S D) để đưa mắt đi khắp bản đồ. Bấm "Hồi sinh" mới hiện bảng hồi sinh (olsinh.js)
//  Tranh: olu_bia (4 khung lửa × 2 hàng: bia đá, bia ma)
// ============================================================
import { KIN } from './hk.js?v=742025';
import { W, H, bus, input, gfx } from './core.js?v=742025';
import { ui, button } from './ui.js?v=742025';
import { addFx } from './combat.js?v=742025';
import { panel, txt, DIM } from './olui.js?v=742025';
import { art, cell } from './olart.js?v=742025';
import { HX } from './olx.js?v=742025';
import { olBranch } from './oldata.js?v=742025';
import { netActors } from './olnet.js?v=742025';

const G = () => KIN.__tldGame, now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MOC = 0.7, GIU = 16000, DAU = { duel: 1, vodai: 1, tamma: 1, thi: 1 }, RONG = 128;   // gục bao lâu thì bia mọc · bia của đạo hữu máy đứng bao lâu · bề ngang bia
const L = []; let CHO = '';
const maCua = a => a.isPlayer ? olBranch(a.state.ol) === 'm' : !!(a.h && a.h.br === 'm'), tenCua = a => a.isPlayer ? '' : (a.h && a.h.n) || a.n || '';
function dung(a) {
  const q = { a, x: a.x, y: a.y, ma: maCua(a), n: tenCua(a), t: now(), het: 0, xa: !!a.isRemote }; L.push(q); if (L.length > 14) { const i = L.findIndex(z => !z.a.isPlayer && z !== q); if (i >= 0) L.splice(i, 1); }
  art('olu_bia'); if (!gfx.many || a.isPlayer) addFx('mist', q.x, q.y - 12, { life: 0.7 }); if (a.isPlayer) { addFx('shock', q.x, q.y, { life: 0.5, R: 90, col: q.ma ? [220, 60, 160] : [150, 200, 235], world: true }); bus.emit('sfx', { n: 'bia_mo', v: 0.9 }); } return q;
}
const xet = a => { if (a.dead && a.deadT > MOC && !a._mo && !a.hidden && !a.nb) a._mo = dung(a); };   // nb: nhân bản trên đường buôn, tan thành khói
// ---------- ĐƯA MẮT QUAN SÁT ----------
const huong = () => { const j = KIN.__joy; if (j && (j[0] || j[1])) return j; const k = (a, b) => input.down(a) || input.down(b) ? 1 : 0, x = k('d', 'arrowright') - k('a', 'arrowleft'), y = k('s', 'arrowdown') - k('w', 'arrowup'); return x || y ? [x, y] : null; };
const ranh = () => !ui.panel && !ui.menu && !ui.map && !ui.dialog && !ui.ask;
function nhin(game, dt) {
  const p = game.player, sc = game.scene; if (!p.dead || !(p.deadT > 0.5) || game._kiep) { game._xem = null; return; }
  const X = game._xem || (game._xem = { x: p.x, y: p.y }), z = sc.zoom, vw = W / z, vh = H / z, v = ranh() && huong(); if (v) { X.x += v[0] * 660 * dt / z; X.y += v[1] * 660 * dt / z; }
  X.x = vw >= sc.w ? sc.w / 2 : clamp(X.x, vw / 2, sc.w - vw / 2); X.y = vh >= sc.h ? sc.h / 2 : clamp(X.y, vh / 2 + 40, sc.h - vh / 2 + 40);
}
let keo = null;
addEventListener('pointerdown', e => { const g = G(); if (g && g._xem && ranh() && e.target && e.target.tagName === 'CANVAS') keo = { id: e.pointerId, x: e.clientX, y: e.clientY, r: e.target.getBoundingClientRect() }; });
addEventListener('pointermove', e => { if (!keo || e.pointerId !== keo.id) return; const g = G(), X = g && g._xem; if (!X) { keo = null; return; } const z = g.scene.zoom; X.x -= (e.clientX - keo.x) * W / keo.r.width / z; X.y -= (e.clientY - keo.y) * H / keo.r.height / z; keo.x = e.clientX; keo.y = e.clientY; });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { keo = null; });

HX.tick.push((game, dt) => {
  const p = game.player, sc = game.scene, t = now(); if (!p || !sc) return; const cho = `${sc.id}~${(game.state.ol || {}).khu || 1}~${game._inst ? game._inst.kind : ''}`; if (cho !== CHO) { CHO = cho; L.length = 0; if (p._mo) p._mo = null; }
  nhin(game, dt); const N = netActors(game);
  if (!game._kiep && !DAU[game._inst && game._inst.kind]) { xet(p); for (const a of N) xet(a); for (const a of game.allies) if (a.isHero) xet(a); for (const a of game.enemies) if (a.isHero) xet(a); }
  for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (!q.het && (!q.a.dead || (q.xa ? !N.includes(q.a) : !q.a.isPlayer && t - q.t > GIU))) { q.het = t; if (q.a._mo === q) q.a._mo = null; } if (q.het && t - q.het > 460) L.splice(i, 1); }
});
function ve(g, q) {
  const t = now(), u = Math.min(1, (t - q.t) / 560), d = q.het ? clamp((t - q.het) / 460, 0, 1) : 0, cao = RONG * 234 / 208, len = 1 - Math.pow(1 - u, 3), chim = (1 - len + d * d) * cao, lac = u < 1 ? Math.sin(t / 19) * 2.2 * (1 - u) : 0;
  g.save(); g.globalAlpha = 0.34 * (1 - d) * len; g.fillStyle = '#000'; g.beginPath(); g.ellipse(q.x, q.y + 1, 58, 15, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  if (chim > 0.5) { g.beginPath(); g.rect(q.x - RONG, q.y - cao - 20, RONG * 2, cao + 34); g.clip(); } g.imageSmoothingQuality = 'high'; cell(g, 'olu_bia', 4, 2, (q.ma ? 4 : 0) + Math.floor(t / 150 + q.x) % 4, q.x + lac, q.y + 14 + chim, RONG, { py: 0.965 }); g.restore();
}
HX.act.push(() => L.map(q => ({ x: q.x, y: q.y, sortY: q.y + 2, draw: g => ve(g, q) })));
HX.lab.push((ctx, game) => { for (const q of L) { if (q.het) continue; const [x, y] = game.scene.toScreen(q.x, q.y - 134); if (x < -80 || x > W + 80 || y < 10 || y > H) continue; txt(ctx, q.n ? `Mộ ${q.n}` : 'Mộ của ngươi', x, y, 13, q.ma ? '#ffb0d8' : '#d6e6ee', { align: 'center', bold: true, stroke: 4 }); } });

// ---------- LÚC GỤC: nút Hồi sinh ở giữa dưới ----------
HX.hudTop.push((ctx, game) => {
  const p = game.player, S = game._sinh, X = game._xem; if (!X || !p || ui.panel || (KIN.__olVdDoi && KIN.__olVdDoi() !== undefined)) return; const xa = Math.hypot(X.x - p.x, X.y - p.y) > 240, goi = 'Kéo màn hình hoặc dùng nút di chuyển để quan sát xung quanh';
  if (!S || S.go) { if (game._inst) txt(ctx, goi, W / 2, H / 2 - 26, 14, '#ffe9b0', { align: 'center', stroke: 4 }); return; }
  const w = 400, h = 134, x = W / 2 - w / 2, y = H - 252; panel(ctx, x, y, w, h, { alpha: 0.9, col: 'rgba(255,170,120,0.85)' });
  txt(ctx, S.ve ? 'Linh mạch bùng nổ, ngươi đã gục ngã' : S.by ? `Bị ${S.by} đánh gục` : 'Ngươi đã gục ngã', x + w / 2, y + 27, 17, '#ffb08a', { align: 'center', bold: true, max: w - 30 }); txt(ctx, goi, x + w / 2, y + 47, 12.5, DIM, { align: 'center', max: w - 24 });
  const cho = S.pick ? Math.max(0, Math.ceil(S.RZ - S.t)) : 0; button(ctx, S.pick ? `Đang tụ hồn… ${cho} giây` : gfx.touch ? 'Hồi sinh' : 'Hồi sinh (E)', x + (xa ? 16 : 90), y + 58, 220, 50, () => { ui.panel = 'olsinh'; bus.emit('sfx', 'ui_mo'); }, { size: 20, primary: true });
  if (xa) button(ctx, '◎  Về bia mộ', x + 246, y + 58, 138, 50, () => { X.x = p.x; X.y = p.y; }, { size: 15 });
  const n = S.auto && !S.pick ? Math.max(0, Math.ceil((S.ve ? 5 : S.TOWN) - S.t)) : 0; if (n) txt(ctx, `Đang treo máy · ${n} giây nữa tự về làng`, x + w / 2, y + 125, 12, DIM, { align: 'center', max: w - 24 });
});
