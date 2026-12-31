// TÀI KHOẢN VÀ BẢN LƯU NHÂN VẬT TRÊN MÁY CHỦ (bản Online "Ta Là Tà Đế"). Hai loại tài khoản: Google, và tên + mật khẩu
//  · POST /auth/google {credential}  máy chơi gửi mã Google vừa cấp → máy chủ tự kiểm chữ ký với khóa công khai của Google, đúng thì trả phiên đăng nhập {tok}
//  · POST /auth/mk/dk  {ten, mk}     đăng ký tài khoản tên + mật khẩu (tên là duy nhất trên máy chủ) → {tok, ten}
//  · POST /auth/mk/vao {ten, mk}     đăng nhập → {tok, ten} · 404 chưa có tên này · 401 sai mật khẩu · 429 sai nhiều lần, tạm khóa
//  · POST /auth/mk/doi {cu, moi}     (Bearer) đổi mật khẩu, bỏ phiên trên các máy khác
//    mk không phải mật khẩu thật: máy chơi đã băm mật khẩu (PBKDF2, 120.000 vòng, muối theo tên) rồi mới gửi; máy chủ băm thêm lần nữa với muối riêng rồi mới giữ
//  · GET  /save                      (Authorization: Bearer tok) → {rev, chars: [3 bản lưu | null], sq: [số thứ tự từng ô], cur, mua, nhip, gio, chu, toi}   nhip: máy chơi nên gửi bản lưu mỗi bao nhiêu giây · chu: 1 nếu là tài khoản chủ game · toi: 1 nếu lần ghi gần nhất là của chính phiên đăng nhập này
//  · PUT  /save {base, mua, chars: {ô: bản lưu | null}, sq: {ô: số thứ tự}, cur, ep}  ghi các ô đã đổi → {rev, kiem: {ô: …}, bo?: {ô: lý do}}; ô nằm trong bo là bản không nhận, máy chủ vẫn giữ bản tốt trước đó. base là số rev máy chơi đang giữ: lệch mà lần ghi gần nhất là của phiên khác nghĩa là máy khác vừa ghi → 409, trừ khi ep (ghi đè) · mua khác mùa đang chạy (trang game cũ) → 426
//    kiem: từng ô { x: 6 con số của bản đang giữ, T: hũ còn được tăng bao nhiêu, t: lúc ghi } (kiem.js) để máy chơi biết trước còn nhận được bao nhiêu từ người khác; GET trả mảng 3 ô
//  · POST /auth/phieu {x: [0, bạc, 0, đá, 0, ngọc và phù]}  (tài khoản chủ game) → {ph}: phiếu tặng, dùng một lần trong 10 phút · POST /auth/nhan {ph, o: ô} (người nhận) → {kiem}: hũ của ô ấy được cộng thêm đúng số trên phiếu
//  · POST /auth/out                  bỏ phiên này
//  · POST /auth/chu {ma}             (Bearer) nhận quyền chủ game cho tài khoản này bằng mã chủ game; máy chủ chỉ giữ băm SHA-256 của mã (biến CHU_MA)
//  · POST /auth/xoa {mk}             (Bearer) xóa hẳn tài khoản và mọi bản lưu của nó trên máy chủ; tài khoản tên + mật khẩu phải gửi kèm mật khẩu
//  Mỗi tài khoản là một Durable Object riêng (Google: theo mã sub; tên + mật khẩu: theo băm của tên). Máy chủ chỉ giữ: tên, bản lưu, phiên (dạng băm), băm mật khẩu. Không giữ email.
//  Chống dò mật khẩu: sai 5 lần thì tạm khóa đăng nhập tài khoản đó (1 phút, gấp đôi dần tới 15 phút); mỗi địa chỉ mạng có hạn mức số lần đăng ký và đăng nhập.
//  Từng bản lưu được kiểm (kiem.js): sai khuôn, số trái luật game, tăng nhanh quá mức có thể, hoặc cũ hơn bản đang giữ (quay lại lúc trước) thì không nhận. Bản không nhận gần nhất của mỗi ô cất riêng ở ngăn x0…x2 để xem lại khi người chơi kêu oan. Tài khoản chủ game thì khỏi kiểm.
import { DurableObject } from 'cloudflare:workers';
import { WEB, MUA, DOT, NAN } from './web.js';
import { luat, tomTat, tang, huDay } from './kiem.js';

