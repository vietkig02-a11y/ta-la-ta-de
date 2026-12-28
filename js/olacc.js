// TÀI KHOẢN BẢN ONLINE (khi chưa có máy chủ): tài khoản + mật khẩu lưu trong máy, mỗi tài khoản một nhân vật riêng.
//  · Đăng ký / đăng nhập / đổi tài khoản nhanh trên cùng máy
//  · "Mã chuyển máy": bản lưu được mã hóa bằng mật khẩu (PBKDF2 + AES-GCM), dán sang máy khác để đăng nhập tiếp
//  · Mật khẩu không lưu thẳng: chỉ lưu muối + băm PBKDF2-SHA256
//  · Tài khoản Google (khi olcfg.js có OL_GOOGLE_ID và OL_CLOUD): không mật khẩu, ghi trong sổ là { name, g: mã Google }; nhân vật vẫn nằm trong máy và được olgg.js đồng bộ với máy chủ
import { input } from './core.js?v=472861';
import { FONT, toast } from './ui.js?v=472861';
import { ggOn, ggNut, ggVao, ggLay, ggPhien, ggTheo, ggSan, ggTrang, ggNgay } from './olgg.js?v=472861';

const ACCS = 'tld_olaccs', CUR = 'tld_olcur', LEGACY = 'talatade_online_v2', SUF = ['', '#1', '#2', '#cur'];   // tối đa 3 nhân vật mỗi tài khoản
const keyOf = n => 'tld_olacc_' + n.toLowerCase();
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const accs = () => { try { return JSON.parse(localStorage.getItem(ACCS) || '{}') || {}; } catch (e) { return {}; } };
const putAccs = a => { try { localStorage.setItem(ACCS, JSON.stringify(a)); } catch (e) {} };
async function pbk(pass, salt, bits = 256) { const k = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, k, bits)); }
async function aesKey(pass, salt) { return crypto.subtle.importKey('raw', await pbk(pass, salt), 'AES-GCM', false, ['encrypt', 'decrypt']); }

export const curAcc = () => globalThis.__olAcc || '';
// lời nhắn và câu hỏi của phần đồng bộ Google
const GG = { bao: m => { try { toast(m); } catch (e) { /* chưa vào game */ } }, hoi: () => Promise.resolve(confirm('Tài khoản Google này đã có nhân vật trên máy chủ, khác với bản trong máy này.\n\nOK: dùng bản trên máy chủ (bản trong máy này bị thay).\nHủy: giữ bản trong máy này và ghi đè lên máy chủ.')) };
let raSau = false, muonSau = false;   // lần useAcc kế tiếp: bỏ phiên Google trên máy chủ (đổi tài khoản) · đang ở trong game nên không được thay bản lưu
export function useAcc(name) {
  globalThis.__olAcc = name; globalThis.__olKey = name ? keyOf(name) : null; try { name ? localStorage.setItem(CUR, name) : localStorage.removeItem(CUR); } catch (e) {}
  const a = name && accs()[name.toLowerCase()]; ggTheo(a && a.g ? keyOf(a.name) : null, { ...GG, ra: raSau, muon: muonSau }); raSau = muonSau = false;
}
export const ggCho = () => ggSan();   // màn hình đầu chờ lần so với máy chủ xong rồi mới vào game
// tự vào lại tài khoản dùng lần trước trên máy này (đã nhập mật khẩu lúc đó)
{ let c = ''; try { c = localStorage.getItem(CUR) || ''; } catch (e) {} if (c && accs()[c.toLowerCase()]) useAcc(accs()[c.toLowerCase()].name); }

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
  const A = accs(), a = A[name.trim().toLowerCase()]; if (!a) throw new Error('Không có tài khoản này trên máy. Đăng ký hoặc nhập mã chuyển máy.');
  if (a.g) throw new Error('Đây là tài khoản Google: bấm nút "Đăng nhập bằng Google".');
  if (b64(await pbk(pass, unb64(a.salt))) !== a.hash) throw new Error('Sai mật khẩu.');
  useAcc(a.name); return a.name;
}
export async function changePass(name, oldP, newP) { await loginLocal(name, oldP); if (newP.length < 8) throw new Error('Mật khẩu mới ít nhất 8 ký tự.');
  const A = accs(), salt = crypto.getRandomValues(new Uint8Array(16)); A[name.toLowerCase()] = { ...A[name.toLowerCase()], salt: b64(salt), hash: b64(await pbk(newP, salt)) }; putAccs(A); }
