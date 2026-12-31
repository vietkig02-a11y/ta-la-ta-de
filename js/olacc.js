// TÀI KHOẢN BẢN ONLINE: sổ tài khoản trong máy (tld_olaccs) ghi ba loại
//  · { name, g: mã Google }   tài khoản Google
//  · { name, s: 1 }           tài khoản tên + mật khẩu đăng ký trên máy chủ: sang máy khác gõ đúng tên và mật khẩu là có nhân vật. Mật khẩu không lưu trong máy
//  · { name, salt, hash }     tài khoản cũ chỉ nằm trong máy này (từ trước khi có máy chủ, hoặc khi olcfg.js chưa có OL_CLOUD). Đăng nhập lần tới là được đưa lên máy chủ;
//                             tên đã có người khác đăng ký thì người chơi đặt tên mới, nhân vật đi theo
//  Cả ba loại: nhân vật nằm trong máy như cũ; hai loại đầu được olgg.js đồng bộ với máy chủ
import { KIN } from './hk.js?v=703103';
import { input } from './core.js?v=703103';
import { FONT, toast } from './ui.js?v=703103';
import { khoDoc, khoGhi, khoXoa } from './olkho.js?v=703103';
import { ggOn, mkOn, ggNut, ggVao, ggLay, ggPhien, ggTheo, ggSan, ggTrang, ggNgay, chuanTen, mkDk, mkVao, mkDoi } from './olgg.js?v=703103';

const ACCS = 'tld_olaccs', CUR = 'tld_olcur', SAU = 'tld_ollen_sau', LEGACY = 'talatade_online_v2', SUF = ['', '#1', '#2', '#cur'];   // tối đa 3 nhân vật mỗi tài khoản
const keyOf = n => 'tld_olacc_' + n.toLowerCase();
const enc = new TextEncoder();
const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const accs = () => { try { return JSON.parse(khoDoc(ACCS) || '{}') || {}; } catch (e) { return {}; } };
const putAccs = a => { khoGhi(ACCS, JSON.stringify(a)); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);   // chữ đưa vào khung HTML
async function pbk(pass, salt, bits = 256) { const k = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, k, bits)); }

export const curAcc = () => KIN.__olAcc || '';
// lời nhắn và câu hỏi của phần đồng bộ với máy chủ
const GG = { bao: m => { try { toast(m); } catch (e) { /* chưa vào game */ } }, hoi: () => Promise.resolve(confirm('Tài khoản này đã có nhân vật trên máy chủ, khác với bản trong máy này.\n\nOK: dùng bản trên máy chủ (bản trong máy này bị thay).\nHủy: giữ bản trong máy này và ghi đè lên máy chủ.')) };
let raSau = false, muonSau = false;   // lần useAcc kế tiếp: bỏ phiên trên máy chủ (đổi tài khoản) · đang ở trong game nên không được thay bản lưu
export function useAcc(name) {
  KIN.__olAcc = name; KIN.__olKey = name ? keyOf(name) : null; name ? khoGhi(CUR, name) : khoXoa(CUR);
  const a = name && accs()[name.toLowerCase()]; ggTheo(a && (a.g || a.s) ? keyOf(a.name) : null, { ...GG, ra: raSau, muon: muonSau }); raSau = muonSau = false;
}
export const ggCho = () => ggSan();   // màn hình đầu chờ lần so với máy chủ xong rồi mới vào game
// tự vào lại tài khoản dùng lần trước trên máy này (đã nhập mật khẩu lúc đó). Tên này được niêm phong nên không sửa sang tài khoản của người khác dùng chung máy được
{ const c = khoDoc(CUR) || ''; if (c && accs()[c.toLowerCase()]) useAcc(accs()[c.toLowerCase()].name); }

