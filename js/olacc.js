// TÀI KHOẢN BẢN ONLINE
//  · Khi olcfg.js có OL_GOOGLE_ID và OL_CLOUD (đang bật): CHỈ đăng nhập bằng Google. Trong sổ ghi { name, g: mã Google }; nhân vật nằm trong máy và được olgg.js đồng bộ với máy chủ.
//    Nhân vật cũ trong máy (tài khoản mật khẩu trước đây, hoặc bản chơi không tài khoản) được mời đưa sang tài khoản Google ở màn đăng nhập, một lần.
//  · Khi chưa gắn máy chủ: tài khoản + mật khẩu lưu trong máy như trước (mật khẩu chỉ lưu muối + băm PBKDF2-SHA256).
import { input } from './core.js?v=474781';
import { FONT, toast } from './ui.js?v=474781';
import { ggOn, ggNut, ggVao, ggLay, ggPhien, ggTheo, ggSan, ggTrang, ggNgay } from './olgg.js?v=474781';

const ACCS = 'tld_olaccs', CUR = 'tld_olcur', DACH = 'tld_oldachuyen', LEGACY = 'talatade_online_v2', SUF = ['', '#1', '#2', '#cur'];   // tối đa 3 nhân vật mỗi tài khoản
const keyOf = n => 'tld_olacc_' + n.toLowerCase();
const enc = new TextEncoder();
const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const accs = () => { try { return JSON.parse(localStorage.getItem(ACCS) || '{}') || {}; } catch (e) { return {}; } };
const putAccs = a => { try { localStorage.setItem(ACCS, JSON.stringify(a)); } catch (e) {} };
async function pbk(pass, salt, bits = 256) { const k = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, k, bits)); }

export const curAcc = () => globalThis.__olAcc || '';
// lời nhắn và câu hỏi của phần đồng bộ Google
const GG = { bao: m => { try { toast(m); } catch (e) { /* chưa vào game */ } }, hoi: () => Promise.resolve(confirm('Tài khoản Google này đã có nhân vật trên máy chủ, khác với bản trong máy này.\n\nOK: dùng bản trên máy chủ (bản trong máy này bị thay).\nHủy: giữ bản trong máy này và ghi đè lên máy chủ.')) };
let raSau = false, muonSau = false;   // lần useAcc kế tiếp: bỏ phiên Google trên máy chủ (đổi tài khoản) · đang ở trong game nên không được thay bản lưu
export function useAcc(name) {
  globalThis.__olAcc = name; globalThis.__olKey = name ? keyOf(name) : null; try { name ? localStorage.setItem(CUR, name) : localStorage.removeItem(CUR); } catch (e) {}
  const a = name && accs()[name.toLowerCase()]; ggTheo(a && a.g ? keyOf(a.name) : null, { ...GG, ra: raSau, muon: muonSau }); raSau = muonSau = false;
}
export const ggCho = () => ggSan();   // màn hình đầu chờ lần so với máy chủ xong rồi mới vào game
// tự vào lại tài khoản dùng lần trước trên máy này. Đã bật Google thì chỉ tài khoản Google được vào lại
{ let c = ''; try { c = localStorage.getItem(CUR) || ''; } catch (e) {} const a = c && accs()[c.toLowerCase()]; if (a && (a.g || !ggOn())) useAcc(a.name); }

