// ============================================================
// KHIÊU CHIẾN THẦN MINH · TÂM MA ĐẠI CHIẾN · THÍ LUYỆN NHẬP MÔN (bản Online)
//  · Thần Minh Đài: trận một là chị em tà thần Thượng Quan Yến, Thượng Quan Dao (song sinh: ngã một người thì phải hạ người kia trong 12 giây, không thì được vực dậy);
//    trận hai là Ý Đạo Trì (huyễn ảnh tâm ma, đoạt xá). Năm trọng khó, vượt trọng trước mới mở trọng sau. Mọi chiêu lớn đều có vòng báo và né được bằng cách di chuyển.
//  · Tâm Kính Hư Không: đấu với chính mình, cùng trang bị, cùng chiêu, công · máu · thủ hơn 15%. Mặt nước lặng, đôi trọng đồng trên trời liếc theo.
//  · Thí luyện: thủ vệ của ẩn môn (nghề ẩn), cao thủ của thế lực (nhiệm vụ nhập môn).
//  Dựng trên bộ công cụ phòng riêng của olinst.js
// ============================================================
import { W, H, bus, gfx } from './core.js?v=630681';
import { SCENES } from './data.js?v=630681';
import { addText, addFx, pfx, fx, MAU_ST } from './combat.js?v=630681';
import { ui, button, toast, portrait } from './ui.js?v=630681';
import { txt, panel, gbar, GOLD, INK, DIM } from './olui.js?v=630681';
import { art, cell } from './olart.js?v=630681';
import { save } from './quest.js?v=630681';
import { atlases } from './entities.js?v=630681';
import { OL_CLASSES, olBranch, olMobGold, olDp } from './oldata.js?v=630681';
import { moiChieu, skLvI } from './olsk2.js?v=630681';
import { olStats, skLvOf } from './online.js?v=630681';
import { powerOf, capTrum } from './olluat.js?v=630681';
import { instKit, actState, reward, instLeave, DAILY } from './olinst.js?v=630681';
import { klMark } from './olketlieu.js?v=630681';
import { skImg, skStrike, skAround, skPreload } from './olskfx.js?v=630681';
import { Hero, botNear, nameOf, drawHero } from './olbot.js?v=630681';
import { outfitCode, vkInfo, dressOf } from './olvk.js?v=630681';
import { ofSetInfo } from './olforge.js?v=630681';
import { heroArt } from './olbot.js?v=630681';
import { drawEyes, eyePre } from './olmat.js?v=630681';
import { qEvent, tlJoin, ngNext, extAll, slotIx } from './olng.js?v=630681';
import { NGHE, THELUC } from './olngd.js?v=630681';
import { tach } from './olngu.js?v=630681';

const K = instKit(), { MODE, TABS, VIEW, LEFT, begin, finish, raise, banner, foes, mob, marksTick, bossTick, versus, head, mmss, ARENA } = K;
const G = () => globalThis.__tldGame, now = () => performance.now(), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN'), TAU = Math.PI * 2;
const ramp = (t, a, d) => clamp((t - a) / d, 0, 1), big = (g, k, d) => globalThis.__olBig ? globalThis.__olBig(g, k, d) : [];
export const thanOf = o => o.than || (o.than = { best: 0, win: 0 }), tammaOf = o => o.tamma || (o.tamma = { win: 0, fast: 0 });
SCENES.ol_tamkinh.zoom = 0.74; SCENES.ol_tamkinh.camY = [92, 128]; SCENES.ol_thanminh.zoom = 0.86;

// lời nói của boss: một dòng phụ đề giữa màn hình
export const say = (D, who, s, col, T = 3.6) => { D.say = { who, s, col, t0: performance.now(), T }; if (D.phong && !D.khach && globalThis.__olThanN) globalThis.__olThanN(D, ['s', who, s, col, T]); };
function sayDraw(ctx, D, y = 190) { const q = D.say; if (!q) return; const t = (performance.now() - q.t0) / 1000; if (t > q.T) { D.say = null; return; } if (D.ban && D.ban.t < D.ban.T) y += 118; const a = Math.min(1, t * 4, (q.T - t) * 3); ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(W / 2 - 380, 0, W / 2 + 380, 0); g.addColorStop(0, 'rgba(8,4,10,0)'); g.addColorStop(0.5, 'rgba(8,4,10,0.74)'); g.addColorStop(1, 'rgba(8,4,10,0)'); ctx.fillStyle = g; ctx.fillRect(W / 2 - 380, y - 24, 760, 56); txt(ctx, q.who, W / 2, y - 4, 14, q.col, { align: 'center', bold: true, stroke: 4 }); txt(ctx, `“${q.s}”`, W / 2, y + 20, 17, '#fff4e6', { align: 'center', bold: true, stroke: 5, max: 720 }); ctx.restore(); }

// ============================================================ KHIÊU CHIẾN THẦN MINH
export const THAN_LV = 50;
// tên · máu · công · % máu mỗi chiêu lớn · thưởng
export const TRONG = [['Nhất Trọng', 0.85, 0.55, 0.065, 1], ['Nhị Trọng', 1.3, 0.7, 0.09, 1.5], ['Tam Trọng', 1.9, 0.86, 0.115, 2.1], ['Tứ Trọng', 2.7, 1.05, 0.145, 2.8], ['Ngũ Trọng', 3.7, 1.28, 0.18, 3.6]];
export const C0 = [1536, 1060], REV = 12, BI = {
  yen: { t: 'ol_tm_yen', n: 'Thượng Quan Yến', at: [1290, 905], col: '#9fdcff', c: '120,205,255', d: 'Tỷ tỷ. Băng tinh nở thành hoa rồi vỡ nát: thấy trận băng dưới chân thì bước ra ngay, vũng hàn khí còn lại đừng giẫm vào.', sk: 'Bách Hoa Điêu Linh · Đồng Hóa Hàn Vực · Băng Cức Hoàn' },
  dao: { t: 'ol_tm_dao', n: 'Thượng Quan Dao', at: [1782, 905], col: '#ff9a8a', c: '255,96,80', d: 'Muội muội. Nắm lấy khí của ngươi rồi trả ngược lại: thấy hồng liên nở quanh nàng thì ngừng tay, quay sang đánh tỷ tỷ.', sk: 'Hồng Liên Phản Khí · Khống Khí Liên Châu · Huyết Nguyệt Trụy' },
  ydt: { t: 'ol_tm_ydt', n: 'Ý Đạo Trì', at: [1536, 940], col: '#d9a0ff', c: '190,90,255', d: 'Chủ cũ của Tâm Ma Tông, lấy tâm ma nô dịch đệ tử. Tan xác vẫn còn chân linh: phá huyễn ảnh, cắt ngang lúc hắn đoạt xá.', sk: 'Khiên Ti Ngẫu Thủ · Tâm Ma Nhãn · Huyễn Ảnh Tâm Ma · Đoạt Xá' } };