const NAME_RE = /^[\p{L}\p{N} ]{2,16}$/u;
const coi = a => !!a && !a.g && !a.s;   // tài khoản cũ chỉ nằm trong máy
const khopMay = async (a, pass) => !!(a && a.hash && b64(await pbk(pass, unb64(a.salt))) === a.hash);
const O3 = SUF.slice(0, 3), docCur = b => { try { return localStorage.getItem(b + '#cur'); } catch (e) { return null; } }, datCur = (b, v) => { try { v == null ? localStorage.removeItem(b + '#cur') : localStorage.setItem(b + '#cur', v); } catch (e) { /* máy đầy */ } };
// dời bản lưu sang khóa khác: chép xong, đọc lại đúng rồi mới bỏ bản cũ (để hai nơi không cùng giữ một nhân vật)
const doiKhoa = (tu, den) => { for (const sf of O3) { const v = khoDoc(tu + sf); if (v == null) continue; khoGhi(den + sf, v); if (khoDoc(den + sf) === v) khoXoa(tu + sf); } const c = docCur(tu); if (c != null) { datCur(den, c); datCur(tu, null); } };
// tài khoản máy chủ vừa đăng ký / đăng nhập xong: ghi vào sổ rồi dùng luôn · cu: mục cũ trong sổ được đưa lên (bản lưu của nó đi theo, kể cả khi tên đổi) · giua: đang ở trong game
async function nhanTK(r, cu, giua) {
  const A = accs(), k = r.ten.toLowerCase();
  if (cu && cu.name.toLowerCase() !== k) { try { doiKhoa(keyOf(cu.name), keyOf(r.ten)); } catch (e) { /* máy đầy */ } delete A[cu.name.toLowerCase()]; }
  A[k] = { name: r.ten, s: 1, created: (cu && cu.created) || (A[k] && A[k].created) || Date.now() }; putAccs(A);
  ggPhien(keyOf(r.ten), r.tok); muonSau = !!giua; useAcc(r.ten); await ggSan(8000); return r.ten;
}
// tài khoản trong máy trùng tên với tài khoản máy chủ của người khác vừa đăng nhập trên máy này: đổi tên bản trong máy để hai bên không lẫn bản lưu
function deRieng(a) { const A = accs(); let i = 1, n; do n = a.name.slice(0, 13).trim() + ' ' + ++i; while (A[n.toLowerCase()]); try { doiKhoa(keyOf(a.name), keyOf(n)); } catch (e) { /* máy đầy */ } delete A[a.name.toLowerCase()]; A[n.toLowerCase()] = { ...a, name: n }; putAccs(A); }
export async function register(name, pass, takeLegacy) {
  name = chuanTen(name); const A = accs(), k = name.toLowerCase();
  if (!NAME_RE.test(name)) throw new Error('Tên 2–16 ký tự, chỉ gồm chữ, số, khoảng trắng.');
  if (pass.length < 8) throw new Error('Mật khẩu ít nhất 8 ký tự.');
  if (A[k]) throw new Error('Tên này đã có trên máy, hãy đăng nhập.');
  const lay = n => { if (takeLegacy) doiKhoa(LEGACY, keyOf(n)); };   // gắn nhân vật đang chơi vào tài khoản: nhân vật đi theo tài khoản, không để lại bản sao
  if (mkOn()) { const r = await mkDk(name, pass); lay(r.ten); return nhanTK(r); }
  const salt = crypto.getRandomValues(new Uint8Array(16)); A[k] = { name, salt: b64(salt), hash: b64(await pbk(pass, salt)), created: Date.now() }; putAccs(A); lay(name); useAcc(name); return name;
}
// giua: đăng nhập lại / đưa tài khoản lên máy chủ giữa lúc chơi (không được thay bản lưu đang chơi)
export async function loginLocal(name, pass, giua) {
  const A = accs(), a = A[chuanTen(name).toLowerCase()] || A[name.trim().toLowerCase()];
  if (a && a.g) throw new Error('Đây là tài khoản Google: bấm nút "Đăng nhập bằng Google".');
  if (!mkOn()) { if (!a) throw new Error('Không có tài khoản này trên máy. Hãy đăng ký.'); if (!await khopMay(a, pass)) throw new Error('Sai mật khẩu.'); useAcc(a.name); return a.name; }
  if (!chuanTen(name)) throw new Error('Hãy nhập tên tài khoản.'); if (!pass) throw new Error('Hãy nhập mật khẩu.');
  const cu = coi(a) && await khopMay(a, pass); let r;   // cu: đây là tài khoản cũ trong máy và mật khẩu đúng
  try { r = await mkVao(a ? a.name : name, pass); } catch (e) {
    if (e.s === 404 && cu) { let q; try { q = await mkDk(a.name, pass); } catch (e2) { if (e2.s !== 409) throw e2; e.s = 401; } if (q) return nhanTK(q, a, giua); }   // máy chủ chưa có tên này: đưa tài khoản trong máy lên
    if (e.s === 404) throw new Error(coi(a) ? 'Sai mật khẩu.' : 'Chưa có tài khoản này. Hãy bấm Đăng ký.');
    if (e.s === 401 && cu) { const er = new Error(`Tên "${a.name}" đã có người khác đăng ký trên máy chủ.`); er.trung = a.name; throw er; }
    if (e.mang && cu) { useAcc(a.name); GG.bao('Chưa nối được máy chủ: tài khoản này tạm thời chỉ lưu trong máy.'); return a.name; }
    throw e;
  }
  if (coi(a) && !cu) deRieng(a);
  return nhanTK(r, cu ? a : null, giua);
}
// tài khoản cũ trong máy trùng tên người khác trên máy chủ: đăng ký tên mới, nhân vật đi theo
export async function lenTenMoi(cuTen, moiTen, pass, giua) {
  const A = accs(), a = A[cuTen.toLowerCase()]; moiTen = chuanTen(moiTen);
  if (!coi(a) || !await khopMay(a, pass)) throw new Error('Sai mật khẩu.');
  if (!NAME_RE.test(moiTen)) throw new Error('Tên 2–16 ký tự, chỉ gồm chữ, số, khoảng trắng.');
  if (A[moiTen.toLowerCase()]) throw new Error('Tên này đã có trên máy.');
  return nhanTK(await mkDk(moiTen, pass), a, giua);
}
export async function changePass(name, oldP, newP) {
  const A = accs(), a = A[name.toLowerCase()]; if (newP.length < 8) throw new Error('Mật khẩu mới ít nhất 8 ký tự.');
  if (a && a.s) return mkDoi(a.name, oldP, newP);
  if (!await khopMay(a, oldP)) throw new Error('Sai mật khẩu.'); const salt = crypto.getRandomValues(new Uint8Array(16)); A[name.toLowerCase()] = { ...a, salt: b64(salt), hash: b64(await pbk(newP, salt)) }; putAccs(A);
}
export function accList() { return Object.values(accs()).map(a => { let lv = 0, cls = '', n = 0; for (const sf of SUF.slice(0, 3)) { try { const s = JSON.parse(khoDoc(keyOf(a.name) + sf)); if (!s || !s.ol) continue; n++; if (s.ol.lv > lv) { lv = s.ol.lv; cls = s.ol.cls; } } catch (e) {} } return { name: a.name, lv, cls, n, g: !!a.g, s: !!a.s }; }); }

