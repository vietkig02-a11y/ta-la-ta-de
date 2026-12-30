// ============================================================
// CÔNG SƠN · THỦ SƠN (bản Online): trận công thủ toàn server trên Song Sơn Chiến Địa, hai phe 30 đấu 30
//  · Mỗi phe giữ một cứ điểm chính và hai cứ điểm phụ: máu rất dày, tự bắn người phe kia lại gần. Cứ điểm chính bên nào nổ trước thì bên đó thua.
//    Cứ điểm phụ còn đứng thì còn che cho cứ điểm chính (mỗi cái bớt 40% sát thương)
//  · Thung lũng ở giữa: ba boss (bị hạ thì một lúc sau có con khác) và các bãi quái, đánh rơi đồ
//  · Chiến công: hạ một người 2 · hạ boss 5 · hạ quái 1 · phe thắng thêm 10. Đổi quà ở mục Đổi quà (olwdiem.js)
//  · Sang đất đối phương: gây ra −20%, nhận vào +20%, máy cũng chịu như người. Phá Giới Phù xóa bất lợi đó trong 5 phút
//  · Quân nhu mua bằng tiên thạch cho cứ điểm phe mình: Kiên Sơn Phù, Thần Nỏ Phù. Cứ điểm mất máu thì không sửa lại được
//  Tổ đội có bạn đang trên mạng thì cả nhóm vào chung một trận, chia đều hai phe (olquanx.js). Bật bot (olcfg.js) thì người trong trận do máy điều khiển lấp cho đủ (olquan.js), bạn bè chọn cùng phe hoặc đối đầu
//  Trận chỉ có người thật: máu cứ điểm và hỏa lực giảm theo số người mỗi phe
// ============================================================
import { W, H, bus, gfx } from './core.js?v=639639';
import { addText, addFx, fx, MAU_ST } from './combat.js?v=639639';
import { ui, button, toast, note, FONT } from './ui.js?v=639639';
import { txt, panel, gbar, GOLD, INK, DIM } from './olui.js?v=639639';
import { art, cover } from './olart.js?v=639639';
import { save } from './quest.js?v=639639';
import { serverNews } from './olbao.js?v=639639';
import { label } from './nhe.js?v=639639';
import { OL_MAPS, olMobGold } from './oldata.js?v=639639';
import { spawnMob, olStats } from './online.js?v=639639';
import { instKit, instLeave, actState, reward, DAILY } from './olinst.js?v=639639';
import { ogMake, ogGive, ogState, ogTierOfLv, ogName, ogIcon } from './olgear.js?v=639639';
import { randPhu, givePhu, phuName } from './olphu.js?v=639639';
import { randGem, giveGem, gemName } from './olextra.js?v=639639';
import { olBossOf } from './olquai.js?v=639639';
import { teamOf } from './olbot.js?v=639639';
import { walkable } from './olnav.js?v=639639';
import { HX } from './olx.js?v=639639';
import { TranX, KIEU, moTran, choTran, laChu, baoHet, dongBan, vangDoi, huyTran } from './olquanx.js?v=639639';
import { coBot } from './olcfg.js?v=639639';
import { nameOf } from './olbot.js?v=639639';
import { Tran, nguon, doThi, now, rand, clamp, fmt, dist } from './olquan.js?v=639639';
import { so, cong, wic, drawDoi, drawXH, xongTran, DIEM } from './olwdiem.js?v=639639';
import { tach } from './olngu.js?v=639639';

const K = instKit(), { MODE, TABS, VIEW, LEFT, begin, raise, banner, mark, marksTick, mmss } = K, G = () => globalThis.__tldGame;
export const SON_LV = 20, SID = 'ol_sonchien'; DAILY.son = 3;
const XW = 4096, B0 = 1584, B1 = 2512, NGUOI = 30, TIME = 720;   // hai lằn ranh giữa ba vùng đất
export const PHE = [{ n: 'Thủ Sơn', col: '#8fd0ff', rgb: '120,200,255', c1: '#9fd8ff', c2: '#1f5a9a' }, { n: 'Công Sơn', col: '#ff9a7a', rgb: '255,120,80', c1: '#ff9a80', c2: '#8a2a1a' }];
const CU = [[0, 'chinh', 590, 1140, 'Trấn Sơn Thành'], [0, 'bac', 1120, 520, 'Thanh Phong Đài'], [0, 'nam', 1120, 1776, 'Bích Vân Đài'], [1, 'chinh', XW - 590, 1140, 'Phá Sơn Doanh'], [1, 'bac', XW - 1120, 520, 'Xích Viêm Đài'], [1, 'nam', XW - 1120, 1776, 'Hắc Thiết Đài']];
const NHA = [[290, 1250], [XW - 290, 1250]], BOSS = [[2048, 1152], [2048, 430], [2048, 1874]];
// Quân nhu: [mã, tên, giá tiên thạch, ô biểu tượng, tác dụng, giây tác dụng]
export const QN = [['pha', 'Phá Giới Phù', 1, 0, 'Sang đất địch không còn bị giảm 20% sát thương gây ra và nhận thêm 20% nữa', 300], ['kien', 'Kiên Sơn Phù', 2, 1, 'Mọi cứ điểm phe mình nhận ít hơn 40% sát thương', 180], ['no', 'Thần Nỏ Phù', 2, 2, 'Mọi cứ điểm phe mình bắn mạnh hơn 60% và nhanh hơn 35%', 180]];

// ---------- ĐƯỜNG TRÊN CHIẾN ĐỊA (nửa trái, nửa phải soi gương) ----------
const N0 = [[290, 1250], [600, 1356], [600, 940], [930, 1152], [740, 836], [950, 625], [1120, 662], [1330, 476], [1590, 440], [740, 1468], [950, 1682], [1120, 1654], [1330, 1832], [1590, 1866], [1250, 1152], [1600, 1152], [1644, 800], [1644, 1504]];
const E0 = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8], [1, 9], [9, 10], [10, 11], [11, 12], [12, 13], [3, 14], [14, 15], [8, 16], [16, 15], [15, 17], [17, 13]];
let GR = null; const graph = () => GR || (GR = doThi([...N0, ...N0.map(([x, y]) => [XW - x, y]), [2048, 1240], [2048, 530], [2048, 1790]], [...E0, ...E0.map(([a, b]) => [a + 18, b + 18]), [15, 36], [33, 36], [8, 37], [26, 37], [13, 38], [31, 38]]));
const datDich = (team, x) => team ? x < B0 : x > B1;   // đang đứng trên đất phe kia

