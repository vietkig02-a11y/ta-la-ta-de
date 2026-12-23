// NHIỆM VỤ CHÍNH bản Online (lối Hiệp Sĩ Online): NPC có dấu ! (giao) và ? (trả), dẫn người chơi từ cấp 1 tới cấp 30.
// Loại mục tiêu: talk (gặp NPC), kill (hạ N quái), item (nhặt vật phẩm nhiệm vụ rơi từ quái), elite / boss.
// "Chỉ đường": vẽ lối đi tới mục tiêu (qua các cổng tới đúng bản đồ, tới NPC, tới bãi quái) — người chơi tự đi, không tự di chuyển.
import { panel } from './olui.js?v=064077';
import { navSteer, navClear } from './olnav.js?v=064077';
import { W, H, bus, input } from './core.js?v=064077';
import { SCENES, CHARACTERS } from './data.js?v=064077';
import { ui, button, toast, note, FONT, startDialog } from './ui.js?v=064077';
import { addText, pfx } from './combat.js?v=064077';
import { save } from './quest.js?v=064077';
import { olExpNeed, OL_MAPS, OL_LOCKED, OL_QITEMS, OL_ITEMS, OL_SECT, OL_REGION, olHome } from './oldata.js?v=064077';
import { olGainExp, olState } from './online.js?v=064077';
import { ogMake, ogGive, ogState, ogName, OG_Q } from './olgear.js?v=064077';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
const VD = 'ol_matinh', VS = 'ol_vanson', HS = 'ol_hauson', VT = 'ol_vanthu', QH = 'ol_quanhung';
const P = 'me';   // lời của người chơi (đổi thành nhân vật đang chơi khi hiện)
const ex = (L, f) => Math.round(olExpNeed(L) * f);
// [id, tên, cấp tối thiểu, [bản đồ, NPC giao], [bản đồ, NPC trả], mục tiêu, lời giao, lời trả, phần thưởng]
export const OM = [
  { id: 'nhapmon', name: 'Nhập môn', lv: 1, giver: [VD, 'truonglao_b'], to: [VD, 'ol_duocsu'], goal: { t: 'talk' },
    talk: [['truonglao_b', 'Ngươi là tân đệ tử vừa nhập môn? Vân Đài là nơi đệ tử Ma Tình Tông tụ họp luyện công.'], ['truonglao_b', 'Đi đường xa ắt mệt, trước hết hãy tới chỗ Lão dược sư ở phía tây quảng trường nhận ít đan dược.'], [P, 'Đệ tử đi ngay.']],
    done: [['ol_duocsu', 'Chấp sự bảo ngươi tới à? Cầm lấy ít Huyết Đan và Hồi Khí Đan.'], ['ol_duocsu', 'Bấm Q uống Huyết Đan, F uống Hồi Khí Đan. Bật Tự đánh thì sẽ tự uống khi yếu.']],
    rew: { exp: ex(1, 0.7), gold: 30, items: { hp1: 10, mp1: 5 } } },
  { id: 'linhthao', name: 'Linh thảo Hậu Sơn', lv: 1, giver: [VD, 'ol_duocsu'], to: [VD, 'ol_duocsu'], goal: { t: 'item', item: 'linhthao', n: 6, type: 'bc_moc_yeu', map: HS, p: 0.6 },
    talk: [['ol_duocsu', 'Lão đang thiếu Linh Thảo để luyện đan. Hoa Yêu ở Hậu Sơn hút linh khí của cây cỏ, trong người chúng toàn linh thảo.'], ['ol_duocsu', 'Ra cổng phía tây Vân Đài là tới Hậu Sơn. Mang về cho lão 6 gốc.']],
    done: [['ol_duocsu', 'Tốt, linh thảo còn tươi lắm. Thanh binh khí này ngươi cầm lấy mà phòng thân.']],
    rew: { exp: ex(2, 0.9), gold: 40, gear: ['vukhi', 1, 1] } },
  { id: 'sontac', name: 'Sơn tặc quấy phá', lv: 3, giver: [VD, 'dongmon'], to: [VD, 'dongmon'], goal: { t: 'kill', type: 'thophi', n: 10, map: HS },
    talk: [['dongmon', 'Sư đệ, bọn Sơn Tặc dạo này kéo lên tận Hậu Sơn, chặn đường đệ tử đi hái thuốc.'], ['dongmon', 'Hạ cho ta 10 tên, cho chúng biết Ma Tình Tông không dễ bắt nạt.']],
    done: [['dongmon', 'Làm tốt lắm! Bộ y phục này sư huynh để dành, giờ là của ngươi.']],
    rew: { exp: ex(4, 0.8), gold: 60, gear: ['ao', 1, 1] } },
  { id: 'lenhbai', name: 'Lệnh bài sơn tặc', lv: 5, giver: [VD, 'dongmon'], to: [VD, 'dongmon'], goal: { t: 'item', item: 'lenhbai', n: 5, type: 'sontac_e', map: HS, p: 0.5 },
    talk: [['dongmon', 'Bọn Đao Thủ mang theo lệnh bài của sơn trại. Thu về 5 tấm, chấp sự muốn xem chúng từ đâu tới.']],
    done: [['dongmon', 'Lệnh bài Ô Doanh Trại… chuyện này phải báo lên trên. Phần thưởng của ngươi đây.']],
    rew: { exp: ex(6, 0.8), gold: 80, gear: ['giay', 1, 2], items: { hp1: 10 } } },
  { id: 'moctuong', name: 'Mộc Tướng', lv: 7, giver: [VD, 'nudetu'], to: [VD, 'nudetu'], goal: { t: 'elite', type: 'bc_moc_tuong', n: 1, map: HS },
    talk: [['nudetu', 'Sâu trong Hậu Sơn có một Mộc Tướng thành tinh, sư tỷ muội ta bị nó đánh trọng thương.'], ['nudetu', 'Ngươi có dám đi hạ nó không? Nó to lắm, nhớ mang đủ Huyết Đan.']],
    done: [['nudetu', 'Ngươi hạ được thật sao? Đa tạ! Cái mũ này là chút lòng thành.']],
    rew: { exp: ex(8, 0.9), gold: 100, gear: ['mu', 1, 2] } },
  { id: 'daulinh', name: 'Thổ Phỉ Đầu Lĩnh', lv: 8, giver: [VD, 'truonglao_b'], to: [VD, 'truonglao_b'], goal: { t: 'boss', type: 'thophi_dau', n: 1, map: HS },
    talk: [['truonglao_b', 'Lệnh bài cho thấy thủ lĩnh sơn tặc đã đóng trại ngay Hậu Sơn. Thổ Phỉ Đầu Lĩnh thỉnh thoảng lộ diện ở bãi đất trống.'], ['truonglao_b', 'Hạ hắn đi. Xong việc, ngươi có thể xuống núi lịch luyện.']],
    done: [['truonglao_b', 'Không tệ. Thanh binh khí bậc Thô Thiết này hợp với ngươi bây giờ.']],
    rew: { exp: ex(10, 1), gold: 150, gear: ['vukhi', 2, 2], stone: 5 } },
  { id: 'xuongnui', name: 'Xuống núi', lv: 9, giver: [VD, 'truonglao_b'], to: [VS, 'linhthanh'], goal: { t: 'talk' },
    talk: [['truonglao_b', 'Theo bậc đá phía nam Vân Đài xuống là Thành Vân Sơn. Tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.']],
    done: [['linhthanh', 'Đệ tử Ma Tình Tông xuống núi à? Trong thành có thợ rèn và thương nhân, ngươi nên ghé qua.']],
    rew: { exp: ex(9, 0.4), gold: 50 } },
  { id: 'thoren', name: 'Lò rèn Vân Sơn', lv: 9, giver: [VS, 'linhthanh'], to: [VS, 'ol_thoren'], goal: { t: 'talk' },
    talk: [['linhthanh', 'Thợ rèn ở phía tây nam thành. Đồ đánh quái rơi ra mang tới đó cường hóa cho chắc tay.']],
    done: [['ol_thoren', 'Đồ của ngươi còn mỏng lắm. Cầm 10 viên đá cường hóa, mở Trang bị (I) bấm Cường hóa mà luyện.']],
    rew: { exp: ex(9, 0.3), stone: 10 } },
  { id: 'thuongnhan', name: 'Thương nhân', lv: 9, giver: [VS, 'ol_thoren'], to: [VS, 'ol_thuongnhan'], goal: { t: 'talk' },
    talk: [['ol_thoren', 'Hết thuốc thì tìm thương nhân gần chợ phía tây. Bạc rơi từ quái dùng để mua đan dược.']],
    done: [['ol_thuongnhan', 'Khách mới à? Lần đầu ta tặng ít đan dược, lần sau nhớ ghé mua nhé!']],
    rew: { exp: ex(9, 0.3), gold: 100, items: { hp1: 15, mp1: 10 } } },
  { id: 'soilang', name: 'Hắc Phong Lang', lv: 10, giver: [VS, 'onglao'], to: [VS, 'onglao'], goal: { t: 'kill', type: 'ol_haclang', n: 15, map: VT },
    talk: [['onglao', 'Bầy sói đen ở Vạn Thú Lâm phía nam thành đêm nào cũng tru, người đi rừng không dám vào.'], ['onglao', 'Ngươi hạ giúp lão 15 con Hắc Phong Lang.']],
    done: [['onglao', 'Đêm nay chắc ngủ ngon rồi. Đa tạ thiếu hiệp.']],
    rew: { exp: ex(11, 0.8), gold: 160, gear: ['quan', 2, 1] } },
  { id: 'dasoi', name: 'Da sói đen', lv: 11, giver: [VS, 'onglao'], to: [VS, 'onglao'], goal: { t: 'item', item: 'dasoi', n: 8, type: 'ol_haclang', map: VT, p: 0.5 },
    talk: [['onglao', 'Da Hắc Phong Lang làm áo ấm rất tốt. Mang về cho lão 8 tấm.']],
    done: [['onglao', 'Da tốt thật! Cái đai lưng này lão giữ đã lâu, tặng ngươi.']],
    rew: { exp: ex(12, 0.8), gold: 180, gear: ['dai', 2, 2] } },
  { id: 'thiethung', name: 'Thiết Giáp Hùng', lv: 13, giver: [VS, 'onglao'], to: [VS, 'onglao'], goal: { t: 'kill', type: 'ol_thiethung', n: 12, map: VT },
    talk: [['onglao', 'Sâu hơn nữa có Thiết Giáp Hùng da dày như sắt. Hạ 12 con, lão mới yên tâm cho tiều phu vào rừng.']],
    done: [['onglao', 'Thiếu hiệp ra tay quả thật không tầm thường!']],
    rew: { exp: ex(14, 0.8), gold: 220, gear: ['hoyen', 2, 2] } },
  { id: 'hogiap', name: 'Mảnh hộ giáp', lv: 14, giver: [VS, 'ol_thoren'], to: [VS, 'ol_thoren'], goal: { t: 'item', item: 'hogiap', n: 6, type: 'ol_thiethung', map: VT, p: 0.45 },
    talk: [['ol_thoren', 'Giáp của Thiết Giáp Hùng là thứ thép trời sinh. Mang về 6 mảnh, ta rèn cho ngươi một bộ.']],
    done: [['ol_thoren', 'Xong rồi! Y phục Thô Thiết, kèm ít đá cường hóa.']],
    rew: { exp: ex(15, 0.8), gold: 200, gear: ['ao', 2, 2], stone: 12 } },
  { id: 'hungvuong', name: 'Thiết Giáp Hùng Vương', lv: 16, giver: [VS, 'onglao'], to: [VS, 'onglao'], goal: { t: 'elite', type: 'ol_thiethung', n: 2, map: VT },
    talk: [['onglao', 'Có hai con gấu chúa còn to hơn, người ta gọi là Thiết Giáp Hùng Vương. Chúng là tinh anh của Vạn Thú Lâm.']],
    done: [['onglao', 'Ngay cả gấu chúa cũng không cản được ngươi. Chiếc nhẫn này là gia bảo của lão.']],
    rew: { exp: ex(17, 0.9), gold: 260, gear: ['nhan', 2, 3] } },
  { id: 'bachho', name: 'Bạch Hổ Vương', lv: 18, giver: [VS, 'linhthanh'], to: [VS, 'linhthanh'], goal: { t: 'boss', type: 'ol_bachho', n: 1, map: VT },
    talk: [['linhthanh', 'Chúa tể Vạn Thú Lâm là Bạch Hổ Vương. Thành chủ treo thưởng lớn cho ai hạ được nó.']],
    done: [['linhthanh', 'Ngươi hạ được Bạch Hổ Vương?! Phần thưởng của thành chủ đây, xứng đáng lắm.']],
    rew: { exp: ex(19, 1), gold: 400, gear: ['vukhi', 3, 2], stone: 15 } },
  { id: 'quanhung', name: 'Quần Hùng cốc', lv: 19, giver: [VS, 'giangho'], to: [VS, 'giangho'], goal: { t: 'kill', type: 'monphai', n: 15, map: QH },
    talk: [['giangho', 'Phía tây thành là Quần Hùng cốc, cao thủ các phái tụ về tỷ thí, nhiều kẻ ỷ mạnh hiếp yếu.'], ['giangho', 'Ngươi vào đó, hạ 15 tên Cao Thủ Chính Phái cho chúng biết mặt.']],
    done: [['giangho', 'Ha ha, giờ cả cốc đều biết tên ngươi rồi.']],
    rew: { exp: ex(20, 0.8), gold: 300, gear: ['giay', 3, 2] } },
  { id: 'mathu', name: 'Mật thư', lv: 21, giver: [VS, 'latieuvan'], to: [VS, 'latieuvan'], goal: { t: 'item', item: 'mathu', n: 6, type: 'vo_gia', map: QH, p: 0.5 },
    talk: [['latieuvan', 'Hộ Viện Khúc Phong mang mật thư qua lại trong Quần Hùng cốc. Lấy cho ta 6 bức, ta muốn biết chúng đang tính chuyện gì.']],
    done: [['latieuvan', 'Hóa ra là vậy… Đa tạ. Món này ngươi cầm lấy.']],
    rew: { exp: ex(22, 0.8), gold: 320, gear: ['daychuyen', 3, 2] } },
  { id: 'thiencuong', name: 'Đệ tử Thiên Cương', lv: 24, giver: [VS, 'giangho'], to: [VS, 'giangho'], goal: { t: 'kill', type: 'tcm_de', n: 18, map: QH },
    talk: [['giangho', 'Đệ tử Thiên Cương môn ở sâu trong cốc mạnh nhất. Hạ 18 tên, ngươi sẽ có chỗ đứng ở Quần Hùng cốc.']],
    done: [['giangho', 'Giỏi! Hạ y này là đồ ta lấy được năm xưa.']],
    rew: { exp: ex(25, 0.8), gold: 380, gear: ['quan', 3, 3] } },
  { id: 'hove', name: 'Hộ Vệ Quần Hùng', lv: 26, giver: [VS, 'giangho'], to: [VS, 'giangho'], goal: { t: 'elite', type: 'ho_ve', n: 3, map: QH },
    talk: [['giangho', 'Ba tên Hộ Vệ Quần Hùng canh cửa vào sào huyệt của Vương Hùng Thiên. Hạ cả ba.']],
    done: [['giangho', 'Đường tới Vương Hùng Thiên đã mở. Hỏi La Tiểu Vân, nàng biết hắn hay xuất hiện ở đâu.']],
    rew: { exp: ex(27, 0.9), gold: 420, gear: ['ngocboi', 3, 3], stone: 15 } },
  { id: 'hungthien', name: 'Vương Hùng Thiên', lv: 28, giver: [VS, 'latieuvan'], to: [VS, 'latieuvan'], goal: { t: 'boss', type: 'vuonghungthien_b', n: 1, map: QH },
    talk: [['latieuvan', 'Vương Hùng Thiên là bá chủ Quần Hùng cốc, quyền như sấm sét. Hắn chỉ ra mặt khi bãi đất trống đủ yên tĩnh.'], ['latieuvan', 'Cẩn thận Lôi Quyền của hắn. Mang theo thật nhiều Đại Huyết Đan.']],
    done: [['latieuvan', 'Ngươi thắng được Vương Hùng Thiên… Từ nay ngươi đã là cao thủ có tiếng ở Vân Sơn.']],
    rew: { exp: ex(29, 1), gold: 800, gear: ['vukhi', 4, 3], stone: 20 } },
  { id: 'dotpha', name: 'Hậu Thiên tam trọng', lv: 30, giver: [VS, 'latieuvan'], to: [VD, 'truonglao_b'], goal: { t: 'talk' },
    talk: [['latieuvan', 'Chấp sự Vân Đài cho người tìm ngươi. Lên núi gặp ông ấy đi.']],
    done: [['truonglao_b', 'Hậu Thiên tam trọng… chỉ trong thời gian ngắn như vậy. Ma Tình Tông có ngươi là phúc.'], ['truonglao_b', 'Những vùng đất phía xa (Hải Giác, U Minh Trạch, Hỏa Diệm Sơn, Luận Võ Đài) sắp mở cửa. Hãy chờ lệnh!']],
    rew: { gold: 1000, stone: 30, items: { hp2: 20, mp2: 20 } } },
];
const byId = Object.fromEntries(OM.map(q => [q.id, q]));

