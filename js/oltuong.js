// ============================================================
// TƯỢNG ĐÀI NGƯỜI TRÊN VẠN NGƯỜI (bản Online)
//  · Người đứng đầu Đại Chiến Liên Server được dựng hình trên bệ ở hai thành an toàn chính: Thành Vân Sơn và Thượng Thành
//  · Ai đi ngang cũng có nút Tán thưởng: 5 lần mỗi ngày, mỗi lần có 35% được quà · chạm vào tượng để xem thông tin người ấy
//  · Chính mình đứng đầu thì người khác tán thưởng mình, tới tượng nhận lễ
//  · Tắt bot (olcfg.js): cả server chung một pho tượng, ghi ở sổ 'tuong' của máy chủ { i, n, c, b, l, s, t, k: lượt tán thưởng }. Người đứng cuối trận Liên Server từ 5 người thật trở lên tự ghi tên mình; chưa có ai thì bệ để trống
//  o.vd = { id, n, cls, br, lv, sv, me, t, khen, nhan } · o.vdK = { d, n } · o.vdN = { t, k } số lượt tán thưởng đã nhận lễ
//  Ảnh: olu_be.webp (bệ đá) · pfx nh_hoan (pháo hoa) · olu_phai ô 5 (bàn tay vỗ) — Gemini vẽ
// ============================================================
import { bus, gfx } from './core.js?v=655139';
import { addText } from './combat.js?v=655139';
import { ui, toast, note } from './ui.js?v=655139';
import { save } from './quest.js?v=655139';
import { txt } from './olui.js?v=655139';
import { art, cell } from './olart.js?v=655139';
import { OL_CLASSES, olBranch, olMobGold } from './oldata.js?v=655139';
import { idlePose } from './sprites.js?v=655139';
import { atlases } from './entities.js?v=655139';
import { heroArt, heroOf, brOf, nameOf, inspectBot } from './olbot.js?v=655139';
import { drawPlaque, TB } from './oldanh.js?v=655139';
import { SV } from './ollien.js?v=655139';
import { bangXHMay } from './olwdiem.js?v=655139';
import { giveGem, randGem, gemName } from './olextra.js?v=655139';
import { givePhu, randPhu, phuName } from './olphu.js?v=655139';
import { ogState } from './olgear.js?v=655139';
import { skAround } from './olskfx.js?v=655139';
import { serverNews, loanTin } from './olbao.js?v=655139';
import { HX } from './olx.js?v=655139';
import { OL_BOT } from './olcfg.js?v=655139';
import { NET, myId, peer } from './olnet.js?v=655139';

