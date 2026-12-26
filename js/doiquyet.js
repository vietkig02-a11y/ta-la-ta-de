// VÕ ĐẠO ĐỐI QUYẾT: chế độ đấu tay đôi sâu, lấy cảm hứng từ Sekiro (thế / đỡ đúng lúc / đòn nguy hiểm), For Honor (đọc thế) và Nioh (lưu phái).
//  · Cả hai bên có THẾ (khung thế). Đỡ (giữ F) tốn thế của mình; HÓA KÌNH (bấm F đúng lúc đòn chạm) dồn thế địch.
//  · Thế địch đầy, hoặc sinh lực địch cạn → PHÁ THẾ: lại gần bấm J để TUYỆT SÁT, phá một Mệnh Châu.
//  · Đòn nguy hiểm 危: 刺 Đâm (Hóa kình được, hoặc lướt thẳng vào = KIẾN PHÁ), 掃 Quét (chỉ né), 擒 Cầm nã (chỉ né), 震 Chấn địa (chạy khỏi vùng).
//  · Né đúng lúc (Space ngay trước khi trúng) mở khoảng phản kích; bấm F loạn sẽ bị thu hẹp khoảng Hóa kình.
//  · Chiến ý đầy → R: sát chiêu theo lưu phái (Thiết Bích, Lưu Vân, Bá Quyền, Tà Đế).
//  · 12 đối thủ theo thứ tự (cuối cùng là Vạn Pháp Võ Linh dùng mọi đòn và chiêu tủ), mỗi Mệnh Châu một pha; Võ ngộ để mở tâm đắc võ đạo.
import { W, H, bus, input, DIRV } from './core.js?v=302278';
import { ENEMIES, SCENES } from './data.js?v=302278';
import { Enemy } from './entities.js?v=302278';
import { addText, addFx, fx, pfx, pfxDir, sparks, hitFx, strikeFx, windupFx, particle } from './combat.js?v=302278';
import { ui, button, toast, note, FONT } from './ui.js?v=302278';
import { save } from './quest.js?v=302278';
import { tach } from './olngu.js?v=302278';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e', OK = '#8ff09a', BAD = '#ff8f80', RED = '#ff5a4a';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) {
  ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = a => a[Math.floor(Math.random() * a.length)];

// ---------- kiểu đòn của đối thủ ----------
// wu: thời gian vung, dmg: % khí huyết Tạ Diệm, post: thế mất khi đỡ, pp: thế địch mất khi bị Hóa kình, reach: tầm, lunge: lao tới
// blk: đỡ được, par: hóa kình được, per: ký hiệu đòn nguy hiểm, arm: không bị ngắt khi đang vung
export const MOVES = {
  n: { name: 'Chém', wu: 0.46, dmg: 0.07, post: 14, pp: 11, reach: 150, lunge: 70, blk: true, par: true },
  h: { name: 'Trọng kích', wu: 0.78, dmg: 0.12, post: 28, pp: 22, reach: 170, lunge: 100, blk: true, par: true, arm: true, heavy: true },
  t: { name: 'Đâm', wu: 0.72, dmg: 0.14, post: 30, pp: 28, reach: 250, lunge: 210, blk: false, par: true, per: '刺', arm: true, lane: 72 },
  s: { name: 'Quét', wu: 0.68, dmg: 0.12, reach: 205, lunge: 50, blk: false, par: false, per: '掃', arm: true, ring: true },
  g: { name: 'Cầm nã', wu: 0.62, dmg: 0.2, reach: 135, lunge: 170, blk: false, par: false, per: '擒', arm: true, grab: true },
  a: { name: 'Chấn địa', wu: 0.95, dmg: 0.15, reach: 240, lunge: 0, blk: false, par: false, per: '震', arm: true, aoe: true },
  r: { name: 'Khí kình', wu: 0.58, dmg: 0.06, post: 10, pp: 12, reach: 560, lunge: 0, blk: true, par: true, lane: 60, far: true },
  // CHIÊU TỦ của từng cao thủ (chữ hoa). ex: chuỗi đòn bung ra; art: hiệu ứng riêng; crush: đỡ tốn thế gấp bội
  P: { name: 'Ngũ Hổ Đoạn Môn Đao', who: 'Phan Úy', wu: 0.82, dmg: 0.13, post: 30, pp: 24, reach: 205, lunge: 110, blk: true, par: true, arm: true, heavy: true, art: 'w_dao_h' },
  L: { name: 'Ma Diễm Chưởng', who: 'Long Tiểu Thiên', wu: 0.7, dmg: 0.11, post: 16, pp: 18, reach: 600, lunge: 0, blk: true, par: true, lane: 80, far: true, art: 'madiem', arm: true },
  U: { name: 'Ứng gia Liên Hoàn Thủ', who: 'Ứng Tuấn', ex: 'n!n!n!n!h' },
  T: { name: 'Hoa Gian Kiếm Chỉ', who: 'Tần Tâm Từ', wu: 0.74, dmg: 0.15, post: 30, pp: 30, reach: 340, lunge: 240, blk: false, par: true, per: '刺', arm: true, lane: 64, art: 'g_tim' },
  V: { name: 'Thường Thắng Quyền', who: 'Vương Hùng Thiên', wu: 0.86, dmg: 0.16, post: 30, pp: 30, reach: 180, lunge: 120, blk: true, par: true, arm: true, heavy: true, crush: 2.2, art: 'thuongthang' },
  Q: { name: 'Âm Phong Quỷ Trảo', who: 'Lâm Phong', wu: 0.66, dmg: 0.2, reach: 150, lunge: 320, blk: false, par: false, per: '擒', arm: true, grab: true, art: 'quytrao' },
  H: { name: 'Tu La Chiến Thần · Phá Địa', who: 'Trần Hoàng', wu: 1, dmg: 0.17, reach: 310, lunge: 0, blk: false, par: false, per: '震', arm: true, aoe: true, art: 'votuong' },
  D: { name: 'Cửu Trọng Trọng Sơn', who: 'Diệp Cô Thôn', wu: 0.92, dmg: 0.17, post: 34, pp: 30, reach: 230, lunge: 90, blk: true, par: true, arm: true, heavy: true, crush: 1.6, art: 'u_dct' },
  K: { name: 'Thất Tinh Quan Đạo', who: 'Lí Phượng Kiều', ex: 'n!n!n!n!n!n!t', art: 'bacdau' },
  N: { name: 'Phượng Hoàng Niết Bàn', who: 'Dục Hồng Nhan', wu: 0.9, dmg: 0.15, reach: 270, lunge: 0, blk: false, par: false, per: '掃', arm: true, ring: true, art: 'phuonghoang' },
  M: { name: 'Niết Bàn Chỉ · Tâm Ma', who: 'Tâm Ma', wu: 0.78, dmg: 0.16, post: 30, pp: 32, reach: 640, lunge: 0, blk: false, par: true, per: '刺', arm: true, lane: 56, far: true, art: 'g_nbc' },
};
// chuỗi đòn: chữ cái = kiểu đòn; '~' sau chữ = nhử (giữ thế lâu hơn, đòn đến muộn); '!' = vung nhanh
function parse(s) { const out = []; for (const ch of s.replace(/ /g, '')) { if (MOVES[ch] && MOVES[ch].ex) { const sub = parse(MOVES[ch].ex); sub[0] = { ...sub[0], sig: ch }; out.push(...sub); } else if (MOVES[ch]) out.push({ k: ch, feint: false, fast: false, sig: /[A-Z]/.test(ch) ? ch : null }); else if (ch === '~' && out.length) out[out.length - 1].feint = true; else if (ch === '!' && out.length) out[out.length - 1].fast = true; } return out; }

