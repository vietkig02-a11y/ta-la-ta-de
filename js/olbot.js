// ============================================================
// NGƯỜI LUYỆN VÕ DO MÁY ĐIỀU KHIỂN (bản Online)
//  · Danh sách đạo hữu sinh theo hạt giống: tên, hệ, chính / ma đạo, trang bị, danh hiệu, bang hội — xem thông tin được như người chơi
//  · Đi lại trong các thành; bấm vào để xem thông tin, thách đấu, mời tổ đội, mời vào bang
//  · Hero: thực thể biết đánh (đủ 8 chiêu của hệ), dùng cho thách đấu, phó bản tổ đội, bang chiến, Đăng Tiên Lộ
//  Luôn ghi rõ là "máy": đây không phải người chơi thật. Bật tắt ở olcfg.js (OL_BOT, coBot); lúc tắt thì phần Hero ở đây vẫn dùng cho người gác ải, tâm ma, kẻ bị truy nã…
// ============================================================
import { gioSv } from './olgio.js?v=742025';
import { KIN } from './hk.js?v=742025';
import { mucAura, mucKieu, mucSau } from './olmuc.js?v=742025';
import { phuCalc } from './olphu.js?v=742025';
import { ccOf, ccSet, fleeDir } from './olcc.js?v=742025';
import { OPET } from './olpetd.js?v=742025';
import { gfx, dir8, W, H, bus } from './core.js?v=742025';
import { Actor, atlases } from './entities.js?v=742025';
import { idlePose } from './sprites.js?v=742025';
import { addText, addFx, PFX, tickStatus, isStunned, MAU_ST } from './combat.js?v=742025';
import { skBuff, skShot, skDon, skPreload2 } from './olskfx.js?v=742025';
import { BK0, BKN, olBiKy, moiChieu, skLvI, oDoi } from './olsk2.js?v=742025';
import { shot, bite } from './olfx.js?v=742025';
import { ui, button, toast, FONT } from './ui.js?v=742025';
import { o6, mayAo, VK, AO, vaiCua } from './olnghe.js?v=742025';
import { OL_CLASSES, OL_CLASS_IDS, olSkills, OL_RANGE, OL_SAFE, OL_BUFF_CAST, OL_BRLV, OL_SKSET, OL_CAP1, OL_CAP2, skCdK } from './oldata.js?v=742025';
import { ogState, ogMake, ogRecalc, ogTierOfLv, OG_SLOTS } from './olgear.js?v=742025';
import { powerOf } from './olluat.js?v=742025';
import { dtHeal } from './oldt.js?v=742025';
import { olStats, castHit, buffVals, nhanTuDoi, dongDoi, PT_R } from './online.js?v=742025';
import { drawVk, dressOf, vkInfo, outfitCode, wlOf, vkHeld, inHand, setAura, laCos } from './olvk.js?v=742025';
import { drawMounted, thuOf, thuReady, UP } from './olthu.js?v=742025';
import { TITLES, drawPlaque } from './oldanh.js?v=742025';
import { addSpots } from './olnav.js?v=742025';
import { label } from './nhe.js?v=742025';
import { ofSetInfo } from './olforge.js?v=742025';
import { OL_ITEMS } from './oldata.js?v=742025';
import { extCast } from './olng.js?v=742025';
import { pillOf } from './olvital.js?v=742025';
import { healK } from './olpvp.js?v=742025';
import { goiPT, vePT, ptMa, ptTen, ptTranh } from './olphap.js?v=742025';
import { coBot, coBot6 } from './olcfg.js?v=742025';
import { sockets, gk } from './olextra.js?v=742025';

const WALK = { tadiem: 'tadiem', duchongnhan: 'duchongnhan', tantamtu: 'tantamtu', tadaouan: 'nv_tadaouan', nguykhisuong: 'nv_nguykhisuong', covandao: 'covandao' };
const FIGHT = { tadiem: 'hf_tadiem', duchongnhan: 'm_dhn1', tantamtu: 'tantamtu2', tadaouan: 'cb_tadaouan', nguykhisuong: 'cb_nguykhisuong', covandao: 'm_cvd' };
// tờ hình để vẽ người khác: điện thoại hoặc khi đông người dùng tờ cỡ nửa (nhẹ hơn 4–5 lần); tờ cần dùng chưa tải xong thì vẽ tạm bằng tờ đã có
export function heroArt(cls, fight) {
  const s = atlases[(fight ? 'ha_' : 'hs_') + cls], f = atlases[(fight ? FIGHT : WALK)[cls]]; if (!s) return f; const w = gfx.low || gfx.touch || gfx.many ? s : f, o = w === s ? f : s;
  if (!w.lazyName) return w; w.need(); return o && !o.lazyName ? o : w;
}
const HO = ['Lâm', 'Diệp', 'Tiêu', 'Sở', 'Mộ Dung', 'Cố', 'Thẩm', 'Lục', 'Bạch', 'Hàn', 'Ôn', 'Giang', 'Tô', 'Liễu', 'Nam Cung', 'Vân', 'Phó', 'Kỷ', 'Ninh', 'Dung', 'Thượng Quan', 'Mạc'];
const TM = ['Trường Phong', 'Tử Hàn', 'Vô Trần', 'Cảnh Hành', 'Dật Chi', 'Thiên Hữu', 'Minh Triệt', 'Quân Dao', 'Hạo Nhiên', 'Thanh Tùng', 'Kinh Vũ', 'Thừa Ảnh', 'Vấn Thiên', 'Mặc Thần', 'Hoài Cẩn', 'Tinh Trầm', 'Nhất Phàm', 'Bất Hối'];
const TF = ['Nhược Tuyết', 'Thanh Loan', 'Nguyệt Dao', 'Tử Yên', 'Lạc Nhan', 'Vãn Tình', 'Sơ Hạ', 'Uyển Ca', 'Thiên Tầm', 'Ngưng Sương', 'Hồng Đậu', 'Tố Tâm', 'Yên Nhiên', 'Mộng Dao', 'Linh Lung', 'Khinh Vân', 'Bích Lạc', 'Như Sơ'];
const MALE = { tadiem: 1, covandao: 1 };
export const laNam = cls => !!MALE[cls];
export const BANGS = [['Thanh Vân Minh', 11], ['Huyết Sát Đường', 12], ['Tinh Hà Các', 6], ['Bạch Hổ Môn', 2], ['Phượng Vũ Lâu', 1], ['Long Đằng Hội', 0], ['Huyền Quy Cung', 3], ['Vạn Kiếm Minh', 4]].map(([n, e], i) => ({ id: i, n, e }));   // e: ô huy hiệu trong ol_hieu
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const G = () => KIN.__tldGame, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export { powerOf };

