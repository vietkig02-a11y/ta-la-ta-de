// ============================================================
// ĐẠI CHIẾN LIÊN SERVER (bản Online): 5 server, mỗi server 20 người, chỉ một người đứng lại cuối cùng
//  · Mỗi server xuất phát ở một vực (5 bản đồ phụ: Thanh Long, Bạch Hổ, Chu Tước, Huyền Vũ, Kỳ Lân), qua cổng thì tới Vạn Giới Chiến Trường
//  · Tự do → Vòng Thiên Phạt thu dần về giữa chiến trường, đứng ngoài vòng mất khí huyết. Gục ngã thì 5 giây sau hồi sinh ở vực nhà
//  · Sinh Tử Kỳ: vòng nhỏ tới mức định sẵn thì hết hồi sinh, năm vực đóng cửa, ai cũng là địch của ai.
//    Lúc này hạ một người nhận vật phẩm Tăng Phúc: mỗi viên mạnh thêm 20%, cộng dồn tối đa gấp 3 (10 viên), lấy cả nửa số Tăng Phúc của người ngã xuống
//  · Người sống sót cuối cùng nhận danh hiệu Người Trên Vạn Người. Điểm là Vạn Giới Lệnh, đổi quà ở olwdiem.js
//  Tắt bot (olcfg.js): trận chỉ có người thật, mỗi tổ đội là một server, chỉ có một tổ đội thì mỗi người một server; ít người thì đồng hồ chạy nhanh hơn, điểm theo hạng ít hơn
//  Bật bot: đủ 100 người, người lạ do máy điều khiển (nguon() trong olquan.js), tổ đội có bạn đang trên mạng thì cả nhóm cùng một server cho tới Sinh Tử Kỳ (olquanx.js)
// ============================================================
import { W, H, bus, gfx } from './core.js?v=655139';
import { addText, addFx, fx, MAU_ST } from './combat.js?v=655139';
import { ui, button, toast } from './ui.js?v=655139';
import { txt, panel, GOLD, INK, DIM } from './olui.js?v=655139';
import { art, cover } from './olart.js?v=655139';
import { save } from './quest.js?v=655139';
import { serverNews, loanTin } from './olbao.js?v=655139';
import { OL_MAPS, olMobGold } from './oldata.js?v=655139';
import { spawnMob } from './online.js?v=655139';
import { instKit, instLeave, actState, reward, DAILY } from './olinst.js?v=655139';
import { SIDE } from './pxside.js?v=655139';
import { walkable } from './olnav.js?v=655139';
import { teamOf, nameOf } from './olbot.js?v=655139';
import { HX } from './olx.js?v=655139';
import { TranX, KIEU, moTran, choTran, laChu, dongBan, vangDoi, huyTran } from './olquanx.js?v=655139';
import { coBot } from './olcfg.js?v=655139';
import { Tran, nguon, doThi, now, rand, clamp, fmt, dist } from './olquan.js?v=655139';
import { so, cong, wic, drawDoi, drawXH, xongTran, DIEM } from './olwdiem.js?v=655139';
import { tabCon, vien } from './olson.js?v=655139';

const K = instKit(), { MODE, TABS, VIEW, LEFT, begin, go, raise, banner, mmss } = K, G = () => globalThis.__tldGame;
export const LIEN_LV = 30, MAIN = 'ol_vangioi'; DAILY.lien = 2;
const CX = 2048, CY = 1536, RY = 0.72, TF_MAX = 10, TF_K = 0.2;
// năm vực: [bản đồ, tên, màu, ô biểu tượng, cổng ở vực, cổng bên chiến trường chính]
export const VUC = [['ol_vg_thanh', 'Thanh Long Vực', '#7fe8a6', 8, [280, 800], [3716, 1208]], ['ol_vg_bach', 'Bạch Hổ Vực', '#e6ecf6', 9, [1768, 800], [380, 1208]], ['ol_vg_chu', 'Chu Tước Vực', '#ff9a72', 10, [1024, 240], [3104, 2636]], ['ol_vg_huyen', 'Huyền Vũ Vực', '#8ac8ff', 11, [1024, 1300], [2048, 240]], ['ol_vg_ky', 'Kỳ Lân Vực', '#ffd884', 12, [1024, 232], [992, 2636]]];
export const SV = [['S1', 'Vân Sơn', '#9fe6ff'], ['S2', 'Thiên Kiếm', '#ffd76a'], ['S3', 'Xích Tiêu', '#ff9a7a'], ['S4', 'Huyền Băng', '#c3b0ff'], ['S5', 'Kim Khuyết', '#9fe68a']];   // người chơi luôn thuộc S1; server nào đóng ở vực nào thì mỗi trận bốc thăm lại

// ---------- GIAI ĐOẠN VÀ VÒNG THU ----------
const DU_DH = 5;   // tắt bot: trận từ chừng này người mới có danh hiệu Người Trên Vạn Người và tượng đài
const phe = D => D.T ? D.T.me.team : 0;   // server của mình trong trận
const TG = { mo: 110, tu: 240, nho: 430, het: 480 }, BK = [2060, 1180, 270, 100];   // giây: vòng bắt đầu thu · hết hồi sinh · vòng nhỏ nhất · vòng khép hẳn
export const pha = t => t < TG.mo ? 0 : t < TG.tu ? 1 : 2;
export function vong(t) { const l = (a, b, u, v) => u + (v - u) * clamp((t - a) / (b - a), 0, 1); return t < TG.mo ? BK[0] : t < TG.tu ? l(TG.mo, TG.tu, BK[0], BK[1]) : t < TG.nho ? l(TG.tu, TG.nho, BK[1], BK[2]) : t < TG.het ? l(TG.nho, TG.het, BK[2], BK[3]) : l(TG.het, TG.het + 40, BK[3], 0); }
const xa = (x, y) => Math.hypot(x - CX, (y - CY) / RY), ngoai = (D, x, y, m = 0) => xa(x, y) > D.R + m;
const dot = D => D.t < TG.mo ? 0 : D.t < TG.tu ? 0.022 : 0.045 + 0.05 * clamp((D.t - TG.tu) / (TG.het - TG.tu), 0, 1) + (D.t > TG.het ? 0.08 : 0);   // phần khí huyết mất mỗi giây khi đứng ngoài vòng
const trongVong = (D, k0, k1) => { const a = rand(0, 6.283), r = D.R * Math.sqrt(rand(k0 * k0, k1 * k1)); return [CX + Math.cos(a) * r, CY + Math.sin(a) * r * RY]; };

// ---------- ĐƯỜNG ĐI: lấy từ chính các con đường của bản đồ ----------
const GP = {}; function duongCua(id) {
  if (GP[id]) return GP[id]; const S = SIDE[id]; if (!S) return null; const N = [], E = [], add = (x, y) => { for (let i = 0; i < N.length; i++) if (Math.hypot(N[i][0] - x, N[i][1] - y) < 90) return i; N.push([x, y]); return N.length - 1; };
  for (const q of S.paths) { let a = -1; q.p.forEach(([x, y], i) => { if (!i) { a = add(x * 2, y * 2); return; } const [u, v] = q.p[i - 1], n = Math.max(1, Math.round(Math.hypot(x - u, y - v) * 2 / 260)); for (let j = 1; j <= n; j++) { const b = add((u + (x - u) * j / n) * 2, (v + (y - v) * j / n) * 2); if (b !== a) { E.push([a, b]); a = b; } } }); }
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if (Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]) < 190) E.push([i, j]); if (id === MAIN) { N.push([CX, CY]); const c = N.length - 1; for (let i = 0; i < c; i++) if (Math.hypot(N[i][0] - CX, N[i][1] - CY) < 640) E.push([i, c]); } return GP[id] = doThi(N, E);
}
const nhaCua = (D, team) => VUC[D.vuc[team]], batDau = id => { const s = SIDE[id].start; return [s[0] * 2, s[1] * 2]; };
const toiCong = (D, team, k = 150) => { const [x, y] = nhaCua(D, team)[5], d = Math.hypot(CX - x, CY - y); return [x + (CX - x) / d * k, y + (CY - y) / d * k]; };

