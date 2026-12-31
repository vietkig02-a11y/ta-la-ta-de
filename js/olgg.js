// ============================================================
// TÀI KHOẢN VÀ BẢN LƯU TRÊN MÁY CHỦ (bản Online). Chạy khi js/olcfg.js có OL_CLOUD (nút Google cần thêm OL_GOOGLE_ID); máy chủ: server/src/taikhoan.js
//  · Tài khoản tên + mật khẩu: mật khẩu được băm ngay trong máy (PBKDF2 120.000 vòng, muối theo tên) rồi mới gửi đi; máy chủ không bao giờ thấy mật khẩu thật
//  · Nút Google do chính Google vẽ (accounts.google.com/gsi/client). Bấm xong Google trả một mã, game gửi mã đó cho máy chủ; máy chủ tự kiểm rồi cấp phiên đăng nhập
//  · Game vẫn đọc, ghi nhân vật trong máy như cũ. Phần này đứng ngoài: mỗi phút một lần (máy chủ chỉ định), lúc rời trang hay đẩy game xuống nền, và trước khi tải lại để lấy bản cập nhật (cong.js chờ gửi xong), ô nhân vật nào đổi thì gửi lên máy chủ
//  · Thư trả lời của một lần gửi có thể không tới nơi (rời trang, rớt mạng, máy chủ vừa được đăng lại): máy chủ nhớ phiên nào ghi gần nhất và báo lại (toi). Bản trên máy chủ do chính máy này gửi thì bản trong máy là bản nối tiếp của nó: giữ bản trong máy, gửi tiếp, không hỏi và không báo "máy khác vừa lưu"
//  · Lúc đăng nhập và lúc mở trang: so số rev với máy chủ, xét từng ô nhân vật. Chỉ một bên đổi thì lấy bên đó; cả hai cùng đổi thì lấy bản trên máy chủ, trừ khi bản trong máy này đã luyện xa hơn (lúc đó mới hỏi). Nhờ vậy không dùng máy thứ hai để quay lại lúc trước được
//  · Máy chủ tự kiểm bản lưu (server/src/kiem.js). Bản nào vô lý thì không nhận, game lấy lại bản tốt gần nhất trên máy chủ rồi tải lại trang
//  · Đang chơi mà máy khác lưu đè (409) thì máy này ngừng gửi và báo tải lại trang, không tự ghi đè lên nhau
//  · Máy chủ cho biết mỗi ô còn được tăng bao nhiêu (kiem): js/olnhan.js dùng để nhận bạc, đồ của người khác không quá mức. Chủ game tặng quà thì xin phiếu (ggPhieu), người nhận đổi phiếu (ggNhan)
//  Trạng thái tt: 'cho' chưa so được với máy chủ · 'ok' · 'lech' máy khác vừa lưu · 'het' phiên hết hạn · 'tuchoi' máy chủ không nhận bản lưu
// ============================================================
import { KIN } from './hk.js?v=691235';
import { OL_GOOGLE_ID, OL_CLOUD, OL_MUA } from './olcfg.js?v=691235';
import { khoDoc, khoGhi, khoXoa, khoSo, khoSan, khoDong, khoDaXoa } from './olkho.js?v=691235';
import { datGio } from './olgio.js?v=691235';

const CLOUD = String(OL_CLOUD || '').replace(/\/+$/, ''), O = 3; let NHIP = 60000;
export const ggOn = () => !!(OL_GOOGLE_ID && CLOUD), mkOn = () => !!CLOUD;
async function goi(m, p, tok, body, keep) {
  const txt = body ? JSON.stringify(body) : undefined; let r;
  try { r = await fetch(CLOUD + p, { method: m, headers: { ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...(txt ? { 'content-type': 'application/json' } : {}) }, body: txt, keepalive: !!keep && (!txt || new Blob([txt]).size < 60000) }); }
  catch (e) { const er = new Error('Không nối được máy chủ tài khoản.'); er.mang = 1; throw er; }
  let d = null; try { d = await r.json(); } catch (e) { /* không có nội dung */ } if (!r.ok) { const er = new Error((d && d.loi) || 'Máy chủ báo lỗi ' + r.status + '.'); er.s = r.status; throw er; } return d;
}

