// ============================================================
// BANG CHIẾN ĐÁNH CHUNG (bản Online): bạn trong tổ đội, thành viên bang thật và cả bang thật khác cùng vào một trận 10 đấu 10
//  · Bật bot (olcfg.js) thì tuyên chiến được với bang do máy làm chủ: cả nhóm vào phe mình, chỗ trống do đạo hữu máy của bang lấp. Tắt bot thì chỉ có bang thật đấu bang thật
//  · Bang thật đấu bang thật: bang chủ hai bên đồng ý (olbangt.js) thì mọi thành viên đang trên mạng được mời, ai thuộc bang nào đứng phe bang đó
//  · Luật như cũ: ba linh kỳ ghi điểm mỗi giây, hạ một người 5 điểm, 500 điểm hoặc hết 5 phút. Chủ trận giữ điểm (olquanx.js)
// ============================================================
import { KIN } from './hk.js?v=685508';
import { bus, gfx } from './core.js?v=685508';
import { toast } from './ui.js?v=685508';
import { save } from './quest.js?v=685508';
import { instKit, actState, DAILY, Flag, WF, WB, WMAX } from './olinst.js?v=685508';
import { nameOf, botAt } from './olbot.js?v=685508';
import { peer } from './olnet.js?v=685508';
import { now, rand, clamp } from './olquan.js?v=685508';
import { TranX, KIEU, moTran, choTran, laChu, baoHet, banThat, vangDoi, huyTran } from './olquanx.js?v=685508';
import { coBot } from './olcfg.js?v=685508';

