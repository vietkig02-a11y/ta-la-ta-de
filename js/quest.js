// Nhiệm vụ và lưu game: trạng thái chỉ gồm cờ, đếm và cấp kỹ năng (ID), không chép dữ liệu thiết kế.
import { QUESTS } from './data.js?v=302278';

const KEY = 'talatade_save_v3';
const KEY_OL = 'talatade_online_v2';   // BẢN ONLINE: tiến trình riêng, không đụng bản lưu cốt truyện (offline)

export function newState() {
  return { v: 3, scene: 'phong', spawn: 'start', flags: {}, counts: { rivals: 0 }, points: 0, skills: { 'td.hgkc': 1, 'td.cdc': 0 }, learned: {}, sysLv: 0, realm: -1, worlds: 0, recruited: {} };
}

export function currentQuest(st) {
  if (st && st.online) return null; // bản Online chưa có cốt truyện
  for (const q of QUESTS) {
    const step = q.steps.find(s => !st.flags[s.flag]);
    if (step) return { q, step };
  }
  return null;
}

export function setFlag(st, f) { if (!st.flags[f]) { st.flags[f] = true; return true; } return false; }

export function save(st) {
  try { localStorage.setItem(st && st.online ? olCharKey(olCurChar()) : KEY, JSON.stringify(st)); return true; } catch (e) { return false; }
}
export function loadOnline(i = olCurChar()) { try { const s = JSON.parse(localStorage.getItem(olCharKey(i))); if (s && s.v === 3 && s.online && s.ol && s.ol.ver === 2) return s; } catch (e) {} return null; }
// mỗi tài khoản (hoặc chơi không tài khoản) có tối đa 3 nhân vật; nhân vật 1 dùng khóa cũ nên bản lưu trước đây giữ nguyên
export const OL_CHARS = 3;
const olAccKey = () => globalThis.__olKey || KEY_OL;
export const olCharKey = (i, base = olAccKey()) => base + (i ? '#' + i : '');
export function olCurChar() { try { return Math.max(0, Math.min(OL_CHARS - 1, +localStorage.getItem(olAccKey() + '#cur') || 0)); } catch (e) { return 0; } }
export function olUseChar(i) { try { localStorage.setItem(olAccKey() + '#cur', String(i)); } catch (e) {} }
export const olListChars = () => Array.from({ length: OL_CHARS }, (_, i) => loadOnline(i));
export function olDeleteChar(i) { try { localStorage.removeItem(olCharKey(i)); } catch (e) {} }
// trạng thái mới của bản Online: bắt đầu ở Ma Tình Tông mới, không chạy mạch truyện offline
export function newOnlineState() { return Object.assign(newState(), { online: true, freeRoam: true, scene: 'ol_matinh', spawn: 'start', flags: { prologue_done: true, ol_start: true, system_on: true }, autoFight: true, ol: { lv: 1, pts: 0, attr: { luc: 0, the: 0, than: 0, khi: 0 }, kills: 0, pity: 0, autoLv: true, autoBreak: false, seen: Date.now() } }); }
export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 3) return s;
  } catch (e) { /* bỏ qua */ }
  return null;
}
export function clearSave() { try { localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ } }

// Thư mục lưu: 6 ô lưu riêng, mỗi ô giữ trạng thái và vài dòng mô tả
const SLOT = i => 'talatade_slot_' + i;
export const SLOTS = 6;
export function listSlots() {
  const out = [];
  for (let i = 0; i < SLOTS; i++) { try { const s = JSON.parse(localStorage.getItem(SLOT(i))); out.push(s && s.st && s.st.v === 3 ? s : null); } catch (e) { out.push(null); } }
  return out;
}
export function saveSlot(i, st, meta) {
  try { localStorage.setItem(SLOT(i), JSON.stringify({ st, meta, time: Date.now() })); return true; } catch (e) { return false; }
}
export function deleteSlot(i) { try { localStorage.removeItem(SLOT(i)); } catch (e) { /* bỏ qua */ } }