const NAME_RE = /^[\p{L}\p{N} ]{2,16}$/u;
export async function register(name, pass, takeLegacy) {
  name = name.trim().replace(/\s+/g, ' '); const A = accs(), k = name.toLowerCase();
  if (!NAME_RE.test(name)) throw new Error('Tên 2–16 ký tự, chỉ gồm chữ, số, khoảng trắng.');
  if (pass.length < 8) throw new Error('Mật khẩu ít nhất 8 ký tự.');
  if (A[k]) throw new Error('Tên này đã có trên máy, hãy đăng nhập.');
  const salt = crypto.getRandomValues(new Uint8Array(16)); A[k] = { name, salt: b64(salt), hash: b64(await pbk(pass, salt)), created: Date.now() }; putAccs(A);
  if (takeLegacy) { try { for (const sf of SUF) { const s = localStorage.getItem(LEGACY + sf); if (s) localStorage.setItem(keyOf(name) + sf, s); } } catch (e) {} }
  useAcc(name); return name;
}
export async function loginLocal(name, pass) {
  const A = accs(), a = A[name.trim().toLowerCase()]; if (!a) throw new Error('Không có tài khoản này trên máy.');
  if (a.g) throw new Error('Đây là tài khoản Google: bấm nút "Đăng nhập bằng Google".');
  if (b64(await pbk(pass, unb64(a.salt))) !== a.hash) throw new Error('Sai mật khẩu.');
  useAcc(a.name); return a.name;
}
export async function changePass(name, oldP, newP) { await loginLocal(name, oldP); if (newP.length < 8) throw new Error('Mật khẩu mới ít nhất 8 ký tự.');
  const A = accs(), salt = crypto.getRandomValues(new Uint8Array(16)); A[name.toLowerCase()] = { ...A[name.toLowerCase()], salt: b64(salt), hash: b64(await pbk(newP, salt)) }; putAccs(A); }
export function accList() { return Object.values(accs()).map(a => { let lv = 0, cls = '', n = 0; for (const sf of SUF.slice(0, 3)) { try { const s = JSON.parse(localStorage.getItem(keyOf(a.name) + sf)); if (!s || !s.ol) continue; n++; if (s.ol.lv > lv) { lv = s.ol.lv; cls = s.ol.cls; } } catch (e) {} } return { name: a.name, lv, cls, n, g: !!a.g }; }); }

// ---------- đăng nhập Google ----------
const tenHop = (t, i) => { let n = String(t || '').normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 13).trim(); if (n.length < 2) n = 'Google'; return i ? n + ' ' + i : n; };
// cred: mã Google vừa cấp · tu: khóa lưu của nơi lấy nhân vật cũ sang (tài khoản mật khẩu trong máy, hoặc bản chơi không tài khoản); chỉ chép khi tài khoản Google này còn trống cả trong máy lẫn trên máy chủ · chi: chỉ nhận đúng tài khoản Google này (đăng nhập lại giữa lúc chơi)
const daChuyen = () => { try { return JSON.parse(localStorage.getItem(DACH) || '[]') || []; } catch (e) { return []; } };
let boQua = false;   // lần đăng nhập vừa rồi không chép được nhân vật cũ vì tài khoản Google đã có nhân vật
export async function loginGoogle(cred, tu, chi) {
  const r = await ggVao(cred), A = accs(); let a = Object.values(A).find(x => x.g === r.sub); boQua = false;
  if (chi && (!a || a.name !== chi)) throw new Error('Hãy đăng nhập đúng tài khoản Google của nhân vật đang chơi.');
  if (!a) { let i = 0, n = tenHop(r.ten); while (A[n.toLowerCase()]) n = tenHop(r.ten, ++i + 1); a = A[n.toLowerCase()] = { name: n, g: r.sub, created: Date.now() }; putAccs(A); }
  const base = keyOf(a.name), co = b => SUF.slice(0, 3).some(sf => localStorage.getItem(b + sf));
  if (tu && tu !== base && co(tu)) {
    if (co(base) || (await ggLay(r.tok)).chars.some(Boolean)) boQua = true;
    else { for (const sf of SUF) { const s = localStorage.getItem(tu + sf); if (s) localStorage.setItem(base + sf, s); } try { localStorage.setItem(DACH, JSON.stringify([...daChuyen(), tu])); } catch (e) {} }
  }
  ggPhien(base, r.tok); muonSau = !!chi; useAcc(a.name); await ggSan(8000); return a.name;
}
const TT = { cho: 'đang hỏi máy chủ…', ok: 'đang đồng bộ', lech: 'máy khác vừa lưu, hãy tải lại trang', het: 'phiên đăng nhập đã hết', tuchoi: 'máy chủ không nhận bản lưu' };

