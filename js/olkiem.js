// BẢN SAO của server/src/kiem.js (tools/dang.py chép lại mỗi lần đăng): sửa ở server/src/kiem.js rồi chép sang, đừng sửa ở đây. js/olnhan.js dùng để biết trước máy chủ còn cho nhận bao nhiêu
// KIỂM BẢN LƯU (bản Online): máy chủ tự xét từng nhân vật máy chơi gửi lên, vì dữ liệu nằm trên máy người chơi thì người rành lập trình vẫn sửa được
//  · luat(l)            số có đúng luật game không: cấp theo số lần đột phá, điểm tiềm năng, điểm kỹ năng, dòng trang bị, linh thú, pháp bảo, tâm pháp… → câu lý do, '' là ổn
//  · tomTat(l)          những con số cần nhớ để so với lần sau
//  · tang(T, cu, moi, phut)  lớn lên có nhanh quá mức không: mỗi thứ có một "hũ" phần được phép tăng, dùng tới đâu vơi tới đó, đầy lại dần theo thời gian → câu lý do, '' là ổn (và hũ T được trừ)
//  Ngưỡng để rộng hơn hẳn người chơi thật giỏi nhất tự kiếm được (đo 31/12/2026, nhân vật mạnh nhất từng cấp: 0,6 cấp mỗi phút ở cấp 20, 0,03 ở cấp 62; bạc 2–13 nghìn, đá 10–25, ngọc và phù 1–5 mỗi phút, chưa kể nhóm và hệ số).
//  Phần nhận từ người khác (chợ, giao dịch, vòng quay) có thể lớn hơn hũ: máy chơi biết trước còn nhận được bao nhiêu (js/olnhan.js dùng chung tệp này) nên giữ phần dư lại rồi cộng dần, người chơi thật không bao giờ vượt. Chủ game tặng đồ thì có phiếu (taikhoan.js)
//  Đổi luật trong game (điểm mỗi cấp, quà thăng cấp, dòng phụ trang bị, trần cấp…) thì sửa cả ở đây; tools/dang.py so hai bên mỗi lần đăng
export const SO = {
  maxlv: 100, cap1: 50, cap2: 90, ptsLv: 5, skLv: 2, dpPts: [40, 66], tayTuy: 25,                                       // oldata.js: OL_MAXLV, OL_CAP1, OL_CAP2, OL_RULE · điểm thưởng lớn nhất của hai lần đột phá · số Tẩy Tủy Đan
  quaPts: { 5: 2, 15: 3, 25: 5, 35: 5, 50: 8, 70: 10, 90: 12 }, quaSk: { 10: 1, 20: 1, 30: 2, 40: 2, 60: 3, 80: 3, 100: 5 },   // quà thăng cấp (OL_LVGIFT): điểm tiềm năng, điểm kỹ năng
  bac: 19, pham: 5, cuong: 15,                                                                                            // olgear.js: số bậc, phẩm cao nhất, cường hóa cao nhất
  dong: { atk: 0.042, hp: 0.035, mpp: 0.05, defp: 0.035, red: 0.016, crit: 2.1, pen: 0.018, counter: 0.023, dodge: 0.014, spd: 0.02, cdr: 0.013, lost: 0.018, lostM: 0.024, str: 2.1, agi: 2.1, vit: 2.1, int: 2.1 },   // SUB
  pet: 30, pb: 30, nc: 50, sk: 10,                                                                                        // cấp cao nhất của linh thú, pháp bảo, tâm pháp; cấp chiêu cộng bằng điểm
};
const DIEM = new Set(['str', 'agi', 'vit', 'int']), vat = o => !!o && typeof o === 'object' && !Array.isArray(o), day = a => Array.isArray(a) ? a : [];
const so = v => typeof v === 'number' && Number.isFinite(v), trong = (v, a, b) => so(v) && v >= a && v <= b, n0 = v => so(v) ? v : 0, cong = o => vat(o) ? Object.values(o).reduce((s, v) => s + Math.max(0, n0(v)), 0) : 0;
const need60 = L => { const b = 60 * L ** 1.6 + 40; return L <= 35 ? b : b * 2 * 1.12 ** (L - 36); };
const he = L => L < 30 ? 1 : L < 50 ? 2 + 1.5 * (L - 30) / 19 : L <= 90 ? 4.5 + 2 * (L - 50) / 40 : 14 + 8 * Math.min(1, (L - 91) / 8);   // oldata.js: olExpHe
export const can = L => (L <= 60 ? need60(L) : need60(60) * 1.038 ** (L - 60) * (L / 60) ** 1.6) * he(L);   // kinh nghiệm cần để lên từ cấp L (oldata.js: olExpNeed)
const qua = (Q, lv) => Object.entries(Q).reduce((s, [l, n]) => s + (+l <= lv ? n : 0), 0), TF = t => t <= 10 ? 0.4 + 0.6 * (t - 1) / 9 : 1 + 0.01 * (t - 10);
const nghe = l => [l.ngh, l.thl].flatMap(T => vat(T) && vat(T.p) ? Object.values(T.p).filter(vat) : []);   // nghề ẩn, thế lực đã theo
const moiDo = l => [...day(vat(l.gear) && l.gear.bag), ...day(vat(l.kho) && l.kho.gear)].filter(vat);