// ---------- đăng nhập Google ----------
const tenHop = (t, i) => { let n = String(t || '').normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 13).trim(); if (n.length < 2) n = 'Google'; return i ? n + ' ' + i : n; };
// cred: mã Google vừa cấp · tu: khóa lưu của nơi lấy nhân vật sang nếu tài khoản Google này chưa có nhân vật nào (tài khoản trong máy, hoặc bản chơi không tài khoản) · chi: chỉ nhận đúng tài khoản Google này (đăng nhập lại giữa lúc chơi)
export async function loginGoogle(cred, tu, chi) {
  const r = await ggVao(cred), A = accs(); let a = Object.values(A).find(x => x.g === r.sub);
  if (chi && (!a || a.name !== chi)) throw new Error('Hãy đăng nhập đúng tài khoản Google của nhân vật đang chơi.');
  if (!a) { let i = 0, n = tenHop(r.ten); while (A[n.toLowerCase()]) n = tenHop(r.ten, ++i + 1); a = A[n.toLowerCase()] = { name: n, g: r.sub, created: Date.now() }; putAccs(A); }
  const base = keyOf(a.name), co = b => O3.some(sf => khoDoc(b + sf));
  if (tu && tu !== base && co(tu)) {   // chép nhân vật sang, chỉ khi tài khoản Google này còn trống cả trong máy lẫn trên máy chủ. Bản chơi không tài khoản (LEGACY) thì lặng lẽ bỏ qua nếu không chép được
    const day = co(base) || (await ggLay(r.tok)).chars.some(Boolean);
    if (day && tu !== LEGACY) throw new Error('Tài khoản Google này đã có nhân vật nên không chuyển nhân vật sang được.');
    if (!day) doiKhoa(tu, base);
  }
  ggPhien(base, r.tok); muonSau = !!chi; useAcc(a.name); await ggSan(8000); return a.name;
}
const TT = { cho: 'đang hỏi máy chủ…', ok: 'đang đồng bộ', lech: 'máy khác vừa lưu, hãy tải lại trang', cu: 'game có bản mới, hãy tải lại trang', het: 'phiên đăng nhập đã hết', tuchoi: 'máy chủ không nhận bản lưu' };