const CERTS = 'https://www.googleapis.com/oauth2/v3/certs', ISS = ['accounts.google.com', 'https://accounts.google.com'];
const TEN = /^[\p{L}\p{N} ]{2,16}$/u, MK = /^[0-9a-f]{64}$/, VONG = 20000, SAI = 5, DK_NGAY = 200, DN_10P = 300;   // tên tài khoản · mật khẩu đã băm ở máy chơi · số vòng băm thêm ở máy chủ · sai mấy lần thì khóa · một địa chỉ mạng: số lần đăng ký mỗi ngày, số lần đăng nhập mỗi 10 phút (mạng di động dồn rất nhiều người vào một địa chỉ nên phải để rộng)
const O = 3, CO = 300 * 1024, PHIEN = 60 * 86400e3, MAY = 5, NHIP = 4000, NHIP_LUU = 60, MAXLV = 100, HAN_PH = 600e3;   // số ô nhân vật · cỡ một bản lưu · phiên sống 60 ngày · số máy đăng nhập cùng lúc · hai lần ghi cách nhau ít nhất · máy chơi gửi bản lưu mỗi bao nhiêu giây (đổi bằng biến NHIP_LUU khi đông người) · cấp cao nhất · phiếu tặng của chủ game dùng được trong 10 phút

let THU = 0;   // máy chủ chạy thử (biến THU=1): nhận thêm trang localhost
const enc = s => new TextEncoder().encode(s), dec = u => new TextDecoder().decode(u);
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
const hex = u => [...new Uint8Array(u)].map(b => b.toString(16).padStart(2, '0')).join('');
const bam = async s => hex(await crypto.subtle.digest('SHA-256', enc(s)));
const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const chuanTen = t => String(t || '').normalize('NFC').trim().replace(/\s+/g, ' ');
async function bamMk(mk, salt) { const k = await crypto.subtle.importKey('raw', enc(mk), 'PBKDF2', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: VONG, hash: 'SHA-256' }, k, 256)); }
const giong = (a, b) => { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a[i] ^ b[i]; return x === 0; };
const cors = req => { const o = req.headers.get('Origin'); return WEB(o, THU) ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, PUT, POST, OPTIONS', 'access-control-max-age': '86400', vary: 'Origin' } : {}; };
const tra = (req, d, status = 200) => Response.json(d, { status, headers: { ...cors(req), 'cache-control': 'no-store' } });

// ---------- kiểm mã Google ----------
let KHOA = null, KHOA_T = 0;
async function khoa(env, kid) {   // khóa công khai của Google: giữ 1 giờ; gặp mã khóa lạ thì hỏi lại, nhưng không quá một lần mỗi phút
  const t = Date.now(), co = KHOA && KHOA.find(k => k.kid === kid);
  if ((co && t - KHOA_T < 3600e3) || (KHOA && !co && t - KHOA_T < 60e3)) return co;
  const r = await fetch(env.GOOGLE_CERTS || CERTS); if (!r.ok) throw new Error('khoa'); KHOA = (await r.json()).keys || []; KHOA_T = t; return KHOA.find(k => k.kid === kid);
}
async function xacMinh(env, jwt) {
  const p = String(jwt || '').split('.'); if (p.length !== 3 || jwt.length > 4096) return null;
  let h, c; try { h = JSON.parse(dec(b64u(p[0]))); c = JSON.parse(dec(b64u(p[1]))); } catch (e) { return null; }
  if (h.alg !== 'RS256' || typeof h.kid !== 'string') return null; const k = await khoa(env, h.kid); if (!k) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: k.n, e: k.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(p[2]), enc(p[0] + '.' + p[1]))) return null;
  const now = Date.now() / 1000;   // đúng nơi cấp, đúng ứng dụng của game, còn hạn
  if (!ISS.includes(c.iss) || c.aud !== env.GOOGLE_CLIENT_ID || !(c.exp > now) || !(c.iat < now + 300) || !/^\d{5,32}$/.test(c.sub || '')) return null;
  return c;
}

