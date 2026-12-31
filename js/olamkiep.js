// ============================================================
// ÂM THANH ĐỘ KIẾP VÀ TIẾNG NHÂN VẬT NỮ TRÚNG ĐÒN (bản Online): tự dựng, để ở assets/sfx/k_*.mp3 và n_*.mp3
//  · Độ kiếp: tệp chỉ tải khi bắt đầu độ kiếp. Sự kiện tiếng lúc độ kiếp đi qua kiepTieng trước: đổi sang tiếng riêng rồi trả về true; tệp chưa về thì trả về false để tiếng cũ kêu thay
//  · nhip chạy mỗi khung hình: tiếng giông nền to dần theo số đạo lôi, sấm xa ngẫu nhiên, tiếng dồn sét canh kết thúc đúng lúc sét đánh, tiếng tụ linh khí vừa khít cảnh mở màn
//  · Ma đạo: mọi tiếng trầm hơn và có thêm oan hồn than khóc
//  · Nhạc độ kiếp (k_nhac_*.mp3, tự dựng từ mẫu nhạc cụ FluidR3 GM): mở màn khớp mốc giờ từng lần độ kiếp → thiên lôi lặp vòng → vượt kiếp hoặc thất bại. Đi đường nhạc nền nên thanh "nhạc" chỉnh được; tệp chưa về thì bgm_battle chơi như trước
//  · Nữ trúng đòn: cả bốn người dùng chung một giọng trầm ấm (tệp n_<mã>1-3 giống nhau, tạo bằng ElevenLabs), ba tiếng thay nhau, cách nhau ít nhất 0,55 giây; người khác thì nhỏ hơn và thưa hơn
// ============================================================
import { KIN } from './hk.js?v=688513';
import { amNguon, MOC, nhacLui } from './amgoc.js?v=688513';
import { amTat } from './olamloai.js?v=688513';
import { TL } from './olkcanh.js?v=688513';
import { tienOpenAt } from './oltien.js?v=688513';
import { HX } from './olx.js?v=688513';

const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = L => L[Math.random() * L.length | 0];
const NHAC = ['mo1', 'mo2', 'loi', 'thang', 'bai'];
const TEP = ['nen', 'mo', 'tu', 'an', 'tran', 'nap', 'set1', 'set2', 'set3', 'phu1', 'phu2', 'xa1', 'xa2', 'ne', 'rong', 'ho', 'thu', 'phuong', 'cong', 'mocong', 'cot', 'hong', 'chem', 'bang'];

// phát một tệp: v độ to · p tốc độ (cao thấp) · off bắt đầu từ giây thứ mấy · pan trái phải · a hiện dần · lap lặp mãi
function phat(n, { v = 1, p = 1, d = 0, off = 0, pan = 0, a = 0, lap = false } = {}) {
  const A = amNguon(); if (!A || (n[0] === 'k' && amTat('kiep'))) return null; const b = A.bufs[n]; if (!b) { A.tai(n); return null; }
  if (KIN.__amLog) KIN.__amLog.push(n); const ac = A.ac, s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + d; s.buffer = b; s.playbackRate.value = p; if (lap) { s.loop = true; s.loopStart = 0.04; s.loopEnd = b.duration - 0.04; }
  if (a) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); } else g.gain.setValueAtTime(v, t);
  s.connect(g); if (pan && ac.createStereoPanner) { const q = ac.createStereoPanner(); q.pan.value = clamp(pan, -1, 1); g.connect(q); q.connect(A.bus); } else g.connect(A.bus);
  s.start(t, clamp(off, 0, Math.max(0, b.duration - 0.05))); return { s, g, v };
}
function tat(q, giay = 0.5) {   // nhỏ dần rồi dừng
  const A = amNguon(); if (!q || !A) return; const t = A.ac.currentTime; try { q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, giay / 3); q.s.stop(t + giay * 1.6); } catch (e) { /* đã dừng */ }
}
// một tệp nhạc độ kiếp. Tệp thiên lôi có 0,15 giây gối ở đầu và đuôi để vòng lặp 51,2 giây liền mạch dù trình duyệt giải mã mp3 lệch vài mili giây
// N_TO: độ to từng phần. Để nhạc không chìm dưới tiếng giông và sấm sét, mở màn và thiên lôi to hơn nhạc nền thường (bgm phát ở 0,55); muốn nhạc lùi xuống thì hạ các số này
const N_TO = { mo1: 1.5, mo2: 1.5, loi: 1.25, thang: 1, bai: 1 }, GOI = 0.15, VONG = 51.2;
function nhac(n, { off = 0, lap = false, a = 0.02 } = {}) {
  const A = amNguon(), b = A && !amTat('n_kiep') && A.bufs['k_nhac_' + n]; if (!b) return null; if (KIN.__amLog) KIN.__amLog.push('k_nhac_' + n);
  const ac = A.ac, s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; if (lap) { s.loop = true; s.loopStart = GOI; s.loopEnd = GOI + VONG; }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(N_TO[n], t + a); s.connect(g); g.connect(A.mus); s.start(t, clamp(off, 0, Math.max(0, b.duration - 0.05))); return { s, g, v: N_TO[n], t0: t - off };
}
function toi(q, v, t = 0.4) { const A = amNguon(); if (!q || !A || Math.abs(q.v - v) < 0.015) return; q.v = v; q.g.gain.setTargetAtTime(v, A.ac.currentTime, t); }

