// Nhiệm vụ và lưu game: trạng thái chỉ gồm cờ, đếm và cấp kỹ năng (ID), không chép dữ liệu thiết kế.
import { KIN } from './hk.js?v=742025';
import './data.js?v=742025';
import { OL_MUA, OL_BOT, OL_BANG } from './olcfg.js?v=742025';
import { khoDoc, khoGhi, khoXoa, khoGap } from './olkho.js?v=742025';
import { gioSv, gioThat } from './olgio.js?v=742025';
import { nanLai } from './olnan.js?v=742025';
import { olExpHe, olExpNeed } from './oldata.js?v=742025';

const KEY = 'talatade_save_v3';
const KEY_OL = 'talatade_online_v2';   // BẢN ONLINE: tiến trình riêng, không đụng bản lưu cốt truyện (offline)

export function save(st) {
  if (st && st.online) { if (st.ol && gioThat()) st.ol.gs = Math.floor(gioSv() / 6e5) * 600; return khoGhi(olCharKey(olCurChar()), JSON.stringify(st)); }   // gs: mốc giờ thật gần nhất (giây, tròn 10 phút), lúc mất mạng thì tính tiếp từ đây
  try { localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; }
}
// vừa trao đổi với người khác: lưu, cất bản dự phòng và gửi lên máy chủ sớm, để hai bên không ai quay lại được lúc trước khi trao
export function saveGap(st) { const r = save(st); khoGap(); if (KIN.__olGuiGap) KIN.__olGuiGap(); return r; }
// bản lưu cũ: bang hội của đời trước thì bỏ (olcfg.js: OL_BANG) · bot đã tắt thì đạo hữu máy trong tổ đội cũng rời đi (đạo lữ máy: olyen.js lo để trả lại đồ trong rương)
function donBan(s0) {
  const s = nanLai(s0);   // nhân vật được chủ game chỉ đích danh: đưa về mức bình thường (olnan.js)
  const o = s.ol; if (o.xpV !== 2) { const h = olExpHe(o.lv || 1); if (h > 1 && o.exp > 0) o.exp = Math.min(olExpNeed(o.lv), Math.round(o.exp * h)); o.xpV = 2; }   // 01/01/2027: lượng kinh nghiệm cần tăng lên, thanh kinh nghiệm đang có giữ nguyên phần trăm
  if ((o.bangV || 1) !== OL_BANG) { if (o.bang) o._bangCu = [String(o.bang.n || '').slice(0, 20) || 'cũ', o.bang.em | 0]; delete o.bang; delete o.bangXin; delete o.lm; o.bangV = OL_BANG; } if (!OL_BOT && o.team && o.team.length) o.team = []; return s;
}
export function loadOnline(i = olCurChar()) { try { const s = JSON.parse(khoDoc(olCharKey(i))); if (s && s.v === 3 && s.online && s.ol && s.ol.ver === 2 && s.ol.mua === OL_MUA) return donBan(s); } catch (e) {} return null; }
// mỗi tài khoản (hoặc chơi không tài khoản) có tối đa 3 nhân vật; nhân vật 1 dùng khóa cũ nên bản lưu trước đây giữ nguyên
export const OL_CHARS = 3;
const olAccKey = () => KIN.__olKey || KEY_OL;
export const olCharKey = (i, base = olAccKey()) => base + (i ? '#' + i : '');
export function olCurChar() { try { return Math.max(0, Math.min(OL_CHARS - 1, +localStorage.getItem(olAccKey() + '#cur') || 0)); } catch (e) { return 0; } }
export function olUseChar(i) { try { localStorage.setItem(olAccKey() + '#cur', String(i)); } catch (e) {} }
// SANG MÙA MỚI (olcfg.js: OL_MUA): nhân vật mùa trước của mọi tài khoản trên máy này được cất sang khóa riêng tld_cu:<khóa cũ>, không xóa
(function () {
  try {
    const L = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(talatade_online_v2|tld_olacc_[^#]+)(#[12])?$/.test(k)) L.push(k); }
    for (const k of L) { const v = khoDoc(k); let s = null; try { s = JSON.parse(v); } catch (e) { continue; } if (!s || !s.online || !s.ol || (s.ol.mua || 0) >= OL_MUA) continue; try { localStorage.setItem('tld_cu:' + k, v); khoXoa(k); } catch (e) { /* máy đầy: để nguyên, game không nhận nhân vật của mùa cũ */ } }
  } catch (e) { /* trình duyệt chặn bộ nhớ */ }
})();
export const olListChars = () => Array.from({ length: OL_CHARS }, (_, i) => loadOnline(i));
export function olDeleteChar(i) { khoXoa(olCharKey(i)); }