// ---------- CỨ ĐIỂM ----------
const ANH = [[280, 404, 520], [279, 428, 392]];   // ô ảnh 560: tâm nền móng, cỡ vẽ (chính, phụ)
class Cu {
  constructor(D, i, ref) {
    const [team, k, x, y, n] = CU[i]; Object.assign(this, { D, i, team, k, x, y, n, chinh: k === 'chinh', dead: false, cd: rand(0.4, 1.4), so: 0, fl: 0, hT: -1e9, nT: 0, meD: 0, nq: 0.01, lv: D.lv, cnt: 0, cn0: 0 }); this.rx = this.chinh ? 190 : 112; this.ry = this.chinh ? 100 : 60; this.tam = this.chinh ? 500 : 450; this.maxHp = this.hp = Math.round(ref * (this.chinh ? 500 : 230) * (D.nhanh ? 0.5 : 1)); this.sortY = y + (this.chinh ? 18 : 10);
  }
  get ban() { return this.team === this.D.team; }
  on(k) { return (this.D.bf[this.team][k] || 0) > now(); }
  // phần sát thương cứ điểm thật sự phải chịu
  giam() { const D = this.D; let k = this.gia(); if (this.chinh) k *= 1 - 0.4 * D.cu.filter(c => c.team === this.team && !c.chinh && !c.dead).length; if (this.on('kien')) k *= 0.6; return k; }
  gia() { return (1 + 0.25 * Math.max(0, (TIME - this.D.t) / 60 - 5)) * (this.D.cy[1 - this.team] > now() ? 2 : 1); }   // từ phút thứ 5 cứ điểm yếu dần · phe vừa hạ boss lớn phá thành mạnh gấp đôi
  an(n, by, raw) { if (this.dead || this.D.ket) return 0; if (!raw) n *= this.giam(); if (!raw && !(by && by.isPlayer)) { n = Math.min(n, this.nq * this.maxHp); this.nq -= n / this.maxHp; } n = Math.min(n, this.maxHp * 0.03); this.fl = 0.1; this.hT = now(); this.by = by; if (by && by.isPlayer) this.meD += n; if (!laChu(this.D)) { this.gd = (this.gd || 0) + n / this.maxHp; this.hp = Math.max(1, this.hp - n); return n; } this.hp -= n; if (this.hp <= 0) { this.hp = 0; noCu(this.D, this); } return n; }
  // trận chung: phần máu do máy khác đánh mất (chủ trận trừ)
  mat(f) { if (this.dead || this.D.ket) return; this.hp -= clamp(f, 0, 0.12) * this.maxHp; this.fl = 0.1; this.hT = now(); if (this.hp <= 0) { this.hp = 0; noCu(this.D, this); } }
  tick(game, dt) {
    this.fl -= dt; if (this.dead) { this.nT += dt; return; } this.nq = Math.min(0.02, this.nq + dt * (this.chinh ? 0.009 : 0.012) * this.gia());   // máy đánh thành: có trần mỗi giây để đông người cũng không san phẳng trong chốc lát
    this.cd -= dt * (this.on('no') ? 1.35 : 1); if (this.cd > 0 || this.D.cd > 0) return; const T = this.D.T, p = game.player, L = []; for (const l of T.L) if (l.team !== this.team && l.e && !l.e.bong && !l.e.dead && !(l.e.invuln > 0.3)) { const d = dist(l.e, this); if (d < this.tam) L.push([l.e, d - (l.e.tg && l.e.tg.c === this ? 160 : 0)]); } if (this.team !== this.D.team && p && !p.dead && !p.hidden && !(p.invuln > 0.3)) { const d = dist(p, this); if (d < this.tam) L.push([p, d - (now() - (this.meT || -1e9) < 2500 ? 200 : 0)]); }
    if (!L.length) { this.cd = 0.25; return; } L.sort((a, b) => a[1] - b[1]); this.cd = this.chinh ? 1.45 : 1.65; this.so++; const nhieu = this.chinh && this.so % 4 === 0 ? 3 : 1; for (const [u] of L.slice(0, nhieu)) phong(this, u); if (this.chinh && this.team !== this.D.team && this.so % 7 === 0 && dist(p, this) < 560) for (let i = 0; i < 3; i++) mark(this.D, { x: p.x + (i ? rand(-190, 190) : 0), y: p.y + (i ? rand(-110, 110) : 0), r: 104, T: 1.35 + i * 0.15, k: 0.15, big: 1, e: this, col: PHE[this.team].rgb });
  }
  // điểm trên chân thành gần kẻ tấn công nhất
  mep(x, y) { let dx = (x - this.x) / this.rx, dy = (y - this.y) / this.ry; const l = Math.hypot(dx, dy); if (l < 0.01) { dx = 0; dy = 1; } else { dx /= l; dy /= l; } return [this.x + dx * this.rx * 0.86, this.y + dy * this.ry * 0.86]; }
  draw(g) {
    const im = art('olu_cu' + this.team), [ax, ay, sz] = ANH[this.chinh ? 0 : 1], p = (G() || {}).player, s = sz / 560, x = this.x - ax * s, y = this.y - ay * s, st = this.dead ? 2 : this.hp < this.maxHp * 0.5 ? 1 : 0; if (!im) return; const w = im.width / 3, h = im.height / 2; g.save(); g.imageSmoothingQuality = 'high'; g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(this.x + 10, this.y + 12, this.rx * 1.18, this.ry * 1.22, 0, 0, 7); g.fill();
    const sau = !this.dead && p && p.y < this.y - 10 && p.y > this.y - sz * 0.72 && Math.abs(p.x - this.x) < sz * 0.36; this.mo = (this.mo ?? 1) + ((sau ? 0.42 : 1) - (this.mo ?? 1)) * 0.14; g.globalAlpha = this.mo; if (st === 1 || st === 0) g.drawImage(im, st * w, this.chinh ? 0 : h, w, h, x, y, sz, sz); else { g.globalAlpha = Math.min(1, this.nT / 0.5); g.drawImage(im, 2 * w, this.chinh ? 0 : h, w, h, x, y, sz, sz); }
    if (this.fl > 0 && !this.dead && !gfx.low) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28; g.drawImage(im, st * w, this.chinh ? 0 : h, w, h, x, y, sz, sz); g.globalCompositeOperation = 'source-over'; }
    if (!this.dead) { const kh = art('olu_cukh'), t = now(), z = sz * 1.02; if (kh) { const q = kh.width / 4; for (const [k, r, a] of [['no', 8, 0.85], ['kien', 0, 0.62]]) if (this.on(k)) { const i = (Math.floor(t / 95) % 8) + r; g.globalAlpha = a * this.mo; g.drawImage(kh, (i % 4) * q, (i >> 2) * q, q, q, this.x - z / 2, this.y - z * 0.845, z, z); } } }
    g.restore(); if (this.dead) return; const top = this.y - ay * s + (this.chinh ? 4 : 10), bw = this.chinh ? 210 : 150, k = this.hp / this.maxHp, q = PHE[this.team]; label(g, `${this.n} · ${Math.ceil(k * 100)}%`, this.x, top - 8, { font: `bold 16px ${FONT}`, sz: 16, col: this.ban ? '#bff0c0' : q.col, lw: 4, align: 'center' }); g.fillStyle = 'rgba(8,5,5,0.88)'; g.fillRect(this.x - bw / 2 - 2, top - 2, bw + 4, 13); g.fillStyle = this.ban ? '#46c26a' : '#e8483a'; g.fillRect(this.x - bw / 2, top, bw * k, 9); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(this.x - bw / 2, top, bw * k, 3);
  }
}
// chỗ để người chơi đánh vào cứ điểm địch (đứng trong danh sách quái, tự trượt theo mép thành gần người chơi nhất)
class Muc {
  constructor(c) { Object.assign(this, { c, tru: 1, group: 'tru', type: 'tru', olKind: 'elite', ch: { name: c.n, hidden: false }, d: { dmg: 1, hp: 100, still: true, name: c.n }, r: 8, scale: 1.2, invuln: 0, flash: 0, stagger: 0, frozenT: 0, deadT: 0, olArm: 0.3, dir: 0, skills: [], x: c.x, y: c.y, st: 'idle' }); }
  get hp() { return this.c.hp; } set hp(v) { void v; } get maxHp() { return this.c.maxHp; } set maxHp(v) { void v; } get dead() { return this.c.dead; } set dead(v) { void v; } get olName() { return this.c.n; } get olLv() { return this.c.lv; }
  update(dt, game) { this.st2 = null; if (this.c.dead) { this.deadT += dt; return; } const p = game.player; if (p) [this.x, this.y] = this.c.mep(p.x, p.y); } draw() {} shadow() {} move() {} face() {} dmgMul() { return 1; }
  hurt(n, src) { const c = this.c; if (c.dead) return; const v = c.an(n, src); c.meT = now(); if (v > 0) addText(this.x + rand(-26, 26), this.y - 120 + rand(-12, 12), fmt(v), !src || src.isPlayer || src.me ? MAU_ST.minh : MAU_ST.khac, !src || src.isPlayer || src.me ? 20 : 16); }
}
// chỗ để một người máy đánh vào cứ điểm
class MucB { constructor(c, e) { this.c = c; this.e = e; this.tru = 1; this.r = 8; this.scale = 1; } get x() { return this.c.mep(this.e.x, this.e.y)[0]; } get y() { return this.c.mep(this.e.x, this.e.y)[1]; } get dead() { return this.c.dead; } trung(a, k) { const c = this.c; c.an(c.maxHp * (c.chinh ? 0.0034 : 0.005) * (0.55 + 0.45 * k) * rand(0.85, 1.15) * (datDich(a.l.team, a.x) ? 0.8 : 1), a); return true; } }
const mucB = (e, c) => { const M = e._mb || (e._mb = {}); return M[c.i] || (M[c.i] = new MucB(c, e)); };

// ---------- ĐẠN CỦA CỨ ĐIỂM ----------
function phong(c, u) { const D = c.D, sz = ANH[c.chinh ? 0 : 1]; D.dan.push({ x: c.x, y: c.y - sz[1] * sz[2] / 560 + (c.chinh ? 34 : 30), u, c, t: 0, v: 900 + rand(-60, 60), no: 0 }); if (now() - (D.sfT || 0) > 260) { D.sfT = now(); if (dist(c, G().player || c) < 900) bus.emit('sfx', { n: c.team ? 'sao_ban' : 'ma_ban', x: c.x, y: c.y, v: 0.6 }); } }
function danTick(D, dt) {
  for (const q of D.dan) { q.t += dt; if (q.no) { q.no += dt; continue; } const u = q.u, tx = u.x, ty = u.y - 46, dx = tx - q.x, dy = ty - q.y, l = Math.hypot(dx, dy), st = q.v * dt; q.a = Math.atan2(dy, dx); if (l <= st + 14 || q.t > 2.2) { q.no = 0.001; q.x = tx; q.y = ty; if (!u.dead && q.t <= 2.2) { const c = q.c, me = u.isPlayer; let k = (c.chinh ? 0.085 : 0.064) * (c.on('no') ? 1.6 : 1) * (D.phao || 1) * rand(0.92, 1.08); if (me && !(D.pha > now())) k *= 1.2; if (!(u.invuln > 0)) { u.hurt(Math.max(1, Math.round(u.maxHp * k)), c, { projectile: true }); if (me) { u._by = c; bus.emit('sfx', { n: 'bidanh', by: c }); } } } } else { q.x += dx / l * st; q.y += dy / l * st; } }
  D.dan = D.dan.filter(q => q.no < 0.5);
}
function danDraw(g, q) { const im = art('olu_dan' + q.c.team); if (!im) return; const w = im.width / 4, i = q.no ? 8 + Math.min(6, Math.floor(q.no / 0.5 * 7)) : Math.floor(q.t * 18) % 8, z = q.no ? 190 : q.c.chinh ? 170 : 140; g.save(); g.translate(q.x, q.y); if (!q.no) g.rotate(q.a || 0); else g.translate(0, -18); g.globalCompositeOperation = 'lighter'; g.globalAlpha = q.no ? Math.min(1, (0.5 - q.no) * 5) : 1; g.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, -z / 2 - (q.no ? 0 : z * 0.22), -z / 2, z, z); g.globalCompositeOperation = 'source-over'; g.globalAlpha *= 0.75; g.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, -z / 2 - (q.no ? 0 : z * 0.22), -z / 2, z, z); g.restore(); }
function noCu(D, c) {
  c.dead = true; c.nT = 0; D.no.push({ x: c.x, y: c.y, t: 0, z: c.chinh ? 820 : 560 }); fx.shake = Math.max(fx.shake, c.chinh ? 14 : 10); bus.emit('sfx', 'crash'); setTimeout(() => bus.emit('sfx', 'thunder'), 220); const mine = c.team === D.team, A = PHE[1 - c.team]; feed(D, `${c.n} của phe ${PHE[c.team].n} đã sụp đổ!`, mine ? '#ff9a8a' : '#9fe68a');
  if (c.chinh) { D.ket = { win: !mine, t: 2.4 }; banner(D, `${c.n.toUpperCase()} NỔ TUNG`, `Phe ${A.n} toàn thắng`, mine ? '#ff8a7a' : '#ffd76a', 2.4); } else banner(D, `${c.n.toUpperCase()} SỤP ĐỔ`, mine ? `${CU[c.team * 3][4]} mất một lớp che chắn` : `${CU[c.team * 3][4]} giờ mỏng hơn, tiến lên!`, mine ? '#ff9a7a' : '#ffd76a', 2.6);
  if (!mine && c.meD > c.maxHp * 0.12) { const g = G(), it = ogMake(g.state, null, ogTierOfLv(D.lv), Math.random() < 0.18 ? 4 : 3, { drop: true }); roiDo(g, it, c.x, c.y + c.ry + 30); ogState(g.state).stone += 8; note('Góp công phá cứ điểm: +8 đá cường hóa', [255, 214, 130]); }
}