// ---------- khung HTML ----------
let el = null;
const CLS_NAME = { tadiem: 'Quyền Sư', nguykhisuong: 'Huyết Kiếm', tantamtu: 'Ảnh Sát', covandao: 'Tinh Xạ', duchongnhan: 'Hỏa Pháp', tadaouan: 'Băng Tâm' };
function box(html) {
  hideAcc(); el = document.createElement('div');
  Object.assign(el.style, { position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 'min(94vw,460px)', maxHeight: '92vh', overflowY: 'auto', padding: '20px 22px 14px', background: 'rgba(24,16,10,0.97)', border: '2px solid #d9b56a', borderRadius: '14px', zIndex: 60, font: `16px ${FONT}`, color: '#f3e9d2', boxShadow: '0 10px 40px #000' });
  el.innerHTML = html; document.body.appendChild(el); input.keys.clear();
  for (const i of el.querySelectorAll('input,textarea')) { i.addEventListener('keydown', e => e.stopPropagation()); i.addEventListener('keyup', e => e.stopPropagation()); }
  return id => el.querySelector('#' + id);
}
export function hideAcc() { if (el && el.parentNode) el.parentNode.removeChild(el); el = null; input.keys.clear(); }
const INP = 'width:100%;box-sizing:border-box;margin:5px 0 9px;padding:10px;font:16px inherit;background:#120c08;color:#f3e9d2;border:1px solid #8a6a3a;border-radius:8px';
const BT = 'flex:1;padding:10px;margin:4px;font:bold 15px inherit;border-radius:8px;border:1px solid #d9b56a;cursor:pointer';
// màn tài khoản ở màn hình đầu. onIn(name) → vào game của tài khoản đó; onGuest() → chơi không tài khoản (chỉ khi chưa bật Google)
export function showAcc(onIn, onGuest, onBack) {
  if (!ggOn()) return showAccCu(onIn, onGuest, onBack);
  // nhân vật cũ trong máy chưa đưa sang Google: tài khoản mật khẩu trước đây, bản chơi không tài khoản
  const da = daChuyen(), co = b => { try { return SUF.slice(0, 3).some(sf => localStorage.getItem(b + sf)); } catch (e) { return false; } };
  const N = [...accList().filter(a => !a.g && a.n && !da.includes(keyOf(a.name))).map(a => ({ k: keyOf(a.name), t: `${a.name} · ${a.n} nhân vật · ${CLS_NAME[a.cls] || ''} cấp ${a.lv}` })), ...(co(LEGACY) && !da.includes(LEGACY) ? [{ k: LEGACY, t: 'Nhân vật chơi không tài khoản' }] : [])];
  const $ = box(`<div style="text-align:center;font:bold 24px ${FONT};color:#d9b56a">Tài khoản Bản Online</div>
    <div style="text-align:center;font-size:13px;color:#b9ab8e;margin:6px 0 12px">Đăng nhập bằng tài khoản Google. Nhân vật lưu trên máy chủ, đổi máy vẫn còn. Mỗi tài khoản tối đa 3 nhân vật.</div>
    <div id="aGg" style="display:flex;justify-content:center;min-height:44px;color-scheme:light"></div>
    ${N.length ? `<div style="font-size:13px;color:#d9b56a;margin:14px 0 2px">Nhân vật cũ trên máy này</div>
    <div style="font-size:12px;color:#b9ab8e">Khi đăng nhập, đưa sang tài khoản Google (chỉ khi tài khoản Google chưa có nhân vật):</div>
    <select id="aTu" style="${INP}">${N.map((x, i) => `<option value="${i}">${x.t}</option>`).join('')}<option value="-1">Không chuyển</option></select>` : ''}
    <div id="aE" style="min-height:20px;color:#ff9a7a;font-size:14px;margin:8px 0 4px;text-align:center"></div>
    <div style="display:flex"><button id="aB" style="${BT};background:#1e1610;color:#b9ab8e">Quay lại</button></div>
    <div style="text-align:center;font-size:12px;margin-top:6px"><a href="quyen-rieng-tu.html" target="_blank" rel="noopener" style="color:#9fd0ff">Quyền riêng tư</a></div>`);
  const err = s => { $('aE').textContent = s; };
  ggNut($('aGg'), async c => { err('Đang xử lý…'); try { const x = $('aTu') ? N[+$('aTu').value] : null, n = await loginGoogle(c, x ? x.k : null); hideAcc(); if (boQua) GG.bao('Tài khoản Google này đã có nhân vật nên nhân vật cũ không được chuyển sang.'); onIn(n); } catch (e) { err(e.message || String(e)); } }).catch(e => { if ($('aGg')) $('aGg').textContent = e.message; });
  $('aB').onclick = () => { hideAcc(); onBack && onBack(); };
}
// màn tài khoản khi chưa gắn máy chủ: tài khoản + mật khẩu lưu trong máy
function showAccCu(onIn, onGuest, onBack) {
  const L = accList(), legacy = (() => { try { return !!localStorage.getItem(LEGACY); } catch (e) { return false; } })();
  const $ = box(`<div style="text-align:center;font:bold 24px ${FONT};color:#d9b56a">Tài khoản Bản Online</div>
    <div style="text-align:center;font-size:12px;color:#b9ab8e;margin:4px 0 10px">Mỗi tài khoản tối đa 3 nhân vật, lưu trong máy này.</div>
    ${L.length ? `<div style="font-size:13px;color:#d9b56a;margin-bottom:4px">Tài khoản trên máy này</div><div id="aL" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${L.map(a => `<button data-n="${a.name}" style="padding:6px 10px;border-radius:8px;border:1px solid #8a6a3a;background:#1e1610;color:#f3e9d2;font:14px inherit;cursor:pointer">${a.name}${a.g ? ' (Google)' : ''}${a.lv ? ` · ${a.n} nhân vật · ${CLS_NAME[a.cls] || ''} cấp ${a.lv}` : ' · chưa có nhân vật'}</button>`).join('')}</div>` : ''}
    <label>Tên tài khoản</label><input id="aN" maxlength="16" style="${INP}" autocomplete="username">
    <label>Mật khẩu <span style="font-size:12px;color:#b9ab8e">(tạo mới: ít nhất 8 ký tự)</span></label><input id="aP" type="password" maxlength="64" style="${INP}" autocomplete="current-password">
    ${legacy && !L.length ? `<label style="font-size:13px;color:#ffe9b0"><input id="aG" type="checkbox" checked> Gắn nhân vật đang chơi (chưa có tài khoản) vào tài khoản mới</label>` : ''}
    <div id="aE" style="min-height:20px;color:#ff9a7a;font-size:14px;margin:4px 0"></div>
    <div style="display:flex"><button id="aI" style="${BT};background:#8a1c14;color:#fff">Đăng nhập</button><button id="aR" style="${BT};background:#3a2a18;color:#f3e9d2">Đăng ký</button></div>
    <div style="display:flex"><button id="aO" style="${BT};background:#1e1610;color:#b9ab8e">Chơi không tài khoản</button><button id="aB" style="${BT};background:#1e1610;color:#b9ab8e;flex:0.5">Quay lại</button></div>
    <div style="font-size:12px;color:#b9ab8e;margin-top:6px">Mật khẩu chỉ lưu dạng băm trong máy. Quên mật khẩu thì không mở lại được tài khoản.</div>`);
  const err = s => { $('aE').textContent = s; };
  for (const b of el.querySelectorAll('#aL button')) b.onclick = () => { $('aN').value = b.dataset.n; $('aP').focus(); };
  const run = async f => { err('Đang xử lý…'); try { const n = await f(); hideAcc(); onIn(n); } catch (e) { err(e.message || String(e)); } };
  $('aI').onclick = () => run(() => loginLocal($('aN').value, $('aP').value));
  $('aR').onclick = () => run(() => register($('aN').value, $('aP').value, $('aG') && $('aG').checked));
  $('aP').addEventListener('keydown', e => { if (e.key === 'Enter') $('aI').click(); });
  $('aO').onclick = () => { hideAcc(); useAcc(''); onGuest(); };
  $('aB').onclick = () => { hideAcc(); onBack && onBack(); };
  setTimeout(() => $('aN').focus(), 50);
}
// trong game: xem tài khoản, tình trạng lưu trên máy chủ, đổi tài khoản (tài khoản trong máy: đổi mật khẩu)
export function showAccMenu(onSwitch) {
  const n = curAcc(), gg = !!(n && (accs()[n.toLowerCase()] || {}).g), T = gg ? ggTrang() : null, tt = T ? T.tt : 'het';
  const $ = box(`<div style="text-align:center;font:bold 22px ${FONT};color:#d9b56a">Tài khoản</div>
    <div style="text-align:center;margin:6px 0 12px">${n ? `Đang dùng: <b style="color:#9fe68a">${n}</b>${gg ? ' (Google)' : ''}` : '<span style="color:#ffcf6a">Đang chơi không tài khoản</span>'}</div>
    ${gg ? `<div style="text-align:center;font-size:14px;margin-bottom:8px">Lưu trên máy chủ: <b id="mTt" style="color:${tt === 'ok' ? '#9fe68a' : '#ffcf6a'}">${ggOn() ? TT[tt] : 'đang tắt'}</b>${T && T.luc ? ` · lần gần nhất ${new Date(T.luc).toLocaleTimeString('vi-VN')}` : ''}</div>
    ${ggOn() && tt === 'het' ? `<div id="mGg" style="display:flex;justify-content:center;min-height:44px;margin-bottom:8px;color-scheme:light"></div>` : ggOn() ? `<div style="display:flex"><button id="mN" style="${BT};background:#1e2a36;color:#cfe6ff">Lưu lên máy chủ ngay</button></div>` : ''}` : n ? `<label>Mật khẩu hiện tại (để đổi mật khẩu)</label><input id="mP" type="password" maxlength="64" style="${INP}">
    <div style="display:flex"><button id="mC" style="${BT};background:#3a2a18;color:#f3e9d2">Đổi mật khẩu</button></div>` : `<div style="font-size:13px;color:#b9ab8e">Về màn hình đầu → Bản Online để tạo tài khoản và gắn nhân vật này vào.</div>`}
    <div id="mE" style="min-height:20px;color:#ff9a7a;font-size:14px"></div>
    <div style="display:flex"><button id="mS" style="${BT};background:#8a1c14;color:#fff">Đổi tài khoản</button><button id="mB" style="${BT};background:#1e1610;color:#b9ab8e">Đóng</button></div>`);
  const err = s => { $('mE').style.color = '#ff9a7a'; $('mE').textContent = s; };
  const xanh = s => { $('mE').style.color = '#9fe68a'; $('mE').textContent = s; };
  if (gg) {
    if ($('mN')) $('mN').onclick = () => { err('Đang gửi…'); ggNgay().then(() => { const q = ggTrang(); q && q.tt === 'ok' ? xanh('Đã lưu lên máy chủ.') : err('Chưa lưu được: ' + (q ? TT[q.tt] : 'chưa đăng nhập') + '.'); }); };
    if ($('mGg')) ggNut($('mGg'), c => { err('Đang xử lý…'); loginGoogle(c, null, n).then(() => { hideAcc(); showAccMenu(onSwitch); }, e => err(e.message)); }).catch(e => err(e.message));
  } else if (n) $('mC').onclick = () => { const np = prompt('Mật khẩu mới (ít nhất 8 ký tự):'); if (np == null) return; changePass(n, $('mP').value, np).then(() => xanh('Đã đổi mật khẩu.'), e => err(e.message)); };
  $('mS').onclick = () => { hideAcc(); raSau = gg; onSwitch(); };
  $('mB').onclick = () => hideAcc();
}
