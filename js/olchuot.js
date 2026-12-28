// ============================================================
// ĐI BẰNG CHUỘT TRÁI (bản Online, máy tính)
//  · Bấm xuống đất: chạy tới chỗ ấy, tự vòng qua vật cản · giữ chuột: chạy theo con trỏ
//  · Bấm vào người dân: chạy tới rồi tự bắt chuyện · bấm vào quái: chạy tới, ghim và đánh thường tới khi nó gục · bấm vào cổng: đi qua cổng
//  · Chuột phải: đánh thường tại chỗ (việc cũ của chuột trái)
//  · Bấm phím đi, kéo cần điều hướng, mở bảng: chuột nhường ngay
//  Hướng đi đưa qua globalThis.__joy, cùng lối với cần điều hướng trên điện thoại, nên thiền, tự đi, tự đánh, độ kiếp đều hiểu là người chơi đang tự điều khiển.
// ============================================================
import { bus, input, gfx } from './core.js?v=479046';
import { ui } from './ui.js?v=479046';
import { navSteer, navClear, los, walkable, toiGan } from './olnav.js?v=479046';
import { ghim, laNguoi } from './olghim.js?v=479046';
import { OL_CLASSES, OL_RANGE } from './oldata.js?v=479046';
import { HX } from './olx.js?v=479046';

const now = () => performance.now(), PHIM = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
// lệnh đang chạy: { k: 'dat' | 'nguoi' | 'quai' | 'cong' | 'cho', x, y, o, sid, giu: còn đè chuột, theo: đang chạy theo con trỏ, t0 }
let C = null, tay = null, dau = null;
const joy = v => { if (v) globalThis.__joy = tay = v; else { if (tay && globalThis.__joy === tay) globalThis.__joy = null; tay = null; } };
function thoi(game) { C = null; joy(null); game._chuot = 0; navClear(game, 'chuot'); }
const song = e => e && !e.dead && !e.friendly && !e.yielded && !e.hidden;
// mặt bảng cố định (thanh máu, bản đồ nhỏ, ô nhiệm vụ): bấm vào khoảng trống trên bảng thì không đi
const MAT = [[0, 0, 362, 116], [1036, 0, 244, 196], [10, 152, 334, 108]], trenBang = (x, y) => MAT.some(r => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]);
const duocDi = game => { const p = game.player; return !gfx.touch && game.mode === 'play' && p && !p.dead && !p.locked && !ui.panel && !ui.map && !ui.dialog && !ui.ask && !ui.menu && !ui.keys && !game.cutscene && !game._xem && game.scene && !game.scene.loading; };
// người dân nằm dưới con trỏ (đứng trước nhất)
function nguoiDuoi(game, mx, my) {
  const sc = game.scene, z = sc.zoom || 1; let b = null; for (const n of game.npcs || []) { if (!n.def || n.hidden || (!n.def.talk && !n.def.act && !n.def.fn)) continue; const [x, y] = sc.toScreen(n.x, n.y), s = (n.scale || 0.85) / 0.85 * z;
    if (Math.abs(mx - x) < Math.max(22, 34 * s) && my < y + 10 && my > y - Math.max(60, 128 * s) && (!b || n.y > b.y)) b = n; } return b;
}
// bấm vào quái, vào người đang giao đấu (olghim.js gọi): trả về true là chuột lo việc chạy tới đánh
globalThis.__chuotQuai = e => { const game = globalThis.__tldGame; if (!game || !duocDi(game) || !song(e)) return false; if (game.state.autoFight && !laNguoi(e)) return true;   // đang tự đánh: ghim là đủ, máy tự chạy tới
  if (game._olRoute) game._olRoute = null; C = { k: 'quai', o: e, x: e.x, y: e.y, sid: game.scene.id, t0: now() }; navClear(game, 'chuot'); return true; };

