// ============================================================
// TIẾNG NHẠC CỤ CỔ PHONG (bản Online): các việc ngày trước dùng chung một tiếng "ding" hay "upgrade" nay mỗi việc một câu nhạc ngắn
//  · Nhạc cụ là mẫu thu thật của bộ FluidR3 GM (đàn tranh, dương cầm gõ, tiêu, chuông, trống, mõ), xem assets/sfx/CREDITS.txt
//  · Mỗi nhạc cụ chỉ có vài nốt mẫu (assets/sfx/c_<nhạc cụ>_<nốt>.mp3), nốt khác thì đổi tốc độ phát của mẫu gần nhất
//  · Mẫu chưa tải xong thì trả về false để tiếng cũ kêu thay. Tắt hẳn: localStorage tld_am_co = 0
//  · Mọi câu nhạc nằm trên thang ngũ cung Rê thứ (D F G A C) cho hợp tiếng đàn, tiếng sáo của nhạc nền
// ============================================================
import { KIN } from './hk.js?v=686640';
import { amNguon, MOC } from './amgoc.js?v=686640';

const NOT = { C3: 48, G3: 55, C4: 60, G4: 67, C5: 72, G5: 79, C6: 84, G6: 91, C7: 96 };
const BO = { tranh: ['C3', 'G3', 'C4', 'G4', 'C5', 'G5', 'C6'], duong: ['C4', 'G4', 'C5', 'G5', 'C6'], chuong: ['G5', 'C6', 'G6', 'C7'], tieu: ['G4', 'C5', 'G5'], trong: ['C3', 'G3'], mo: ['C4', 'G4', 'C5', 'G5'] };
const TO = { tranh: 0.5, duong: 0.42, chuong: 0.42, tieu: 0.3, trong: 0.75, mo: 0.4 }, VANG = { tranh: 0.4, duong: 0.5, chuong: 0.6, tieu: 0.7, trong: 0.25, mo: 0.15 };
const ten = (nc, n) => 'c_' + nc + '_' + n, rand = (a, b) => a + Math.random() * (b - a), pick = L => L[Math.random() * L.length | 0];
let bat = true; try { bat = localStorage.getItem('tld_am_co') !== '0'; } catch (e) { /* bỏ qua */ }

let xin = false;
function nap(A) { if (xin) return; xin = true; for (const nc in BO) for (const n of BO[nc]) A.tai(ten(nc, n)); }
const du = A => { for (const nc in BO) for (const n of BO[nc]) if (!A.bufs[ten(nc, n)]) return false; return true; };

// một nốt: nc nhạc cụ · m cao độ (số MIDI) · d trễ bao lâu (giây) · v độ to · dai ngân bao lâu (tiêu)
function not(A, nc, m, d = 0, v = 1, dai = 0) {
  let gan = BO[nc][0]; for (const n of BO[nc]) if (Math.abs(NOT[n] - m) < Math.abs(NOT[gan] - m)) gan = n;
  const b = A.bufs[ten(nc, gan)]; if (!b) return; const ac = A.ac, t = ac.currentTime + 0.005 + d, s = ac.createBufferSource(), g = ac.createGain(), to = TO[nc] * v;
  s.buffer = b; s.playbackRate.value = 2 ** ((m - NOT[gan]) / 12) * rand(0.997, 1.003);
  if (dai) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(to, t + 0.05); g.gain.setValueAtTime(to, t + dai * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + dai); } else g.gain.setValueAtTime(to, t);
  s.connect(g); g.connect(A.bus); if (A.verb) { const w = ac.createGain(); w.gain.value = VANG[nc]; g.connect(w); w.connect(A.verb); }
  s.start(t); if (dai) s.stop(t + dai + 0.05);
}
// chạy một dãy nốt cách đều nhau
const day = (A, nc, L, d0, buoc, v = 1) => L.forEach((m, i) => not(A, nc, m, d0 + i * buoc, v * (0.85 + 0.15 * i / Math.max(1, L.length - 1))));

