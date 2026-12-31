// Bản Online · CHƠI CHUNG NHIỀU NGƯỜI: thấy nhau trên bản đồ, thấy nhau ra chiêu, chat, tổ đội chia kinh nghiệm, PK, xem đồ nhau.
//  · Phòng chung: olp2p.js · máy chủ: server/src/tram.js (chạy trên Cloudflare hoặc VPS, địa chỉ ở OL_SERVER trong js/olcfg.js) · chọn server: olsv.js
//  · Thử địa chỉ khác (chỉ ở trang chạy thử trên localhost): thêm ?olserver=ws://… vào thanh địa chỉ (nhiều địa chỉ cách nhau bằng dấu phẩy, ?olserver=0 để về mặc định)
//  Nhân vật lưu trên máy của từng người, có tài khoản thì lưu cả trên máy chủ. Quái chung, trùm chung: oldoi.js · danh sách người chơi, chat: olban.js · giao dịch: olgd.js · đạo lữ: olyen.js · đi buôn: olbuon.js
import { KIN } from './hk.js?v=742025';
import { Phong } from './olp2p.js?v=742025';
import { W, H, bus, input, gfx } from './core.js?v=742025';
import { addText } from './combat.js?v=742025';
import { ui, note, FONT } from './ui.js?v=742025';
import { save } from './quest.js?v=742025';
import { urls, svNow, svTen } from './olsv.js?v=742025';
import { OL_CLASSES, OL_SAFE, olSkills, OL_MAPS, olXp } from './oldata.js?v=742025';
import { ogState } from './olgear.js?v=742025';
import { powerOf } from './olluat.js?v=742025';
import { vkInfo, outfitCode } from './olvk.js?v=742025';
import { ofSetInfo } from './olforge.js?v=742025';
import { titleByName, drawPlaque } from './oldanh.js?v=742025';
import { Hero, drawHero, heroArt, topOf } from './olbot.js?v=742025';
import { extOf } from './olng.js?v=742025';
import { HX } from './olx.js?v=742025';
import { BK0, olSkI } from './olsk2.js?v=742025';
import { skImg } from './olskfx.js?v=742025';

const G = () => KIN.__tldGame, T9 = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN');
export const NET = { ph: null, on: false, remotes: new Map(), chat: [], unread: 0, invites: [], party: { lead: '', mem: [] }, posT: 0, danhT: -1e9, st: null, h: new Map() };
export const netOn = () => NET.on;
// ---------- gửi / nhận cho các mô-đun khác ----------
// onNet(loại, f(tin)): tin = { from, p, d, r: người gửi trên bản đồ } · tới một người (sure = chắc chắn tới) · cả tổ đội · người cùng chỗ · cả thế giới
export const onNet = (k, f) => { if (NET.h.has(k)) console.error('trùng mã tin giữa hai mô-đun:', k); NET.h.set(k, f); };
export const toOne = (id, k, d, no) => { if (NET.ph) NET.ph.sure(id, k, d, no); }, toFast = (id, k, d) => { if (NET.ph) NET.ph.to(id, k, d); }, toTeam = (k, d) => { if (NET.ph) NET.ph.team(k, d); }, toHere = (k, d) => NET.ph ? NET.ph.scene(k, d) : false, toAll = (k, d) => { if (NET.ph) NET.ph.pub('w', k, d); };
export const myId = () => NET.ph ? NET.ph.id : '';
export const peers = () => NET.ph ? [...NET.ph.P.values()].filter(p => p.i.n) : [];
export const peer = id => NET.ph && NET.ph.P.get(id) || null;
export const mates = () => NET.ph ? NET.ph.mates().filter(p => p.i.n) : [];
export const isMate = id => !!(NET.ph && NET.ph.pt && NET.ph.pt.mem.includes(id));
export const phong = () => NET.ph;
export const nhipMang = s => NET.ph && NET.ph.cham ? s * 1.5 : s;   // nhịp gửi thưa hơn khi đang ở trạm miễn phí
export const cungBang = i => { const B = NET.st && NET.st.ol && NET.st.ol.bang; return !!(B && i && (B.gid && i.gid ? B.gid === i.gid : i.cl && i.cl === B.n)); };   // hai người cùng bang: so mã bang, máy chưa cập nhật thì so tên

