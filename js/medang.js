// TỰ LƯU BẢN ĐỒ VÀO GAME (chỉ trang sửa bản đồ dùng): ghi thẳng bản sửa vào kho GitHub của game
//  · Chủ game tạo một khóa GitHub chỉ có quyền ghi kho này rồi dán vào đây một lần; khóa nằm trong trình duyệt của máy ấy, không gửi đi đâu ngoài api.github.com (mapedit.html chặn mọi nơi khác)
//    Khóa được mã hóa (AES-GCM) bằng một khóa phụ mà trình duyệt không cho lấy ra, nên chép dữ liệu trang đi nơi khác cũng không đọc được
//  · Sửa xong 12 giây không đụng tới nữa thì đăng, hai lần đăng cách nhau ít nhất 90 giây (nhiều bản đồ gộp một lần). Đóng trang giữa chừng: danh sách chờ còn đó, lần sau mở trang đăng tiếp
import { ME_DIR, bam } from './mapedits.js?v=691235';
export const KHO = 'vietkig02-a11y/ta-la-ta-de', NHANH = 'main';
const API = 'https://api.github.com/repos/' + KHO, KK = 'tld_gh_khoa', KC = 'tld_gh_cho';
export const TAO = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: 'Sua ban do Ta La Ta De', description: 'Trang sua ban do tu luu vao game', target_name: KHO.split('/')[0], expires_in: '365', contents: 'write' });
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
const by = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), chu = u => btoa(String.fromCharCode(...u));
let AES = null, KHOA = '';   // khóa phụ · khóa GitHub đã mở, chỉ nằm trong bộ nhớ của trang đang mở
const aes = () => AES || (AES = new Promise((ok, no) => {
  const r = indexedDB.open('tld-sua', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onerror = () => no(r.error);
  r.onsuccess = () => { const d = r.result, g = d.transaction('k').objectStore('k').get('a'); g.onerror = () => no(g.error);
    g.onsuccess = async () => { if (g.result) return ok(g.result); try { const k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']), t = d.transaction('k', 'readwrite'); t.objectStore('k').put(k, 'a'); t.oncomplete = () => ok(k); t.onerror = t.onabort = () => no(t.error); } catch (e) { no(e); } }; };
}));
async function catKhoa(k) { KHOA = k; try { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(), new TextEncoder().encode(k))); ls(KK, 'e1.' + chu(iv) + '.' + chu(c)); } catch (e) { AES = null; ls(KK, k); } }   // trình duyệt không cho mã hóa thì giữ như cũ
async function layKhoa() { if (KHOA) return KHOA; const s = ls(KK) || '', q = s.split('.'); if (q[0] !== 'e1') { if (s) await catKhoa(s); return s; }
  try { return KHOA = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: by(q[1]) }, await aes(), by(q[2]))); } catch (e) { const er = new Error('không mở được khóa đã lưu'); er.ma = 401; throw er; } }