export function luat(l) {
  const S = SO, lv = l.lv, dp = Math.max(0, Number(l.dp) || 0);
  if (!trong(lv, 1, S.maxlv) || !Number.isInteger(lv)) return 'cấp không hợp lệ'; if (lv > (dp >= 2 ? S.maxlv : dp >= 1 ? S.cap2 : S.cap1)) return 'cấp cao hơn cảnh giới'; if (l.bk != null) return 'hệ số sức mạnh không hợp lệ';   // bk: nhân sức mạnh của đạo hữu máy (olbot.js), người chơi không bao giờ có
  if (!trong(l.exp ?? 0, 0, can(lv) * 3 + 1000)) return 'kinh nghiệm vượt mức của cấp'; if (!trong(l.gold ?? 0, 0, 1e13) || !trong(l.tt ?? 0, 0, 1e7)) return 'bạc hoặc tiên thạch không hợp lệ';
  const A = vat(l.attr) ? l.attr : {}; for (const k in A) if (!trong(A[k], 0, 5000)) return 'điểm tiềm năng không hợp lệ'; if (!trong(l.pts ?? 0, 0, 5000) || !trong(l.skPts ?? 0, 0, 5000) || !trong(l.tayTuy ?? 0, 0, S.tayTuy)) return 'điểm chưa dùng không hợp lệ';
  const dung = nghe(l).reduce((s, P) => s + day(P.bp).reduce((a, v) => a + n0(v), 0), 0), tiem = cong(A) + n0(l.pts) + dung, duoc = S.ptsLv * (lv - 1) + (dp >= 1 ? S.dpPts[0] : 0) + (dp >= 2 ? S.dpPts[1] : 0) + 2 * n0(l.tayTuy) + qua(S.quaPts, lv);
  if (tiem > duoc * 1.15 + 20) return 'điểm tiềm năng nhiều hơn số cấp cho phép';
  const sk = day(l.sk).map(n0), s2 = day(l.sk2).map(n0), pas = day(l.pas).map(n0); if ([...sk, ...s2, ...pas].some(v => v < 0 || v > S.sk)) return 'cấp chiêu vượt mức tối đa';
  if (sk.concat(s2, pas).reduce((a, v) => a + v, 0) + n0(l.skPts) > (S.skLv * (lv - 1) + qua(S.quaSk, lv)) * 1.15 + 14) return 'điểm kỹ năng nhiều hơn số cấp cho phép';
  for (const P of nghe(l)) if (day(P.sk).some(v => !trong(v ?? 1, 0, S.sk))) return 'cấp chiêu nghề vượt mức tối đa';
  for (const it of moiDo(l)) {
    if (!trong(it.t, 1, S.bac) || !trong(it.q, 0, S.pham) || !trong(it.lv ?? 0, 0, S.cuong)) return 'trang bị có bậc, phẩm hoặc cường hóa không thể có'; const U = vat(it.sub) ? it.sub : {}; let n = 0;
    for (const k in U) { if (++n > 6 || !so(U[k])) return 'trang bị có dòng phụ lạ'; const m = S.dong[k]; if (m && it.sv === 3 && (U[k] < 0 || U[k] > (DIEM.has(k) ? m * it.t : m * TF(it.t)) / 1.3 * 1.06 + 0.01)) return 'dòng phụ của trang bị vượt mức tối đa'; }
    if (day(it.rl).some(v => !trong(v, 0, 1.001))) return 'độ chuẩn của trang bị vượt mức tối đa';
  }
  for (const p of day(vat(l.pets) && l.pets.list)) if (vat(p)) { if (!trong(p.lv ?? 1, 0, S.pet)) return 'linh thú vượt cấp tối đa'; const top = (10 + 3.33 * n0(p.lv)) * 12.5 * 1.05 + 60; if (vat(p.en) && Object.values(p.en).some(v => !trong(v ?? 0, 0, top))) return 'tiềm năng linh thú vượt mức tối đa'; }
  for (const b of day(vat(l.phb) && l.phb.list)) if (vat(b)) { if (!trong(b.lv ?? 1, 0, S.pb) || !trong(b.b ?? 5, 0, 10.5) || day(b.r).some(v => !trong(v, 0, 0.13))) return 'pháp bảo có trị số không thể có'; }
  if (vat(l.nc) && vat(l.nc.a) && Object.values(l.nc.a).some(v => !trong(v ?? 0, 0, S.nc))) return 'tâm pháp vượt cấp tối đa';
  if (vat(l.nh)) { if (vat(l.nh.cp) && Object.values(l.nh.cp).some(v => !trong(v ?? 0, 0, S.sk)) || !trong(l.nh.ult ?? 0, 0, S.sk)) return 'công pháp ngũ hành vượt cấp tối đa'; }
  if (!trong(l.giu ?? 0, 0, 1e13) || !(ngoai(l).bac < 1e13)) return 'bạc đang giữ hộ không hợp lệ';
  for (const k of ['items', 'gems', 'phu', 'orbs', 'mats', 'mounts']) if (vat(l[k]) && Object.values(l[k]).some(v => so(v) && !(v >= 0 && v <= 1e6))) return 'số lượng vật phẩm không hợp lệ';
  return '';
}