function nhan(game, m) {   // cú bấm xuống mặt đất (nút, quái đã được xét trước)
  const sc = game.scene, p = game.player, [x, y] = sc.toWorld(m.rx ?? m.x, m.ry ?? m.y), L = { x, y, sid: sc.id, t0: now(), giu: 1 }; navClear(game, 'chuot');
  if (!game._kiep) {
    const n = nguoiDuoi(game, m.rx ?? m.x, m.ry ?? m.y); if (n) { C = { ...L, k: 'nguoi', o: n, x: n.x, y: n.y + 46, giu: 0 }; return; }
    const g = (sc.def.portals || []).find(q => Math.hypot(q.x - x, q.y - y) < (q.r || 70) * 0.9); if (g && !g.tele) { C = { ...L, k: 'cong', o: g, x: g.x, y: g.y }; dau = { x: g.x, y: g.y, t: now() }; return; }
    const s = (sc.def.spots2 || []).find(q => !q.hidden && Math.hypot(q.x - x, (q.y - 20 - y)) < 58); if (s) { C = { ...L, k: 'cho', o: s, x: s.x, y: s.y + 30, giu: 0 }; dau = { x: s.x, y: s.y + 30, t: now() }; return; }
    if (!walkable(sc, x, y)) { const q = toiGan(sc, p.x, p.y, x, y); if (q) [L.x, L.y] = q; }
  }
  C = { ...L, k: 'dat' }; dau = { x: C.x, y: C.y, t: now() };
}
// chạy tới (x, y): true khi đã tới, null khi hết đường
function toi(game, x, y, dt, near) {
  const p = game.player, d = Math.hypot(x - p.x, y - p.y); if (d <= near) { joy(null); return true; }
  if (game._kiep) { joy([(x - p.x) / d, (y - p.y) / d]); return false; }
  const v = navSteer(game, 'chuot', x, y, dt, near); if (v === 'here') { joy(null); return true; } if (v === 'fail') { joy(null); return null; } joy(v); return false;
}
export function chuotTick(game, dt) {
  const m = input.mouse; if (!duocDi(game)) { if (C) thoi(game); return; }
  if (C && (C.sid !== game.scene.id || PHIM.some(k => input.down(k)) || (tay && globalThis.__joy !== tay))) thoi(game);
  if (m.rclicked) input.pressed.add('j');
  if (m.clicked) { m.clicked = false; if (!trenBang(m.x, m.y)) nhan(game, m); }
  if (!C) return; const p = game.player; game._chuot = C.k === 'quai' ? 2 : 1;
  if (C.giu) { if (!m.down) C.giu = 0; else if (now() - C.t0 > 190) { [C.x, C.y] = game.scene.toWorld(m.rx ?? m.x, m.ry ?? m.y); C.k = 'dat'; C.theo = 1; dau = null; } }
  if (C.k === 'dat') {
    if (C.theo && C.giu) { const dx = C.x - p.x, dy = C.y - p.y, l = Math.hypot(dx, dy); if (l < 26) return joy(null); if (game._kiep || l < 90 || los(game.scene, p.x, p.y, C.x, C.y, true)) { C.q = null; navClear(game, 'chuot'); return joy([dx / l, dy / l]); }
      if (!C.q || (C.qt -= dt) <= 0) { C.qt = 0.22; C.q = !C.xa && walkable(game.scene, C.x, C.y) ? [C.x, C.y] : toiGan(game.scene, p.x, p.y, C.x, C.y) || [p.x, p.y]; }   // con trỏ nằm trên mái nhà, mặt hồ: chạy tới chỗ đi được gần nó nhất
      const r = toi(game, C.q[0], C.q[1], dt, 20); C.xa = r === null ? 1 : 0; if (r === null) C.q = null; return; }
    if (C.theo && C.q) { [C.x, C.y] = C.q; C.q = null; }   // vừa nhả chuột: chạy nốt tới chỗ đang nhắm
    const r = toi(game, C.x, C.y, dt, 12); if (r) return thoi(game);
    if (r === null) { if (C.lai || game._kiep) return thoi(game); C.lai = 1; const q = toiGan(game.scene, p.x, p.y, C.x, C.y); if (!q || Math.hypot(q[0] - p.x, q[1] - p.y) < 20) return thoi(game); [C.x, C.y] = q; navClear(game, 'chuot'); if (dau) { dau.x = q[0]; dau.y = q[1]; } }
    return;
  }
  if (C.k === 'nguoi') { const n = C.o; if (!(game.npcs || []).includes(n)) return thoi(game); const gan = Math.hypot(n.x - p.x, n.y - p.y) < 88, r = gan || toi(game, n.x, n.y + 46, dt, 40); if (r) { thoi(game); if (globalThis.__noiVoi) globalThis.__noiVoi(n); } else if (r === null) thoi(game); return; }
  if (C.k === 'cho') { const r = toi(game, C.x, C.y, dt, 46); if (r) { thoi(game); input.pressed.add('e'); } else if (r === null) thoi(game); return; }
  if (C.k === 'cong') { const g = C.o, D = game.scene.def; if (C.ra) { if ((C.ra -= dt) <= 0) return thoi(game); } else { const r = toi(game, g.x, g.y, dt, 8); if (r === null) return thoi(game); if (!r) return; C.ra = 1; }   // tới giữa cổng rồi thì bước hẳn ra ngoài mép
    const doc = g.y < 150 || g.y > D.h - 150; joy(doc ? [0, g.y < 150 ? -1 : 1] : [g.x < 150 ? -1 : 1, 0]); return; }
  if (C.k === 'quai') { const e = C.o, ng = laNguoi(e); if (!song(e) || (!ng && (!game.enemies.includes(e) || p._ghim !== e))) return thoi(game);
    if (ng) p._ngam = [e, now() + 700]; else p._ghimT = now();
    const d = Math.hypot(e.x - p.x, (e.y - p.y) * 1.2), tam = OL_CLASSES[game.state.ol.cls].ranged ? OL_RANGE.far * 0.86 : 118 * (p.olXa || 1) + (e.r || 22) * 0.5;
    if (d > tam) { if (toi(game, e.x, e.y, dt, tam * 0.8) === null) thoi(game); } else { joy(null); navClear(game, 'chuot'); input.pressed.add('j'); } }
}
// con trỏ đổi hình khi rê lên người dân, quái, nút bấm
let hinh = '';
export function chuotHinh(game, cv) {
  if (gfx.touch || now() - (input.mouse.rt || 0) > 300) return; const m = input.mouse, x = m.rx ?? m.x, y = m.ry ?? m.y;
  const n = ui.buttons.some(b => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) || (duocDi(game) && !game._kiep && !!nguoiDuoi(game, x, y)) ? 'pointer' : 'default'; if (n !== hinh) { hinh = n; cv.style.cursor = n; }
}
// vết bấm: vòng co lại quanh chỗ sẽ tới, mờ dần khi đang chạy
HX.ground.push(g => {
  const d = dau; if (!d) return; const t = (now() - d.t) / 1000, con = C && !C.theo && (C.k === 'dat' || C.k === 'cong' || C.k === 'cho'); if (!con && t > 0.45) { dau = null; return; }
  const k = Math.min(1, t / 0.3), r = 34 - 14 * k, a = con ? (t < 0.3 ? 0.95 : 0.5 + 0.2 * Math.sin(t * 5)) : Math.max(0, 1 - t / 0.45); g.save(); g.translate(d.x, d.y); g.scale(1, 0.52); g.globalAlpha = a; g.lineWidth = 4; g.strokeStyle = 'rgba(40,22,6,0.55)'; g.beginPath(); g.arc(0, 0, r + 1.5, 0, 7); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#ffe28a'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  g.fillStyle = '#ffe28a'; for (let i = 0; i < 4; i++) { const u = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(u), s = Math.sin(u), q = r + 15 - 7 * k; g.beginPath(); g.moveTo(c * (q - 9), s * (q - 9)); g.lineTo(c * q - s * 6, s * q + c * 6); g.lineTo(c * q + s * 6, s * q - c * 6); g.fill(); } g.restore();
});
void bus; void ghim;