// ---------- LUẬT cho bộ máy trận đông người ----------
const VONG = { n: 'Vòng Thiên Phạt' }, he = l => 1 + TF_K * (l.tf || 0);
const feed = (D, s, col) => { D.feed.push({ s, col, t: now() }); if (D.feed.length > 6) D.feed.shift(); };
function diem(D, n, at) { D.me.pt += n; cong(G().state.ol, 'lien', n, true); if (at) addText(at.x, at.y - 185, `+${n} Vạn Giới Lệnh`, '#a9c8ff', 18); }
function luat(game, D) {
  return {
    pvK: 0.9, mm: 2, do: duongCua, thu: (a, b) => a !== b && (D.tu || a.team !== b.team), he, suc: l => 0.39 + 0.42 * l.pw, dau: l => SV[l.team][0] + ' · ',
    mau: l => D.tu || l.team !== phe(D) ? '#ff9a8a' : '#bff0c0', cham: l => D.tu || l.team !== phe(D) ? '#ff6a5a' : '#7fe08a', ep: () => D.tu && D.R < 1000, lo: (l, e) => l.sid === MAIN && ngoai(D, e.x, e.y, -40),
    vat(l, e) { return (D.slot || []).filter(s => s.e && !s.e.dead && dist(s.e, e) < (s.k === 'elite' ? 300 : 420)).map(s => s.e); },
    dich(l) {
      if (l.sid !== MAIN) { const V = nhaCua(D, l.team); if (D.t < l.di && !D.tu) { const C = SIDE[V[0]].camps, c = C[Math.floor(Math.random() * C.length)]; return [c[0] * 2 + rand(-90, 90), c[1] * 2 + rand(-60, 60)]; } return [V[4][0], V[4][1] + 26]; }
      const n = D.song, me = D.T.me; if (D.tu && n <= 5 && !D.out) return [me.x + rand(-120, 120), me.y + rand(-80, 80)];
      if (Math.random() < 0.6) { const A = D.T.L.filter(q => q !== l && !q.st && q.sid === MAIN && (D.tu || q.team !== l.team) && !ngoai(D, q.x, q.y)); if (A.length) { const q = A[Math.floor(Math.random() * A.length)]; return [q.x + rand(-70, 70), q.y + rand(-40, 40)]; } } return trongVong(D, 0.05, 0.72);
    },
    den(l) { if (l.sid === MAIN) return; const g = nhaCua(D, l.team)[4]; if (Math.hypot(l.x - g[0], l.y - g[1]) < 170 && D.t >= l.di) quaCong(game, D, l); },
    nao(l, e) { if (l.sid === MAIN && ngoai(D, e.x, e.y, -40)) { e.tg = null; const d = Math.hypot(CX - e.x, CY - e.y) || 1, k = Math.min(d, 420); e.goal = [e.x + (CX - e.x) / d * k, e.y + (CY - e.y) / d * k, 30]; l.path = null; return true; } return false; },
    hoi(l) { const V = nhaCua(D, l.team), s = batDau(V[0]); l.sid = V[0]; l.x = s[0] + rand(-70, 70); l.y = s[1] + rand(-40, 40); l.di = D.t + rand(2, 14); },
    tin: (s, col) => feed(D, s, col),
    haNg(g, by) {   // một người thật gục ngã
      const me = by === D.T.me; if (D.tu) { g.st = 2; D.song = D.T.song() + (D.out ? 0 : 1); g.rank = D.song + 1; if (by) phuc(D, g, by, 1 + Math.floor((g.tf || 0) / 2)); } if (me) { D.me.k++; diem(D, D.tu ? 6 : 3, g); } const t = q => `${SV[q.team][0]}·${q.n}`; feed(D, `${me ? 'Ngươi' : by ? t(by) : 'Vòng sét'} ${D.tu ? 'loại' : 'hạ'} ${t(g)}`, me ? '#9fe68a' : '#ffcf6a');
    },
    ha(l, by, src) {
      const me = by === D.T.me; if (D.tu) { l.st = 2; D.song = D.T.song() + (D.out ? 0 : 1); l.rank = D.song + 1; D.T.maxP = D.song > 25 ? 1 : D.song > 8 ? 2 : 3; if (by) phuc(D, l, by, 1 + Math.floor((l.tf || 0) / 2)); for (const n of [50, 25, 10, 5, 3, 2]) if (D.song === n && D.moc !== n) { D.moc = n; if (!D.out) banner(D, n === 2 ? 'QUYẾT CHIẾN CUỐI CÙNG' : `CÒN ${n} NGƯỜI`, n === 2 ? 'Chỉ còn một đối thủ' : '', n <= 5 ? '#ff9a7a' : '#ffd76a', 1.8); } } else l.rt = 5;
      if (me) { D.me.k++; diem(D, D.tu ? 6 : 3, l); G().state.ol.gold += Math.round(olMobGold(l.lv) * 10); }
      if (me || now() - (D.fdT || 0) > (D.tu ? 1500 : 3400)) { if (!me) D.fdT = now(); const t = q => `${SV[q.team][0]}·${q.n}`; feed(D, `${me ? 'Ngươi' : by ? t(by) : (src && src.n) || 'Quái'} ${D.tu ? 'loại' : 'hạ'} ${t(l)}`, me ? '#9fe68a' : l.team ? '#e8dcc8' : '#ff9a8a'); }
    },
  };
}
// một người (do máy điều khiển) bước qua cổng sang chiến trường chính
function quaCong(game, D, l) { if (l.e) { addFx('ring', l.e.x, l.e.y - 40, { color: '#d9a0ff', life: 0.6 }); D.T.cat(l, game); } l.sid = MAIN; const [x, y] = toiCong(D, l.team, rand(90, 260)); l.x = x + rand(-90, 90); l.y = y + rand(-60, 60); l.path = null; l.pi = 0; l.vs = null; }

// ---------- TĂNG PHÚC: viên linh quang bay từ người ngã xuống tới người ra đòn cuối ----------
function phuc(D, l, by, n) { const to = by.me ? G().player : by.e; if (to && !to.dead && D.orb.length < 14 && l.sid === G().scene.id) D.orb.push({ x: l.x, y: l.y - 50, x0: l.x, y0: l.y - 50, to, by, n, t: 0, T: 0.95 }); else { by.tf = Math.min(TF_MAX, (by.tf || 0) + n); hoiMau(by); } }
// nhận Tăng Phúc còn hồi 20% khí huyết, để người vừa thắng có sức đánh tiếp
function hoiMau(b) { if (b.me) { const p = G().player; if (!p.dead) { const v = Math.min(p.maxHp - p.hp, p.maxHp * 0.2); if (v > 0) { p.hp += v; addText(p.x - 20, p.y - 160, '+' + fmt(v), '#7dff9a', 18); } } } else if (b.e && !b.e.dead) b.e.hp = Math.min(b.e.maxHp, b.e.hp + b.e.maxHp * 0.2); else if (!b.e) b.hp = Math.min(1, b.hp + 0.2); }
function phucTick(D, dt) {
  for (const o of D.orb) { o.t += dt; const u = Math.min(1, o.t / o.T), e = u * u * (3 - 2 * u); o.x = o.x0 + (o.to.x - o.x0) * e; o.y = o.y0 + (o.to.y - 60 - o.y0) * e - Math.sin(u * Math.PI) * 110; if (u >= 1) { o.x1 = 1; const b = o.by, a = b.tf || 0; b.tf = Math.min(TF_MAX, a + o.n); hoiMau(b); if (b.me) { addText(o.to.x, o.to.y - 190, b.tf >= TF_MAX ? 'Tăng Phúc đầy · mạnh gấp 3' : `Tăng Phúc · mạnh ×${he(b).toFixed(1).replace('.', ',')}`, '#ffd76a', 21); bus.emit('sfx', 'upgrade'); addFx('ring', o.to.x, o.to.y - 40, { color: '#ffd76a', life: 0.6 }); } } } if (D.orb.some(o => o.x1)) D.orb = D.orb.filter(o => !o.x1);
}
const aura = (g, x, y, tf, sz, seed = 0) => { const im = art('olu_tpaura'); if (!im || !(tf > 0)) return; const w = im.width / 4, i = (Math.floor(now() / 105) + seed) % 8 + (tf >= 5 ? 8 : 0), s = sz * (0.8 + 0.028 * tf); g.save(); g.globalAlpha = 0.62 + 0.03 * tf; g.imageSmoothingQuality = 'high'; g.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, x - s / 2, y - s * 0.83, s, s); g.restore(); };