// ---------- cửa vào ----------
export async function taiKhoan(req, env, u) {
  THU = env.THU;
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (!WEB(req.headers.get('Origin'), THU)) return tra(req, { loi: 'Chỉ nhận yêu cầu từ trang game.' }, 403);
  const tk = id => env.TAIKHOAN.get(env.TAIKHOAN.idFromName((id[0] === 'u' ? 'u:' : 'g:') + id));   // Google: mã sub toàn số · tên + mật khẩu: 'u' + 32 ký tự băm của tên
  if (u.pathname === '/auth/google' && req.method === 'POST') {
    if (!env.GOOGLE_CLIENT_ID) return tra(req, { loi: 'Máy chủ chưa được gắn mã ứng dụng Google.' }, 503);
    let q; try { q = await req.json(); } catch (e) { return tra(req, { loi: 'Yêu cầu sai khuôn.' }, 400); }
    let c; try { c = await xacMinh(env, q && q.credential); } catch (e) { return tra(req, { loi: 'Chưa hỏi được Google, thử lại sau.' }, 503); }
    if (!c) return tra(req, { loi: 'Google không xác nhận lần đăng nhập này.' }, 401);
    const r = await tk(c.sub).fetch('https://tk/vao', { method: 'POST', body: JSON.stringify({ jti: String(c.jti || c.iat), exp: c.exp, ten: String(c.name || c.given_name || '').slice(0, 40) }) }), d = await r.json();
    return tra(req, r.ok ? { ...d, sub: c.sub, tok: c.sub + '.' + d.tok } : d, r.status);
  }
  if ((u.pathname === '/auth/mk/dk' || u.pathname === '/auth/mk/vao') && req.method === 'POST') {
    let q; try { q = await req.json(); } catch (e) { return tra(req, { loi: 'Yêu cầu sai khuôn.' }, 400); }
    const ten = chuanTen(q && q.ten), dk = u.pathname === '/auth/mk/dk';
    if (!TEN.test(ten)) return tra(req, { loi: 'Tên 2–16 ký tự, chỉ gồm chữ, số, khoảng trắng.' }, 400);
    if (!MK.test((q && q.mk) || '')) return tra(req, { loi: 'Yêu cầu sai khuôn.' }, 400);
    const ip = req.headers.get('CF-Connecting-IP') || 'khong-ro', d0 = await env.TAIKHOAN.get(env.TAIKHOAN.idFromName('ip:' + ip)).fetch('https://tk/dem?k=' + (dk ? 'dk' : 'dn'), { method: 'POST' });
    if (!d0.ok) return tra(req, { loi: dk ? 'Mạng này đã đăng ký quá nhiều tài khoản hôm nay, mai thử lại.' : 'Đăng nhập quá nhiều lần, chờ ít phút rồi thử lại.' }, 429);
    const id = 'u' + (await bam('tld-ten:' + ten.toLowerCase())).slice(0, 32);
    const r = await tk(id).fetch('https://tk/' + (dk ? 'mkdk' : 'mkvao'), { method: 'POST', body: JSON.stringify({ ten, mk: q.mk }) }), d = await r.json();
    return tra(req, r.ok ? { ...d, tok: id + '.' + d.tok } : d, r.status);
  }
  const m = /^Bearer (\d{5,32}|u[0-9a-f]{32})\.([0-9a-f]{64})$/.exec(req.headers.get('Authorization') || ''); if (!m) return tra(req, { loi: 'Chưa đăng nhập.' }, 401);
  const viec = u.pathname === '/save' && (req.method === 'GET' || req.method === 'PUT') ? 'save' : u.pathname === '/auth/out' && req.method === 'POST' ? 'ra' : u.pathname === '/auth/mk/doi' && req.method === 'POST' && m[1][0] === 'u' ? 'mkdoi' : u.pathname === '/auth/xoa' && req.method === 'POST' ? 'xoa' : u.pathname === '/auth/chu' && req.method === 'POST' ? 'chu' : u.pathname === '/auth/phieu' && req.method === 'POST' ? 'phieu' : u.pathname === '/auth/nhan' && req.method === 'POST' ? 'nhan' : ''; if (!viec) return tra(req, { loi: 'Không có đường này.' }, 404);
  if (req.method === 'PUT' && +(req.headers.get('content-length') || 0) > O * CO + 4096) return tra(req, { loi: 'Bản lưu quá lớn.' }, 413);
  const r = await tk(m[1]).fetch('https://tk/' + viec, { method: req.method, headers: { 'x-tok': m[2], 'x-chu': String(env.CHU || '').split(',').includes(m[1]) ? '1' : '' }, body: req.method === 'PUT' || ['mkdoi', 'xoa', 'chu', 'phieu', 'nhan'].includes(viec) ? await req.text() : undefined });
  return tra(req, await r.json(), r.status);
}