// ---------- khung HTML ----------
let el = null;
const CLS_NAME = { tadiem: 'Quyền Sư', nguykhisuong: 'Huyết Kiếm', tantamtu: 'Ảnh Sát', covandao: 'Tinh Xạ', duchongnhan: 'Hỏa Pháp', tadaouan: 'Băng Tâm' };
const thap = () => innerHeight < 480;   // điện thoại nằm ngang: màn thấp, khung rộng ra và xếp hai cột cho vừa một màn
function box(html, rong) {
  hideAcc(); el = document.createElement('div');
  Object.assign(el.style, { position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: `min(94vw,${thap() && rong ? 700 : 460}px)`, maxHeight: '94vh', boxSizing: 'border-box', overflowY: 'auto', padding: thap() ? '10px 20px 8px' : '20px 22px 14px', background: 'rgba(24,16,10,0.97)', border: '2px solid #d9b56a', borderRadius: '14px', zIndex: 60, font: `16px ${FONT}`, color: '#f3e9d2', boxShadow: '0 10px 40px #000' });
  el.innerHTML = html; document.body.appendChild(el); input.keys.clear();
  for (const i of el.querySelectorAll('input,textarea')) { i.addEventListener('keydown', e => e.stopPropagation()); i.addEventListener('keyup', e => e.stopPropagation()); }
  const o = el; return id => o.querySelector('#' + id);   // giữ đúng khung này: nút Google tải xong sau khi khung đã đóng thì không báo lỗi
}
export function hideAcc() { if (el && el.parentNode) el.parentNode.removeChild(el); el = null; input.keys.clear(); }
const INP = 'width:100%;box-sizing:border-box;margin:5px 0 9px;padding:10px;font:16px inherit;background:#120c08;color:#f3e9d2;border:1px solid #8a6a3a;border-radius:8px';
const BT = 'flex:1;padding:10px;margin:4px;font:bold 15px inherit;border-radius:8px;border:1px solid #d9b56a;cursor:pointer';
// đăng nhập / đưa lên máy chủ từ một khung có ô mật khẩu; tên đã có người khác đăng ký thì hỏi tên mới. Trả về tên tài khoản, hoặc null nếu người chơi thôi
async function vaoHoiTen(name, pass, giua) {
  try { return await loginLocal(name, pass, giua); } catch (e) {
    if (!e.trung) throw e; const n = prompt(e.message + '\n\nĐặt tên mới cho tài khoản trong máy này để đưa lên máy chủ. Nhân vật giữ nguyên, mật khẩu như cũ:'); if (n == null) return null;
    return lenTenMoi(e.trung, n, pass, giua);
  }
}
// màn tài khoản ở màn hình đầu. onIn(name) → vào game của tài khoản đó; onGuest() → chơi không tài khoản (bản lưu cũ)
export function showAcc(onIn, onGuest, onBack) {
  const L = accList(), legacy = !!khoDoc(LEGACY), mk = mkOn();
  const hep = thap(), H2 = hep ? 'display:flex;gap:14px' : '', C2 = hep ? 'flex:1;min-width:0' : '';
  const $ = box(`<div style="text-align:center;font:bold ${hep ? 20 : 24}px ${FONT};color:#d9b56a">Tài khoản</div>
    <div style="text-align:center;font-size:12px;color:#b9ab8e;margin:${hep ? '0 0 6px' : '4px 0 10px'}">Mỗi tài khoản tối đa 3 nhân vật.</div>
    ${ggOn() ? `<div id="aGg" style="display:flex;justify-content:center;min-height:44px;color-scheme:light"></div><div style="text-align:center;font-size:12px;color:#b9ab8e;margin:6px 0 10px">— hoặc dùng tên và mật khẩu —</div>` : ''}
    ${L.length ? `<div style="font-size:13px;color:#d9b56a;margin-bottom:4px">Tài khoản trên máy này</div><div id="aL" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${L.map(a => `<button data-n="${esc(a.name)}" style="padding:6px 10px;border-radius:8px;border:1px solid #8a6a3a;background:#1e1610;color:#f3e9d2;font:14px inherit;cursor:pointer">${esc(a.name)}${a.g ? ' (Google)' : ''}${a.lv ? ` · ${a.n} nhân vật · ${CLS_NAME[a.cls] || ''} cấp ${a.lv}` : ' · chưa có nhân vật'}${mk && !a.g && !a.s ? ' · chỉ trong máy' : ''}</button>`).join('')}</div>` : ''}
    <div style="${H2}"><div style="${C2}"><label>Tên tài khoản</label><input id="aN" maxlength="16" style="${INP}" autocomplete="username"></div>
    <div style="${C2}"><label>Mật khẩu <span style="font-size:12px;color:#b9ab8e">(tạo mới: ít nhất 8 ký tự)</span></label><input id="aP" type="password" maxlength="64" style="${INP}" autocomplete="current-password"></div></div>
    ${legacy && !L.length ? `<label style="font-size:13px;color:#ffe9b0"><input id="aG" type="checkbox" checked> Gắn nhân vật đang chơi (chưa có tài khoản) vào tài khoản mới</label>` : ''}
    <div id="aE" style="min-height:20px;color:#ff9a7a;font-size:14px;margin:4px 0"></div>
    <div style="${hep ? 'display:flex' : ''}"><div style="display:flex;flex:1"><button id="aI" style="${BT};background:#8a1c14;color:#fff">Đăng nhập</button><button id="aR" style="${BT};background:#3a2a18;color:#f3e9d2">Đăng ký</button></div>
    <div style="display:flex;flex:1"><button id="aO" style="${BT};background:#1e1610;color:#b9ab8e">Chơi không tài khoản</button><button id="aB" style="${BT};background:#1e1610;color:#b9ab8e;flex:0.5">Quay lại</button></div></div>
    <div style="font-size:12px;color:#b9ab8e;margin-top:6px">${mk ? 'Tài khoản và nhân vật lưu trên máy chủ: sang máy khác, đăng nhập đúng tên và mật khẩu là có nhân vật. Game không thu email nên quên mật khẩu thì không lấy lại được.' : 'Tài khoản mật khẩu chỉ nằm trong máy này: đổi máy hoặc xóa dữ liệu trình duyệt là mất, quên mật khẩu thì không mở lại được.'}
    ${mk ? ' <a href="quyen-rieng-tu.html" target="_blank" rel="noopener" style="color:#9fd0ff">Quyền riêng tư</a>' : ''}</div>`, true);
  const err = s => { $('aE').textContent = s; };
  for (const b of el.querySelectorAll('#aL button')) b.onclick = () => { if (L.find(a => a.name === b.dataset.n && a.g)) return err('Tài khoản Google: bấm nút "Đăng nhập bằng Google" ở trên.'); $('aN').value = b.dataset.n; $('aP').focus(); };
  let ban = false;   // đang chờ máy chủ: không nhận bấm lần nữa
  const run = async f => { if (ban) return; ban = true; err('Đang xử lý…'); try { const n = await f(); if (n == null) { ban = false; return err(''); } hideAcc(); onIn(n); } catch (e) { ban = false; if (el) err(e.message || String(e)); } };
  if ($('aGg')) ggNut($('aGg'), c => run(() => loginGoogle(c, $('aG') && $('aG').checked ? LEGACY : null))).catch(e => { if ($('aGg')) $('aGg').textContent = e.message; });
  $('aI').onclick = () => run(() => vaoHoiTen($('aN').value, $('aP').value));
  $('aR').onclick = () => run(() => register($('aN').value, $('aP').value, $('aG') && $('aG').checked));
  $('aP').addEventListener('keydown', e => { if (e.key === 'Enter') $('aI').click(); });
  $('aO').onclick = () => { hideAcc(); useAcc(''); onGuest(); };
  $('aB').onclick = () => { hideAcc(); onBack && onBack(); };
  setTimeout(() => $('aN').focus(), 50);
}
// bấm "Vào game" bằng tài khoản cũ chỉ nằm trong máy: mời đưa lên máy chủ (mỗi ngày hỏi một lần). Trả về true nếu đã hiện lời mời; xong() được gọi khi người chơi đưa lên xong hoặc để sau
export function moiLen(name, xong) {
  const a = accs()[String(name || '').toLowerCase()]; if (!mkOn() || !coi(a)) return false; try { if (Date.now() - (+localStorage.getItem(SAU) || 0) < 86400e3) return false; } catch (e) { /* không đọc được thì cứ hỏi */ }
  const $ = box(`<div style="text-align:center;font:bold 22px ${FONT};color:#d9b56a">Đưa tài khoản lên máy chủ</div>
    <div style="font-size:14px;color:#f3e9d2;margin:8px 0">Tài khoản <b style="color:#9fe68a">${esc(a.name)}</b> mới chỉ nằm trong máy này. Đưa lên máy chủ thì sang máy khác, đăng nhập đúng tên và mật khẩu là có nhân vật.</div>
    <label>Mật khẩu của tài khoản này</label><input id="lP" type="password" maxlength="64" style="${INP}" autocomplete="current-password">
    <div id="lE" style="min-height:20px;color:#ff9a7a;font-size:14px;margin:4px 0"></div>
    <div style="display:flex"><button id="lOk" style="${BT};background:#8a1c14;color:#fff">Đưa lên máy chủ</button><button id="lSau" style="${BT};background:#1e1610;color:#b9ab8e;flex:0.6">Để sau</button></div>`);
  let ban = false; const err = s => { if ($('lE')) $('lE').textContent = s; };
  $('lOk').onclick = async () => { if (ban) return; ban = true; err('Đang xử lý…'); try { const n = await vaoHoiTen(a.name, $('lP').value); if (n == null) { ban = false; return err(''); } hideAcc(); xong(); } catch (e) { ban = false; err(e.message || String(e)); } };
  $('lP').addEventListener('keydown', e => { if (e.key === 'Enter') $('lOk').click(); });
  $('lSau').onclick = () => { try { localStorage.setItem(SAU, String(Date.now())); } catch (e) { /* máy đầy */ } hideAcc(); xong(); };
  setTimeout(() => $('lP') && $('lP').focus(), 50); return true;
}
// trong game: xem tài khoản, tình trạng lưu trên máy chủ, đổi mật khẩu, đưa tài khoản cũ lên máy chủ hoặc sang Google, đổi tài khoản
export function showAccMenu(onSwitch) {
  const n = curAcc(), a = (n && accs()[n.toLowerCase()]) || {}, gg = !!a.g, sv = !!a.s, chu = gg || sv, cu = !!n && !chu, mk = mkOn(), T = chu ? ggTrang() : null, tt = T ? T.tt : 'het';
  const $ = box(`<div style="text-align:center;font:bold 22px ${FONT};color:#d9b56a">Tài khoản</div>
    <div style="text-align:center;margin:6px 0 12px">${n ? `Đang dùng: <b style="color:#9fe68a">${esc(n)}</b>${gg ? ' (Google)' : ''}` : '<span style="color:#ffcf6a">Đang chơi không tài khoản</span>'}</div>
    ${chu ? `<div style="text-align:center;font-size:14px;margin-bottom:8px">Lưu trên máy chủ: <b id="mTt" style="color:${tt === 'ok' ? '#9fe68a' : '#ffcf6a'}">${mk ? TT[tt] : 'đang tắt'}</b>${T && T.luc ? ` · lần gần nhất ${new Date(T.luc).toLocaleTimeString('vi-VN')}` : ''}</div>` : ''}
    ${chu && mk && tt !== 'het' ? `<div style="display:flex"><button id="mN" style="${BT};background:#1e2a36;color:#cfe6ff">Lưu lên máy chủ ngay</button></div>` : ''}
    ${gg && ggOn() && tt === 'het' ? `<div id="mGg" style="display:flex;justify-content:center;min-height:44px;margin-bottom:8px;color-scheme:light"></div>` : ''}
    ${sv && mk && tt === 'het' ? `<label>Mật khẩu</label><input id="mP" type="password" maxlength="64" style="${INP}" autocomplete="current-password"><div style="display:flex"><button id="mVl" style="${BT};background:#8a1c14;color:#fff">Đăng nhập lại</button></div>` : ''}
    ${(sv && mk && tt !== 'het') || (cu && !mk) ? `<label>Mật khẩu hiện tại (để đổi mật khẩu)</label><input id="mP" type="password" maxlength="64" style="${INP}" autocomplete="current-password"><div style="display:flex"><button id="mC" style="${BT};background:#3a2a18;color:#f3e9d2">Đổi mật khẩu</button></div>` : ''}
    ${cu && mk ? `<div style="font-size:13px;color:#ffe9b0;margin:4px 0">Tài khoản này mới chỉ nằm trong máy. Nhập mật khẩu để đưa lên máy chủ, sang máy khác vẫn còn nhân vật:</div><input id="mP" type="password" maxlength="64" style="${INP}" autocomplete="current-password"><div style="display:flex"><button id="mL" style="${BT};background:#8a1c14;color:#fff">Đưa lên máy chủ</button></div>` : ''}
    ${cu && ggOn() ? `<div style="font-size:13px;color:#b9ab8e;margin:8px 0 4px">Hoặc chuyển nhân vật của tài khoản này sang tài khoản Google:</div><div id="mGc" style="display:flex;justify-content:center;min-height:44px;color-scheme:light"></div>` : ''}
    ${n ? '' : `<div style="font-size:13px;color:#b9ab8e">Về màn hình đầu → Bản Online để tạo tài khoản và gắn nhân vật này vào.</div>`}
    <div id="mE" style="min-height:20px;color:#ff9a7a;font-size:14px"></div>
    <div style="display:flex"><button id="mS" style="${BT};background:#8a1c14;color:#fff">Đổi tài khoản</button><button id="mB" style="${BT};background:#1e1610;color:#b9ab8e">Đóng</button></div>`);
  const err = s => { if ($('mE')) { $('mE').style.color = '#ff9a7a'; $('mE').textContent = s; } };
  const xanh = s => { if ($('mE')) { $('mE').style.color = '#9fe68a'; $('mE').textContent = s; } };
  const luuNgay = () => { try { KIN.__olLuuNgay && KIN.__olLuuNgay(); } catch (e) { /* chưa vào game */ } };
  if ($('mN')) $('mN').onclick = () => { err('Đang gửi…'); luuNgay(); ggNgay().then(() => { const q = ggTrang(); q && q.tt === 'ok' ? xanh('Đã lưu lên máy chủ.') : err('Chưa lưu được: ' + (q ? TT[q.tt] : 'chưa đăng nhập') + '.'); }); };
  if ($('mGg')) ggNut($('mGg'), c => { err('Đang xử lý…'); loginGoogle(c, null, n).then(() => { hideAcc(); showAccMenu(onSwitch); }, e => err(e.message)); }).catch(e => err(e.message));
  if ($('mVl')) $('mVl').onclick = () => { err('Đang xử lý…'); loginLocal(n, $('mP').value, true).then(() => { hideAcc(); showAccMenu(onSwitch); }, e => err(e.message)); };
  if ($('mC')) $('mC').onclick = () => { const cuP = $('mP').value, np = prompt('Mật khẩu mới (ít nhất 8 ký tự):'); if (np == null) return; err('Đang xử lý…'); changePass(n, cuP, np).then(() => xanh(sv ? 'Đã đổi mật khẩu. Các máy khác sẽ phải đăng nhập lại.' : 'Đã đổi mật khẩu.'), e => err(e.message)); };
  if ($('mL')) $('mL').onclick = () => { err('Đang xử lý…'); luuNgay(); vaoHoiTen(n, $('mP').value, true).then(t => { if (t == null) return err(''); hideAcc(); location.reload(); }, e => err(e.message)); };
  if ($('mGc')) ggNut($('mGc'), c => { err('Đang xử lý…'); luuNgay(); loginGoogle(c, keyOf(n)).then(() => { hideAcc(); location.reload(); }, e => err(e.message)); }).catch(e => err(e.message));
  $('mS').onclick = () => { hideAcc(); raSau = chu; onSwitch(); };
  $('mB').onclick = () => hideAcc();
}