// ---------- hồ sơ ----------
// ĐẠO HỮU LỚN MẠNH THEO NGƯỜI CHƠI: đồ của họ xấp xỉ bộ người chơi đang mặc (phẩm, cường hóa, ngọc), phần lực chiến còn thiếu bù bằng o.bk (nhân công, thủ, máu; olStats đọc)
let MY = { t: -1e9 };
function mine() {
  const g = G(), st = g && g.state; if (!st || !st.online || !st.ol) return null; const n = performance.now(); if (MY.o === st.ol && n - MY.t < 3000 && n >= MY.t) return MY.v;
  const gs = ogState(st), W = OG_SLOTS.map(([sl]) => gs.bag.find(x => x.uid === gs.on[sl])).filter(Boolean); let v = null;
  if (W.length >= 6) { const av = f => W.reduce((s, it) => s + f(it), 0) / W.length, GL = W.flatMap(it => (it.gems || []).filter(Boolean).map(k => +k.slice(-1))), pw = powerOf(olStats(st, null)); v = { q: av(it => it.q), e: av(it => it.lv || 0), g: GL.length ? GL.reduce((a, b) => a + b, 0) / GL.length : 0, gf: GL.length / Math.max(1, W.reduce((s, it) => s + sockets(it), 0)), pw: Math.pow(1.05, Math.round(Math.log(Math.max(1, pw)) / Math.log(1.05))) }; }
  MY = { t: n, o: st.ol, v }; return v;
}
// mức so với người chơi của từng đạo hữu (cố định theo người): kẻ kém hơn chút, kẻ ngang sức, kẻ trội hơn hẳn
const fitK = id => 0.96 + 0.42 * rng(id * 53 + 19)();
export const botFit = (id, lv, k = 1) => { const M = mine(); return heroOf(id, lv, M ? { ...M, want: M.pw * fitK(id) * k } : null); };
// đối thủ có sức đúng bằng k lần người chơi (thí luyện nhập thế lực)
export const botNear = (id, lv, k) => { const M = mine(); return heroOf(id, lv, M ? { ...M, want: M.pw * k } : null); };
const GEMK = ['ruby', 'emerald', 'topaz', 'amethyst', 'diamond', 'sapphire'];
// bí kỹ của đạo hữu máy: từ cấp 30 mỗi cấp chừng một điểm, dồn vào vài chiêu đã mở (cố định theo người)
const biKyMay = (o, lv) => { const a = Array(BKN).fill(0), r = rng(lv * 131 + (o.kills || 0) * 7 + 5), L = olBiKy(o).map((s, i) => [i, s.lv]).filter(q => lv >= q[1]); let p = Math.max(0, Math.round((lv - 29) * 1.05)); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } for (const [i, l] of L) { const n = Math.min(10, p, lv - l + 1); if (n <= 0) break; a[i] = n; p -= n; } return a; };
function sheet(cls, br, lv, r, M) {   // trạng thái giống hệt nhân vật người chơi, đủ cho bảng Xem thông tin
  const C = OL_CLASSES[cls], dp = lv > OL_CAP2 ? 2 : lv > OL_CAP1 ? 1 : 0, pts = 5 * (lv - 1) + (dp ? 30 : 0) + (dp > 1 ? 50 : 0), a = { str: 0, agi: 0, vit: 0, int: 0 }; a[C.main] += Math.round(pts * 0.58); a.vit += Math.round(pts * 0.32); a[C.main === 'agi' ? 'str' : 'agi'] += Math.round(pts * 0.1);
  const st = { online: true, hero: cls, flags: {}, ol: { ver: 2, cls, br, brV: 2, lv, exp: 0, dp, dpPts: dp, pts: 0, skPts: 0, skset: OL_SKSET, skv: 2, gold: 0, attr: a, items: {}, qitems: {}, auto: {}, kills: Math.floor(lv * lv * (2 + r() * 3)), sk: null, pas: [0, 0, 0, 1], ach: { boss: Math.floor(lv / 3 * r()), pk: Math.floor(r() * 14), dg: Math.floor(r() * lv / 4) }, titlesU: {}, pets: { list: [], active: null, eggs: [0, 0, 0, 0], seq: 1 }, mounts: {} } };
  st.ol.sk = olSkills(st.ol).map(s => lv >= s.lv ? Math.min(10, 1 + Math.floor((lv - s.lv) / 3)) : 0); st.ol.sk2 = biKyMay(st.ol, lv); st.ol.pas = [...[3, 12, 22].map(l => lv >= l ? Math.min(10, 1 + Math.floor((lv - l) / 3)) : 0), Math.min(10, 1 + Math.floor(lv / 6))];
  const g = ogState(st); for (const [sl] of OG_SLOTS) { if (lv < 8 && r() < 0.5) continue; const u = clamp((lv - 12) / 28, 0, 1), t = Math.max(1, ogTierOfLv(lv) - (r() < 0.3 - 0.15 * u ? 1 : 0)), q0 = Math.min(5, 1 + Math.floor(Math.pow(r(), 1.45 - 0.25 * u) * 5)), e0 = Math.min(15, Math.floor((0.3 + 0.1 * u + (0.7 - 0.1 * u) * r()) * (4 + 0.5 * u + lv / 8))), it = ogMake(st, sl, t, M ? clamp(Math.round(M.q + (r() - 0.6) * 2), 1, 5) : q0, { cls, v: '' });
    it.lv = M ? clamp(Math.round(M.e + (r() - 0.6) * 5), 0, 15) : e0; { const n = sockets(it), gl = M ? M.g : clamp(lv / 28, 0, 4), gf = M ? M.gf : 0.4 * u; if (n && gl >= 0.5) { it.gems = []; for (let i = 0; i < n; i++) it.gems.push(r() < gf ? gk(GEMK[(i + Math.floor(r() * 3)) % 6], clamp(Math.round(gl + (r() - 0.5)), 1, 5)) : null); for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) if (it.gems[i] && it.gems[j] && it.gems[i].slice(0, -1) === it.gems[j].slice(0, -1)) it.gems[i] = null; } } g.bag.push(it); g.on[sl] = it.uid; }
  if (lv >= 40 && r() < 0.24) { const k = ['tienyi', 'thuymac', 'huyetmac', MALE[cls] ? 'matuong' : 'kybao', 'kiemtien', 'hocduong', MALE[cls] ? 'longthan' : 'bichdao', MALE[cls] ? 'langkhach' : 'ngocmai'].concat({ tadaouan: ['tuyetho', 'bichhai'], nguykhisuong: ['dayen'], tantamtu: ['linhho'], duchongnhan: ['truckim'] }[cls] || []), i = k[Math.floor(r() * k.length)]; st.ol.cos = { own: { [i]: 1 }, on: i }; }   // có người khoác trang phục
  // yếm phù của đạo hữu máy: chỉ các loại cộng thẳng sát thương chí mạng, xuyên giáp, phản đòn, cấp thấp
  if (lv >= 55) { const top = lv >= 92 ? 3 : lv >= 76 ? 4 : 5, U = C.main === 'vit' ? 'nl' : 'st'; for (const it of g.bag) { const tr = ['nhan', 'daychuyen', 'ngocboi'].includes(it.slot), ch = ['giay', 'dai', 'hoyen'].includes(it.slot); if (!tr && !ch) continue; const n = r() < 0.5 ? 1 : r() < 0.45 ? 2 : 0; for (let i = 0; i < n; i++) (it.ph = it.ph || []).push((ch ? it.slot === 'dai' && r() < 0.4 ? 'hx' : 'nl' : r() < 0.55 ? U === 'nl' ? 'xg' : 'st' : 'xg') + Math.min(5, top + Math.floor(r() * 2.2))); } }
  ogRecalc(st); return st;
}
// tên và hệ của đạo hữu số id (nhẹ, không dựng cả hồ sơ)
export function nameOf(id) { const r = rng(id * 7919 + 13), cls = OL_CLASS_IDS[Math.floor(r() * 6)]; return { n: HO[Math.floor(r() * HO.length)] + ' ' + (MALE[cls] ? TM : TF)[Math.floor(r() * 18)], cls }; }
// đạo của đạo hữu số id (từ cấp 10 trở lên)
export const brOf = id => { const r = rng(id * 7919 + 13); r(); r(); r(); return r() < 0.5 ? 'm' : 'p'; };
const RC = new Map();
// M (tùy chọn): { q, e, g, gf, want } — mức đồ và lực chiến cần đạt để ngang tầm người chơi (botFit)
export function heroOf(id, lv, M) {
  lv = clamp(Math.round(lv), 1, 100); const key = id * 1000 + lv + (M ? ':' + Math.round(M.want) : ''); let h = RC.get(key); if (h) return h;
  const r = rng(id * 7919 + 13), cls = OL_CLASS_IDS[Math.floor(r() * 6)], n = HO[Math.floor(r() * HO.length)] + ' ' + (MALE[cls] ? TM : TF)[Math.floor(r() * 18)], br0 = r(), bg = r() < 0.8 ? BANGS[Math.floor(r() * BANGS.length)] : null, br = lv >= OL_BRLV && br0 < 0.5 ? 'm' : 'p';
  const R0 = Math.random; Math.random = rng(id * 104729 + lv * 31); let st; try { st = sheet(cls, br, lv, Math.random, M); } finally { Math.random = R0; }
  let S = olStats(st, null); if (M) for (let i = 0; i < 3; i++) { const k = M.want / Math.max(1, powerOf(S)); if (Math.abs(k - 1) < 0.01) break; st.ol.bk = clamp((st.ol.bk || 1) * k, 0.55, 4); S = olStats(st, null); }
  const T = TITLES.filter(t => t.bot && t.bot(st.ol)), dn = lv >= OL_BRLV && KIN.__olDeNhat ? KIN.__olDeNhat(id, br) : null, ti = dn ? TITLES.find(t => t.id === dn) : st.ol.cos && r() < 0.6 ? TITLES.find(t => t.cos === st.ol.cos.on) : T.length && r() < 0.85 ? T[Math.floor(r() * T.length)] : null; if (ti) { st.ol.title = ti.id; st.ol.titlesU[ti.id] = 1; }
  h = { id, n, cls, br, lv, st, S, ph: phuCalc(st), bang: bg, ti, pw: powerOf(S), of: outfitCode(st), vt: vkInfo(st).tier, sa: (ofSetInfo(st) || { q: -1 }).q + 1, bot: true }; RC.set(key, h); if (RC.size > 420) RC.delete(RC.keys().next().value); return h;
}
// đạo hữu quanh cấp người chơi: lệch cấp cố định theo người
export const botLv = (id, me) => clamp(me + Math.floor((rng(id * 31 + 5)() - 0.42) * 14), 1, me <= OL_CAP1 ? OL_CAP1 : me <= OL_CAP2 ? OL_CAP2 : 100);
export const botAt = (id, me) => botFit(id, botLv(id, me));
export const inspectBot = (h, live) => { if (live && KIN.__olKhu6N && G() && KIN.__olKhu6N(G())) return; ui.olInsp = { back: ui.panel && ui.panel !== 'olinsp' ? ui.panel : null, name: h.n, online: true, bot: h, live, clan: h.bang ? h.bang.n : '', ti: h.ti ? h.ti.name : '', d: { ...h.st.ol, gear: ogState(h.st) } }; ui.panel = 'olinsp'; };

