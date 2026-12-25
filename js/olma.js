// MÃ QUÀ admin10, admin11 (bản Online) — các mã trước nằm ở olbreak.js
import { ogState, ogMake, ogTierOfLv, ogReq, OG_SLOTS } from './olgear.js?v=224173';
import { givePhu } from './olphu.js?v=224173';
import { hanhQua } from './olhanh.js?v=224173';
import { save } from './quest.js?v=224173';

const fmt = n => Math.round(n).toLocaleString('vi-VN');
// admin10: linh thú và dòng phụ tọa kỵ tối đa
globalThis.__olGift10 = game => { const o = game.state.ol, a = globalThis.__olPetMax(o), b = globalThis.__olThuMax(o); if (globalThis.__olRefresh) globalThis.__olRefresh(); save(game.state); return `${a} ${b}. Nhập lại mỗi khi có linh thú, tọa kỵ mới.`; };
// admin11: thử bốn trường phái, phù nhẫn, ngũ hành, Vạn Bảo Rương
globalThis.__olGift11 = game => {
  const st = game.state, o = st.ol, g = ogState(st), T = ogTierOfLv(o.lv); let n = 0; for (const p of ['ts', 'sf', 'kc', 'th']) for (const [sl] of OG_SLOTS) { const v = globalThis.__olPhaiV(sl, p); if (v == null) continue; const it = ogMake(st, sl, ogReq(T, sl) <= o.lv ? T : Math.max(1, T - 1), 5, { cls: o.cls, v, bd: 0 }); it.lv = 12; g.bag.push(it); n++; }
  for (const id of ['nh', 'tl', 'tk']) for (let c = 1; c <= 5; c++) givePhu(st, id + c + (id !== 'nh' && c === 1 ? 'r' : ''), 2); hanhQua(game); o.items.vbr = (o.items.vbr || 0) + 20; o.items.da_mm = (o.items.da_mm || 0) + 30; g.stone += 1000; o.gold += 300000000; o.pts += 80; save(st);
  return `Nhận ${n} món Thiên phẩm +12 đủ bốn trường phái, 30 lá phù nhẫn (Ngũ Hành, Thiên Lôi, Tụ Khí), nguyên liệu đủ học hết năm công pháp và chiêu cấp 100, 20 Vạn Bảo Rương, 80 điểm tiềm năng, 1.000 đá cường hóa, 30 Đá may mắn, ${fmt(3e8)} bạc.${o.lv < 60 ? ' Ngũ hành mở ở cấp 60.' : o.lv < 100 ? ' Chiêu Ngũ Hành Quy Nguyên cần cấp 100.' : ''} Túi có thể vượt số ô, đồ vẫn giữ nguyên.`;
};
