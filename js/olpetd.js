// LINH THÚ (bản Online): không có phẩm cấp, mỗi con một hiệu ứng riêng
//  a: khi linh thú ra đòn có tỉ lệ gây hiệu ứng (tỉ lệ nhích dần theo cấp) · p: bị động, luôn có tác dụng khi theo chủ
//  hoi: chủ yếu máu thì dâng thuốc [dưới bao nhiêu, hồi bao nhiêu, nghỉ mấy giây] · nuot: nuốt quái thường sắp chết [dưới bao nhiêu, thưởng thêm] · mon: hạ quái có cơ hội mở Long Môn [cơ hội, thưởng thêm, mấy giây, nghỉ mấy giây]
//  w: độ thường gặp khi ấp trứng (Tỳ Hưu hiếm nhất) · tt: Tứ Linh, không nở từ trứng, chỉ mua bằng tiên thạch
import { KIN } from './hk.js?v=728222';
import { ccSet } from './olcc.js?v=728222';
const pc = v => (Math.round(v * 1000) / 10).toLocaleString('vi-VN') + '%';
const A = (cc, t, extra) => ({ ty: 'a', cc, t, say: ch => `Khi ra đòn, ${pc(ch)} khiến mục tiêu ${extra}` });
export const OPET = {
  tunhi: { w: 10, col: [200, 140, 255], el: 'g_tim', ...A('ngu', 1.6, 'ngủ mê 1,6 giây (trúng 3 đòn thì tỉnh)'), ch: [0.04, 0.001], tag: 'Ru ngủ' },
  hongnhi: { w: 12, col: [255, 120, 130], el: 'kientamma', ...A('troi', 2.6, 'bị trói chân 2,6 giây'), tag: 'Trói chân' },
  hoangnhi: { w: 12, col: [220, 215, 110], el: 'g_doc', ...A('cam', 1.8, 'câm lặng 1,8 giây, không ra được chiêu'), ch: [0.04, 0.001], tag: 'Câm lặng' },
  maxa: { w: 10, col: [170, 230, 120], el: 'xaanh', ...A('da', 2, 'hóa đá 2 giây, lúc đó nhận thêm 10% sát thương'), tag: 'Hóa đá' },
  hoalonglan: { w: 8, col: [255, 150, 80], el: 'g_fire', ...A('so', 2, 'khiếp sợ bỏ chạy 2 giây'), tag: 'Khiếp sợ' },
  loilan: { w: 5, col: [130, 170, 255], el: 'g_tim', ...A('choang', 1.6, 'choáng 1,6 giây'), tag: 'Choáng', nw: 1 },
  cuuvi: { w: 5, col: [255, 150, 220], el: 'hgkc2', ...A('me', 2, 'bị mê hoặc 2 giây, ba phần mười số đòn đánh hụt'), ch: [0.04, 0.001], tag: 'Mê hoặc', nw: 1 },
  lamnhi: { w: 12, col: [120, 190, 255], el: 'g_ice', ty: 'a', qi: 0.02, tag: 'Hồi khí', say: () => 'Mỗi đòn của linh thú hồi 2% chân khí cho chủ' },
  thanhnga: { w: 12, col: [150, 235, 190], el: 'g_doc', ty: 'p', pot: 0.2, tag: 'Dược hiệu', say: () => 'Bình máu, bình khí hồi thêm 20%' },
  thanhgiao: { w: 8, col: [110, 220, 200], el: 'g_rong', ty: 'p', b: { spd: 0.08 }, tag: 'Tốc chạy', say: () => 'Tốc chạy của chủ +8%' },
  nguyenlinh: { w: 6, col: [255, 170, 200], el: 'hgkc2', ty: 'p', b: { cdr: 0.06 }, tag: 'Hồi chiêu', say: () => 'Chiêu thức hồi nhanh hơn 6%' },
  thienkinh: { w: 6, col: [120, 200, 255], el: 'c_thienkinh', ty: 'p', kh: 0.1, tag: 'Hộ thuẫn', say: () => 'Khi giao chiến, 20 giây một lần dựng màng nước chặn sát thương bằng 10% khí huyết' },
  thanhnhi: { w: 6, col: [225, 235, 255], el: 'bachquy', ty: 'p', luck: 0.1, tag: 'Tỉ lệ rơi đồ', say: () => 'Tỉ lệ rơi đồ và vật phẩm +10%' },
  bachtrach: { w: 2.2, col: [190, 225, 255], el: 'bachquy', ty: 'p', exp: 0.1, tag: 'Kinh nghiệm', nw: 1, say: () => 'Kinh nghiệm đánh quái +10%' },
  phuonghoang: { w: 1.6, col: [255, 140, 90], el: 'phuonghoang', ty: 'p', niet: 0.35, tag: 'Niết bàn', say: () => 'Đòn chí tử không giết được chủ, hồi ngay 35% khí huyết · 10 phút một lần' },
  thanhlong: { w: 0, tt: 600, col: [90, 225, 205], el: 'g_rong', ty: 'p', b: { dmg: 0.1 }, tag: 'Long Uy', nw: 1, say: () => 'Mọi sát thương chủ gây ra +10%' },
  bachho: { w: 0, tt: 500, col: [225, 235, 250], el: 'g_tim', ty: 'p', b: { pen: 0.08 }, tag: 'Hổ Sát', nw: 1, say: () => 'Tỉ lệ xuyên giáp của chủ +8%' },
  chutuoc: { w: 0, tt: 500, col: [255, 120, 70], el: 'phuonghoang', ty: 'p', b: { crit: 10 }, tag: 'Tước Hỏa', nw: 1, say: () => 'Tỉ lệ chí mạng của chủ +10%' },
  huyenvu: { w: 0, tt: 600, col: [110, 165, 235], el: 'g_ice', ty: 'p', b: { red: 0.1 }, tag: 'Quy Giáp', nw: 1, say: () => 'Sát thương chủ phải nhận −10%' },
  ngoctho: { w: 4, col: [206, 226, 255], el: 'bachquy', ty: 'p', hoi: [0.4, 0.18, 45], tag: 'Dâng thuốc', nw: 1, say: () => 'Khí huyết của chủ xuống dưới 40% thì dâng thuốc, hồi ngay 18% khí huyết · 45 giây một lần' },
  lyngu: { w: 2, col: [255, 160, 98], el: 'g_rong', ty: 'p', mon: [0.05, 0.5, 20, 60], tag: 'Long Môn', nw: 1, say: () => 'Hạ quái có 5% cơ hội mở Long Môn: kinh nghiệm và bạc +50% trong 20 giây · mỗi phút một lần' },
  thaothiet: { w: 1.2, col: [178, 140, 255], el: 'g_tim', ty: 'a', nuot: [0.2, 0.2], tag: 'Nuốt quái', nw: 1, say: () => 'Ra đòn trúng quái thường còn dưới 20% khí huyết thì nuốt chửng, chủ được thêm 20% kinh nghiệm và bạc' },
  tyhuu: { w: 0.6, col: [255, 214, 90], el: 'g_rong', ty: 'p', gold: 0.1, tag: 'Bạc nhận được', nw: 1, say: () => 'Mọi khoản bạc từ quái, boss, phó bản +10%' },
};
export const NEWPET = [
  { id: 'loilan', name: 'Lôi Kỳ Lân', d: 'Kỳ lân non sinh ra giữa giông bão, sừng vàng lúc nào cũng nổ lách tách. Giậm chân một cái là sét đánh.' },
  { id: 'cuuvi', name: 'Cửu Vĩ Linh Hồ', d: 'Hồ ly chín đuôi tu ở Đào Hoa Cốc. Khẽ phẩy đuôi, kẻ địch đã quên mất mình đang đánh ai.' },
  { id: 'bachtrach', name: 'Bạch Trạch', d: 'Thần thú thông hiểu vạn vật, đi theo ai thì người đó ngộ đạo nhanh hơn.' },
  { id: 'tyhuu', name: 'Tỳ Hưu', d: 'Thần thú nuốt vàng nhả bạc, có miệng ăn mà không có đường ra. Hiếm nhất trong các linh thú.' },
  { id: 'thanhlong', name: 'Thanh Long', d: 'Linh thú trấn phương Đông, vảy ngọc râu mây, một tiếng ngâm làm gió nổi bốn bề.' },
  { id: 'bachho', name: 'Bạch Hổ', d: 'Linh thú trấn phương Tây, chủ sát phạt. Vuốt của nó xé được cả giáp trụ thần binh.' },
  { id: 'chutuoc', name: 'Chu Tước', d: 'Linh thú trấn phương Nam, cánh rủ lửa thiêng, bay tới đâu trời đỏ tới đó.' },
  { id: 'huyenvu', name: 'Huyền Vũ', d: 'Linh thú trấn phương Bắc, rùa thiêng quấn rắn thần, lưng đội cả ngọn núi.' },
  { id: 'ngoctho', name: 'Đảo Dược Ngọc Thố', d: 'Thỏ ngọc giã thuốc tiên ở nguyệt cung, lưng lúc nào cũng đeo hồ lô vàng. Thấy chủ bị thương là vội dâng thuốc.' },
  { id: 'lyngu', name: 'Long Môn Cẩm Lý', d: 'Cá chép đỏ vàng đã mọc sừng, bơi giữa không trung, chỉ chờ một ngày vượt Long Môn hóa rồng.' },
  { id: 'thaothiet', name: 'Tiểu Thao Thiết', d: 'Con non của hung thú tham ăn khắc trên đỉnh đồng cổ. Cái gì cũng nuốt, càng ăn càng cười tươi.' },
];
export const procCh = (id, lv) => { const E = OPET[id], [a, b] = E.ch || [0.09, 0.002]; return E.cc ? a + b * lv : 1; };
export const petSay = (id, lv) => OPET[id].say(procCh(id, lv));
export const PIDS = Object.keys(OPET).filter(k => OPET[k].w > 0), SIDS = Object.keys(OPET).filter(k => OPET[k].tt);   // SIDS: Tứ Linh
// trứng càng quý, cơ hội ra linh thú hiếm càng cao
const EK = [1, 0.72, 0.48, 0.28];
export const eggOdds = tier => { const W = PIDS.map(k => Math.pow(OPET[k].w, EK[tier])), s = W.reduce((a, b) => a + b, 0); return Object.fromEntries(PIDS.map((k, i) => [k, W[i] / s])); };
export function eggRoll(tier) { const O = eggOdds(tier); let r = Math.random(); for (const k of PIDS) if ((r -= O[k]) < 0) return k; return PIDS[0]; }
// ---------- linh thú đang theo chủ ----------
export const PET_LV = 30;   // cấp của chủ để linh thú đi theo
export const actId = o => { const L = o && o.pets && o.pets.list; if (!L || o.lv < PET_LV) return ''; const a = L.find(x => x.uid === o.pets.active); return a && OPET[a.id] ? a.id : ''; };
const eff = o => OPET[actId(o)] || null;
export const LM = { t: 0 }, lmOn = E => E && E.mon && LM.t > performance.now() ? E.mon[1] : 0;   // Long Môn của Cẩm Lý đang mở tới lúc nào
// kèm hệ số của chiêu phò trợ thế lực, đan lực, bị động nghề ẩn (olng.js: KIN.__olX)
const X = (k, o) => KIN.__olX ? KIN.__olX(k, o) : 1;
export const petGold = o => { const E = eff(o); return (1 + ((E && E.gold) || 0) + lmOn(E)) * X('gold', o); }, petExp = o => { const E = eff(o); return (1 + ((E && E.exp) || 0) + lmOn(E)) * X('exp', o); }, petPot = o => { const E = eff(o); return (1 + ((E && E.pot) || 0)) * X('pot', o); }, petLuck = o => { const E = eff(o); return ((E && E.luck) || 0) + X('luck', o) - 1; };
export const petBonus = o => { const E = eff(o); return (E && E.b) || {}; };
KIN.__olPetGold = petGold;
// linh thú vừa đánh trúng mục tiêu
export function petProc(id, lv, tg, p) { const E = OPET[id]; if (!E || !tg || tg.dead) return; if (E.qi && p.isPlayer) p.qi = Math.min(p.maxQi, p.qi + p.maxQi * E.qi); if (E.cc && Math.random() < procCh(id, lv)) ccSet(tg, E.cc, E.t, p); }