// ---------- nút Google ----------
let gsi = null;
const taiGsi = () => gsi || (gsi = new Promise((ok, no) => {
  if (globalThis.google && globalThis.google.accounts && globalThis.google.accounts.id) return ok();
  const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = () => ok(); s.onerror = () => { gsi = null; no(new Error('Không tải được phần đăng nhập của Google.')); }; document.head.appendChild(s);
}));
export async function ggNut(el, onCred) {
  await taiGsi(); const id = globalThis.google.accounts.id; id.initialize({ client_id: OL_GOOGLE_ID, callback: r => { if (r && r.credential) onCred(r.credential); }, auto_select: false, cancel_on_tap_outside: true });
  if (el.isConnected) id.renderButton(el, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: Math.max(200, Math.min(320, el.clientWidth || 320)) });
}
export const ggVao = cred => goi('POST', '/auth/google', null, { credential: cred });
export const ggLay = tok => goi('GET', '/save', tok);

// ---------- tài khoản tên + mật khẩu ----------
const hex = u => [...u].map(b => b.toString(16).padStart(2, '0')).join('');
export const chuanTen = t => String(t || '').normalize('NFC').trim().replace(/\s+/g, ' ');
async function mkBam(ten, pass) { const E = new TextEncoder(), k = await crypto.subtle.importKey('raw', E.encode(pass), 'PBKDF2', false, ['deriveBits']);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: E.encode('tld-mk-v1:' + chuanTen(ten).toLowerCase()), iterations: 120000, hash: 'SHA-256' }, k, 256))); }
export const mkDk = async (ten, pass) => goi('POST', '/auth/mk/dk', null, { ten: chuanTen(ten), mk: await mkBam(ten, pass) });     // → { tok, ten } · lỗi .s: 409 tên đã có người dùng
export const mkVao = async (ten, pass) => goi('POST', '/auth/mk/vao', null, { ten: chuanTen(ten), mk: await mkBam(ten, pass) });   // → { tok, ten } · lỗi .s: 404 chưa có tên này, 401 sai mật khẩu, 429 tạm khóa · .mang: không nối được
export const mkDoi = async (ten, cu, moi) => { if (!D || !D.M.tok) throw new Error('Phiên đăng nhập đã hết, hãy đăng nhập lại.'); return goi('POST', '/auth/mk/doi', D.M.tok, { cu: await mkBam(ten, cu), moi: await mkBam(ten, moi) }); };