const MINH = () => { const g = KIN.__tldGame; return g && g.state && g.state.ol && g.state.ol.bang; };
const { MODE, banner, raise } = instKit(), W0 = MODE.war, SID = 'ol_bangchien', NB = 10, KY = ['Bắc', 'Trung', 'Nam'];
const chu = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n), bg = (v, n) => ({ n: chu(v && v.n, 20) || n, e: clamp((v && v.e) | 0, 0, 47), g: chu(v && v.g, 24) });
const taoD = (ta, en, team, doi) => ({ kind: 'war', scene: SID, ta, en, team, doi, t: 300, cd: 5, sc: [0, 0], xs: [0, 0], me: { k: 0, c: 0, d: 0 } });
// en: bang đối địch · M: danh sách mời (mặc định cả tổ đội) · that: bang thật đấu bang thật
export function warChung(game, en, M, that) {
  const o = game.state.ol, B = o.bang, A = actState(o); if (!M && !banThat().length) return false; const D = taoD({ n: B.n, e: B.em || 0, g: B.gid || '' }, en, 0, 0); D.that = that ? 1 : 0;
  const r = moTran(game, D, M); if (r) { if (A.war < DAILY.war) A.war++; else D.het = 1; save(game.state); } return true;
}
KIN.__olWarX = warChung;
function luat(game, D) {
  const feed = (s, col) => W0.feed(D, s, col), ten = q => q === D.T.me ? 'Ngươi' : q.n, mau = team => team === D.team ? '#ff9a8a' : '#9fd8ff';
  return {
    pvK: 1.05, mm: 4, phe2: 1, do: () => null, thu: (a, b) => a.team !== b.team, he: () => 1, suc: l => l.pw, gay: l => D.that || D.doi ? 1 : l.team ? 1 : 0.7,
    mau: l => l.team === D.team ? '#bff0c0' : '#ff9a8a', cham: l => l.team === D.team ? '#7fe08a' : '#ff6a5a',
    dich(l) { if (now() < (l.dw || 0)) return [l.x + rand(-70, 70), l.y + rand(-40, 40)]; let b = null, bs = 1e9; for (const f of D.fl) { const mine = l.team ? -f.oA : f.oA, sc = Math.hypot(f.x - l.x, f.y - l.y) / 900 + (mine > 0 ? 0.95 : 0) + Math.random() * 0.9 + (f.i === l.i % 3 ? -0.45 : 0); if (sc < bs) { bs = sc; b = f; } } return [b.x + rand(-90, 90), b.y + rand(-50, 50)]; },
    den(l) { l.dw = now() + rand(1800, 3600); }, hoi(l) { const h = WB[l.team]; l.x = h[0] + rand(-110, 110); l.y = h[1] + rand(-100, 100); l.dw = 0; }, tin: feed,
    ha(l, by, src) { l.rt = 6; D.xs[1 - l.team] += 5; if (by === D.T.me) D.me.k++; feed(`${by ? ten(by) : (src && src.n) || 'Phe địch'} hạ ${l.n}`, mau(l.team)); },
    haNg(g, by) { D.xs[1 - g.team] += 5; if (by === D.T.me) D.me.k++; feed(`${by ? ten(by) : 'Phe địch'} hạ ${g.n}`, mau(g.team)); },
  };
}
function lapQuan(game, D, ng) {
  if (!coBot()) return [];
  const o = game.state.ol, B = o.bang || {}, L = [], used = new Set(), cls = new Set(), dem = [0, 0]; for (const [id, t] of ng) { dem[t]++; const p = peer(id); if (p) cls.add(p.i.c); } cls.add(o.cls); const okc = c => cls.has(c) || (cls.size < 4 && !!cls.add(c));   // tối đa 4 hệ trên sân: có thể có bạn dùng điện thoại
  const lay = (team, src, pw) => { let n = NB - dem[team], j = 0; while (n > 0 && j < 500) { const id = src(j++); if (id == null || used.has(id) || !okc(nameOf(id).cls)) continue; used.add(id); const h = botAt(id, o.lv); L.push([id, clamp(h.lv - o.lv, -4, 2), pw, team, L.length]); n--; } };
  const mem = (B.mem || []).slice(); lay(0, j => mem.length ? mem.shift() : 600 + j, 100); lay(1, j => D.en.id != null && j < 20 ? 700 + D.en.id * 20 + j : 1000 + j, D.that ? 100 : 112); return L;
}
KIEU.war = {
  ten: 'Bang chiến', lv: 20, sids: [SID], loi: d => d.that ? ` với ${chu((((MINH() || {}).gid === (d.en || {}).g ? d.ta : d.en) || {}).n, 20)}` : ` · phe ${chu(d.ta && d.ta.n, 20)}`, gui: D => ({ ta: D.ta, en: { n: D.en.n, e: D.en.e, g: D.en.g || '' }, that: D.that ? 1 : 0 }),
  tuNhan: (game, from, d) => { const q = KIN.__olWarHen; return !!(d.that && q && q.from === from && now() - q.t < 45000); },   // chính mình vừa nhận chiến thư: vào luôn, khỏi hỏi lần nữa
  choMoi: (game, from, d) => { const B = game.state.ol.bang, p = peer(from); return !!(B && B.gid && p && d.that && ((d.ta && d.ta.g === B.gid) || (d.en && d.en.g === B.gid))); },
  mo(game, d) { const o = game.state.ol, A = actState(o), ta = bg(d.ta, 'Phe ta'), en = bg(d.en, 'Phe địch'), kia = d.that && o.bang && o.bang.gid && o.bang.gid === en.g, D = taoD(kia ? en : ta, kia ? ta : en, kia ? 1 : 0, 0); D.that = d.that ? 1 : 0; if (A.war < DAILY.war) A.war++; else D.het = 1; return D; },
  lap(game, D, ds) { const ng = ds.map((id, i) => { const p = i ? peer(id) : null; return [id, D.that && p && p.i.gid && p.i.gid === D.en.g ? 1 : 0]; }); return { ng, l: lapQuan(game, D, ng) }; },
  nhap(game, D, q) { D.team = D.T.me.team; const lv = game.state.ol.lv; for (const [id, dl, pw, team, i] of q.l) { const z = nameOf(id), h = WB[team], a = i / 10 * 6.283; D.T.them({ id, n: z.n, cls: z.cls, lv: clamp(lv + dl, 10, 100), pw: pw / 100 }, team, SID, h[0] + Math.cos(a) * 140, h[1] + Math.sin(a) * 115); } WARX.ve(game, D); banner(D, 'BANG CHIẾN', `${D.ta.n}  ⚔  ${D.en.n}`, '#ffd76a', 3.4); bus.emit('sfx', 'boss'); },
  chup: D => ({ x: D.xs.map(v => Math.round(v * 10) / 10), f: D.fl.map(f => [f.oA, Math.round(f.cA * 100) / 100]) }),
  nhanChup(game, D, q) { if (Array.isArray(q.x)) D.xs = [0, 1].map(i => clamp(+q.x[i] || 0, 0, 999)); if (Array.isArray(q.f)) D.fl.forEach((f, i) => { const v = q.f[i]; if (Array.isArray(v)) { f.oA = Math.sign(v[0]); f.cA = clamp(+v[1] || 0, -1, 1); } }); },
  nhan() {}, het(game, D, d) { WARX.end(game, D, (d.w ? 1 : 0) === D.team); },
};
const WARX = {
  start(game, D) { const p = game.player, o = game.state.ol; D.fl = [0, 1, 2].map(i => Object.assign(new Flag(D, i), { oA: 0, cA: 0 })); D.props = [...D.fl]; D.T = new TranX(luat(game, D), { team: D.team, n: o.nm || 'Ngươi', lv: o.lv }, { T0: 12, maxP: 3, cap: gfx.touch || gfx.low ? 10 : 16 }, D); p.hp = p.maxHp; p.qi = p.maxQi; this.ve(game, D); },
  ve(game, D) { const p = game.player, h = WB[D.team], i = D.ds ? Math.max(0, D.ds.indexOf(D.T && D.T.mine)) : 0; p.x = h[0] + (i ? Math.cos(i * 1.7) * 76 : 0); p.y = h[1] + (i ? Math.sin(i * 1.7) * 46 : 0); p.dir = D.team ? 2 : 6; if (game.scene.snap) game.scene.snap(p); },
  tick(game, D, dt, p) {
    if (choTran(game, D, dt)) return; const T = D.T, c = laChu(D), sg = D.team ? -1 : 1; if (D.cd > 0) { D.cd -= dt; T.tick(game, 0); if (D.cd <= 0) { banner(D, 'XUẤT KÍCH!', 'Đứng trong vòng để chiếm linh kỳ', '#9fe6ff', 1.6); bus.emit('sfx', 'boss'); } return; }
    { const v = vangDoi(D, dt); if (v === 1) return huyTran(game, D, 'Bang kia đã rời hết, trận hủy.'); if (v) { toast('Bang kia đã bỏ trận.', true); return this.end(game, D, true); } }
    D.t -= dt; T.tick(game, dt); const E = []; if (!p.dead) E.push([p.x, p.y, D.team]); for (const l of T.L) if (!l.st) E.push([l.e ? l.e.x : l.x, l.e ? l.e.y : l.y, l.team]); for (const g of T.NG) if (!g.st && !g.roi && g.r) E.push([g.x, g.y, g.team]);
    for (const f of D.fl) { const n = [0, 0]; for (const [x, y, t] of E) if (Math.hypot(x - f.x, (y - f.y) * 1.8) < f.r) n[t]++; const v = Math.sign(n[0] - n[1]) * Math.min(3, Math.abs(n[0] - n[1])) * 0.22; if (n[0] && n[1] ? Math.abs(n[0] - n[1]) > 1 : n[0] || n[1]) f.cA = clamp(f.cA + v * dt, -1, 1); else if (!n[0] && !n[1]) f.cA += Math.sign(f.oA - f.cA) * Math.min(Math.abs(f.oA - f.cA), 0.12 * dt);
      f.oA = f.cA >= 1 ? 1 : f.cA <= -1 ? -1 : f.oA > 0 && f.cA <= 0 ? 0 : f.oA < 0 && f.cA >= 0 ? 0 : f.oA; f.cap = f.cA * sg; const own = f.oA * sg; if (own !== f.own) { if (own) { W0.feed(D, `${own > 0 ? D.ta.n : D.en.n} chiếm linh kỳ ${KY[f.i]}`, own > 0 ? '#9fd8ff' : '#ff9a8a'); bus.emit('sfx', own > 0 ? 'ding' : 'hurt'); if (own > 0 && !p.dead && Math.hypot(p.x - f.x, (p.y - f.y) * 1.8) < f.r) D.me.c++; } f.own = own; } if (f.oA > 0) D.xs[0] += dt; if (f.oA < 0) D.xs[1] += dt; }
    D.sc = sg > 0 ? D.xs : [D.xs[1], D.xs[0]];
    if (p.dead) { if (!D.pd) { D.pd = 6; D.me.d++; D.xs[1 - D.team] += 5; const by = p._by, l = by && by.l; W0.feed(D, `${l ? l.n : (by && by.n) || 'Phe địch'} hạ ngươi`, '#ff9a8a'); T.baoGuc(l, by && by.n); } D.pd -= dt; if (D.pd <= 0) { D.pd = 0; raise(game, 1); this.ve(game, D); } }
    if (c && (D.t <= 0 || D.xs[0] >= WMAX || D.xs[1] >= WMAX)) { const w = D.xs[0] >= D.xs[1] ? 0 : 1; baoHet(D, { w }); this.end(game, D, w === D.team); } else if (!c && D.t < -5) this.end(game, D, D.sc[0] >= D.sc[1]);
  },
  end(game, D, win) {
    if (D.done) return; if (D.het) toast('Hôm nay đã nhận đủ thưởng bang chiến, trận này là đi giúp bạn.', false); const B = game.state.ol.bang, W = B ? { w: 0, l: 0, ...(B.war || {}) } : null; W0.end.call(W0, game, D, win); if (!W || !B.war) return;
    // sổ thắng bại của bang ghi một lần cho mỗi trận: người đứng đầu danh sách của phe ghi · đi giúp bang khác thì không ghi vào bang mình
    const cung = !D.ta.g || !B.gid || D.ta.g === B.gid, dau = D.ds.find(id => id === D.T.mine || ((D.T.ng.get(id) || {}).team === D.team && !(D.T.ng.get(id) || {}).roi && ((peer(id) || { i: {} }).i.gid || '') === (B.gid || ''))); if (!cung) B.war = W; else if (dau !== D.T.mine) { B.war.w = W.w; B.war.l = W.l; }
  },
};
MODE.war = { ...W0,
  start(game, D) { return D.phong ? WARX.start(game, D) : W0.start.call(this, game, D); }, tick(game, D, dt, p) { return D.phong ? WARX.tick(game, D, dt, p) : W0.tick.call(this, game, D, dt, p); },
  dead(game, D, e, src) { if (!D.phong) return W0.dead.call(this, game, D, e, src); if (e.l && D.T) D.T.nga(e, src); }, end(game, D, win) { return D.phong ? WARX.end(game, D, win) : W0.end.call(this, game, D, win); } };