// ---------- trạng thái ----------
export function omState(st) { const o = olState(st); o.mq = o.mq || { i: 0, s: 'avail', n: 0 }; return o.mq; }
// nhiệm vụ đầu đời theo tông môn của hệ: đổi Ma Tình Tông / Vân Đài thành tông môn và đài chính của người chơi
const SQ = {};
// mỗi tông môn một vùng riêng: Hậu Sơn đổi thành hậu sơn của tông môn, lời "xuống núi" chỉ đúng đường sơn đạo của tông môn đó
const XUONGNUI = {
  ol_vandao: 'Ra cổng nam, theo Vấn Kiếm Sơn Đạo xuống Thiên Kiếm Sơn Thành. Sứ giả truyền tống ở đó sẽ đưa ngươi tới Thành Vân Sơn, tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
  ol_thaihuyen: 'Ra cổng nam, theo Thanh Vân Lĩnh xuống Vạn Thú Lâm, đi lên phía bắc khu rừng là tới Thành Vân Sơn. Tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
  ol_quylinh: 'Ra cổng nam, theo Thiền Lâm Cổ Đạo tới Lạc Dương Đế Thành, rồi qua Vạn Trúc Lâm và Vạn Thú Lâm là tới Thành Vân Sơn (ngại đường xa thì nhờ Sứ giả truyền tống trong thành). Tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
  ol_tamma: 'Ra cổng nam, theo U Hồn Sơn Đạo xuống Kim Lăng Thương Thành. Sứ giả truyền tống ở đó sẽ đưa ngươi tới Thành Vân Sơn (đi bộ thì qua Bến cảng Hải Giác), tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
  ol_honghoa: 'Ra cổng nam, theo Liên Hồ Thủy Đạo tới Kim Lăng Thương Thành. Sứ giả truyền tống ở đó sẽ đưa ngươi tới Thành Vân Sơn, tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
};
const homeHS = st => (OL_REGION[olHome(st.ol)] || OL_REGION[VD])[0];
function sectQ(q, st) { const h = olHome(st.ol); if (h === VD) return q; const key = h + ':' + q.id; if (SQ[key]) return SQ[key];
  const [sn, hall] = OL_SECT[h] || OL_SECT[VD], R = OL_REGION[h] || OL_REGION[VD];
  const tx = t => t.replace(/Ma Tình Tông/g, sn).replace(/Vân Đài/g, hall).replace(/Hậu Sơn/g, R[1]), sc = a => a && a[0] === VD ? [h, a[1]] : a;
  let talk = q.talk && q.talk.map(([a, t]) => [a, tx(t)]); if (q.id === 'xuongnui' && XUONGNUI[h]) talk = [['truonglao_b', XUONGNUI[h]]];
  const goal = q.goal && q.goal.map === HS ? { ...q.goal, map: R[0] } : q.goal;
  return (SQ[key] = { ...q, name: tx(q.name), giver: sc(q.giver), to: sc(q.to), goal, talk, done: q.done && q.done.map(([a, t]) => [a, tx(t)]) }); }