// ---------- ĐỘ KIẾP ----------
let S = null;   // phiên độ kiếp đang phát
const loi = g => g && g._kiep, G = () => KIN.__tldGame;
function dong() { if (!S) return; for (const k of ['nen', 'oan', 'tu', 'nap', 'dai', 'nMo', 'nLoi']) tat(S[k], 1.4); tat(S.nKet, 2.6); nhacLui(1); S = null; setTimeout(() => { const A = amNguon(); if (!S && A) for (const n of [...TEP, 'oan', ...NHAC.map(k => 'nhac_' + k)]) A.bo('k_' + n); }, 9000); }   // xong thì trả lại bộ nhớ
const khoa = (k, ms) => { const t = performance.now(); if (t - (S.l[k] || -1e9) < ms) return true; S.l[k] = t; return false; };   // cùng loại trong tích tắc thì chỉ kêu một lần
const keu = (n, o = {}) => phat('k_' + n, { ...o, p: (o.p || 1) * S.p });

function nhip(game) {
  const K = loi(game), A = amNguon(); if (!K) { if (S) dong(); return; } if (!A) return;
  const xinN = n => amTat('n_kiep') || A.tai('k_nhac_' + n), xinT = n => amTat('kiep') || A.tai('k_' + n);   // loại nào người chơi tắt thì khỏi tải
  if (!S || S.K !== K) { dong(); S = { K, p: 1, l: {}, xa: 2.6, napK: -1 }; xinN(K.tien ? 'mo2' : 'mo1'); TEP.forEach(xinT); xinN('loi'); }
  if (!K.ready) return; const ma = K.br === 'm', t = K.t, Q = TL(K), ph = K.phase, w = K.tEnd ? t - K.tEnd : 0; S.p = ma ? 0.87 : 1; if (ma) xinT('oan');
  // giông bão nền
  const mo = clamp(t / 3, 0, 1), to = ph === 'intro' ? mo * (0.3 + 0.2 * clamp(t / Q.ts, 0, 1)) : ph === 'storm' ? 0.5 + 0.05 * (K.n || 0) : ph === 'win' ? (w < (K.tien ? tienOpenAt(K) : 1.7) ? 0.5 : 0) : w < 2.4 ? 0.5 : 0.12;
  if (!S.nen && t > 0.1) S.nen = phat('k_nen', { v: 0.001, p: S.p, lap: true }); if (S.nen) toi(S.nen, to, ph === 'win' ? 0.9 : 0.45);
  if (ma) { if (!S.oan && t > 1.4) S.oan = phat('k_oan', { v: 0.001, p: 0.94, lap: true }); if (S.oan) toi(S.oan, ph === 'win' ? 0.12 : to * 0.62, 0.8); }
  // sấm rền phía xa
  if ((ph === 'intro' || ph === 'storm') && t > S.xa) { S.xa = t + rand(3.2, 7.4); keu(pick(['xa1', 'xa2']), { v: rand(0.3, 0.62), p: rand(0.84, 1.14), pan: rand(-0.75, 0.75) }); }
  // tụ linh khí: hết tiếng đúng lúc linh khí tụ đủ
  if (!S.tu && ph === 'intro' && t >= Q.g0 && t < Q.g1 - 1) S.tu = keu('tu', { v: 0.8, off: Math.max(0, 11.8 - (Q.g1 - t) * S.p), a: 0.5 });
  if (S.tu && (ph !== 'intro' || t > Q.g1 + 0.9)) { tat(S.tu, 0.5); S.tu = { s: { stop() {} }, g: { gain: { cancelScheduledValues() {}, setTargetAtTime() {} } } }; }
  // dồn sét: tệp dài 3 giây, sét nổ ở cuối tệp
  if (ph === 'storm') { const s = (K.plan || []).find(q => q.main && q.on && !q.done); if (s && S.napK !== s.k) { S.napK = s.k; tat(S.nap, 0.2); S.nap = keu('nap', { v: 0.5 + 0.05 * s.k, off: Math.max(0, 3 - (s.hitAt - t) * S.p), a: 0.25 }); } }
  else if (S.nap) { tat(S.nap, 0.3); S.nap = null; }
  // nhạc: mở màn bám giờ của cảnh (bấm bỏ qua thì nhảy theo) → thiên lôi lặp vòng → đoạn kết; cú mở đầu đoạn vượt kiếp rơi đúng lúc trời mở
  if (ph === 'intro') {
    const ten = K.tien ? 'mo2' : 'mo1', lech = S.nMo ? A.ac.currentTime - S.nMo.t0 - t : 0;
    if ((!S.nMo || Math.abs(lech) > 0.8) && t < K.ts - 0.4 && A.bufs['k_nhac_' + ten] && !khoa('nmo', 1200)) { tat(S.nMo, 0.15); S.nMo = nhac(ten, { off: t, a: t < 0.5 ? 0.02 : 0.25 }); }
    if (t > K.ts - 6) { xinN('thang'); xinN('bai'); }
  } else if (ph === 'storm') {
    if (!S.nLoi && (S.nLoi = nhac('loi', { off: GOI, lap: true, a: t - K.ts < 0.5 ? 0.02 : 0.4 }))) { xinN('thang'); xinN('bai'); }
    if ((S.nLoi || t > K.ts + 1.2) && S.nMo) { tat(S.nMo, 0.25); S.nMo = null; }
  } else if (!S.nKet) {
    const luc = ph === 'win' ? (K.tien ? tienOpenAt(K) : 1.7) : 0;
    if (S.nLoi || S.nMo) { tat(S.nLoi, ph === 'win' ? 0.9 : 0.35); tat(S.nMo, 0.3); S.nLoi = S.nMo = null; S.nCho = 1; }
    if (w >= luc && w < luc + 1.2) S.nKet = nhac(ph === 'win' ? 'thang' : 'bai');
    if (w >= luc + 1.2) S.nCho = 0;
  }
  nhacLui(S.nMo || S.nLoi || S.nKet || S.nCho ? 0 : 1);
  // vượt kiếp lần hai: trời mở thì cột sáng bùng lên
  if (ph === 'win' && K.tien && !S.cot && w >= tienOpenAt(K)) { S.cot = 1; S.dai = keu('cot', { v: 1 }); }
}