// ---------- câu nhạc của từng việc ----------  D4 62 · F4 65 · G4 67 · A4 69 · C5 72 · D5 74 · F5 77 · G5 79 · A5 81 · C6 84 · D6 86 · F6 89 · A6 93
const CAU = {
  bac(A) { const m = pick([81, 84, 86]); not(A, 'chuong', m, 0, 0.8); not(A, 'chuong', m + pick([5, 7]), 0.07, 0.9); },
  tien_thach(A) { day(A, 'chuong', [86, 81, 89, 93], 0, 0.06); not(A, 'duong', 74, 0, 0.8); },
  nhat(A) { not(A, 'tranh', pick([74, 77, 79, 81]), 0, 0.8); },
  nhat_hiem(A) { day(A, 'tranh', [74, 79, 81], 0, 0.06); not(A, 'chuong', 86, 0.2); not(A, 'chuong', 93, 0.28, 0.7); },
  roi_do(A) { not(A, 'chuong', pick([81, 84]), 0, 0.7); },
  mac_do(A) { not(A, 'mo', 67, 0, 0.9); not(A, 'tranh', 62, 0.03, 0.9); not(A, 'tranh', 69, 0.03, 0.5); },
  ruong(A) { not(A, 'mo', 60); not(A, 'mo', 67, 0.09); day(A, 'duong', [74, 79, 81], 0.2, 0.07); not(A, 'chuong', 86, 0.42); },
  nv_nhan(A) { not(A, 'mo', 72, 0, 0.6); not(A, 'tranh', 69, 0.02); not(A, 'tranh', 74, 0.14); },
  nv_xong(A) { not(A, 'trong', 55, 0, 0.6); day(A, 'tranh', [62, 69, 74, 77, 81], 0, 0.08); not(A, 'chuong', 86, 0.42); not(A, 'chuong', 93, 0.5, 0.7); },
  hoc_chieu(A) { not(A, 'tieu', 74, 0, 1, 1.0); day(A, 'tranh', [62, 69, 74], 0.05, 0.1, 0.8); not(A, 'chuong', 86, 0.4, 0.7); },
  len_cap(A) { not(A, 'trong', 48); day(A, 'duong', [62, 65, 67, 69, 72, 74], 0.04, 0.06); not(A, 'tieu', 81, 0.4, 0.9, 0.9); not(A, 'chuong', 86, 0.42); not(A, 'chuong', 93, 0.5, 0.8); },
  thang(A) { not(A, 'trong', 48); not(A, 'trong', 48, 0.3, 0.8); day(A, 'tranh', [62, 67, 69, 74, 79, 81, 86], 0.05, 0.09); not(A, 'chuong', 93, 0.7, 0.8); },
  cuong_ok(A) { not(A, 'mo', 79); not(A, 'tranh', 74, 0.06, 0.8); for (const m of [86, 89, 93]) not(A, 'chuong', m, 0.08, 0.8); },
  cuong_hong(A) { not(A, 'mo', 60, 0, 1.1); not(A, 'tranh', 50, 0.04); not(A, 'tranh', 51, 0.04, 0.8); not(A, 'trong', 55, 0.04, 0.4); },
  ngoc_ok(A) { not(A, 'duong', 69, 0, 0.8); day(A, 'chuong', [81, 86, 93], 0.02, 0.07); },
  phu_ok(A) { not(A, 'mo', 72, 0, 0.7); not(A, 'tranh', 67, 0.03); not(A, 'tranh', 74, 0.12); not(A, 'chuong', 91, 0.2, 0.7); },
  dot_pha_ok(A) { not(A, 'trong', 48, 0, 1.1); not(A, 'trong', 48, 0.18); not(A, 'tieu', 74, 0.1, 1, 1.5); day(A, 'duong', [62, 67, 69, 74, 79, 81, 86], 0.25, 0.07); not(A, 'chuong', 93, 0.8); not(A, 'chuong', 98, 0.9, 0.7); },
  uong_thuoc(A) { not(A, 'duong', 69, 0, 0.7); not(A, 'duong', 74, 0.08, 0.7); },
  hoi_mau(A) { day(A, 'duong', [74, 77, 81], 0, 0.07, 0.7); },
  hoi_sinh(A) { not(A, 'tieu', 69, 0, 0.9, 1.1); day(A, 'duong', [62, 69, 74, 81], 0.1, 0.08, 0.8); not(A, 'chuong', 86, 0.45); not(A, 'chuong', 93, 0.53, 0.7); },
};
export const CAU_TEN = Object.keys(CAU);

const LAN = {};
MOC.co = o => {
  const A = amNguon(), f = CAU[o.n]; if (!bat || !A || !f) return false; if (!du(A)) { nap(A); return false; }
  const now = performance.now(); if (now - (LAN[o.n] || -1e9) < 70) return true; LAN[o.n] = now; if (KIN.__amLog) KIN.__amLog.push('co:' + o.n); f(A); return true;
};
KIN.__amCo = v => { bat = !!v; try { localStorage.setItem('tld_am_co', v ? '1' : '0'); } catch (e) { /* bỏ qua */ } };