export const omCur = st => { const m = omState(st); return OM[m.i] ? { q: sectQ(OM[m.i], st), m } : null; };
const npcName = (id, sid) => { for (const k of sid ? [sid] : [VD, VS]) { const n = ((SCENES[k] && SCENES[k].npcs) || []).find(x => x.id === id); if (n && n.label) return n.label; } return (CHARACTERS[id] && CHARACTERS[id].name) || id; };
const sceneName = sid => (SCENES[sid] && SCENES[sid].name) || sid;
function lines(game, L) { const me = olState(game.state).cls; return L.map(([s, t]) => [s === P ? me : s, t]); }
function goalDone(st, q, m) { const g = q.goal; if (g.t === 'talk') return true; if (g.t === 'item') return (olState(st).qitems[g.item] || 0) >= g.n; return m.n >= g.n; }
export function omGoalText(st) {
  const c = omCur(st); if (!c) return 'Đã xong toàn bộ nhiệm vụ chính của bản thử nghiệm.';
  const { q, m } = c, g = q.goal, o = olState(st);
  if (m.s === 'avail') return o.lv < q.lv ? `Cần đạt cấp ${q.lv} · luyện cấp ở ${suggestMap(o.lv, st)}` : `Gặp ${npcName(q.giver[1], q.giver[0])} (${sceneName(q.giver[0])}) nhận nhiệm vụ`;
  if (m.s === 'ready' || g.t === 'talk') return `Gặp ${npcName(q.to[1], q.to[0])} (${sceneName(q.to[0])})`;
  const have = g.t === 'item' ? Math.min(g.n, o.qitems[g.item] || 0) : m.n;
  const what = g.t === 'item' ? OL_QITEMS[g.item] : (OL_MAPS[g.map] && (g.t === 'boss' ? OL_MAPS[g.map].boss[1] : g.t === 'elite' ? OL_MAPS[g.map].elite[1] : (OL_MAPS[g.map].mobs.find(x => x[0] === g.type) || [])[1])) || g.type;
  return `${g.t === 'item' ? 'Thu thập' : 'Hạ'} ${what} ${have}/${g.n} · ${sceneName(g.map)}`;
}
const HIGH = lv => lv < 33 ? 'ol_phudao' : lv < 35 ? 'ol_kiemtrung' : lv < 37 ? 'ol_diacung' : lv < 41 ? 'ol_mavuc' : lv < 45 ? 'ol_loitrach' : lv < 48 ? 'ol_huyethai' : lv < 51 ? 'ol_thienkiep' : lv < 54 ? 'ol_duocvien' : lv < 56 ? 'ol_vanhai' : lv < 58 ? 'ol_longuyen' : lv < 61 ? 'ol_loidai' : lv < 66 ? 'ol_manhoang' : lv < 71 ? 'ol_hoangtuyen' : lv < 76 ? 'ol_bangviem' : lv < 81 ? 'ol_thienco' : lv < 86 ? 'ol_tinhha' : lv < 91 ? 'ol_dangtien' : lv < 96 ? 'ol_bonglai' : 'ol_daotri';   // vùng cấp 31–100
function suggestMap(lv, st) { return lv < 9 ? (st ? (OL_REGION[olHome(st.ol)] || OL_REGION[VD])[1] : 'Hậu Sơn') : lv < 18 ? 'Vạn Thú Lâm' : lv < 31 ? 'Quần Hùng cốc' : `${OL_MAPS[HIGH(lv)].name} (đi bằng Tháp Truyền Tống)`; }
const suggestSid = (lv, st) => lv < 9 ? (st ? homeHS(st) : HS) : lv < 18 ? VT : lv < 31 ? QH : HIGH(lv);

