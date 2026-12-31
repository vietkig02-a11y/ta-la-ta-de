// ============================================================
// ĐẠO LỮ (bản Online): kết duyên với người chơi thật · bật bot (olcfg.js) thì có thêm đạo hữu máy. Tắt bot: ai đang có đạo lữ là máy thì duyên tự tan, đồ trong rương đôi về túi, tiền nhẫn trả lại (boMay)
//  · Ba điều kiện để thành thân: ở bên nhau đủ 48 giờ (cùng tổ đội, cùng bản đồ) · cùng vượt Uyên Ương Tình Cốc 3 lần (oltinh.js) · cặp nhẫn đính hôn mua bằng tiên thạch
//  · Sau hôn lễ: nhẫn đính hôn hóa Nhẫn Tình Nhân Thiên phẩm (khóa, theo cấp lúc cưới, không lên theo cấp) · dịch chuyển tới chỗ nhau · cùng tổ đội +10% kinh nghiệm · rương đôi hai người cùng dùng
//  · Người thật: mỗi máy giữ một bản, gặp nhau thì lấy số lớn hơn. Rương đôi: danh sách món có mã riêng, món đã lấy được ghi lại nên không thể lấy hai lần
//  o.dl = { id, b: số đạo hữu máy, n, cls, br, lv, t: giây bên nhau, pb: lần vượt, nhan: đã có cặp nhẫn, ok: giờ thành thân, di: đang đi cùng, kho, xk }
// ============================================================
import { gioSv } from './olgio.js?v=703103';
import { KIN } from './hk.js?v=703103';
import { W, H, bus, gfx, input } from './core.js?v=703103';
import { addText, addFx, drawAura } from './combat.js?v=703103';
import { ui, button, toast, note, portrait } from './ui.js?v=703103';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=703103';
import { save } from './quest.js?v=703103';
import { HX } from './olx.js?v=703103';
import { cell, art, cover } from './olart.js?v=703103';
import { OL_CLASSES, OL_CLASS_IDS, OL_MAPS, OL_SAFE } from './oldata.js?v=703103';
import { ogState, ogMake, ogIcon, ogName, ogTierOfLv, ogReq, ogBagMax } from './olgear.js?v=703103';
import { Hero, botAt, botFit, botLv, nameOf, teamOf, teamToggle, laNam } from './olbot.js?v=703103';
import { NET, onNet, toOne, toFast, toAll, moi, peer, peers, isMate, phong, myId, netOn, noiO } from './olnet.js?v=703103';
import { hangCua, hKey, hTen, hCol, hIcon, hLay, hNhan, hSach, choTrong, NHOM } from './olhang.js?v=703103';
import { quaMuc } from './olnhan.js?v=703103';
import { askLine } from './olnhap.js?v=703103';
import { askBox, serverNews } from './olbao.js?v=703103';
import { walkable } from './olnav.js?v=703103';
import { skBuff } from './olskfx.js?v=703103';
import { olRefresh } from './online.js?v=703103';
import { themNpc } from './olnpcm.js?v=703103';
import { moThe } from './olthe.js?v=703103';
import { setKhu } from './olcity.js?v=703103';
import { OL_BOT } from './olcfg.js?v=703103';