// mã chuyển máy: TLD1.<tên base64>.<muối>.<iv>.<bản lưu mã hóa>
export async function exportCode(name, pass) {
  await loginLocal(name, pass); const all = SUF.map(sf => localStorage.getItem(keyOf(name) + sf)); if (!all[0] && !all[1] && !all[2]) throw new Error('Tài khoản chưa có nhân vật.');
  const raw = JSON.stringify({ chars: all });
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(pass, salt), enc.encode(raw)));
  return ['TLD1', b64(enc.encode(name)), b64(salt), b64(iv), b64(ct)].join('.');
}
export async function importCode(code, pass) {
  const p = code.trim().replace(/\s+/g, '').split('.'); if (p[0] !== 'TLD1' || p.length !== 5) throw new Error('Mã không đúng định dạng.');
  const name = dec.decode(unb64(p[1])); let raw;
  try { raw = dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[3]) }, await aesKey(pass, unb64(p[2])), unb64(p[4]))); } catch (e) { throw new Error('Sai mật khẩu của mã này.'); }
  const data = JSON.parse(raw), chars = data.chars || [raw]; const A = accs(), k = name.toLowerCase(), salt = crypto.getRandomValues(new Uint8Array(16)); if (A[k] && A[k].g) throw new Error('Tên này đang là một tài khoản Google trên máy.');
  A[k] = { name, salt: b64(salt), hash: b64(await pbk(pass, salt)), created: (A[k] && A[k].created) || Date.now() }; putAccs(A);
  SUF.forEach((sf, i) => { if (chars[i]) localStorage.setItem(keyOf(name) + sf, chars[i]); else localStorage.removeItem(keyOf(name) + sf); }); useAcc(name); return name;
}
export function accList() { return Object.values(accs()).map(a => { let lv = 0, cls = '', n = 0; for (const sf of SUF.slice(0, 3)) { try { const s = JSON.parse(localStorage.getItem(keyOf(a.name) + sf)); if (!s || !s.ol) continue; n++; if (s.ol.lv > lv) { lv = s.ol.lv; cls = s.ol.cls; } } catch (e) {} } return { name: a.name, lv, cls, n, g: !!a.g }; }); }