// ---------- tiến độ ----------
bus.on('enemy_dead', ({ e }) => {
  const game = globalThis.__tldGame; if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._omDone) return; e._omDone = true;
  const st = game.state, c = omCur(st); if (!c || c.m.s !== 'doing') return;
  const { q, m } = c, g = q.goal, sid = String((game.scene && game.scene.id) || '').replace(/_boss$/, ''); if (g.map && g.map !== sid) return;
  if (e.olType !== g.type) return;
  if (g.t === 'item') { if (Math.random() < g.p) { const o = olState(st); o.qitems[g.item] = Math.min(g.n, (o.qitems[g.item] || 0) + 1); note(`Nhặt được ${OL_QITEMS[g.item]} (${o.qitems[g.item]}/${g.n})`, [255, 226, 138]); } }
  else if ((g.t === 'kill') || (g.t === 'elite' && e.olKind === 'elite') || (g.t === 'boss' && e.olKind === 'boss')) { m.n++; }
  else return;
  if (goalDone(st, q, m)) { m.s = 'ready'; toast(`Hoàn thành: ${q.name} · về gặp ${npcName(q.to[1], q.to[0])}`, true); save(st); }
});
function accept(game) {
  const st = game.state, c = omCur(st); if (!c) return; const { q, m } = c;
  m.s = q.goal.t === 'talk' ? 'ready' : 'doing'; m.n = 0; if (q.goal.t === 'item') olState(st).qitems[q.goal.item] = 0;
  toast(`Nhận nhiệm vụ: ${q.name}`, true); save(st);
}
function finish(game) {
  const st = game.state, c = omCur(st); if (!c) return; const { q, m } = c, o = olState(st), p = game.player, R = q.rew || {};
  if (q.goal.t === 'item') o.qitems[q.goal.item] = 0;
  if (R.gold) o.gold += R.gold; for (const [k, v] of Object.entries(R.items || {})) o.items[k] = (o.items[k] || 0) + v;
  if (R.stone) ogState(st).stone += R.stone;
  const got = [];
  if (R.gear) { const it = ogMake(st, R.gear[0], R.gear[1], R.gear[2]); ogGive(game, it, p.x, p.y); got.push(`${ogName(it)} (${OG_Q[it.q].name})`); }
  if (R.exp) olGainExp(game, R.exp);
  note(`Phần thưởng: ${[R.exp ? R.exp + ' kinh nghiệm' : '', R.gold ? R.gold + ' bạc' : '', R.stone ? R.stone + ' đá cường hóa' : '', ...Object.entries(R.items || {}).map(([k, v]) => `${OL_ITEMS[k].name} ×${v}`), ...got].filter(Boolean).join(' · ')}`, [255, 226, 138]);
  pfx('g_rong', p.x, p.y - 40, { s: 0.9, world: true }); bus.emit('sfx', 'upgrade');
  m.i++; m.s = 'avail'; m.n = 0; game._olRoute = null; save(st);
}
// NPC đang có việc với nhiệm vụ: '!' giao · '?' trả · null
export function omMarker(game, n) {
  const c = omCur(game.state); if (!c || !n.def) return null; const { q, m } = c, sid = game.scene.id, id = n.def.id;
  if (m.s === 'avail' && q.giver[0] === sid && q.giver[1] === id) return olState(game.state).lv >= q.lv ? '!' : null;
  if ((m.s === 'ready' || (m.s === 'doing' && q.goal.t === 'talk')) && q.to[0] === sid && q.to[1] === id) return '?';
  return null;
}
export function omTalk(game, n) {
  const st = game.state, c = omCur(st); if (!c || !n.def) return false; const { q, m } = c, sid = game.scene.id, id = n.def.id;
  game._olRoute = null; globalThis.__autoMove = null;
  if (m.s === 'avail' && q.giver[0] === sid && q.giver[1] === id) {
    if (olState(st).lv < q.lv) { startDialog([[id, `Việc này cần bản lĩnh cấp ${q.lv}. Hãy tới ${suggestMap(olState(st).lv, st)} luyện thêm rồi quay lại.`]]); return true; }
    startDialog(lines(game, q.talk), () => accept(game)); return true;
  }
  if (q.to[0] === sid && q.to[1] === id && (m.s === 'ready' || goalDone(st, q, m))) { startDialog(lines(game, q.done), () => finish(game)); return true; }
  if (m.s === 'doing' && q.giver[0] === sid && q.giver[1] === id) { startDialog([[id, `Việc ta nhờ thế nào rồi? ${omGoalText(st)}.`]]); return true; }
  return false;
}
export function omTick(game, dt) {
  // nhiệm vụ đang chờ cấp: đủ cấp thì báo
  const st = game.state, c = omCur(st); if (!c) return; const o = olState(st);
  if (c.m.s === 'avail' && o.lv >= c.q.lv && !c.m.told) { c.m.told = true; note(`Nhiệm vụ mới: ${c.q.name} · gặp ${npcName(c.q.giver[1], c.q.giver[0])}`, [255, 226, 138]); }
  if (c.m.s !== 'avail') c.m.told = false;
}