// ---------- MÀN SÉT CỦA VÒNG THIÊN PHẠT: từng mảnh đứng quanh vòng, xếp trước sau theo chiều sâu ----------
class Manh { constructor() { this.noDepth = true; } get sortY() { return this.y; } draw(g) {
  const im = art('olu_vongw'); if (!im) return; const w = im.width / 4, f = Math.floor(now() / 82) % 18, i = 3 + (f < 9 ? f : 18 - f), dx = this.x1 - this.x0, dy = this.y1 - this.y0, h = 236; g.save(); g.transform(dx / w, dy / w, 0, h / w, this.x0, this.y0 - h + 12); const al = this.y > CY && this.R < 620 ? 0.58 : 1; g.globalAlpha = 0.92 * al; g.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, 0, 0, w, w); if (!gfx.low) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * al; g.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, 0, 0, w, w); } g.restore(); } }
const POOL = Array.from({ length: 26 }, () => new Manh());
function manSet(D, p) { const L = []; if (D.t < TG.mo - 2 || !p) return L; const R = D.R, n = clamp(Math.round(5.45 * R / 215), 8, 60); for (let i = 0; i < n && L.length < POOL.length; i++) { const a = i / n * 6.28318, b = (i + 1) / n * 6.28318, x0 = CX + Math.cos(a) * R, y0 = CY + Math.sin(a) * R * RY, x1 = CX + Math.cos(b) * R, y1 = CY + Math.sin(b) * R * RY; if (Math.min(Math.abs(x0 - p.x), Math.abs(x1 - p.x)) > 1000 || Math.min(Math.abs(y0 - p.y), Math.abs(y1 - p.y)) > 720) continue; const m = POOL[L.length]; m.x0 = Math.min(x0, x1); m.x1 = Math.max(x0, x1); [m.y0, m.y1] = x0 < x1 ? [y0, y1] : [y1, y0]; m.x = (x0 + x1) / 2; m.y = (y0 + y1) / 2; m.R = R; L.push(m); } return L; }

// ---------- QUÁI: bãi quái ở vực nhà, tinh anh ở năm ngã tư của chiến trường chính ----------
const mapOf = L => { const A = Object.values(OL_MAPS).filter(m => !m.dyn && !m.vl && m.mobs), M = A.filter(m => L >= m.lv[0] && L <= m.lv[1] && m.lv[1] - m.lv[0] <= 14); return M.length ? M[Math.floor(Math.random() * M.length)] : A.reduce((a, b) => Math.abs(b.lv[1] - L) < Math.abs(a.lv[1] - L) ? b : a); };
const chuMap = D => { const T = D.T; if (!T || !T.X) return true; for (const id of D.ds) { if (id === T.mine) return true; const g = T.ng.get(id); if (g && !g.roi && g.sid === T.me.sid) return false; } return true; };   // trận chung: người đứng đầu danh sách đang có mặt ở bản đồ này dựng quái
function moQuai(game, D) {
  const sc = game.scene, S = []; D.mm = D.mm || mapOf(D.lv); if (sc.id === MAIN) { if (!D.tu) for (const V of VUC) { const [x, y] = V[5], a = Math.atan2((y - CY) / 0.71, x - CX); S.push({ k: 'elite', x: CX + Math.cos(a) * 1240, y: CY + Math.sin(a) * 880, rt: rand(0, 2) }); } }
  else { const per = gfx.low || gfx.touch ? 3 : 4; for (const [cx, cy, r] of sc.def.camps || []) for (let i = 0; i < per; i++) { const a = i / per * 6.283 + cx, x = cx + Math.cos(a) * r * 0.55, y = cy + Math.sin(a) * r * 0.36; if (walkable(sc, x, y, true)) S.push({ k: 'mob', x, y, rt: rand(0, 1.2) }); } } D.slot = S;
}
function quaiTick(game, D, dt) {
  if (D.T.X) { const c = chuMap(D); D.khach = c ? 0 : 1; if (!c) { for (const e of game.enemies) if (!e._sq && !e.dead && e._nk && e._nk[0] === 'v') e._sq = e.olKind === 'elite' ? 'elite' : 'mob'; return; } }
  let n = 0; for (const s of D.slot) { if (s.e) { if (s.e.dead) { s.e = null; s.rt = s.k === 'elite' ? 45 : rand(12, 18); } continue; } if (D.tu || (s.rt -= dt) > 0 || n > 1) continue; n++; const m = D.mm, q = s.k === 'elite' ? m.elite : m.mobs[Math.floor(Math.random() * m.mobs.length)], e = spawnMob(game, q[0], q[1], D.lv, s.x, s.y, s.k); if (!e) { s.rt = 5; continue; } e._sq = s.k; if (D.phong) e._nk = 'v' + D.slot.indexOf(s) + '_' + Math.random().toString(36).slice(2, 6); e._inst = true; e.olHome = [s.x, s.y]; e.home = [s.x, s.y]; e.olAggro = e.d.sight = 260; e.st = 'idle'; addFx('ring', s.x, s.y - 20, { color: '#d9c7a0', life: 0.5 }); s.e = e; }
}
bus.on('enemy_dead', ({ e }) => { const g = G(), D = g && g._inst; if (!D || D.kind !== 'lien' || !e || !e._sq || e._foeKill || e._lsd) return; e._lsd = 1; if (D.phong && (e._doiChet ? !e._lastMe : e._cuoi)) return; D.me.q++; diem(D, e._sq === 'elite' ? 4 : 1, e); });