export const TM_ART = ['tm_yen1', 'tm_yen2', 'tm_dao1', 'tm_dao2', 'tm_ydt1', 'tm_ydt2'];
export function thanStart(game, d) {
  const o = game.state.ol, T = thanOf(o); actState(o); if (o.lv < THAN_LV) return toast(`Khiêu chiến thần minh mở từ cấp ${THAN_LV}.`, false); if (d > T.best) return toast(`Vượt ${TRONG[d - 1][0]} trước đã.`, false); if (globalThis.__olThanX && globalThis.__olThanX(game, d)) return;   // tổ đội có người thật: cả nhóm cùng lên đài (olthanx.js)
  TM_ART.forEach(skImg); for (const k in BI) { const A = atlases[BI[k].t]; if (A && A.need) A.need(); } return begin(game, { kind: 'than', scene: 'ol_thanminh', d, t: 540 });
}
// vòng báo tròn hoặc vành khăn, kèm hoạt ảnh chiêu khớp lúc nổ
export function zone(D, b, o) {
  if (D.phong && !D.khach && globalThis.__olThanZ) globalThis.__olThanZ(D, b, o);   // đi cùng bạn: máy bạn dựng vòng báo y hệt
  const T = o.T || 1.2, m = { t: -(o.delay || 0), T, k: o.k, e: b, col: o.col, x: o.x, y: o.y, r: o.r, inner: o.inner, line: o.line, a: o.a, w: o.w, after: o.after, big: o.big }; D.marks.push(m);
  if (o.art) skStrike(o.art, { p: b, x: o.x, y: o.y + (o.dy || 0), size: o.size || o.r * 2.1, HT: 0.62, delay: Math.max(0, T + (o.delay || 0) - 0.62), shake: 4, snd: 'crash', cr: 0 });
  return m;
}
export const nameTag = (b, s, col) => { addText(b.x, b.y - 205, s, col, 21); bus.emit('sfx', 'boss_gam'); const D = G()._inst; if (D && D.phong && !D.khach && globalThis.__olThanN) globalThis.__olThanN(D, ['n', b._nk, s, col]); };
const face = (b, p) => { const a = Math.atan2(p.y - b.y, p.x - b.x); b.face(Math.cos(a), Math.sin(a), 0, true); };
const hold = (b, s) => { b._klHold = Math.max(b._klHold || 0, now() + s * 1000); };
export const vungHan = (D, b, x, y) => D.zones.push({ x, y, r: 165, t: 0, T: 7, k: 0.018 + 0.006 * D.d, c: BI.yen.c, e: b, tk: 0 });
// chiêu: (trò chơi, phòng, boss, người chơi, k: % máu) → hồi chiêu tính riêng
const SKILL = {
  yen: [
    { cd: 7.5, t: 3, n: 'Bách Hoa Điêu Linh', f(g, D, b, p, k) { for (let i = 0; i < 3 + (D.d > 2 ? 1 : 0); i++) setTimeout(() => { if (b.dead || g._inst !== D) return; zone(D, b, { x: p.x + rand(-18, 18), y: p.y + rand(-10, 10), r: 112, T: 1.15, k, col: BI.yen.c, art: 'tm_yen1' }); }, i * 520); if (D.d > 1) for (let i = 0; i < D.d; i++) zone(D, b, { x: p.x + rand(-300, 300), y: p.y + rand(-170, 170), r: 105, T: 1.5, k, col: BI.yen.c, art: 'tm_yen1' }); } },
    { cd: 13, t: 7, n: 'Đồng Hóa Hàn Vực', f(g, D, b, p, k) { const x = p.x, y = p.y; hold(b, 0.9); zone(D, b, { x, y, r: 165, T: 1.35, k: k * 0.8, col: BI.yen.c, art: 'tm_yen2', size: 380, vung: 1, after: () => vungHan(D, b, x, y) }); } },
    { cd: 19, t: 14, n: 'Băng Cức Hoàn · đứng sát nàng!', f(g, D, b, p, k) { hold(b, 2); zone(D, b, { x: b.x, y: b.y, r: 420, inner: 135, T: 1.9, k: k * 1.3, col: BI.yen.c, art: 'tm_yen2', size: 760 }); } }],
  dao: [
    { cd: 8.5, t: 4.5, n: 'Khống Khí Liên Châu', f(g, D, b, p, k) { const a0 = Math.atan2(p.y - b.y, p.x - b.x), n = 3, one = off => { for (let i = 0; i < n; i++) zone(D, b, { x: b.x, y: b.y, line: 1, a: a0 + off + i * Math.PI / n, w: 84, T: 1.15, k, col: BI.dao.c }); }; hold(b, 1.8); one(0); setTimeout(() => { if (!b.dead && g._inst === D) one(Math.PI / n / 2); }, 850); } },
    { cd: 15, t: 9, n: 'Hồng Liên Phản Khí · đừng đánh Dao!', f(g, D, b) { b._mir = now() + 3400; hold(b, 3.4); skAround('tm_dao2', b, 270); } },
    { cd: 20, t: 16, n: 'Huyết Nguyệt Trụy', f(g, D, b, p, k) { const x = p.x, y = p.y, N = 8; hold(b, 1.4); for (let i = 0; i < N; i++) { const a = i / N * TAU; zone(D, b, { x: x + Math.cos(a) * 262, y: y + Math.sin(a) * 262 * 0.625, r: 96, T: 1.25, k, col: BI.dao.c, big: 1 }); } zone(D, b, { x, y, r: 170, T: 1.2, delay: 1.15, k: k * 1.25, col: BI.dao.c, art: 'tm_dao1', size: 380 }); } }],
  ydt: [
    { cd: 7, t: 3.5, n: 'Khiên Ti Ngẫu Thủ', f(g, D, b, p, k) { for (let i = 0; i < 3; i++) setTimeout(() => { if (b.dead || g._inst !== D) return; zone(D, b, { x: p.x, y: p.y, r: 118, T: 1.1, k, col: BI.ydt.c, art: 'tm_ydt1' }); }, i * 600); const a0 = Math.random() * TAU, n = 5 + D.d; for (let i = 0; i < n; i++) { const a = a0 + i * 0.9, r = 120 + i * 52; zone(D, b, { x: b.x + Math.cos(a) * r, y: b.y + Math.sin(a) * r * 0.62, r: 88, T: 1.2, delay: i * 0.14, k: k * 0.9, col: BI.ydt.c, big: 1 }); } } },
    { cd: 14, t: 8, n: 'Tâm Ma Nhãn · vào sát rồi lùi ra!', f(g, D, b, p, k) { hold(b, 3.2); zone(D, b, { x: b.x, y: b.y, r: 450, inner: 150, T: 1.8, k: k * 1.2, col: BI.ydt.c, art: 'tm_ydt2', size: 800 }); zone(D, b, { x: b.x, y: b.y, r: 215, T: 1.25, delay: 1.7, k: k * 1.3, col: '255,70,90', big: 1 }); } },
    { cd: 11, t: 12, n: 'Chân Linh Độn', f(g, D, b, p, k) { addFx('mist', b.x, b.y - 40, { life: 0.6 }); const a = Math.random() * TAU; b.x = clamp(p.x + Math.cos(a) * 120, C0[0] - 700, C0[0] + 700); b.y = clamp(p.y + Math.sin(a) * 70, C0[1] - 400, C0[1] + 420); if (g.scene.collide) g.scene.collide(b); addFx('mist', b.x, b.y - 40, { life: 0.6 }); face(b, p); hold(b, 1.1); zone(D, b, { x: b.x, y: b.y, r: 180, T: 1, k: k * 1.1, col: BI.ydt.c, art: 'tm_ydt1', size: 360 }); } }],
};
function spawnTM(game, D, k, hp = 1, frac = 1, at) {
  const B = BI[k], R = TRONG[D.d], o = game.state.ol, [x, y] = at || B.at; if (D.phong) hp *= D.hs || 1; const e = mob(game, B.t, B.n, Math.max(THAN_LV, o.lv) + 1, x, y, 'boss', hp * R[1], R[2], true); if (!e) return null; if (D.phong) { e._nk = 'i' + (D.nk = (D.nk || 0) + 1); e._hs = hp * R[1]; }
  e.maxHp = Math.round(e.maxHp); e.hp = Math.round(e.maxHp * frac); e._tm = k; e.olName = `${B.n}`; e.K = SKILL[k].map(s => ({ s, t: s.t + rand(0, 1.2) })); e.scale = 1; pfx('g_rong', x, y - 40, { s: 1.1, world: true }); addFx('shock', x, y, { life: 0.7, R: 240, col: B.c.split(',').map(Number), world: true });
  const h0 = e.hurt; e.hurt = function (n, src, q = {}) { if (this._mir > now() && src && src.isPlayer && !q.rf) { const f = Math.round(Math.min(n * 0.35, src.maxHp * 0.035)); n = Math.round(n * 0.4); if (!(this._mirT > now())) { this._mirT = now() + 350; addText(src.x, src.y - 150, 'Khí bị trả ngược −' + fmt(f), MAU_ST.dich, 16); src.hurt(f, this, { rf: 1, projectile: true }); } } if (this._veil) n = Math.round(n * 0.15); if (this._open > now()) n = Math.round(n * 1.5); if (this._bar) this._bar.v -= n; return h0.call(this, n, src, q); };
  e._netHurt = function (n, src, q) { if (this._mir > now()) n = Math.round(n * 0.4); if (this._veil) n = Math.round(n * 0.15); if (this._open > now()) n = Math.round(n * 1.5); if (this._bar) this._bar.v -= n; return h0.call(this, n, src, q); };   // đòn của bạn ở máy khác
  return e;
}
function useSkill(game, D, b, dt, k) {
  const p = D.phong ? D.nham(game) : game.player; if (b.dead || !p || p.dead) return; D.lock = Math.max(0, D.lock || 0); for (const q of b.K) q.t -= dt; if (b._klHold > now() || b._mir > now() || b._veil || b._bar || b._open > now()) return;
  if (b._tm !== 'dao') { b.klT = (b.klT ?? rand(20, 24)) - dt; if (b.klT <= 0) { b.klT = [30, 28, 26, 24, 22][D.d] * (b.hp < b.maxHp * 0.4 ? 0.8 : 1); if (p._net) D.tuyetSat(b, p); else D.marks.push(klMark(b, p, 'b', 300)); D.lock = Math.max(D.lock, 2.6); return; } }
  if (D.lock > 0) return; const q = b.K.find(v => v.t <= 0); if (!q) return; const rage = b.hp < b.maxHp * 0.35 ? 0.78 : 1; q.t = q.s.cd * rage * rand(0.92, 1.1); D.lock = 1.9; face(b, p); nameTag(b, q.s.n, BI[b._tm].col); q.s.f(game, D, b, p, k);
}
// vùng hàn khí còn lại trên sàn: đứng trong thì mất máu dần
export function vungTick(D, dt, p) {
  for (const z of D.zones) { z.t += dt; z.tk += dt; if (z.e && z.e.dead) { z.t = 1e9; continue; } if (z.tk >= 0.5) { z.tk -= 0.5; if (!p.dead && !(p.invuln > 0) && Math.hypot(p.x - z.x, (p.y - z.y) * 1.6) < z.r) { p.hurt(Math.round(p.maxHp * z.k * 0.5), z.e, { projectile: true, stagger: 0 }); if (!(z.sT > now())) { z.sT = now() + 1200; addText(p.x, p.y - 158, 'Hàn khí xâm thực · bước ra!', '#9fdcff', 16); } } } } D.zones = D.zones.filter(z => z.t < z.T);
}
export const doatXa = (b, p) => { if (p.dead) return; p.hurt(Math.round(p.maxHp * 0.42), b, { projectile: true }); addText(p.x, p.y - 170, 'Bị đoạt xá một thoáng', '#ff8ad0', 20); skStrike('tm_ydt2', { p: b, tg: p, size: 300, HT: 0.2 }); };
MODE.than = {
  start(game, D) {
    const p = game.player; p.hp = p.maxHp; p.qi = p.maxQi; p.cd = {}; p.dir = 4; D.ph = 0; D.cd = 3; D.zones = []; D.col = '150,190,255'; D.lives = 1; D.t0 = now(); TM_ART.forEach(skImg); banner(D, 'THẦN MINH ĐÀI', `${TRONG[D.d][0]} · tỷ muội tà thần, Ý Đạo Trì`, '#e6dcff', 2.8); bus.emit('sfx', 'boss');
  },
  tick(game, D, dt, p) {
    if (D.khach) return globalThis.__olThanK(game, D, dt, p);
    marksTick(game, D, dt); const k = TRONG[D.d][3]; D.lock = Math.max(0, (D.lock || 0) - dt); vungTick(D, dt, p); if (D.phong && globalThis.__olThanC(game, D, dt, p)) return;
    if (p.dead && !D.phong) { if (D.lives <= 0) { if (p.deadT > 1.2) this.end(game, D, false, 'Ngã xuống trên Thần Minh Đài. Lượt thưởng không bị trừ.'); return; } D.rez = (D.rez ?? 3) - dt; if (D.rez <= 0) { D.rez = null; D.lives--; raise(game, 0.6); D.zones = []; D.marks = D.marks.filter(m => m.done); addFx('shock', p.x, p.y, { life: 0.6, R: 170, col: [255, 230, 160], world: true }); toast('Đạo tâm bất diệt · đứng dậy lần cuối', true); } return; }
    D.t -= dt; if (D.t <= 0) return this.end(game, D, false, 'Hết giờ, thần minh trở về hư không.');
    if (D.ph === 0) { D.cd -= dt; if (D.cd <= 0) { D.ph = 1; D.tw = { yen: { e: spawnTM(game, D, 'yen', 0.8), n: 0 }, dao: { e: spawnTM(game, D, 'dao', 0.72), n: 0 } }; banner(D, 'TỶ MUỘI TÀ THẦN', 'Ngã một người thì phải hạ người kia trong 12 giây', '#ffb0dc', 3); say(D, 'Thượng Quan Yến', 'Lại một kẻ tự dâng thân xác. Để ta đồng hóa ngươi, thật dịu dàng.', '#9fdcff', 4); bus.emit('sfx', 'boss'); } return; }
    if (D.ph === 1) {
      const W2 = ['yen', 'dao']; let dn = 0; for (const id of W2) { const q = D.tw[id], o = D.tw[id === 'yen' ? 'dao' : 'yen']; if (!q.e || q.e.dead) { if (q.down == null) { q.down = REV; q.x = q.e ? q.e.x : C0[0]; q.y = q.e ? q.e.y : C0[1]; q.n++; if (o.e && !o.e.dead) { toast(`${BI[id].n} đã ngã! Hạ ${BI[id === 'yen' ? 'dao' : 'yen'].n} trong ${REV} giây.`, true); say(D, BI[id === 'yen' ? 'dao' : 'yen'].n, id === 'yen' ? 'Tỷ tỷ! Đừng ngủ, khí của muội là khí của tỷ.' : 'Muội muội, dậy đi. Tà thần nào có chết một mình.', BI[id === 'yen' ? 'dao' : 'yen'].col); } } dn++; } }
      if (dn === 2) { D.ph = 2; D.cd = 4.6; D.marks = []; D.zones = []; if (!p.dead) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.45); p.qi = p.maxQi; } banner(D, 'SONG SINH ĐÃ TẬN', 'Có kẻ đang gọi tên ngươi từ dưới đài…', '#9fe68a', 3); fx.shake = 10; return; }
      for (const id of W2) { const q = D.tw[id]; if (q.down != null) { q.down -= dt; if (q.down <= 0) { q.down = null; q.e = spawnTM(game, D, id, id === 'yen' ? 0.8 : 0.72, [0.4, 0.28, 0.18][Math.min(2, q.n - 1)], [q.x, q.y]); toast(`${BI[id].n} được vực dậy!`, false); } } else useSkill(game, D, q.e, dt, k); }
      return;
    }
    if (D.ph === 2) { D.cd -= dt; if (D.cd <= 0) { D.ph = 3; D.col = BI.ydt.c; D.b = spawnTM(game, D, 'ydt', 1.5); D.sm = [0.7, 0.4]; D.xa = 0.22; banner(D, 'Ý ĐẠO TRÌ', 'Phá huyễn ảnh · cắt ngang đoạt xá', '#d9a0ff', 3); say(D, 'Ý Đạo Trì', 'Hai con rối hỏng rồi. Vậy bản tọa mượn thân xác của ngươi.', '#d9a0ff', 4); bus.emit('sfx', 'boss'); } return; }
    const b = D.b; if (!b || b.dead) { for (const e of foes(game)) { e.onDeath = null; e.dead = true; e.deadT = 0; } return this.end(game, D, true); }
    // huyễn ảnh tâm ma: chân thân ẩn đi, phải diệt hết ảnh
    if (D.sm.length && b.hp < b.maxHp * D.sm[0] && !b._bar) { D.sm.shift(); b._veil = 1; D.il = []; const n = 3 + (D.d > 1 ? 1 : 0) + (D.d > 3 ? 1 : 0); for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.5, e = mob(game, BI.ydt.t, 'Huyễn Ảnh', b.olLv, C0[0] + Math.cos(a) * 260, C0[1] + Math.sin(a) * 160, 'elite', 0.55 * TRONG[D.d][1], TRONG[D.d][2] * 0.8, true); if (e) { if (D.phong) { e._nk = 'i' + (D.nk = (D.nk || 0) + 1); e.maxHp = e.hp = Math.round(e.maxHp * (D.hs || 1)); e._hs = 0.55 * TRONG[D.d][1] * (D.hs || 1); } e.scale = 0.92; e._il = 1; e.draw = drawIl; D.il.push(e); } } addFx('mist', b.x, b.y - 40, { life: 0.8 }); b.x = C0[0]; b.y = C0[1] - 120; nameTag(b, 'Huyễn Ảnh Tâm Ma', '#d9a0ff'); say(D, 'Ý Đạo Trì', 'Kẻ nào trong đám này là ta? Ngay cả tâm ngươi cũng không biết.', '#d9a0ff'); }
    if (b._veil) { hold(b, 0.3); if (!D.il.some(e => !e.dead)) { b._veil = 0; b._open = now() + 4500; hold(b, 4.5); toast('Chân thân lộ diện: nhận thêm 50% sát thương trong 4,5 giây!', true); addText(b.x, b.y - 200, 'Lộ chân thân!', '#ffe28a', 24); bus.emit('sfx', 'boss_gam'); } return; }
    // đoạt xá: gây đủ sát thương để cắt ngang
    if (D.xa && b.hp < b.maxHp * D.xa) { D.xa = 0; b._bar = { v: b.maxHp * 0.055, m: b.maxHp * 0.055, t: 8 }; D.marks = D.marks.filter(m => !m.kl || m.done); nameTag(b, 'ĐOẠT XÁ · đánh thật mạnh để cắt ngang!', '#ff8ad0'); say(D, 'Ý Đạo Trì', 'Thân này, thuộc về ta!', '#d9a0ff'); skAround('tm_ydt2', b, 340); }
    if (b._bar) { const q = b._bar; q.t -= dt; hold(b, 0.3); if (q.v <= 0) { b._bar = null; b._open = now() + 4500; hold(b, 4.5); addText(b.x, b.y - 200, 'Chân linh rúng động!', '#ffe28a', 24); say(D, 'Ý Đạo Trì', 'Chân linh của ta… sao có thể lay động?', '#d9a0ff'); bus.emit('sfx', 'crash'); fx.shake = 12; } else if (q.t <= 0) { b._bar = null; b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.12); doatXa(b, p); if (D.phong) globalThis.__olThanN(D, ['x', b._nk]); D.xa = b.hp > b.maxHp * 0.12 ? 0.12 : 0; } return; }
    useSkill(game, D, b, dt, k);
  },
  end(game, D, win, sub) {
    const o = game.state.ol, A = actState(o), T = thanOf(o), d = D.d, k = TRONG[d][4], L = [], R = Math.random, dp = olDp(o); if (win) {
      const first = d + 1 > T.best; T.best = Math.max(T.best, d + 1); T.win++; o.ach.than = (o.ach.than || 0) + 1; bus.emit('ol_than_win', d); say(D, 'Ý Đạo Trì', 'Chân linh bất diệt… ta sẽ chờ trong tâm ma của ngươi.', '#d9a0ff', 5);
      if (A.than < DAILY.than || first) { if (!first || A.than < DAILY.than) A.than++; L.push(...reward(game, { exp: 0.05 * k, gold: (2500 + olMobGold(o.lv) * 60) * k, stone: 12 * k, gems: 1 + Math.floor(d / 2), gemL: Math.min(4, 2 + Math.floor((d + 1) / 2)), gear: [3, ...(d ? [4] : []), ...(d > 2 && R() < 0.2 + 0.15 * d ? [5] : [])], items: { phuongvu: 1, thanmoc: 5 + 3 * d, ...(d > 1 ? { da_mm: d } : {}), ...(d > 2 && R() < 0.6 ? { phoipb: 1 } : {}) }, mats: dp >= 2 ? {} : dp ? { huyentinh: 2 + d, ngoctuy: R() < 0.3 + 0.15 * d ? 1 : 0 } : { loitinh: 3 + d, thienlien: R() < 0.3 + 0.15 * d ? 1 : 0 }, cong: 20 + 10 * d }), ...big(game, 'than', d)); if (first) L.unshift([`Lần đầu vượt ${TRONG[d][0]}${TRONG[d + 1] ? ` · mở ${TRONG[d + 1][0]}` : ''}`, '#ffe28a']); }
      else L.push(['Hôm nay đã nhận đủ thưởng thần minh, trận này chỉ để luyện tay', DIM]);
    }
    finish(game, win, win ? 'THẦN MINH CÚI ĐẦU' : 'THẤT BẠI', sub || `${TRONG[d][0]} · ${Math.round((now() - D.t0) / 1000)} giây`, L, win ? null : ['Đấu lại', () => { instLeave(G()); setTimeout(() => thanStart(G(), d), 60); }]);
  },
  ground(g, game, D) {
    const t = now() / 1000; for (const z of D.zones || []) { const a = Math.min(1, z.t * 3, (z.T - z.t) * 1.4); g.save(); g.translate(z.x, z.y); g.scale(1, 0.625); const gr = g.createRadialGradient(0, 0, 10, 0, 0, z.r); gr.addColorStop(0, `rgba(${z.c},${0.42 * a})`); gr.addColorStop(0.75, `rgba(${z.c},${0.26 * a})`); gr.addColorStop(1, `rgba(${z.c},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, z.r, 0, 7); g.fill(); g.strokeStyle = `rgba(${z.c},${0.85 * a})`; g.lineWidth = 3; g.setLineDash([22, 12]); g.lineDashOffset = -t * 40; g.beginPath(); g.arc(0, 0, z.r - 4, 0, 7); g.stroke(); g.setLineDash([]); for (let i = 0; i < 7; i++) { const u = (t * 0.5 + i * 0.37) % 1, an = i * 2.4 + Math.floor(t * 0.5 + i * 0.37), r = z.r * (0.25 + 0.6 * ((i * 0.618) % 1)); g.strokeStyle = `rgba(255,225,245,${(1 - u) * 0.6 * a})`; g.lineWidth = 2; g.beginPath(); g.arc(Math.cos(an) * r, Math.sin(an) * r, 6 + u * 26, 0, 7); g.stroke(); } g.restore(); }
    // người đã ngã: hoa kén đếm ngược
    if (D.tw && D.ph === 1) for (const id of ['yen', 'dao']) { const q = D.tw[id]; if (q.down == null) continue; const c = BI[id].c, k = 1 - q.down / REV; g.save(); g.translate(q.x, q.y); g.save(); g.scale(1, 0.55); const gr = g.createRadialGradient(0, 0, 8, 0, 0, 120); gr.addColorStop(0, `rgba(${c},${0.35 + 0.3 * k})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(-120, -120, 240, 240); g.strokeStyle = `rgba(${c},0.3)`; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.stroke(); g.strokeStyle = `rgba(${c},1)`; g.beginPath(); g.arc(0, 0, 92, -1.571, -1.571 + TAU * k); g.stroke(); g.restore(); const im = id === 'yen' ? 'tm_yen2' : 'tm_dao2', pic = skImg(im); if (pic) { const s = pic.width / 4, f = 4 + Math.floor(t * 9) % 7; g.globalAlpha = 0.9; g.drawImage(pic, (f % 4) * s, (f >> 2) * s, s, s, -105, -160, 210, 210); } g.restore(); }
    for (const e of game.enemies) { if (e._mir > now() && !e.dead) { const r = 74 + 5 * Math.sin(t * 9); g.save(); g.translate(e.x, e.y); g.scale(1, 0.55); g.strokeStyle = 'rgba(255,120,96,0.95)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.rotate(t * 1.6); g.setLineDash([26, 14]); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r + 14, 0, 7); g.stroke(); g.restore(); } if (e._open > now() && !e.dead) { g.save(); g.translate(e.x, e.y); g.scale(1, 0.55); g.strokeStyle = 'rgba(255,226,138,0.95)'; g.lineWidth = 5; g.setLineDash([12, 10]); g.lineDashOffset = -t * 60; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke(); g.restore(); } }
  },
  hud(ctx, game, D, { cx, quit }) {
    const bar = (b, x, w, y, B, tail) => { panel(ctx, x - 8, y, w + 16, 46, { alpha: 0.84, col: `rgb(${B.c})` }); txt(ctx, `${B.n}${tail || ''}`, x + w / 2, y + 18, 14, B.col, { align: 'center', bold: true, max: w }); gbar(ctx, x, y + 26, w, 13, b ? Math.max(0, b.hp) / b.maxHp : 0, B.col, '#3a1230', b ? `${Math.ceil(Math.max(0, b.hp) / b.maxHp * 100)}%` : ''); };
    txt(ctx, `${TRONG[D.d][0]} · ${mmss(D.t)}`, cx, 26, 16, D.t < 60 ? '#ff8a7a' : '#ffe9b0', { align: 'center', bold: true, stroke: 4 }); quit(cx + 300, 34);
    if (D.ph === 1 && D.tw) ['yen', 'dao'].forEach((id, i) => { const q = D.tw[id], x = cx - 286 + i * 296; bar(q.e, x, 276, 36, BI[id], q.down != null ? ` · vực dậy sau ${Math.ceil(q.down)}` : q.e && q.e._mir > now() ? ' · ĐANG PHẢN KHÍ' : ''); });
    if (D.ph === 3 && D.b) { bar(D.b, cx - 270, 540, 36, BI.ydt, D.b._veil ? ` · diệt ${D.il.filter(e => !e.dead).length} huyễn ảnh` : D.b._open > now() ? ' · LỘ CHÂN THÂN' : ''); const q = D.b._bar; if (q) { const w = 420, x = cx - w / 2; panel(ctx, x - 12, 92, w + 24, 48, { alpha: 0.9, col: '#ff8ad0' }); txt(ctx, `ĐOẠT XÁ · còn ${q.t.toFixed(1)} giây`, cx, 111, 15, '#ffb0dc', { align: 'center', bold: true }); gbar(ctx, x, 119, w, 13, Math.max(0, q.v) / q.m, '#ff8ad0', '#6a1240', 'phá chân linh'); } }
    if (game.player.dead && D.rez != null) txt(ctx, `Đạo tâm bất diệt, đứng dậy sau ${Math.ceil(D.rez)}…`, W / 2, H / 2 - 60, 26, '#ffe28a', { align: 'center', bold: true, stroke: 5 });
  },
  over(ctx, game, D) { sayDraw(ctx, D, 188); },
};
// huyễn ảnh: thân mờ tím, thanh máu nhỏ
export function drawIl(ctx) { const A = this.atlas, t = now() / 1000; if (!A) return; if (A.need) A.need(); const al = this.dead ? Math.max(0, 0.5 - (this.deadT || 0)) : 0.5 + 0.12 * Math.sin(t * 5 + this.x * 0.01); if (al <= 0) return; ctx.fillStyle = 'rgba(60,10,90,0.32)'; ctx.beginPath(); ctx.ellipse(this.x, this.y, 30, 10, 0, 0, 7); ctx.fill(); A.draw(ctx, this.anim === 'attack' ? 'attack' : 'walk', this.dir, this.frame, this.x, this.y, this.scale, { alpha: al, flash: this.flash > 0 }); if (!this.dead) { const w = 66, k = clamp(this.hp / this.maxHp, 0, 1), y = this.y - 158 * this.scale; ctx.fillStyle = 'rgba(8,5,12,0.85)'; ctx.fillRect(this.x - w / 2 - 1, y - 1, w + 2, 7); ctx.fillStyle = '#c070ff'; ctx.fillRect(this.x - w / 2, y, w * k, 5); } }

// ============================================================ TÂM MA ĐẠI CHIẾN
export const TAMMA_LV = 30, TM_K = 1.15;
const HZ = 472, AC = [1536, 792], AR = [1080, 208];   // đường chân trời, sân nước (tâm, bán kính)
// phân thân của chính người chơi: cùng trang bị, cùng chiêu, cùng chiêu ngoài đang đặt trong ô
export function selfHero(game) {
  const st = game.state, o = st.ol, S0 = olStats(st, null), S = { ...S0, atk: S0.atk * TM_K, hp: Math.round(S0.hp * TM_K), def: S0.def * TM_K }, set = ofSetInfo(st) || { q: -1 };
  return { id: 777, n: 'Tâm Ma', cls: o.cls, br: olBranch(o), lv: o.lv, st, S, bang: null, ti: null, pw: powerOf(S), of: outfitCode(st), vt: vkInfo(st).tier, sa: set.q + 1, bot: true, tamma: 1 };
}
export function tammaStart(game) { const o = game.state.ol; actState(o); if (o.lv < TAMMA_LV) return toast(`Tâm ma đại chiến mở từ cấp ${TAMMA_LV}.`, false); eyePre('p'); eyePre('m'); art('olu_troi'); return begin(game, { kind: 'tamma', scene: 'ol_tamkinh', t: 180, cd: 3.6, vs: 1, h: selfHero(game) }); }
const keep = u => { const dx = (u.x - AC[0]) / AR[0], dy = (u.y - AC[1]) / AR[1], d = Math.hypot(dx, dy); if (d > 1) { u.x = AC[0] + dx / d * AR[0]; u.y = AC[1] + dy / d * AR[1]; } };
MODE.tamma = {
  start(game, D) {
    const p = game.player; p.x = AC[0] - 270; p.y = AC[1] + 20; p.dir = 6; p.hp = p.maxHp; p.qi = p.maxQi; p.cd = {}; D.T0 = now() / 1000; D.rp = []; skPreload(D.h.cls, D.h.br); game.projectiles = [];
    const e = D.e = new Hero(D.h, AC[0] + 270, AC[1] + 20, 'foe'); Object.assign(e, { hold: D.cd, dressed: true }); e.dir = 2; const o = game.state.ol, S = D.h.S; e.sk = moiChieu(o).map(([i, s]) => ({ s, i, lv: skLvI(o, i) ? skLvOf(s, skLvI(o, i), S) : 0 })).filter(q => q.lv);
    for (const q of extAll(o)) { const i = slotIx(o, q.code); if (i < 0 || q.s.t === 'buff') continue; const j = e.sk.findIndex(v => v.i === i), v = { s: q.s, i, lv: q.lv }; if (j >= 0) e.sk[j] = v; else e.sk.push(v); skImg(q.s.xi); }
    for (const q of e.sk) e.cds[q.i] = Math.random() * 0.6; e.draw = drawTamma; game.enemies.push(e); game.scene.snap && game.scene.snap(p); say(D, 'Tâm Ma', 'Ta biết mọi chiêu của ngươi, vì ta là ngươi.', '#c9a8ff', 3.6);
  },
  tick(game, D, dt, p) {
    const e = D.e; keep(p); keep(e); for (const u of [p, e]) { if (u.dead) continue; u._rpT = (u._rpT || 0) - dt; const mv = Math.hypot(u.x - (u._rx ?? u.x), u.y - (u._ry ?? u.y)) > 1.2; u._rx = u.x; u._ry = u.y; if (u._rpT <= 0) { u._rpT = mv ? 0.2 : 0.95; D.rp.push({ x: u.x, y: u.y + 2, t: 0, T: mv ? 1.5 : 2.6, R: mv ? 74 : 120 }); } } for (const r of D.rp) r.t += dt; if (D.rp.length) D.rp = D.rp.filter(r => r.t < r.T);
    if (D.cd > 0) { const c0 = Math.ceil(D.cd); D.cd -= dt; p.invuln = Math.max(p.invuln, 0.05); e.invuln = 0.1; e.hold = Math.max(0.01, D.cd); if (Math.ceil(D.cd) !== c0 && D.cd > 0) bus.emit('sfx', 'ding'); if (D.cd <= 0) { banner(D, 'TÂM MA HIỆN', 'Cùng trang bị, cùng chiêu, mạnh hơn 15%', '#c9a8ff', 1.8); bus.emit('sfx', 'boss'); } return; }
    D.t -= dt; if (!D.s1 && e.hp < e.maxHp * 0.5) { D.s1 = 1; say(D, 'Tâm Ma', 'Càng muốn thắng ta, ngươi càng giống ta.', '#c9a8ff'); } if (!D.s2 && p.hp < p.maxHp * 0.35) { D.s2 = 1; say(D, 'Tâm Ma', 'Buông tay đi. Để ta sống thay ngươi.', '#c9a8ff'); }
    if (p.dead) { if (p.deadT > 1) this.end(game, D, false); return; } if (e.dead) return this.end(game, D, true); if (D.t <= 0) return this.end(game, D, p.hp / p.maxHp > e.hp / e.maxHp, true);
  },
  end(game, D, win, time) {
    const o = game.state.ol, A = actState(o), T = tammaOf(o), L = [], used = 180 - Math.max(0, D.t); D.won = win; D.tE = now() / 1000; if (win) {
      T.win++; T.fast = T.fast ? Math.min(T.fast, used) : used; o.ach.tamma = (o.ach.tamma || 0) + 1; bus.emit('ol_tamma_win'); say(D, 'Tâm Ma', 'Dám nhìn thẳng vào ta… vậy ta tan vào ngươi.', '#c9a8ff', 5); const d = used < 45 ? 2 : used < 100 ? 1 : 0;
      if (A.tamma < DAILY.tamma) { A.tamma++; L.push(...reward(game, { exp: 0.06, gold: 2000 + olMobGold(o.lv) * 50, stone: 10, gems: 1, gemL: o.lv >= 60 ? 3 : 2, gear: [3], items: { khilinh: 3, thienhoa: 3 } }), ...big(game, 'tamma', d)); } else L.push(['Hôm nay đã nhận thưởng tâm ma, trận này chỉ để soi lại mình', DIM]);
    }
    finish(game, win, win ? 'MINH TÂM KIẾN TÍNH' : 'TÂM MA CHIẾM THƯỢNG PHONG', time ? 'Hết giờ, xét theo phần trăm khí huyết còn lại' : win ? `Thắng chính mình sau ${Math.round(used)} giây` : 'Thua chính mình thì không mất gì. Nghỉ một chút rồi soi lại.', L, ['Đấu lại', () => { instLeave(G()); setTimeout(() => tammaStart(G()), 60); }]);
  },
  // trời, đôi trọng đồng, mặt nước: vẽ ngay trên nền, dưới chân nhân vật
  ground(g, game, D) {
    const sc = game.scene, z = sc.zoom, x0 = sc.cam.x, y0 = sc.cam.y, vw = W / z, vh = H / z, t = now() / 1000, u = t - (D.T0 || t), p = game.player, e = D.e, cx = x0 + vw / 2, off = (x0 + vw / 2 - AC[0]) * 0.1;
    const over = D.tE ? t - D.tE : -1, op = clamp((u - 0.35) / 1.5, 0, 1) * (over >= 0 && D.won ? 1 - ramp(over, 0.8, 1.6) : 1), sky = art('olu_troi'); g.save();
    { const sw = Math.max(2150, vw * 1.24), sh = sw / 3; g.save(); g.beginPath(); g.rect(x0 - 4, y0 - 4, vw + 8, HZ - y0 + 5); g.clip(); g.fillStyle = '#0a1226'; g.fillRect(x0 - 4, y0 - 4, vw + 8, HZ - y0 + 8); if (sky) g.drawImage(sky, cx - sw / 2 - off, HZ - sh + 26, sw, sh); g.restore(); }
    // đôi trọng đồng: giữa trời, liếc trái, liếc phải rồi nhìn theo người chơi
    const ew = Math.min(880, vw * 0.52), ex = cx - off * 1.6, ey = HZ - 150, aim = [clamp((p.x - ex) / 520, -1, 1), 0.75], br = D.h.br, fl = e && e.pose && e.pose.t < 0.3 ? 0.35 : 0; drawEyes(g, { x: ex, y: ey, w: ew, br, t: u, open: op, a: 0.96, aim, flash: fl, dark: 0.7 });
    // chân trời: dải sương sáng
    { const gr = g.createLinearGradient(0, HZ - 66, 0, HZ + 74); gr.addColorStop(0, 'rgba(120,150,200,0)'); gr.addColorStop(0.47, 'rgba(150,180,225,0.34)'); gr.addColorStop(1, 'rgba(70,100,150,0)'); g.fillStyle = gr; g.fillRect(x0 - 4, HZ - 66, vw + 8, 140); }
    // bóng đôi mắt trên mặt nước, lay theo gợn
    if (op > 0.2 && !gfx.low) { g.save(); g.translate(ex, HZ + 96); g.scale(1, -0.5); g.translate(Math.sin(t * 0.9) * 5, 0); drawEyes(g, { x: 0, y: 0, w: ew * 0.98, br, t: u, open: op, a: 0.15, aim, dark: 0, noBlink: 1 }); g.restore(); }
    // gợn nước: vệt sáng ngang trôi rất chậm
    g.globalCompositeOperation = 'lighter'; const N = gfx.low ? 12 : 26; for (let i = 0; i < N; i++) { const h = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, h2 = Math.abs(Math.sin(i * 78.233) * 12345.6) % 1, yy = HZ + 26 + h * h * (y0 + vh - HZ - 20), wv = 60 + 190 * (yy - HZ) / 520, xx = x0 + ((h2 * 1.4 + t * 0.006 * (1 + h)) % 1.2 - 0.1) * vw, al = (0.05 + 0.07 * h2) * (0.6 + 0.4 * Math.sin(t * 0.8 + i)); g.strokeStyle = `rgba(170,205,255,${al})`; g.lineWidth = 1.2 + (yy - HZ) / 300; g.beginPath(); g.ellipse(xx, yy, wv, wv * 0.045, 0, 0.2, 2.9); g.stroke(); }
    // vòng gương: ranh giới sân nước
    { const a = 0.3 + 0.1 * Math.sin(t * 1.4); g.strokeStyle = `rgba(150,190,255,${a})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(AC[0], AC[1] + 6, AR[0] + 34, AR[1] + 24, 0, 0, 7); g.stroke(); g.strokeStyle = `rgba(150,190,255,${a * 0.4})`; g.lineWidth = 9; g.stroke(); }
    // sóng dưới chân
    for (const r of D.rp || []) { const k = r.t / r.T, a = (1 - k) * 0.5; for (const s of [1, 0.62]) { const R = 14 + r.R * s * (1 - (1 - k) ** 2); g.strokeStyle = `rgba(185,215,255,${a * s})`; g.lineWidth = 2.2 * (1 - k) + 0.5; g.beginPath(); g.ellipse(r.x, r.y, R, R * 0.36, 0, 0, 7); g.stroke(); } }
    g.restore(); mirror(g, p, D.h, 0.24, t); if (e && !e.dead) mirror(g, e, D.h, 0.2, t + 1, true);
    if (over >= 0 && D.won) { const k = ramp(over, 0.4, 2); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, y0, 0, HZ + 160); gr.addColorStop(0, `rgba(255,236,190,${0.34 * k})`); gr.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = gr; g.fillRect(x0, y0, vw, HZ + 160 - y0); g.restore(); }
  },
  hud(ctx, game, D, { cx, quit }) { const e = D.e; if (!e) return; const w = 300, y = 10; panel(ctx, cx - w / 2 - 20, y, w + 40, 56, { alpha: 0.72, col: '#a88aff' }); txt(ctx, `Tâm Ma của ${game.state.ol.nm || OL_CLASSES[D.h.cls].who} · cấp ${e.h.lv}`, cx, y + 20, 14, '#d9c8ff', { align: 'center', bold: true, max: w }); gbar(ctx, cx - w / 2, y + 29, w, 15, Math.max(0, e.hp) / e.maxHp, '#b98aff', '#3a1a6a', `${fmt(Math.max(0, e.hp))} / ${fmt(e.maxHp)}`); txt(ctx, mmss(D.t), cx, y + 78, 17, D.t < 20 ? '#ff8a7a' : '#e0d8ff', { align: 'center', bold: true, stroke: 4 }); quit(cx + w / 2 + 30, y + 12); if (D.cd > 0) versus(ctx, game, D); },
  over(ctx, game, D) { if (!(D.cd > 0)) sayDraw(ctx, D, 300); },
};
// bóng người lật xuống mặt nước (chỉ thân áo, vẽ một lượt)
function mirror(g, u, h, al, t, dark) {
  if (u.dead || u.hidden) return; const dr = h.of ? dressOf(h.cls, h.of) : null, A = (dr && dr.walk) || heroArt(h.cls, 0); if (!A || A.lazyName) return; const mv = dark ? u.moving : u.anim === 'run' || u.anim === 'walk' && u.moving !== false && (u.frame || 0) > 0.05; g.save(); g.translate(u.x + Math.sin(t * 2.2) * 1.6, u.y + 5); g.scale(1, -0.82); A.draw(g, A.m.anims.run && mv ? 'run' : 'walk', u.dir, mv ? (dark ? u.fr : u.frame) || 0 : 0, 0, 0, u.scale || 0.85, { alpha: al }); g.restore();
}
// tâm ma: hình y hệt người chơi nhưng tối như mực, khói tím bốc quanh thân. Vẽ qua khung phụ rồi phủ màu (không dùng ctx.filter để chạy được trên Safari)
let OC = null; const smoke = (() => { let c = null; return () => { if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(92,40,170,0.85)'); r.addColorStop(0.5, 'rgba(40,12,84,0.42)'); r.addColorStop(1, 'rgba(20,4,44,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; }; })();
function drawTamma(ctx) {
  const a = this, S = 400, f = Math.min(2, Math.max(0.8, (G().scene.zoom || 1) * (gfx.ss || 1))), px = Math.round(S * f), t = now() / 1000, al = a.dead ? Math.max(0, 1 - a.deadT * 0.8) : 1; if (al <= 0) return; if (!OC) OC = document.createElement('canvas'); if (OC.width !== px) OC.width = OC.height = px; const g = OC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, px, px); g.setTransform(f, 0, 0, f, (S / 2 - a.x) * f, (S * 0.72 - a.y) * f); g.save(); const inv = a.invuln; a.invuln = 0; drawHero(g, a); a.invuln = inv; g.restore();
  g.globalCompositeOperation = 'source-atop'; const y0 = a.y - 150, gr = g.createLinearGradient(0, y0, 0, a.y); gr.addColorStop(0, 'rgba(46,16,96,0.5)'); gr.addColorStop(0.55, 'rgba(26,6,60,0.66)'); gr.addColorStop(1, 'rgba(6,0,20,0.86)'); g.fillStyle = gr; g.fillRect(a.x - S, a.y - S, S * 2, S * 2);
  const im = smoke(), n = gfx.low ? 5 : 9; ctx.save(); for (const front of [0, 1]) { ctx.globalAlpha = al; if (front) ctx.drawImage(OC, a.x - S / 2, a.y - S * 0.72, S, S); for (let i = front; i < n; i += 2) { const u = (t * (0.42 + 0.05 * i) + i * 0.37) % 1, x = a.x + Math.sin(i * 2.4 + t * 0.8) * (26 + 10 * u), y = a.y - 8 - u * 128, r = 20 + 26 * Math.sin(u * 3.14); ctx.globalAlpha = al * Math.sin(u * 3.14) * (front ? 0.42 : 0.7); ctx.drawImage(im, x - r, y - r, r * 2, r * 2); } }
  if (!a.dead) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + 0.08 * Math.sin(t * 5); ctx.drawImage(OC, a.x - S / 2, a.y - S * 0.72, S, S); } ctx.restore();
}

// ============================================================ THÍ LUYỆN NHẬP MÔN
const VE = { dan: ['ol_n92', 'Dược Cốc Thụ Linh', ['ma_fall', 'ma_td8'], '150,235,150'], tran: ['ol_b80', 'Trấn Môn Trận Khôi', ['tdq_sword', 'tdq8'], '120,220,255'], phu: ['ol_n98', 'Phù Môn Thạch Sư', ['ma_fall', 'ma_cvd8'], '255,170,120'] };
const TS = { cp: ['nguykhisuong', 'Chấp Pháp Sứ'], td: ['covandao', 'Thiên Đình Tiên Sứ'], dp: ['tantamtu', 'Câu Hồn Sứ'], tt: ['duchongnhan', 'Tụ Bảo Sứ'], gh: ['tadiem', 'Giang Hồ Hào Khách'] };
export function thiStart(game, X, id) {
  const o = game.state.ol; if (!id) return toast('Chưa chọn nơi muốn theo.', false);
  if (X === 'n') return begin(game, { kind: 'thi', X, id, scene: NGHE[id].map, t: 240, df: 0, r: 0, P: { sp: VE[id][2], col: VE[id][3], rooms: ['ol_umminh_boss'] } });
  let k = 8000; while (nameOf(k).cls !== TS[id][0]) k++; const h0 = botNear(k, clamp(o.lv, 1, 100), 0.92), h = { ...h0, n: `${TS[id][1]} ${h0.n}`, ti: null }; skPreload(h.cls, h.br); THELUC[id].sk.forEach(s => skImg(s.xi)); return begin(game, { kind: 'thi', X, id, scene: 'ol_luanvo', h, vs: 1, t: 150, cd: 3.6 });
}
globalThis.__olThi = thiStart;
MODE.thi = {
  start(game, D) {
    const p = game.player; p.hp = p.maxHp; p.qi = p.maxQi; p.cd = {}; game.npcs = [];
    if (D.X === 'n') { const s = game.scene.def.spawn.start, V = VE[D.id], e = mob(game, V[0], V[1], capTrum(game.state.ol.lv), s[0], s[1] - 420, 'boss', 0.75, 0.85, true); D.boss = e; if (e) { if (game.scene.collide) game.scene.collide(e); e.spT = 5; e.klT = 22; } skImg(V[2][1]); banner(D, 'HỘ MÔN THỦ VỆ', `${V[1]} · ${NGHE[D.id].sect}`, '#ffe28a', 2.8); bus.emit('sfx', 'boss'); return; }
    const [cx, cy] = ARENA; p.x = cx - 300; p.y = cy + 40; p.dir = 6; const e = D.e = new Hero(D.h, cx + 300, cy + 40, 'foe'); Object.assign(e, { hold: D.cd, dressed: true }); e.dir = 2; [3, 4, 6].forEach((i, j) => { const v = { s: THELUC[D.id].sk[j], i, lv: 4 }, q = e.sk.findIndex(z => z.i === i); if (q >= 0) e.sk[q] = v; else e.sk.push(v); e.cds[i] = 1.5 + j; }); game.enemies.push(e); game.scene.snap && game.scene.snap(p); game.projectiles = [];
  },
  tick(game, D, dt, p) {
    if (D.X === 'n') { bossTick(game, D, dt); D.t -= dt; if (p.dead) { if (p.deadT > 1.1) this.end(game, D, false); return; } if (!D.boss || D.boss.dead) return this.end(game, D, true); if (D.t <= 0) this.end(game, D, false); return; }
    const e = D.e; if (D.cd > 0) { const c0 = Math.ceil(D.cd); D.cd -= dt; p.invuln = Math.max(p.invuln, 0.05); e.invuln = 0.1; e.hold = Math.max(0.01, D.cd); if (Math.ceil(D.cd) !== c0 && D.cd > 0) bus.emit('sfx', 'ding'); if (D.cd <= 0) { banner(D, 'THÍ LUYỆN!', '', '#ffd76a', 1); bus.emit('sfx', 'boss'); } return; }
    D.t -= dt; if (p.dead) { if (p.deadT > 1) this.end(game, D, false); return; } if (e.dead) return this.end(game, D, true); if (D.t <= 0) this.end(game, D, p.hp / p.maxHp > e.hp / e.maxHp);
  },
  end(game, D, win) {
    const X = D.X, id = D.id, o = game.state.ol; if (win) { if (X === 'n') { qEvent(game, 'thuve'); if (o.ngh.q === 4) ngNext(game); } else { qEvent(game, 'thi'); tlJoin(game, id, true); } } save(game.state);
    finish(game, win, win ? 'VƯỢT THÍ LUYỆN' : 'CHƯA QUA THÍ LUYỆN', win ? (X === 'n' ? `Cửa ${NGHE[id].sect} đã mở. Tới gặp ${NGHE[id].who} để bái sư.` : `Từ nay ngươi là người của ${THELUC[id].name}.`) : 'Thua không mất gì, chuẩn bị rồi thử lại.', [], win ? null : ['Đấu lại', () => { instLeave(G()); setTimeout(() => thiStart(G(), X, id), 60); }]);
  },
  hud(ctx, game, D, { cx, quit }) {
    const b = D.X === 'n' ? D.boss : D.e; if (!b) return; const w = 380, y = 10, n = D.X === 'n' ? VE[D.id][1] : D.h.n; panel(ctx, cx - w / 2 - 16, y, w + 32, 54, { alpha: 0.85, col: '#ffd76a' }); txt(ctx, n, cx, y + 20, 15, '#ffe9b0', { align: 'center', bold: true, max: w }); gbar(ctx, cx - w / 2, y + 28, w, 15, Math.max(0, b.hp) / b.maxHp, '#ff8a6a', '#8a1a12', `${Math.ceil(Math.max(0, b.hp) / b.maxHp * 100)}%`); txt(ctx, mmss(D.t), cx, y + 76, 17, D.t < 20 ? '#ff8a7a' : '#ffe9b0', { align: 'center', bold: true, stroke: 4 }); quit(cx + w / 2 + 26, y + 12); if (D.X === 't' && D.cd > 0) versus(ctx, game, D);
  },
};

// ============================================================ HAI MỤC TRONG BẢNG HOẠT ĐỘNG
TABS.splice(4, 0, ['than', 'Khiêu chiến thần minh', 100], ['tamma', 'Tâm ma đại chiến', 101]);
LEFT.than = (o, A) => o.lv < THAN_LV ? `mở ở cấp ${THAN_LV}` : `${Math.max(0, DAILY.than - A.than)} lượt · ${thanOf(o).best ? TRONG[thanOf(o).best - 1][0] : 'chưa vượt'}`;
LEFT.tamma = (o, A) => o.lv < TAMMA_LV ? `mở ở cấp ${TAMMA_LV}` : `${Math.max(0, DAILY.tamma - A.tamma)} lượt · thắng ${tammaOf(o).win}`;
const wrap = (ctx, s, x, y, w, sz, lh, col, n = 4) => { ctx.font = `${sz}px sans-serif`; let l = '', i = 0; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { if (i < n) txt(ctx, l, x, y + i * lh, sz, col); i++; l = k; } else l = q; } if (l && i < n) txt(ctx, l, x, y + i * lh, sz, col); };
const boxR = (ctx, x, y, w, h, f = 'rgba(255,255,255,0.05)', s) => { ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); if (s) { ctx.strokeStyle = s; ctx.lineWidth = 1.4; ctx.stroke(); } };
VIEW.than = (ctx, game, o, A, x, y, w, h) => {
  const T = thanOf(o), d = Math.min(ui.thanD ?? T.best, T.best, 4), ok = o.lv >= THAN_LV; head(ctx, x, y, w, `Khiêu chiến thần minh · còn ${Math.max(0, DAILY.than - A.than)}/${DAILY.than} lượt nhận thưởng`, 'Lên Thần Minh Đài một mình hoặc cùng tổ đội. Trận một: tỷ muội tà thần. Trận hai: Ý Đạo Trì. Chiêu lớn nào cũng có vòng báo, bước ra khỏi vòng là né được.');
  Object.values(BI).forEach((B, i) => { const cx = x + i * 298, cy = y + 64, A2 = atlases[B.t]; boxR(ctx, cx, cy, 288, 300, 'rgba(255,255,255,0.045)', `rgba(${B.c},0.5)`); ctx.save(); ctx.beginPath(); ctx.roundRect(cx, cy, 288, 300, 10); ctx.clip(); const g = ctx.createRadialGradient(cx + 144, cy + 100, 10, cx + 144, cy + 100, 170); g.addColorStop(0, `rgba(${B.c},0.38)`); g.addColorStop(1, `rgba(${B.c},0)`); ctx.fillStyle = g; ctx.fillRect(cx, cy, 288, 210); if (A2) { if (A2.need) A2.need(); const t = now() / 1000 + i * 1.4, c = t % 4.2, atk = c > 3.2; A2.draw(ctx, atk ? 'attack' : 'walk', 0, atk ? (c - 3.2) * 8 : 0, cx + 144, cy + 182, 1.12); } ctx.restore(); txt(ctx, B.n, cx + 144, cy + 206, 18, B.col, { align: 'center', bold: true }); wrap(ctx, B.d, cx + 14, cy + 228, 262, 13, 17, INK, 4); });
  const y1 = y + 384; txt(ctx, 'Chọn trọng', x, y1 + 20, 15, GOLD, { bold: true }); TRONG.forEach((R, i) => { const op = i <= T.best; button(ctx, R[0] + (op ? i < T.best ? ' ✓' : '' : ' 🔒'), x + 96 + i * 158, y1, 150, 34, () => { if (op) ui.thanD = i; else toast(`Vượt ${TRONG[i - 1][0]} trước đã.`, false); }, { size: 14.5, primary: d === i }); });
  txt(ctx, `${TRONG[d][0]}: boss cấp ${Math.max(THAN_LV, o.lv) + 1} · mỗi chiêu lớn mất ${Math.round(TRONG[d][3] * 100)}% khí huyết trở lên · thưởng ×${TRONG[d][4]}`, x, y1 + 62, 14, INK, { bold: true }); wrap(ctx, `Thưởng: kinh nghiệm, bạc, đá, ngọc, trang bị ${d > 2 ? 'Địa phẩm (có thể Thiên phẩm)' : d ? 'Địa phẩm' : 'Huyền phẩm'}, Thế Lực Lệnh, Ẩn Môn Lệnh, Bí Tịch Tàn Trang, Thần Minh Tinh Hạch${d ? ', có thể ra Tà Thần Huyết Liên' : ''}. Lần đầu vượt một trọng luôn có thưởng.`, x, y1 + 86, w - 20, 13.5, 19, '#ffe9b0', 3);
  { const M = globalThis.__olDoiThat ? globalThis.__olDoiThat() : []; txt(ctx, M.length ? `Có ${M.length} người trong tổ đội đang trên mạng (${M.map(q => q.n).join(', ')}): bấm vào là mời cả nhóm. Ngã xuống được đồng đội cứu 2 lần.` : 'Ngã xuống được tự đứng dậy một lần. Thua không mất lượt thưởng, đánh lại bao nhiêu lần cũng được. Có bạn trong tổ đội thì cả nhóm cùng lên.', x, y1 + 146, 13, M.length ? '#9fe68a' : DIM, { max: w - 20, bold: !!M.length }); } button(ctx, ok ? `Lên Thần Minh Đài · ${TRONG[d][0]}` : `Cần cấp ${THAN_LV}`, x + w / 2 - 190, y + h - 56, 380, 48, () => thanStart(game, d), { size: 18, primary: ok });
};
VIEW.tamma = (ctx, game, o, A, x, y, w, h) => {
  const T = tammaOf(o), ok = o.lv >= TAMMA_LV, S = olStats(game.state, game.player), t = now() / 1000; head(ctx, x, y, w, `Tâm ma đại chiến · còn ${Math.max(0, DAILY.tamma - A.tamma)}/${DAILY.tamma} lượt nhận thưởng`, 'Đấu với chính mình giữa mặt nước lặng của hư không: cùng trang bị, cùng chiêu thức, nhưng nó mạnh hơn ngươi 15%.');
  boxR(ctx, x, y + 64, w - 4, 316, '#0b1226', 'rgba(150,170,255,0.45)'); ctx.save(); ctx.beginPath(); ctx.roundRect(x, y + 64, w - 4, 316, 10); ctx.clip(); const sky = art('olu_troi'); if (sky) ctx.drawImage(sky, x, y + 64, w, w / 3); eyePre(olBranch(o)); drawEyes(ctx, { x: x + w / 2, y: y + 152, w: 540, br: olBranch(o), t, open: 1, aim: [Math.sin(t * 0.6), 0.6], dark: 0.6 }); { const g = ctx.createLinearGradient(0, y + 236, 0, y + 380); g.addColorStop(0, 'rgba(14,30,58,0.2)'); g.addColorStop(0.15, 'rgba(18,42,74,0.95)'); g.addColorStop(1, 'rgba(8,16,34,1)'); ctx.fillStyle = g; ctx.fillRect(x, y + 236, w, 150); }
  const code = outfitCode(game.state), dr = code ? dressOf(o.cls, code) : null, H1 = (dr && dr.walk) || heroArt(o.cls, 0); if (H1) { if (H1.need) H1.need(); const L = x + 150, R = x + w - 154, yy = y + 330; for (const [q, dir, k] of [[L, 6, 0], [R, 2, 1]]) { ctx.save(); ctx.translate(q, yy + 6); ctx.scale(1, -0.7); H1.draw(ctx, 'walk', dir, 0, 0, 0, 1.05, { alpha: 0.2 }); ctx.restore(); if (k) { const im = smoke(); for (let i = 0; i < 7; i++) { const u = (t * 0.45 + i * 0.31) % 1, r = 26 + 22 * Math.sin(u * 3.14); ctx.globalAlpha = Math.sin(u * 3.14) * 0.8; ctx.drawImage(im, q + Math.sin(i * 2.2 + t) * 32 - r, yy - 10 - u * 140 - r, r * 2, r * 2); } ctx.globalAlpha = 1; } H1.draw(ctx, 'walk', dir, 0, q, yy, 1.05, k ? { tint: 'rgba(70,30,140,1)' } : {}); } }
  ctx.restore(); const row = (i, nm, a, b) => { const ry = y + 262 + i * 26; txt(ctx, nm, x + w / 2, ry, 14, '#cfe0ff', { align: 'center', bold: true, stroke: 3 }); txt(ctx, a, x + w / 2 - 92, ry, 15, '#ffe9b0', { align: 'right', bold: true, stroke: 3 }); txt(ctx, b, x + w / 2 + 92, ry, 15, '#d0b0ff', { bold: true, stroke: 3 }); }; row(0, 'Tấn công', fmt(S.atk), fmt(S.atk * TM_K)); row(1, 'Khí huyết', fmt(S.hp), fmt(S.hp * TM_K)); row(2, 'Phòng thủ', fmt(S.def), fmt(S.def * TM_K)); row(3, 'Lực chiến', fmt(powerOf(S)), '?');
  txt(ctx, `Đã thắng ${T.win} lần${T.fast ? ` · nhanh nhất ${Math.round(T.fast)} giây` : ''}`, x, y + 414, 16, '#9fe68a', { bold: true }); wrap(ctx, 'Thưởng thắng trận: kinh nghiệm, bạc, đá, ngọc, Tâm Ngộ để phá bình cảnh Nội công phụ (thắng dưới 100 giây được 2, dưới 45 giây được 3), Ngũ Hành Nguyên Châu, có thể ra Ẩn Môn Lệnh và Thế Lực Lệnh.', x, y + 440, w - 20, 14, 20, '#ffe9b0', 3); txt(ctx, 'Trong trận: đan lực, trận bàn, linh phù và buff dài của thế lực không có tác dụng. Hết 3 phút thì so phần trăm khí huyết.', x, y + 508, 13, DIM, { max: w - 20 });
  button(ctx, ok ? 'Bước vào Tâm Kính' : `Cần cấp ${TAMMA_LV}`, x + w / 2 - 170, y + h - 56, 340, 48, () => tammaStart(game), { size: 18, primary: ok });
};
void portrait; void cell;
