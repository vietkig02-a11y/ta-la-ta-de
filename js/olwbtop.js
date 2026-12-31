// ============================================================
// TOP SÁT THƯƠNG LÊN YÊU ĐẾ THẾ GIỚI (bản Online)
//  · Mỗi máy tự cộng phần máu mình đánh mất của con trùm (cất vào o.wbg, tải lại trang hay bỏ đi rồi quay lại vẫn còn), ba giây báo cho người quanh đó một lần (tin wg)
//  · Trùm gục: chờ 1,6 giây cho mọi máy báo lần cuối rồi xếp hạng. Người đứng đầu còn trên mạng nhận quà top 1; ở bản đồ khác thì máy vừa kết liễu gửi tin wt sang
//  · Ai góp từ 1,5% máu cũng có quà tham chiến. Người ra đòn cuối vẫn nhận đống đồ rơi như trước (olboss.js)
// ============================================================
import { KIN } from './hk.js?v=742025';
import { bus } from './core.js?v=742025';
import { note } from './ui.js?v=742025';
import { askBox, loanTin } from './olbao.js?v=742025';
import { HX } from './olx.js?v=742025';
import { maxGoc } from './oldt.js?v=742025';
import { txt, INK } from './olui.js?v=742025';
import { cell } from './olart.js?v=742025';
import { save } from './quest.js?v=742025';
import { NET, netOn, onNet, toHere, toOne, peer } from './olnet.js?v=742025';

const G = () => KIN.__tldGame, now = () => performance.now(), OL = () => ((G() || {}).state || {}).ol, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pc = v => (Math.round(v * 1000) / 10).toLocaleString('vi-VN') + '%';
export const GOP = 0.015;   // góp từ chừng này máu thì có quà tham chiến, và mới được xét top 1
const T = new Map();   // người khác: mã → { n, s, k, L, t }
let guiT = 0, guiS = -1, CHO = null;
const cuaToi = (o, k) => { const L = (o.bt || {})[k] || 0, w = o.wbg; return w && w.k === k && w.L === L ? w : (o.wbg = { k, L, s: 0 }); };
// online.js gọi mỗi khi mình làm trùm mất máu
KIN.__olWbDmg = (e, n) => { const o = OL(); if (!o || !e || !e._key || e._lord || e.olKind !== 'world' || !(n > 0)) return; const w = cuaToi(o, e._key); w.s = Math.min(1, w.s + n / Math.max(1, maxGoc(e))); };
const bao = o => { const w = o.wbg; if (!w || !(w.s > 0) || !netOn()) return; guiS = w.s; toHere('wg', [w.k, w.L, Math.round(w.s * 1e5) / 1e5]); };
onNet('wg', ({ from, d, p }) => { if (!Array.isArray(d) || !Number.isFinite(d[2])) return; T.set(from, { n: p.i.n, k: String(d[0]).slice(0, 40), L: +d[1] || 0, s: clamp(+d[2], 0, 1), t: now() }); });
// bảng xếp hạng của con trùm k, đời L
export function hang(k, L) { const o = OL(), R = [], w = o && o.wbg; if (w && w.k === k && w.L === L && w.s > 0) R.push({ id: (NET.ph && NET.ph.id) || 'toi', n: o.nm || 'Ngươi', s: w.s, me: 1 }); for (const [id, q] of T) if (q.k === k && q.L === L && q.s > 0) R.push({ id, n: q.n, s: q.s }); return R.sort((a, b) => b.s - a.s || (a.id < b.id ? -1 : 1)); }
KIN.__olWbHang = e => { const o = OL(); return o && e && e._key ? hang(e._key, (o.bt || {})[e._key] || 0) : []; };