// ---------- 11 đối thủ ----------
// type: kẻ địch gốc (ngoại hình, màu chiêu), sc: đài đấu, orbs: Mệnh Châu, def: hệ số sinh lực (thấp = trâu), pm: thế tối đa ×, guard: tỉ lệ thủ thế,
// dfl: số lần đỡ đòn rồi phản kích, dodge: tỉ lệ lách đòn, pd: khoảng cách ưa thích, spd: tốc độ, dmg: hệ số sát thương, gap: nghỉ giữa các chuỗi, ph: chuỗi đòn từng pha
export const MASTERS = [
  { id: 'phanuy', type: 'ar_phanuy', name: 'Phan Úy', title: 'Ngũ Hổ Đoạn Môn Đao', sc: 'dt', orbs: 2, def: 1.15, pm: 0.9, guard: 0.25, dfl: 4, dodge: 0.05, pd: 210, spd: 190, dmg: 0.8, gap: [1.3, 2.2],
    tip: 'Thầy dạy nhập môn: đòn chậm, rõ nhịp. Tập bấm F đúng lúc đao chạm người.', ph: [['nn', 'h', 'n~h', 'n'], ['nnh', 'hh', 'nnt', 'n~n', 'P']] },
  { id: 'ltt', type: 'ar_longtieuthien', name: 'Long Tiểu Thiên', title: 'Ma Diễm Chưởng', sc: 'dt', orbs: 2, def: 1.05, pm: 1, guard: 0.3, dfl: 4, dodge: 0.06, pd: 220, spd: 190, dmg: 0.9, gap: [1.1, 1.9],
    tip: 'Chưởng nặng, hay đập đất 震: thấy vòng đỏ thì lướt ra khỏi vùng.', ph: [['hh', 'nh', 'a', 'n~h'], ['hhn', 'ra', 'h~a', 'nnh', 'L']] },
  { id: 'ungtuan', type: 'ungtuan_b', name: 'Ứng Tuấn', title: 'Ứng gia khoái thủ', sc: 'dt', orbs: 2, def: 1, pm: 0.95, guard: 0.35, dfl: 3, dodge: 0.12, pd: 190, spd: 230, dmg: 0.85, gap: [0.8, 1.5],
    tip: 'Ra đòn rất nhanh, nhiều nhịp liền. Đừng tham đánh: đỡ hết chuỗi rồi mới phản.', ph: [['nnn', 'n!n!h', 'r', 'nn'], ['nnnt', 'sn', 'n!n!n!h', 'rn!n!', 'U']] },
  { id: 'tantamtu', type: 'ar_tantamtu', name: 'Tần Tâm Từ', title: 'Hoa Gian Kiếm', sc: 'nc', orbs: 2, def: 0.95, pm: 0.95, guard: 0.3, dfl: 3, dodge: 0.18, pd: 230, spd: 230, dmg: 0.9, gap: [0.9, 1.6],
    tip: 'Kiếm hay nhử: ánh chớp trắng mới là lúc đòn tới. Thấy 刺 thì lướt thẳng vào để Kiến Phá.', ph: [['nt', 'n~n~t', 'nnn!', 't'], ['tt', 'n!n!n!t', 's', 'n~t~', 'T']] },
  { id: 'vht', type: 'vuonghungthien_b', name: 'Vương Hùng Thiên', title: 'Thường Thắng Quyền', sc: 'nc', orbs: 2, def: 0.9, pm: 1.25, guard: 0.7, dfl: 2, dodge: 0.04, pd: 180, spd: 200, dmg: 1, gap: [1, 1.8],
    tip: 'Thủ cực chắc, đánh vào thủ thế hai lần là bị phản. Dồn thế bằng Hóa kình, đừng đập bừa.', ph: [['nnh', 'g', 'h~h', 'nn'], ['nng', 'hhh', 'a', 'n!g', 'V']] },
  { id: 'lamphong', type: 'lamphong_b', name: 'Quỷ vương Lâm Phong', title: 'Âm Phong Quỷ Trảo', sc: 'nc', orbs: 2, def: 0.9, pm: 1, guard: 0.3, dfl: 3, dodge: 0.2, pd: 300, spd: 220, dmg: 1.05, gap: [0.9, 1.6],
    tip: 'Đánh xa bằng khí kình, nhử rồi tóm. Áp sát, đừng đứng xa.', ph: [['rr', 'n~n~g', 'rt', 'nn'], ['rrr', 'gt', 'ss', 'n~g', 'r!r!r!', 'Q']] },
  { id: 'tranhoang', type: 'tranhoang_b', name: 'Trần Hoàng', title: 'Tu La Chiến Thần', sc: 'dt', orbs: 3, def: 0.85, pm: 1.15, guard: 0.4, dfl: 3, dodge: 0.08, pd: 200, spd: 220, dmg: 1.1, gap: [0.8, 1.4],
    tip: 'Ba Mệnh Châu. Quét và cầm nã liên tục: phải né, không đỡ được.', ph: [['nns', 'hg', 'sa', 'nnh'], ['nnnh', 's!s', 'ga', 'n~g', 'H'], ['n!n!n!n!h', 'sgs', 'aa', 'hgt', 'H']] },
  { id: 'dct', type: 'ar_diepcothon', name: 'Diệp Cô Thôn', title: 'Hậu Thiên cửu trọng', sc: 'nc', orbs: 3, def: 0.8, pm: 1.35, guard: 0.45, dfl: 3, dodge: 0.06, pd: 210, spd: 200, dmg: 1.15, gap: [1, 1.6],
    tip: 'Thế dày, trọng kích không ngắt được. Kiên nhẫn Hóa kình, tìm nhịp hở sau đòn nặng.', ph: [['hh', 'h~h', 'nah', 'nnh'], ['hhh', 'a h', 'h~t', 'n!n!h', 'D'], ['hhhh', 'aha', 'h~h~t', 'gh', 'D']] },
  { id: 'lpk', type: 'lyphuongkieu_b', name: 'Lí Phượng Kiều', title: 'Thất Tinh Quan Đạo', sc: 'dt', orbs: 3, def: 0.8, pm: 1.1, guard: 0.35, dfl: 3, dodge: 0.2, pd: 260, spd: 250, dmg: 1.15, gap: [0.7, 1.3],
    tip: 'Kiếm dài, chuỗi bảy nhát Thất Tinh. Đếm nhịp, giữ thế đừng để vỡ giữa chuỗi.', ph: [['nnnt', 'tt', 'n~n~n', 'r t'], ['nnnnnnt', 's t', 'n!n!t', 'r r t', 'K'], ['n!n!n!n!n!n!t', 'tst', 'n~t~t', 'rrs', 'K']] },
  { id: 'dhn', type: 'ar_duchongnhan', name: 'Dục Hồng Nhan', title: 'Tông chủ Ma Tình Tông', sc: 'nc', orbs: 3, def: 0.75, pm: 1.25, guard: 0.45, dfl: 2, dodge: 0.16, pd: 230, spd: 250, dmg: 1.2, gap: [0.6, 1.2],
    tip: 'Tông chủ: đủ mọi kiểu đòn, nhịp lệch, nhử liên tục. Kỳ thi cuối của võ đạo.', ph: [['n~n h', 'ts', 'gn', 'rr t'], ['n!n!h', 'n~t~', 'sga', 'h~h', 'N'], ['n!n!n!t', 'sgs', 'a n~n~t', 'r!r!g', 'h~h~h', 'N']] },
  { id: 'tamma', type: 'dq_tamma_base', name: 'Tâm Ma', title: 'Bóng tối của Tà Đế', sc: 'nc', orbs: 3, def: 0.7, pm: 1.3, guard: 0.5, dfl: 2, dodge: 0.22, pd: 220, spd: 270, dmg: 1.3, gap: [0.5, 1],
    tip: 'Chính ngươi, không dư một chiêu thừa. Chỉ mở khi đã hạ cả mười người.', ph: [['n!n!t', 'sg', 'h~a', 'r!n!n!'], ['n~n~n!t', 'gsg', 'aa', 'tt', 'M'], ['n!n!n!n!h', 'n~t~s', 'gag', 't!t!t', 'M']] },
  { id: 'vanphap', type: 'cuuthang_b', name: 'Vạn Pháp Võ Linh', title: 'Võ ý của mười một cao thủ hợp thành', sc: 'nc', orbs: 4, def: 0.65, pm: 1.4, guard: 0.5, dfl: 2, dodge: 0.2, pd: 230, spd: 270, dmg: 1.35, gap: [0.5, 0.95], boss: true,
    tip: 'Dùng mọi đòn và chiêu tủ của cả mười một người. Mỗi Mệnh Châu một bộ chiêu tủ, pha cuối dùng tất cả.',
    ph: [['PL', 'U', 'Tn', 'n~V', 'r P'], ['Q', 'H', 'D t', 'n!n!g', 'L r!'], ['K', 'N', 'M', 'Ts', 'Q a'], ['PLUTV', 'QHDKN', 'M', 'n!n!M', 'V~Q', 'NH', 'K t']] },
];
const MASTER_N = MASTERS.length;
// ngoại hình/màu chiêu từ kẻ địch gốc, nhưng bỏ hết AI cũ, thanh máu, nhãn cảnh giới
for (const m of MASTERS) {
  const src = m.id === 'tamma' ? { ...(ENEMIES.ar_phanuy || {}), char: 'tadiem', fx: { col: [170, 60, 255], kind: 'heavy' } } : m.id === 'vanphap' ? { ...(ENEMIES[m.type] || ENEMIES.ar_phanuy || {}), fx: { col: [255, 215, 120], kind: 'heavy' } } : ENEMIES[m.type];
  if (!src) continue; m.key = 'dq_' + m.id;
  if (!ENEMIES[m.key]) ENEMIES[m.key] = { ...src, name: m.name, boss: false, hp: 1, skills: [], phases: undefined, realm: null, still: false, yield: false, ranged: undefined };
}
// đài đấu
if (SCENES.dau_truong && !SCENES.cd_dq_dt) SCENES.cd_dq_dt = { ...SCENES.dau_truong, name: 'Võ Đạo Đài · Thiên Kiêu', portals: [], npcs: [], enemies: [], chests: [], hub: undefined };
if (SCENES.nguchi && !SCENES.cd_dq_nc) SCENES.cd_dq_nc = { ...SCENES.nguchi, name: 'Ngũ Chỉ Phong · Luận Kiếm Đài', portals: [], npcs: [], enemies: [], chests: [], hub: undefined,
  spawn: { ...SCENES.nguchi.spawn, start: [1196, 1300] }, spots: { ...(SCENES.nguchi.spots || {}) } };
const ARENA = { dt: { scene: 'cd_dq_dt', me: [1200, 1290], foe: [1200, 990] }, nc: { scene: 'cd_dq_nc', me: [1196, 1300], foe: [1196, 960] } };

