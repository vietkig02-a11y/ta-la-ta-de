// ============================================================
// ÂM THANH VÀ NHẠC (bản Online): tiếng và nhạc như lúc game mới có, dựng ở amgoc.js. Ở đây lo bật tắt, âm lượng và nhận sự kiện.
//  · Nơi khác chỉ phát sự kiện: bus.emit('sfx', tên | { n: tên, by, tg, … }) · bus.emit('music', bài | cảnh)
// ============================================================
import { KIN } from './hk.js?v=742025';
import { bus } from './core.js?v=742025';
import { gocMo, gocAm, gocDoi, gocTieng, gocNhac } from './amgoc.js?v=742025';
import { audio, luuAm } from './olamloai.js?v=742025';

let ac = null, master;
export { audio };
function init() {
  if (ac) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { ac = new AC({ latencyHint: 'interactive' }); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = audio.muted ? 0 : 0.9; master.connect(ac.destination);
}
// trình duyệt chỉ cho phát tiếng sau lần chạm, bấm phím đầu tiên
function unlock() { init(); if (!ac) return; if (ac.state !== 'running') ac.resume().catch(() => {}); if (!audio.started) { audio.started = true; gocMo(ac, master, audio.vS, audio.vM); } }
for (const e of ['keydown', 'mousedown', 'touchstart', 'touchend', 'pointerup']) addEventListener(e, unlock, { passive: true });
// tắt hết · độ to từng nhóm (k: 'vM' nhạc, 'vS' hiệu ứng) · bật tắt một loại hay cả nhóm ('M', 'S')
const xong = () => { luuAm(); if (!ac) return; gocAm(audio.vS, audio.vM); gocDoi(); };
export function tatHet(v) { audio.muted = !!v; if (master) master.gain.setTargetAtTime(audio.muted ? 0 : 0.9, ac.currentTime, 0.05); xong(); }
export const toggleMute = () => tatHet(!audio.muted);
export function datAm(k, v) { audio[k] = Math.max(0, Math.min(1, Math.round(v * 10) / 10)); xong(); }
export function datLoai(id, on) { if (on) audio.tat.delete(id); else audio.tat.add(id); xong(); }
// máy khóa màn hình, chuyển sang ứng dụng khác thì im hẳn, quay lại thì chạy tiếp
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else if (audio.started) ac.resume().catch(() => {}); });
bus.on('sfx', q => { if (KIN.__silent || !ac || audio.muted) return; const o = typeof q === 'string' ? { n: q } : q; if (o && o.n) gocTieng(o); });
bus.on('music', m => { if (m === 'title') gocNhac('title'); });