if (ls(KK) && !ls(KK).startsWith('e1.')) catKhoa(ls(KK));   // khóa lưu kiểu cũ: mã hóa lại ngay
export const coKhoa = () => !!ls(KK);
export const boKhoa = () => { KHOA = ''; ls(KK, null); };
async function gh(p, body, method) {
  const r = await fetch(API + p, { method: method || (body ? 'POST' : 'GET'), cache: 'no-store', headers: { Authorization: 'Bearer ' + await layKhoa(), Accept: 'application/vnd.github+json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!r.ok) { const e = new Error('GitHub trả mã ' + r.status); e.ma = r.status; throw e; } return r.status === 204 ? null : r.json();
}
// thử khóa mới: đọc được kho và có quyền ghi thì giữ lại
export async function thuKhoa(k) {
  k = String(k || '').trim(); if (!/^(github_pat_|gh[pousr]_)[A-Za-z0-9_]{20,}$/.test(k)) throw new Error('Khóa không đúng dạng. Khóa của GitHub bắt đầu bằng github_pat_'); const cu = ls(KK), cu2 = KHOA; KHOA = k;   // cu: khóa đang lưu
  try { const r = await gh(''); if (!r.permissions || !r.permissions.push) throw new Error('Khóa này không có quyền ghi. Tạo lại, mục Contents chọn Read and write.'); await gh('/git/ref/heads/' + NHANH); await catKhoa(k); return true; }
  catch (e) { KHOA = cu2; if (!cu) ls(KK, null); throw e.ma === 401 ? new Error('GitHub không nhận khóa này.') : e.ma === 404 || e.ma === 403 ? new Error('Khóa chưa được phép vào kho ta-la-ta-de. Tạo lại, mục Repository access chọn đúng kho đó.') : e; }
}
export const cho = () => { try { return JSON.parse(ls(KC) || '[]'); } catch (e) { return []; } };
const datCho = L => ls(KC, L.length ? JSON.stringify(L) : null);
const b64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
async function mot(L, lay) {   // một lần ghi: gộp mọi bản đồ đang chờ vào một lần cập nhật
  const base = (await gh('/git/ref/heads/' + NHANH)).object.sha, cay = (await gh('/git/commits/' + base)).tree.sha; let ds = { v: {} };
  try { ds = JSON.parse(b64((await gh(`/contents/${ME_DIR}ds.json?ref=${base}`)).content)); } catch (e) { if (e.ma !== 404) throw e; } ds.v = ds.v || {};
  const tree = []; for (const id of L) { const P = await lay(id), path = ME_DIR + id + '.json'; if (!P) { if (ds.v[id]) { delete ds.v[id]; tree.push({ path, mode: '100644', type: 'blob', sha: null }); } continue; } const s = JSON.stringify(P); ds.v[id] = [bam(s), P.props || P.hide || P.ol ? 1 : 0]; tree.push({ path, mode: '100644', type: 'blob', content: s }); }
  if (!tree.length) return; tree.push({ path: ME_DIR + 'ds.json', mode: '100644', type: 'blob', content: JSON.stringify(ds) });
  const t = await gh('/git/trees', { base_tree: cay, tree }), c = await gh('/git/commits', { message: 'Sua ban do: ' + L.join(', '), tree: t.sha, parents: [base] }); await gh('/git/refs/heads/' + NHANH, { sha: c.sha }, 'PATCH');
}
// lay(id) → bản đóng gói (hoặc null nếu đã xóa hết chỉnh sửa) · bao(chữ, lỗi?) hiện trạng thái
let hen = 0, sau = 0, dang = false;
export function xepDang(id, lay, bao, ngay) {
  if (id) { const L = cho(); if (!L.includes(id)) datCho([...L, id]); } if (!coKhoa() || !cho().length) return bao(); clearTimeout(hen); hen = setTimeout(() => chay(lay, bao), ngay ? 50 : Math.max(12000, sau - Date.now())); bao('Đợi bạn dừng tay rồi đăng…');
}
async function chay(lay, bao) {
  if (dang) return void (hen = setTimeout(() => chay(lay, bao), 3000)); const L = cho(); if (!L.length) return bao(); dang = true; bao(`Đang đăng ${L.length} bản đồ…`);
  try { for (let i = 0; ; i++) { try { await mot(L, lay); break; } catch (e) { if (i >= 3 || !(e.ma === 422 || e.ma === 409)) throw e; await new Promise(r => setTimeout(r, 900 * (i + 1))); } }
    datCho(cho().filter(x => !L.includes(x))); sau = Date.now() + 90000; bao(`Đã đăng lúc ${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} · khoảng 1 phút nữa mọi người thấy`, false, true); }
  catch (e) { bao(e.ma === 401 ? 'Khóa hết hạn hoặc bị thu hồi, bật lại giúp' : 'Chưa đăng được: ' + e.message, true); if (e.ma !== 401) hen = setTimeout(() => chay(lay, bao), 60000); }
  dang = false;
}