// ---------- lưu phái ----------
export const STYLES = [
  { id: 'thietbich', name: 'Thiết Bích', col: '150,200,255', d: 'Hóa kình rộng hơn 35%, đỡ tốn ít thế, Hóa kình dồn thế mạnh hơn.', sp: 'Kim Chung Hộ Thể: 4 giây mọi đòn đỡ được tự Hóa kình, đòn nguy hiểm giảm nửa.',
    pw: 1.35, blk: 0.7, pp: 1.25, hit: 0.9, pdw: 1, cw: 1 },
  { id: 'luuvan', name: 'Lưu Vân', col: '160,255,210', d: 'Né hoàn mỹ dễ hơn, khoảng phản kích dài gấp rưỡi, lướt thêm bất hoại.', sp: 'Kinh Hồng Ảnh: hiện sau lưng địch, ba nhát liền, địch choáng.',
    pw: 1, blk: 1.15, pp: 1, hit: 1, pdw: 1.6, cw: 1.5 },
  { id: 'baquyen', name: 'Bá Quyền', col: '255,190,110', d: 'Mỗi đòn dồn thế mạnh hơn 35%, đánh vào thủ thế phá thế nhanh. Hóa kình hẹp hơn.', sp: 'Bá Vương Phá Sơn: một quyền phá thủ, dồn 45 thế.',
    pw: 0.85, blk: 1, pp: 1, hit: 1.35, pdw: 1, cw: 1, guardBreak: 1.6 },
  { id: 'tade', name: 'Tà Đế', col: '210,110,255', d: 'Càng ít máu đánh càng đau (tới +60%), bị đánh lại tích chiến ý gấp đôi rưỡi. Thế tối đa giảm 15%.', sp: 'Tà Đế Phong Thiên: 6 giây khóa hồi thế của địch, đòn dồn thế ×1.6, hút máu.',
    pw: 1, blk: 1, pp: 1, hit: 1, pdw: 1, cw: 1, pmax: 0.85, need: 4 },
];
const STY = id => STYLES.find(s => s.id === id) || STYLES[0];
// ---------- tâm đắc võ đạo (nâng bằng Võ ngộ, chỉ có tác dụng trong Đối Quyết) ----------
export const PERKS = [
  { id: 'hoakinh', name: 'Hóa Kình', d: lv => `Khoảng Hóa kình +${lv * 10}%` },
  { id: 'batdong', name: 'Bất Động', d: lv => `Thế tối đa +${lv * 15}%` },
  { id: 'phathe', name: 'Phá Thế', d: lv => `Dồn thế địch +${lv * 10}%` },
  { id: 'hoikhi', name: 'Hồi Khí', d: lv => `Hồi thế +${lv * 25}%` },
  { id: 'satY', name: 'Sát Ý', d: lv => `Chiến ý +${lv * 15}%` },
  { id: 'thanphap', name: 'Thân Pháp', d: lv => `Né hoàn mỹ +${lv * 0.04}s` },
  { id: 'kienpha', name: 'Kiến Phá', d: lv => `Kiến Phá dồn thế +${lv * 20}%` },
  { id: 'tuyetsat', name: 'Tuyệt Sát', d: lv => `Tuyệt sát hồi ${lv * 6}% khí huyết` },
];
const PERK_MAX = 3;
// ---------- thiên thời (thử thách trong ngày, thưởng +50%) ----------
const DAILY = [
  { id: 'cuongphong', name: 'Cuồng Phong', d: 'Đối thủ nhanh hơn 20%.' },
  { id: 'thietcot', name: 'Thiết Cốt', d: 'Thế đối thủ dày thêm 40%.' },
  { id: 'huyetchien', name: 'Huyết Chiến', d: 'Đòn trúng của cả hai bên đau gấp rưỡi.' },
  { id: 'vohinh', name: 'Vô Hình', d: 'Mất dấu cảnh báo 危: chỉ còn ánh chớp lúc ra đòn.' },
  { id: 'nhatmenh', name: 'Tam Mệnh', d: 'Trúng 3 đòn là thua.' },
];
const today = () => DAILY[Math.floor(Date.now() / 86400000) % DAILY.length];

export function dqState(st) {
  const S = st.dq = st.dq || {};
  S.won = S.won || {}; S.best = S.best || {}; S.rank = S.rank || {}; S.perks = S.perks || {};
  S.vn = S.vn || 0; S.style = S.style || 'thietbich'; S.sel = S.sel || 0; S.runs = S.runs || 0; S.parries = S.parries || 0;
  return S;
}
const perk = (S, id) => S.perks[id] || 0;
const unlocked = (S, i) => i === 0 || !!S.won[MASTERS[i - 1].id];
const styleOk = (S, s) => s.need == null || !!S.won[MASTERS[s.need].id];

// ---------- vào trận ----------
export function dqMode(st) {
  const S = dqState(st), m = MASTERS[clamp(S.sel, 0, MASTER_N - 1)], A = ARENA[m.sc] || ARENA.dt;
  return { id: 'dq', name: 'Võ Đạo Đối Quyết · ' + m.name, scene: A.scene, col: [255, 120, 90], desc: m.title };
}
export function initDQ(game, a) {
  const st = game.state, S = dqState(st), mi = clamp(S.sel, 0, MASTER_N - 1), m = MASTERS[mi], A = ARENA[m.sc] || ARENA.dt, sty = STY(S.style);
  const P = game.player; P.x = A.me[0]; P.y = A.me[1];
  const dl = S.daily ? today() : null, mod = id => dl && dl.id === id;
  const e = new Enemy(m.key, A.foe[0], A.foe[1], 'arena');
  e.realmL = null; e.st = 'dq_n'; e.t = 0; e.dir = 4; e.anim = 'walk'; e.frame = 0; e.animSpeed = 8; e.dq = true; e.dispName = m.name;
  e.maxHp = e.hp = 1e6;   // sinh lực thật nằm ở a.vit (đơn vị 0..100 mỗi Mệnh Châu)
  e.update = (dt, g) => foeUpdate(g, a, e, dt);
  e.hurt = (n, src, o = {}) => onFoeHurt(game, a, e, n, src, o);
  game.enemies.push(e);
  const pmK = (1 + 0.15 * perk(S, 'batdong')) * (sty.pmax || 1);
  Object.assign(a, { dq: true, m, mi, foe: e, sty, S, daily: dl, practice: !!S.practice,
    orbs: m.orbs, orb0: m.orbs, vit: 100, fp: 0, fpMax: 100 * m.pm * (mod('thietcot') ? 1.4 : 1), fpT: 9,
    pp: 0, ppMax: 100 * pmK, ppT: 9, pStun: 0, ci: 0,
    spdK: mod('cuongphong') ? 1.2 : 1, hitK: mod('huyetchien') ? 1.5 : 1, noWarn: mod('vohinh'), lives: mod('nhatmenh') ? 3 : 0,
    ph: 0, str: null, si: 0, mv: null, actT: 2.2, strafe: 1, strafeT: 0, guardUp: false, guardT: 0, defl: 0, deflT: 0, lastHit: -9,
    fPress: -9, fTimes: [], mashT: 0, dashAt: -9, dashV: null, lastDash: 0, cw: 0, spT: 0, sp: null, db: null, banner: null, hint: 0,
    st: { par: 0, blk: 0, pd: 0, kp: 0, hit: 0, db: 0, dmgOut: 0 }, hp0: P.hp, endT: 0, log: [] });
  a.banner = { s: `${m.name} · ${m.title}`, sub: `${m.orbs} Mệnh Châu${dl ? ' · Thiên thời: ' + dl.name : ''}${a.practice ? ' · Luyện tập' : ''}`, t: 2.6 };
  game.extras.push(overlayActor(game, a));
  bus.emit('music', 'boss');
}

// ---------- trúng đòn của Tạ Diệm ----------
function onFoeHurt(game, a, e, n, src, o) {
  if (a.phase !== 'fight' || e.dead || !src || !src.isPlayer) return;
  if (e.st === 'dq_broken' || a.db) return;
  const now = a.t, multi = now - a.lastHit < 0.09; a.lastHit = now;
  const skill = !o.projectile && src.sideT > 0 && !src.combo, kind = o.projectile ? 'proj' : skill ? 'skill' : 'basic';
  let vit = { basic: 2.8, skill: 5, proj: 2 }[kind], post = { basic: 4.5, skill: 8, proj: 4 }[kind];
  if (multi) { vit *= 0.35; post *= 0.35; }
  applyHit(game, a, e, { vit, post, kind, src, ang: Math.atan2(e.y - src.y, e.x - src.x) });
}
function applyHit(game, a, e, h) {
  const P = game.player, S = a.S, sty = a.sty, m = a.m;
  let { vit, post } = h;
  post *= sty.hit * (1 + 0.1 * perk(S, 'phathe'));
  if (a.sp === 'td' && a.spT > 0) { post *= 1.6; P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.02); }
  if (sty.id === 'tade') vit *= 1 + 0.6 * (1 - P.hp / P.maxHp);
  vit *= m.def * a.hitK;
  // khoảng phản kích (sau né hoàn mỹ / Kiến Phá / Hóa kình chốt chuỗi): đánh đau, dồn thế mạnh
  if (a.cw > 0) { post *= 2.2; vit *= 1.5; if (!h.quiet && Math.random() < 0.5) addText(e.x, e.y - 175, 'Phản kích!', '#ffd27a', 18); }
  const front = () => { const v = DIR(e.dir), dx = P.x - e.x, dy = P.y - e.y; return (v[0] * dx + v[1] * dy) / (Math.hypot(dx, dy) || 1) > -0.1; };
  // thủ thế: đòn đánh vào mặt trước bị gạt, chỉ dồn thế; đỡ đủ số lần thì phản kích
  if (!h.unblock && e.st === 'dq_n' && a.guardUp && a.cw <= 0 && front()) {
    a.fp += post * 0.55 * (sty.guardBreak || 1); a.pp += 4; a.ppT = 0; a.fpT = 0; a.defl++; a.deflT = 2.2;
    if (a.pp >= a.ppMax) { a.pp = a.ppMax * 0.4; a.pStun = 0.9; P.locked = true; addText(P.x, P.y - 180, 'Kiệt thế!', RED, 22); }
    sparks(e.x + Math.cos(h.ang + Math.PI) * 30, e.y - 60, h.ang + Math.PI, [190, 220, 255], 7, 420); bus.emit('sfx', 'parry');
    if (!h.quiet) addText(e.x, e.y - 160, 'Gạt!', '#bfe3ff', 17);
    if (a.defl >= m.dfl) { a.defl = 0; startString(game, a, e, true); }
    return checkBreak(game, a, e);
  }
  // lách đòn
  if (!h.unblock && e.st === 'dq_n' && a.cw <= 0 && h.kind !== 'proj' && Math.random() < m.dodge) {
    const ux = (e.x - P.x), uy = (e.y - P.y), l = Math.hypot(ux, uy) || 1; e.kx = ux / l * 520; e.ky = uy / l * 520; e.invuln = 0.3;
    addText(e.x, e.y - 150, 'Lách', '#d9f2ff', 15); addFx('mist', e.x, e.y - 30, { life: 0.3 }); return;
  }
  // đang vung đòn nhẹ: có thể bị ngắt
  if (e.st === 'dq_wu' && a.mv && !MOVES[a.mv.k].arm && Math.random() < 0.45) { interrupt(a, e, 0.45); addText(e.x, e.y - 170, 'Ngắt chiêu!', '#ffe7a8', 17); }
  else if (e.st === 'dq_wu') post *= 0.6;
  a.vit = Math.max(0, a.vit - vit); a.fp += post; a.fpT = 0; a.st.dmgOut += vit;
  // trúng đòn khi đang thong thả: dễ giơ thủ ngay (đánh bừa sẽ bị gạt)
  if (e.st === 'dq_n' && !h.unblock && Math.random() < Math.min(0.9, m.guard + 0.25)) { a.guardUp = true; a.strafeT = Math.max(a.strafeT, 1.2); }
  gainCI(a, h.kind === 'skill' ? 3 : 2);
  e.flash = 0.12; if (!h.quiet) hitFx(e, h.ang, [255, 220, 150]);
  if (!h.quiet) addText(e.x + (Math.random() - 0.5) * 30, e.y - 140, '-' + Math.max(1, Math.round(vit)), '#ffe28a', 18);
  checkBreak(game, a, e);
}
function gainCI(a, n) { a.ci = Math.min(100, a.ci + n * (1 + 0.15 * perk(a.S, 'satY'))); }
function interrupt(a, e, t) { e.st = 'dq_stag'; e.t = t; a.str = null; a.mv = null; e.anim = 'walk'; }
function checkBreak(game, a, e) {
  if (e.st === 'dq_broken' || a.db) return;
  if (a.fp >= a.fpMax || a.vit <= 0) {
    a.fp = a.fpMax; e.st = 'dq_broken'; e.t = 2.6; a.str = null; a.mv = null; a.guardUp = false; e.guardT = 0;
    addText(e.x, e.y - 190, a.vit <= 0 ? 'Kiệt lực!' : 'PHÁ THẾ!', RED, 30); fx.shake = Math.max(fx.shake, 10); bus.emit('sfx', 'crash');
    addFx('shock', e.x, e.y, { life: 0.5, R: 180, col: [255, 70, 60], world: true }); hitStop(140, 0.05);
  }
}
function hitStop(ms, k = 0.06) { globalThis.__timeScale = k; clearTimeout(hitStop._t); hitStop._t = setTimeout(() => { globalThis.__timeScale = 1; }, ms); }