// ---------- đăng nhập Google ----------
const tenHop = (t, i) => { let n = String(t || '').normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 13).trim(); if (n.length < 2) n = 'Google'; return i ? n + ' ' + i : n; };
// cred: mã Google vừa cấp · tu: khóa lưu của nơi lấy nhân vật sang nếu tài khoản Google này chưa có nhân vật nào (tài khoản trong máy, hoặc bản chơi không tài khoản) · chi: chỉ nhận đúng tài khoản Google này (đăng nhập lại giữa lúc chơi)
export async function loginGoogle(cred, tu, chi) {
  const r = await ggVao(cred), A = accs(); let a = Object.values(A).find(x => x.g === r.sub);
  if (chi && (!a || a.name !== chi)) throw new Error('Hãy đăng nhập đúng tài khoản Google của nhân vật đang chơi.');
  if (!a) { let i = 0, n = tenHop(r.ten); while (A[n.toLowerCase()]) n = tenHop(r.ten, ++i + 1); a = A[n.toLowerCase()] = { name: n, g: r.sub, created: Date.now() }; putAccs(A); }
  const base = keyOf(a.name), co = b => SUF.slice(0, 3).some(sf => localStorage.getItem(b + sf));
  if (tu && tu !== base && co(tu)) {   // chép nhân vật sang, chỉ khi tài khoản Google này còn trống cả trong máy lẫn trên máy chủ. Bản chơi không tài khoản (LEGACY) thì lặng lẽ bỏ qua nếu không chép được
    const day = co(base) || (await ggLay(r.tok)).chars.some(Boolean);
    if (day && tu !== LEGACY) throw new Error('Tài khoản Google này đã có nhân vật nên không chuyển nhân vật sang được.');
    if (!day) for (const sf of SUF) { const s = localStorage.getItem(tu + sf); if (s) localStorage.setItem(base + sf, s); }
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
// màn tài khoản ở màn hình đầu. onIn(name) → vào game của tài khoản đó; onGuest() → chơi không tài khoản (bản lưu cũ)
export function showAcc(onIn, onGuest, onBack) {
  const L = accList(), legacy = (() => { try { return !!localStorage.getItem(LEGACY); } catch (e) { return false; } })();
  const $ = box(`<div style="text-align:center;font:bold 24px ${FONT};color:#d9b56a">Tài khoản Bản Online</div>
    <div style="text-align:center;font-size:12px;color:#b9ab8e;margin:4px 0 10px">Mỗi tài khoản tối đa 3 nhân vật. Đổi máy: dùng "Mã chuyển máy".</div>
    ${ggOn() ? `<div id="aGg" style="display:flex;justify-content:center;min-height:44px;color-scheme:light"></div><div style="text-align:center;font-size:12px;color:#b9ab8e;margin:6px 0 10px">Đăng nhập Google: nhân vật lưu trên máy chủ, đổi máy vẫn còn.<br>— hoặc dùng tài khoản lưu trong máy này —</div>` : ''}
    ${L.length ? `<div style="font-size:13px;color:#d9b56a;margin-bottom:4px">Tài khoản trên máy này</div><div id="aL" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${L.map(a => `<button data-n="${a.name}" style="padding:6px 10px;border-radius:8px;border:1px solid #8a6a3a;background:#1e1610;color:#f3e9d2;font:14px inherit;cursor:pointer">${a.name}${a.g ? ' (Google)' : ''}${a.lv ? ` · ${a.n} nhân vật · ${CLS_NAME[a.cls] || ''} cấp ${a.lv}` : ' · chưa có nhân vật'}</button>`).join('')}</div>` : ''}
    <label>Tên tài khoản</label><input id="aN" maxlength="16" style="${INP}" autocomplete="username">
    <label>Mật khẩu <span style="font-size:12px;color:#b9ab8e">(tạo mới: ít nhất 8 ký tự)</span></label><input id="aP" type="password" maxlength="64" style="${INP}" autocomplete="current-password">
    ${legacy && !L.length ? `<label style="font-size:13px;color:#ffe9b0"><input id="aG" type="checkbox" checked> Gắn nhân vật đang chơi (chưa có tài khoản) vào tài khoản mới</label>` : ''}
    <div id="aE" style="min-height:20px;color:#ff9a7a;font-size:14px;margin:4px 0"></div>
    <div style="display:flex"><button id="aI" style="${BT};background:#8a1c14;color:#fff">Đăng nhập</button><button id="aR" style="${BT};background:#3a2a18;color:#f3e9d2">Đăng ký</button></div>
    <div style="display:flex"><button id="aM" style="${BT};background:#1e2a36;color:#cfe6ff">Nhập mã chuyển máy</button></div>
    <div style="display:flex"><button id="aO" style="${BT};background:#1e1610;color:#b9ab8e">Chơi không tài khoản</button><button id="aB" style="${BT};background:#1e1610;color:#b9ab8e;flex:0.5">Quay lại</button></div>
    <div style="font-size:12px;color:#b9ab8e;margin-top:6px">Mật khẩu chỉ lưu dạng băm trong máy. Quên mật khẩu thì không mở lại được tài khoản.</div>`);
  const err = s => { $('aE').textContent = s; };
  for (const b of el.querySelectorAll('#aL button')) b.onclick = () => { if (L.find(a => a.name === b.dataset.n && a.g)) return err('Tài khoản Google: bấm nút "Đăng nhập bằng Google" ở trên.'); $('aN').value = b.dataset.n; $('aP').focus(); };
  const run = async f => { err('Đang xử lý…'); try { const n = await f(); hideAcc(); onIn(n); } catch (e) { err(e.message || String(e)); } };
  if ($('aGg')) ggNut($('aGg'), c => run(() => loginGoogle(c, $('aG') && $('aG').checked ? LEGACY : null))).catch(e => { if ($('aGg')) $('aGg').textContent = e.message; });
  $('aI').onclick = () => run(() => loginLocal($('aN').value, $('aP').value));
  $('aR').onclick = () => run(() => register($('aN').value, $('aP').value, $('aG') && $('aG').checked));
  $('aP').addEventListener('keydown', e => { if (e.key === 'Enter') $('aI').click(); });
  $('aM').onclick = () => showImport(onIn, () => showAcc(onIn, onGuest, onBack));
  $('aO').onclick = () => { hideAcc(); useAcc(''); onGuest(); };
  $('aB').onclick = () => { hideAcc(); onBack && onBack(); };
  setTimeout(() => $('aN').focus(), 50);
}
function showImport(onIn, back) {
  const $ = box(`<div style="text-align:center;font:bold 22px ${FONT};color:#d9b56a">Nhập mã chuyển máy</div>
    <div style="font-size:13px;color:#b9ab8e;margin:6px 0">Dán mã đã xuất ở máy cũ (Chức năng → Tài khoản → Xuất mã), rồi nhập mật khẩu của tài khoản đó.</div>
    <textarea id="cC" rows="5" style="${INP};font-size:12px;resize:vertical"></textarea>
    <label>Mật khẩu</label><input id="cP" type="password" maxlength="64" style="${INP}">
    <div id="cE" style="min-height:20px;color:#ff9a7a;font-size:14px"></div>
    <div style="display:flex"><button id="cOk" style="${BT};background:#8a1c14;color:#fff">Nhập và đăng nhập</button><button id="cB" style="${BT};background:#1e1610;color:#b9ab8e;flex:0.5">Quay lại</button></div>`);
  $('cOk').onclick = async () => { $('cE').textContent = 'Đang giải mã…'; try { const n = await importCode($('cC').value, $('cP').value); hideAcc(); onIn(n); } catch (e) { $('cE').textContent = e.message; } };
  $('cB').onclick = () => back();
}
// trong game: xem tài khoản, xuất mã chuyển máy, đổi mật khẩu, đổi tài khoản
export function showAccMenu(onSwitch) {
  const n = curAcc(), gg = !!(n && (accs()[n.toLowerCase()] || {}).g), T = gg ? ggTrang() : null, tt = T ? T.tt : 'het';
  const $ = box(`<div style="text-align:center;font:bold 22px ${FONT};color:#d9b56a">Tài khoản</div>
    <div style="text-align:center;margin:6px 0 12px">${n ? `Đang dùng: <b style="color:#9fe68a">${n}</b>${gg ? ' (Google)' : ''}` : '<span style="color:#ffcf6a">Đang chơi không tài khoản</span>'}</div>
    ${gg ? `<div style="text-align:center;font-size:14px;margin-bottom:8px">Lưu trên máy chủ: <b id="mTt" style="color:${tt === 'ok' ? '#9fe68a' : '#ffcf6a'}">${ggOn() ? TT[tt] : 'đang tắt'}</b>${T && T.luc ? ` · lần gần nhất ${new Date(T.luc).toLocaleTimeString('vi-VN')}` : ''}</div>
    ${ggOn() && tt === 'het' ? `<div id="mGg" style="display:flex;justify-content:center;min-height:44px;margin-bottom:8px;color-scheme:light"></div>` : ggOn() ? `<div style="display:flex"><button id="mN" style="${BT};background:#1e2a36;color:#cfe6ff">Lưu lên máy chủ ngay</button></div>` : ''}` : n ? `<label>Mật khẩu (để xuất mã / đổi mật khẩu)</label><input id="mP" type="password" maxlength="64" style="${INP}">
    <div style="display:flex"><button id="mX" style="${BT};background:#1e2a36;color:#cfe6ff">Xuất mã chuyển máy</button><button id="mC" style="${BT};background:#3a2a18;color:#f3e9d2">Đổi mật khẩu</button></div>
    <textarea id="mT" rows="4" readonly style="${INP};font-size:12px;display:none"></textarea>
    ${ggOn() ? `<div style="font-size:13px;color:#b9ab8e;margin:8px 0 4px">Chuyển nhân vật của tài khoản này sang tài khoản Google (lưu trên máy chủ, đổi máy vẫn còn):</div><div id="mGc" style="display:flex;justify-content:center;min-height:44px;color-scheme:light"></div>` : ''}` : `<div style="font-size:13px;color:#b9ab8e">Về màn hình đầu → Bản Online để tạo tài khoản và gắn nhân vật này vào.</div>`}
    <div id="mE" style="min-height:20px;color:#ff9a7a;font-size:14px"></div>
    <div style="display:flex"><button id="mS" style="${BT};background:#8a1c14;color:#fff">Đổi tài khoản</button><button id="mB" style="${BT};background:#1e1610;color:#b9ab8e">Đóng</button></div>`);
  const err = s => { $('mE').style.color = '#ff9a7a'; $('mE').textContent = s; };
  const xanh = s => { $('mE').style.color = '#9fe68a'; $('mE').textContent = s; };
  if (gg) {
    if ($('mN')) $('mN').onclick = () => { err('Đang gửi…'); ggNgay().then(() => { const q = ggTrang(); q && q.tt === 'ok' ? xanh('Đã lưu lên máy chủ.') : err('Chưa lưu được: ' + (q ? TT[q.tt] : 'chưa đăng nhập') + '.'); }); };
    if ($('mGg')) ggNut($('mGg'), c => { err('Đang xử lý…'); loginGoogle(c, null, n).then(() => { hideAcc(); showAccMenu(onSwitch); }, e => err(e.message)); }).catch(e => err(e.message));
  } else if (n) {
    if ($('mGc')) ggNut($('mGc'), c => { err('Đang xử lý…'); globalThis.__olLuuNgay && globalThis.__olLuuNgay(); loginGoogle(c, keyOf(n)).then(() => { hideAcc(); location.reload(); }, e => err(e.message)); }).catch(e => err(e.message));
    $('mX').onclick = async () => { err('Đang mã hóa…'); try { const c = await exportCode(n, $('mP').value); const t = $('mT'); t.style.display = 'block'; t.value = c; t.select();
      try { await navigator.clipboard.writeText(c); $('mE').style.color = '#9fe68a'; $('mE').textContent = 'Đã chép mã. Sang máy khác: Bản Online → Nhập mã chuyển máy.'; } catch (e) { $('mE').style.color = '#9fe68a'; $('mE').textContent = 'Chép đoạn mã bên trên sang máy khác.'; } } catch (e) { err(e.message); } };
    $('mC').onclick = () => { const np = prompt('Mật khẩu mới (ít nhất 4 ký tự):'); if (np == null) return; changePass(n, $('mP').value, np).then(() => { $('mE').style.color = '#9fe68a'; $('mE').textContent = 'Đã đổi mật khẩu.'; }, e => err(e.message)); };
  }
  $('mS').onclick = () => { hideAcc(); raSau = gg; onSwitch(); };
  $('mB').onclick = () => hideAcc();
}