// ---------- một tài khoản ----------
const so = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
function xem(s) {   // bản lưu có đúng là của bản Online không? → phần nhân vật
  if (typeof s !== 'string' || s.length > CO) return null; let o; try { o = JSON.parse(s); } catch (e) { return null; }
  const l = o && o.ol; if (!o || o.v !== 3 || o.online !== true || !l || l.ver !== 2 || typeof l.cls !== 'string' || l.cls.length > 24) return null;
  if (l.mua !== MUA) return null; if (!so(l.lv, 1, MAXLV) || !Number.isInteger(l.lv) || !so(l.exp ?? 0, 0, 1e15) || !so(l.gold ?? 0, 0, 1e13)) return null; return l;
}
const canNan = l => Object.hasOwn(NAN, String(l.nid || '')) && l.nan !== NAN[l.nid].v;   // nhân vật phải chỉnh lại (web.js: NAN) mà bản này chưa chỉnh
const gon = c => c ? { x: c.x, T: c.T, t: c.t } : null, lai = (c, s) => { const l = xem(s); return l ? { ...tomTat(l), t: c.t, T: huDay(l.lv), sq: 0 } : null; };   // phần cho máy chơi biết · ô ghi từ trước khi có phần kiểm: tóm tắt lại từ bản đang giữ
export class TaiKhoan extends DurableObject {
  async fetch(req) {
    const S = this.ctx.storage, u = new URL(req.url), now = Date.now(), J = (d, status = 200) => Response.json(d, { status });
    if (u.pathname === '/dem') {   // sổ đếm của một địa chỉ mạng (Durable Object riêng, tên 'ip:…'): đăng ký trong 24 giờ, đăng nhập trong 10 phút
      const k = u.searchParams.get('k') === 'dk' ? 'dk' : 'dn', d = (await S.get('d')) || { dk: [], dn: [] }, han = k === 'dk' ? 86400e3 : 600e3, toiDa = k === 'dk' ? +(this.env.DK_NGAY || DK_NGAY) : +(this.env.DN_10P || DN_10P);
      d[k] = d[k].filter(t => now - t < han); if (d[k].length >= toiDa) return J({ loi: 'quá nhiều' }, 429); d[k].push(now); await S.put('d', d); return J({ ok: true });
    }
    let M = await S.get('m'), P = (await S.get('p')) || {};
    if (u.pathname === '/doi') {   // tài khoản khác đem phiếu tới đổi (chỉ gọi được từ trong máy chủ): đúng phiếu, còn hạn thì xé phiếu và cho biết số được nhận
      const ma = await req.text(), q = M && M.ph && Object.hasOwn(M.ph, ma) ? M.ph[ma] : null; if (!q || now - q.t > HAN_PH) return J({ loi: 'Phiếu không còn dùng được.' }, 404); delete M.ph[ma]; await S.put('m', M); return J({ x: q.x });
    }
    // sang mùa mới: cất nhân vật mùa trước sang ngăn riêng, tài khoản giữ nguyên
    if (M && (M.mua || 0) < MUA) { const B = await S.get(['b0', 'b1', 'b2']); if (B.size) { await S.put(Object.fromEntries([...B].map(([k, v]) => [`cu${M.mua || 0}:${k}`, v]))); await S.delete(['b0', 'b1', 'b2']); } M.mua = MUA; M.c = {}; M.cur = 0; M.rev = (M.rev || 0) + 1; await S.put('m', M); }
    const phien = async () => { for (const k in P) if (P[k] < now) delete P[k]; const L = Object.keys(P).sort((a, b) => P[a] - P[b]); while (L.length >= MAY) delete P[L.shift()]; const tok = hex(crypto.getRandomValues(new Uint8Array(32))); P[await bam(tok)] = now + PHIEN; return tok; };
    const datMk = async mk => { const salt = crypto.getRandomValues(new Uint8Array(16)); return { s: b64(salt), h: b64(await bamMk(mk, salt)) }; };
    const dungMk = async mk => {   // true: đúng · số: còn bị khóa chừng ấy phút · false: sai (đếm, sai đủ SAI lần thì khóa 1 phút rồi gấp đôi dần, tối đa 15 phút)
      if (M.khoa > now) return Math.ceil((M.khoa - now) / 60e3);
      if (giong(await bamMk(mk, unb64(M.mk.s)), unb64(M.mk.h))) { if (M.sai) { M.sai = 0; M.khoa = 0; } return true; }
      M.sai = (M.sai || 0) + 1; if (M.sai >= SAI) M.khoa = now + Math.min(15, 2 ** (M.sai - SAI)) * 60e3; await S.put('m', M); return false;
    };
    const saiMk = r => r === false ? J({ loi: 'Sai mật khẩu.' }, 401) : J({ loi: `Sai mật khẩu nhiều lần. Thử lại sau ${r} phút.` }, 429);
    if (u.pathname === '/mkdk') {
      const q = await req.json(); if (M) return J({ loi: 'Tên này đã có người dùng, hãy chọn tên khác.' }, 409);
      M = { rev: 0, mua: MUA, tao: now, cur: 0, nghi: 0, ten: q.ten, vao: now, mk: await datMk(q.mk) }; const tok = await phien(); await S.put({ m: M, p: P }); return J({ tok, moi: true, rev: 0, ten: M.ten });
    }
    if (u.pathname === '/mkvao') {
      const q = await req.json(); if (!M || !M.mk) return J({ loi: 'Chưa có tài khoản này.' }, 404);
      const r = await dungMk(q.mk); if (r !== true) return saiMk(r);
      M.vao = now; const tok = await phien(); await S.put({ m: M, p: P }); return J({ tok, moi: false, rev: M.rev, ten: M.ten });
    }
    if (u.pathname === '/vao') {
      const q = await req.json(), D = (await S.get('j')) || {}; for (const k in D) if (D[k] * 1000 < now) delete D[k];
      if (D[q.jti]) return J({ loi: 'Mã đăng nhập này đã dùng rồi, hãy bấm đăng nhập lại.' }, 401);   // một mã Google chỉ đổi được một phiên
      D[q.jti] = q.exp; const moi = !M; if (!M) M = { rev: 0, mua: MUA, tao: now, cur: 0, nghi: 0 }; M.ten = q.ten; M.vao = now;
      for (const k in P) if (P[k] < now) delete P[k]; const L = Object.keys(P).sort((a, b) => P[a] - P[b]); while (L.length >= MAY) delete P[L.shift()];
      const tok = hex(crypto.getRandomValues(new Uint8Array(32))); P[await bam(tok)] = now + PHIEN; await S.put({ m: M, p: P, j: D }); return J({ tok, moi, rev: M.rev, ten: M.ten });
    }
    const h = await bam(req.headers.get('x-tok') || ''); if (!M || !(P[h] > now)) return J({ loi: 'Phiên đăng nhập đã hết, hãy đăng nhập lại.' }, 401);
    if (u.pathname === '/ra') { delete P[h]; await S.put('p', P); return J({ ok: true }); }
    if (u.pathname === '/xoa') {
      if (M.mk) { let q; try { q = JSON.parse(await req.text()); } catch (e) { q = null; } if (!q || !MK.test(q.mk || '')) return J({ loi: 'Yêu cầu sai khuôn.' }, 400); const r = await dungMk(q.mk); if (r !== true) return saiMk(r); }
      await S.deleteAll(); return J({ ok: true });
    }
    if (u.pathname === '/chu') {   // mã chủ game: đúng thì tài khoản này được dùng mã thử và nút đặt lại từ nay về sau · thử sai 10 lần trong một ngày thì thôi
      let q; try { q = JSON.parse(await req.text()); } catch (e) { q = null; } const g = M.chuS && now - M.chuS.t < 86400e3 ? M.chuS : { t: now, n: 0 }, ma = String((q && q.ma) || '').trim().toLowerCase(), h0 = String(this.env.CHU_MA || ''); if (g.n >= 10) return J({ loi: 'Nhập sai nhiều lần, mai thử lại.' }, 429);
      if (!MK.test(h0) || ma.length < 16 || ma.length > 80 || !giong(enc(await bam(ma)), enc(h0))) { g.n++; M.chuS = g; await S.put('m', M); return J({ loi: 'Mã không đúng.' }, 403); } M.chu = now; delete M.chuS; await S.put('m', M); return J({ ok: true });
    }
    if (u.pathname === '/phieu') {   // chủ game tặng bạc, đá, ngọc, phù qua bàn giao dịch: phiếu ghi đúng số đang bày
      if (!(M.chu || req.headers.get('x-chu'))) return J({ loi: 'Chỉ tài khoản chủ game.' }, 403); let q; try { q = JSON.parse(await req.text()); } catch (e) { q = null; }
      const x = [0, 1, 2, 3, 4, 5].map(i => { const v = Math.floor(+(q && Array.isArray(q.x) ? q.x[i] : 0) || 0); return i === 1 ? Math.max(0, Math.min(1e12, v)) : i === 3 || i === 5 ? Math.max(0, Math.min(1e7, v)) : 0; }); if (!x.some(Boolean)) return J({ loi: 'Yêu cầu sai khuôn.' }, 400);
      const D = Object.fromEntries(Object.entries(M.ph || {}).filter(([, v]) => now - v.t < HAN_PH).slice(-30)), ma = hex(crypto.getRandomValues(new Uint8Array(16))); D[ma] = { x, t: now }; M.ph = D; await S.put('m', M); return J({ ph: this.ctx.id.toString() + '.' + ma });
    }
    if (u.pathname === '/nhan') {
      let q; try { q = JSON.parse(await req.text()); } catch (e) { q = null; } const m = /^([0-9a-f]{64})\.([0-9a-f]{32})$/.exec(String((q && q.ph) || '')), i = q && so(q.o, 0, O - 1) ? q.o | 0 : -1, c = i >= 0 && M.c ? M.c[i] : null;
      if (!m || i < 0 || m[1] === this.ctx.id.toString()) return J({ loi: 'Yêu cầu sai khuôn.' }, 400); if (!c || c.v !== 2) return J({ loi: 'Nhân vật này chưa có trên máy chủ.' }, 409); if (now - (M.nhanT || 0) < 1000) return J({ loi: 'Chờ một chút.' }, 429); M.nhanT = now;
      let r; try { r = await this.env.TAIKHOAN.get(this.env.TAIKHOAN.idFromString(m[1])).fetch('https://tk/doi', { method: 'POST', body: m[2] }); } catch (e) { return J({ loi: 'Phiếu không còn dùng được.' }, 404); } const d = await r.json(); if (!r.ok) { await S.put('m', M); return J(d, r.status); }
      M = await S.get('m'); if (!M || !M.c || !M.c[i] || !M.c[i].T) return J({ loi: 'Nhân vật này chưa có trên máy chủ.' }, 409); d.x.forEach((v, k) => { if (k && v) M.c[i].T[k] += v; }); await S.put('m', M); return J({ kiem: gon(M.c[i]) });
    }
    if (u.pathname === '/mkdoi') {   // đổi mật khẩu: phải đúng mật khẩu cũ; xong thì các máy khác phải đăng nhập lại
      let q; try { q = JSON.parse(await req.text()); } catch (e) { q = null; } if (!M.mk || !q || !MK.test(q.cu || '') || !MK.test(q.moi || '')) return J({ loi: 'Yêu cầu sai khuôn.' }, 400);
      const r = await dungMk(q.cu); if (r !== true) return saiMk(r);
      M.mk = await datMk(q.moi); P = { [h]: P[h] }; await S.put({ m: M, p: P }); return J({ ok: true });
    }
    if (req.method === 'GET') { const B = await S.get(['b0', 'b1', 'b2']); return J({ rev: M.rev, chars: [0, 1, 2].map(i => B.get('b' + i) ?? null), sq: [0, 1, 2].map(i => (M.c && M.c[i] && M.c[i].sq) || 0), kiem: [0, 1, 2].map(i => { const c = M.c && M.c[i]; return c ? gon(c.v === 2 ? c : lai(c, B.get('b' + i))) : null; }), cur: M.cur || 0, mua: MUA, gio: now, nhip: +(this.env.NHIP_LUU || NHIP_LUU), toi: M.ai === h ? 1 : 0, ...(M.chu || req.headers.get('x-chu') ? { chu: 1 } : {}) }); }
    if (now - (M.ghi || 0) < NHIP) return J({ loi: 'Ghi quá dày.' }, 429);
    let q; try { q = JSON.parse(await req.text()); } catch (e) { return J({ loi: 'Yêu cầu sai khuôn.' }, 400); }
    if (!q || typeof q.chars !== 'object' || !q.chars) return J({ loi: 'Yêu cầu sai khuôn.' }, 400);
    if (q.mua !== MUA) return J({ loi: 'Game vừa có bản mới, hãy tải lại trang.' }, 426);
    if (q.base !== M.rev && !q.ep && M.ai !== h) return J({ loi: 'Máy khác vừa lưu.', rev: M.rev }, 409);   // lần ghi gần nhất là của chính phiên này (M.ai) thì không phải máy khác: thư trả lời lần trước không tới nơi, nhận tiếp
    const ghi = {}, xoa = [], bo = {}, kiem = {}, C = M.c || (M.c = {}), chu = !!(M.chu || req.headers.get('x-chu')), Q = q.sq && typeof q.sq === 'object' ? q.sq : null;
    for (let i = 0; i < O; i++) {
      if (!(i in q.chars)) continue; const s = q.chars[i]; if (s == null) { xoa.push('b' + i); delete C[i]; continue; }
      const l = xem(s); if (!l) return J({ loi: `Bản lưu ô ${i + 1} không hợp lệ.` }, 422);
      let c = C[i]; if (c && c.v !== 2) c = lai(c, await S.get('b' + i));
      const m = tomTat(l), sq = Q && so(Q[i], 1, 1e12) ? Q[i] : 0, cu = c && (!c.id || !m.id || c.id === m.id) ? c : null, T = (c && c.T ? c.T : huDay(l.lv)).slice();   // cu: bản đang giữ của chính nhân vật này
      if (cu && sq && sq === cu.sq && M.ai === h && (await S.get('b' + i)) === s) { kiem[i] = gon(cu); continue; }   // gửi lại đúng bản máy chủ đã nhận (thư trả lời lần trước bị mất): coi như đã lưu
      let vi = ''; if (!chu) {
        if (l.thuMa) vi = 'nhân vật đã dùng mã thử của chủ game'; else if (canNan(l)) vi = 'nhân vật này đã được chủ game chỉnh lại, hãy tải lại trang'; else vi = luat(l);
        if (!vi && cu && ((sq && cu.sq && sq <= cu.sq) || m.x[0] < cu.x[0] - 2)) vi = 'bản này cũ hơn bản trên máy chủ';
        if (!vi) vi = tang(T, cu, m, (now - (c ? c.t : M.rev ? M.ghi || M.tao : Math.min(DOT, M.tao))) / 60e3);   // ô trống: tính từ lần ghi trước của tài khoản; tài khoản chưa ghi lần nào thì nhân vật có thể đã chơi từ đầu mùa
      }
      if (vi) { bo[i] = vi; M.nghi = (M.nghi || 0) + 1; M.nghiCuoi = { t: now, o: i, vi, tu: cu ? cu.x : null, len: m.x }; console.log('không nhận', M.ten || '', i, vi, JSON.stringify(M.nghiCuoi)); await S.put('x' + i, s); continue; }
      if (Object.hasOwn(NAN, String(l.nid || ''))) { const b0 = await S.get('b' + i), l0 = b0 && xem(b0); if (l0 && l0.nid === l.nid && canNan(l0)) ghi['goc' + i] = b0; }   // cất bản trước khi chỉnh, lỡ cần thì lấy lại được
      C[i] = { ...m, t: now, T, sq: sq || (cu && cu.sq) || 0 }; kiem[i] = gon(C[i]); ghi['b' + i] = s;
    }
    if (Object.keys(bo).length && !Q) { await S.put('m', M); return J({ loi: 'Bản lưu không hợp lệ: ' + Object.values(bo)[0] + '.' }, 422); }   // trang game cũ, chưa hiểu mục bo
    if (so(q.cur, 0, O - 1)) M.cur = q.cur | 0; M.rev++; M.ghi = now; M.ai = h; if (xoa.length) await S.delete(xoa); await S.put({ ...ghi, m: M }); return J({ rev: M.rev, kiem, ...(Object.keys(bo).length ? { bo } : {}) });
  }
}