// ---------- AI đối thủ ----------
function phaseOf(a) { const m = a.m; return m.ph[Math.min(m.ph.length - 1, a.orb0 - a.orbs)]; }
function startString(game, a, e, counter = false) {
  const list = phaseOf(a), s = parse(rnd(list)); if (!s.length) return;
  if (counter) s[0] = { ...s[0], fast: true, counter: true };
  a.str = s; a.si = 0; a.guardUp = false; e.guardT = 0;
  const mv = MOVES[s[0].k], P = game.player, d = Math.hypot(P.x - e.x, (P.y - e.y) * 1.3);
  if (!mv.far && !mv.aoe && d > mv.reach + mv.lunge * 0.7) { e.st = 'dq_close'; e.t = 1.4; }
  else beginMove(game, a, e);
  if (counter) addText(e.x, e.y - 175, 'Phản kích!', '#ff9a7a', 20);
}
function beginMove(game, a, e) {
  const tok = a.str[a.si], mv = MOVES[tok.k];
  let wu = mv.wu * (tok.fast ? 0.68 : 1) / a.spdK * (a.orb0 - a.orbs >= 2 ? 0.9 : 1);
  if (tok.feint) wu += 0.32 + Math.random() * 0.18;
  a.mv = { ...tok, wu, hold: tok.feint }; e.st = 'dq_wu'; e.t = wu; e.anim = 'attack'; e.frame = 0; e.animSpeed = 0;
  if (tok.sig) { const S0 = MOVES[tok.sig]; addText(e.x, e.y - 240, `【${S0.name}】`, '#ffd27a', 26); if (a.m.boss && S0.who) addText(e.x, e.y - 214, 'mượn chiêu ' + S0.who, '#efe2c0', 15); if (S0.art) pfx(S0.art, e.x, e.y - 60, { s: 0.8, speed: 1.4, alpha: 0.7, world: true }); fx.shake = Math.max(fx.shake, 4); }
  if (mv.per) { if (!a.noWarn) { addText(e.x, e.y - 205, `危 ${mv.per} ${mv.name}`, RED, 24); bus.emit('sfx', 'boss'); } }
  else windupFx(e, Math.min(0.6, wu));
}
function foeUpdate(game, a, e, dt) {
  const P = game.player;
  e.dk = game.scene && game.scene.def.depth ? game.scene.scaleAt(e.y) : 1;
  e.flash -= dt; if (e.invuln > 0) e.invuln -= dt; e.t -= dt;
  if (e.dead) { e.deadT = (e.deadT || 0) + dt; return; }
  if (a.phase !== 'fight' || a.db) { e.move(0, 0, 0, dt, game.scene); return; }
  const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy * 1.3) || 1, ux = dx / d, uy = dy / d, m = a.m, sp = m.spd * a.spdK;
  e.guardT = a.guardUp && e.st === 'dq_n' ? 0.3 : 0;
  // hồi thế: chậm khi sinh lực thấp, khóa khi Tà Đế Phong Thiên
  a.fpT += dt;
  if (a.fpT > 1.4 && e.st !== 'dq_broken' && !(a.sp === 'td' && a.spT > 0)) a.fp = Math.max(0, a.fp - dt * 11 * (0.3 + 0.7 * a.vit / 100) * (a.guardUp ? 1.6 : 1));
  if (a.deflT > 0 && (a.deflT -= dt) <= 0) a.defl = 0;
  switch (e.st) {
    case 'dq_n': {
      e.face(dx, dy, dt);
      if ((a.strafeT -= dt) <= 0) { a.strafe = Math.random() < 0.5 ? 1 : -1; a.strafeT = 0.7 + Math.random() * 1.3; a.guardUp = Math.random() < m.guard; }
      let mx = 0, my = 0;
      if (d > m.pd + 60) { mx += ux; my += uy; } else if (d < m.pd - 60) { mx -= ux * 0.8; my -= uy * 0.8; }
      mx += -uy * a.strafe * 0.7; my += ux * a.strafe * 0.7;
      e.move(mx, my, sp * (a.guardUp ? 0.4 : 0.6), dt, game.scene); e.anim = 'walk'; e.animSpeed = 8; e.stepAnim(dt);
      // Tạ Diệm uống đan / đứng xa: lao vào ép
      if (P.hp > a.hp0 + P.maxHp * 0.05) a.actT = Math.min(a.actT, 0.15);
      a.hp0 = P.hp;
      if ((a.actT -= dt) <= 0) { a.actT = m.gap[0] + Math.random() * (m.gap[1] - m.gap[0]); startString(game, a, e); }
      break;
    }
    case 'dq_close': {
      e.face(dx, dy, dt, true); e.move(ux, uy, sp * 1.7, dt, game.scene); e.anim = 'walk'; e.animSpeed = 14; e.stepAnim(dt);
      const mv = MOVES[a.str[a.si].k];
      if (d < mv.reach + mv.lunge * 0.5 || e.t <= 0) beginMove(game, a, e);
      break;
    }
    case 'dq_wu': {
      const mv = MOVES[a.mv.k], q = 1 - Math.max(0, e.t) / a.mv.wu;
      if (e.t > 0.17) e.face(dx, dy, dt, q < 0.5);   // khóa hướng ở nhịp cuối để còn né được
      e.frame = Math.min(3, Math.floor(q * 4));
      // lao tới trong nhịp cuối
      if (e.t < 0.14 && mv.lunge && d > 80) { const v = DIR(e.dir); e.move(v[0], v[1], mv.lunge / 0.14, dt, game.scene); }
      else e.move(0, 0, 0, dt, game.scene);
      if (e.t <= 0) strike(game, a, e);
      break;
    }
    case 'dq_gap': {
      e.move(0, 0, 0, dt, game.scene); e.face(dx, dy, dt);
      if (e.t <= 0) { if (a.str && a.si < a.str.length) beginMove(game, a, e); else { e.st = 'dq_rec'; e.t = 0.55 / a.spdK; e.anim = 'walk'; } }
      break;
    }
    case 'dq_rec': case 'dq_stag': {
      e.move(0, 0, 0, dt, game.scene); e.anim = 'walk'; e.frame = 0; e.animSpeed = 0;
      if (e.t <= 0) { e.st = 'dq_n'; a.str = null; a.mv = null; }
      break;
    }
    case 'dq_broken': {
      e.move(0, 0, 0, dt, game.scene); e.anim = 'walk'; e.frame = 0; e.animSpeed = 0;
      if (e.t <= 0) { e.st = 'dq_n'; a.fp = a.fpMax * 0.5; if (a.vit <= 0) a.vit = 12; e.invuln = 0.5; addText(e.x, e.y - 170, 'Hồi thế', '#bfe3ff', 18); a.actT = 0.3; }
      break;
    }
  }
}
const DIR = i => { const v = DIRV[i || 0], l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

// đòn của đối thủ chạm người: né → Hóa kình → đỡ → trúng
function strike(game, a, e) {
  const P = game.player, tok = a.mv, mv = MOVES[tok.k], S = a.S, sty = a.sty, v = DIR(e.dir), ang = Math.atan2(v[1], v[0]);
  a.si++; e.st = 'dq_gap'; e.t = a.si < a.str.length ? 0.16 / a.spdK : 0.05; e.anim = 'attack'; e.frame = 4;
  // hình ảnh đòn
  if (mv.art) { if (mv.lane) pfxDir(mv.art, e.x + v[0] * 60, e.y - 50, ang, { s: 1.2, speed: 1.5, world: true }); else pfx(mv.art, e.x + v[0] * (mv.aoe || mv.ring ? 0 : 50), e.y - 40, { s: mv.aoe || mv.ring ? 1.5 : 1.1, speed: 1.5, world: true }); }
  if (mv.aoe) { addFx('shock', e.x, e.y, { life: 0.55, R: mv.reach, col: e.d.fx ? e.d.fx.col : [255, 120, 60], world: true }); pfx('g_heavy', e.x, e.y - 20, { s: 1.4, world: true }); fx.shake = Math.max(fx.shake, 9); bus.emit('sfx', 'crash'); }
  else if (mv.lane) { pfxDir(mv.far ? 'g_dash' : 'g_slash', e.x + v[0] * 40, e.y - 50, ang, { s: mv.far ? 1.2 : 0.9, speed: 1.6, world: true }); strikeFx(e, e.x + v[0] * 50, e.y + v[1] * 34, ang, mv.reach * 0.6); bus.emit('sfx', mv.far ? 'qihit' : 'enemyswing'); }
  else { strikeFx(e, e.x + v[0] * 44, e.y + v[1] * 30, ang, mv.reach * (mv.ring ? 1.3 : 0.8)); bus.emit('sfx', 'enemyswing'); if (mv.ring) addFx('shock', e.x, e.y, { life: 0.35, R: mv.reach, col: [255, 90, 70], world: true }); }
  // trúng hay không (theo hình vùng đòn)
  const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy * 1.3);
  let inside;
  if (mv.aoe || mv.ring) inside = d < mv.reach;
  else if (mv.lane) { const along = dx * v[0] + dy * v[1], side = Math.abs(-dx * v[1] + dy * v[0]); inside = along > -30 && along < mv.reach && side < mv.lane; }
  else inside = d < mv.reach && (dx * v[0] + dy * v[1]) / (Math.hypot(dx, dy) || 1) > 0.15;
  if (!inside) return;
  const last = a.si >= a.str.length;
  // 1) né (bất hoại khi lướt)
  if (P.invuln > 0 && !a.db) {
    const perfW = 0.14 + 0.04 * perk(S, 'thanphap') + (sty.pdw > 1 ? 0.08 : 0), perfect = a.t - a.dashAt < perfW;
    if (perfect) {
      a.st.pd++;
      const dv = a.dashV, toward = dv && (dv[0] * -v[0] + dv[1] * -v[1]) > 0.35;
      if (mv.per === '刺' && toward) {   // KIẾN PHÁ: lướt thẳng vào mũi đâm
        a.st.kp++; a.fp += 34 * (1 + 0.2 * perk(S, 'kienpha')) * sty.hit; a.fpT = 0; gainCI(a, 20); interrupt(a, e, 0.9); a.cw = 0.9 * sty.cw;
        addText(P.x, P.y - 170, 'KIẾN PHÁ!', '#ffd27a', 28); pfx('crit', e.x, e.y - 60, { s: 1.4, world: true }); bus.emit('sfx', 'parry'); fx.shake = 8; hitStop(160, 0.05);
        return checkBreak(game, a, e);
      }
      gainCI(a, mv.per ? 12 : 6);
      if (mv.per) { a.cw = 1 * sty.cw; interrupt(a, e, 0.85 * sty.cw); addText(P.x, P.y - 160, 'Né hoàn mỹ!', '#9ff0e8', 22); hitStop(90, 0.08); }
      else addText(P.x, P.y - 150, 'Né!', '#d9f2ff', 17);
    } else addText(P.x, P.y - 150, 'Né', '#d9f2ff', 15);
    return;
  }
  const kim = a.sp === 'tb' && a.spT > 0;
  // 2) Hóa kình / đỡ (đòn đỡ được, hoặc đâm 刺 — chỉ Hóa kình được)
  if ((mv.blk || mv.par) && a.pStun <= 0) {
    let pw = 0.17 * sty.pw * (1 + 0.1 * perk(S, 'hoakinh'));
    if (a.mashT > 0) pw *= 0.4;
    const parried = mv.par && (kim || (a.t - a.fPress <= pw && a.fPress > -1));
    if (parried) {
      a.st.par++; S.parries++;
      a.fp += mv.pp * sty.pp * (1 + 0.1 * perk(S, 'phathe')) * (tok.counter ? 1.3 : 1); a.fpT = 0; a.pp += 3; a.ppT = 0; gainCI(a, mv.per ? 14 : 8);
      const hx = P.x - v[0] * 26, hy = P.y - 60; sparks(hx, hy, ang + Math.PI, [255, 220, 120], 14, 600); addFx('ring', P.x, P.y - 50, { color: '#ffe08a', life: 0.3 });
      addText(P.x, P.y - 160, mv.per ? 'Hóa kình · 刺!' : 'Hóa kình!', '#ffe08a', mv.heavy || mv.per ? 24 : 20); bus.emit('sfx', 'parry'); fx.shake = Math.max(fx.shake, mv.heavy ? 7 : 4); hitStop(mv.heavy || mv.per ? 110 : 60, 0.08);
      if (last && (mv.heavy || mv.per || tok.counter)) { interrupt(a, e, 0.7 * sty.cw); a.cw = 0.7 * sty.cw; addText(e.x, e.y - 175, 'Sơ hở!', '#ffd27a', 20); }
      return checkBreak(game, a, e);
    }
    if (mv.blk && (input.down('f') || input.down('6'))) {
      a.st.blk++; a.pp += mv.post * sty.blk * a.hitK * (mv.crush || 1); a.ppT = 0; gainCI(a, 2); if (mv.crush) addText(P.x, P.y - 172, 'Thế bị nghiền!', '#ffb08a', 16);
      sparks(P.x - v[0] * 26, P.y - 60, ang + Math.PI, [200, 220, 255], 8, 420); addText(P.x, P.y - 150, 'Thủ', '#ffe7a8', 16); bus.emit('sfx', 'parry');
      if (a.pp >= a.ppMax) guardBreak(game, a, e, mv, ang);
      return;
    }
  }
  // 3) trúng đòn
  takeHit(game, a, e, mv, ang, kim ? 0.5 : 1);
}
function guardBreak(game, a, e, mv, ang) {
  const P = game.player; a.pp = a.ppMax * 0.4; a.pStun = 1.1; P.locked = true;
  addText(P.x, P.y - 180, 'Vỡ thế!', RED, 26); fx.shake = 10; bus.emit('sfx', 'crash');
  takeHit(game, a, e, mv, ang, 0.5);
}
function takeHit(game, a, e, mv, ang, k) {
  const P = game.player, m = a.m;
  a.st.hit++;
  const dmg = P.maxHp * mv.dmg * m.dmg * a.hitK * k * (a.practice ? 0 : 1);
  if (dmg > 0) P.hurt(dmg, e, { stagger: 0.25 }); else addText(P.x, P.y - 130, 'Trúng (luyện tập)', '#ffb0a0', 16);
  hitFx(P, ang, e.d.fx ? e.d.fx.col : [255, 90, 80]); fx.shake = Math.max(fx.shake, mv.grab ? 12 : 6); bus.emit('sfx', 'hurt');
  a.pp += (mv.post || 18) * 0.5; a.ppT = 0;
  gainCI(a, a.sty.id === 'tade' ? 12 : 5);
  if (mv.grab) { a.pStun = Math.max(a.pStun, 0.7); P.locked = true; addText(P.x, P.y - 180, 'Bị khóa!', RED, 22); }
  if (a.pp >= a.ppMax) { a.pp = a.ppMax * 0.4; a.pStun = Math.max(a.pStun, 0.9); P.locked = true; addText(P.x, P.y - 200, 'Vỡ thế!', RED, 24); }
  if (a.lives && a.st.hit >= a.lives) finishDQ(game, 'dead');
}