// ---------- quà ----------
const thuong = (game, R) => KIN.__olThuong ? KIN.__olThuong(game, R) : [];
function quaTop1(game, k, L, s, ten) {
  const o = game.state.ol, dau = `${k}|${L}`; if (o.wbTop === dau) return; o.wbTop = dau; const cao = Math.random() < 0.35; o.tt = (o.tt || 0) + 8;
  const Q = thuong(game, { stone: 40, items: { vebuon: 2, dbl: 2, vbr: 1, bua_bh: 1 }, gems: 3, gemL: o.lv >= 60 ? 4 : 3, gear: [cao ? 5 : 4] }); bus.emit('sfx', 'nhat_hiem'); save(game.state);
  loanTin(`【Toàn server】 ${o.nm || 'Một đạo hữu'} đứng đầu sát thương lên Yêu Đế ${ten} (${pc(s)} máu), nhận trọn quà top 1!`, '#ffd76a');
  askBox({ title: 'Top 1 sát thương', icon: (c, x, y, z) => cell(c, 'olu_ruong', 4, 2, 1, x + z / 2, y + z / 2, z * 1.25), lines: [[`Ngươi đánh mất ${pc(s)} máu của ${ten}, nhiều nhất trong trận này.`, '#ffe9b0', true], ['+8 tiên thạch', '#7fd8ff'], ...Q.slice(0, 9)], btn: 'Nhận', no: 'Đóng', fn: () => {} });
}
function quaTham(game, s, ten) {
  const o = game.state.ol, L = o.lv || 1, m = Math.random(), Q = thuong(game, { stone: Math.round(8 + L / 8 + s * 60), gems: s > 0.12 ? 2 : 1, gemL: L >= 60 ? 3 : 2, gear: [Math.random() < 0.45 ? 3 : 2], items: { ...(s > 0.05 ? { dbl: 1 } : {}), ...(m < 0.18 ? { vebuon: 1 } : {}), ...(Math.random() < 0.3 ? { da_mm: 1 } : {}) } });
  note(`Quà tham chiến ${ten} (góp ${pc(s)} máu): ${Q.map(q => String(q[0]).replace(/^\+/, '')).join(' · ')}`, [255, 215, 120]);
}
bus.on('enemy_dead', ({ e }) => {
  const game = G(), o = OL(); if (!game || !o || !e || e._wbt || e.olKind !== 'world' || !e._key || e._lord) return; e._wbt = 1;
  const w = o.wbg, k = e._key, L = w && w.k === k ? w.L : -1, ten = String(e.olName || 'Yêu Đế').replace(/^【.*?】| · Cấp.*$/g, ''); if (L < 0 && !T.size) return; bao(o);
  if (w && w.k === k && w.s >= GOP) quaTham(game, w.s, ten); CHO = { k, L: L >= 0 ? L : ([...T.values()].find(q => q.k === k) || {}).L, t: now() + 1600, ten, cuoi: !!e._lastMe || !netOn() || !e._doiChet };
});
onNet('wt', ({ d, game }) => { const o = OL(); if (!game || !o || !Array.isArray(d)) return; const w = o.wbg; if (w && w.k === d[0] && w.L === d[1] && w.s >= GOP) quaTop1(game, w.k, w.L, w.s, String(d[2] || 'Yêu Đế').slice(0, 30)); });
HX.tick.push((game, dt) => {
  const o = OL(); if (!o) return; if ((guiT -= dt) <= 0) { guiT = 3; const R = game._olb, q = R && R.S && R.S[0], w = o.wbg; if (q && q.kind === 'world' && w && w.k.startsWith(game.scene.id + '~') && Math.abs(w.s - guiS) > 1e-4) bao(o); }
  if (!CHO || now() < CHO.t) return; const C = CHO; CHO = null; const top = hang(C.k, C.L).filter(q => q.s >= GOP).find(q => q.me || peer(q.id)); T.clear(); guiS = -1; if (!top) return;
  if (top.me) quaTop1(game, C.k, C.L, top.s, C.ten); else if (C.cuoi && peer(top.id).i.s !== (NET.ph && NET.ph.s)) toOne(top.id, 'wt', [C.k, C.L, C.ten]);
});
// dòng xếp hạng dưới thanh máu của Yêu Đế
export function veHang(ctx, e, x, y, w) { const R = KIN.__olWbHang(e).slice(0, 3); if (!R.length) return; txt(ctx, 'Sát thương:  ' + R.map((q, i) => `${i + 1}. ${q.me ? 'ngươi' : q.n} ${pc(q.s)}`).join('   '), x + w / 2, y, 13, R[0].me ? '#ffe28a' : INK, { align: 'center', bold: true, stroke: 4, max: w }); }