const sang = c => c.map(v => Math.round(v + (255 - v) * 0.5)), G = () => KIN.__tldGame, now = () => performance.now(), fmt = n => Math.round(n).toLocaleString('vi-VN'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rgb = c => `rgb(${c.join(',')})`, rid = () => Math.random().toString(36).slice(2, 9);
export const YEN = { gio: 48 * 3600, pb: 3, nhan: 299, exp: 0.1, o: 60, lv: 20 };
export const dlOf = o => o && o.dl || null;
export const cuoiRoi = o => !!(o && o.dl && o.dl.ok);
const that = d => d && !d.b, st0 = () => { const g = G(); return g && g.state && g.state.ol ? g : null; };
// đang ở bên nhau: người thật cùng đội và cùng chỗ đứng · đạo hữu máy đang đi cùng
const ben = game => { const d = dlOf(game.state.ol); if (!d) return false; if (d.b) return !!(BAN.a && !BAN.a.dead) || !!(game._inst && game._inst.kind === 'tinh') || !!(OL_SAFE[game.scene.id] && d.di); const p = peer(d.id); return !!p && isMate(d.id) && p.i.s === NET.ph.s; };
export const cungDoi = o => { const d = dlOf(o); return !!d && (d.b ? !!d.di : isMate(d.id) && !!peer(d.id)); };
KIN.__olYenExp = o => cuoiRoi(o) && cungDoi(o) ? YEN.exp : 0;
KIN.__olCuoi = o => cuoiRoi(o);

// ---------- KẾT DUYÊN ----------
const moiDl = q => ({ id: q.id, ...(q.b ? { b: q.b } : {}), n: q.n, cls: q.cls, br: q.br || 'p', lv: q.lv, t: 0, pb: 0, nhan: 0, ok: 0, di: 1, at: gioSv() });
export function ketDuyen(game, q) {
  const o = game.state.ol; if (o.lv < YEN.lv) return toast(`Cấp ${YEN.lv} mới kết duyên được.`, false); if (o.dl) return toast(`Ngươi đã có duyên với ${o.dl.n}.`, false); if (!khacGioi(o.cls, q.cls)) return toast('Đạo lữ chỉ kết giữa nam và nữ.', false); if (q.b) { o.dl = moiDl(q); ui.panel = 'olyen'; toast(`${q.n} mỉm cười nhận lời.`, true); bus.emit('sfx', 'upgrade'); save(game.state); return; }
  toOne(q.id, 'yc', 0, () => toast('Người đó không còn trên mạng.', false)); toast(`Đã ngỏ lời với ${q.n}, chờ hồi đáp.`, true);
}
export const khacGioi = (a, b) => laNam(a) !== laNam(b);   // nam: Tạ Diệm, Cơ Vân Đạo · nữ: bốn người còn lại
const loi = i => ({ id: i.id, n: i.i.n, cls: i.i.c, br: i.i.br, lv: i.i.lv });
onNet('yc', ({ from, p, game }) => { const o = game.state.ol; if (o.dl || o.lv < YEN.lv) return toOne(from, 'yk0', o.dl ? 'đã có đạo lữ' : `chưa đủ cấp ${YEN.lv}`); if (!khacGioi(o.cls, p.i.c)) return toOne(from, 'yk0', 'cùng giới với ngươi, không kết duyên được'); moi({ k: 'yen', from, col: '#ff9ab8', s: `${p.i.n} ngỏ lời kết duyên`, ok: () => { if (o.dl) return; o.dl = moiDl(loi(p)); toOne(from, 'yo', 0); ui.panel = 'olyen'; save(game.state); bus.emit('sfx', 'upgrade'); }, no: () => toOne(from, 'yk0', 'xin giữ tình bằng hữu') }); });
onNet('yk0', ({ d, p }) => toast(`${p.i.n} ${String(d).slice(0, 40)}.`, false));
onNet('yo', ({ p, game }) => { const o = game.state.ol; if (o.dl) return; o.dl = moiDl(loi(p)); note(`${p.i.n} đã nhận lời kết duyên`, [255, 176, 200]); bus.emit('sfx', 'upgrade'); ui.panel = 'olyen'; save(game.state); });
function chia(game) {
  const o = game.state.ol, d = o.dl; if (!d) return; if (d.b && (d.kho || []).length > choTrong(game.state)) return toast('Dọn hành trang trước: đồ trong rương đôi sẽ trả về túi.', false); if (that(d) && (d.kho || []).some(q => q.by === myId())) return toast('Lấy hết đồ của ngươi trong rương đôi ra trước đã.', false);
  askBox({ title: d.ok ? 'Đoạn duyên' : 'Thôi duyên', lines: [d.ok ? `Hôn ước với ${d.n} chấm dứt, nhẫn tình nhân hóa thành tro.` : `Duyên với ${d.n} dừng ở đây.`, 'Thời gian bên nhau và số lần vượt Tình Cốc cũng mất.'], btn: 'Đoạn duyên', no: 'Giữ lại', fn: () => { if (that(d)) toOne(d.id, 'yx', 0); xoa(game); } });
}
function xoa(game) { const o = game.state.ol, d = o.dl; if (!d) return; delete o.dl; for (const q of d.b && Array.isArray(d.kho) ? d.kho : []) if (q && q.h) hNhan(game, q.h); const g = ogState(game.state); for (const it of g.bag.filter(b => b.v === 'tn')) { for (const s in g.on) if (g.on[s] === it.uid) delete g.on[s]; if (g.on2) for (const s in g.on2) if (g.on2[s] === it.uid) delete g.on2[s]; } g.bag = g.bag.filter(b => b.v !== 'tn'); if (that(d) && phong()) phong().unwatch('yen/' + khoa(d)); if (BAN.a) thoi(game); olRefresh(game); save(game.state); ui.panel = null; note(`Đoạn duyên với ${d.n}`, [200, 180, 180]); }
// bot đã tắt mà đạo lữ là đạo hữu máy
function boMay(game) { const o = game.state.ol, d = o.dl, tr = d.nhan ? YEN.nhan : 0; xoa(game); if (tr) { o.tt = (o.tt || 0) + tr; save(game.state); } note(`${d.n} đã rời giang hồ, duyên này dừng ở đây${(d.kho || []).length ? '. Đồ trong rương đôi đã về túi' : ''}${tr ? `. Trả lại ${tr} tiên thạch tiền nhẫn` : ''}.`, [255, 176, 200]); }
onNet('yx', ({ from, game }) => { const d = dlOf(game.state.ol); if (d && d.id === from) { toast(`${d.n} đã đoạn duyên.`, false); xoa(game); } });

// ---------- NHẪN ĐÍNH HÔN · HÔN LỄ ----------
function muaNhan(game) { const o = game.state.ol, d = o.dl; if (!d || d.nhan) return; if (o.tt < YEN.nhan) return toast(`Cặp nhẫn đính hôn giá ${YEN.nhan} tiên thạch, ngươi có ${fmt(o.tt)}.`, false); o.tt -= YEN.nhan; d.nhan = 1; if (that(d)) toOne(d.id, 'yr', 0); note('Đã mua cặp nhẫn đính hôn', [255, 190, 210]); bus.emit('sfx', 'upgrade'); save(game.state); }
onNet('yr', ({ from, game, p }) => { const d = dlOf(game.state.ol); if (d && d.id === from && !d.nhan) { d.nhan = 1; note(`${p.i.n} trao cho ngươi một chiếc nhẫn đính hôn`, [255, 190, 210]); save(game.state); } });
export const duDk = d => !!d && d.t >= YEN.gio && d.pb >= YEN.pb && !!d.nhan;
function cauHon(game) { const d = dlOf(game.state.ol); if (!duDk(d) || d.ok) return; if (d.b) return cuoi(game); if (!peer(d.id)) return toast(`${d.n} đang không trên mạng.`, false); toOne(d.id, 'yw', 0); toast(`Đã trao nhẫn, chờ ${d.n} gật đầu.`, true); }
onNet('yw', ({ from, game, p }) => { art(HYA()); const d = dlOf(game.state.ol); if (!d || d.id !== from || d.ok) return; if (!duDk(d)) return toOne(from, 'yk0', 'chưa đủ ba điều kiện'); moi({ k: 'yen', from, col: '#ff9ab8', s: `${p.i.n} cầu hôn, thành thân nhé?`, ok: () => { toOne(from, 'yv', 0); cuoi(game); }, no: () => toOne(from, 'yk0', 'xin thêm thời gian') }); });
onNet('yv', ({ from, game }) => { const d = dlOf(game.state.ol); if (d && d.id === from && !d.ok) cuoi(game); });
export function nhanTinh(st) { const o = st.ol, t = Math.max(1, Math.min(10, ogTierOfLv(o.lv))), it = ogMake(st, 'nhan', ogReq(t, 'nhan') <= o.lv ? t : Math.max(1, t - 1), 5, { cls: o.cls, v: 'tn', bd: 1 }); it.bd = 1; it.lock = 1; it.tn = o.dl ? o.dl.n : ''; return it; }
function cuoi(game) {
  const st = game.state, o = st.ol, d = o.dl; if (!d || d.ok) return; d.ok = gioSv(); const it = nhanTinh(st), g = ogState(st); it.uid = g.seq++; g.bag.push(it); o.ach.cuoi = (o.ach.cuoi || 0) + 1; olRefresh(game); LE.t = 0; LE.n = d.n; ui.panel = null; bus.emit('sfx', 'thang'); note(`Nhận ${ogName(it)} · Thiên phẩm, cấp ${ogReq(it.t, 'nhan')}`, [255, 120, 150]);
  const s = `Chúc mừng ${o.nm || 'một đạo hữu'} và ${d.n} kết thành đạo lữ!`; serverNews(s, { col: '#ffb0c8' }); if (!d.b && myId() < d.id || d.b) toAll('n', { s, col: '#ffb0c8' }); save(st);
}
const LE = { t: 9, n: '' }, HYA = () => gfx.touch || gfx.low ? 'pfx/m16_hy' : 'pfx/pfx_x16_hy';

// ---------- THỜI GIAN BÊN NHAU ----------
let ghi = 0, gui = 0;
function tick(game, dt) {
  const o = game.state.ol, d = dlOf(o); LE.t += dt; if (!OL_BOT && d && d.b) { if (!game._inst && game.mode === 'play' && game.player) boMay(game); return; } ban(game, dt); if (!d) return; if (that(d)) khoTheo(d); if (!ben(game) || (game.player && game.player.dead)) return; const t0 = d.t; d.t += dt; if (!d.ok && t0 < YEN.gio && d.t >= YEN.gio) { note(`Đã ở bên ${d.n} đủ 48 giờ`, [255, 176, 200]); bus.emit('sfx', 'upgrade'); }
  if ((ghi -= dt) <= 0) { ghi = 60; save(game.state); } if (that(d) && (gui -= dt) <= 0) { gui = 20; toFast(d.id, 'yt', [Math.round(d.t), d.pb, d.nhan ? 1 : 0, d.ok ? 1 : 0]); }
}
onNet('yt', ({ from, d: v, game, p }) => { const d = dlOf(game.state.ol); if (!d || d.id !== from || !Array.isArray(v)) return; d.t = Math.max(d.t, Math.min(1e8, +v[0] || 0)); d.pb = Math.max(d.pb, Math.min(999, v[1] | 0)); if (v[2]) d.nhan = 1; d.n = p.i.n; d.lv = p.i.lv; d.cls = p.i.c; d.br = p.i.br; });
bus.on('ol_peer', p => { const g = st0(), d = g && dlOf(g.state.ol); if (d && d.id === p.id) { note(`Đạo lữ ${d.n} vừa vào giang hồ`, [255, 176, 200]); guiKho(d); } });

// ---------- ĐẠO HỮU MÁY ĐI CÙNG NGOÀI BÃI SĂN ----------
export const BAN = { a: null, w: 1, sid: '' };
const thoi = game => { if (BAN.a) { game.allies = game.allies.filter(q => q !== BAN.a); BAN.a = null; } };
export const botDl = (o, d = o.dl) => { const q = botFit(d.b, clamp(o.lv, 1, 100), 0.85); d.lv = q.lv; return q; };
function ban(game, dt) {
  const o = game.state.ol, d = dlOf(o), p = game.player, sid = game.scene && game.scene.id, ok = d && d.b && d.di && p && !p.dead && sid && !game._inst && !game._dg && !game._kiep && !OL_SAFE[sid] && !game.scene.loading; if (BAN.sid !== sid) { BAN.sid = sid; BAN.a = null; BAN.w = 1.2; } if (!ok) { if (BAN.a && !(p && p.dead)) thoi(game); return; }
  if (BAN.a && !game.allies.includes(BAN.a)) BAN.a = null; if (!BAN.a) { if ((BAN.w -= dt) > 0) return; const x = p.x - 70, y = p.y + 16, a = new Hero(botDl(o), walkable(game.scene, x, y) ? x : p.x, walkable(game.scene, x, y) ? y : p.y, 'ally'); a.lite = true; a.dressed = !gfx.touch; a.dmgK = 0.3; a.sight = 430; a.yen = 1; game.allies.push(a); BAN.a = a; addFx('mist', a.x, a.y - 40, { life: 0.5 }); return; }
  const a = BAN.a, l = Math.hypot(p.x - a.x, p.y - a.y); a.goal = [p.x - (p.dir > 3 ? -64 : 64), p.y + 14, 34]; if (l > 620) { a.tg = null; a.sight = 1; a.speed = 330; if (l > 1100) { a.x = p.x - 60; a.y = p.y + 10; addFx('mist', a.x, a.y - 40, { life: 0.4 }); } } else if (l < 260) { a.sight = 430; a.speed = 250; } if (a.dead && a.deadT > 14) { a.dead = false; a.deadT = 0; a.hp = a.maxHp; a.x = p.x - 60; a.y = p.y + 10; }
}

// ---------- DỊCH CHUYỂN TỚI CHỖ NHAU ----------
let toiT = -1e9;
export function toi(game) {
  const o = game.state.ol, d = dlOf(o), p = game.player; if (!cuoiRoi(o)) return toast('Thành thân rồi mới dịch chuyển tới chỗ nhau được.', false); if (game._inst || game._dg || game._kiep || !p || p.dead) return toast('Lúc này không dịch chuyển được.', false); if (now() - toiT < 20000) return toast(`Chờ ${Math.ceil(20 - (now() - toiT) / 1000)} giây nữa.`, false);
  if (KIN.__olBuonChan && !d.b && KIN.__olBuonChan('*')) return; if (d.b) { toiT = now(); d.di = 1; BAN.w = 0; BAN.sid = game.scene.id; if (BAN.a) { BAN.a.x = p.x - 60; BAN.a.y = p.y + 10; } addFx('mist', p.x - 60, p.y - 30, { life: 0.6 }); toast(OL_SAFE[game.scene.id] ? `${d.n} sẽ theo ngươi ra bãi săn.` : `${d.n} đã tới bên ngươi.`, true); ui.panel = null; return; } const q = peer(d.id); if (!q) return toast(`${d.n} đang không trên mạng.`, false); toOne(d.id, 'yp', 0); toast(`Đang tìm chỗ của ${d.n}…`, true);
}
onNet('yp', ({ from, game }) => { const d = dlOf(game.state.ol), p = game.player; if (!d || d.id !== from) return; const no = !d.ok || game._inst || game._dg || game._kiep || !p; toOne(from, 'yq', no ? 0 : [game.scene.id, game.state.ol.khu || 1, Math.round(p.x), Math.round(p.y)]); });
onNet('yq', ({ from, game, d: v }) => {
  const d = dlOf(game.state.ol), p = game.player; if (!d || d.id !== from || !p) return; if (!Array.isArray(v)) return toast(`${d.n} đang ở phòng riêng, chưa tới được.`, false); if (!OL_MAPS[String(v[0]).replace('_boss', '')] && !OL_SAFE[v[0]] && !/^ol_/.test(v[0])) return; toiT = now(); ui.panel = null; addFx('mist', p.x, p.y - 40, { life: 0.6 });
  const den = () => { const g = G(), q = g.player, x = v[2] + 56, y = v[3] + 8; if (v[1] > 1 && (g.state.ol.khu || 1) !== v[1] && v[1] !== 2) setKhu(g, v[1]); q.x = walkable(g.scene, x, y) ? x : v[2]; q.y = walkable(g.scene, x, y) ? y : v[3]; if (g.scene.snap) g.scene.snap(q); q.invuln = 2; addFx('shock', q.x, q.y, { life: 0.6, R: 150, col: [255, 150, 190], world: true }); bus.emit('sfx', 'hoc_chieu'); };
  if (game.scene.id === v[0]) return den(); if (v[1] !== 2) game._khuToi = v[1]; KIN.__tldLoadScene(v[0], 'start'); let n = 0; const iv = setInterval(() => { const g = G(); if (++n > 80) return clearInterval(iv); if (g.scene && g.scene.id === v[0] && !g.scene.loading && g.mode === 'play') { clearInterval(iv); setTimeout(den, 200); } }, 200);
});

// ---------- RƯƠNG ĐÔI ----------
const khoa = d => { const a = [myId() || 'x', d.id].sort().join('-'); let h = 5381; for (const c of a + ':tinh') h = Math.imul(h, 33) ^ c.charCodeAt(0); return (h >>> 0).toString(36) + a.length; };
const khoOf = d => { d.kho = d.kho || []; d.xk = d.xk || []; return d; };
const trong = d => ({ L: khoOf(d).kho.map(q => ({ i: q.i, by: q.by, n: q.n, h: q.h.k === 'g' ? { k: 'g', it: { ...q.h.it, _m: undefined }, n: 1 } : q.h })), X: d.xk.slice(-200) });
function guiKho(d) { if (!that(d) || !d.ok) return; toOne(d.id, 'yh', trong(d)); if (phong()) phong().keep('yen/' + khoa(d), trong(d)); }
function gopKho(d, v) { if (!v || !Array.isArray(v.L)) return; khoOf(d); const X = new Set([...d.xk, ...(v.X || []).map(String)]), M = new Map(d.kho.map(q => [q.i, q])); for (const q of v.L.slice(0, YEN.o * 2)) { const i = String(q.i).slice(0, 16); if (X.has(i) || M.has(i)) continue; const h = hSach(q.h); if (h) M.set(i, { i, by: String(q.by).slice(0, 24), n: String(q.n || '').slice(0, 20), h }); } d.xk = [...X].slice(-300); d.kho = [...M.values()].filter(q => !X.has(q.i)); }
let theoK = ''; function khoTheo(d) { const P = phong(); if (!P || !d.ok) return; const k = P.id + khoa(d); if (theoK === k) return; theoK = k; P.watch('yen/' + khoa(d), v => { const g = st0(), q = g && dlOf(g.state.ol); if (q && that(q)) gopKho(q, v); }); }
onNet('yh', ({ from, d: v, game }) => { const d = dlOf(game.state.ol); if (d && d.id === from) gopKho(d, v); });
function cat(game, h) { const d = khoOf(dlOf(game.state.ol)); if (d.kho.length >= YEN.o) return toast(`Rương đôi chỉ chứa ${YEN.o} ô.`, false); const bo = n => { if (!(n >= 1)) return; const q = { ...h, n }; if (!hLay(game.state, q)) return toast('Món này không còn trong túi.', false); d.kho.push({ i: rid(), by: that(d) ? myId() : 'me', n: game.state.ol.nm || 'Ngươi', h: q }); guiKho(d); bus.emit('sfx', 'ding'); save(game.state); }; if (h.k === 'g' || h.n === 1) return bo(1); askLine({ title: `Cất mấy ${hTen({ ...h, n: 1 })}?`, def: String(h.n), max: 9, num: 1, ok: 'Cất' }, v => bo(clamp(Math.floor(+v || 0), 0, h.n))); }
const cho = new Map();
function lay(game, q) {
  const d = khoOf(dlOf(game.state.ol)); if (q.h.k === 'g' && choTrong(game.state) < 1) return toast('Hành trang đã đầy.', false); const qm = quaMuc(game.state.ol, [q.h]); if (qm) return toast(qm, false); if (d.xk.includes(q.i)) return; if (that(d) && peer(d.id)) { if (cho.has(q.i)) return; cho.set(q.i, 1); toOne(d.id, 'yl', q.i, () => cho.delete(q.i)); return; } nhanKho(game, q.i);
}
function nhanKho(game, i) { const d = khoOf(dlOf(game.state.ol)), q = d.kho.find(k => k.i === i); if (!q || d.xk.includes(i)) return; d.xk.push(i); d.kho = d.kho.filter(k => k.i !== i); hNhan(game, q.h); toast(`Lấy ${hTen(q.h)}`, true); guiKho(d); save(game.state); }
onNet('yl', ({ from, d: i, game }) => { const d = dlOf(game.state.ol); if (!d || d.id !== from) return; khoOf(d); i = String(i); const co = !d.xk.includes(i); if (co) { d.xk.push(i); d.kho = d.kho.filter(q => q.i !== i); save(game.state); } toOne(from, 'ym', [i, co ? 1 : 0]); });
onNet('ym', ({ from, d: v, game }) => { const d = dlOf(game.state.ol); if (!d || d.id !== from || !cho.has(v[0])) return; cho.delete(v[0]); if (v[1]) nhanKho(game, v[0]); else { khoOf(d).kho = d.kho.filter(q => q.i !== v[0]); d.xk.push(v[0]); toast('Đạo lữ vừa lấy món đó rồi.', false); } });

// ---------- BẢNG ĐẠO LỮ ----------
const ic = (ctx, i, x, y, s) => cell(ctx, 'olu_icmoi', 4, 4, i, x + s / 2, y + s / 2, s);
const hms = s => `${Math.floor(s / 3600)} giờ ${Math.floor(s % 3600 / 60)} phút`;
const box = (ctx, x, y, w, h, ok) => { ctx.fillStyle = 'rgba(20,8,14,0.72)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.strokeStyle = ok ? '#8fe6a0' : 'rgba(255,170,195,0.45)'; ctx.lineWidth = 1.6; ctx.stroke(); };
export function drawYen(ctx, game) {
  const w = 1160, h = 650, x = W / 2 - w / 2, y = H / 2 - h / 2, o = game.state.ol, d = dlOf(o); ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98, col: '#ff9ab8' }); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 12); ctx.clip(); cover(ctx, art('olu_bg_tinh'), x + 6, y + 6, w - 12, h - 12); ctx.fillStyle = 'rgba(16,6,14,0.45)'; ctx.fillRect(x, y, w, h); ctx.restore();
  txt(ctx, 'Đạo Lữ', x + 28, y + 44, 27, '#ffc0d2', { bold: true, stroke: 4 }); button(ctx, '✕', x + w - 52, y + 14, 36, 34, () => { ui.panel = null; }, { size: 14 }); if (d && d.ok && ui.yenTab === 'ruong') return ruong(ctx, game, d, x, y, w, h); if (!d) return tim(ctx, game, x, y, w, h);
  if (d.nhan && !d.ok) art(HYA());   // nạp sẵn hoạt cảnh hôn lễ
  // hai người, sợi tơ hồng nối giữa
  const on = d.b ? 1 : !!peer(d.id), cy = y + 190, a = x + 170, b = x + 440, C = OL_CLASSES[d.cls] || OL_CLASSES.tadiem; day(ctx, a + 62, cy, b - 62, cy, 1); for (const [c, X, nm, lv] of [[o.cls, a, o.nm || 'Ngươi', o.lv], [d.cls, b, d.n, d.lv]]) { portrait(ctx, c, X, cy, 128, 'diamond_ink'); txt(ctx, nm, X, cy + 92, 19, '#ffe9f0', { align: 'center', bold: true, stroke: 4, max: 230 }); txt(ctx, `${(OL_CLASSES[c] || C).name} · cấp ${lv}`, X, cy + 114, 13.5, rgb(sang((OL_CLASSES[c] || C).col)), { align: 'center', stroke: 3 }); } ic(ctx, d.ok ? 1 : 2, x + 305 - 34, cy - 34, 68);
  const gan = ben(game); txt(ctx, d.b ? (d.di ? 'đang đi cùng ngươi' : 'đang ở lại trong thành') : on ? gan ? '● đang ở bên nhau' : `● ${noiO((peer(d.id) || { i: {} }).i.s)}` : '○ không trên mạng', x + 305, cy + 142, 15, gan ? '#9fe68a' : INK, { align: 'center', stroke: 3 }); txt(ctx, d.ok ? `Thành thân ${new Date(d.ok).toLocaleDateString('vi-VN')} · bên nhau ${hms(d.t)}` : `Bên nhau ${hms(d.t)}`, x + 305, cy + 168, 15, '#ffd0dc', { align: 'center', stroke: 3 });
  const bt = d.b ? [[d.di ? 'Ở lại thành' : 'Gọi đi cùng', () => { d.di = d.di ? 0 : 1; save(game.state); }]] : [[isMate(d.id) ? 'Cùng tổ đội' : 'Mời tổ đội', () => { if (!isMate(d.id) && phong()) { const e = phong().invite(d.id); toast(e || `Đã mời ${d.n}.`, !e); } }]]; bt.push([d.ok ? 'Đoạn duyên' : 'Thôi duyên', () => chia(game)]); bt.forEach(([s, f], i) => button(ctx, s, x + 130 + i * 180, y + h - 74, 170, 40, f, { size: 14.5 }));
  const rx = x + 620, rw = w - 648;
  if (!d.ok) {
    txt(ctx, 'Ba điều để thành thân', rx, y + 92, 20, '#ffe2b0', { bold: true, stroke: 4 }); const K = [[12, d.t >= YEN.gio, 'Ở bên nhau đủ 48 giờ', d.b ? 'Tính khi đạo hữu đi cùng ngươi.' : 'Tính khi cùng tổ đội và đứng cùng bản đồ.', d.t / YEN.gio, `${hms(Math.min(d.t, YEN.gio))} / 48 giờ`], [2, d.pb >= YEN.pb, 'Vượt Uyên Ương Tình Cốc 3 lần', 'Hai người cùng vào, cùng ra.', d.pb / YEN.pb, `${Math.min(d.pb, YEN.pb)} / ${YEN.pb} lần`, 'Vào Tình Cốc', () => { if (KIN.__olTinh) KIN.__olTinh(game); }], [0, !!d.nhan, 'Cặp nhẫn đính hôn', 'Một người mua là đủ cho cả hai.', d.nhan ? 1 : 0, d.nhan ? 'đã có' : `${YEN.nhan} tiên thạch · đang có ${fmt(o.tt)}`, d.nhan ? null : `Mua · ${YEN.nhan} ✦`, () => muaNhan(game)]];
    K.forEach(([i, ok, s, sub, k, t, bn, f], j) => { const ry = y + 110 + j * 118; box(ctx, rx, ry, rw, 108, ok); ic(ctx, i, rx + 12, ry + 18, 70); txt(ctx, (ok ? '✔ ' : '') + s, rx + 96, ry + 32, 17.5, ok ? '#9fe68a' : '#ffe9f0', { bold: true, max: rw - 110 }); txt(ctx, sub, rx + 96, ry + 54, 13.5, DIM, { max: rw - 110 }); gbar(ctx, rx + 96, ry + 68, bn ? rw - 270 : rw - 116, 12, clamp(k, 0, 1), '#ff9ab8', '#8a2a4a'); txt(ctx, t, rx + 96, ry + 98, 13, INK); if (bn) button(ctx, bn, rx + rw - 158, ry + 58, 144, 40, f, { size: 14, primary: !ok }); });
    button(ctx, 'Thành thân', rx, y + 474, rw, 54, () => { if (!duDk(d)) return toast('Chưa đủ ba điều.', false); cauHon(game); }, { size: 21, primary: duDk(d) }); ['Thành thân xong: Nhẫn Tình Nhân Thiên phẩm, dịch chuyển tới chỗ nhau,', 'cùng tổ đội +10% kinh nghiệm, rương đôi 60 ô, danh hiệu Thần Tiên Quyến Lữ.'].forEach((s, i) => txt(ctx, s, rx + rw / 2, y + 556 + i * 22, 14, '#ffd0dc', { align: 'center', stroke: 3 })); return;
  }
  txt(ctx, 'Đã thành đạo lữ', rx, y + 92, 20, '#ffe2b0', { bold: true, stroke: 4 }); const g = ogState(game.state), nh = g.bag.find(b => b.v === 'tn'), V = [[1, nh ? ogName(nh) : 'Nhẫn Tình Nhân', nh ? `Thiên phẩm · cấp ${ogReq(nh.t, 'nhan')} · ${g.on.nhan === nh.uid ? 'đang đeo' : 'trong hành trang'}` : 'Nhẫn đã mất', 'Xem', () => nh && moThe(nh, { br: o.br || 'p', worn: [] })], [11, 'Dịch chuyển tới chỗ nhau', d.b ? 'Đạo hữu tới ngay bên ngươi, 20 giây một lần.' : 'Tới ngay cạnh đạo lữ, 20 giây một lần.', 'Tới', () => toi(game)], [2, 'Đồng tâm: +10% kinh nghiệm', cungDoi(o) ? 'Đang cùng tổ đội, đang được hưởng' : 'Vào chung tổ đội là được hưởng', null], [10, 'Rương đôi', `${(d.kho || []).length}/${YEN.o} ô · hai người cùng cất, cùng lấy`, 'Mở', () => { ui.yenTab = 'ruong'; ui.yenPg = 0; }], [14, 'Uyên Ương Tình Cốc', `Đã vượt ${d.pb} lần · mỗi ngày có thưởng`, 'Vào', () => { if (KIN.__olTinh) KIN.__olTinh(game); }]];
  V.forEach(([i, s, sub, bn, f], j) => { const ry = y + 108 + j * 98; box(ctx, rx, ry, rw, 90, j === 2 && cungDoi(o)); ic(ctx, i, rx + 12, ry + 11, 66); txt(ctx, s, rx + 92, ry + 36, 17.5, '#ffe9f0', { bold: true, max: rw - 210 }); txt(ctx, sub, rx + 92, ry + 62, 13.5, j === 2 && cungDoi(o) ? '#9fe68a' : DIM, { max: rw - 210 }); if (bn) button(ctx, bn, rx + rw - 108, ry + 24, 94, 42, f, { size: 15, primary: j === 1 }); });
}
function tim(ctx, game, x, y, w, h) {
  const o = game.state.ol, P = peers().filter(p => !p.i.dl && p.i.lv >= YEN.lv && khacGioi(o.cls, p.i.c)), so = Math.ceil(10 / OL_CLASS_IDS.filter(c => khacGioi(o.cls, c)).length); txt(ctx, 'Tìm người có duyên', x + 28, y + 92, 20, '#ffe2b0', { bold: true, stroke: 4 }); txt(ctx, OL_BOT ? `Nam kết với nữ, từ cấp ${YEN.lv}. Người chơi thật đang trên mạng hiện trước, dưới là đạo hữu máy.` : `Nam kết với nữ, từ cấp ${YEN.lv}. Những người đang trên mạng và chưa có đạo lữ:`, x + 28, y + 118, 14.5, INK, { stroke: 3 });
  const np = OL_BOT ? 1 : Math.max(1, Math.ceil(P.length / 10)), pg = Math.min(ui.yenTp || 0, np - 1); if (OL_BOT && (!ui.yenL || ui.yenLv !== o.lv || ui.yenC !== o.cls)) { ui.yenLv = o.lv; ui.yenC = o.cls; const L = []; let i = 1 + Math.floor(Math.random() * 80); while (L.length < 10 && i < 500) { const q = nameOf(i); if (khacGioi(o.cls, q.cls) && L.filter(b => b.cls === q.cls).length < so) L.push({ b: i, id: 'b' + i, n: q.n, cls: q.cls, lv: botLv(i, o.lv) }); i++; } ui.yenL = L; }
  const L = OL_BOT ? [...P.slice(0, 5).map(p => ({ ...loi(p), real: 1 })), ...ui.yenL.map(q => ({ ...q, br: botAt(q.b, o.lv).br }))].slice(0, 10) : P.slice(pg * 10, pg * 10 + 10).map(p => ({ ...loi(p), real: 1 })), cw = (w - 56 - 4 * 14) / 5; L.forEach((q, i) => { const cx = x + 28 + (i % 5) * (cw + 14), cy = y + 140 + Math.floor(i / 5) * 226, C = OL_CLASSES[q.cls] || OL_CLASSES.tadiem; box(ctx, cx, cy, cw, 214, q.real); portrait(ctx, q.cls, cx + cw / 2, cy + 62, 96, 'diamond_ink'); txt(ctx, q.n, cx + cw / 2, cy + 134, 16.5, q.real ? '#9fe68a' : '#ffe9f0', { align: 'center', bold: true, max: cw - 16, stroke: 3 }); txt(ctx, `${C.name} · cấp ${q.lv}${q.real && OL_BOT ? ' · thật' : ''}`, cx + cw / 2, cy + 155, 13.5, rgb(sang(C.col)), { align: 'center', max: cw - 12 }); button(ctx, 'Kết duyên', cx + 14, cy + 166, cw - 28, 38, () => ketDuyen(game, q), { size: 15, primary: true }); });
  if (!L.length) { box(ctx, x + 28, y + 150, w - 56, 240); txt(ctx, netOn() ? 'Chưa có ai hợp duyên đang trên mạng' : 'Chưa nối được server', x + w / 2, y + 256, 21, '#ffe9f0', { align: 'center', bold: true, stroke: 3 }); txt(ctx, `Người ${laNam(o.cls) ? 'dùng nhân vật nữ' : 'dùng nhân vật nam'}, cấp ${YEN.lv} trở lên, chưa có đạo lữ thì hiện ở đây.`, x + w / 2, y + 288, 15, INK, { align: 'center', stroke: 3 }); }
  if (OL_BOT) button(ctx, 'Đổi người khác', x + w - 220, y + h - 50, 190, 36, () => { ui.yenL = null; }, { size: 14 }); else if (np > 1) { button(ctx, '◀', x + w - 230, y + h - 50, 56, 36, () => { ui.yenTp = Math.max(0, pg - 1); }); txt(ctx, `${pg + 1}/${np}`, x + w - 140, y + h - 25, 15, INK, { align: 'center' }); button(ctx, '▶', x + w - 106, y + h - 50, 56, 36, () => { ui.yenTp = Math.min(np - 1, pg + 1); }); } txt(ctx, 'Thành thân cần: 48 giờ bên nhau · 3 lần Tình Cốc · cặp nhẫn đính hôn.', x + 28, y + h - 26, 14.5, '#ffd0dc', { stroke: 3 });
}
function ruong(ctx, game, d, x, y, w, h) {
  khoOf(d); button(ctx, '◀ Đạo lữ', x + 150, y + 14, 120, 34, () => { ui.yenTab = ''; }, { size: 14 }); txt(ctx, `Rương đôi · ${d.kho.length}/${YEN.o}`, x + 300, y + 40, 19, '#ffe2b0', { bold: true, stroke: 4 }); txt(ctx, 'Chỉ cất được món không khóa. Bấm để cất hoặc lấy ra.', x + w - 70, y + 40, 13.5, INK, { align: 'right', stroke: 3, max: 420 });
  const s = 60, c1 = 8, half = (w - 72) / 2, g1 = (half - 24 - c1 * s) / (c1 - 1), grid = (L, X, Y, rows, f, pgK) => { const per = c1 * rows, np = Math.max(1, Math.ceil(L.length / per)), pg = Math.min(ui[pgK] || 0, np - 1); L.slice(pg * per, pg * per + per).forEach((q, i) => { const cx = X + 12 + (i % c1) * (s + g1), cy = Y + Math.floor(i / c1) * (s + 8); hIcon(ctx, q.h || q, cx, cy, s); if (q.h && cho.has(q.i)) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(cx, cy, s, s); } if (!gfx.touch && input.mouse.x > cx && input.mouse.x < cx + s && input.mouse.y > cy && input.mouse.y < cy + s) ui.yenHv = q; ui.buttons.push({ x: cx, y: cy, w: s, h: s, onClick: () => f(q) }); }); if (np > 1) { button(ctx, '◀', X + half - 170, y + h - 52, 48, 32, () => { ui[pgK] = Math.max(0, pg - 1); }); txt(ctx, `${pg + 1}/${np}`, X + half - 92, y + h - 30, 14, INK, { align: 'center' }); button(ctx, '▶', X + half - 62, y + h - 52, 48, 32, () => { ui[pgK] = Math.min(np - 1, pg + 1); }); } };
  ui.yenHv = null; box(ctx, x + 24, y + 62, half, h - 84); box(ctx, x + 48 + half, y + 62, half, h - 84); txt(ctx, 'Trong rương', x + 38, y + 88, 16, '#ffd0dc', { bold: true }); grid(d.kho, x + 24, y + 102, 7, q => lay(game, q), 'yenPg'); if (!d.kho.length) txt(ctx, 'Rương đang trống', x + 24 + half / 2, y + 260, 15, DIM, { align: 'center' });
  const nh = ui.yenN || 'all', L = hangCua(game.state, nh), bx = x + 48 + half; NHOM.slice(0, 7).forEach(([k, t], i) => button(ctx, t, bx + 10 + i * 73, y + 70, 70, 28, () => { ui.yenN = k; ui.yenP2 = 0; }, { size: 11.5, primary: nh === k })); grid(L, bx, y + 108, 7, q => cat(game, q), 'yenP2'); if (!L.length) txt(ctx, 'Không có món không khóa loại này', bx + half / 2, y + 260, 15, DIM, { align: 'center' });
  const q = ui.yenHv; if (q) txt(ctx, q.h ? `${hTen(q.h)} · ${q.n} cất` : hTen(q), x + 40, y + h - 30, 14.5, hCol(q.h || q), { bold: true, max: half - 200, stroke: 3 });
}
// sợi tơ hồng giữa hai điểm (màn hình hoặc bản đồ)
export function day(ctx, x1, y1, x2, y2, k = 1) { const im = art('olu_tho'), l = Math.hypot(x2 - x1, y2 - y1); if (!im || l < 4) return; const h = 34 * k, u = h * im.width / im.height, off = (now() / 26) % u; ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y2 - y1, x2 - x1)); ctx.beginPath(); ctx.rect(0, -h, l, h * 2); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; for (let X = -off; X < l; X += u) ctx.drawImage(im, X, -h / 2, u + 0.6, h); ctx.restore(); }