// ---------- vòng cập nhật mỗi khung ----------
export function updateDQ(game, dt, a) {
  if (a.phase === 'end') return;
  const P = game.player, e = a.foe, S = a.S;
  if (a.banner && (a.banner.t -= dt) <= 0) a.banner = null;
  if (a.cw > 0) a.cw -= dt;
  if (a.spT > 0 && (a.spT -= dt) <= 0) a.sp = null;
  // khống chế Tạ Diệm khi vỡ thế / bị khóa
  if (a.pStun > 0) { a.pStun -= dt; if (a.pStun <= 0 && !a.db) P.locked = false; }
  // F: thời điểm bấm (Hóa kình) + chống bấm loạn
  if (input.hit('f') || input.hit('6')) {
    a.fTimes = a.fTimes.filter(t => a.t - t < 0.9); a.fTimes.push(a.t);
    if (a.fTimes.length >= 4 && a.mashT <= 0) { a.mashT = 1.2; if (!a.mashHint) { a.mashHint = 1; toast('Bấm F loạn: khoảng Hóa kình bị thu hẹp. Hãy canh nhịp!', false); } }
    a.fPress = a.t;
  }
  if (a.mashT > 0) a.mashT -= dt;
  // lướt: ghi thời điểm & hướng (để xét né hoàn mỹ / Kiến Phá)
  if ((P.dashT || 0) > a.lastDash + 0.01) { a.dashAt = a.t; a.dashV = P.dashV ? [...P.dashV] : null; if (a.sty.id === 'luuvan') P.invuln = Math.max(P.invuln || 0, (P.dashT || 0) + 0.16); }
  a.lastDash = P.dashT || 0;
  // hồi thế của Tạ Diệm: nhanh hơn khi giữ thủ
  a.ppT += dt;
  if (a.ppT > 0.8) a.pp = Math.max(0, a.pp - dt * 16 * (1 + 0.25 * perk(S, 'hoikhi')) * (input.down('f') ? 1.6 : 1));
  // sát chiêu
  if (input.hit('r') && a.ci >= 100 && !a.db && a.pStun <= 0) special(game, a, e);
  // Tuyệt sát
  if (e.st === 'dq_broken' && !e.dead && !a.db && a.pStun <= 0 && Math.hypot(P.x - e.x, P.y - e.y) < 230 && (input.hit('j') || input.hit('1') || input.hit('e'))) deathblow(game, a, e);
  if (a.db) stepDeathblow(game, a, e, dt);
  if (a.kh) stepLV(game, a, e, dt);
}