// tên sự kiện → tiếng riêng. Trả về true là đã lo xong
function kiepTieng(o) {
  const K = loi(G()); if (!K || !K.ready || !S || S.K !== K) return false; const A = amNguon(); if (!A || !A.bufs.k_set1 || !A.bufs.k_an) return false;
  const n = o.n, win = K.phase === 'win', w = K.tEnd ? K.t - K.tEnd : 0, fin = K.tien && win && K.sp ? K.sp.fin : '';
  switch (n) {
    case 'hoc_chieu': if (win) keu('an', { v: 0.7, p: 1.12 }); else if (K.t < 1) keu('mo', { v: 0.9 }); return true;
    case 'boss_dap': if (o.v === 0.8) keu('an', { v: 0.95, p: rand(0.97, 1.04) }); return true;                       // bốn chữ lớn đóng ấn
    case 'ngu_hanh': keu('tran'); return true;
    case 'hu_khong': case 't_set': case 'boss_canh': case 'dot_pha_ok': case 'q_dat': case 'k_roi': case 't_thien': return true;
    case 'set_1': { const k = (K.n || 1) - 1; keu(k < 3 ? 'set1' : k < 6 ? 'set2' : 'set3', { v: clamp(o.v || 1, 0.8, 1.2), p: (o.p || 1) * rand(0.96, 1.04) }); khoa('dap', 90); return true; }
    case 'set_2': keu(pick(['phu1', 'phu2']), { v: rand(0.42, 0.7), p: rand(0.85, 1.2), pan: rand(-0.6, 0.6) }); return true;
    case 'ding': keu('ne', { v: 0.9 }); return true;
    case 'cong': keu('cong', { v: 0.95 }); return true;
    case 'crash': case 'boss': case 'thunder':
      if (khoa('dap', 90)) return true;
      if (win && !K.tien) keu('mocong', { v: 0.95 });                                                                  // cổng trời mở toang
      else if (win) { if (w < 1) keu('mocong', { v: 0.9 }); else if (fin === 'quyen' && n === 'boss') keu('thu', { v: 0.95, p: 0.84 }); else keu('set3', { v: 0.95 }); }
      else if (K.phase === 'storm') keu('xa1', { v: 1, p: 0.8 });                                                       // đạo thứ bảy: trời rung chuyển
      else if (K.join && !S.join) { S.join = 1; keu('tran', { v: 0.95, p: 1.08 }); }                                    // bốn trụ hợp nhất
      else keu('an', { v: 0.6, p: rand(0.68, 0.78) });                                                                  // thánh thú đáp xuống
      return true;
    case 'cot_sang': S.dai = keu('cot'); return true;
    case 'dot_pha_hong': keu('hong'); return true;
    case 'b_rong': keu('rong', { v: 0.95 }); return true;
    case 'b_bao': keu('bang'); return true;
    case 'a_cat': if (!khoa('chem', 60)) keu('chem', { v: 0.95, p: rand(0.94, 1.08) }); return true;
    case 'rong_gam': if (K.phase === 'storm' && (K.n || 0) >= K.raw.length) keu('rong', { v: 1, p: 0.95 }); else if (!khoa('gam', 2600)) keu('rong', { v: 0.5, p: 1.06 }); return true;
    case 'su_tu': if (!khoa('gam', 2600)) keu('ho', { v: 0.55 }); return true;
    case 'thu_gam': if (!khoa('gam', 2600)) keu('thu', { v: 0.5 }); return true;
    case 'phuong_keu': if (fin === 'phuong') keu('phuong', { v: 1 }); else if (!khoa('gam', 2600)) keu('phuong', { v: 0.5 }); return true;
    case 'soul': keu('an', { v: 0.6, p: 0.8 }); return true;
    default: return false;
  }
}
MOC.kiep = kiepTieng; MOC.dangKiep = () => !!loi(G()); HX.tick.push(nhip);