// ---------- LUẬT cho bộ máy trận đông người ----------
const VAI = ['bac', 'nam', 'giua', 'bac', 'nam', 'giua', 'rung', 'bac', 'nam', 'thu'];   // vai trò chia đều theo thứ tự
function luat(game, D) {
  const cuCon = (team, k) => D.cu.find(c => c.team === team && c.k === k && !c.dead), nhaDich = l => {   // cứ điểm địch đang nhắm
    const en = 1 - l.team; if (l.role === 'bac' || l.role === 'nam') return cuCon(en, l.role) || cuCon(en, l.role === 'bac' ? (l.id & 1 ? 'nam' : 'chinh') : (l.id & 1 ? 'bac' : 'chinh')) || cuCon(en, 'chinh'); const S = D.cu.filter(c => c.team === en && !c.dead && !c.chinh); return S.length === 2 ? S.sort((a, b) => a.hp - b.hp)[0] : S.length && l.id % 3 === 0 ? S[0] : cuCon(en, 'chinh'); };
  const quanh = (c, l) => { const a = (l.team ? 0 : Math.PI) + rand(-1, 1), r = c.rx + rand(60, 190); return [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.7]; };
  return {
    pvK: 1.4, mm: 3, phe2: 1, do: graph, thu: (a, b) => a.team !== b.team, he: () => 1, suc: l => 0.72 + 0.24 * l.pw,
    gay: (l, x) => (datDich(l.team, x) ? 0.8 : 1) * (D.cy[l.team] > now() ? 1.1 : 1), chiu: (l, x) => datDich(l.team, x) ? 1.2 : 1,
    mau: l => l.team === D.team ? '#bff0c0' : '#ff9a8a', cham: l => l.team === D.team ? '#7fe08a' : '#ff6a5a', tranh: l => l.ve,
    vat(l, e) { const A = []; for (const c of D.cu) if (!c.dead && c.team !== l.team && dist(c, e) < 640) A.push(mucB(e, c)); if (!laChu(D)) return A; if (l.role === 'rung' || l.role === 'giua') for (const s of D.slot) if (s.e && !s.e.dead && (s.k !== 'mob' || l.role === 'rung') && dist(s.e, e) < 420) A.push(s.e); for (const s of D.slot) if (s.e && !s.e.dead && s.e._foe === e && !A.includes(s.e)) A.push(s.e); return A; },
    dich(l) {
      const sg = l.team ? -1 : 1, sx = v => l.team ? XW - v : v; if (l.hp < 0.3) l.ve = 1; if (l.ve) return [sx(rand(290, 420)), rand(1100, 1330)];
      const bi = D.cu.find(c => c.team === l.team && !c.dead && now() - c.hT < 4500 && (c.chinh || c.k === l.role || l.role === 'thu')); if (bi && (l.role === 'thu' || l.id % 10 < 4)) return [bi.x + sg * rand(140, 300), bi.y + rand(-60, 150)];
      if (l.role === 'thu') { const L = D.cu.filter(c => c.team === l.team && !c.dead), c = L[Math.floor(Math.random() * L.length)]; return c ? [c.x + sg * rand(150, 320), c.y + rand(-40, 160)] : [sx(800), 1152]; }
      if (l.role === 'rung' || (l.role === 'giua' && Math.random() < 0.45)) { const S = D.slot.filter(s => s.e && !s.e.dead && (s.k !== 'mob' || l.role === 'rung')).sort((a, b) => dist(a, l) - dist(b, l)), s = S.find(q => q.k !== 'mob') || S[Math.floor(Math.random() * Math.min(4, S.length))]; if (s) return [s.x + rand(-120, 120), s.y + rand(-60, 90)]; }
      const c = nhaDich(l); return c ? quanh(c, l) : [sx(3300), 1152];
    },
    // ở xa: phá cứ điểm, đánh boss, về nhà hồi máu
    tai(l, dt) {
      if (l.hp < 0.28) l.ve = 1; const h = NHA[l.team]; if (l.ve && Math.hypot(l.x - h[0], l.y - h[1]) < 420) { l.hp = Math.min(1, l.hp + dt * 0.22); if (l.hp > 0.92) l.ve = 0; return l.ve; } if (l.ve) return false;
      for (const c of D.cu) if (!c.dead && c.team !== l.team && Math.hypot(l.x - c.x, (l.y - c.y) * 1.2) < c.rx + 250) { c.cn0++; c.an(c.maxHp * (c.chinh ? 0.0045 : 0.006) * dt * (datDich(l.team, l.x) ? 0.8 : 1) * l.pw, l); l.hp -= dt * (c.chinh ? 0.085 : 0.062) * (c.on('no') ? 1.9 : 1) * 1.2 / Math.max(1, c.cnt); if (l.hp <= 0) D.T.guc(l, null, c); return true; }
      if (l.role === 'rung') for (const s of D.slot) if (s.k !== 'mob' && s.e && !s.e.dead && dist(s, l) < 230) { const e = s.e; e.hp -= e.maxHp * 0.0042 * dt; l.hp -= dt * 0.012; if (e.hp <= 0) { e.hp = 0; e.dead = true; e.deadT = 0; haBoss(game, D, e, l); } return true; } return false;
    },
    nao(l, e) { const h = NHA[l.team], gan = Math.hypot(e.x - h[0], e.y - h[1]) < 430; if (!l.ve && e.hp < e.maxHp * 0.24 && Math.random() < 0.5) { l.ve = 1; l.path = null; e.tg = null; } if (l.ve && gan) { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.09); if (e.hp > e.maxHp * 0.92) { l.ve = 0; l.path = null; } e.goal = null; return true; } return false; },
    haQuai(q, l) { if (q._sq !== 'mob') haBoss(game, D, q, l); },
    tin: (s, col) => feed(D, s, col),
    haNg(g, by) { D.kd[1 - g.team]++; const me = by === D.T.me; if (me) { D.me.k++; D.me.ls++; diemCong(D, 2, g); } feed(D, `${me ? 'Ngươi' : by ? by.n : 'Quái'} hạ ${g.n}`, g.team === D.team ? '#ff9a8a' : '#9fd8ff'); },
    hoi(l) { const h = NHA[l.team]; l.sid = SID; l.x = h[0] + rand(-60, 60); l.y = h[1] + rand(-60, 60); l.ve = 0; },
    ha(l, by, src) {
      l.rt = 7 + Math.min(16, (TIME - D.t) / 60 * 1.7); D.kd[1 - l.team]++; const me = by === D.T.me; if (me) { D.me.k++; D.me.ls++; diemCong(D, 2, l); game.state.ol.gold += Math.round(olMobGold(l.lv) * 10); const s = D.me.ls; if (s === 3 || s === 5 || s === 8 || s === 12) banner(D, { 3: 'LIÊN SÁT', 5: 'ĐẠI SÁT TỨ PHƯƠNG', 8: 'QUÉT NGANG THIÊN QUÂN', 12: 'VẠN PHU MẠC ĐỊCH' }[s], `${s} người ngã xuống liên tiếp`, '#ffcf6a', 1.8); }
      if (me || now() - (D.fdT || 0) > 3600) { if (!me) D.fdT = now(); const ai = me ? 'Ngươi' : by ? by.n : src && src.n ? src.n : PHE[1 - l.team].n; feed(D, `${ai} hạ ${l.n}`, l.team === D.team ? '#ff9a8a' : '#9fd8ff'); } },
  };
}
const feed = (D, s, col) => { D.feed.push({ s, col, t: now() }); if (D.feed.length > 6) D.feed.shift(); };
function diemCong(D, n, at) { D.me.pt += n; cong(G().state.ol, 'son', n, true); if (at) addText(at.x, at.y - 185, `+${n} chiến công`, '#ffcf8a', 18); }