function special(game, a, e) {
  const P = game.player, sty = a.sty; a.ci = 0; a.st.sp = (a.st.sp || 0) + 1;
  bus.emit('sfx', 'soul'); fx.shake = 8;
  if (sty.id === 'thietbich') { a.sp = 'tb'; a.spT = 4; addText(P.x, P.y - 190, 'Kim Chung Hộ Thể!', '#9fd0ff', 26); pfx('tqcs', P.x, P.y - 50, { s: 1.4, speed: 1.2, fb: 'g_shield', fbS: 1 }); }
  else if (sty.id === 'tade') { a.sp = 'td'; a.spT = 6; addText(P.x, P.y - 190, 'Tà Đế Phong Thiên!', '#d6a0ff', 26); addFx('shock', P.x, P.y, { life: 0.7, R: 260, col: [190, 90, 255], world: true }); }
  else if (sty.id === 'luuvan') {
    const v = DIR(e.dir); P.x = e.x - v[0] * 80; P.y = e.y - v[1] * 60; game.scene.collide(P); P.invuln = 1.2; P.face(e.x - P.x, e.y - P.y, 0, true);
    addText(P.x, P.y - 190, 'Kinh Hồng Ảnh!', '#a0ffd8', 26); addFx('mist', P.x, P.y - 40, { life: 0.5 });
    a.kh = { n: 3, t: 0.05 };
  } else {
    addText(P.x, P.y - 190, 'Bá Vương Phá Sơn!', '#ffc070', 26);
    setTimeout(() => { if (a.phase !== 'fight' || e.dead) return; if (Math.hypot(P.x - e.x, P.y - e.y) < 260) {
      if (e.st === 'dq_wu' && a.mv && !MOVES[a.mv.k].per) interrupt(a, e, 0.8);
      applyHit(game, a, e, { vit: 12, post: 45, kind: 'skill', unblock: true, ang: Math.atan2(e.y - P.y, e.x - P.x) }); pfx('g_heavy', e.x, e.y - 30, { s: 1.6, world: true }); fx.shake = 14; bus.emit('sfx', 'crash'); } else addText(P.x, P.y - 150, 'Hụt', DIM, 18); }, 260);
  }
}
function stepLV(game, a, e, dt) {
  if ((a.kh.t -= dt) > 0) return;
  if (a.phase !== 'fight' || e.dead || e.st === 'dq_broken') { a.kh = null; return; }
  applyHit(game, a, e, { vit: 5, post: 14, kind: 'skill', unblock: true, ang: Math.atan2(e.y - game.player.y, e.x - game.player.x) });
  pfxDir('g_slash', e.x, e.y - 50, Math.random() * 6.28, { s: 0.9, speed: 1.8, world: true }); bus.emit('sfx', 'swing');
  if (--a.kh.n <= 0) { a.kh = null; if (e.st !== 'dq_broken') interrupt(a, e, 1); }
  else a.kh.t = 0.14;
}

function deathblow(game, a, e) {
  const P = game.player; a.db = { t: 0.75, hit: false }; P.locked = true; P.invuln = 2;
  const dx = P.x - e.x, dy = P.y - e.y, l = Math.hypot(dx, dy) || 1; P.x = e.x + dx / l * 70; P.y = e.y + dy / l * 50; game.scene.collide(P);
  P.face(e.x - P.x, e.y - P.y, 0, true); e.face(P.x - e.x, P.y - e.y, 0, true);
  globalThis.__timeScale = 0.4; clearTimeout(hitStop._t); hitStop._t = setTimeout(() => { globalThis.__timeScale = 1; }, 520);
  addFx('mist', P.x, P.y - 40, { life: 0.4 }); bus.emit('sfx', 'dash');
}
function stepDeathblow(game, a, e, dt) {
  const P = game.player, db = a.db; db.t -= dt;
  if (!db.hit && db.t < 0.45) {
    db.hit = true; a.st.db++; a.orbs--; a.vit = 100; a.fp = 0; a.str = null; a.mv = null;
    addText(e.x, e.y - 200, 'TUYỆT SÁT!', '#ff4a3a', 34); fx.shake = 16; bus.emit('sfx', 'crash');
    pfx('crit', e.x, e.y - 60, { s: 2, speed: 1.2, world: true }); addFx('shock', e.x, e.y, { life: 0.7, R: 240, col: [255, 60, 50], world: true });
    for (let i = 0; i < 18; i++) particle(e.x, e.y - 70, { vx: (Math.random() - 0.5) * 600, vy: -Math.random() * 500, g: 900, life: 0.8, size: 5, col: [200, 20, 30] });
    const heal = 0.06 * perk(a.S, 'tuyetsat'); if (heal) { P.hp = Math.min(P.maxHp, P.hp + P.maxHp * heal); addText(P.x, P.y - 150, '+' + Math.round(heal * 100) + '% khí huyết', OK, 17); }
    if (a.orbs <= 0) { e.dead = true; e.deadT = 0; e.anim = 'fall'; e.hp = 0; e.st = 'dq_dead'; }
  }
  if (db.t <= 0) {
    a.db = null; P.locked = false; P.invuln = 0.4;
    if (e.dead) { a.endT = 1.6; }
    else { e.st = 'dq_rec'; e.t = 1.5; e.invuln = 1.6; a.actT = 0.6; a.guardUp = false;
      const pn = a.orb0 - a.orbs + 1; a.banner = { s: a.m.boss ? `Pha ${pn} · ${a.orbs === 1 ? 'Vạn Pháp quy nhất' : 'đổi bộ chiêu tủ'}` : `Pha ${pn} · ${a.m.name} nổi giận`, sub: `Còn ${a.orbs} Mệnh Châu · đòn nhanh hơn, chuỗi mới`, t: 2.2 };
      bus.emit('sfx', 'soul'); addFx('shock', e.x, e.y, { life: 0.8, R: 300, col: [255, 120, 60], world: true }); }
  }
}

// chedo gọi mỗi khung, kể cả để đếm lúc thắng
export function tickDQ(game, dt, a) {
  updateDQ(game, dt, a);
  if (a.endT > 0 && (a.endT -= dt) <= 0) finishDQ(game, 'win');
}

// ---------- kết thúc ----------
export function finishDQ(game, why) {
  const a = game.arena; if (!a || a.phase === 'end') return;
  const st = game.state, S = a.S, m = a.m, P = game.player; a.phase = 'end'; a.why = why; a.win = why === 'win';
  globalThis.__timeScale = 1; P.locked = false; S.runs++;
  const par = 60 + 30 * m.orbs, h = a.st.hit;
  a.rank = !a.win ? '-' : h <= 1 && a.t <= par ? 'S' : h <= 3 ? 'A' : h <= 7 ? 'B' : 'C';
  a.rw = { vn: 0, pts: 0, stone: 0, first: false };
  if (!a.practice) {
    const first = a.win && !S.won[m.id], dk = a.daily ? 1.5 : 1;
    if (a.win) {
      a.rw.first = first; S.won[m.id] = (S.won[m.id] || 0) + 1;
      a.rw.vn = Math.ceil((first ? 3 + m.orbs : 1 + (a.rank === 'S' ? 1 : 0)) * dk);
      a.rw.pts = Math.round((first ? 0.4 + 0.12 * a.mi : 0.06 + 0.02 * a.mi) * dk * 100) / 100;
      a.rw.stone = Math.ceil((first ? 20 + 8 * a.mi : 4 + a.mi) * dk);
      const RK = { S: 4, A: 3, B: 2, C: 1 }; if (!S.rank[m.id] || RK[a.rank] > RK[S.rank[m.id]]) S.rank[m.id] = a.rank;
      if (!S.best[m.id] || a.t < S.best[m.id]) { a.newBest = true; S.best[m.id] = Math.round(a.t * 10) / 10; }
    } else if (a.st.par >= 10 && !a.ngo) { a.rw.vn = 1; a.rw.ngo = true; }   // thua mà Hóa kình nhiều: vẫn ngộ ra một chút
    S.vn += a.rw.vn; st.points = Math.round((st.points + a.rw.pts) * 1000) / 1000; if (st.eq) st.eq.stone += a.rw.stone;
  }
  bus.emit('sfx', a.win ? 'victory' : 'hurt'); save(st);
}