const now = () => performance.now(), fmt = n => Math.round(n).toLocaleString('vi-VN'), G = () => globalThis.__tldGame, rand = (a, b) => a + Math.random() * (b - a);
export const CHO = { ol_vanson: [1722, 762], ol_thuongthanh: [1536, 1118] }, KHEN_NGAY = 5;
const W0 = 198, H0 = W0 * 602 / 720, day = () => new Date().toLocaleDateString('en-CA');
// ---------- người đang được dựng tượng ----------
const TRONG = 'Người đứng lại cuối cùng ở trận Đại Chiến Liên Server từ 5 người trở lên sẽ được dựng tượng ở đây.';
let CHU = null, PH = null; const chu = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n), sn = (v, a, b) => { v = Math.floor(+v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a; };
const nhanChu = v => { CHU = v && typeof v === 'object' && v.i && v.n && OL_CLASSES[v.c] ? { id: chu(v.i, 32), n: chu(v.n, 24), cls: v.c, br: v.b === 'm' ? 'm' : 'p', lv: sn(v.l, 1, 100), sv: sn(v.s, 0, 4), t: sn(v.t, 0, 9e12), khen: sn(v.k, 0, 1e7) } : null; };
const ghiChu = q => { nhanChu(q); if (NET.ph) NET.ph.keep('tuong', q); }, goiChu = (q, k) => ({ i: q.id, n: q.n, c: q.cls, b: q.br, l: q.lv, s: q.sv, t: q.t, k });
if (!OL_BOT) HX.tick.push(() => { if (NET.ph !== PH) { PH = NET.ph; CHU = null; if (PH) PH.watch('tuong', nhanChu); } });
export function voDich(o) {   // null: chưa có ai đăng đỉnh
  if (!OL_BOT) return CHU && { ...CHU, me: CHU.id === myId() ? 1 : 0 };
  const q = o.vd, t = Date.now(); if (q && q.n && t - q.t < (q.me ? 72 : 24) * 36e5) return q;
  const k = Math.floor(t / 864e5), L = bangXHMay(o, 'lien').filter(x => !x.me), c = L[k % Math.min(6, L.length)] || { id: 2100, ...nameOf(2100), sv: 1 };   // chưa đánh trận nào, hoặc đã qua ngày: người đứng đầu trận đêm qua
  return o.vd = { id: c.id, n: c.n, cls: c.cls, br: brOf(c.id), lv: Math.max(60, Math.min(100, o.lv + 2)), sv: c.sv || 0, t, khen: 180 + (c.id * 37) % 900 };
}
globalThis.__olVoDich = (o, l) => {
  if (!OL_BOT) { if (!l.me) return; const q = { i: myId(), n: o.nm || 'Ngươi', c: o.cls, b: olBranch(o), l: o.lv, s: l.sv || 0, t: Date.now(), k: 0 }; o.vdN = { t: q.t, k: 0 }; ghiChu(q); return loanTin(`【Liên server】 Tượng ${q.n} đã dựng ở Thành Vân Sơn và Thượng Thành, mời đạo hữu tới tán thưởng!`); }
  if (l.me) o.vd = { me: 1, n: o.nm || 'Ngươi', cls: o.cls, br: olBranch(o), lv: o.lv, sv: 0, t: Date.now(), khen: 12, nhan: Date.now() }; else o.vd = { id: l.id, n: l.n, cls: l.cls, br: brOf(l.id), lv: l.lv, sv: l.team || 0, t: Date.now(), khen: 40 + Math.floor(Math.random() * 60) };
  serverNews(`【Liên server】 Tượng ${o.vd.n} đã dựng ở Thành Vân Sơn và Thượng Thành, mời đạo hữu tới tán thưởng!`, { col: '#ffd76a' });
};
export const khenCon = o => { const q = o.vdK && o.vdK.d === day() ? o.vdK : (o.vdK = { d: day(), n: 0 }); return Math.max(0, KHEN_NGAY - q.n); };

// ---------- tán thưởng ----------
let cd = 0, tuT = 0; const FX = [];
const phao = (x, y) => skAround('nh_hoan', { x, y: y - H0 * 0.72 }, 330);
const vo = (x, y) => { FX.push({ x: x + rand(-50, 50), y, t: now() }); if (FX.length > 8) FX.shift(); };
export function tanThuong(game) {
  const st = game.state, o = st.ol, q = voDich(o), C = CHO[game.scene.id], p = game.player, t = now(); if (!C || t < cd) return; cd = t + 1100; if (!q) return toast(TRONG, false);
  if (q.me) {   // chính mình: nhận lễ của người qua đường
    const N = OL_BOT ? null : o.vdN && o.vdN.t === q.t ? o.vdN : (o.vdN = { t: q.t, k: 0 }), n = Math.min(60, N ? q.khen - N.k : Math.floor((Date.now() - (q.nhan || q.t)) / 4 / 60e3)); if (n < 1) return toast(N ? 'Chưa có thêm ai tán thưởng, lát nữa quay lại nhận lễ.' : 'Người qua đường đang ngắm tượng của ngươi, lát nữa quay lại nhận lễ.', false); if (N) N.k += n; else { q.nhan = Date.now(); q.khen += n; } const v = Math.round(olMobGold(o.lv) * 7) * n; o.gold += v; if (n >= 20) o.items.da_mm = (o.items.da_mm || 0) + 1; phao(C[0], C[1]); toast(`${n} người đã tán thưởng ngươi: +${fmt(v)} bạc${n >= 20 ? ', +1 Đá may mắn' : ''}`, true); bus.emit('sfx', 'upgrade'); return save(st);
  }
  if (!khenCon(o)) return toast(`Hôm nay đã tán thưởng đủ ${KHEN_NGAY} lần, mai lại tới.`, false); o.vdK.n++; if (OL_BOT) q.khen++; else if (CHU) ghiChu(goiChu(CHU, CHU.khen + 1)); phao(C[0], C[1]); vo(p.x, p.y - 150); bus.emit('sfx', 'ding');
  const r = Math.random(), it = (k, n) => { o.items[k] = (o.items[k] || 0) + n; }; let s = '';
  if (r < 0.14) { const v = Math.round(olMobGold(o.lv) * 80); o.gold += v; s = `${fmt(v)} bạc`; } else if (r < 0.22) { ogState(st).stone += 5; s = '5 đá cường hóa'; } else if (r < 0.27) { const k = randGem(o.lv >= 60 ? 3 : 2); giveGem(st, k, 1); s = gemName(k); } else if (r < 0.30) { it('da_mm', 1); s = '1 Đá may mắn'; } else if (r < 0.32) { it('phuongvu', 1); s = '1 Phượng Vũ'; } else if (r < 0.335) { const k = randPhu(5, 0.5); givePhu(st, k, 1); s = phuName(k); } else if (r < 0.345) { it('vbr', 1); s = '1 Vạn Bảo Rương'; } else if (r < 0.35) { o.tt = (o.tt || 0) + 2; s = '2 tiên thạch'; }
  if (s) { note(`${q.n} đáp lễ: ${s}`, [255, 224, 140]); toast(`${q.n} đáp lễ ngươi: ${s}`, true); bus.emit('sfx', 'upgrade'); } else toast(`Đã tán thưởng ${q.n} · còn ${khenCon(o)} lần hôm nay`, true); save(st);
}
export const tuongLabel = o => { const q = voDich(o); return !q ? 'Xem Đài Vạn Người' : q.me ? 'Nhận lễ tán thưởng' : khenCon(o) ? `Tán thưởng ${q.n} · còn ${khenCon(o)} lần` : 'Hôm nay đã tán thưởng đủ'; };

// ---------- bệ và người ----------
const S = {}, A0 = { x: 0, y: 0, sortY: 0, noDepth: true, draw: veTuong };
function veTuong(g) {
  const game = G(), o = game.state.ol, C = CHO[game.scene.id]; if (!C) return; const q = voDich(o), [x, y] = C, t = now() / 1000, im = art('olu_be'), top = y - H0 * 0.74, col = q ? OL_CLASSES[q.cls].col : [255, 214, 120], lite = gfx.low || gfx.many;
  g.save(); g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x, y - 34, W0 * 0.5, W0 * 0.26, 0, 0, 7); g.fill(); g.imageSmoothingQuality = 'high'; if (im) g.drawImage(im, x - W0 / 2, y - H0 * 0.93, W0, H0);
  g.globalCompositeOperation = 'lighter'; for (const [u, v, i] of [[0.07, 0.215, 0], [0.925, 0.215, 1], [0.245, 0.69, 2], [0.755, 0.69, 3]]) { const fx = x - W0 / 2 + W0 * u, fy = y - H0 * 0.93 + H0 * v, r = 26 + 5 * Math.sin(t * 9 + i * 2) + 3 * Math.sin(t * 17 + i), k = g.createRadialGradient(fx, fy, 1, fx, fy, r); k.addColorStop(0, 'rgba(255,190,90,0.55)'); k.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = k; g.fillRect(fx - r, fy - r, r * 2, r * 2); }
  // cột hào quang sau lưng
  { const h = 235, k = g.createLinearGradient(0, top - h, 0, top + 8); k.addColorStop(0, 'rgba(255,220,130,0)'); k.addColorStop(0.7, `rgba(255,214,120,${0.2 + 0.05 * Math.sin(t * 2)})`); k.addColorStop(1, 'rgba(255,236,170,0.4)'); g.fillStyle = k; g.beginPath(); g.moveTo(x - 44, top); g.lineTo(x - 74, top - h); g.lineTo(x + 74, top - h); g.lineTo(x + 44, top); g.closePath(); g.fill(); const r = g.createRadialGradient(x, top - 70, 8, x, top - 70, 118); r.addColorStop(0, `rgba(${col},0.34)`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(x - 120, top - 190, 240, 240); }
  if (!lite) for (let i = 0; i < 12; i++) { const k = (t * 0.32 + i / 12) % 1, a = i * 2.4 + t * 0.7, r = 58 - 18 * k; g.fillStyle = `rgba(255,232,150,${(1 - k) * 0.9})`; g.beginPath(); g.arc(x + Math.cos(a) * r, top + 4 + Math.sin(a) * r * 0.4 - k * 150, 2.6 * (1 - k) + 0.7, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over'; if (!q) return g.restore(); const A = (q.me && globalThis.__olLook && globalThis.__olLook(o)) || heroArt(q.cls, 0) || atlases.tadiem; if (A.need) A.need(); const P = A.m && A.m.anims.idle ? idlePose(A, S, 0) : ['walk', 0]; A.draw(g, P[0], 0, P[1], x, top + 4, 0.98, {}); g.restore();
  for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i], k = (now() - f.t) / 1500; if (k >= 1) { FX.splice(i, 1); continue; } cell(g, 'olu_phai', 4, 4, 5, f.x, f.y - k * 46, 46 * (0.7 + 0.3 * Math.min(1, k * 6)), { a: Math.min(1, (1 - k) * 3) }); }
}
HX.act.push(game => { const C = game.scene && CHO[game.scene.id]; if (!C || game._inst) return []; A0.x = C[0]; A0.y = A0.sortY = C[1] - 26; return [A0]; });
// biển danh hiệu và tên: vẽ trên màn hình cho nét · chạm vào tượng: xem thông tin
HX.lab.push((ctx, game) => {
  const C = game.scene && CHO[game.scene.id]; if (!C || game._inst || ui.panel || ui.map) return; const o = game.state.ol, q = voDich(o), sc = game.scene, [x, y] = sc.toScreen(C[0], C[1] - H0 * 0.74 - 130), [, y1] = sc.toScreen(C[0], C[1]); if (x < -160 || x > 1440 || y1 < -40 || y > 800) return;
  if (!q) { txt(ctx, 'Đài Vạn Người', x, y + 72, 17, '#ffe9a0', { align: 'center', bold: true, stroke: 4 }); txt(ctx, 'chưa có ai đăng đỉnh', x, y + 92, 12.5, '#fff6e2', { align: 'center', stroke: 3 }); return; }
  drawPlaque(ctx, TB.vnvn, x, y - 36, 0.56, 7); txt(ctx, `${SV[q.sv] ? SV[q.sv][0] + ' · ' : ''}${q.n}`, x, y + 4, 15, '#ffe9a0', { align: 'center', bold: true, stroke: 4 }); txt(ctx, `${OL_CLASSES[q.cls].name} · cấp ${q.lv} · ${fmt(q.khen)} lượt tán thưởng`, x, y + 22, 12, '#fff6e2', { align: 'center', stroke: 3 });
  ui.buttons.push({ x: x - 60, y: y + 24, w: 120, h: Math.max(60, y1 - y - 70), onClick: () => { if (q.me) { ui.panel = 'olbag'; ui.bagTab = 'bag'; } else if (OL_BOT) inspectBot(heroOf(q.id, q.lv)); else if (peer(q.id) && globalThis.__olXemThat) globalThis.__olXemThat(q.id); else toast(`${q.n} đang không trên mạng.`, false); } });
});
// đứng gần thì hiện nút · không đi xuyên bệ · thỉnh thoảng người qua đường cũng vỗ tay
HX.tick.push((game, dt) => {
  const C = game.scene && CHO[game.scene.id], p = game.player; if (!C || game._inst || !p) return; const L = game.scene.def.spots2 || (game.scene.def.spots2 = []); if (!L.some(s => s.kind === 'tuong')) L.push({ id: 'tuong_' + game.scene.id, kind: 'tuong', x: C[0], y: C[1] + 26, r: 190, label: '' });
  const dx = p.x - C[0], dy = (p.y - (C[1] - 40)) * 1.85, d = Math.hypot(dx, dy), R = W0 * 0.5; if (d < R && !p.dead) { const k = R / (d || 1); p.x = C[0] + dx * k; p.y = C[1] - 40 + (d ? dy * k : R) / 1.85; }
  if (!OL_BOT || (tuT -= dt) > 0) return; tuT = rand(9, 20); if (Math.abs(dx) > 720 || Math.abs(p.y - C[1]) > 480) return; const q = voDich(o_(game)); q.khen++; vo(C[0] + rand(-90, 90), C[1] - 40); if (Math.random() < 0.3 && !gfx.low) phao(C[0], C[1]); else addText(C[0] + rand(-60, 60), C[1] - 20, ['Bái phục!', 'Lợi hại!', 'Đệ nhất!', 'Ngưỡng mộ!'][Math.floor(Math.random() * 4)], '#ffe9a0', 14);
});
const o_ = g => g.state.ol;