// ---------- người chơi khác ----------
class Nguoi {
  constructor(id) { this.id = id; this.x = this.y = 0; this.Q = []; this.dir = 0; this.fr = Math.random() * 8; this.scale = 0.85; this.isRemote = true; this._net = true; this.side = 'xa'; this.flash = 0; this.invuln = 0; this.deadT = 0; this.pose = null; this.r = 22; this.h = {}; this.cds = {}; this.S = {}; this.hp = 100; this.maxHp = 100; this.n = ''; this._F = []; this.seen = 0; this.first = true; }
  card(p) { const i = p.i, k = JSON.stringify([i.n, i.c, i.br, i.lv, i.of, i.vt, i.sa, i.cl, i.ti]); this.i = i; this.n = i.n; this.lv = i.lv; this.s = i.s; this.pk = i.pk; this.cl = i.cl; this.mt = i.mt || null; this.pt = i.pet || null; this.mh = i.mh || 100; this.vh = i.vh == null ? -1 : i.vh; if (k === this._k) return; this._k = k; this.c = this.cls = OL_CLASSES[i.c] ? i.c : 'tadiem'; this.br = i.br === 'm' ? 'm' : 'p'; this.C = OL_CLASSES[this.c]; this.h = { id: parseInt(this.id.slice(0, 5), 36) % 997, n: i.n, cls: this.c, br: this.br, lv: i.lv, of: i.of || '', vt: i.vt, sa: i.sa || 0, bang: i.cl ? { n: i.cl } : null, ti: i.ti ? titleByName(i.ti) : null, st: { ol: { cls: this.c, br: this.br, lv: i.lv, pas: [0, 0, 0, Math.max(1, Math.min(10, 1 + Math.floor((i.lv - 10) / 6)))], gb: {} } } }; heroArt(this.c, 0); }
  // q: đồng hồ máy gửi. Tin tới dồn cục vì máy chủ gom lại, nên lấy mốc theo máy gửi thì bước chân vẫn đều
  at(d, q) { const T = T9(); this.seen = T; let t = T; if (Number.isFinite(q)) { const z = T - q; if (this.z0 == null || Math.abs(z - this.z0) > 4000) this.z0 = z; else this.z0 = Math.min(this.z0 + 0.6, z); t = Math.min(T, q + this.z0); } const [x, y, dir, run, hp, dead, sit] = d; if (this.first || Math.hypot(x - this.x, y - this.y) > 700) { this.x = x; this.y = y; this.Q = []; this.first = false; } this.Q.push([t, x, y]); if (this.Q.length > 6) this.Q.shift(); this.d1 = dir; this.run = !!run; this.hp = hp / 100 * this.mh; this.maxHp = this.mh; if (d[8] > 0) { this.maxHp = SO(d[8], 1, 1e10, 1); this.hp = SO(d[7], 0, this.maxHp); } this.sit = !!sit; if (dead && !this.dead) { this.deadT = 0; this.pose = null; } this.dead = !!dead; }
  // vẽ trễ 300 ms rồi đi đều giữa hai vị trí nhận được: bước chân liền mạch dù mạng chập chờn
  update(dt) {
    this.flash -= dt; if (this.dead) this.deadT += dt; if (this.pose && (this.pose.t += dt) >= this.pose.dur) this.pose = null; const Q = this.Q, t = T9() - 300, x0 = this.x, y0 = this.y; if (!Q.length) return; let i = Q.length - 1; while (i > 0 && Q[i][0] > t) i--; const a = Q[i], b = Q[i + 1];
    if (b) { const k = clamp((t - a[0]) / Math.max(1, b[0] - a[0]), 0, 1); this.x = a[1] + (b[1] - a[1]) * k; this.y = a[2] + (b[2] - a[2]) * k; } else { this.x += (a[1] - this.x) * Math.min(1, dt * 14); this.y += (a[2] - this.y) * Math.min(1, dt * 14); }
    const v = Math.hypot(this.x - x0, this.y - y0) / Math.max(0.001, dt); this.moving = !this.dead && v > 26; if (this.moving) this.fr += dt * 16; if (!this.pose && this.d1 != null) this.dir = this.d1;
  }
  shadow(ctx) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(this.x, this.y, 24, 8, 0, 0, 7); ctx.fill(); }
  hurt() {} hitOne() { return false; } gopBuf() {} foes() { return this._F; }
  draw(ctx) {
    if (this.pt && KIN.__olDrawPet && !gfx.many) { const P = this.pa = this.pa && this.pa.pet.id === this.pt ? this.pa : { isPet: true, noName: 1, sz: 52, pet: { id: this.pt, lv: 10 }, x: this.x - 60, y: this.y + 16, face: 1, hop: 0, t: 0, dir: 0 }, dx = this.x - 60 - P.x, dy = this.y + 16 - P.y, l = Math.hypot(dx, dy); P.t += 0.016; if (l > 600) { P.x = this.x - 60; P.y = this.y + 16; } else if (l > 6) { P.x += dx * 0.08; P.y += dy * 0.08; P.hop += 0.16; P.movT = 0.1; P.dir = [6, 7, 0, 1, 2, 3, 4, 5][((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8]; } else P.movT = 0; KIN.__olDrawPet(ctx, P); }
    drawHero(ctx, this); if (this.vh >= 0 && !this.dead && !gfx.many && KIN.__olVeHieu) KIN.__olVeHieu(ctx, this.vh, this.x, this.y - (this._up || 0), 0.95, 0.4 + (this.h.id || 0) * 0.37);
  }
  // diễn lại chiêu của người đó (chỉ hình, không tính sát thương ở máy mình): k = -1 đánh thường · số = ô chiêu môn phái · chữ = chiêu nghề ẩn, thế lực, ngũ hành
  act(k, lv, P) {
    const game = G(); if (this.dead || !P.length) { P = [[this.x + 60, this.y]]; } const F = this._F = P.map(([x, y]) => ({ x, y, scale: 0.85, r: 20, dead: false, hurt() {}, st: '' })), a = Math.atan2(F[0].y - this.y, F[0].x - this.x);
    if (k === -1) { Hero.prototype.basic.call(this, F[0]); return; } const s = typeof k === 'string' ? (extOf({ cls: this.c, br: this.br, lv: this.lv, ngh: { p: {} }, thl: { p: {} }, nh: { cp: {}, g: {}, ult: 1 } }, k) || {}).s : olSkI(this.h.st.ol, k); if (!s) return; void a;
    if (k >= BK0 && !s.pt && !skImg(s.art.slice(4)) && (P._cho = (P._cho || 0) + 1) < 5) { setTimeout(() => { try { if (!this.dead) this.act(k, lv, P); } catch (e) {} }, 220); return; }   // tranh bí kỹ của người khác tải khi cần: đợi tranh tới rồi mới diễn
    Hero.prototype.cast.call(this, { s, i: 0, lv: lv || 1 }, F[0], game);
  }
}
const near1 = p => { let r = NET.remotes.get(p.id); if (!r) { r = new Nguoi(p.id); NET.remotes.set(p.id, r); } r.card(p); return r; };
export const netActors = game => { if (!NET.on || !game.scene) return []; const t = T9(), D = game._inst, an = D && D.kind === 'vodai' ? KIN.__olVdAn : D && D.T && D.T.anNg ? r => D.T.anNg(r) : null; return [...NET.remotes.values()].filter(r => r.s === NET.ph.s && !r.first && t - r.seen < 24000 && !(an && an(r))); };   // an: Võ Đài giấu người đang đấu ở trận khác · chiến trường nhiều bản đồ giấu người ở bản đồ khác
export const nguoiAo = id => new Nguoi(id);   // bóng của đạo hữu máy đang đấu với người khác (olvdai.js)

// ---------- mã chỗ đứng: bản đồ ~ khu · phòng riêng: phòng chung của nhóm hoặc riêng mình ----------
export const sceneKey = game => { const D = game._inst; if (D) return D.phong ? 'r:' + D.phong : 'x:' + myId(); if (game._dg || game._kiep) return 'x:' + myId(); const k = (game.state.ol && game.state.ol.khu) || 1; return game.scene.id + (k > 1 ? '~' + k : ''); };
const KD = { sid: '', t: -1e9, n: {} };   // đếm người từng khu của một bản đồ: nhớ 0,4 giây vì server có thể tới nghìn người
export const khuDem = sid => { const t = T9(); if (KD.sid === sid && t - KD.t < 400) return KD.n; const n = {}; if (NET.ph) for (const p of NET.ph.P.values()) { const s = p.i.s || ''; if (s === sid) n[1] = (n[1] || 0) + 1; else if (s.length > sid.length && s.startsWith(sid) && s[sid.length] === '~') { const k = +s.slice(sid.length + 1) || 1; n[k] = (n[k] || 0) + 1; } } KD.sid = sid; KD.t = t; return KD.n = n; };
KIN.__olKhuDoi = sid => { for (const p of mates()) { const [s, k] = String(p.i.s || '').split('~'); if (s === sid) return +k || 1; } return 0; };   // đồng đội thật đang ở khu nào của bản đồ này
export const noiO = s => { const [b, k] = String(s || '').split('~'); return s && s[1] === ':' ? 'phòng riêng' : ((OL_MAPS[b] || {}).name || OL_SAFE[b] || (KIN.__olTenMap && KIN.__olTenMap(b)) || '…') + (k ? ` · khu ${k}` : ''); };

// ---------- dáng vẻ gửi cho người khác ----------
let LK = null, LKT = -1e9;
function look(st) { const n = T9(); if (!LK || LK.o !== st.ol || n - LKT > 1200) { LKT = n; const v = vkInfo(st), Z = st.ol.noAura ? null : ofSetInfo(st), g = G(), S = g && g.player ? KIN.__olStats(st, g.player) : null; LK = { o: st.ol, br: v.br, vt: st.ol.noVk ? null : v.tier, of: outfitCode(st), sa: Z ? Z.q + 1 : 0, lc: S ? Math.round(powerOf(S)) : 0, mh: S ? Math.round(S.hp) : 100 }; } return LK; }
export const lcMinh = () => Math.max(1, (NET.st && look(NET.st).lc) || 1);   // lực chiến của mình
function info() {
  const g = G(), st = NET.st, o = st.ol, L = look(st); return { n: o.nm || (OL_CLASSES[o.cls] || {}).who || 'Vô danh', c: o.cls, br: L.br, lv: o.lv, vt: L.vt, of: L.of, sa: L.sa, lc: L.lc, mh: L.mh, pk: o.pk ? 1 : 0, cl: o.bang ? o.bang.n : '', ...(o.bang && o.bang.gid ? { gid: o.bang.gid, gv: o.bang.cv || 0 } : {}), ti: KIN.__olTitleName ? KIN.__olTitleName(st) : '', pet: KIN.__olPetId ? KIN.__olPetId(st) : '', mt: o.mountOn ? o.mount || '' : '', dl: o.dl && o.dl.id || '', hid: document.hidden ? 1 : 0, vr: 3, ...(g && g._inst && g._inst.phong ? { ph: g._inst.kind } : {}), ...(KIN.__olTieuTT ? KIN.__olTieuTT(o) : {}), ...(KIN.__olVdTT ? KIN.__olVdTT(o) : {}), ...(KIN.__olGdTT ? KIN.__olGdTT(o) : {}) };
}
const SK = ['cls', 'br', 'brV', 'lv', 'dp', 'dpG', 'dpPts', 'attr', 'pas', 'sk', 'sk2', 'skset', 'skv', 'title', 'titlesU', 'mount', 'ach', 'kills', 'gb', 'cos', 'bk', 'nc'];
function sheet() { const o = NET.st.ol, g = ogState(NET.st), worn = g.bag.filter(it => Object.values(g.on).includes(it.uid)), d = { online: true, items: {}, gems: {}, auto: {}, gear: { on: g.on, on2: {}, bag: worn.map(it => ({ ...it, _m: undefined })), seq: g.seq, stone: 0, _v4: 1 }, pets: o.pets ? { active: o.pets.active, list: (o.pets.list || []).filter(p => p.uid === o.pets.active || p.id === o.pets.active).slice(0, 1), eggs: [0, 0, 0, 0], seq: 1 } : undefined }; for (const k of SK) if (o[k] !== undefined) d[k] = o[k]; return d; }

// ai cũng gửi được vào phòng chung nên mọi thứ nhận về đều lọc lại trước khi dùng
const CHU = (v, n) => (v && typeof v === 'object' ? '' : String(v ?? '')).replace(/[\u0000-\u001f<>]/g, '').slice(0, n), SO = (v, a, b, d = 0) => { v = +v; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
const sach = d => d && typeof d === 'object' && !Array.isArray(d) ? { n: CHU(d.n, 24) || 'Vô danh', c: OL_CLASSES[d.c] ? d.c : 'tadiem', br: d.br === 'm' ? 'm' : 'p', lv: Math.round(SO(d.lv, 1, 100, 1)), vt: d.vt == null ? null : Math.round(SO(d.vt, 0, 5)), of: CHU(d.of, 40), sa: Math.round(SO(d.sa, 0, 6)), lc: SO(d.lc, 0, 1e9), mh: SO(d.mh, 1, 1e10, 100), pk: d.pk ? 1 : 0, cl: CHU(d.cl, 20), ...(d.gid ? { gid: CHU(d.gid, 32), gv: Math.round(SO(d.gv, 0, 3)) } : {}), ti: CHU(d.ti, 40), pet: CHU(d.pet, 16), mt: CHU(d.mt, 16), dl: CHU(d.dl, 24), hid: d.hid ? 1 : 0, vr: Math.round(SO(d.vr, 0, 99)), ...(d.ph ? { ph: CHU(d.ph, 12) } : {}), ...(d.tx ? { tx: 1 } : {}), ...(d.tc ? { tc: 1 } : {}), ...(d.th ? { th: 1 } : {}), ...(d.tl ? { tl: 1 } : {}), ...(d.bk ? { bk: CHU(d.bk, 24) } : {}), ...(d.vd ? { vd: CHU(d.vd, 48) } : {}), ...(d.gd ? { gd: CHU(d.gd, 20) } : {}), ...(d.vh != null ? { vh: Math.round(SO(d.vh, 0, 5)) } : {}), s: CHU(d.s, 80), pt: CHU(d.pt, 40) } : null;
let loi = 0; const nhanTin = m => { try { msg(m); } catch (e) { if (loi++ < 6) console.warn('tin lỗi', m && m.t, e); } };

// ---------- vào / ra phòng chung ----------
function start(st) {
  const o = st.ol; if (!o.nid) { o.nid = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join('') + Date.now().toString(36).slice(-4); save(st); }
  if (!o.nkh) { o.nkh = Array.from(crypto.getRandomValues(new Uint8Array(20)), b => (b % 36).toString(36)).join(''); save(st); }   // khóa riêng: máy chủ gắn mã nhân vật với khóa này nên người khác không mạo danh được
  NET.st = st; NET.remotes.clear(); NET.party = { lead: '', mem: [] }; NET.invites = []; NET.t0 = T9(); NET.ph = new Phong({ id: o.nid, key: o.nkh, urls: urls(), base: svNow().base, info, sheet, on: nhanTin, clean: sach }); KIN.__olPhong = NET.ph;
}
export function netStop() { if (!NET.ph) return; NET.ph.stop(); NET.ph = null; NET.on = false; NET.remotes.clear(); NET.st = null; }
document.addEventListener('visibilitychange', () => { if (NET.ph) NET.ph.inf = ''; });
addEventListener('pagehide', () => { if (NET.ph) NET.ph.pub('w', 'x', 0); });

export function chatPush(ch, n, m, x = {}) { NET.chat.push({ ch, n, m, t: Date.now(), t9: T9(), ...x }); if (NET.chat.length > 120) NET.chat.shift(); if (!x.me && ui.panel !== 'olban') NET.unread++; }
function msg(m) {
  const game = G(), h = NET.h.get(m.t); switch (m.t) {
    case 'net': { const was = NET.on; NET.on = m.up; if (m.up && !was) { NET.fail = 0; NET.tc = ''; if (NET.st) note(`Đã vào ${svTen(svNow())}`, [159, 230, 255]); } else if (!m.up && was) note('Mất kết nối server · đang nối lại…', [255, 170, 130]); return; }
    case 'info': { const r = NET.remotes.get(m.id); if (r) r.card(m.p); if (m.first) { if (!m.cu && NET.ph.P.size < 25) chatPush('s', '', `${m.p.i.n} (cấp ${m.p.i.lv}) vừa vào giang hồ`); bus.emit('ol_peer', m.p); } if (isMate(m.id)) party(); return; }
    case 'near': near1(m.p); posNow(); bus.emit('ol_near', m.p); return;
    case 'gone': NET.remotes.delete(m.id); if (!m.far && m.n && NET.ph && NET.ph.P.size < 25) chatPush('s', '', `${m.n} đã rời khỏi giang hồ`); if (isMate(m.id)) party(); return;
    case 'p': if (!Array.isArray(m.d) || !Number.isFinite(m.d[0]) || !Number.isFinite(m.d[1])) return; m.d[2] = (m.d[2] | 0) & 7; m.d[4] = SO(m.d[4], 0, 100); near1(m.p).at(m.d, m.q); if (isMate(m.id)) party(); return;
    case 'a': { const r = NET.remotes.get(m.id); if (r && !r.first && Array.isArray(m.d) && !document.hidden) r.act(m.d[0], m.d[1], m.d[2] || []); return; }
    case 'chat': { const s = String(m.m || '').slice(0, 160); if (!s || (m.ch === 'c' && !cungBang({ gid: m.g, cl: m.cl }))) return; chatPush(m.ch || 'w', m.n, s, { from: m.from }); if (m.ch === 'm') bus.emit('sfx', 'ui_chat'); return; }
    case 'day': { const [b, k] = String(m.s).split('~'); if (NET.ph && NET.ph.s === m.s) { NET.dayK = { sid: b, k: +k || 1, t: T9() }; bus.emit('ol_khuday', NET.dayK); } return; }   // khu vừa đủ người trước mình một nhịp: olcity.js chuyển sang khu còn chỗ
    case 'tuchoi': { if (NET.tc === m.d) return; NET.tc = m.d; const S = { day: 'Server đang đủ người, đang chờ chỗ trống. Trong lúc chờ vẫn chơi một mình được.', trung: 'Nhân vật này đang được dùng ở nơi khác, đang thử vào lại.', thay: 'Nhân vật này vừa vào game từ máy khác nên máy này ra khỏi server. Tải lại trang để vào lại ở đây.', cu: 'Game vừa có bản mới: hãy tải lại trang để chơi chung.' }[m.d]; if (S) { note(S, [255, 190, 130]); chatPush('s', '', S); } return; }
    case 'xh': if (KIN.__olXhNhan) KIN.__olXhNhan(m.d); return;
    case 'sys': note(m.m, [159, 230, 255]); chatPush('s', '', m.m); return;
    case 'news': if (KIN.__olServerNews) KIN.__olServerNews(String(m.s || '').slice(0, 140), { col: m.col || '#ffd76a' }); return;
    case 'party': party(); return;
    case 'pinv': NET.invites = NET.invites.filter(v => v.from !== m.from || v.k !== 'party'); moi({ k: 'party', from: m.from, s: `${m.n} mời ngươi vào tổ đội (${m.sz || 1}/5)`, ok: () => { if (NET.ph.pt) NET.ph.leave(); NET.ph.accept(m.from); } }); return;
    case 'insp': ui.olInsp = m.d ? { name: m.p.i.n, online: true, d: m.d, clan: m.p.i.cl || '', ti: m.p.i.ti || '', net: m.id } : { name: m.p.i.n, err: 'Không xem được người này.' }; return;
  }
  if (h) h({ ...m, r: NET.remotes.get(m.from) || null, game });
}
// lời mời hiện giữa màn hình: { k, from, s, ok, no }
export function moi(v) { v.t = Date.now(); NET.invites = NET.invites.filter(q => q.from !== v.from || q.k !== v.k).slice(-5); NET.invites.push(v); bus.emit('sfx', 'nv_nhan'); }
function party() { const P = NET.ph && NET.ph.pt; if (!P) { NET.party = { lead: '', mem: [] }; return; } const g = G(), p = g && g.player; NET.party = { lead: P.lead, mem: P.mem.map(id => { if (id === NET.ph.id) return { id, n: NET.st.ol.nm || 'Ngươi', lv: NET.st.ol.lv, c: NET.st.ol.cls, s: NET.ph.s, hp: p ? p.hp : 1, mh: p ? p.maxHp : 1, me: 1 }; const q = NET.ph.P.get(id), r = NET.remotes.get(id), i = q ? q.i : {}; return { id, n: i.n || '…', lv: i.lv || 1, c: i.c || 'tadiem', s: i.s, hp: r && r.s === NET.ph.s && !r.first ? r.hp : q && q.hp != null ? q.hp / 100 * (i.mh || 1) : i.mh || 1, mh: i.mh || 1, off: !q }; }) }; }
onNet('q', m => { m.p.hp = m.d; party(); });

// ---------- gửi vị trí, ra chiêu ----------
let PK = '';
const posOf = (game, p) => [Math.round(p.x), Math.round(p.y), p.dir | 0, p._mRun || p.moving || p.anim === 'run' ? 1 : 0, Math.round(clamp(p.hp / Math.max(1, p.maxHp), 0, 1) * 100), p.dead ? 1 : 0, game.state.ol.sit || (p._v && p._v.sit) ? 1 : 0, ...((game._inst && game._inst.phong) || game.state.ol.pk || T9() - NET.danhT < 12000 ? [Math.round(p.hp), Math.round(p.maxHp)] : [])];   // đang đánh nhau thì gửi kèm khí huyết chính xác
function posNow() { NET.posT = Math.min(NET.posT, 0.05); PK = ''; }
export function netAct(k, lv, L) { if (!NET.on || !NET.ph.here().length) return; const t = T9(); if (k !== -1 || !(NET.aT > t)) { NET.aT = t + 260; NET.ph.scene('a', [k, lv || 1, (L || []).filter(Boolean).slice(0, 5).map(e => [Math.round(e.x), Math.round(e.y)])]); } }
KIN.__olNetAct = netAct;
let CB = null;
export function netTick(game, dt) {
  const st = game.state; if (NET.ph && (NET.st !== st || !st || !st.online)) netStop(); if (!st || !st.online || !st.ol || !st.ol.cls || !game.scene || game.scene.loading || game.mode !== 'play') return; if (!NET.ph) { if (st.ol.noNet) return; start(st); }
  const p = game.player, o = st.ol, key = sceneKey(game); if (!p) return; if (key !== NET.ph.s) { NET.ph.setScene(key); posNow(); }
  for (const r of NET.remotes.values()) { r.update(dt); if (r.first === false && T9() - r.seen > 26000) r.first = true; }
  if (!NET.on) return; NET.posT -= dt; if (NET.posT <= 0 && NET.ph.here().length) { const d = posOf(game, p), k = d.join(), di = d[0] !== NET.px0 || d[1] !== NET.py0 || d[5] !== NET.pd0 || d.length > 7; if ((k !== PK && (di || NET.posT < -0.6)) || NET.posT < -7) { PK = k; NET.px0 = d[0]; NET.py0 = d[1]; NET.pd0 = d[5]; NET.posT = nhipMang(0.2); NET.ph.scene('p', d); } }
  if (p.combo !== CB) { if (p.combo && !p.dead) { const t = p.combo.tg || (KIN.__olGhimCan && KIN.__olGhimCan(game)) || gan(game, p); netAct(-1, 1, [t || { x: p.x + 70, y: p.y }]); } CB = p.combo; }
  NET.qT = (NET.qT || 0) - dt; if (NET.qT <= 0) { NET.qT = 2.5; if (NET.ph.pt) { const hp = Math.round(clamp(p.hp / Math.max(1, p.maxHp), 0, 1) * 100); if (hp !== NET.q0 || (NET.qn = (NET.qn || 0) + 1) > 5) { NET.q0 = hp; NET.qn = 0; toTeam('q', hp); } party(); } }
  // PK: đạn đánh thường của mình trúng người khác
  if ((vdDoi() ?? (o.pk || tieuPk() || voLuat())) && !OL_SAFE[game.scene.id]) for (const pj of game.projectiles) { if (pj.owner !== p) continue; pj._pvp = pj._pvp || new Set(); for (const r of netActors(game)) { if (r.dead || pj._pvp.has(r.id) || !pvpOk(r)) continue; if (Math.hypot(r.x - pj.x, r.y - 40 - pj.y) < 40) { pj._pvp.add(r.id); KIN.__olPvpHit(r, (pj.dmg || 14) / 14); if (!pj.pierce) pj.life = 0; } } }
  if (PX.v && (PX.t -= dt) <= 0) { for (const q of mates()) if (q.i.s === NET.ph.s) toOne(q.id, 'px', Math.round(PX.v)); PX.v = 0; } const n = Date.now(); NET.invites = NET.invites.filter(v => n - v.t < 30000);
}
const gan = (game, p) => { let b = null, bd = 420; for (const e of game.enemies) if (!e.dead && !e.friendly) { const q = Math.hypot(e.x - p.x, e.y - p.y); if (q < bd) { bd = q; b = e; } } return b; };
// hạ quái: đồng đội thật cùng chỗ nhận thêm 40% kinh nghiệm con đó (gom lại gửi mỗi giây)
const PX = { v: 0, t: 0 }; bus.on('enemy_dead', ({ e }) => { if (!NET.on || !e || e.olLv == null || e._doiChet || !NET.ph.pt) return; PX.v += e.olExp || 0; if (PX.t <= 0) PX.t = 1; });
onNet('px', ({ game, d, from }) => { if (!isMate(from) || (game && KIN.__olNgheExp && KIN.__olNgheExp(game.state.ol) === 0)) return; const v = game ? Math.min(1e7, olXp(game.state.ol, (+d || 0) * 0.4)) : 0; if (v && KIN.__olGainExp) { KIN.__olGainExp(game, v, true); addText(game.player.x, game.player.y - 175, `+${fmt(v)} kinh nghiệm tổ đội`, '#9fe68a', 13); } });
// hộ thể tổ đội
export function netBuff(B) { toTeam('bf', { b: B, x: B.x, y: B.y }); }
onNet('bf', ({ game, d, r, p, from }) => { if (vdDoi() !== undefined || (r && tranPhe(r) === true)) return; if (d && isMate(from) && r && !r.first && KIN.__olNhanDoi && d.b) KIN.__olNhanDoi(game, { x: r.x, y: r.y, n: p.i.n }, String(d.b.nm || 'Hộ thể').slice(0, 30), safeB(d.b), typeof d.b.anim === 'string' ? d.b.anim : null); });
const safeB = b => { const M = { t: 40, crit: 40, pen: 40, dodge: 40, counter: 50, def: 1, atk: 1, hpP: 1, red: 0.6 }, o = {}; for (const k in M) if (b[k] != null) o[k] = clamp(+b[k] || 0, 0, M[k]); return o; };

// ---------- PK ----------
const tieuPk = r => !!(KIN.__olTieuPk && KIN.__olTieuPk(r && r.id));   // đi buôn: thương nhân, cướp, hiệp sĩ đánh nhau ngoài thành không cần bật PK
const voLuat = r => KIN.__olVlTuDo ? KIN.__olVlTuDo(r) : undefined;   // Vô Luật Thành: tự do đánh nhau, không cần bật PK (olvl.js)
const tranPhe = r => KIN.__olTranPhe ? KIN.__olTranPhe(r) : undefined;   // chiến trường đánh chung (olquanx.js): true là địch, false là phe mình, undefined là không ở chiến trường
const vdDoi = () => KIN.__olVdDoi ? KIN.__olVdDoi() : undefined;   // Võ Đài: mã người đang đấu với mình, '' là chưa vào hiệp, undefined là không ở Võ Đài
export const pvpOk = r => tranPhe(r) !== undefined ? tranPhe(r) : vdDoi() !== undefined ? r.id === vdDoi() : tieuPk(r) || ((voLuat(r) ?? NET.st.ol.pk) && !isMate(r.id) && !cungBang(r.i) && !(NET.st.ol.dl && NET.st.ol.dl.id === r.id));   // đi buôn khác phe: cùng bang, cùng đội, đạo lữ cũng đánh nhau được
const canPk = () => { const g = G(), v = vdDoi(); if (KIN.__olTran && KIN.__olTran(g)) return NET.on ? g : null; if (v !== undefined) return v && NET.on ? g : null; return NET.on && g && g.state && g.state.ol && (g.state.ol.pk || tieuPk() || voLuat()) && g.scene && !OL_SAFE[g.scene.id] && !(g._inst && !g._inst.pkNet) ? g : null; };
// tuDong: linh thú, pháp bảo, tự đánh hỏi. Ở Vô Luật Thành mà chưa bật PK thì chúng chỉ nhắm người vừa giao đấu với mình (KIN.__olVuaDanhNhau: oldon.js), không tự gây sự với người qua đường
KIN.__olPvpList = tuDong => { const g = canPk(); if (!g) return []; const L = netActors(g).filter(r => !r.dead && pvpOk(r)); return voLuat() && !NET.st.ol.pk && (tuDong || g.state.autoFight) ? L.filter(r => KIN.__olVuaDanhNhau && KIN.__olVuaDanhNhau(r.id)) : L; };

// ---------- nhãn trên đầu + bấm chọn ----------
export function drawNetLabels(ctx, game) {
  if (!NET.on) return; const sc = game.scene, hide = game.state.ol.noTiA, dl = game.state.ol.dl;
  for (const r of netActors(game)) {
    const [sx, sy] = sc.toScreen(r.x, topOf(r)); if (sx < -80 || sx > W + 80 || sy < -30 || sy > H + 80) continue; const mate = isMate(r.id), yeu = dl && dl.id === r.id;
    if (!r._mo) {   // đã có bia mộ thì chữ trên bia thay cho bảng tên
    if (r.h.ti && !hide) drawPlaque(ctx, r.h.ti, sx, sy - 44 - (r.h.of && 'hvabrnopgiuwy123456789ABCD'.includes(r.h.of[0]) ? 18 : 0), 0.5, r.h.id, gfx.many || gfx.low); label(ctx, `${yeu ? '❤ ' : ''}${r.cl ? `[${r.cl}] ` : ''}${r.n} · ${r.lv}`, sx, sy - 8, r.pk ? '#ff8a7a' : yeu ? '#ffb0c8' : mate ? '#9fe68a' : '#fff2b8');
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(sx - 31, sy - 3, 62, 6); ctx.fillStyle = mate ? '#46c26a' : '#ff6a5a'; ctx.fillRect(sx - 30, sy - 2, 60 * clamp(r.hp / r.maxHp, 0, 1), 4);
    }
    const [bx, by] = sc.toScreen(r.x, r.y); if (!ui.panel && !(KIN.__olKhu6N && KIN.__olKhu6N(game))) ui.buttons.push({ x: bx - 34, y: sy - 26, w: 68, h: by - sy + 28, onClick: () => { ui.olCtx = { id: r.id, x: bx, y: by - 70 }; } });
  }
}
function label(ctx, s, x, y, col) { ctx.font = `bold 13px ${FONT}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(10,6,4,0.9)'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
export function say(ch, s, to) {
  s = String(s || '').trim().slice(0, 160); if (!s) return; if (!NET.on) return note('Chưa vào được server, lát nữa thử lại.', [255, 170, 130]); const t = T9(); if (NET.sayT > t) return note('Nói chậm thôi.', [255, 200, 140]); NET.sayT = t + 700; const o = NET.st.ol, d = { ch, m: s, cl: o.bang ? o.bang.n : '', ...(o.bang && o.bang.gid ? { g: o.bang.gid } : {}) };
  if (ch === 'm') toOne(to, 'c', d, () => note('Người đó không còn trên mạng.', [255, 170, 130])); else if (ch === 'p') { if (!NET.ph.pt) return note('Chưa vào tổ đội có người thật.', [255, 170, 130]); toTeam('c', d); } else toAll('c', d); chatPush(ch, o.nm || 'Ngươi', s, { me: 1, to: to && peer(to) ? peer(to).i.n : '' });
}
HX.tick.push(() => { if (input.hit('enter') && !ui.panel && !ui.dialog && NET.ph && KIN.__olOpenChat) KIN.__olOpenChat(); });
KIN.__olLoan = (s, col) => { if (NET.on) toAll('n', { s, col }); };
KIN.__olNetNguoi = netActors; KIN.__olKhuThat = khuDem; KIN.__olNetLeave = netStop; KIN.__olNetOn = netOn; KIN.__olNET = NET; KIN.__olDoiSv = () => { netStop(); if (G() && G().state && G().state.ol) G().state.ol.noNet = 0; };   // đổi server: nhịp sau tự nối vào server mới
 KIN.__olSend = m => { if (m.t === 'pbuff' && m.b) netBuff({ ...m.b, x: m.x, y: m.y }); };