// ---------- vẽ trong thế giới (dấu cảnh báo, ánh chớp, phá thế) ----------
function overlayActor(game, a) { return { x: 0, y: 0, noDepth: true, get sortY() { return 1e9; }, draw(ctx) {
  const e = a.foe; if (!e || e.dead || a.phase === 'end') return;
  const now = performance.now() / 1000, sc = e.scale || 1, hy = e.y - 175 * sc;
  ctx.save();
  if (e.st === 'dq_wu' && a.mv) {
    const mv = MOVES[a.mv.k], q = clamp(1 - Math.max(0, e.t) / a.mv.wu, 0, 1), v = DIR(e.dir);
    // vùng đòn nguy hiểm
    if (mv.per && !a.noWarn) {
      ctx.globalAlpha = 0.25 + 0.35 * q; ctx.fillStyle = 'rgba(255,40,30,0.5)'; ctx.strokeStyle = 'rgba(255,80,60,0.95)'; ctx.lineWidth = 3;
      if (mv.aoe || mv.ring) { ctx.beginPath(); ctx.ellipse(e.x, e.y, mv.reach, mv.reach / 1.3, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(e.x, e.y, mv.reach * q, mv.reach * q / 1.3, 0, 0, 7); ctx.fill(); }
      else if (mv.lane) { ctx.save(); ctx.translate(e.x, e.y); ctx.scale(1, 1 / 1.3); ctx.rotate(Math.atan2(v[1] * 1.3, v[0])); ctx.strokeRect(0, -mv.lane, mv.reach, mv.lane * 2); ctx.fillRect(0, -mv.lane, mv.reach * q, mv.lane * 2); ctx.restore(); }
      else { ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.arc(e.x, e.y, mv.reach, Math.atan2(v[1], v[0]) - 0.9, Math.atan2(v[1], v[0]) + 0.9); ctx.closePath(); ctx.stroke(); }
      ctx.globalAlpha = 1;
      // dấu 危 + ký hiệu kiểu đòn
      const s = 26 * (1 + 0.12 * Math.max(0, Math.sin(now * 16)));
      ctx.fillStyle = 'rgba(150,10,20,0.92)'; ctx.strokeStyle = '#ffd08a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(e.x, hy - s * 1.2); ctx.lineTo(e.x + s, hy); ctx.lineTo(e.x, hy + s * 1.2); ctx.lineTo(e.x - s, hy); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.font = `bold 24px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff0dc'; ctx.fillText('危', e.x, hy + 8);
      ctx.font = `bold 18px ${FONT}`; ctx.fillStyle = '#ffb08a'; ctx.fillText(mv.per + ' ' + mv.name, e.x, hy + 50);
    } else if (!mv.per) {
      // tụ lực: vòng vàng thu nhỏ dần
      ctx.strokeStyle = `rgba(255,220,140,${0.25 + 0.4 * q})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(e.x, e.y - 60 * sc, 30 + 50 * (1 - q), 30 + 50 * (1 - q), 0, 0, 7); ctx.stroke();
    }
    // ánh chớp trắng: đúng lúc này đòn chạm người (canh Hóa kình / né)
    if (e.t < 0.13) { const k = 1 - e.t / 0.13, gx = e.x + v[0] * 34, gy = e.y - 70 * sc;
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = mv.per ? `rgba(255,90,70,${0.9 * k})` : `rgba(255,255,255,${0.95 * k})`;
      ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 30 * (0.6 + k * 0.6), t = i * Math.PI / 4 + now; ctx.lineTo(gx + Math.cos(t) * r, gy + Math.sin(t) * r); } ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  }
  if ((e.st === 'dq_stag' || e.st === 'dq_rec') && a.cw > 0) { ctx.font = `bold 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = `rgba(255,215,120,${0.6 + 0.4 * Math.sin(now * 12)})`; ctx.fillText('破', e.x, hy); }
  if (e.st === 'dq_broken') {
    const k = 0.7 + 0.3 * Math.sin(now * 10);
    ctx.fillStyle = `rgba(200,10,20,${0.85 * k})`; ctx.beginPath(); ctx.arc(e.x, hy, 24, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffd0a0'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = `bold 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('殺', e.x, hy + 9);
    const P = game.player, near = Math.hypot(P.x - e.x, P.y - e.y) < 230;
    ctx.font = `bold 17px ${FONT}`; ctx.fillStyle = near ? '#ffe08a' : '#ffb0a0'; ctx.fillText(near ? 'J · TUYỆT SÁT' : 'Lại gần để Tuyệt sát', e.x, hy + 52);
    ctx.strokeStyle = 'rgba(255,60,50,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, hy, 32, -Math.PI / 2, -Math.PI / 2 + Math.max(0, e.t) / 2.6 * 6.283); ctx.stroke();
  }
  if (a.sp === 'tb' && a.spT > 0) { const P = game.player; ctx.strokeStyle = `rgba(160,210,255,${0.5 + 0.3 * Math.sin(now * 8)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(P.x, P.y - 60, 62, 86, 0, 0, 7); ctx.stroke(); }
  if (a.sp === 'td' && a.spT > 0 && Math.random() < 0.5) { const P = game.player; particle(P.x + (Math.random() - 0.5) * 60, P.y - Math.random() * 120, { vx: 0, vy: -80, g: -20, life: 0.6, size: 5, col: [190, 90, 255], shape: 'ember' }); }
  ctx.restore();
} }; }

// ---------- HUD ----------
function bar(ctx, x, y, w, h, k, col, bg = 'rgba(10,6,6,0.82)') { ctx.fillStyle = bg; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(k, 0, 1), h); }
// thanh thế: lấp từ giữa ra hai bên, gần đầy thì đỏ
function postureBar(ctx, cx, y, w, k, h = 9) {
  ctx.fillStyle = 'rgba(10,6,6,0.82)'; ctx.fillRect(cx - w / 2 - 2, y - 2, w + 4, h + 4);
  const c = k > 0.8 ? '255,80,50' : k > 0.5 ? '255,170,60' : '255,220,120', hw = w / 2 * clamp(k, 0, 1);
  const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, `rgba(${c},0.95)`); g.addColorStop(0.5, `rgba(255,250,220,1)`); g.addColorStop(1, `rgba(${c},0.95)`);
  ctx.fillStyle = g; ctx.fillRect(cx - hw, y, hw * 2, h); ctx.fillStyle = 'rgba(255,240,200,0.9)'; ctx.fillRect(cx - 1, y - 3, 2, h + 6);
}
export function drawDQHud(ctx, game) {
  const a = game.arena, P = game.player; if (!a || !a.dq) return;
  if (a.phase === 'end') return drawEnd(ctx, game, a);
  const m = a.m, e = a.foe, cx = W / 2;
  // đối thủ: tên, Mệnh Châu, sinh lực, thế
  text(ctx, `${m.name} · ${m.title}`, cx, 30, 18, INK, { align: 'center', bold: true });
  for (let i = 0; i < a.orb0; i++) { const ox = cx + 178 + i * 21, alive = i < a.orbs; ctx.fillStyle = alive ? '#d8202a' : 'rgba(60,40,40,0.8)'; ctx.beginPath(); ctx.arc(ox, 46, 8, 0, 7); ctx.fill(); ctx.strokeStyle = alive ? '#ffc08a' : '#6a5a50'; ctx.lineWidth = 1.5; ctx.stroke(); }
  bar(ctx, cx - 160, 40, 320, 10, a.vit / 100, '#c8303a');
  postureBar(ctx, cx, 58, 320, a.fp / a.fpMax);
  if (a.guardUp && e.st === 'dq_n') text(ctx, '◆ Thủ thế', cx + 170, 68, 12, '#bfe3ff', { bold: true });
  if (a.daily) text(ctx, `Thiên thời · ${a.daily.name}`, cx - 170, 68, 11, '#ffcf7a', { align: 'right' });
  if (a.practice) text(ctx, 'Luyện tập', cx - 170, a.daily ? 84 : 68, 12, '#9fe6ff', { bold: true, align: 'right' });
  // Tạ Diệm: thế + chiến ý
  const by = H - 200;
  text(ctx, 'Thế', cx - 196, by + 9, 12, DIM, { bold: true, align: 'right' });
  postureBar(ctx, cx, by, 360, a.pp / a.ppMax, 10);
  if (a.pStun > 0) text(ctx, 'VỠ THẾ', cx, by - 8, 14, RED, { align: 'center', bold: true });
  const ccx = cx + 230, ccy = by + 4, ready = a.ci >= 100, now = performance.now() / 1000;
  ctx.fillStyle = 'rgba(10,6,6,0.8)'; ctx.beginPath(); ctx.arc(ccx, ccy, 20, 0, 7); ctx.fill();
  ctx.strokeStyle = ready ? `rgba(${a.sty.col},${0.7 + 0.3 * Math.sin(now * 8)})` : `rgba(${a.sty.col},0.85)`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ccx, ccy, 17, -Math.PI / 2, -Math.PI / 2 + a.ci / 100 * 6.283); ctx.stroke();
  text(ctx, ready ? 'R' : Math.floor(a.ci) + '', ccx, ccy + 5, ready ? 16 : 11, ready ? '#fff' : INK, { align: 'center', bold: true });
  text(ctx, `Chiến ý · ${a.sty.name}`, ccx + 28, ccy + 5, 12, `rgb(${a.sty.col})`, { bold: true });
  if (a.spT > 0) text(ctx, `${a.sp === 'tb' ? 'Kim Chung' : 'Phong Thiên'} ${a.spT.toFixed(1)}s`, ccx + 28, ccy + 21, 11, '#fff2c8');
  if (a.cw > 0) text(ctx, 'PHẢN KÍCH', cx, by - 24, 16, '#ffd27a', { align: 'center', bold: true });
  if (a.lives) text(ctx, `Tam Mệnh: còn ${Math.max(0, a.lives - a.st.hit)}`, cx - 200, by - 8, 12, BAD, { bold: true, align: 'right' });
  // chỉ dẫn phím (luôn có ở đối thủ đầu, các trận sau mờ dần)
  const tipA = a.mi === 0 || a.t < 8 ? 1 : 0;
  if (tipA) { text(ctx, 'F giữ: Thủ · F đúng ánh chớp: Hóa kình · Space: Né (危刺 lướt thẳng vào: Kiến Phá) · J: đánh / Tuyệt sát · R: sát chiêu', cx, by + 52, 13, '#efe2c0', { align: 'center', max: W - 360 }); }
  text(ctx, `${Math.floor(a.t / 60)}:${String(Math.floor(a.t % 60)).padStart(2, '0')} · Hóa kình ${a.st.par} · Né hoàn mỹ ${a.st.pd} · Trúng ${a.st.hit}`, cx, by + 32, 12, GOLD, { align: 'center', bold: true });
  button(ctx, 'Bỏ cuộc', W - 130, H - 46, 116, 30, () => finishDQ(game, 'quit'), { size: 12 });
  if (a.banner) { const k = Math.min(1, a.banner.t * 2); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, H / 2 - 120, W, 92);
    text(ctx, a.banner.s, cx, H / 2 - 72, 32, '#ffd27a', { align: 'center', bold: true }); text(ctx, a.banner.sub, cx, H / 2 - 42, 15, INK, { align: 'center' }); ctx.globalAlpha = 1; }
}
function drawEnd(ctx, game, a) {
  ctx.fillStyle = 'rgba(8,5,6,0.76)'; ctx.fillRect(0, 0, W, H);
  const cx = W / 2, m = a.m, S = a.S, x = cx - 330, y = 110, w = 660, h = 470;
  ctx.fillStyle = 'rgba(32,22,18,0.95)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = a.win ? '#ffd27a' : '#c86a5a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, a.win ? `Thắng · ${m.name}` : a.why === 'quit' ? 'Bỏ cuộc' : `Bại dưới tay ${m.name}`, cx, y + 52, 30, a.win ? '#ffd27a' : '#ff9a8a', { align: 'center', bold: true });
  if (a.win) { const rc = { S: '#ffd27a', A: '#9ff0a0', B: '#9fd0ff', C: '#d0c0b0' }[a.rank]; text(ctx, a.rank, cx + 250, y + 70, 64, rc, { align: 'center', bold: true }); text(ctx, 'Hạng', cx + 250, y + 92, 12, DIM, { align: 'center' }); }
  const rows = [
    ['Thời gian', `${Math.floor(a.t / 60)}:${String(Math.floor(a.t % 60)).padStart(2, '0')}${a.newBest ? '  · kỉ lục mới' : ''}`],
    ['Mệnh Châu phá', `${a.orb0 - Math.max(0, a.orbs)} / ${a.orb0}`],
    ['Hóa kình', a.st.par], ['Đỡ', a.st.blk], ['Né hoàn mỹ', a.st.pd], ['Kiến Phá', a.st.kp], ['Tuyệt sát', a.st.db], ['Trúng đòn', a.st.hit],
  ];
  rows.forEach(([k, v], i) => { text(ctx, k, x + 60, y + 104 + i * 26, 15, DIM); text(ctx, String(v), x + 300, y + 104 + i * 26, 15, INK, { bold: true }); });
  const ry = y + 330;
  if (a.practice) text(ctx, 'Luyện tập: không có thưởng.', cx, ry, 15, '#9fe6ff', { align: 'center' });
  else if (a.rw.vn || a.rw.pts || a.rw.stone) text(ctx, `${a.rw.first ? 'Lần đầu hạ · ' : ''}Võ ngộ +${a.rw.vn}${a.rw.pts ? ` · Nguyên điểm +${a.rw.pts}` : ''}${a.rw.stone ? ` · Đá cường hóa +${a.rw.stone}` : ''}${a.rw.ngo ? ' (Hóa kình nhiều, vẫn có sở ngộ)' : ''}`, cx, ry, 15, OK, { align: 'center', bold: true, max: w - 40 });
  else text(ctx, 'Không có thưởng. Hóa kình từ 10 lần trở lên thì thua vẫn được Võ ngộ.', cx, ry, 13, DIM, { align: 'center' });
  if (a.win && a.mi + 1 < MASTER_N && a.rw.first) text(ctx, `Mở khóa: ${MASTERS[a.mi + 1].name}${a.mi === 3 ? ' · lưu phái Tà Đế' : ''}`, cx, ry + 26, 14, '#ffd27a', { align: 'center', bold: true });
  const leave = () => globalThis.__leaveArena && globalThis.__leaveArena(game);
  button(ctx, 'Rời', cx - 310, y + h - 72, 190, 44, leave, { primary: true, size: 16 });
  button(ctx, 'Đấu lại', cx - 95, y + h - 72, 190, 44, () => { leave(); globalThis.__startCD && globalThis.__startCD(game, 'dq'); }, { size: 16 });
  if (a.win && a.mi + 1 < MASTER_N) button(ctx, `Tiếp: ${MASTERS[a.mi + 1].name}`, cx + 120, y + h - 72, 190, 44, () => { S.sel = a.mi + 1; leave(); globalThis.__startCD && globalThis.__startCD(game, 'dq'); }, { size: 14 });
}

// ---------- bảng Võ Đạo Đường (tab Thiên Kiêu) ----------
export function drawDQPanel(ctx, game, x0, y0) {
  const st = game.state, S = dqState(st);
  text(ctx, 'Đối Quyết', x0, y0 + 14, 22, '#ff9a7a', { bold: true });
  text(ctx, `Đã hạ ${Object.keys(S.won).length}/${MASTER_N}  ·  Tổng Hóa kình ${S.parries}`, x0 + 316, y0 + 214, 11, GOLD, { bold: true });
  // cột trái: thang đối thủ
  MASTERS.forEach((m, i) => { const y = y0 + 28 + i * 30, ok = unlocked(S, i), sel = S.sel === i;
    ctx.fillStyle = sel ? 'rgba(80,36,28,0.9)' : m.boss ? 'rgba(60,44,16,0.8)' : 'rgba(30,24,18,0.75)'; ctx.beginPath(); ctx.roundRect(x0, y, 300, 27, 6); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ff9a7a'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, `${m.boss ? '★' : i + 1 + '.'} ${ok ? m.name : '???'}`, x0 + 10, y + 19, 14, ok ? INK : '#6f6458', { bold: sel, max: 150 });
    text(ctx, '●'.repeat(m.orbs), x0 + 172, y + 19, 11, '#d8202a');
    if (S.won[m.id]) text(ctx, S.best[m.id] ? `${S.rank[m.id] || ''} · ${S.best[m.id]}s` : 'đã hạ', x0 + 292, y + 19, 12, '#ffd27a', { align: 'right', bold: true });
    else if (!ok) text(ctx, 'khóa', x0 + 292, y + 19, 11, '#6f6458', { align: 'right' });
    if (ok) ui.buttons.push({ x: x0, y, w: 300, h: 27, onClick: () => { S.sel = i; save(st); } });
  });
  // giữa: chi tiết đối thủ
  const m = MASTERS[S.sel] || MASTERS[0], mx = x0 + 316, open = unlocked(S, S.sel);
  text(ctx, open ? m.name : '???', mx, y0 + 50, 20, '#ffd27a', { bold: true, max: 270 });
  text(ctx, open ? m.title : `Hạ ${MASTERS[Math.max(0, S.sel - 1)].name} để mở`, mx, y0 + 70, 13, DIM, { max: 270 });
  text(ctx, `${m.orbs} Mệnh Châu · đài: ${m.sc === 'nc' ? 'Luận Kiếm Đài' : 'Võ Đạo Đài'}`, mx, y0 + 92, 12, INK);
  const all = m.ph.flat().join('').replace(/[~! ]/g, ''), kinds = [...new Set(all.replace(/[A-Z]/g, ''))].map(k => MOVES[k]), sigs = [...new Set(all.replace(/[a-z]/g, ''))].map(k => MOVES[k]);
  text(ctx, 'Đòn: ' + kinds.map(v => v.per ? `${v.per}${v.name}` : v.name).join(', '), mx, y0 + 108, 12, '#ffb08a', { max: 270 });
  if (open && sigs.length) text(ctx, 'Chiêu tủ: ' + (sigs.length > 2 ? `đủ ${sigs.length} chiêu tủ của mười một cao thủ` : sigs.map(v => v.name).join(', ')), mx, y0 + 124, 11, '#ffd27a', { max: 270 });
  text(ctx, `Thủ ${Math.round(m.guard * 100)}% · lách ${Math.round(m.dodge * 100)}% · thế ×${m.pm} · lực ×${m.dmg}`, mx, y0 + 140, 12, INK, { max: 270 });
  if (open) wrap(ctx, m.tip, mx, y0 + 158, 270, 15, 12, '#efe2c0');
  text(ctx, 'Lưu phái', mx, y0 + 228, 14, INK, { bold: true });
  STYLES.forEach((s, i) => { const bx = mx + (i % 2) * 136, by = y0 + 236 + Math.floor(i / 2) * 36, ok = styleOk(S, s);
    button(ctx, ok ? s.name : `${s.name} (khóa)`, bx, by, 130, 30, () => { if (ok) { S.style = s.id; save(st); } else toast(`Hạ ${MASTERS[s.need].name} để mở ${s.name}.`, false); }, { primary: S.style === s.id, size: 12, col: `rgb(${s.col})` }); });
  const sy = STY(S.style); wrap(ctx, sy.d, mx, y0 + 322, 270, 15, 11, INK); wrap(ctx, 'Sát chiêu: ' + sy.sp, mx, y0 + 354, 270, 15, 11, `rgb(${sy.col})`);
  // phải: tâm đắc võ đạo
  const px = x0 + 600; text(ctx, `Tâm đắc võ đạo · Võ ngộ ${S.vn}`, px, y0 + 50, 14, '#ffd27a', { bold: true });
  PERKS.forEach((p, i) => { const y = y0 + 60 + i * 34, lv = perk(S, p.id), c = lv + 1;
    ctx.fillStyle = 'rgba(30,24,18,0.75)'; ctx.beginPath(); ctx.roundRect(px, y, 300, 30, 6); ctx.fill();
    text(ctx, `${p.name} ${'◆'.repeat(lv)}${'◇'.repeat(PERK_MAX - lv)}`, px + 8, y + 13, 12, lv ? '#ffd27a' : INK, { bold: true });
    text(ctx, p.d(Math.max(1, lv)), px + 8, y + 26, 10, DIM, { max: 210 });
    if (lv < PERK_MAX) button(ctx, `+ (${c})`, px + 236, y + 3, 58, 24, () => { if (S.vn >= c) { S.vn -= c; S.perks[p.id] = lv + 1; save(st); bus.emit('sfx', 'upgrade'); } else toast('Chưa đủ Võ ngộ.', false); }, { size: 11, disabled: S.vn < c });
  });
  const dl = today();
  button(ctx, S.daily ? `✓ Thiên thời: ${dl.name}` : `Thiên thời: ${dl.name}`, px, y0 + 336, 300, 28, () => { S.daily = !S.daily; save(st); }, { size: 12, primary: !!S.daily, col: '#ffcf7a' });
  text(ctx, dl.d + ' Thưởng +50%.', px, y0 + 378, 11, DIM, { max: 300 });
  button(ctx, S.practice ? '✓ Luyện tập (không mất máu, không thưởng)' : 'Luyện tập (không mất máu, không thưởng)', px, y0 + 386, 300, 26, () => { S.practice = !S.practice; save(st); }, { size: 11, primary: !!S.practice });
  const can = !game.cutscene && !ui.dialog && !game.duel && !game.arena && !game.pocket && game.mode === 'play' && !game.player.dead && !game.player.locked && !game.enemies.some(e => !e.dead && !e.yielded && e.group !== 'rock');
  const ok = unlocked(S, S.sel);
  button(ctx, !ok ? 'Chưa mở' : can ? `Đối quyết · ${m.name}` : 'Đang giao chiến', x0, y0 + 400, 300, 40, () => { if (!ok) return; if (can) globalThis.__startCD && globalThis.__startCD(game, 'dq'); else toast('Đang có kẻ địch quanh đây.', false); }, { primary: true, size: 15, disabled: !ok });
}
function wrap(ctx, s, x, y, w, lh, sz, col) {
  ctx.font = `${sz}px ${FONT}`; const words = tach(s); let line = '', yy = y;
  for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { text(ctx, line, x, yy, sz, col); line = wd; yy += lh; } else line = t; }
  if (line) text(ctx, line, x, yy, sz, col);
}