// ---------- THỰC THỂ BIẾT ĐÁNH ----------
// số hiệu ứng chiêu của người khác được diễn cùng lúc: theo máy và theo tốc độ khung hình đang có
const FAR = () => { const L = KIN.__olSk ? KIN.__olSk.list() : []; let n = 0; for (const e of L) if (e.far && !e.buff) n++; return n; };
const roomFor = () => { const k = gfx.ft > 40 ? 0.4 : gfx.ft > 28 ? 0.65 : 1; return Math.round((gfx.touch || gfx.low ? 10 : 26) * k) - FAR(); };
const seen = (x, y, m = 160) => { const V = gfx.view0; return !V || (x > V[0] - m && x < V[2] + m && y > V[1] - m && y < V[3] + m + 120); };
// số Huyết Đan mỗi đạo hữu máy mang theo: luận võ · phó bản tổ đội · bang chiến · Đăng Tiên Lộ · còn lại (trợ chiến Yêu Đế)
const PILLS = { duel: 30, vodai: 30, team: 10, war: 5, tienlo: 5, tamma: 30, thi: 12 }, fmtN = n => Math.round(n).toLocaleString('vi-VN');
export class Hero extends Actor {
  constructor(h, x, y, side) {
    super(h.cls, x, y); this.h = h; this.cls = h.cls; this.side = side; this.isHero = true; this.group = 'hero'; this.type = 'hero'; this.C = OL_CLASSES[h.cls];
    this.atlas = heroArt(h.cls, 0) || this.atlas; heroArt(h.cls, 1);
    this.S = h.S; this.hp = this.maxHp = h.S.hp; this.olLv = h.lv; this.olAtk = h.S.atk; this.olDef = h.S.def; this.olName = `${h.n} · Cấp ${h.lv}`; this.olExp = 0; this.realmL = null; this.dmgK = 1;
    this.speed = 235; this.skills = []; this.st = 'chase'; this.d = { boss: false, still: false, hp: 100, dmg: 14, sight: 1e4, reach: 0, windup: 0.4, scale: 0.85, name: h.n, char: h.cls }; this.scale = 0.85;
    this.sk = moiChieu(h.st.ol).map(([i, s]) => ({ s, i, lv: skLvI(h.st.ol, i) })).filter(q => q.lv); { const d1 = duel1(); let n = 0; if (!d1) this.sk = this.sk.filter(q => q.i < BK0 || n++ < 2); else { skPreload2(this.sk.filter(q => q.i >= BK0 && !q.s.pt).map(q => q.s)); if (this.sk.some(q => q.s.pt)) ptTranh(ptMa(h.of, h.cls, h.br)); } }   // đấu 1 chọi 1 thì dùng đủ bí kỹ, nơi đông mỗi người chỉ hai chiêu cho nhẹ máy
    this.cds = {}; for (const q of this.sk) this.cds[q.i] = Math.random() * 1.2; this.atkCd = 0.4; this.gcd = 0.8; this.think = 0; this.strafe = Math.random() < 0.5 ? 1 : -1; this.dashCd = 3; this.pose = null; this.moving = false; this.fr = Math.random() * 8;
  }
  dmgMul() { return 1; }
  hurt(n, src, o = {}) {   // tự lo chuyện gục ngã: không rơi đồ, không tính quái
    n = Math.max(1, Math.round(n)); this.hp -= n; this.flash = 0.12; if (o.stagger) this.stagger = Math.max(this.stagger, Math.min(0.12, o.stagger));
    const me = src && src.isPlayer; if (me || (Math.random() < (gfx.many ? 0.15 : 0.4) && seen(this.x, this.y, 0))) addText(this.x + rand(-12, 12), this.y - 125 * this.scale, String(n), me ? MAU_ST.minh : this.side === 'ally' ? MAU_ST.dich : MAU_ST.khac, me ? (o.km ? (o.km === 'b' ? 36 : 32) : 21) : 16, me && o.km ? o.km : '', me && o.km ? o.kn : 0);
    if (this.hp <= 0 && !this.dead) { this.hp = 0; this.dead = true; this.deadT = 0; this.pose = null; bus.emit('sfx', { n: 'death', by: this }); this.by = src; const I = G() && G()._inst; if (me && !this.qn && !(I && (I.kind === 'tamma' || I.kind === 'thi'))) bus.emit('ol_ha', this); if (this.T && this.T.tuDo) this.T.nga(this, src); else if (I && I.onHeroDead) I.onHeroDead(this, src); }
  }
  // khí huyết xuống thấp thì uống Huyết Đan hợp cấp: hồi dần 3 giây, giãn cách như người chơi, số viên mang theo có hạn
  drink(dt, game) {
    const P = this.pill || (this.pill = { n: PILLS[(game._inst && game._inst.kind) || ''] ?? 8, at: rand(0.42, 0.58), cd: rand(0.2, 1), k: 0, t: 0, per: 0 }); P.cd -= dt;
    if ((this.rgT = (this.rgT || 0) + dt) >= 0.5) { const k = this.rgT / 5; this.rgT = 0; if (this.hp < this.maxHp) this.hp = Math.min(this.maxHp, this.hp + ((this.S.hpReg || 0) + (this.maxHp - this.hp) * (this.S.lost || 0)) * k * dtHeal(this) * healK() * (1 + (q => q ? q.k * Math.min(0.9, q.ch * 1.2) : 0)(((this.h && this.h.ph) || {}).hx))); }   // tự hồi máu theo trang bị, đúng như người chơi
    if (P.k > 0) { if ((P.t -= dt) > 0) return; P.t += 0.5; P.k--; const v = Math.min(this.maxHp - this.hp, P.per * dtHeal(this)); if (v < 1) return; this.hp += v; if (this.lite !== true && seen(this.x, this.y, 0)) addText(this.x - 14, this.y - 138, '+' + fmtN(v), '#7dff9a', 14); return; }
    if (P.n > 0 && P.cd <= 0 && this.hp < this.maxHp * P.at) { P.n--; P.cd = 3; P.k = 6; P.t = 0.15; P.per = OL_ITEMS[pillOf(this.olLv)].hp / 6 * healK(); P.at = rand(0.42, 0.58); if (seen(this.x, this.y, 0)) addFx('heal', this.x, this.y, {}); }
  }
  foes(game) { return (this.side === 'foe' ? [game.player, ...game.allies] : game.enemies).filter(e => e && !e.dead && !e.friendly && !e.yielded && !e.hidden); }
  pick(game) { let b = null, bd = this.sight || 1e9; for (const e of this.foes(game)) { const d = Math.hypot(e.x - this.x, (e.y - this.y) * 1.2) * (e === this.by0 ? 0.6 : 1) * (e.isPlayer && this.hate ? this.hate : 1); if (d < bd) { bd = d; b = e; } } return b; }
  // gộp hộ thể đang có: mỗi dòng lấy mức cao nhất · khí huyết tối đa tăng thì máu đang có tăng theo
  gopBuf(B) { const b = this.buf, q = this.buf = { t: Math.max(b ? b.t : 0, B.t || 10) }; for (const k of ['crit', 'pen', 'dodge', 'counter', 'def', 'atk', 'hpP']) q[k] = Math.max((b && b[k]) || 0, B[k] || 0); const e = Math.round(this.S.hp * q.hpP) - (this._hpX || 0); if (e > 0) { this._hpX = (this._hpX || 0) + e; this.maxHp += e; this.hp += e; } }
  nhanBuff(nm, B, anim) { if (this.dead) return; this.gopBuf(B); if (anim && !this.lite && !gfx.many && seen(this.x, this.y, 0)) skBuff(anim, this, Math.min(B.t || 5, 5), 110); }
  hetBuf() { this.buf = null; if (this._hpX) { this.maxHp -= this._hpX; this.hp = Math.min(this.hp, this.maxHp); this._hpX = 0; } }
  hitOne(e, k, s, roll) { if (!e || e.dead) return false; const ok = KIN.__olDmg(e, 0, this, { olK: k, stagger: 0.15, olExec: s && s.exec, projectile: true, ...(roll ? { roll } : {}) }); const E = ok && this.pt && OPET[this.pt]; if (E && E.cc && !(roll && roll._pt) && Math.random() < 0.05) ccSet(e, E.cc, E.t, this); if (roll) roll._pt = 1; return ok; }
  cast(q, t, game) {
    const s = q.s, C = this.C, a = Math.atan2(t.y - this.y, t.x - this.x), buff = s.t === 'buff' || s.t === 'pbuff' || s.t === 'heal'; this.dir = dir8(Math.cos(a), Math.sin(a)); const self = !this.lite; this.cds[q.i] = s.cd * skCdK(q.lv) * (1 - (this.S.cdr || 0)) * (self ? 1 : rand(1, 1.2)); { const d = oDoi(q.i); if (d in this.cds) this.cds[d] = Math.max(this.cds[d], this.cds[q.i]); } this.gcd = (buff ? 0.9 : self ? 0.6 : 0.9) * (this.cham || 1);   // ra tay nhanh bằng người chơi; trận đông người thì chậm lại cho nhẹ máy
    this.pose = { anim: 'cast', t: 0, dur: buff ? OL_BUFF_CAST : 0.45 };
    if (this.lite !== true && !gfx.many) addText(this.x, this.y - 150, s.pt ? ptTen(ptMa(this.h.of, this.cls, this.h.br)) : s.name, `rgb(${C.col.join(',')})`, 15);
    if (buff) { if (s.pt) goiPT(this, s.dur, { of: this.h.of, cls: this.cls, br: this.h.br }); else if (s.anim) skBuff(s.anim, this, s.dur || 8, 140); const B = { t: s.dur || 10, ...buffVals(s, q.lv) }; this.gopBuf(B);   // hộ thể: hai dòng, mạnh theo cấp chiêu; đồng đội đứng gần cũng nhận
      if (this.side === 'ally' && (!this.qn || (game.state.ol.team || []).includes(this.h.id))) { nhanTuDoi(game, this, s.name, B, this.lite ? null : s.anim); for (const a of dongDoi(game)) if (a !== this && a.gopBuf && Math.hypot(a.x - this.x, (a.y - this.y) * 1.2) < PT_R) a.nhanBuff(s.name, B, null); } return; }
    const R = C.ranged ? OL_RANGE.far : OL_RANGE.near, L = [t, ...this.foes(game).filter(e => e !== t && Math.hypot(e.x - this.x, (e.y - this.y) * 1.2) <= R).sort((u, v) => Math.hypot(u.x - t.x, u.y - t.y) - Math.hypot(v.x - t.x, v.y - t.y))].slice(0, s.m || 1), k = s.k + s.up * (q.lv - 1), roll = new Map();   // cả chiêu chỉ phán định một lần cho mỗi mục tiêu
    // đông người: chỉ diễn chiêu trên vài mục tiêu đang thấy trên màn hình, số còn lại ăn đòn bằng nét chém gọn (sát thương không đổi)
    const n = Math.min(roomFor(), gfx.many ? (gfx.touch || gfx.low ? 2 : 4) : 9), A = [], B = []; for (const e of L) (A.length < n && seen(e.x, e.y) ? A : B).push(e);
    if (A.length && s.xi) extCast(this, s, A, k, (e, kk) => this.hitOne(e, kk, s, roll)); else if (A.length) castHit(this, s, A, k, a, C.col, (e, kk) => this.hitOne(e, kk, s, roll));
    B.forEach((e, j) => setTimeout(() => { if (!e.dead) { this.hitOne(e, k, s, roll); if (seen(e.x, e.y)) bite(e.x, e.y - 46, 'slash', a, 1.3); } }, 420 + j * 50)); if (s.heal) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * s.heal * (t.isPlayer || t.isHero ? 0.25 : 0.5) * dtHeal(this));
  }
  basic(t) {
    const a = Math.atan2(t.y - this.y, t.x - this.x); this.dir = dir8(Math.cos(a), Math.sin(a)); this.atkCd = (this.lite ? rand(0.6, 0.8) : 0.46) * (this.cham || 1); this.pose = { anim: 'attack', t: 0, dur: 0.36 }; if (!this.lite || Math.random() < 0.3) bus.emit('sfx', { n: 'vung', by: this });
    if (this.C.ranged) { const s0 = olSkills({ cls: this.cls })[0], art = this.C.bArt || s0.art; if (this.C.jArt && !gfx.many && seen(this.x, this.y) && skShot(this.C.jArt, this, t, 140, () => this.hitOne(t, 1))) return; shot({ x: this.x, y: this.y }, t, { foe: this.side === 'foe', art: PFX[art] ? art : 'nguyetnha', asize: 78, col: this.C.col, speed: 720, onHit: e => this.hitOne(e, 1) }); }
    else setTimeout(() => { if (this.dead || t.dead || Math.hypot(t.x - this.x, (t.y - this.y) * 1.2) > 205) return; this.hitOne(t, 1); if ((this.cls === 'tantamtu' || this.cls === 'tadiem' && laCos(this.h.of)) && !gfx.many && seen(this.x, this.y)) skDon(this, a, this.nA = (this.nA || 0) + 1); else bite(t.x, t.y - 50, 'slash', a, 1); }, 150);
  }
  update(dt, game) {
    this.flash -= dt; this.stagger -= dt; this.invuln = Math.max(0, this.invuln - dt); tickStatus(this, dt); if (this.buf && (this.buf.t -= dt) <= 0) this.hetBuf(); if (this.pose && (this.pose.t += dt) >= this.pose.dur) this.pose = null;
    if (this.dead) { this.deadT += dt; this.moving = false; return; }
    this.drink(dt, game);
    if (this.hold > 0) { this.hold -= dt; this.moving = false; return; }
    for (const k in this.cds) this.cds[k] -= dt; this.atkCd -= dt; this.gcd -= dt; this.think -= dt; this.dashCd -= dt; if (this.frozenT > 0) this.frozenT -= dt;
    if (isStunned(this) || this.frozenT > 0) { this.moving = false; this.brake(dt, game.scene); return; }
    const cc = this._cc ? ccOf(this) : null; if (cc) { if (cc.stop) { this.moving = false; this.pose = null; this.brake(dt, game.scene); return; } if (cc.flee) { const [ax, ay] = fleeDir(this); this.pose = null; this.steer(ax, ay, this.speed, dt, game, { crowd: [] }); this.moving = true; this.fr += dt * 16; return; } if (cc.mute) this.gcd = Math.max(this.gcd, 0.1); if (cc.root) this.dashCd = Math.max(this.dashCd, 0.1); }
    if (this.dashT > 0) { this.dashT -= dt; this.move(this.dashV[0], this.dashV[1], 760, dt, game.scene); this.moving = true; this.fr += dt * 26; return; }
    // thấy vòng nổ / dải sét của boss dưới chân: phần lớn sẽ chạy ra
    const MK = [...((game._inst || {}).marks || []), ...((game._olb || {}).marks || [])]; if (MK.length && this.side === 'ally') for (const m of MK) { if (m.done) continue; if (!m.av) m.av = new Map(); let ok = m.av.get(this); if (ok === undefined) m.av.set(this, ok = Math.random() < 0.8); if (!ok) continue;
      const dx = this.x - m.x, dy = this.y - m.y; let ex = 0, ey = 0; if (m.line) { const d = dx * Math.sin(m.a) - dy * Math.cos(m.a); if (Math.abs(d) < m.w / 2 + 26) { const s = d < 0 ? -1 : 1; ex = Math.sin(m.a) * s; ey = -Math.cos(m.a) * s; } } else if (Math.hypot(dx, dy * 1.6) < m.r + 26) { const l = Math.hypot(dx, dy) || 1; ex = dx / l || this.strafe; ey = dy / l; }
      if (ex || ey) { this.pose = null; this.steer(ex, ey, this.speed * 1.2, dt, game, { crowd: [] }); this.moving = true; this.fr += dt * 18; return; } }
    if (!this.tg || this.tg.dead || this.think <= 0) { this.think = rand(0.5, 1); this.tg = this.pick(game); }
    const t = this.tg, go = this.goal; let mx = 0, my = 0, sp = this.speed;
    if (!t) { if (go) { const dx = go[0] - this.x, dy = go[1] - this.y; if (Math.hypot(dx, dy) > (go[2] || 60)) { mx = dx; my = dy; } } }
    else {
      const dx = t.x - this.x, dy = t.y - this.y, l = Math.hypot(dx, dy) || 1, ld = Math.hypot(dx, dy * 1.2), ranged = this.C.ranged, R = ranged ? 400 : 142, RS = ranged ? OL_RANGE.far : OL_RANGE.near;
      if (this.gcd <= 0 && !this.pose) { let best = null; for (let i = this.sk.length - 1; i >= 0; i--) { const q = this.sk[i], bf = q.s.t === 'buff' || q.s.t === 'pbuff'; if (this.cds[q.i] > 0 || (bf ? ld > RS * 1.4 : ld > RS * 0.94)) continue; if (bf && this.buf || (q.s.t === 'heal' && this.hp > this.maxHp * 0.75)) continue; best = q; break; } if (best) { this.cast(best, t, game); return; } }
      if (ld < R && this.atkCd <= 0 && !this.pose) { this.basic(t); return; }
      if (this.dashCd <= 0 && ((ranged && ld < 130) || (!ranged && ld > 300 && ld < 700))) { this.dashCd = ranged ? rand(6, 10) : rand(3.5, 6); this.dashT = 0.18; const s = ranged ? -1 : 1, sd = ranged ? this.strafe * 0.7 : 0; this.dashV = [dx / l * s - dy / l * sd, dy / l * s + dx / l * sd]; this.invuln = 0.2; addFx('mist', this.x, this.y - 40, { life: 0.3 }); return; }
      if (ld > R * 0.86) { mx = dx; my = dy; } else if (ranged && ld < 200) { mx = -dx * 0.5 - dy * 0.9 * this.strafe; my = -dy * 0.5 + dx * 0.9 * this.strafe; sp *= 0.55; } else if (!this.pose) { if (Math.random() < dt * 0.5) this.strafe *= -1; mx = -dy * this.strafe; my = dx * this.strafe; sp *= 0.45; } else { mx = my = 0; }
    }
    if (this.pose) { if (this.pose.anim === 'cast') mx = my = 0; else sp *= 0.3; }
    if (cc && cc.root) mx = my = 0;
    if (mx || my) { this.steer(mx, my, sp, dt, game, { crowd: [game.player, ...game.enemies, ...game.allies] }); this.moving = true; this.fr += dt * 16; if (t && !this.pose && sp < this.speed) this.face(t.x - this.x, t.y - this.y, dt); }
    else { this.brake(dt, game.scene); this.moving = false; if (t && !this.pose) this.face(t.x - this.x, t.y - this.y, dt); }
  }
  draw(ctx) { drawHero(ctx, this); if (!this.dead) heroBar(ctx, this); }
}
// linh thú của đối thủ trong trận một chọi một
function heroPet(ctx, a) { if (!KIN.__olDrawPet) return; const n = performance.now(), P = a._pa || (a._pa = { isPet: true, noName: 1, pet: { id: a.pt, lv: a.olLv }, x: a.x - 60, y: a.y + 16, hop: 0, t: 0, face: 1, dir: 0, movT: 0, sz: 51 + 0.14 * a.olLv, col: OPET[a.pt].col, n }), dt = Math.min(0.1, (n - P.n) / 1000); P.n = n; P.t += dt; const tx = a.x - 64 * (P.face || 1), ty = a.y + 16, dx = tx - P.x, dy = ty - P.y, l = Math.hypot(dx, dy); if (l > 6) { const k = Math.min(l, 290 * dt); P.x += dx / l * k; P.y += dy / l * k; if (Math.abs(dx) > 40) P.face = dx < 0 ? -1 : 1; P.dir = dir8(dx, dy); P.hop += dt * 10; P.movT = 0.15; } else P.movT -= dt; KIN.__olDrawPet(ctx, P); }
const duel1 = () => { const g = G(), k = g && g._inst && g._inst.kind; return k === 'duel' || k === 'tamma' || k === 'thi' || (k === 'vodai' && !!g._inst.T); };   // đấu 1 chọi 1: đối thủ vẽ đủ chi tiết
export function drawHero(ctx, a) {
  const h = a.h, d1 = duel1(), lite = gfx.many || (gfx.low && !d1), dr = h.of && !a.dead && (!gfx.many || d1 || h.of[0] === 'j' || (laCos(h.of) && !gfx.war && gfx.crowd < 9)) ? dressOf(h.cls, h.of) : null, R = dr && (d1 ? dr.walk : dr.bake), A = R || heroArt(h.cls, 0) || atlases.tadiem, F = R || (a.pose || a.dead ? heroArt(h.cls, 1) : null), al = a.dead ? Math.max(0, 0.9 - Math.max(0, a.deadT - 0.6) * 1.8) : a.invuln > 0 ? 0.6 : 1; if (al <= 0) return;
  if (dr) { dr.walk.br = h.br; dr.walk.noW = false; if (dr.ty && a.pose) dr.walk.nap(); } const held = a.pose && vkHeld(h.cls, h.br) && inHand(h.cls, dr ? dr.walk : F, a.pose.anim), wl = h.wl ?? (h.wl = wlOf(h.of));   // người khác dùng bản chụp sẵn; đấu 1 chọi 1 thì vẽ đủ
  const o = { flash: a.flash > 0, alpha: al }; if (a._pt) vePT(ctx, a, a.x, a.y - (a.mt ? a._up || 0 : 0), a.scale); a._up = 0;
  if (a.mt && !a.dead && thuReady(h.cls, a.mt, false, h.of)) { drawMounted(ctx, thuOf(a.mt), h.cls, a.x, a.y, a.dir, a.scale, { who: a, of: h.of, moving: a.moving, alpha: al, act: a.pose ? { k: a.pose.t / a.pose.dur, anim: a.pose.anim, loai: a.pose.anim === 'cast' ? 'chieu' : a.C && a.C.ranged ? 'ban' : 'thu' } : null }); a._up = UP.v; return; }
  if (a.pt && d1 && !a.dead) heroPet(ctx, a);
  a.shadow(ctx); if (h.sa && !a.dead && (d1 || !(gfx.many || gfx.crowd >= 2))) setAura(ctx, h.cls, h.br, h.sa, a.x, a.y + 6, a.scale, 0.8, (h.id || 0) * 0.77); const mu = !a.dead && (d1 || (!gfx.many && gfx.crowd < 4)) && mucKieu(h.of, h.cls); const V = a.dead || held || (h.of && h.of[0] === 'j') ? null : { cls: h.cls, br: h.br, tier: h.vt, lite, wl, cast: a.pose ? a.pose.t / a.pose.dur : 0 }, sau = V && mucSau(mu); if (sau) drawVk(ctx, a, a.x, a.y, a.dir, a.scale, V); if (mu) mucAura(ctx, a.x, a.y, a.scale, false, d1 ? 0 : 1, (h.id || 0) * 0.9, mu, a.dir, h.cls, a.moving); if (V) { if (!lite && KIN.__olOrbit) KIN.__olOrbit(ctx, h.cls, h.br, a.x, a.y, a.scale, false); if (!sau) drawVk(ctx, a, a.x, a.y, a.dir, a.scale, V); }
  if (a.pose && F && !F.lazyName) { const n = F.m.anims[a.pose.anim] ? a.pose.anim : 'cast'; F.draw(ctx, F.m.anims[n] ? n : 'walk', a.dir, Math.min(7.99, a.pose.t / a.pose.dur * 8), a.x, a.y, a.scale, o); }
  else if (a.dead) { const S = F && F.m.anims.fall ? F : A; S.draw(ctx, S.m.anims.fall ? 'fall' : 'walk', a.dir, Math.min(7, 3 + a.deadT * 8), a.x, a.y, a.scale, o); }
  else if (a.moving) A.draw(ctx, A.m.anims.run ? 'run' : 'walk', a.dir, a.fr, a.x, a.y, a.scale, o);
  else if (A.m.anims.idle) { const q = idlePose(A, a, a.dir); A.draw(ctx, q[0], a.dir, q[1], a.x, a.y, a.scale, o); } else A.draw(ctx, 'walk', a.dir, 0, a.x, a.y, a.scale, o);
  if (V) { drawVk(ctx, a, a.x, a.y, a.dir, a.scale, { ...V, front: 1 }); if (!lite && KIN.__olOrbit) KIN.__olOrbit(ctx, h.cls, h.br, a.x, a.y, a.scale, true); } if (mu) mucAura(ctx, a.x, a.y, a.scale, true, d1 ? 0 : 1, (h.id || 0) * 0.9, mu, a.dir, h.cls, a.moving);
}
const T = (ctx, s, x, y, sz, col, o = {}) => { ctx.font = `${o.bold === false ? '' : 'bold '}${sz}px ${FONT}`; ctx.textAlign = o.align || 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = o.lw || 3.5; ctx.strokeStyle = 'rgba(10,6,4,0.9)'; ctx.strokeText(s, x, y, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); };
export const topOf = a => { const A = heroArt(a.cls, 0), th = A && A.topH ? A.topH() : null; return a.y - (a._up || 0) - (th ? th * a.scale + 8 : 128); };
function heroBar(ctx, a) {
  const y = topOf(a), k = clamp(a.hp / a.maxHp, 0, 1), foe = a.side === 'foe', col = foe ? '#ff9a8a' : '#9fe6ff', w = 72; ctx.save(); label(ctx, `${a.h.n} · ${a.h.lv}`, a.x, y - 6, { font: `bold 13px ${FONT}`, sz: 13, col, lw: 3.5, align: 'center' }); ctx.fillStyle = 'rgba(8,5,5,0.85)'; ctx.fillRect(a.x - w / 2 - 1.5, y - 1.5, w + 3, 8); ctx.fillStyle = foe ? '#e8483a' : '#46c26a'; ctx.fillRect(a.x - w / 2, y, w * k, 5); ctx.restore();
}