// ---------- QUÁI VÀ BOSS Ở THUNG LŨNG ----------
const mapOf = L => { const A = Object.values(OL_MAPS).filter(m => !m.dyn && !m.vl && m.mobs), M = A.filter(m => L >= m.lv[0] && L <= m.lv[1] && m.lv[1] - m.lv[0] <= 14); return M.length ? M[Math.floor(Math.random() * M.length)] : A.reduce((a, b) => Math.abs(b.lv[1] - L) < Math.abs(a.lv[1] - L) ? b : a); };
function moSlot(game, D) {
  if (!laChu(D)) { D.slot = BOSS.map((q, i) => ({ k: i ? 'mini' : 'boss', x: q[0], y: q[1], i: i - 1, rt: 9 })); return; }
  const C = game.scene.def.camps, per = gfx.low || gfx.touch ? 2 : 3, S = [{ k: 'boss', x: BOSS[0][0], y: BOSS[0][1], rt: 14 }, { k: 'mini', x: BOSS[1][0], y: BOSS[1][1], rt: 6, i: 0 }, { k: 'mini', x: BOSS[2][0], y: BOSS[2][1], rt: 6, i: 1 }];
  for (const [cx, cy, r] of C) for (let i = 0; i < per; i++) { const a = i / per * 6.283 + cx, x = cx + Math.cos(a) * r * 0.5, y = cy + Math.sin(a) * r * 0.32; if (walkable(game.scene, x, y, true)) S.push({ k: 'mob', x, y, rt: rand(0, 1.5) }); } D.slot = S; D.mm = mapOf(D.lv);
}
function slotTick(game, D, dt) {
  const chu = laChu(D); if (!chu) theoQuai(game, D); let n = 0; if (chu) for (const s of D.slot) { if (s.e) { if (s.e.dead) { s.e = null; s.rt = (s.k === 'boss' ? 95 : s.k === 'mini' ? 70 : rand(20, 28)) * (D.nhanh ? 0.6 : 1); } continue; } if ((s.rt -= dt) > 0 || n > 1) continue; n++;
    const m = D.mm, q = s.k === 'boss' ? olBossOf(D.lv) : s.k === 'mini' ? (s.i ? m.elite : olBossOf(Math.max(5, D.lv - 10))) : m.mobs[Math.floor(Math.random() * m.mobs.length)], e = spawnMob(game, q[0], q[1], D.lv, s.x, s.y, s.k === 'boss' ? 'lord' : s.k === 'mini' ? 'elite' : 'mob'); if (!e) { s.rt = 5; continue; }
    e._sq = s.k; if (D.phong) e._nk = 's' + D.slot.indexOf(s) + '_' + (D.nk = (D.nk || 0) + 1); e._inst = true; e.olHome = [s.x, s.y]; e.home = [s.x, s.y]; e.olAggro = e.d.sight = s.k === 'mob' ? 250 : 330; e.st = 'idle'; if (s.k !== 'mob') { e.maxHp = e.hp = Math.round(D.ref * (s.k === 'boss' ? 90 : 45) * (D.nhanh ? 0.6 : 1)); if (s.k === 'mini') { e.scale *= 1.2; e.olName = `【Tiểu Boss】${q[1]} · Cấp ${D.lv}`; } e.spT = rand(5, 8); const h0 = e.hurt; e.hurt = function (v, src, o) { if (src && src.isPlayer) this._meD = (this._meD || 0) + Math.min(v, Math.max(0, this.hp)); return h0.call(this, v, src, o); }; e._ogDrop = e._gemDrop = e._exDrop = e._phDrop = true; addFx('ring', s.x, s.y - 20, { color: '#ff6a4a', life: 0.7 }); if (s.k === 'boss') feed(D, `${q[1]} xuất hiện giữa thung lũng`, '#ffcf6a'); } s.e = e; }
  // boss lớn thỉnh thoảng nện xuống quanh kẻ địch
  const b = D.slot[0].e, p = game.player; if (b && !b.dead && p && !p.dead && dist(b, p) < 620 && (b.hp < b.maxHp * 0.995)) { b.spT = (b.spT ?? 6) - dt; if (b.spT <= 0) { b.spT = rand(7, 9.5); for (let i = 0; i < 4; i++) mark(D, { x: (i ? b.x + rand(-300, 300) : p.x), y: (i ? b.y + rand(-170, 170) : p.y), r: 108, T: 1.3 + i * 0.12, k: 0.13, big: 1, e: b, col: '255,120,70' }); addText(b.x, b.y - 200, 'Nện đất · chạy ra ngoài!', '#ff9a7a', 18); } }
}
// máy khách: quái do chủ trận dựng, hiện ra qua oldoi.js; gắn loại và chỗ đứng cho đúng
function theoQuai(game, D) { for (const s of D.slot) if (s.e && s.e.dead) s.e = null; for (const e of game.enemies) { if (e._sq || e.dead || !e._nk || e._nk[0] !== 's') continue; const i = parseInt(e._nk.slice(1), 10); e._sq = i === 0 ? 'boss' : i < 3 ? 'mini' : 'mob'; if (e._sq !== 'mob') { e._ogDrop = e._gemDrop = e._exDrop = e._phDrop = true; { const k = e.hp / e.maxHp; e.maxHp = Math.round(D.ref * (i ? 45 : 90) * (D.nhanh ? 0.6 : 1)); e.hp = Math.max(1, e.maxHp * k); } const s = D.slot[i]; if (s) { s.e = e; if (e._sq === 'boss') feed(D, `${(e.olName || 'Boss').replace(/【.*?】| · Cấp.*/g, '')} xuất hiện giữa thung lũng`, '#ffcf6a'); } if (e._sq === 'mini' && !/Tiểu Boss/.test(e.olName || '')) { e.scale *= 1.2; e.olName = `【Tiểu Boss】${e.olName}`; } } } }
function roiDo(game, it, x, y) { const L = globalThis.__olLoot; if (L) L({ cat: 'gear', q: it.q, label: ogName(it), x, y, give: (a, b) => ogGive(game, it, a, b), icon: (c, a, b, z) => ogIcon(c, it, a, b, z) }); else ogGive(game, it, x, y); }
const baoBoss = (D, team, ai, nm, big, me) => { feed(D, `${me ? 'Ngươi' : ai} hạ ${nm}`, team === D.team ? '#9fe68a' : '#ff9a8a'); if (big) { D.cy[team] = now() + 90000; feed(D, `Phe ${PHE[team].n} khí thế dâng cao 90 giây: sát thương +10%, phá cứ điểm mạnh gấp đôi`, PHE[team].col); } };
function haBoss(game, D, e, l) {   // l: người máy ra đòn cuối; null: người chơi
  const big = e._sq === 'boss', T = D.T, ban = !l && T.X && e._cuoi ? T.ng.get(e._cuoi) : null; if (ban) l = ban; const me = !l || (e._meD || 0) > e.maxHp * 0.15 || (e._gopK || 0) > 0.15, team = l ? l.team : D.team, nm = (e.olName || '').replace(/【.*?】| · Cấp.*/g, ''); if (e._tra) return; e._tra = 1; for (const f of ['_olPaid', '_oqDone']) if (l) e[f] = true; if (laChu(D)) { baoBoss(D, team, l ? l.n : D.T.me.n, nm, big, !l); if (T.X) T.o.q.push(['boss', team, l ? l.n : T.me.n, nm, big ? 1 : 0]); } if (!me) return; const st = game.state, R = Math.random; diemCong(D, 5, e); D.me.b++;
  const n = big ? 3 : 1; for (let i = 0; i < n; i++) { const r = R(), q = big ? (r < 0.7 ? 3 : r < 0.98 ? 4 : 5) : r < 0.55 ? 2 : r < 0.95 ? 3 : 4; roiDo(game, ogMake(st, null, ogTierOfLv(D.lv) - (R() < 0.2 ? 1 : 0), q, { drop: true }), e.x + Math.cos(i * 2.1) * 80, e.y + Math.sin(i * 2.1) * 44); }
  const L = globalThis.__olLoot, ns = big ? 9 : 4, gs = ogState(st); if (L) L({ cat: 'other', col: [160, 220, 255], x: e.x + 20, y: e.y + 26, stone: true, give: (x, y) => { gs.stone += ns; addText(x, y - 100, `+${ns} đá cường hóa`, '#bfe3ff', 13); } }); else gs.stone += ns; if (R() < (big ? 0.75 : 0.3)) { const g = randGem(D.lv >= 60 ? 3 : 2); giveGem(st, g, 1); note(`Boss rơi ${gemName(g)}`, [220, 176, 255]); } if (R() < (big ? 0.4 : 0.12)) { const q = randPhu(4, 2); givePhu(st, q, 1); note(`Boss rơi ${phuName(q)}`, [255, 214, 130]); } st.ol.gold += Math.round(olMobGold(D.lv) * (big ? 60 : 24));
}
bus.on('enemy_dead', ({ e }) => { const g = G(), D = g && g._inst; if (!D || D.kind !== 'son' || !e || !e._sq || e._foeKill) return; if (D.phong && e._sq === 'mob' && (e._doiChet ? !e._lastMe : e._cuoi)) return; if (D.phong && e._sq !== 'mob' && e._doiChet && !e._lastMe && !(e._gopK > 0.15)) return; if (e._sq === 'mob') { D.me.q++; diemCong(D, 1, e); } else haBoss(g, D, e, null); });