// hàng và bạc của chính mình đang nằm ngoài túi (sạp ở chợ, bàn giao dịch, tiền cược, tiền chờ mua) vẫn tính là của mình: gỡ về túi thì không phải là "tăng"
const demDo = (L, k) => day(L).reduce((s, h) => s + (vat(h) && k.includes(h.k) ? Math.max(0, n0(h.n)) : 0), 0);
const ngoai = l => { const G = vat(l.gdp) && vat(l.gdp.A) ? l.gdp.A : {}, S = vat(l.cho) ? l.cho.sap : [], q = vat(l.quay) ? l.quay : {}, b = (o, k) => vat(o) ? Math.max(0, n0(o[k])) : 0; return { bac: b(l.chp, 'p') + b(G, 'bac') + b(q.n, 'amt') + b(q.v, 'amt') + b(l.cuocGiu, 'b'), da: demDo(G.L, 's') + demDo(S, 's'), vat: demDo(G.L, 'pml') + demDo(S, 'pml') }; };
export const tomTat = l => { const N = ngoai(l); return { v: 2, lv: l.lv, gold: n0(l.gold), id: typeof l.nid === 'string' ? l.nid.slice(0, 24) : '',
  x: [Math.round((l.lv + Math.min(1, n0(l.exp) / can(l.lv))) * 1000) / 1000, n0(l.gold) + N.bac, n0(l.tt), n0(vat(l.gear) && l.gear.stone) + N.da, day(vat(l.phb) && l.phb.list).reduce((s, b) => s + n0(b && b.lv), 0), Math.round(cong(l.gems) + cong(l.phu) + cong(l.orbs) + N.vat + 5 * day(vat(l.pets) && l.pets.eggs).reduce((s, v) => s + n0(v), 0))] }; };
