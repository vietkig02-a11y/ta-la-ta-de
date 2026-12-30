// Nhiệm vụ và lưu game: trạng thái chỉ gồm cờ, đếm và cấp kỹ năng (ID), không chép dữ liệu thiết kế.
import './data.js?v=634233';
import { OL_MUA } from './olcfg.js?v=634233';

const KEY = 'talatade_save_v3';
const KEY_OL = 'talatade_online_v2';   // BẢN ONLINE: tiến trình riêng, không đụng bản lưu cốt truyện (offline)

export function save(st) {
  try { localStorage.setItem(st && st.online ? olCharKey(olCurChar()) : KEY, JSON.stringify(st)); return true; } catch (e) { return false; }
}
export function loadOnline(i = olCurChar()) { try { const s = JSON.parse(localStorage.getItem(olCharKey(i))); if (s && s.v === 3 && s.online && s.ol && s.ol.ver === 2 && s.ol.mua === OL_MUA) return s; } catch (e) {} return null; }
// mỗi tài khoản (hoặc chơi không tài khoản) có tối đa 3 nhân vật; nhân vật 1 dùng khóa cũ nên bản lưu trước đây giữ nguyên
export const OL_CHARS = 3;
const olAccKey = () => globalThis.__olKey || KEY_OL;
export const olCharKey = (i, base = olAccKey()) => base + (i ? '#' + i : '');
export function olCurChar() { try { return Math.max(0, Math.min(OL_CHARS - 1, +localStorage.getItem(olAccKey() + '#cur') || 0)); } catch (e) { return 0; } }
export function olUseChar(i) { try { localStorage.setItem(olAccKey() + '#cur', String(i)); } catch (e) {} }
// SANG MÙA MỚI (olcfg.js: OL_MUA): nhân vật mùa trước của mọi tài khoản trên máy này được cất sang khóa riêng tld_cu:<khóa cũ>, không xóa
(function () {
  try {
    const L = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(talatade_online_v2|tld_olacc_.+?)(#[12])?$/.test(k)) L.push(k); }
    for (const k of L) { const v = localStorage.getItem(k); let s = null; try { s = JSON.parse(v); } catch (e) { continue; } if (!s || !s.online || !s.ol || (s.ol.mua || 0) >= OL_MUA) continue; localStorage.removeItem(k); try { localStorage.setItem('tld_cu:' + k, v); } catch (e) { localStorage.setItem(k, v); } }
  } catch (e) { /* trình duyệt chặn bộ nhớ */ }
})();
export const olListChars = () => Array.from({ length: OL_CHARS }, (_, i) => loadOnline(i));
export function olDeleteChar(i) { try { localStorage.removeItem(olCharKey(i)); } catch (e) {} }