// ---------- QUÂN NHU ----------
// xa: tin từ máy khác trong trận chung
export function dung(game, D, team, k, ai, xa) { const B = D.bf[team], q = QN.find(z => z[0] === k), t = now(); if (k === 'pha') D.pha = Math.max(t, D.pha || 0) + q[5] * 1000; else B[k] = Math.max(t, B[k] || 0) + q[5] * 1000; if (k !== 'pha') { feed(D, `${ai || 'Ngươi'} dùng ${q[1]} cho phe ${PHE[team].n}`, PHE[team].col); if (D.T && D.T.X && !xa) D.T.o.q.push(['qn', team, k, ai || D.T.me.n]); } bus.emit('sfx', 'hoc_chieu'); }
function muaQN(game, D, q) { const o = game.state.ol, B = D.bf[D.team]; if ((o.tt || 0) < q[2]) return toast(`Cần ${q[2]} tiên thạch.`, false); void B; o.tt -= q[2]; dung(game, D, D.team, q[0]); save(game.state); }
export function drawQnPanel(ctx, game) {
  const D = game._inst, o = game.state.ol; if (!D || D.kind !== 'son' || D.done) { ui.panel = null; return; } const w = 684, h = 372, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96, col: PHE[D.team].col }); txt(ctx, 'Quân nhu', x + 28, y + 42, 25, GOLD, { bold: true }); txt(ctx, 'Trận vẫn đang tiếp diễn.', x + 152, y + 41, 14, DIM, { max: 190 }); txt(ctx, `Tiên thạch: ${o.tt || 0} ✦`, x + w - 74, y + 40, 17, '#ffd76a', { align: 'right', bold: true }); button(ctx, '✕', x + w - 52, y + 14, 36, 34, () => { ui.panel = null; }, { size: 14 });
  QN.forEach((q, i) => { const cw = 204, cx = x + 24 + i * (cw + 12), cy = y + 64, t = q[0] === 'pha' ? D.pha : D.bf[D.team][q[0]], left = ((t || 0) - now()) / 1000; ctx.fillStyle = 'rgba(255,255,255,0.055)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, 286, 12); ctx.fill(); if (left > 0) { ctx.strokeStyle = '#9fe68a'; ctx.lineWidth = 2; ctx.stroke(); } wic(ctx, q[3], cx + cw / 2 - 48, cy + 10, 96); txt(ctx, q[1], cx + cw / 2, cy + 128, 18, '#ffe9b0', { align: 'center', bold: true });
    ctx.font = `14px ${FONT}`; const L = []; let c = ''; for (const s of tach(q[4])) { const z = c ? c + ' ' + s : s; if (ctx.measureText(z).width > cw - 24 && c) { L.push(c); c = s; } else c = z; } L.push(c); L.slice(0, 5).forEach((s, j) => txt(ctx, s, cx + cw / 2, cy + 152 + j * 18, 14, INK, { align: 'center', max: cw - 16 })); txt(ctx, left > 0 ? `còn ${mmss(left)}` : `kéo dài ${q[5] / 60} phút`, cx + cw / 2, cy + 238, 13.5, left > 0 ? '#9fe68a' : DIM, { align: 'center', bold: left > 0 }); button(ctx, `${q[2]} tiên thạch`, cx + 20, cy + 246, cw - 40, 34, () => muaQN(game, D, q), { size: 14.5, primary: (o.tt || 0) >= q[2] }); });
}