// ---------- đồng bộ ----------
const doc = khoDoc, ghi = (k, v, so) => { v == null ? khoXoa(k) : khoGhi(k, v, so); };   // nhân vật và phiên đăng nhập: qua kho niêm phong
const docC = b => { try { return +localStorage.getItem(b + '#cur') || 0; } catch (e) { return 0; } }, ghiC = (b, v) => { try { localStorage.setItem(b + '#cur', String(v || 0)); } catch (e) { /* máy đầy */ } };   // ô đang chơi
const bam = s => { if (s == null) return ''; let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < s.length; i++) { const k = s.charCodeAt(i); a = Math.imul(a ^ k, 0x01000193); b = Math.imul(b ^ (k + 77), 0x85ebca6b); } return s.length + '.' + (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const kM = base => 'tld_gg:' + base, kO = (base, i) => base + (i ? '#' + i : '');
const may = d => { const chars = [0, 1, 2].map(i => doc(kO(d.base, i))); return { chars, mat: chars.map((s, i) => s == null && !!d.M.h[i] && !khoDaXoa(kO(d.base, i))), cur: Math.max(0, Math.min(O - 1, docC(d.base))) }; };   // mat: ô này trước có nhân vật, nay trống mà người chơi không hề xóa (dữ liệu trình duyệt bị mất hoặc hỏng): lấy lại từ máy chủ, đừng báo máy chủ xóa theo
const tien = s => { try { const l = JSON.parse(s).ol; return l.lv * 1e13 + Math.min(9e12, l.exp || 0); } catch (e) { return -1; } };   // đã luyện tới đâu
const doi = (d, L) => L.chars.map((s, i) => !L.mat[i] && bam(s) !== (d.M.h[i] || ''));
const luuM = d => ghi(kM(d.base), JSON.stringify(d.M));
let D = null;   // tài khoản (Google hoặc tên + mật khẩu) đang theo: { base, M: { tok, rev, h: [băm 3 ô lần đồng bộ gần nhất], cur }, tt, luc, dang, muon, bao, hoi, iv, san }

function loi(d, e) {
  const bao = (tt, m) => { if (d.tt !== tt && D === d) d.bao(m); d.tt = tt; };
  if (e.s === 409) bao('lech', 'Tài khoản này vừa được lưu từ máy khác. Hãy tải lại trang để lấy bản mới nhất; máy này tạm ngừng gửi bản lưu lên máy chủ.');
  else if (e.s === 401) bao('het', 'Phiên đăng nhập đã hết. Mở Chức năng → Tài khoản để đăng nhập lại, nhân vật trong máy vẫn còn.');
  else if (e.s === 426) bao('cu', 'Game vừa có bản mới: hãy tải lại trang để tiếp tục lưu nhân vật lên máy chủ.');
  else if (e.s === 422 || e.s === 413) bao('tuchoi', 'Máy chủ không nhận bản lưu: ' + e.message);
}   // 429 hoặc rớt mạng: để nhịp sau thử lại
async function day(d, ep, keep) {   // gửi các ô đã đổi lên máy chủ · ep: ghi đè dù máy chủ đã có bản khác
  if (!d || d.dang || !d.M.tok || (d.tt !== 'ok' && !ep)) return; const L = may(d), X = doi(d, L); if (!ep && !X.some(Boolean) && L.cur === d.M.cur) return;
  const chars = {}, sq = {}; L.chars.forEach((s, i) => { if (X[i] || (ep && !L.mat[i])) { chars[i] = s; sq[i] = khoSo(kO(d.base, i)); } }); d.dang = 1; d.e = 0;
  try { const r = await goi('PUT', '/save', d.M.tok, { base: d.M.rev, mua: OL_MUA, chars, sq, cur: L.cur, ep: ep ? true : undefined }, keep); if (d.bo) return; d.M.rev = r.rev; for (const i in chars) if (!(r.bo && r.bo[i])) d.M.h[i] = bam(chars[i]); if (r.kiem) for (const i of Object.keys(chars)) if (chars[i] == null) d.K[i] = null; else if (r.kiem[i]) d.K[i] = r.kiem[i]; d.M.cur = L.cur; luuM(d); d.tt = 'ok'; d.luc = d.gui = Date.now(); if (r.bo) await layLai(d, r.bo); }
  catch (e) { d.e = e.s || -1; loi(d, e); if (e.s === 429 && !d.h9) d.h9 = setTimeout(() => { d.h9 = 0; if (D === d) day(d); }, 5000); } finally { d.dang = 0; }
}
// máy chủ không nhận bản của vài ô (bo: { ô: lý do }): ô nào máy chủ còn giữ bản tốt trước đó thì lấy bản đó về. Đúng nhân vật đang chơi thì tải lại trang
async function layLai(d, bo) {
  let r = null; try { r = await ggLay(d.M.tok); } catch (e) { /* rớt mạng: lần gửi sau máy chủ lại báo */ } if (D !== d || !r) return; if (r.kiem) d.K = r.kiem; let nap = 0; const cur = docC(d.base);
  for (const i of Object.keys(bo).map(Number)) { const s = r.chars[i]; if (s == null) { if (!d.baoBo) { d.baoBo = 1; d.bao(`Máy chủ không nhận nhân vật ô ${i + 1}: ${bo[i]}. Nhân vật này chỉ nằm trong máy, không sang máy khác được.`); } continue; } ghi(kO(d.base, i), s, (r.sq || [])[i] || 0); d.M.h[i] = bam(s); d.bao(`Máy chủ không nhận bản lưu của nhân vật ô ${i + 1}: ${bo[i]}. Đang lấy lại bản tốt gần nhất.`); if (i === cur) nap = 1; }
  luuM(d); if (!nap) return; let L = []; try { L = JSON.parse(sessionStorage.getItem('tld_lai') || '[]').filter(t => Date.now() - t < 120e3); sessionStorage.setItem('tld_lai', JSON.stringify([...L, Date.now()])); } catch (e) { /* không nhớ được thì thôi */ }
  khoDong(); d.tt = 'lech'; if (L.length < 2) setTimeout(() => location.reload(), 3500);   // không bao giờ tải lại trang mãi
}
function nhan(d, r) { r.chars.forEach((s, i) => ghi(kO(d.base, i), s, (r.sq || [])[i] || 0)); ghiC(d.base, r.cur); d.M.rev = r.rev; d.M.h = r.chars.map(bam); d.M.cur = r.cur || 0; luuM(d); d.luc = Date.now(); }
const keo = d => d.kd || (d.kd = keo1(d).finally(() => { d.kd = null; }));   // không so hai lần cùng lúc
const thuLai = d => { if (!d.hk) d.hk = setTimeout(() => { d.hk = 0; if (D === d && d.tt === 'cho') keo(d); }, Math.min(60000, 2500 * 2 ** (d.lk = (d.lk || 0) + 1))); };   // chưa hỏi được máy chủ: hỏi lại sớm (5, 10, 20… giây), không chờ tới nhịp lưu
async function keo1(d) {   // so với máy chủ. d.muon: người chơi đã vào game rồi → không được thay bản lưu dưới chân họ, chỉ báo
  await khoSan(); let r; try { r = await ggLay(d.M.tok); } catch (e) { loi(d, e); if (!e.s || e.s >= 500 || e.s === 429) thuLai(d); return; } if (D !== d) return; d.lk = 0; CHU = r.chu ? 1 : 0; if (r.gio) datGio(r.gio); if (r.kiem) d.K = r.kiem; if (r.nhip >= 30 && r.nhip <= 3600 && r.nhip * 1000 !== NHIP) { NHIP = r.nhip * 1000; nhip(d); }
  const L = may(d), coMay = L.chars.some(Boolean), coChu = r.chars.some(Boolean);
  L.mat.forEach((m, i) => { if (m && r.chars[i] != null) { ghi(kO(d.base, i), r.chars[i], (r.sq || [])[i] || 0); L.chars[i] = r.chars[i]; d.M.h[i] = bam(r.chars[i]); } }); L.mat = [false, false, false];
  if (r.rev === d.M.rev && r.sq) L.chars.forEach((a, i) => { if (a != null && r.chars[i] != null && khoSo(kO(d.base, i)) < r.sq[i]) { ghi(kO(d.base, i), r.chars[i], r.sq[i]); d.M.h[i] = bam(r.chars[i]); } });   // máy chủ đang giữ bản do chính máy này gửi mà bản trong máy lại có số thứ tự nhỏ hơn: đã bị thay bằng bản cũ, lấy lại bản đúng
  if (r.rev === d.M.rev) { d.tt = 'ok'; luuM(d); return day(d); }                                                   // máy chủ chưa đổi từ lần trước: có gì mới thì gửi lên
  if (!coChu) { d.M.rev = r.rev; d.M.h = ['', '', '']; d.tt = 'ok'; luuM(d); return coMay ? day(d, true) : null; }   // máy chủ trống: đưa nhân vật trong máy lên
  const cuaToi = i => !!r.toi && khoSo(kO(d.base, i)) >= ((r.sq || [])[i] || 0);   // bản trên máy chủ do chính phiên này gửi (thư trả lời không tới nơi) và bản trong máy không cũ hơn nó: bản trong máy là bản nối tiếp
  const giu = L.chars.map((a, i) => { const b = r.chars[i], h = d.M.h[i] || '', ca = bam(a) !== h, cb = bam(b) !== h; return a === b ? 0 : cuaToi(i) ? 1 : !ca ? 0 : !cb ? 1 : tien(a) > tien(b) ? 2 : 0; });   // từng ô: 0 lấy bản máy chủ · 1 chỉ máy này đổi (hoặc bản máy chủ là của chính máy này), giữ · 2 cả hai cùng đổi mà bản trong máy luyện xa hơn: hỏi
  if (d.muon && giu.some((g, i) => g !== 1 && L.chars[i] !== r.chars[i])) return loi(d, { s: 409 });   // đang chơi mà có ô phải lấy bản của máy khác: chỉ báo
  if (giu.includes(2)) { const chon = await d.hoi(); if (D !== d) return; if (d.muon) return loi(d, { s: 409 }); if (chon) giu.forEach((g, i) => { if (g === 2) giu[i] = 0; }); }
  const may0 = L.chars, cur = d.muon || giu.some(Boolean) ? L.cur : r.cur; nhan(d, { ...r, chars: r.chars.map((s, i) => giu[i] ? may0[i] : s), cur }); d.M.h = r.chars.map(bam); d.M.cur = r.cur || 0; luuM(d); d.tt = 'ok'; if (giu.some(Boolean)) return day(d);   // ô nào giữ bản trong máy thì gửi lên
}
function dung(d, ra) {   // thôi theo tài khoản này: gửi nốt phần chưa gửi · ra: bỏ luôn phiên trên máy chủ (đổi tài khoản)
  clearInterval(d.iv); clearTimeout(d.hk); if (D === d) D = null; const p = day(d, false, true);
  if (ra && d.M.tok) { const tok = d.M.tok; d.M.tok = ''; luuM(d); p.finally(() => goi('POST', '/auth/out', tok, null, true).catch(() => {})); }
}
// ghi phiên vừa nhận sau khi đăng nhập (giữ lại rev và dấu băm cũ của máy này, nếu có)
export function ggPhien(base, tok) { let M = null; try { M = JSON.parse(doc(kM(base))); } catch (e) { /* chưa có */ } if (D && D.base === base) { D.bo = 1; clearInterval(D.iv); D = null; } ghi(kM(base), JSON.stringify({ rev: -1, h: ['', '', ''], cur: 0, ...(M || {}), tok })); }   // bo: lượt gửi dở của phiên cũ không được ghi đè phiên mới
// theo tài khoản có khóa lưu base (null = thôi). o: { bao(lời nhắn), hoi() → Promise<true = lấy bản máy chủ>, muon, ra }
export function ggTheo(base, o = {}) {
  if (D && D.base === base) return D.san; if (D) dung(D, o.ra); if (!base || !mkOn()) return Promise.resolve();
  let M = null; try { M = JSON.parse(doc(kM(base))); } catch (e) { /* chưa đăng nhập Google trên máy này */ } if (!M) return Promise.resolve();
  const d = D = { base, M: { rev: -1, h: ['', '', ''], cur: 0, ...M }, tt: M.tok ? 'cho' : 'het', luc: 0, dang: 0, K: [null, null, null], muon: !!o.muon, bao: o.bao || (() => {}), hoi: o.hoi || (() => Promise.resolve(true)) };
  nhip(d);
  return d.san = d.M.tok ? keo(d) : Promise.resolve();
}
const nhip = d => { clearInterval(d.iv); d.iv = setInterval(() => { if (D !== d || !d.M.tok) return; if (d.tt === 'cho') { d.muon = true; keo(d); } else day(d); }, NHIP); };
export async function chuGame(ma) { if (!D || !D.M.tok) throw new Error('Hãy đăng nhập tài khoản trên máy chủ trước: Chức năng, Tài khoản.'); await goi('POST', '/auth/chu', D.M.tok, { ma }); CHU = 1; }   // nhập mã chủ game: tài khoản đang vào được dùng mã thử từ nay về sau, trên mọi máy
let CHU = 0; export const ggChu = () => !!(D && CHU);   // tài khoản đang vào là của chủ game (máy chủ xác nhận)
export const thuDuoc = () => ggChu() || /^(localhost|127\.0\.0\.1)$/.test(location.hostname); KIN.__olLaChu = thuDuoc;   // ai được dùng mã admin và các nút đặt lại: chủ game, hoặc bản chạy thử trên máy làm game
// chờ lần so đầu tiên với máy chủ xong (tối đa ms) rồi mới cho vào game; quá giờ thì vào luôn, bản máy chủ mới hơn sẽ chỉ được báo chứ không tự thay
export function ggSan(ms = 6000) { const d = D; if (!d) return Promise.resolve(); if (d.tt !== 'cho') { d.muon = true; return Promise.resolve(); } return Promise.race([d.san, new Promise(r => setTimeout(r, ms))]).then(() => { d.muon = true; }); }
export const ggTrang = () => D ? { tt: D.tt, luc: D.luc, base: D.base } : null;
export const ggGap = () => { const d = D; if (d && d.tt === 'ok' && !d.hg) d.hg = setTimeout(() => { d.hg = 0; if (D === d) day(d); }, 1200); };   // vừa giao dịch, mua bán xong: gửi bản lưu lên sớm
KIN.__olGuiGap = ggGap;
// ô đang chơi: máy chủ còn cho tăng bao nhiêu · 'chu' tài khoản chủ game, không giới hạn · null chơi không tài khoản · undefined nhân vật chưa lên máy chủ lần nào
export const ggKiem = () => ggChu() ? 'chu' : !D ? null : D.K[docC(D.base)] || undefined;
export async function ggPhieu(x) { if (!ggChu()) return ''; const r = await goi('POST', '/auth/phieu', D.M.tok, { x }); return r.ph || ''; }   // chủ game bày quà lên bàn giao dịch: phiếu ghi đúng số đang bày
export async function ggNhan(ph) {   // đổi phiếu của chủ game: ô đang chơi được nhận thêm đúng chừng ấy
  const d = D; if (!d || !d.M.tok || ggChu()) return false; const i = docC(d.base); if (!d.K[i]) await day(d); if (D !== d) return false; const r = await goi('POST', '/auth/nhan', d.M.tok, { ph, o: i }); if (D === d && r.kiem) d.K[i] = r.kiem; return !!r.kiem;
}
export const ggNgay = () => { if (!D) return Promise.resolve(); D.muon = true; return D.tt === 'cho' ? keo(D) : day(D); };   // gọi từ bảng tài khoản trong game
for (const e of ['visibilitychange', 'pagehide']) addEventListener(e, () => { if (!D) return; if (e === 'pagehide') { try { dispatchEvent(new Event('tld-save')); } catch (x) { /* chưa vào game */ } }   // rời trang: lưu trong máy trước, để bản gửi đi là bản mới nhất
  if (e === 'pagehide' || (document.hidden && !(Date.now() - D.gui < 30000))) day(D, false, true); });
// sắp tải lại trang để lấy bản cập nhật (cong.js): gửi cho xong phần chưa gửi, trang chờ lời hứa này rồi mới tải lại
const ngu = ms => new Promise(r => setTimeout(r, ms));
async function guiXong(d) { for (let n = 0; n < 4 && D === d && d.M.tok && d.tt === 'ok'; n++) { for (let t = 0; d.dang && t < 60; t++) await ngu(80); const L = may(d); if (!doi(d, L).some(Boolean) && L.cur === d.M.cur) return; await day(d); if (d.e !== 429) return; await ngu(1500); } }   // 429: vừa ghi cách đây mấy giây, chờ rồi gửi lại
addEventListener('tld-len', e => { const d = D; if (d && e.detail && e.detail.cho) e.detail.cho.push(Promise.resolve().then(() => guiXong(d)).catch(() => {})); });