// ---------- ĐẠO HỮU TRONG THÀNH ----------
export class Wander {
  constructor(h, x, y) { this.h = h; this.cls = h.cls; this.x = x; this.y = y; this.home = [x, y]; this.dir = 0; this.scale = 0.85; this.fr = Math.random() * 8; this.moving = false; this.wait = rand(1, 9); this.to = null; this.r = 22; this.isBot = true; heroArt(h.cls, 0); }
  shadow(ctx) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(this.x, this.y, 24, 8, 0, 0, 7); ctx.fill(); }
  update(dt, game) {
    if (this.to) { const dx = this.to[0] - this.x, dy = this.to[1] - this.y, l = Math.hypot(dx, dy); if (l < 8 || (this.walkT -= dt) <= 0) { this.to = null; this.moving = false; this.wait = rand(4, 16); return; } const x0 = this.x, y0 = this.y; const v = this.mt ? 190 : 105; this.x += dx / l * v * dt; this.y += dy / l * v * dt; if (game.scene.collide) game.scene.collide(this); if (Math.hypot(this.x - x0, this.y - y0) < 20 * dt) { this.to = null; this.wait = 1; this.moving = false; return; } this.dir = dir8(dx, dy); this.moving = true; this.fr += dt * 9; return; }
    this.moving = false; if ((this.wait -= dt) <= 0) { const a = Math.random() * 6.28, r = rand(80, this.mt ? 420 : 260); this.to = [this.home[0] + Math.cos(a) * r, this.home[1] + Math.sin(a) * r * 0.6]; this.walkT = 5; }
  }
  draw(ctx) { drawHero(ctx, this); }
}
const BT = { sid: null, L: [] };
export function botTick(game, dt) {
  const sid = game.scene && game.scene.id, st = game.state; if (!sid || game._kiep) return;
  const b6 = o6(game); if (BT.sid !== sid || BT.st !== st || BT.b6 !== b6) { BT.sid = sid; BT.st = st; BT.b6 = b6; BT.L = []; BT.wait = 0.8; ui.olBot = null; }
  if (!(b6 ? coBot6() : coBot()) || (!OL_SAFE[sid] && !b6) || st.ol.noBot || game._inst) { BT.L = []; return; }   // Khu 6 có công tắc riêng (olcfg.js: OL_BOT6)
  if (BT.wait > 0) { BT.wait -= dt; if (BT.wait <= 0) spawnBots(game, sid); return; }
  for (const b of BT.L) b.update(dt, game);
}
function spawnBots(game, sid) {
  const n = gfx.low ? 4 : 7, day = Math.floor(gioSv() / 36e5), r = rng([...sid].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) + day * 17), me = game.state.ol.lv, S = addSpots(game.scene, n, game.player, (game.npcs || []).map(q => [q.x, q.y])), used = new Set();
  const v6 = BT.b6 ? vaiCua(game.state.ol) : '', VK6 = OL_SAFE[sid] || !v6 ? VK : v6 === 'cuop' ? ['cuop'] : ['thuong', 'hiep'];   // ngoài thành: người phe bên kia do olbuon.js lo (đánh được), ở đây chỉ còn người cùng phe
  for (const [x, y] of BT.b6 && !OL_SAFE[sid] ? S.slice(0, 3) : S) { const j = VK.indexOf(VK6[BT.L.length % VK6.length]); let id = 1 + Math.floor(r() * 90), k = 0; while (used.has(id) || BT.b6 && gfx.touch && k++ < 60 && /^(tadiem|covandao)$/.test(nameOf(id).cls) !== (j !== 1)) id = id % 90 + 1; used.add(id);   // điện thoại ở Khu 6: mỗi nghề chỉ một dáng nam hoặc nữ cho nhẹ bộ nhớ
    const h0 = botAt(id, me), w = new Wander(BT.b6 ? mayAo(h0, VK[j]) : h0, x, y);   // Khu 6: người qua lại đều mặc áo nghề, ba nghề chia đều
    if (BT.b6) { BT.L.push(w); continue; } if (w.h.lv >= 30 && id % 4 === 1) w.mt = w.h.lv >= 45 ? w.h.lv >= 60 && id % 5 < 3 ? ['rong', 'ho', 'lan', 'bang', 'cungky', 'quy'][(id >> 2) % 6] : ['hac', 'sutu', 'phuong', 'ngukiem', 'loc'][id % 7 % 5] : 'ngukiem'; BT.L.push(w); }
}
KIN.__olBotActors = () => BT.L;
export function drawBotLabels(ctx, game) {
  const sc = game.scene, team = (game.state.ol.team || []);
  const p = game.player, near = gfx.low || gfx.many ? new Set([...BT.L].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 2)) : null;   // máy yếu / đông: chỉ hai người gần nhất có danh hiệu chuyển động
  for (const b of BT.L) { const [sx, sy] = sc.toScreen(b.x, topOf(b)), h = b.h; if (sx < -60 || sx > W + 60 || sy < -20 || sy > H + 60) continue;
    if (h.ti && !game.state.ol.noTiA) drawPlaque(ctx, h.ti, sx, sy - 40 - (h.of && 'hvabrnopgiuwy123456789ABCD'.includes(h.of[0]) ? 18 : 0), 0.5, h.id, near && !near.has(b)); label(ctx, `${h.nghe ? AO[h.nghe].n + ' · ' : h.bang ? '[' + h.bang.n + '] ' : ''}${h.n} · ${h.lv}`, sx, sy - 6, { font: `bold 12px ${FONT}`, sz: 12, col: team.includes(h.id) ? '#9fe68a' : h.nghe ? AO[h.nghe].col : '#cfe6ff', lw: 3.5, align: 'center' });
    const [bx, by] = sc.toScreen(b.x, b.y); if (!ui.panel && !(KIN.__olKhu6N && KIN.__olKhu6N(game))) ui.buttons.push({ x: bx - 32, y: sy - 24, w: 64, h: by - sy + 26, onClick: () => { ui.olBot = { h, x: bx, y: by - 70, t: performance.now() }; } }); }
  const c = ui.olBot; if (!c) return; const h = c.h, L = [['Xem thông tin', () => inspectBot(h), 1], ...(coBot() ? [['Thách đấu', () => KIN.__olDuel(game, h)], [team.includes(h.id) ? 'Rời tổ đội' : 'Mời tổ đội', () => teamToggle(game, h)], ['Mời vào bang', () => KIN.__olBangMoi && KIN.__olBangMoi(game, h)], ...(KIN.__olBotViec ? KIN.__olBotViec(game, h) : [])] : []), ['Đóng', () => {}]], x = clamp(c.x + 24, 8, W - 196), y = clamp(c.y, 60, H - 320);
  ctx.fillStyle = 'rgba(16,10,6,0.96)'; ctx.beginPath(); ctx.roundRect(x, y, 186, 60 + L.length * 34, 10); ctx.fill(); ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 1.5; ctx.stroke(); T(ctx, h.n, x + 93, y + 22, 15, '#ffe28a'); T(ctx, `${OL_CLASSES[h.cls].name} · cấp ${h.lv} · máy điều khiển`, x + 93, y + 40, 10.5, '#b9ab8e', { bold: false, lw: 2 });
  L.forEach(([nm, fn, pr], i) => button(ctx, nm, x + 12, y + 50 + i * 34, 162, 29, () => { ui.olBot = null; fn(); }, { size: 13, primary: !!pr }));
}
// tổ đội với đạo hữu máy (dùng khi không nối máy chủ): tối đa 3 người
export function teamToggle(game, h) {
  const o = game.state.ol, L = o.team || (o.team = []), i = L.indexOf(h.id); if (i >= 0) { L.splice(i, 1); toast(`${h.n} rời tổ đội.`, false); return; } if (L.length >= 3) return toast('Tổ đội đã đủ 4 người.', false); L.push(h.id); toast(`${h.n} đã vào tổ đội · cùng đi Phó bản tổ đội và Bang chiến`, true); bus.emit('sfx', 'ding');
}
export const teamOf = game => { const o = game.state.ol; return !coBot() ? [] : (o.team || []).map(id => botAt(id, o.lv)); };
export function autoTeam(game) { if (!coBot()) return []; const o = game.state.ol, L = o.team || (o.team = []); let k = 0; while (L.length < 3 && k++ < 200) { const id = 1 + Math.floor(Math.random() * 90), c = botAt(id, o.lv).cls; if (!L.includes(id) && (k > 120 || (c !== o.cls && !L.some(i => botAt(i, o.lv).cls === c)))) L.push(id); } return teamOf(game); }   // ưu tiên khác hệ nhau
