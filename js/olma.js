// MÃ QUÀ admin10, admin11 (bản Online) — các mã trước nằm ở olbreak.js
import { ogState, ogMake, ogTierOfLv, ogReq, OG_SLOTS, OG_SLOTS2 } from './olgear.js?v=302278';
import { AO, VK, capAo, noiCS } from './olnghe.js?v=302278';
import { so } from './olwdiem.js?v=302278';
import { givePhu, PHU } from './olphu.js?v=302278';
import { GEMS, GEM_MAX, giveGem } from './olextra.js?v=302278';
import { ORBS, orbsOf } from './olpet.js?v=302278';
import { khoaNhip } from './olkhoa.js?v=302278';
import { hanhQua } from './olhanh.js?v=302278';
import { save } from './quest.js?v=302278';

const fmt = n => Math.round(n).toLocaleString('vi-VN');
// admin10: linh thú và dòng phụ tọa kỵ tối đa
globalThis.__olGift10 = game => { const o = game.state.ol, a = globalThis.__olPetMax(o), b = globalThis.__olThuMax(o); if (globalThis.__olRefresh) globalThis.__olRefresh(); save(game.state); return `${a} ${b}. Nhập lại mỗi khi có linh thú, tọa kỵ mới.`; };
// admin11: thử bốn trường phái, phù nhẫn, ngũ hành, Vạn Bảo Rương
globalThis.__olGift11 = game => {
  const st = game.state, o = st.ol, g = ogState(st), T = ogTierOfLv(o.lv); let n = 0; for (const p of ['ts', 'sf', 'kc', 'th']) for (const [sl] of OG_SLOTS) { const v = globalThis.__olPhaiV(sl, p); if (v == null) continue; const it = ogMake(st, sl, ogReq(T, sl) <= o.lv ? T : Math.max(1, T - 1), 5, { cls: o.cls, v, bd: 0 }); it.lv = 12; g.bag.push(it); n++; }
  for (const id of ['nh', 'tl', 'tk']) for (let c = 1; c <= 5; c++) givePhu(st, id + c + (id !== 'nh' && c === 1 ? 'r' : ''), 2); hanhQua(game); o.items.vbr = (o.items.vbr || 0) + 20; o.items.da_mm = (o.items.da_mm || 0) + 30; g.stone += 1000; o.gold += 300000000; o.pts += 80; save(st);
  return `Nhận ${n} món Thiên phẩm +12 đủ bốn trường phái, 30 lá phù nhẫn (Ngũ Hành, Thiên Lôi, Tụ Khí), nguyên liệu đủ học hết năm công pháp và chiêu cấp 100, 20 Vạn Bảo Rương, 80 điểm tiềm năng, 1.000 đá cường hóa, 30 Đá may mắn, ${fmt(3e8)} bạc.${o.lv < 60 ? ' Ngũ hành mở ở cấp 60.' : o.lv < 100 ? ' Chiêu Ngũ Hành Quy Nguyên cần cấp 100.' : ''} Túi có thể vượt số ô, đồ vẫn giữ nguyên.`;
};
// admin12: mọi loại phù (đủ 5 cấp, cả lá đã tinh luyện), mọi loại ngọc (đủ cấp), mọi linh châu, mỗi thứ 999, không khóa
globalThis.__olPhuNgoc = game => {   // toàn bộ phù, ngọc, linh châu, không khóa
  const st = game.state, o = st.ol, N = 999; let a = 0, b = 0; for (const P of PHU) for (let c = 1; c <= 5; c++) { givePhu(st, P.id + c, N); a++; if (P.rf) { givePhu(st, P.id + c + 'r', N); a++; } } for (const Q of GEMS) for (let L = 1; L <= GEM_MAX; L++) { giveGem(st, Q.id + L, N); b++; } const v = orbsOf(o); for (const k of Object.keys(ORBS)) v[k] = (v[k] || 0) + N; khoaNhip(o); save(st); return [N, a, b];
};
globalThis.__olGift12 = game => {
  const [N, a, b] = globalThis.__olPhuNgoc(game); game.state.ol.gold += 1e9; save(game.state);
  return `Nhận ${N} lá mỗi loại phù (${a} loại, đủ 5 cấp, cả lá đã tinh luyện), ${N} viên mỗi loại ngọc (${b} loại, cấp 1 tới ${GEM_MAX}), ${N} mỗi loại linh châu và ${fmt(1e9)} bạc. Tất cả không khóa, đem bán hay giao dịch được.`;
};
// admin13: thử đạo lữ và đi buôn
globalThis.__olGift13 = game => {
  const st = game.state, o = st.ol, n = globalThis.__olYenThu ? globalThis.__olYenThu(game) : ''; o.tt = (o.tt || 0) + 1000; o.gold += 1e8; if (globalThis.__olBuonMoi) globalThis.__olBuonMoi(o, 1); if (globalThis.__olTinhMoi) globalThis.__olTinhMoi(o); save(st);
  return `Đủ ba điều kiện thành thân với ${n} (48 giờ bên nhau, 3 lần Tình Cốc, cặp nhẫn). Mở Chức năng → Đạo lữ rồi bấm Thành thân. Làm mới lượt đi buôn và Tình Cốc trong ngày, có sẵn ba bộ áo Thương Nhân, Cướp, Bảo Tiêu, thêm 1.000 tiên thạch và 100.000.000 bạc.`;
};
// admin14: thử áo nghề đường buôn và Trang bị 2. Mỗi lần nhập, giáp của cả ba nghề lên một cấp
globalThis.__olGift14 = game => {
  const st = game.state, o = st.ol, g = ogState(st), T = ogTierOfLv(o.lv); if (globalThis.__olBuonMoi) globalThis.__olBuonMoi(o, 1); const b = o.buon; b.diem = b.diem || {}; for (const v of VK) b.diem[v] = (b.diem[v] || 0) + 120;
  const q = so(o, 'son'); q.n += 500; q.t += 500; for (const [sl] of OG_SLOTS2) g.bag.push(ogMake(st, sl, ogReq(T, sl) <= o.lv ? T : Math.max(1, T - 1), 5, {})); o.gold += 1e8; if (globalThis.__olRefresh) globalThis.__olRefresh(); save(st);
  return `Có đủ ba bộ áo nghề, mỗi nghề thêm 120 điểm: ${VK.map(v => `${AO[v].n} cấp ${capAo(o, v)} (${noiCS(v, capAo(o, v))})`).join(' · ')}. Thêm 500 Chiến công, 4 món mặc thêm Thiên phẩm cho Trang bị 2 và 100.000.000 bạc. Mặc áo ở Trang bị 2 trong hành trang, ra đường buôn sẽ tự vào Khu 6.`;
};