// ---------- VÀO TRẬN ----------
const TAI = ['olu_vongw', 'olu_tpaura', 'olu_wic', 'olu_lienbg'], moi = (o, V, nhanh, tinh) => { const D = { kind: 'lien', scene: VUC[V[0]][0], vuc: V, lv: o.lv, t: 0, R: BK[0], v: nhanh ? 2 : 1, moi1: nhanh ? 10 : 20, nhanh: !!nhanh, cd: 5, tinh, tu: 0, out: 0, orb: [], me: { k: 0, d: 0, q: 0, pt: 0 }, bt: 0 }; D.tong = D.song = D.moi1 * 5; return D; };
export function lienStart(game, nhanh) {
  const o = game.state.ol, A = actState(o); A.lien = A.lien || 0; if (o.lv < LIEN_LV) return toast(`Đại Chiến Liên Server mở từ cấp ${LIEN_LV}.`, false); const tinh = A.lien < DAILY.lien; for (const n of TAI) art(n);
  const D = moi(o, [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5), nhanh, tinh), r = moTran(game, D); if (r === null) return; if ((r || begin(game, D) !== false) && game._inst === D && tinh) { A.lien++; save(game.state); }
}
// phiên chung theo giờ (olphien.js)
export function lienPhien(game, ps, M) {
  const o = game.state.ol, A = actState(o); A.lien = A.lien || 0; if (o.lv < LIEN_LV) return; const tinh = A.lien < DAILY.lien; for (const n of TAI) art(n); const D = moi(o, [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5), 0, tinh); D.phien = ps; const r = moTran(game, D, M); if (r === null) return;
  if ((r || begin(game, D) !== false) && game._inst === D) { if (tinh) A.lien++; if (!r) toast('Chưa có ai khác ghi danh, trận này đánh cùng đạo hữu máy.', false); save(game.state); }
}
KIEU.lien = {
  ten: 'Đại Chiến Liên Server', lv: LIEN_LV, sids: [...VUC.map(v => v[0]), MAIN], loi: d => d.kb ? '' : ' (cùng server)', gui: D => ({ v: D.vuc, nh: D.nhanh ? 1 : 0, ps: D.phien || 0 }), choMoi: (game, from, d) => globalThis.__olPhienHop('lien', from, d), tuNhan: (game, from, d) => globalThis.__olPhienHop('lien', from, d),
  mo(game, d) { const o = game.state.ol, A = actState(o), V = Array.isArray(d.v) && d.v.length === 5 && new Set(d.v).size === 5 && d.v.every(i => VUC[i]) ? d.v : null; if (!V) return null; A.lien = A.lien || 0; const tinh = A.lien < DAILY.lien; for (const n of TAI) art(n); if (tinh) A.lien++; const D = moi(o, V, !!d.nh, tinh); D.phien = d.ps || 0; return D; },
  lap(game, D, ds) { return { ng: coBot() ? ds.map(id => [id, 0]) : globalThis.__olChiaPhe(ds, 5), l: lapQuan(game, D, ds.length) }; },
  nhap(game, D, q) { if (!q.l.length) { const n = q.ng.length; D.it = 1; D.tong = D.song = n; D.v = n <= 6 ? 2 : n <= 15 ? 1.5 : 1; } themQuan(game, D, q.l); LIEN.vaoTran(game, D); const nha = nhaCua(D, phe(D))[0]; if (game.scene.id !== nha) sang(game, D, nha); },
};
// 100 người trừ người thật: [mã, lệch cấp, sức ×100, server]
function lapQuan(game, D, ng) {
  if (!coBot()) return [];
  const o = game.state.ol, doi = ng > 1 ? [] : teamOf(game).slice(0, 3).map(h => ({ id: h.id, lv: clamp(h.lv, o.lv - 3, o.lv + 2), pw: 1.1 })), co = new Set(doi.map(q => q.id)), A = [...doi, ...nguon(D.tong - ng, o.lv, o.cls, Math.floor(Math.random() * 1e9), 2100, 900, ng > 1).filter(q => !co.has(q.id))].slice(0, D.tong - ng), n0 = D.moi1 - ng;
  return A.map((q, i) => [q.id, q.lv - o.lv, Math.round(q.pw * 100), i < n0 ? 0 : 1 + (i - n0) % 4]);
}
function themQuan(game, D, L) { const lv = game.state.ol.lv; for (const [id, dl, pw, team] of L) { const q = nameOf(id), V = nhaCua(D, team), s = batDau(V[0]); D.T.them({ id, n: q.n, cls: q.cls, lv: clamp(lv + dl, 10, 100), pw: pw / 100 }, team, V[0], s[0] + rand(-110, 110), s[1] + rand(-60, 60), { di: rand(8, 75) }); } }
// người chơi sang bản đồ khác trong cùng trận
function sang(game, D, id) { for (const l of D.T.L) if (l.e) D.T.cat(l, game); D.T.moiCanh(); D.orb.forEach(o => { o.by.tf = Math.min(TF_MAX, (o.by.tf || 0) + o.n); }); D.orb = []; D.huong = null; go(game, id); }
const LIEN = {
  start(game, D) {
    const p = game.player, o = game.state.ol, first = !D.T; if (first) { const R = luat(game, D), me = { team: 0, n: o.nm || 'Ngươi', lv: o.lv }, cf = { T0: 21, maxP: 2 }; D.T = D.phong ? new TranX(R, me, cf, D) : new Tran(R, me, cf); if (!D.phong) themQuan(game, D, lapQuan(game, D, 1)); p.hp = p.maxHp; p.qi = p.maxQi; } game.enemies = game.enemies.filter(e => !e.isHero); game.allies = game.allies.filter(e => !e.isHero); const main = game.scene.id === MAIN;
    if (main) { if (D.tu) { const [x, y] = toiCong(D, phe(D), 0), a = Math.atan2((y - CY) / RY, x - CX); [p.x, p.y] = [CX + Math.cos(a) * D.R * 0.8, CY + Math.sin(a) * D.R * 0.8 * RY]; } else [p.x, p.y] = toiCong(D, phe(D), 170); if (!walkable(game.scene, p.x, p.y, true)) { const g = duongCua(MAIN); [p.x, p.y] = g.N[g.near(p.x, p.y)]; } } else [p.x, p.y] = batDau(game.scene.id); if (D.phong && D.ds) { const i = D.ds.indexOf(D.T.mine); if (i > 0) { const x = p.x + Math.cos(i * 1.7) * 78, y = p.y + Math.sin(i * 1.7) * 44; if (walkable(game.scene, x, y, true)) { p.x = x; p.y = y; } } }
    p.invuln = Math.max(p.invuln || 0, 2.5); if (game.scene.snap) game.scene.snap(p); D.T.me.sid = game.scene.id; D.T.me.x = p.x; D.T.me.y = p.y; moQuai(game, D); if (D.tu) D.T.doiPhe(game);
    if (first) { if (!D.phong) this.vaoTran(game, D); } else if (main) banner(D, D.tu ? 'SINH TỬ KỲ' : 'VẠN GIỚI CHIẾN TRƯỜNG', D.tu ? 'Hết hồi sinh · ai cũng là địch · hạ người để nhận Tăng Phúc' : 'Năm server hội chiến', D.tu ? '#ff8a7a' : '#ffd76a', 2.8);
  },
  vaoTran(game, D) { const s = phe(D), V = nhaCua(D, s); { banner(D, 'ĐẠI CHIẾN LIÊN SERVER', `${SV[s][0]} ${SV[s][1]} đóng quân ở ${V[1]}`, V[2], 3.6); bus.emit('sfx', 'boss'); }
  },
  tick(game, D, dt, p) {
    if (choTran(game, D, dt)) return; const chu = laChu(D), T = D.T, me = T.me, main = game.scene.id === MAIN; p._cK = he(me); D.props = main ? manSet(D, p) : []; D.props.push({ x: 0, y: 1e6, sortY: 1e6, noDepth: true, draw: g => { for (const o of D.orb) orbVe(g, o); } });
    if (D.ket) { D.ket.t -= dt; phucTick(D, dt); T.tick(game, D.ket.win ? 0 : dt); if (D.ket.t <= 0) this.end(game, D, D.ket.win); return; }
    if (D.cd > 0) { const a = Math.ceil(D.cd); D.cd -= dt; if (D.cd <= 0) { banner(D, 'KHAI CHIẾN!', 'Săn quái lấy điểm rồi qua cổng sang chiến trường chính', '#ffd76a', 2); bus.emit('sfx', 'boss'); } else if (Math.ceil(D.cd) !== a && D.cd < 3) bus.emit('sfx', 'ding'); T.tick(game, 0); return; }
    if (!D.tu && vangDoi(D, dt)) return huyTran(game, D, 'Mọi đối thủ đã rời trận.');
    const f0 = pha(D.t); D.t += dt * D.v; D.R = vong(D.t); const f1 = pha(D.t); if (f0 === 0 && f1 >= 1) { banner(D, 'VÒNG THIÊN PHẠT', 'Vòng sét bắt đầu thu về giữa Vạn Giới Chiến Trường', '#c9a0ff', 2.8); bus.emit('sfx', 'thunder'); }
    if (!D.nhac && D.t > TG.tu - 22 * D.v && !D.tu) { D.nhac = 1; feed(D, 'Sắp tới Sinh Tử Kỳ: sau đó gục ngã là bị loại', '#ff9a7a'); if (!main) banner(D, 'SẮP HẾT HỒI SINH', 'Qua cổng ngay kẻo bị kéo vào giữa trận', '#ff9a7a', 2.4); }
    T.tick(game, dt); phucTick(D, dt); quaiTick(game, D, dt); if (!D.tu) D.song = T.song() + (p.dead ? 0 : 1); else if (T.X && !D.out) D.song = T.song() + (p.dead ? 0 : 1);
    if (f1 === 2 && !D.tu) { this.sinhTu(game, D, p); return; }
    // đứng ngoài vòng: mất khí huyết
    if ((D.bt += dt) >= 0.5) { const h = D.bt * D.v ** 0.5; D.bt = 0; const r = dot(D) * h; if (r > 0) { for (const l of T.L) { if (l.st || l.sid !== MAIN || !ngoai(D, l.x, l.y) || (T.X && (l.ch ? l.ch !== T.mine : !chu))) continue; if (l.e) { const e = l.e; if (e.dead) continue; e.hp -= e.maxHp * r; e.flash = 0.08; if (e.hp <= 0) { e.hp = 0; e.dead = true; e.deadT = 0; T.nga(e, VONG); } } else { l.hp -= r; l.vs = null; if (l.hp <= 0) T.guc(l, null, VONG); else if (!l.path || l.pi >= l.path.length || ngoai(D, ...l.path[l.path.length - 1])) { l.path = [trongVong(D, 0.1, 0.7)]; l.pi = 0; } } } if (main && !p.dead && ngoai(D, p.x, p.y)) { p.hp -= p.maxHp * r; p.flash = 0.1; if (p._v) p._v.ct = 0; addText(p.x + rand(-14, 14), p.y - 140, `−${fmt(p.maxHp * r)}`, MAU_ST.dich, 17); if (p.hp <= 0) { p.hp = 0; p.dead = true; p.deadT = 0; p._by = VONG; bus.emit('sfx', 'chet'); } } } }
    D.ng = main && !p.dead && ngoai(D, p.x, p.y);
    // tự đánh mà quanh mình hết địch: tự đi ra cổng, hoặc vào giữa vòng
    const V = nhaCua(D, phe(D)), c = V[4]; D.huong = main ? D.ng ? { x: CX + (p.x - CX) * 0.6 * D.R / xa(p.x, p.y), y: CY + (p.y - CY) * 0.6 * D.R / xa(p.x, p.y), ep: 1 } : { x: CX, y: CY + 60 } : { x: c[0], y: c[1] + 10, ep: D.t > 45 };
    if (!main && !p.dead && Math.hypot(p.x - c[0], (p.y - c[1]) * 1.35) < 92) { bus.emit('sfx', 'dich_chuyen'); sang(game, D, MAIN); return; }
    if (p.dead) {
      if (D.tu) { if (!D.out) { D.out = 1; D.me.d++; me.st = 2; D.song = T.song(); D.me.rank = D.song + 1; const by = p._by, l = by && by.l; if (T.X) T.baoGuc(l, by && by.n); me.st = 2; if (l) { l.k++; phuc(D, { x: p.x, y: p.y, sid: MAIN }, l, 1 + Math.floor(me.tf / 2)); } feed(D, `${l ? `${SV[l.team][0]}·${l.n}` : (by && by.n) || 'Quái'} loại ngươi`, '#ff9a8a'); D.ket = { win: false, t: 2.2 }; banner(D, `DỪNG BƯỚC Ở HẠNG ${D.me.rank}`, l ? `Bị ${SV[l.team][0]}·${l.n} đánh bại` : '', '#ff9a8a', 2.2); } return; }
      if (!D.pd) { D.pd = 5; D.me.d++; const l = p._by && p._by.l; if (l) l.k++; if (T.X) T.baoGuc(l, p._by && p._by.n); feed(D, `${l ? `${SV[l.team][0]}·${l.n}` : (p._by && p._by.n) || 'Quái'} hạ ngươi`, '#ff9a8a'); } D.pd -= dt; if (D.pd <= 0) { D.pd = 0; raise(game, 1); if (main) { sang(game, D, V[0]); return; } [p.x, p.y] = batDau(V[0]); if (game.scene.snap) game.scene.snap(p); }
    } else D.pd = 0;
    if (D.tu && !D.out && D.song <= 1) { D.ket = { win: true, t: 3.2 }; D.me.rank = 1; fx.shake = Math.max(fx.shake, 10); banner(D, 'NGƯỜI TRÊN VẠN NGƯỜI', 'Ngươi là người cuối cùng còn đứng vững', '#ffd76a', 3.2); bus.emit('sfx', 'thang'); setTimeout(() => bus.emit('sfx', 'thunder'), 300); }
  },
  // hết hồi sinh: năm vực đóng cửa, mọi người vào vòng, ai cũng hồi đầy khí huyết trước trận cuối
  sinhTu(game, D, p) {
    const T = D.T; D.tu = 1; T.T0 = 32; T.maxP = 1; T.R.pvK = 0.75; T.R.mm = 1; for (const g of T.NG || []) if (!g.roi) g.st = 0; for (const l of T.L) { if (T.X && (l.ch ? l.ch !== T.mine : !laChu(D))) { l.st = 0; l.rt = 0; l.hp = 1; l.vs = null; if (!l.ch) l.sid = MAIN; continue; } if (l.e) { l.e.pvK = T.R.pvK; for (const q of l.e.sk) q.s = { ...q.s, m: 1 }; l.e.invuln = Math.max(l.e.invuln, 2.5); } const o = l.sid !== MAIN || l.st === 1; l.st = 0; l.rt = 0; l.hp = 1; l.vs = null; if (l.e && !l.e.dead) l.e.hp = l.e.maxHp; if (o || (!l.e && ngoai(D, l.x, l.y))) { if (l.e) T.cat(l, game); l.sid = MAIN; [l.x, l.y] = trongVong(D, 0.45, 0.95); l.path = null; l.hp = 1; } } D.song = D.tong; for (const s of D.slot || []) if (s.e && !s.e.dead) { s.e.onDeath = null; s.e.olLv = null; s.e.dead = true; s.e.deadT = 1; } if (T.X) for (const e of game.enemies) if (e._nk && e._nk[0] === 'v') { e.dead = true; e.deadT = 9; } bus.emit('sfx', 'boss'); D.pd = 0;
    const dead = p.dead; if (dead) raise(game, 1); p.hp = p.maxHp; p.qi = p.maxQi; p.invuln = Math.max(p.invuln || 0, 3); if (game.scene.id !== MAIN) { sang(game, D, MAIN); return; } if (dead) { [p.x, p.y] = trongVong(D, 0.6, 0.85); if (game.scene.snap) game.scene.snap(p); } T.doiPhe(game); banner(D, 'SINH TỬ KỲ', 'Hết hồi sinh · ai cũng là địch · hạ người để nhận Tăng Phúc', '#ff8a7a', 3.2); setTimeout(() => bus.emit('sfx', 'thunder'), 250);
  },
  dead(game, D, e, src) { if (e.l && D.T) D.T.nga(e, src); },
  end(game, D, win) {
    if (D.done) return; const o = game.state.ol, q = so(o, 'lien'), me = D.me, T = D.T, r = me.rank || 1, p = game.player; delete p._cK; for (const x of D.orb) x.by.tf = Math.min(TF_MAX, (x.by.tf || 0) + x.n); D.orb = [];
    // người còn sống khi mình đã bị loại: chia thứ hạng nốt theo sức mạnh
    const A = [...T.L, ...(T.NG || [])].filter(l => !l.st && !l.roi).map(l => [l, (l.pw || 1.3) * he(l) * rand(0.6, 1.5)]).sort((a, b) => b[1] - a[1]); A.forEach(([l], i) => { l.rank = i + 1; if (l.ng) return; const m = Math.max(0, Math.round((A.length - i) * rand(0.1, 0.5))); l.k += m; l.tf = Math.min(TF_MAX, l.tf + m); }); { let z = Math.max(r, A.length, ...(T.NG || []).map(l => l.rank || 0)); for (const l of T.NG || []) if (!l.rank) { l.rank = ++z; l.boT = 1; } } const nhat = win ? null : A.length ? A[0][0] : null, it = D.it, ro = !it || win || A.length < 2, duDh = !it || D.tong >= DU_DH;   // ro: đã biết chắc ai đứng cuối · trận người thật còn từ hai người đang đánh thì chưa biết
    const th = r === 1 ? 60 : r === 2 ? 40 : r === 3 ? 30 : r <= 10 ? 20 : r <= 25 ? 12 : r <= 50 ? 8 : 4, tr = it ? Math.max(1, Math.round(th * clamp(0.2 + D.tong * 0.04, 0.28, 1))) : th; diem(D, tr); q.k += me.k; q.best = q.best ? Math.min(q.best, r) : r; if (win) { q.w++; if (duDh) o.ach.vnvn = (o.ach.vnvn || 0) + 1; } else q.l++; if (ro) q.last = nhat ? `${SV[nhat.team][0]}·${nhat.n}` : o.nm || 'Ngươi';
    const L = [[`+${me.pt} Vạn Giới Lệnh (hạng ${r}: +${tr})`, DIEM.lien.col], ...(v => v ? (cong(o, 'lien', v, true), [[`+${v} Vạn Giới Lệnh thưởng phiên chung`, '#ffe28a']]) : [])(globalThis.__olPhienThuong(D))], k = win ? 1.5 : r <= 3 ? 1.2 : r <= 10 ? 1 : r <= 25 ? 0.8 : 0.55;
    if (D.tinh) L.push(...reward(game, { exp: 0.07 * k, gold: (2000 + olMobGold(o.lv) * 50) * k, stone: 12 * k, cong: Math.round(55 * k), gems: r <= 10 ? 1 : 0, gemL: o.lv >= 60 ? 3 : 2, gear: win ? [4, 3] : r <= 10 ? [3] : [], items: { ...(r <= 25 ? { phuongvu: 1 } : {}), ...(win ? { bua_bh: 1 } : {}), ...(r <= 10 ? { vbr: r === 1 ? 3 : r <= 3 ? 2 : 1 } : {}) } })); else L.push([`Đã nhận đủ phần thưởng ${DAILY.lien} trận hôm nay, Vạn Giới Lệnh vẫn tính`, DIM]);
    if (globalThis.__olKhiThuong && D.tinh) L.push(...globalThis.__olKhiThuong(game, 'lien', r)); if (globalThis.__olVoDich && duDh && (!it || win)) globalThis.__olVoDich(o, nhat || { me: 1, sv: T.me.team });
    bus.emit('ol_lien', r); { const s = `【Liên server】 ${nhat ? `${SV[nhat.team][0]} · ${nhat.n}` : `${SV[T.me.team][0]} · ${o.nm || 'Một đạo hữu'}`} vượt ${D.tong - 1} ${it ? 'đối thủ, đứng lại cuối cùng ở Vạn Giới Chiến Trường!' : 'cao thủ, trở thành Người Trên Vạn Người!'}`; if (!it) serverNews(s, { col: '#ffd76a' }); else if (win) loanTin(s); } const S = [...T.L, ...(T.NG || []), { me: 1, n: o.nm || 'Ngươi', team: T.me.team, k: me.k, tf: T.me.tf, rank: r }].filter(l => l.rank).sort((a, b) => a.rank - b.rank), i = S.findIndex(l => l.me), B = S.slice(0, 11); if (i > 10) B[10] = S[i];
    xongTran(game, { win, bg: win ? 'olu_vnvn' : 'olu_lienbg', bgA: win ? 0.12 : 0.4, col: win ? '#ffd76a' : r <= 10 ? '#cfe0ff' : undefined, plaque: win && duDh ? 'vnvn' : null, title: win ? 'ĐỆ NHẤT LIÊN SERVER' : `HẠNG ${r} / ${D.tong}`, sub: `${win ? duDh ? 'Sống sót cuối cùng, nhận danh hiệu' : `Sống sót cuối cùng (trận từ ${DU_DH} người mới có danh hiệu)` : ro ? `${it ? 'Người đứng cuối cùng' : 'Người Trên Vạn Người'} trận này: ${q.last}` : 'Những người còn lại vẫn đang đánh'} · hạ ${me.k} người · Tăng Phúc mạnh ×${he(T.me).toFixed(1).replace('.', ',')} · ngã ${me.d} lần`, lines: L, bang: { title: 'Bảng sống sót', head: ['Tên', 'Server', 'Hạ', 'Tăng Phúc'], w: [0, 330, 415, 505], rows: B.map(l => ({ i: l.rank, me: l.me || l.ng, col: SV[l.team][2], c: [l.n + (l.boT ? ' (rời trận)' : ''), SV[l.team][0], l.k, `×${he(l).toFixed(1).replace('.', ',')}`] })) }, again: ['Vào trận nữa', () => { const g = G(), n = D.nhanh; instLeave(g); setTimeout(() => lienStart(G(), n), 80); }] });
  },
  ground(g, game, D) {
    const t = now() / 1000, p = game.player; if (game.scene.id === MAIN) {
      if (D.t < TG.mo - 6) return; const R = D.R, w = game.scene.def.w, h = game.scene.def.h; g.save(); g.beginPath(); g.rect(-600, -600, w + 1200, h + 1200); g.ellipse(CX, CY, Math.max(1, R), Math.max(1, R * RY), 0, 0, 6.28319, true); g.fillStyle = 'rgba(66,18,120,0.34)'; g.fill('evenodd'); g.strokeStyle = 'rgba(190,120,255,0.5)'; g.lineWidth = 26; g.beginPath(); g.ellipse(CX, CY, Math.max(1, R), Math.max(1, R * RY), 0, 0, 6.28319); g.stroke(); g.strokeStyle = 'rgba(250,230,255,0.9)'; g.lineWidth = 4; g.stroke(); g.restore();
      const R2 = D.tu ? BK[2] : BK[1]; if (R > R2 + 20) { g.save(); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; g.setLineDash([26, 20]); g.lineDashOffset = -t * 20; g.beginPath(); g.ellipse(CX, CY, R2, R2 * RY, 0, 0, 6.28319); g.stroke(); g.restore(); }   // vòng sẽ dừng ở đâu
      if (D.ng) muiTen(g, p, Math.atan2(CY - p.y, CX - p.x), '#e0c0ff', t);
    } else { const V = nhaCua(D, phe(D)), [x, y] = V[4]; g.save(); g.translate(x, y); g.scale(1, 0.6); for (let i = 0; i < 2; i++) { const u = (t * 0.55 + i / 2) % 1; g.strokeStyle = `rgba(214,150,255,${1 - u})`; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 70 + u * 70, 0, 7); g.stroke(); } g.restore(); if (p && !p.dead && D.cd <= 0 && Math.hypot(p.x - x, p.y - y) > 260) muiTen(g, p, Math.atan2(y - p.y, x - p.x), '#e0c0ff', t); }
  },
  over(ctx, game, D) { if (D.ng && !D.ket) vien(ctx, '150,50,255', 0.27 + 0.07 * Math.sin(now() / 160)); },
  hud(ctx, game, D, { cx, quit }) {
    const w = 590, x = cx - w / 2, y = 6, p = game.player, f = pha(D.t), t = now(), main = game.scene.id === MAIN, me = D.T ? D.T.me : { tf: 0 }, v = D.v; panel(ctx, x, y, w, 74, { alpha: 0.88, col: D.tu ? '#ff7a6a' : f ? '#c9a0ff' : undefined });
    txt(ctx, D.tu ? 'SINH TỬ KỲ · hết hồi sinh' : f ? 'Vòng Thiên Phạt đang thu hẹp' : 'Tự do chinh chiến', x + 16, y + 25, 16, D.tu ? '#ff9a8a' : f ? '#d9b8ff' : GOLD, { bold: true, max: 262 }); const nx = D.tu ? (D.t < TG.het ? ['Vòng khép hẳn sau', TG.het] : ['Vòng đã khép', TG.het]) : f ? ['Sinh Tử Kỳ sau', TG.tu] : ['Vòng thu sau', TG.mo]; txt(ctx, `${nx[0]} ${mmss((nx[1] - D.t) / v)}`, x + 16, y + 47, 14, nx[1] - D.t < 20 * v ? '#ff9a7a' : INK, { bold: true }); txt(ctx, main ? 'Vạn Giới Chiến Trường' : `${nhaCua(D, phe(D))[1]} · vực của ${SV[phe(D)][0]}`, x + 16, y + 65, 12, DIM, { max: 250 });
    txt(ctx, 'Còn', cx + 6, y + 22, 13, DIM, { align: 'center' }); txt(ctx, String(D.song), cx + 6, y + 53, 32, D.tu ? '#ffd0c0' : '#fff3d8', { align: 'center', bold: true, stroke: 5 }); txt(ctx, D.phong && !D.it && D.T && D.T.NG.length ? `/ ${D.tong} · cùng ${D.T.NG.filter(g => !g.roi).length} bạn` : `/ ${D.tong} người`, cx + 6, y + 69, 12, D.phong ? '#9fe68a' : DIM, { align: 'center' });
    wic(ctx, 6, x + w - 216, y + 12, 52, me.tf ? 1 : 0.45); txt(ctx, 'Tăng Phúc', x + w - 156, y + 27, 13, me.tf ? '#ffe28a' : DIM, { bold: true }); txt(ctx, `mạnh ×${he(me).toFixed(1).replace('.', ',')}`, x + w - 156, y + 50, 19, me.tf ? '#ffd76a' : INK, { bold: true, stroke: 3 }); for (let i = 0; i < TF_MAX; i++) { ctx.fillStyle = i < me.tf ? '#ffcf5a' : 'rgba(255,255,255,0.16)'; ctx.fillRect(x + w - 156 + i * 14, y + 59, 11, 6); }
    const y2 = y + 98; txt(ctx, `Vạn Giới Lệnh ${D.me.pt} · hạ ${D.me.k} · quái ${D.me.q} · ngã ${D.me.d}`, x + 4, y2, 13.5, '#cfe0ff', { bold: true, stroke: 3, max: 400 }); if (D.ng) txt(ctx, `Ngoài vòng: mất ${(dot(D) * 100).toFixed(1).replace('.', ',')}% khí huyết mỗi giây, chạy vào trong!`, x + 4, y2 + 20, 14, '#e6b8ff', { bold: true, stroke: 4, max: 480 }); else if (!main && D.cd <= 0) txt(ctx, 'Đi theo mũi tên tới cổng để sang chiến trường chính', x + 4, y2 + 20, 13, '#e0c0ff', { bold: true, stroke: 3, max: 420 }); quit(x + w - 70, y + 82);
    D.feed.filter(q => t - q.t < 8000).forEach((q, i) => txt(ctx, q.s, 16, 182 + i * 21, 13.5, q.col, { bold: true, stroke: 3, max: 360 })); if (p.dead && !D.tu) txt(ctx, `Hồi sinh ở ${nhaCua(D, phe(D))[1]} sau ${Math.ceil(D.pd || 0)}…`, W / 2, H / 2 - 60, 26, '#ffb08a', { align: 'center', bold: true, stroke: 5 }); if (D.cd > 0 && D.cd < 5) txt(ctx, String(Math.ceil(D.cd)), W / 2, H / 2 - 40, 74, '#fff', { align: 'center', bold: true, stroke: 9 });
  },
};
MODE.lien = LIEN;
function muiTen(g, p, an, col, t) { g.save(); g.translate(p.x + Math.cos(an) * 94, p.y - 6 + Math.sin(an) * 58); g.rotate(Math.atan2(Math.sin(an) * 0.62, Math.cos(an))); g.globalAlpha = 0.65 + 0.25 * Math.sin(t * 4); g.fillStyle = col; g.strokeStyle = 'rgba(20,8,30,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(17, 0); g.lineTo(-11, -11); g.lineTo(-4, 0); g.lineTo(-11, 11); g.closePath(); g.stroke(); g.fill(); g.restore(); }
function orbVe(g, o) { const s = 58 + 6 * Math.sin(now() / 90); g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(o.x, o.y, 4, o.x, o.y, 62); q.addColorStop(0, 'rgba(255,220,120,0.75)'); q.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = q; g.fillRect(o.x - 62, o.y - 62, 124, 124); g.restore(); wic(g, 6, o.x - s / 2, o.y - s / 2, s); }

// ---------- ảnh hưởng tới người chơi ----------
const Dl = game => { const D = game && game._inst; return D && D.kind === 'lien' && !D.done && D.T ? D : null; };
HX.deal.push(game => { const D = Dl(game); return D ? he(D.T.me) : 1; });
HX.shield.push((game, p, n) => { const D = Dl(game); return D ? n / he(D.T.me) : n; });
HX.over.push((ctx, p) => { const D = Dl(G()); if (D && D.T.me.tf) aura(ctx, p.x, p.y + 8, D.T.me.tf, 250); });
HX.chips.push(() => { const D = Dl(G()); return D && D.T.me.tf ? [['✦', '#ffd76a', '×' + he(D.T.me).toFixed(1).replace('.', ',')]] : []; });
HX.mini.push((dot2, game, ic, ctx, X, Y) => {
  const D = Dl(game); if (!D) return; D.T.cham(dot2); const s = game.scene; if (s.id === MAIN) { const el = (R, c, w, d) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(d || []); ctx.beginPath(); ctx.ellipse(X(CX), Y(CY), Math.max(1, X(CX + R) - X(CX)), Math.max(1, Y(CY + R * RY) - Y(CY)), 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }; if (D.t > TG.mo - 12) { el(D.R, '#2a0a4a', 4); el(D.R, '#d9a0ff', 2); } const R2 = D.tu ? BK[2] : BK[1]; if (D.R > R2 + 30) el(R2, 'rgba(255,255,255,0.75)', 1, [4, 3]); } else { const g = nhaCua(D, phe(D))[4]; ic(g[0], g[1], '#e0a0ff', 5); }
});

// ---------- BẢNG HOẠT ĐỘNG ----------
TABS.push(['lien', 'Đại Chiến Liên Server', 'olu_lienbg']); LEFT.lien = (o, A) => o.lv < LIEN_LV ? `mở ở cấp ${LIEN_LV}` : `${Math.max(0, DAILY.lien - (A.lien || 0))} trận có thưởng`;
const huy = (ctx, sv, x, y, s) => { const q = SV[sv]; ctx.save(); ctx.fillStyle = 'rgba(10,8,14,0.85)'; ctx.strokeStyle = q[2]; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y + s * 0.12, s, s * 0.76, 7); ctx.fill(); ctx.stroke(); ctx.restore(); txt(ctx, q[0], x + s / 2, y + s * 0.65, s * 0.42, q[2], { align: 'center', bold: true }); };
VIEW.lien = (ctx, game, o, A, x, y, w, h) => {
  const tab = ui.lienTab || 'tran', q = so(o, 'lien'), a = tab === 'tran'; ctx.save(); ctx.beginPath(); ctx.roundRect(x - 6, y - 4, w + 8, h + 8, 12); ctx.clip(); cover(ctx, 'olu_lienbg', x - 6, y - 4, w + 8, h + 8); const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, `rgba(8,8,22,${a ? 0.2 : 0.72})`); gr.addColorStop(a ? 0.45 : 0.2, `rgba(8,8,22,${a ? 0.5 : 0.82})`); gr.addColorStop(1, 'rgba(8,8,22,0.92)'); ctx.fillStyle = gr; ctx.fillRect(x - 6, y - 4, w + 8, h + 8); ctx.restore();
  txt(ctx, 'Đại Chiến Liên Server', x + 12, y + 32, 26, '#ffe9a0', { bold: true, stroke: 5 }); tabCon(ctx, [['tran', 'Vào trận'], ['doi', 'Đổi quà'], ['bang', 'Xếp hạng']], tab, id => { ui.lienTab = id; }, x + w - 440, y + 8);
  if (tab === 'doi') return drawDoi(ctx, game, 'lien', x + 12, y + 66, w - 24); if (tab === 'bang') return drawXH(ctx, game, 'lien', x + 12, y + 62, w - 24, h - 70, (c, s, cx, cy, z) => huy(c, s, cx, cy, z));
  txt(ctx, coBot() ? '5 server, mỗi server 20 người, xuất phát từ 5 vực rồi hội về Vạn Giới Chiến Trường. Chỉ một người đứng lại cuối cùng.' : 'Mỗi tổ đội là một server, xuất phát từ 5 vực rồi hội về Vạn Giới Chiến Trường. Chỉ một người đứng lại cuối cùng. Vào cùng một tổ đội thì mỗi người một server.', x + 12, y + 60, 14.5, '#fff3d8', { stroke: 4, max: w - 40 }); const cw = (w - 24 - 4 * 10) / 5;
  VUC.forEach((V, i) => { const cx = x + 12 + i * (cw + 10), cy = y + 78; ctx.fillStyle = 'rgba(10,9,20,0.6)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, 124, 12); ctx.fill(); ctx.strokeStyle = V[2]; ctx.lineWidth = 1.5; ctx.stroke(); wic(ctx, V[3], cx + cw / 2 - 42, cy + 6, 84); txt(ctx, V[1], cx + cw / 2, cy + 110, 15.5, V[2], { align: 'center', bold: true, stroke: 3, max: cw - 10 }); });
  const y1 = y + 214, lw = Math.round(w * 0.63); ctx.fillStyle = 'rgba(10,9,20,0.62)'; ctx.beginPath(); ctx.roundRect(x + 12, y1, lw, 312, 14); ctx.fill();
  [['1', 'Tự do chinh chiến', 'Săn quái ở vực nhà hoặc qua cổng đánh người server khác. Gục ngã thì 5 giây', 'sau hồi sinh ở vực nhà.', '#ffe28a'], ['2', 'Vòng Thiên Phạt', 'Vòng sét thu dần về giữa chiến trường, đứng ngoài vòng mất khí huyết.', '', '#d9b8ff'], ['3', 'Sinh Tử Kỳ', 'Vòng nhỏ tới mức thì hết hồi sinh, ai cũng là địch. Hạ một người nhận Tăng Phúc:', 'hồi 20% khí huyết, mạnh thêm 20% mỗi viên, dồn tới mạnh gấp 3.', '#ff9a8a'], ['4', 'Người Trên Vạn Người', coBot() ? 'Người cuối cùng còn sống nhận danh hiệu có hiệu ứng và nhiều điểm nhất.' : `Người cuối cùng còn sống nhận nhiều điểm nhất. Trận từ ${DU_DH} người mới có danh hiệu,`, coBot() ? '' : 'trận càng đông điểm theo hạng càng cao.', '#ffd76a']].forEach(([n, s, a1, a2, c], i) => { const by = y1 + 14 + i * 74; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 40, by + 24, 17, 0, 7); ctx.fill(); txt(ctx, n, x + 40, by + 31, 19, '#1a0e12', { align: 'center', bold: true }); txt(ctx, s, x + 70, by + 18, 17, c, { bold: true }); txt(ctx, a1, x + 70, by + 39, 14, INK, { max: lw - 76 }); if (a2) txt(ctx, a2, x + 70, by + 57, 14, INK, { max: lw - 76 }); });
  const rx = x + 24 + lw, rw = w - lw - 36; ctx.fillStyle = 'rgba(10,9,20,0.62)'; ctx.beginPath(); ctx.roundRect(rx, y1, rw, 312, 14); ctx.fill(); txt(ctx, 'Vạn Giới Lệnh', rx + 16, y1 + 28, 17, GOLD, { bold: true }); [['Hạ một người', '+3'], ['Hạ người ở Sinh Tử Kỳ', '+6'], ['Hạ quái · tinh anh', '+1 · +4'], ['Theo thứ hạng', 'tới +60']].forEach(([s, n], i) => { txt(ctx, s, rx + 16, y1 + 58 + i * 27, 14.5, INK, { max: rw - 120 }); txt(ctx, n, rx + rw - 16, y1 + 58 + i * 27, 15, DIEM.lien.col, { align: 'right', bold: true }); });
  wic(ctx, 5, rx + 12, y1 + 164, 48); txt(ctx, `Đang có ${fmt(q.n)}`, rx + 66, y1 + 186, 17, DIEM.lien.col, { bold: true, max: rw - 76 }); txt(ctx, `hạng cao nhất ${q.best || '–'} · hạ ${fmt(q.k)} người`, rx + 66, y1 + 206, 13, DIM, { max: rw - 76 }); if (q.last) txt(ctx, `Trận trước: ${q.last} đứng đầu`, rx + 16, y1 + 238, 13.5, '#ffd76a', { max: rw - 28 }); txt(ctx, `Thưởng thêm: ${Math.max(0, DAILY.lien - (A.lien || 0))}/${DAILY.lien} trận hôm nay`, rx + 16, y1 + 264, 14, '#9fe68a', { bold: true, max: rw - 28 }); dongBan(ctx, x + 14, y + h - 74, w - 320); globalThis.__olVePhien(ctx, game, 'lien', x + 12, y + h - 66, w - 316);
  const by = y + h - 64, ok = o.lv >= LIEN_LV; button(ctx, ok ? 'Vào đại chiến' : `Cần cấp ${LIEN_LV}`, x + w - 292, by, 280, 52, () => lienStart(game, ui.lienNhanh), { size: 19, primary: ok });
};