//  thứ tự trong x: cấp (kèm phần lẻ kinh nghiệm) · bạc · tiên thạch · đá cường hóa · tổng cấp pháp bảo · ngọc + phù + linh châu + trứng
const TEN = ['cấp', 'bạc', 'tiên thạch', 'đá cường hóa', 'cấp pháp bảo', 'ngọc và phù'], BAC = [[40, 6e7, 2e5], [70, 2e8, 5e5], [101, 6e8, 15e5]];   // bạc theo cấp: dưới cấp · hũ đầy · mỗi phút thêm (cấp cao mua bán món đắt hơn)
const nhanh = lv => lv < 36 ? 10 : lv < 50 ? 4 : 1.2;   // số cấp mỗi phút (kể cả lúc được người cấp cao dắt đi luyện)
export const muc = lv => { const [, h, v] = BAC.find(b => lv < b[0]) || BAC[2]; return { hu: [12, h, 600, 2e4, 24, 6000], vao: [0, v, 1 / 6, 100, 1 / 60, 25] }; };   // hũ đầy · mỗi phút thêm bao nhiêu (cấp thì tính riêng theo nhanh())
export const huDay = (lv = 1) => muc(lv).hu.slice();
// T: hũ còn lại (đổi tại chỗ) · cu: tóm tắt lần trước, không có thì tính từ nhân vật mới tạo · phut: đã qua bao nhiêu phút
export function tang(T, cu, moi, phut) {
  const a = cu ? cu.x : [1, 50, 0, 0, 0, 0], b = moi.x, p = Math.max(0, Math.min(phut, 60 * 24 * 60)), moc = Math.max(1, Math.floor(a[0])), { hu: HU, vao: VAO } = muc(Math.max(a[0], b[0])), con = [];
  // cấp: đi qua đoạn cấp thấp thì tính theo tốc độ của đoạn đó
  let phutCap = 0; for (let L = a[0]; L < b[0] - 1e-9;) { const z = Math.min(b[0], Math.floor(L) + 1); phutCap += (z - L) / nhanh(Math.floor(L)); L = z; }
  T[0] = Math.min(HU[0], n0(T[0]) + 0); const dem = Math.max(0, phutCap - p); let dungCap = 0; { let L = b[0], d = dem; while (d > 1e-9 && L > a[0]) { const w = Math.max(a[0], Math.ceil(L) - 1), t = (L - w) / nhanh(Math.floor(w)); if (t >= d) { dungCap += d * nhanh(Math.floor(w)); d = 0; } else { dungCap += L - w; d -= t; } L = w; } }   // phần cấp vượt quá thời gian đã qua
  if (dungCap > T[0]) return `${TEN[0]} tăng quá nhanh`;
  // năm thứ còn lại: phần đang có trong hũ + phần thêm theo số phút đã qua. Giữa hai lần gửi dù cách nhau bao lâu cũng tính đủ, gửi xong mới gạt về mức đầy (phần hơn mức đầy nhờ phiếu của chủ game thì để nguyên cho tới khi dùng)
  for (let i = 1; i < b.length; i++) { const co = n0(T[i]) + VAO[i] * p, d = Math.max(0, b[i] - a[i]); if (d > co) return `${TEN[i]} tăng quá nhanh`; con[i] = Math.min(co - d, Math.max(HU[i], n0(T[i]) - d)); }
  const thua = Math.max(0, p - phutCap); T[0] = Math.min(HU[0], T[0] - dungCap + thua * nhanh(moc) * 0.5); for (let i = 1; i < b.length; i++) T[i] = con[i]; return '';
}
