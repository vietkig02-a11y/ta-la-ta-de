// ============================================================
// ÂM THANH VÀ NHẠC (bản Online): tiếng và nhạc như lúc game mới có, dựng ở amgoc.js. Ở đây lo bật tắt, âm lượng và nhận sự kiện.
//  · Nơi khác chỉ phát sự kiện: bus.emit('sfx', tên | { n: tên, by, tg, … }) · bus.emit('music', bài | cảnh)
// ============================================================
import { bus } from './core.js?v=563483';
import { gocMo, gocAm, gocTieng, gocNhac } from './amgoc.js?v=563483';

let ac = null, master;
const doc = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, ghi = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } };
export const audio = { muted: doc('talatade_mute', '0') === '1', started: false, vS: +doc('tld_am_s', 1), vM: +doc('tld_am_m', 1) };   // vS: độ to hiệu ứng, vM: độ to nhạc (0–1)
for (const k of ['vS', 'vM']) if (!(audio[k] >= 0 && audio[k] <= 1)) audio[k] = 1;
function init() {
  if (ac) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { ac = new AC({ latencyHint: 'interactive' }); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = audio.muted ? 0 : 0.9; master.connect(ac.destination);
}
// trình duyệt chỉ cho phát tiếng sau lần chạm, bấm phím đầu tiên
function unlock() { init(); if (!ac) return; if (ac.state !== 'running') ac.resume().catch(() => {}); if (!audio.started) { audio.started = true; gocMo(ac, master, audio.vS, audio.vM); } }
for (const e of ['keydown', 'mousedown', 'touchstart', 'touchend', 'pointerup']) addEventListener(e, unlock, { passive: true });
export function toggleMute() { audio.muted = !audio.muted; ghi('talatade_mute', audio.muted ? '1' : '0'); if (master) master.gain.setTargetAtTime(audio.muted ? 0 : 0.9, ac.currentTime, 0.05); }
export function datAm(k, v) { audio[k] = Math.max(0, Math.min(1, Math.round(v * 10) / 10)); ghi(k === 'vS' ? 'tld_am_s' : 'tld_am_m', String(audio[k])); if (ac) gocAm(audio.vS, audio.vM); }
// máy khóa màn hình, chuyển sang ứng dụng khác thì im hẳn, quay lại thì chạy tiếp
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else if (audio.started) ac.resume().catch(() => {}); });
bus.on('sfx', q => { if (globalThis.__silent || !ac || audio.muted) return; const o = typeof q === 'string' ? { n: q } : q; if (o && o.n) gocTieng(o); });
bus.on('music', m => { if (m === 'title') gocNhac('title'); });