// ---------- NỮ TRÚNG ĐÒN ----------
const NU = { nguykhisuong: 'nks', tantamtu: 'ttt', duchongnhan: 'dhn', tadaouan: 'tdq' }; let truoc = 0, ngoai = 0, cu = -1, taiNu = '';
const nu = u => u && NU[u.cls || (u.isPlayer && G() && G().state && G().state.ol && G().state.ol.cls) || (u.r && u.r.cls) || ''];
export function kieuNu(u, v = 1) {
  const m = nu(u), A = amNguon(); if (!m || !A) return; if (taiNu !== m && u.isPlayer) { taiNu = m; for (let i = 1; i < 4; i++) A.tai(`n_${m}${i}`); }
  let i = 1 + (Math.random() * 3 | 0); if (i === cu) i = 1 + i % 3; cu = i; phat(`n_${m}${i}`, { v, p: rand(0.965, 1.035) });
}
MOC.trung = o => {   // gọi khi có đòn trúng
  const t = performance.now(), u = o.tg, game = G(), p = game && game.player; if (o.n === 'bidanh') { const me = u && u.isPlayer ? u : p; if (!me || me.dead || t - truoc < 550 || !nu(me)) return; truoc = t; kieuNu(me, 0.4); return; }
  if (!u || u.isPlayer || !(u.isHero || u.isRemote) || t - ngoai < 900 || t - truoc < 200 || Math.random() < 0.5 || !p) return; const d = Math.hypot(u.x - p.x, u.y - p.y); if (d > 620) return; ngoai = t; kieuNu(u, 0.22 * (1 - d / 900));
};