// ---------- trên màn hình: tơ hồng khi hai người gần nhau, hôn lễ ----------
const kia = game => { const d = dlOf(game.state.ol); if (!d) return null; if (d.b) return BAN.a && !BAN.a.dead ? BAN.a : null; const r = NET.remotes.get(d.id); return r && !r.first && NET.ph && r.s === NET.ph.s && !r.dead ? r : null; };
HX.ground.push((g, game) => { const o = game.state.ol; if (!cuoiRoi(o) || game._kiep || gfx.many) return; const a = kia(game), p = game.player; if (!a || !p || p.dead) return; const l = Math.hypot(a.x - p.x, a.y - p.y); if (l > 380 || l < 40) return; g.save(); g.globalAlpha = clamp((380 - l) / 90, 0, 1) * 0.7; day(g, p.x, p.y - 34, a.x, a.y - 34, 0.62); g.restore(); if (l > 240 || game.state.ol.noAura || !art('pfx/aura_dl')) return; const u = now() / 1000 % 7; if (u < 2.4) { const e = Math.min(1, u / 0.4, (2.4 - u) / 0.6); for (const q of [p, a]) drawAura(g, { x: q.x, y: q.y + 8, scale: (q.scale || 0.85) * (1 + 0.05 * Math.sin(u / 2.4 * Math.PI)), dk: 0.95 }, [255, 120, 150], 0.75 * e, 'dl', u / 2.4 * 7.99); } });   // cứ 7 giây hào quang đồng tâm hiện một lần
HX.hudTop.push((ctx, game) => { if (LE.t > 7.5) return; const k = LE.t; ctx.save(); ctx.globalAlpha = Math.min(1, k / 0.5, (7.5 - k) / 0.8); ctx.fillStyle = 'rgba(40,4,16,0.42)'; ctx.fillRect(0, 0, W, H); const im = art(HYA()); if (im) { const f = Math.min(14, Math.floor((k % 3.6) / 3.6 * 15)), c = im.width / 4; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, (f % 4) * c, (f >> 2) * c, c, c, W / 2 - 300, H / 2 - 330, 600, 600); ctx.globalCompositeOperation = 'source-over'; } txt(ctx, 'THÀNH THÂN', W / 2, H / 2 + 176, 54, '#ffd76a', { align: 'center', bold: true, stroke: 8 }); txt(ctx, `${game.state.ol.nm || 'Ngươi'}  ❤  ${LE.n}`, W / 2, H / 2 + 224, 26, '#ffd0dc', { align: 'center', bold: true, stroke: 5 }); ctx.restore(); });
HX.tick.push(tick);
themNpc('ol_nguyetlao', 'Nguyệt Lão · đạo lữ', 'lao', [['ol_vanson', 1330, 1420], ['ol_thuongthanh', 1330, 1500], ['ol_lacduong', 1480, 1620], ['ol_kimlang', 1480, 1760], ['ol_tiencung', 1420, 1330]], 'Tơ hồng ta buộc, nợ duyên các ngươi tự trả. Muốn hỏi chuyện đạo lữ à?', [['Đạo lữ', () => { ui.yenTab = ''; ui.panel = 'olyen'; }], ['Vào Uyên Ương Tình Cốc', g => { if (KIN.__olTinh) KIN.__olTinh(g); }], ['Rương đôi', g => { if (!cuoiRoi(g.state.ol)) return toast('Thành thân rồi mới có rương đôi.', false); ui.yenTab = 'ruong'; ui.panel = 'olyen'; }]]);
// mã quà thử: lấp đủ ba điều kiện
KIN.__olYenThu = game => { const o = game.state.ol; if (!o.dl && !OL_BOT) return ''; if (!o.dl) { let i = 7; while (!khacGioi(o.cls, nameOf(i).cls)) i++; const q = nameOf(i); o.dl = moiDl({ id: 'b' + i, b: i, n: q.n, cls: q.cls, lv: o.lv }); } o.dl.t = Math.max(o.dl.t, YEN.gio); o.dl.pb = Math.max(o.dl.pb, YEN.pb); o.dl.nhan = 1; if (that(o.dl)) toOne(o.dl.id, 'yt', [Math.round(o.dl.t), o.dl.pb, 1, 0]); return o.dl.n; };
void skBuff; void addText; void hKey; void GOLD; void OL_CLASS_IDS; void ogIcon; void teamOf; void teamToggle; void ogBagMax; void netOn;