// ---------- TỰ TÌM ĐƯỜNG ----------
function routeTarget(game) {
  const st = game.state, c = omCur(st), o = olState(st); if (!c) return null; const { q, m } = c;
  if (m.s === 'avail') return o.lv >= q.lv ? { sid: q.giver[0], npc: q.giver[1] } : { sid: suggestSid(o.lv, st), fight: true };
  if (m.s === 'ready' || q.goal.t === 'talk') return { sid: q.to[0], npc: q.to[1] };
  return { sid: q.goal.t === 'boss' && SCENES[q.goal.map + '_boss'] ? q.goal.map + '_boss' : q.goal.map, fight: true };
}
export function startRoute(game) { game._olRoute = null; ui.guide = true; }   // giữ tên cũ: chỉ bật chỉ đường
// tìm bước kế tiếp trên đường tới bản đồ đích: đi qua cổng (1 bước, vào bãi quái cao hơn cấp mình thì tính nặng hơn)
// hoặc nhờ Sứ giả truyền tống ở các đại thành (4 bước, chỉ tới nơi đủ cấp)
function nextPortal(from, to, st) {
  const lv = st ? olState(st).lv : 99, home = st ? olHome(st.ol) : VD, T = globalThis.__olTELE || [];
  const edges = s => { const out = [], d = SCENES[s]; if (!d) return out;
    for (const g of d.portals || []) { if (!SCENES[g.to] || OL_LOCKED[g.to]) continue; const m = OL_MAPS[g.to]; out.push([g.to, 1 + (m && m.lv[0] > lv + 2 ? 4 : 0), g]); }
    const npc = T.some(t => t.city && t.id === s) && (d.npcs || []).find(n => n.fn === 'ol_suGia');   // chỉ tính Sứ giả ở các đại thành
    // vùng 31–40 không có đường bộ về thành: tính cả trận truyền tống đặt trong bản đồ
    const sg = npc || (/^ol_(phudao|kiemtrung|diacung|mavuc)$/.test(s) && (d.portals || []).find(g => g.tele));
    if (sg) for (const t of T) { const dst = t.id === VD ? home : t.id; if (dst === s || t.boss || (t.lv || 1) > lv || !SCENES[dst]) continue; out.push([dst, 4, { x: sg.x, y: sg.y + (npc ? 40 : 0), to: dst, tele: true, tran: !npc }]); }
    return out; };
  const dist = { [from]: 0 }, prev = {}, done = new Set();
  for (let it = 0; it < 200; it++) { let s = null, bd = 1e9; for (const k in dist) if (!done.has(k) && dist[k] < bd) { bd = dist[k]; s = k; } if (s === null || s === to) break; done.add(s);
    for (const [t, c, g] of edges(s)) if (dist[t] === undefined || bd + c < dist[t]) { dist[t] = bd + c; prev[t] = [s, g]; } }
  if (dist[to] === undefined) return null; let s = to; while (prev[s] && prev[s][0] !== from) s = prev[s][0]; return prev[s] ? prev[s][1] : null;
}
// mục tiêu cho lối chỉ đường (guide.js): cổng kế tiếp nếu khác bản đồ · NPC cần gặp · con quái gần nhất cần diệt
const MAPNAME = sid => (SCENES[sid] && SCENES[sid].name) || (OL_MAPS[sid] && OL_MAPS[sid].name) || sid;
export function omGuide(game) {
  const t = routeTarget(game), p = game.player; if (!t || !p) return null;
  const sid = game.scene.id;
  if (sid !== t.sid) { const g = nextPortal(sid, t.sid, game.state); if (!g) return null; const to = g.to;
    if (g.tele) return { x: g.x, y: g.y, label: `${g.tran ? 'Trận truyền tống' : 'Sứ giả truyền tống'} → ${MAPNAME(to)}${to === t.sid ? '' : ` (tới ${MAPNAME(t.sid)})`}` };
    return { x: g.x, y: g.y, label: to === t.sid ? `Tới ${MAPNAME(t.sid)}` : `Cổng → ${MAPNAME(to)} (tới ${MAPNAME(t.sid)})` }; }
  if (t.npc) { const n = (game.npcs || []).find(x => x.def && x.def.id === t.npc); return n ? { x: n.x, y: n.y + 30, label: `Gặp ${npcName(t.npc, sid)}` } : null; }
  if (t.fight) { const c = omCur(game.state), want = c && c.m.s === 'doing' ? c.q.goal.type : null; let best = null, bd = 1e9;
    for (const e of game.enemies || []) { if (e.dead || e.olLv == null || (want && e.olType !== want && c.q.goal.t === 'kill')) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } }
    if (!best) for (const e of game.enemies || []) { if (e.dead || e.olLv == null) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } }
    return best ? { x: best.x, y: best.y, label: `Đánh ${(best.olName || '').replace(/【.*?】/, '').split(' · ')[0] || 'quái'}`, col: [255, 140, 110] } : null; }
  return null;
}
globalThis.__omGuide = omGuide;
export function omRoute(game) { game._olRoute = null; return null; }   // đã bỏ tự di chuyển theo chỉ dẫn
// ---------- ô theo dõi nhiệm vụ (trái màn hình) ----------
export function drawOmTracker(ctx, game, x, y) {
  const st = game.state, c = omCur(st), w = 330;
  const open = !ui.olTrkMin; panel(ctx, x, y, w, open ? 94 : 30, { alpha: 0.72 });
  // nhãn "Chính" + thu gọn
  ctx.fillStyle = '#9a2a1a'; ctx.beginPath(); ctx.roundRect(x + 10, y + 8, 44, 18, 4); ctx.fill(); ctx.strokeStyle = '#e8c26a'; ctx.lineWidth = 1; ctx.stroke();
  text(ctx, 'Chính', x + 32, y + 21, 11, '#ffe9b0', { bold: true, align: 'center' });
  text(ctx, c ? c.q.name : 'Đã hoàn thành', x + 62, y + 22, 14, '#ffe28a', { bold: true, max: w - 100 });
  button(ctx, open ? '–' : '+', x + w - 32, y + 6, 24, 20, () => { ui.olTrkMin = !ui.olTrkMin; }, { size: 12 });
  if (!open) return;
  text(ctx, omGoalText(st), x + 12, y + 46, 13, c && c.m.s === 'ready' ? '#9fe68a' : INK, { max: w - 24 });
  if (c) button(ctx, (ui.guide ? '◉ ' : '○ ') + 'Chỉ đường', x + 10, y + 56, 150, 28, () => { ui.guide = !ui.guide; try { localStorage.setItem('tld_guide', ui.guide ? '1' : '0'); } catch (e) {} }, { size: 12, primary: !!ui.guide });
  button(ctx, 'Nhật ký (N)', x + 168, y + 56, 110, 28, () => { ui.panel = 'olmain'; }, { size: 12 });
}
// dấu ! ? trên đầu NPC (vẽ ở lớp màn hình)
export function drawOmMarks(ctx, game) {
  const sc = game.scene, t = performance.now() / 1000;
  for (const n of game.npcs || []) { const mk = omMarker(game, n); if (!mk) continue; const [sx, sy] = sc.toScreen(n.x, n.y - 175 * sc.scaleAt(n.y));
    const b = Math.sin(t * 4) * 4; ctx.font = `bold 34px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#3a2208'; ctx.strokeText(mk, sx, sy + b); ctx.fillStyle = mk === '!' ? '#ffe14a' : '#8ff06a'; ctx.fillText(mk, sx, sy + b); }
}
// ---------- nhật ký nhiệm vụ (N) ----------
export function drawOmLog(ctx, game) {
  const st = game.state, m = omState(st), w = 900, h = 560, x = W / 2 - w / 2, y = H / 2 - h / 2 - 10;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'Nhật Ký Nhiệm Vụ Chính', x + w / 2, y + 36, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  const c = omCur(st);
  if (c) { text(ctx, `Đang làm: ${c.q.name} (cấp ${c.q.lv})`, x + 30, y + 80, 18, '#ffe28a', { bold: true }); text(ctx, omGoalText(st), x + 30, y + 106, 15, INK, { max: w - 60 });
    const last = c.q.talk[c.q.talk.length - 1]; text(ctx, `“${last[1]}”`, x + 30, y + 132, 13, DIM, { max: w - 60 });
    button(ctx, (ui.guide ? '◉ ' : '○ ') + 'Hiện lối chỉ đường', x + 30, y + 146, 200, 32, () => { ui.guide = !ui.guide; try { localStorage.setItem('tld_guide', ui.guide ? '1' : '0'); } catch (e) {} }, { size: 13, primary: !!ui.guide }); }
  text(ctx, 'Chuỗi nhiệm vụ', x + 30, y + 210, 16, GOLD, { bold: true });
  const cols = 3, cw = (w - 60) / cols;
  OM.forEach((q, i) => { const cx = x + 30 + (i % cols) * cw, cy = y + 238 + Math.floor(i / cols) * 22, done = i < m.i, cur = i === m.i;
    text(ctx, `${done ? '✓' : cur ? '➤' : '·'} Cấp ${q.lv} · ${q.name}`, cx, cy, 13, done ? '#8fc79a' : cur ? '#ffe28a' : DIM, { max: cw - 10 }); });
}