// ---------- VÀO TRẬN ----------
const moi = (o, team, nhanh, tinh) => ({ kind: 'son', scene: SID, team, lv: o.lv, t: TIME, cd: 6, tinh, nhanh: !!nhanh, me: { k: 0, d: 0, q: 0, b: 0, pt: 0, ls: 0 }, kd: [0, 0], bf: [{}, {}], cy: [0, 0], dan: [], no: [], pha: 0, ai: [rand(80, 130), rand(80, 130)] });
export function sonStart(game, team, nhanh, doi) {   // doi: bạn trong tổ đội đứng phe kia
  const o = game.state.ol, A = actState(o); A.son = A.son || 0; if (o.lv < SON_LV) return toast(`Công Sơn · Thủ Sơn mở từ cấp ${SON_LV}.`, false); const tinh = A.son < DAILY.son; for (const n of TAI) art(n); if (team == null) team = Math.random() < 0.5 ? 0 : 1;
  const D = moi(o, team, nhanh, tinh); D.doi = !!doi; const r = moTran(game, D); if (r === null) return; if ((r || begin(game, D) !== false) && game._inst === D && tinh) { A.son++; save(game.state); }
}
// phiên chung theo giờ (olphien.js): người mở trận gọi cả nhóm đã ghi danh, hai phe chia cho cân · chỉ có một mình thì đánh cùng đạo hữu máy
export function sonPhien(game, ps, M) {
  const o = game.state.ol, A = actState(o); A.son = A.son || 0; if (o.lv < SON_LV) return; const tinh = A.son < DAILY.son; for (const n of TAI) art(n); const D = moi(o, Math.random() < 0.5 ? 0 : 1, 0, tinh); D.phien = ps; const r = moTran(game, D, M); if (r === null) return;
  if ((r || begin(game, D) !== false) && game._inst === D) { if (tinh) A.son++; if (!r) toast('Chưa có ai khác ghi danh, trận này đánh cùng đạo hữu máy.', false); save(game.state); }
}
const TAI = ['olu_cu0', 'olu_cu1', 'olu_dan0', 'olu_dan1', 'olu_no', 'olu_cukh', 'olu_wic'];
// quân hai phe: đủ mỗi bên 30, trừ chỗ của người thật · mỗi dòng [mã, lệch cấp, sức ×100, phe, vai]
function lapQuan(game, D, ng) {
  if (!coBot()) return [];
  const o = game.state.ol, seed = Math.floor(Math.random() * 1e9), doi = ng.length > 1 ? [] : teamOf(game).slice(0, 3).map(h => ({ id: h.id, lv: clamp(h.lv, o.lv - 3, o.lv + 2), pw: 1.12 })), co = new Set(doi.map(q => q.id)), dem = [0, 0], L = [], kho = rand(1, 1.08); for (const [, t] of ng) dem[t]++; const cho = NGUOI * 2 - ng.length;   // mỗi trận phe địch mạnh yếu khác nhau một chút
  const A = [...doi, ...nguon(cho - doi.length, o.lv, o.cls, seed, 1100, 900, ng.length > 1).filter(q => !co.has(q.id))], n = [0, 0]; for (const q of A) { const t = n[D.team] + dem[D.team] < NGUOI ? D.team : 1 - D.team; L.push([q.id, q.lv - o.lv, Math.round((t === D.team ? q.pw : q.pw * kho) * 100), t, n[t] % VAI.length]); n[t]++; } return L;
}
function themQuan(game, D, L) { const lv = game.state.ol.lv; for (const [id, dl, pw, team, vai] of L) { const q = nameOf(id), h = NHA[team]; D.T.them({ id, n: q.n, cls: q.cls, lv: clamp(lv + dl, 10, 100), pw: pw / 100 }, team, SID, h[0] + rand(-90, 90), h[1] + rand(-90, 90), { role: VAI[vai] }); } }
// trận chỉ có người thật: ít người thì cứ điểm mỏng hơn và bắn nhẹ hơn cho vừa sức
function itNguoi(D, ng) { const n = Math.max(...[0, 1].map(t => ng.filter(z => z[1] === t).length)), k = clamp(0.3 + 0.07 * n, 0.37, 1); D.phao = clamp(0.4 + 0.06 * n, 0.46, 1); for (const c of D.cu) c.maxHp = c.hp = Math.round(c.maxHp * k); }
KIEU.son = {
  ten: 'Công Sơn · Thủ Sơn', lv: SON_LV, sids: [SID], loi: d => d.kb ? ' (chia đều hai phe)' : d.doi ? ' (ở phe đối địch)' : ' (cùng phe)', gui: D => ({ tm: D.team, nh: D.nhanh ? 1 : 0, doi: D.doi ? 1 : 0, ps: D.phien || 0 }), choMoi: (game, from, d) => globalThis.__olPhienHop('son', from, d), tuNhan: (game, from, d) => globalThis.__olPhienHop('son', from, d),
  mo(game, d) { const o = game.state.ol, A = actState(o); A.son = A.son || 0; const tinh = A.son < DAILY.son; for (const n of TAI) art(n); if (tinh) A.son++; const t = d.tm ? 1 : 0; const D = moi(o, d.doi ? 1 - t : t, !!d.nh, tinh); D.phien = d.ps || 0; return D; },
  lap(game, D, ds) { let ng = D.phien || !coBot() ? globalThis.__olChiaPhe(ds) : ds.map((id, i) => [id, D.doi && i % 2 ? 1 - D.team : D.team]); if (ng[0][1] !== D.team) ng = ng.map(([i, t]) => [i, 1 - t]); return { ng, l: lapQuan(game, D, ng) }; },
  nhap(game, D, q) { D.team = D.T.me.team; if (!q.l.length) itNguoi(D, q.ng); themQuan(game, D, q.l); SON.vaoTran(game, D); },
  chup: D => ({ kd: D.kd, cu: D.cu.map(c => c.dead ? -1 : Math.round(c.hp / c.maxHp * 1e4) / 1e4) }),
  nhanChup(game, D, q) { if (Array.isArray(q.kd)) D.kd = [0, 1].map(i => Math.max(0, q.kd[i] | 0)); if (Array.isArray(q.cu)) D.cu.forEach((c, i) => { const v = +q.cu[i]; if (c.dead || !Number.isFinite(v)) return; if (v < 0) { c.hp = 0; noCu(D, c); } else c.hp = Math.max(1, (v - (c.gd || 0)) * c.maxHp); }); },
  nhan(game, D, q, g) { if (q[0] === 'cu') { const c = D.cu[q[1]]; if (c && laChu(D)) c.mat(+q[2] || 0); } else if (q[0] === 'qn') { if (QN.some(z => z[0] === q[2])) dung(game, D, q[1] ? 1 : 0, q[2], String(q[3] || g.n).slice(0, 24), 1); } else if (q[0] === 'boss') baoBoss(D, q[1] ? 1 : 0, String(q[2]).slice(0, 24), String(q[3]).slice(0, 30), q[4], 0); },
  het(game, D, d) { if (!D.ket) SON.end(game, D, (d.w ? 1 : 0) === D.team, true); },
};
const SON = {
  start(game, D) {
    const p = game.player, st = game.state, o = st.ol, S = olStats(st, p); D.ref = Math.max(20, S.atk * (1 + (S.dmg || 0)) * (1 + (S.crit || 0) / 100) * REF); D.cu = CU.map((_, i) => new Cu(D, i, D.ref)); D.props = [...D.cu, { x: 0, y: 1e6, sortY: 1e6, noDepth: true, draw: g => { for (const q of D.no) noDraw(g, q); for (const q of D.dan) danDraw(g, q); } }];
    const R = luat(game, D), me = { team: D.team, n: o.nm || 'Ngươi', lv: o.lv }, cf = { T0: 13, maxP: 2 }; D.slot = []; p.hp = p.maxHp; p.qi = p.maxQi; this.veNha(game, D); D.T = D.phong ? new TranX(R, me, cf, D) : new Tran(R, me, cf); if (D.phong) return;   // trận chung: chờ bạn vào đủ rồi mới dàn quân (KIEU.son.nhap)
    themQuan(game, D, lapQuan(game, D, [[0, D.team]])); this.vaoTran(game, D);
  },
  veNha(game, D) { const p = game.player, h = NHA[D.team], i = D.ds ? Math.max(0, D.ds.indexOf(D.T && D.T.mine)) : 0; p.x = h[0] + (i ? Math.cos(i * 1.7) * 74 : 0); p.y = h[1] + (i ? Math.sin(i * 1.7) * 44 : 0); p.dir = D.team ? 2 : 6; if (game.scene.snap) game.scene.snap(p); },
  vaoTran(game, D) {
    for (const c of D.cu) if (c.team !== D.team) game.enemies.push(new Muc(c)); moSlot(game, D); this.veNha(game, D); banner(D, D.team ? 'CÔNG SƠN' : 'THỦ SƠN', D.team ? 'San bằng Trấn Sơn Thành, đừng để Phá Sơn Doanh nổ trước' : 'Giữ Trấn Sơn Thành, phá cho được Phá Sơn Doanh', PHE[D.team].col, 4); bus.emit('sfx', 'boss');
  },
  tick(game, D, dt, p) {
    if (choTran(game, D, dt)) return; const chu = laChu(D); if (!chu && (D.guiT = (D.guiT || 0) + dt) > 0.24) { D.guiT = 0; for (const c of D.cu) if (c.gd) { D.T.o.q.push(['cu', c.i, Math.round(c.gd * 1e6) / 1e6]); c.gd = 0; } }
    for (const q of D.no) q.t += dt; D.no = D.no.filter(q => q.t < 1.5); if (D.ket) { D.ket.t -= dt; danTick(D, dt); for (const c of D.cu) c.tick(game, dt); if (D.ket.t <= 0) this.end(game, D, D.ket.win); return; }
    if (D.cd > 0) { const a = Math.ceil(D.cd); D.cd -= dt; if (D.cd <= 0) { banner(D, 'KHAI CHIẾN!', '', '#ffd76a', 1.2); bus.emit('sfx', 'boss'); } else if (Math.ceil(D.cd) !== a && D.cd < 3) bus.emit('sfx', 'ding'); D.T.tick(game, 0); chan(game, D); return; }
    { const v = vangDoi(D, dt); if (v === 1) return huyTran(game, D, 'Phe kia đã rời hết, trận hủy.'); if (v) { D.bo = 1; return this.end(game, D, true); } }
    D.t -= dt * (D.nhanh ? 2 : 1); D.T.tick(game, dt); if ((D.nh = (D.nh || 0) + dt) >= 0.25) { D.nh = 0; for (const c of D.cu) { c.cnt = c.cn0; c.cn0 = 0; } } for (const c of D.cu) c.tick(game, dt); for (const c of D.cu) if (c.chinh && !c.dead) { const k = c.hp / c.maxHp, b = k < 0.25 ? 2 : k < 0.5 ? 1 : 0; if (b > (c.bao || 0)) { c.bao = b; feed(D, `${c.n} ${b > 1 ? 'sắp nổ tung' : 'chỉ còn một nửa máu'}!`, c.ban ? '#ff8a7a' : '#ffd76a'); if (b > 1) banner(D, c.ban ? 'NGUY CẤP!' : 'DỨT ĐIỂM!', c.ban ? `${c.n} sắp nổ, về giữ thành ngay` : `${c.n} sắp nổ, dồn toàn lực`, c.ban ? '#ff8a7a' : '#ffd76a', 2.2); } } danTick(D, dt); slotTick(game, D, dt); marksTick(game, D, dt); chan(game, D);
    // phút thứ 9: địa mạch cạn, mọi cứ điểm tự nứt vỡ dần, bên yếu hơn nổ trước
    if (D.t < TIME - 540) { if (!D.can) { D.can = 1; banner(D, 'ĐỊA MẠCH CẠN KIỆT', 'Mọi cứ điểm tự nứt vỡ dần, dốc toàn lực đi!', '#ff9a6a', 3); bus.emit('sfx', 'thunder'); feed(D, 'Địa mạch cạn kiệt: cứ điểm hai phe tự nứt vỡ dần', '#ffb08a'); } for (const c of D.cu) if (!c.dead) { c.hp -= c.maxHp * 0.0062 * dt * (D.nhanh ? 2 : 1); if (!chu) c.hp = Math.max(1, c.hp); else if (c.hp <= 0) { c.hp = 0; noCu(D, c); if (D.ket) return; } } }
    // máy hai phe thỉnh thoảng cũng dùng quân nhu
    if (chu && D.T.L.length) for (const s of [0, 1]) if ((D.ai[s] -= dt) <= 0) { D.ai[s] = rand(120, 190) * (D.nhanh ? 0.6 : 1); const A = D.T.L.filter(l => l.team === s && !l.st), q = A[Math.floor(Math.random() * A.length)]; dung(game, D, s, Math.random() < 0.4 ? 'kien' : 'no', q ? q.n : PHE[s].n); }
    // hồi máu ở trận truyền tống nhà mình
    const h = NHA[D.team]; if (!p.dead && Math.hypot(p.x - h[0], (p.y - h[1]) * 1.4) < 190) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.14 * dt); p.qi = Math.min(p.maxQi, p.qi + p.maxQi * 0.2 * dt); } const dd = !p.dead && datDich(D.team, p.x); if (dd && !D.dd && !(D.pha > now())) addText(p.x, p.y - 180, 'Đất địch: gây −20%, nhận +20%', '#ff9a7a', 18); D.dd = dd;
    if (p.dead) { if (!D.pd) { D.pd = 5 + Math.min(8, (TIME - D.t) / 75); D.me.d++; D.me.ls = 0; D.kd[1 - D.team]++; const by = p._by; const ai = by && by.l ? by.l.n : by && by.h ? by.h.n : by && by.n ? by.n : 'Quái'; feed(D, `${ai} hạ ngươi`, '#ff9a8a'); if (D.T.X) D.T.baoGuc(by && by.l, ai); } D.pd -= dt; if (D.pd <= 0) { D.pd = 0; raise(game, 1); p.x = h[0]; p.y = h[1]; if (game.scene.snap) game.scene.snap(p); } }
    if (D.t <= 0 && (chu || D.t < -4)) { const A = [0, 1].map(s => D.cu.filter(c => c.team === s).reduce((a, c) => a + (c.dead ? 0 : c.hp / c.maxHp) * (c.chinh ? 10 : 1), 0)); const w = A[0] >= A[1] ? 0 : 1; if (chu && D.T.X) baoHet(D, { w }); this.end(game, D, w === D.team, true); }
  },
  dead(game, D, e, src) { if (e.l && D.T) D.T.nga(e, src); },
  end(game, D, win, het) {
    if (D.done) return; const o = game.state.ol, q = so(o, 'son'), me = D.me; if (win) { q.w++; o.ach.son = (o.ach.son || 0) + 1; diemCong(D, 10); } else q.l++; q.k += me.k; const k = (win ? 1 : 0.45) * (1 + Math.min(0.6, me.pt * 0.006)), L = [[`+${me.pt} chiến công${win ? ' (gồm 10 điểm phe thắng)' : ''}`, DIEM.son.col]]; { const v = globalThis.__olPhienThuong(D); if (v) { cong(o, 'son', v, true); L.push([`+${v} chiến công thưởng phiên chung`, '#ffe28a']); } }
    if (D.tinh) L.push(...reward(game, { exp: 0.06 * k, gold: (1500 + olMobGold(o.lv) * 45) * k, stone: 10 * k, cong: Math.round(50 * k), gems: win ? 1 : 0, gemL: o.lv >= 60 ? 3 : 2, gear: win ? [Math.random() < 0.25 ? 4 : 3] : [], items: { thienhoa: win ? 6 : 2, ...(win ? { phuongvu: 1, vbr: 1 } : {}) } })); else L.push(['Đã nhận đủ phần thưởng 3 trận hôm nay, chiến công vẫn tính', DIM]);
    if (globalThis.__olKhiThuong && D.tinh) L.push(...globalThis.__olKhiThuong(game, 'son', win ? 1 : 0)); bus.emit('ol_son', win); { const t = win ? D.team : 1 - D.team; serverNews(`【Toàn server】 Phe ${PHE[t].n} đại thắng ở Song Sơn Chiến Địa, ${CU[(1 - t) * 3][4]} thất thủ!`, { col: PHE[t].col }); } const A = [...D.T.L, ...(D.T.NG || []), { me: 1, n: o.nm || 'Ngươi', team: D.team, k: me.k, d: me.d, bs: me.b }].sort((a, b) => b.k - a.k || a.d - b.d), i = A.findIndex(l => l.me), S = A.slice(0, 11).map((l, j) => [l, j]); if (i > 10) S[10] = [A[i], i];
    xongTran(game, { win, bg: 'olu_sonbg', title: win ? 'ĐẠI THẮNG' : 'BẠI TRẬN', sub: `${D.bo ? 'Phe kia đã bỏ trận' : het ? 'Hết giờ, xét theo máu cứ điểm' : win ? `${CU[(1 - D.team) * 3][4]} đã nổ tung` : `${CU[D.team * 3][4]} đã nổ tung`} · hạ ${me.k} người · ${me.b} boss · ${me.q} quái · ngã ${me.d} lần`, lines: L, bang: { title: `Công thần · ${PHE[0].n} ${D.kd[0]} : ${D.kd[1]} ${PHE[1].n}`, head: ['Tên', 'Phe', 'Hạ', 'Ngã'], w: [0, 330, 430, 510], rows: S.map(([l, j]) => ({ i: j + 1, me: l.me || l.ng, col: PHE[l.team].col, c: [l.n, PHE[l.team].n.split(' ')[0], l.k, l.d] })) }, again: ['Vào trận nữa', () => { const g = G(), T = D.team; instLeave(g); setTimeout(() => sonStart(G(), T, D.nhanh, D.doi), 80); }] });
  },
  ground(g, game, D) {
    if (!D.cu) return; const t = now() / 1000, p = game.player; for (const [x, s] of [[B0, 0], [B1, 1]]) { g.save(); g.strokeStyle = `rgba(${PHE[s].rgb},${0.5 + 0.12 * Math.sin(t * 2)})`; g.lineWidth = 5; g.setLineDash([46, 26]); g.lineDashOffset = -t * 30 * (s ? -1 : 1); g.beginPath(); g.moveTo(x, 190); g.lineTo(x, 2110); g.stroke(); g.restore(); }
    for (const s of [0, 1]) { const [x, y] = NHA[s]; g.save(); g.translate(x, y); g.scale(1, 0.62); g.strokeStyle = `rgba(${PHE[s].rgb},0.85)`; g.lineWidth = 4; g.rotate(t * 0.4 * (s ? -1 : 1)); g.setLineDash([34, 18]); g.beginPath(); g.arc(0, 0, 150, 0, 7); g.stroke(); g.restore(); }
    for (const c of D.cu) if (!c.dead && c.team !== D.team && p && dist(c, p) < c.tam + 320) { g.save(); g.translate(c.x, c.y); g.scale(1, 1 / 1.2); g.strokeStyle = 'rgba(255,90,70,0.5)'; g.lineWidth = 3; g.setLineDash([22, 16]); g.lineDashOffset = t * 26; g.beginPath(); g.arc(0, 0, c.tam, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,60,40,0.045)'; g.fill(); g.restore(); }
    // mũi tên chỉ cứ điểm địch gần nhất còn đứng
    if (p && !p.dead && D.cd <= 0) { let b = null, bd = 1e9; for (const c of D.cu) if (!c.dead && c.team !== D.team) { const d = dist(c, p) * (c.chinh && D.cu.some(q => q.team === c.team && !q.chinh && !q.dead) ? 1.8 : 1); if (d < bd) { bd = d; b = c; } } if (b && dist(b, p) > 520) { const an = Math.atan2(b.y - p.y, b.x - p.x); g.save(); g.translate(p.x + Math.cos(an) * 94, p.y - 6 + Math.sin(an) * 58); g.rotate(Math.atan2(Math.sin(an) * 0.62, Math.cos(an))); g.globalAlpha = 0.6 + 0.25 * Math.sin(t * 4); g.fillStyle = '#ffd76a'; g.strokeStyle = 'rgba(20,8,4,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(17, 0); g.lineTo(-11, -11); g.lineTo(-4, 0); g.lineTo(-11, 11); g.closePath(); g.stroke(); g.fill(); g.restore(); } }
  },
  over(ctx, game, D) { if (D.dd && !(D.pha > now()) && !D.ket) vien(ctx, '255,50,30', 0.2); },
  hud(ctx, game, D, { cx, quit }) {
    if (!D.cu) return; const w = 590, x = cx - w / 2, y = 6, p = game.player, m = D.team, e = 1 - m, t = now(); panel(ctx, x, y, w, 74, { alpha: 0.88 });
    for (const [s, sd] of [[m, 0], [e, 1]]) { const P = PHE[s], al = sd ? 'right' : 'left', X = v => sd ? x + w - v : x + v; txt(ctx, P.n + (sd ? '' : ' · phe ngươi'), X(16), y + 22, 15, P.col, { bold: true, align: al, max: 170 }); txt(ctx, String(D.kd[s]), X(w / 2 - 62), y + 27, 24, P.col, { bold: true, align: 'center', stroke: 4 }); const C = D.cu.filter(c => c.team === s), bar = (c, bx, bw, by, bh) => { gbar(ctx, sd ? x + w - bx - bw : x + bx, by, bw, bh, c.dead ? 0 : c.hp / c.maxHp, c.dead ? '#5a5048' : P.c1, P.c2, c.chinh ? (c.dead ? 'đã nổ' : `Chính ${Math.ceil(c.hp / c.maxHp * 100)}%`) : ''); if (!c.chinh) txt(ctx, c.dead ? '✕' : `${c.k === 'bac' ? 'Bắc' : 'Nam'} ${Math.ceil(c.hp / c.maxHp * 100)}%`, sd ? x + w - bx - bw / 2 : x + bx + bw / 2, by + 9, 11, c.dead ? '#ff9a8a' : '#fff', { align: 'center', bold: true, stroke: 3 }); }; bar(C[0], 16, 212, y + 32, 15); bar(C[1], 16, 102, y + 53, 11); bar(C[2], 126, 102, y + 53, 11); }
    txt(ctx, mmss(D.t), cx, y + 28, 20, D.t < 60 ? '#ff8a7a' : '#ffe9b0', { align: 'center', bold: true, stroke: 4 }); txt(ctx, !D.T || !D.T.X || D.cho ? `${NGUOI} v ${NGUOI}` : D.T.L.length ? `cùng ${D.T.NG.filter(g => !g.roi).length} bạn` : `${1 + D.T.NG.filter(g => !g.roi && g.team === m).length} đấu ${D.T.NG.filter(g => !g.roi && g.team === e).length}`, cx, y + 46, 12, D.phong ? '#9fe68a' : DIM, { align: 'center' }); const y2 = y + 98; txt(ctx, `Chiến công ${D.me.pt} · hạ ${D.me.k} · boss ${D.me.b} · quái ${D.me.q} · ngã ${D.me.d}`, x + 4, y2, 13.5, '#ffe9b0', { bold: true, stroke: 3, max: 330 });
    if (D.dd) txt(ctx, D.pha > t ? `Phá Giới Phù còn ${mmss((D.pha - t) / 1000)}` : 'Đất địch: gây −20%, nhận +20%', x + 4, y2 + 20, 13.5, D.pha > t ? '#c9a8ff' : '#ff9a7a', { bold: true, stroke: 3 }); else if (D.pha > t) txt(ctx, `Phá Giới Phù còn ${mmss((D.pha - t) / 1000)}`, x + 4, y2 + 20, 13, '#c9a8ff', { bold: true, stroke: 3 }); if (D.cy[m] > t) txt(ctx, `Khí thế +10% · ${Math.ceil((D.cy[m] - t) / 1000)}s`, x + 250, y2 + 20, 13, '#9fe68a', { bold: true, stroke: 3 });
    button(ctx, 'Quân nhu', x + w - 196, y + 80, 116, 32, () => { ui.panel = ui.panel === 'olqn' ? null : 'olqn'; }, { size: 14.5, primary: true }); quit(x + w - 70, y + 82);
    D.feed.filter(f => t - f.t < 8000).forEach((f, i) => txt(ctx, f.s, 16, 182 + i * 21, 13.5, f.col, { bold: true, stroke: 3, max: 360 })); if (p.dead) txt(ctx, `Hồi sinh ở căn cứ sau ${Math.ceil(D.pd || 0)}…`, W / 2, H / 2 - 60, 26, '#ffb08a', { align: 'center', bold: true, stroke: 5 }); if (D.cd > 0 && D.cd < 5) txt(ctx, String(Math.ceil(D.cd)), W / 2, H / 2 - 40, 74, '#fff', { align: 'center', bold: true, stroke: 9 });
  },
};
const REF = 2.1;   // sát thương mỗi giây của người chơi ước theo công lực (đo bằng mộc nhân), dùng để định máu cứ điểm và boss
MODE.son = SON;
// chân thành là vật cản: đẩy người ra mép
function chan(game, D) { const day = u => { for (const c of D.cu) { const rx = c.rx + 12, ry = c.ry + 8, dx = (u.x - c.x) / rx, dy = (u.y - c.y) / ry, l = Math.hypot(dx, dy); if (l < 1) { const k = l < 0.02 ? [0, 1] : [dx / l, dy / l]; u.x = c.x + k[0] * rx; u.y = c.y + k[1] * ry; } } }; const p = game.player; if (p && !p.dead) day(p); for (const l of D.T.L) if (l.e && !l.e.dead) day(l.e); }
function noDraw(g, q) { const im = art('olu_no'); if (!im) return; const w = im.width / 4, i = Math.min(14, Math.floor(q.t / 1.5 * 15)); g.save(); g.globalAlpha = q.t > 1.2 ? (1.5 - q.t) / 0.3 : 1; g.imageSmoothingQuality = 'high'; g.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, q.x - q.z / 2, q.y - q.z * 0.62, q.z, q.z); if (i < 7) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; g.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, q.x - q.z / 2, q.y - q.z * 0.62, q.z, q.z); } g.restore(); }
// viền màn hình ám màu (vẽ sẵn một lần)
const VC = {}; export function vien(ctx, rgb, a) { let c = VC[rgb]; if (!c) { c = VC[rgb] = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d'), q = g.createRadialGradient(160, 90, 80, 160, 90, 184); q.addColorStop(0, `rgba(${rgb},0)`); q.addColorStop(1, `rgba(${rgb},1)`); g.fillStyle = q; g.fillRect(0, 0, 320, 180); } ctx.save(); ctx.globalAlpha = a; ctx.drawImage(c, 0, 0, W, H); ctx.restore(); }

// ---------- ảnh hưởng tới người chơi ----------
const Dson = game => { const D = game && game._inst; return D && D.kind === 'son' && !D.done ? D : null; };
HX.deal.push(game => { const D = Dson(game), p = game.player; if (!D) return 1; return (datDich(D.team, p.x) && !(D.pha > now()) ? 0.8 : 1) * (D.cy[D.team] > now() ? 1.1 : 1); });
HX.shield.push((game, p, n) => { const D = Dson(game); return D && datDich(D.team, p.x) && !(D.pha > now()) ? n * 1.2 : n; });
HX.chips.push(() => { const D = Dson(G()), t = now(), L = []; if (D && D.pha > t) L.push(['⛓', '#c9a8ff', Math.ceil((D.pha - t) / 60000) + 'p']); return L; });
HX.mini.push((dot, game, ic) => { const D = game._inst; if (!D || !D.T) return; if (D.kind === 'son') { D.T.cham(dot); for (const c of D.cu) { if (c.ban && !c.dead && now() - c.hT < 1600 && Math.floor(now() / 260) % 2) ic(c.x, c.y, '#ff3020', c.chinh ? 13 : 11);   // cứ điểm phe mình đang bị đánh: nháy đỏ trên bản đồ nhỏ
    ic(c.x, c.y, c.dead ? '#5a5048' : PHE[c.team].col, c.chinh ? 8 : 6); } for (const s of D.slot || []) if (s.k !== 'mob' && s.e && !s.e.dead) dot(s, s.k === 'boss' ? '#ffb020' : '#ffd890', s.k === 'boss' ? 5 : 4); } });

// ---------- BẢNG HOẠT ĐỘNG ----------
TABS.push(['son', 'Công Sơn · Thủ Sơn', 'olu_sonbg']); LEFT.son = (o, A) => o.lv < SON_LV ? `mở ở cấp ${SON_LV}` : `${Math.max(0, DAILY.son - (A.son || 0))} trận có thưởng`;
export function tabCon(ctx, L, cur, set, x, y, w = 118) { L.forEach(([id, nm], i) => button(ctx, nm, x + i * (w + 8), y, w, 34, () => set(id), { size: 14, primary: cur === id })); }
VIEW.son = (ctx, game, o, A, x, y, w, h) => {
  const tab = ui.sonTab || 'tran', q = so(o, 'son'); ctx.save(); ctx.beginPath(); ctx.roundRect(x - 6, y - 4, w + 8, h + 8, 12); ctx.clip(); cover(ctx, 'olu_sonbg', x - 6, y - 4, w + 8, h + 8); const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, `rgba(10,8,16,${tab === 'tran' ? 0.25 : 0.72})`); gr.addColorStop(tab === 'tran' ? 0.5 : 0.2, `rgba(10,8,16,${tab === 'tran' ? 0.55 : 0.82})`); gr.addColorStop(1, 'rgba(10,8,16,0.9)'); ctx.fillStyle = gr; ctx.fillRect(x - 6, y - 4, w + 8, h + 8); ctx.restore();
  txt(ctx, 'Công Sơn · Thủ Sơn', x + 12, y + 32, 26, '#ffe9a0', { bold: true, stroke: 5 }); tabCon(ctx, [['tran', 'Vào trận'], ['doi', 'Đổi quà'], ['bang', 'Xếp hạng']], tab, id => { ui.sonTab = id; }, x + w - 440, y + 8);
  if (tab === 'doi') return drawDoi(ctx, game, 'son', x + 12, y + 66, w - 24); if (tab === 'bang') return drawXH(ctx, game, 'son', x + 12, y + 62, w - 24, h - 70);
  txt(ctx, coBot() ? 'Trận chiến toàn server, hai phe mỗi bên 30 người. Cứ điểm chính của bên nào nổ trước thì bên đó thua.' : 'Hai phe người chơi đánh nhau, cứ điểm chính của bên nào nổ trước thì bên đó thua. Vào cùng tổ đội thì cả nhóm chia đều hai phe.', x + 12, y + 60, 14.5, '#fff3d8', { stroke: 4, max: w - 40 }); const ch = ui.sonPhe ?? 2, ok = o.lv >= SON_LV;
  [0, 1].forEach(s => { const cw = 268, cx = x + 12 + s * (cw + 12), cy = y + 78, on = ch === s, im = art('olu_cu' + s); ctx.fillStyle = on ? `rgba(${PHE[s].rgb},0.24)` : 'rgba(12,9,14,0.55)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, 262, 14); ctx.fill(); ctx.strokeStyle = on ? PHE[s].col : 'rgba(217,181,106,0.35)'; ctx.lineWidth = on ? 3 : 1; ctx.stroke(); if (im) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, 0, 0, im.width / 3, im.height / 2, cx + 32, cy + 4, 204, 204); } txt(ctx, `Phe ${PHE[s].n}`, cx + cw / 2, cy + 222, 20, PHE[s].col, { align: 'center', bold: true, stroke: 4 }); txt(ctx, `giữ ${CU[s * 3][4]}`, cx + cw / 2, cy + 246, 14, INK, { align: 'center', stroke: 3 }); ui.buttons.push({ x: cx, y: cy, w: cw, h: 262, onClick: () => { ui.sonPhe = on ? 2 : s; } }); });
  const rx = x + 582, rw = w - 594; ctx.fillStyle = 'rgba(12,9,14,0.62)'; ctx.beginPath(); ctx.roundRect(rx, y + 78, rw, 262, 14); ctx.fill(); txt(ctx, 'Chiến công', rx + 18, y + 106, 17, GOLD, { bold: true }); [['Hạ một người', 2], ['Hạ một boss', 5], ['Hạ một quái', 1], ['Phe thắng trận', 10]].forEach(([s, n], i) => { txt(ctx, s, rx + 18, y + 136 + i * 28, 15.5, INK); txt(ctx, '+' + n, rx + rw - 22, y + 136 + i * 28, 17, DIEM.son.col, { align: 'right', bold: true }); }); wic(ctx, 4, rx + 14, y + 246, 44); txt(ctx, `Đang có ${fmt(q.n)}`, rx + 64, y + 266, 17, DIEM.son.col, { bold: true, max: rw - 80 }); txt(ctx, `thắng ${q.w} · bại ${q.l} · hạ ${fmt(q.k)} người`, rx + 64, y + 286, 13, DIM, { max: rw - 80 }); txt(ctx, `Thưởng thêm: ${Math.max(0, DAILY.son - (A.son || 0))}/${DAILY.son} trận hôm nay`, rx + 18, y + 322, 14, '#9fe68a', { bold: true, max: rw - 30 });
  const y1 = y + 352; ctx.fillStyle = 'rgba(12,9,14,0.62)'; ctx.beginPath(); ctx.roundRect(x + 12, y1, w - 24, 150, 14); ctx.fill(); ['Cứ điểm tự bắn người phe kia. Hai cứ điểm phụ còn đứng thì cứ điểm chính nhận ít hơn 80% sát thương, nên phá phụ trước.', 'Giữa thung lũng có ba boss và bãi quái, đánh rơi đồ. Hạ boss lớn: cả phe +10% sát thương, phá cứ điểm mạnh gấp đôi trong 90 giây.', 'Sang đất địch gây ra ít hơn 20% và nhận thêm 20% sát thương. Phá Giới Phù trong Quân nhu xóa bất lợi này 5 phút.', 'Quân nhu mua bằng tiên thạch ngay trong trận: che chắn hoặc tăng hỏa lực cho cứ điểm phe mình.', 'Gục ngã thì hồi sinh ở căn cứ. Từ phút thứ 9 mọi cứ điểm tự nứt vỡ dần, bên yếu hơn nổ trước.'].forEach((s, i) => txt(ctx, '• ' + s, x + 28, y1 + 25 + i * 27, 14.5, INK, { max: w - 56 }));
  const co = dongBan(ctx, x + 14, y + h - 84, w - 240); globalThis.__olVePhien(ctx, game, 'son', x + 12, y + h - 66, w - 376); if (co && coBot()) button(ctx, ui.sonDoi ? 'Bạn bè: đối đầu' : 'Bạn bè: cùng phe', x + w - 208, y + h - 102, 196, 30, () => { ui.sonDoi = !ui.sonDoi; }, { size: 14, primary: true });
  const by = y + h - 64; button(ctx, ok ? (ch === 2 ? 'Vào trận · phe ngẫu nhiên' : `Vào trận · phe ${PHE[ch].n}`) : `Cần cấp ${SON_LV}`, x + w - 352, by, 340, 52, () => sonStart(game, ch === 2 ? null : ch, ui.sonNhanh, co && ui.sonDoi), { size: 18, primary: ok });
};
