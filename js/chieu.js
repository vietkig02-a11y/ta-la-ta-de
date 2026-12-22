// BỘ CHIÊU THỨC THEO TRUYỆN GỐC (chương 1–150): tên chiêu lấy đúng theo lời thoại / chú thích trong truyện.
// - Sửa lại chiêu của các trùm cũ cho đúng truyện (Lâm Phong, Chân Chân Nhi, Vi Như Đạo, Long Tiểu Thiên…).
// - Thêm bản khiêu chiến cho nhân vật chính chưa có (Tạ Đạo Uẩn, Đế Tiêu Dao, Không Duyên, Thượng Quan Yến, Hắc Long Vương, Thanh Nhi, Yến Thừa).
// - Chiêu riêng của Tạ Diệm theo tiến độ truyện: tới chương nào thì lĩnh ngộ chiêu đó (Ngũ Thập Liên Trảm, Bát Nạn Ma Công, Thiên Ma Bảo Luân Vũ, Hồng Quang Độn, Kiếm Sinh Nguyên Linh…).
// - Đồ phổ chiêu thức (Hệ thống → Đồ Phổ): xem toàn bộ chiêu của từng nhân vật, xem hiệu ứng, khiêu chiến ngay.
// Hiệu ứng mới (c_*) do Gemini vẽ, gửi kèm ảnh mẫu từ truyện để giữ đúng nét màu.
import { W, H, assets, bus } from './core.js?v=966457';
import { ENEMIES, SIDE, SKILLS, CHARACTERS, ARENA, SIDE_MAX, QUYEN, QUYEN_BY, quyenOf } from './data.js?v=966457';
import { damage, addText, addFx, pfx, pfxDir, fitS, applyStatus, fx, PFX, STATUS } from './combat.js?v=966457';
import { ui, button, toast, note, FONT } from './ui.js?v=966457';
import { atlases } from './entities.js?v=966457';
import { drawSheetUI } from './dao.js?v=966457';
import { startArena } from './arena.js?v=966457';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }
const artOk = n => !!(n && PFX[n]);
const art = (n, fb) => artOk(n) ? n : fb;

// ---------- công cụ sửa chiêu ----------
const allSk = e => [...(e.skills || []), ...(e.phases || []).flatMap(p => p.skills || [])];
function RS(key, oldName, patch) { const e = ENEMIES[key]; if (!e) return; for (const s of allSk(e)) if (s.name === oldName) Object.assign(s, patch); }
function AS(key, sk) { const e = ENEMIES[key]; if (!e) return; (e.skills = e.skills || []).push(sk); }
const AR = (k, o) => { ENEMIES[k] = { speed: 165, sight: 2400, reach: 76, windup: 0.45, scale: 1.05, boss: true, ai: { dodge: 0.35, combo: 3 }, ...o }; };
const arAdd = (row, after) => { if (ARENA.some(r => r[0] === row[0])) return; const i = after ? ARENA.findIndex(r => r[0] === after) : -1; if (i >= 0) ARENA.splice(i + 1, 0, row); else ARENA.push(row); };
// hiệu ứng mới: dùng ảnh Gemini nếu đã có, chưa có thì dùng hiệu ứng gần giống
const A = {
  baoluan: ['c_baoluan', 'mv_ph_phatquang'], phattien: ['c_phattien', 'hacdiem'], ngaquy: ['c_ngaquy', 'mv_mt_maquy'], hongquang: ['c_hongquang', 'huyetdon'],
  khuynhthanh: ['c_khuynhthanh', 'bhdl'], phantu: ['c_phantu', 'nguyetnha'], kiemlinh: ['c_kiemlinh', 'g_rong'], lilong: ['c_lilong', 'g_fire'],
  lahan: ['c_lahan', 'mv_ph_dainhat'], thienkinh: ['c_thienkinh', 'g_rong'], vankiemam: ['c_vankiemam', 'kiemvu'], amloi: ['c_amloi', 'thienloi'],
  hoarong: ['c_hoarong', 'g_rong'], giangtu: ['c_giangtu', 'g_fire'], hungbi: ['c_hungbi', 'g_heavy'], tamcau: ['c_tamcau', 'phuonghoang'],
};
const X = k => art(A[k][0], A[k][1]);

// ================== 1) SỬA CHIÊU TRÙM CŨ CHO ĐÚNG TRUYỆN ==================
export function patchEnemies() {
  // Quỷ vương Lâm Phong (chương 70–71): Thần Quỷ Hóa Hình · Quỷ Vương Hiện Thân, Huyền Âm Vạn Kiếm, Linh Tiêu Xuy Tịch · Thiên Nộ Âm Lôi Chưởng
  RS('mm_lamphong', 'U Minh Quỷ Trảo', { name: 'Linh Tiêu Xuy Tịch · Thiên Nộ Âm Lôi Chưởng', art: X('amloi') });
  RS('mm_lamphong', 'Bách Quỷ Dạ Hành', { name: 'Huyền Âm Vạn Kiếm', art: X('vankiemam') });
  RS('mm_lamphong', 'Quỷ Vực', { name: 'Thần Quỷ Hóa Hình' });
  RS('mm_lamphong', 'Bách Quỷ Phệ Hồn', { name: 'Quỷ Vương Hiện Thân' });
  // Chân Chân Nhi (chương 76–80): luyện Tiên Thiên công pháp Hùng Bi Hỗn Nguyên Kinh, tẩu hỏa nhập ma nên chân khí bành trướng
  RS('mm_chanchan', 'Lang Vương Phốc', { name: 'Hùng Bi Phốc Kích' });
  RS('mm_chanchan', 'Đại Giang Nộ', { name: 'Hỗn Nguyên Chân Khí Bạo', art: X('hungbi') });
  RS('mm_chanchan', 'Liệt Hỏa Lang Trảo', { name: 'Hùng Bi Liệt Trảo' });
  RS('mm_chanchan', 'Huyết Nguyệt Lang Hồn', { name: 'Hùng Bi Hỗn Nguyên Kinh · Tẩu Hỏa Bạo Thể', art: X('hungbi') });
  // Vi Như Đạo (chương 38, 50): luyện Viêm Viêm Giáng Tử Công (hỏa công), hằng năm phải tới hàn đầm tẩy dương khí — bản cũ để nhầm thành băng
  const vd = ENEMIES.ar_vinhudao;
  if (vd) Object.assign(vd, { name: 'Vi Như Đạo · Viêm Viêm Giáng Tử Công', auraKind: 'lua', fx: { col: [230, 80, 160], kind: 'heavy' }, skills: [
    { type: 'wave', art: X('giangtu'), cd: 5, dmg: 16, speed: 560, range: 680, maxR: 660, minR: 120, count: 3, spread: 0.22, tele: 0.55, name: 'Giáng Tử Chưởng', st: [['bong', 3]] },
    { type: 'aoe', art: X('giangtu'), r: 160, dmg: 24, cd: 9, tele: 0.9, maxR: 640, name: 'Viêm Viêm Giáng Tử Công', st: [['bong', 4]] },
    { type: 'nova', art: 'g_fire', r: 200, dmg: 22, cd: 13, tele: 1.0, maxR: 230, name: 'Giáng Tử Phần Thân' }] });
  // Long Tiểu Thiên (chương 33–36): Hải Nạp Kim Thân, Luyện Ma Kiếm, Thái Cực Chân Thiên, Ma Diệm Chưởng, Hỏa Long Lân
  RS('ltt_boss', 'Kim Long trảo', { name: 'Hải Nạp Kim Thân' });
  RS('ltt_boss', 'Thái Cực Hãm', { name: 'Thái Cực Chân Thiên' });
  RS('ltt_boss', 'Lưỡng Nghi Trận', { name: 'Thái Cực Chân Thiên · Lưỡng Nghi' });
  RS('ltt_boss', 'Ma Diễm Chưởng', { name: 'Ma Diệm Chưởng' });
  RS('ar_longtieuthien', 'Long Tức Xung', { name: 'Luyện Ma Kiếm', art: 'g_luyenma' });
  RS('ar_longtieuthien', 'Long Diễm Quyền', { name: 'Ma Diệm Chưởng', art: 'g_madiem' });
  AS('ar_longtieuthien', { type: 'aoe', art: 'g_thaicuc', r: 170, dmg: 24, cd: 10, tele: 0.9, maxR: 560, name: 'Thái Cực Chân Thiên' });
  // Diệp Cô Thôn: bản khiêu chiến dùng đúng Thanh Giao Quyền như trận chương 41–50
  const dct = ENEMIES.dct_boss, ad = ENEMIES.ar_diepcothon;
  if (dct && ad && dct.phases) ad.skills = dct.phases[dct.phases.length - 1].skills.map(s => ({ ...s }));
  // Tần Tâm Từ: Hoa Gian Kiếm Chỉ + Kinh Hồng Độn (công pháp Ma Tình Tông)
  RS('ar_tantamtu', 'Hoa Ảnh Bộ', { name: 'Kinh Hồng Độn', art: 'khd' });
  AS('ar_tantamtu', { type: 'multi', art: 'hgkc2', n: 3, spreadR: 160, r: 90, dmg: 16, cd: 9, tele: 0.8, maxR: 700, name: 'Hoa Gian Kiếm Chỉ · Kiếm Khí Như Ý' });
  // Dục Hồng Nhan: Sát Tức Ngọc Bội (ẩn khí tức, chương 13x)
  AS('ar_duchongnhan', { type: 'blink', art: 'g_dash', dmg: 20, cd: 10, tele: 0.4, maxR: 620, minR: 150, name: 'Sát Tức Ngọc Bội' });
  // Cơ Vân Đạo (chương 59, 82): Trung Thiên Tử Vi Chân Quyết · Bắc Đẩu Thất Bí (Thiên Khu, Phá Quân, Nhất Ngũ Sát), Vô Cực Hóa Kình, Ngũ Diệu Kiếm Mang
  RS('covandao_b', 'Bắc Đẩu Thất Tinh', { name: 'Bắc Đẩu Thất Bí · Thiên Khu' });
  AS('covandao_b', { type: 'wave', art: 'bacdau', cd: 7, dmg: 15, speed: 640, range: 700, maxR: 680, minR: 100, count: 5, spread: 0.15, tele: 0.5, name: 'Ngũ Diệu Kiếm Mang' });
  AS('covandao_b', { type: 'nova', art: 'g_thaicuc', r: 170, dmg: 14, cd: 12, tele: 0.6, maxR: 200, name: 'Vô Cực Hóa Kình' });
  // Hỉ Tam Muội: Ngã Quỷ Nạn dùng hiệu ứng đầu lâu quỷ đói
  RS('hitammuoi_b', 'Ngã Quỷ Nạn', { art: X('ngaquy') });
  // Klos (chương 145–146): Quân Đạo Sát Quyền
  AS('klos_b', { type: 'wave', art: 'loiquyen', cd: 7, dmg: 20, speed: 700, range: 680, maxR: 660, minR: 100, count: 1, tele: 0.5, s: 1.5, name: 'Quân Đạo Sát Quyền' });
  // Cát Hoài Ngọc (chương 90–91): Huyết Quang Độn, sao chép Thiên Quan Chấn Thiên, Tâm Ma Vô Định Thân
  const ch = ENEMIES.cathoaingoc_b; if (ch) for (const s of ch.skills || []) if (s.type === 'dash' && !s.name) s.name = 'Huyết Quang Độn';
  RS('cathoaingoc_b', 'Thiên Lôi', { name: 'Thiên Quan Chấn Thiên (sao chép)', art: art('tqcs', 'thienloi') });
  AS('cathoaingoc_b', { type: 'aoe', art: 'kientamma', r: 150, dmg: 18, cd: 11, tele: 0.9, maxR: 600, name: 'Tâm Ma Vô Định Thân', st: [['cham', 2]] });
  // Trần Hoàng (chương 98–100): Vô Hạ Bát Nạn · Tam Cấu Sí Thịnh Nạn, Thế Trí Biện Thông Nạn
  AS('tranhoang_b', { type: 'nova', art: X('tamcau'), r: 220, dmg: 24, cd: 14, tele: 1.0, maxR: 250, name: 'Tam Cấu Sí Thịnh Nạn · Niết Bàn Trùng Sinh' });
  AS('tranhoang_b', { type: 'aoe', art: 'kientamma', r: 150, dmg: 16, cd: 12, tele: 0.8, maxR: 600, name: 'Thế Trí Biện Thông Nạn', st: [['cham', 3]] });
  // Yến Thừa (chương 57–58): Luyện Ma Thủ, Ngũ Dục Hợp Hoan Thân
  AS('yt_ao', { type: 'aoe', art: 'g_madiem', r: 140, dmg: 18, cd: 8, tele: 0.8, maxR: 560, name: 'Luyện Ma Thủ' });
  AS('yt_ao', { type: 'multi', art: 'kientamma', n: 5, ring: true, spreadR: 180, r: 80, dmg: 14, cd: 12, tele: 0.9, maxR: 700, name: 'Ngũ Dục Hợp Hoan Thân' });

  // ================== TẦN TÂM TỪ · 4 HÌNH THÁI ==================
  // 1 Ma Ngọc mỹ nhân (Hoan Hỉ bí pháp, Hoa Gian Kiếm Chỉ, thân pháp Nhược Liễu Phù Phong) → 2 Tiên Thiên · Xà Nữ Kinh (Ma môn chính điển)
  // → 3 Ma Ngọc Mỹ Nhân Pháp Tướng → 4 Hoan Hỉ Ma Thân (biến thân, phá ấn). Mỗi lần đổi hình thái đổi model và lĩnh ngộ chiêu mới.
  AR('ar_tantamtu', { char: 'tantamtu', realm: 9, hp: 1100, dmg: 22, speed: 190, auraKind: 'hoa', name: 'Tần Tâm Từ · Ma Ngọc mỹ nhân', fx: { col: [255, 140, 200], kind: 'slash' }, ai: { dodge: 0.45, combo: 3 },
    phases: [
      { hp: 1, name: 'Tần Tâm Từ · Ma Ngọc mỹ nhân', atlas: 'tantamtu', combat: 'tantamtu2', tint: null, skills: [
        { type: 'wave', art: 'hgkc2', cd: 4, dmg: 14, speed: 640, range: 700, maxR: 680, minR: 100, count: 3, spread: 0.18, tele: 0.45, name: 'Hoa Gian Kiếm Chỉ' },
        { type: 'blink', art: 'g_dash', dmg: 16, cd: 7, tele: 0.35, maxR: 600, minR: 150, name: 'Nhược Liễu Phù Phong' },
        { type: 'aoe', art: 'g_tim', r: 150, dmg: 14, cd: 9, tele: 0.8, maxR: 600, name: 'Hoan Hỉ Mị Thuật', st: [['cham', 3]] },
        { type: 'heal', pct: 0.06, cd: 18, first: 10, tele: 0.6, maxR: 99999, name: 'Hoan Hỉ Bí Pháp · Thải Bổ' }] },
      { hp: 0.75, name: 'Tần Tâm Từ · Tiên Thiên · Xà Nữ Kinh', title: 'Tiên Thiên · Xà Nữ Kinh', fxArt: 'xaanh', atlas: 'tantamtu2', combat: 'tantamtu2', tint: null, reachK: 1.15, dmgK: 1.15, speedK: 1.08, skills: [
        { type: 'wave', art: 'xaanh', cd: 4, dmg: 16, speed: 620, range: 720, maxR: 700, minR: 100, count: 3, spread: 0.22, tele: 0.45, name: 'Xà Ảnh Thôn Tâm', st: [['doc', 3]] },
        { type: 'multi', art: 'hgkc2', n: 3, spreadR: 160, r: 90, dmg: 16, cd: 8, tele: 0.8, maxR: 700, name: 'Hoa Gian Kiếm Chỉ · Kiếm Khí Như Ý' },
        { type: 'blink', art: 'g_dash', dmg: 18, cd: 6, tele: 0.35, maxR: 620, minR: 150, name: 'Nhược Liễu Phù Phong' },
        { type: 'nova', art: 'kientamma', r: 200, dmg: 20, cd: 10, tele: 0.9, maxR: 220, name: 'Xà Nữ Triền Thân', st: [['cham', 3]] }] },
      { hp: 0.5, name: 'Tần Tâm Từ · Ma Ngọc Pháp Tướng', title: 'Ma Ngọc Mỹ Nhân Pháp Tướng', fxArt: 'g_tim', atlas: 'tantamtu2', combat: 'tantamtu2', tint: 'rgba(170,60,200,0.22)', reachK: 1.25, dmgK: 1.25, speedK: 1.1, skills: [
        { type: 'wave', art: 'hgkc2', cd: 3.5, dmg: 16, speed: 680, range: 760, maxR: 740, minR: 100, count: 5, spread: 0.16, tele: 0.45, name: 'Hoa Gian Kiếm Chỉ · Bách Hoa' },
        { type: 'multi', art: 'xaanh', n: 6, ring: true, spreadR: 200, r: 85, dmg: 18, cd: 9, tele: 0.95, maxR: 820, name: 'Vạn Xà Phệ Tâm', st: [['doc', 4]] },
        { type: 'aoe', art: 'lucduc', r: 180, dmg: 22, cd: 9, tele: 0.85, maxR: 640, name: 'Ma Ngọc Mê Hồn', st: [['yeu', 4]] },
        { type: 'ult', art: 'lucduc', r: 260, dmg: 32, cd: 16, first: 6, maxR: 720, name: 'Ma Ngọc Khuynh Thành', weather: 'sparkle', st: [['cham', 4]] }] },
      { hp: 0.25, name: 'Tần Tâm Từ · Hoan Hỉ Ma Thân', title: 'Hoan Hỉ Ma Thân', fxArt: 'sk_dht2', atlas: 'tantamtu2', combat: 'tantamtu2', tint: 'rgba(200,20,90,0.32)', reachK: 1.35, dmgK: 1.4, speedK: 1.15, skills: [
        { type: 'wave', art: 'hgkc2', cd: 3, dmg: 18, speed: 720, range: 780, maxR: 760, minR: 90, count: 5, spread: 0.18, tele: 0.4, name: 'Hoa Gian Kiếm Chỉ · Bách Hoa Điêu Linh' },
        { type: 'multi', art: 'sk_dht2', n: 5, spreadR: 200, r: 100, dmg: 20, cd: 8, tele: 0.85, maxR: 820, name: 'Hoan Hỉ Thiên Ma Vũ', st: [['yeu', 3]] },
        { type: 'blink', art: 'g_dash', dmg: 22, cd: 5, tele: 0.3, maxR: 640, minR: 140, name: 'Ma Ảnh Phù Phong' },
        { type: 'ult', art: 'sk_dht2', r: 300, dmg: 38, cd: 15, first: 4, maxR: 760, name: 'Hoan Hỉ Ma Công · Thải Âm Bổ Dương', weather: 'embers', buff: ['cuong', 8], st: [['yeu', 5], ['cham', 4]] }] },
    ] });

  // ================== NGỤY KHI SƯƠNG · VẤN ĐẠO TÔNG (chương 314–316) ==================
  // Vấn Đạo Tông là kiếm luật mạch chưởng hình chấp pháp của Thủy Ma Tông: mỗi đệ tử lấy máu mình nuôi một thanh trường kiếm.
  // Bị huyết kiếm làm bị thương thì đạo vận sôi sục, huyết mạch chảy ngược (Huyết Mạch Nghịch Lưu) — khắc chế mọi truyền thừa Thủy Ma Tông
  // (Tạ Diệm mang Hoa Gian Kiếm Chỉ nên nhận thêm 25% sát thương từ các chiêu huyết kiếm). Tuyệt học: Tịch Tử Kiếm Quyết, Đạo Diễn Vạn Pháp Kiếm.
  AR('ar_nguykhisuong', { char: 'nguykhisuong', realm: 12, hp: 1500, dmg: 27, speed: 195, auraKind: 'huyet', name: 'Ngụy Khi Sương · Vấn Đạo Tông', fx: { col: [235, 40, 60], kind: 'slash' }, ai: { dodge: 0.4, combo: 3 },
    phases: [
      { hp: 1, name: 'Ngụy Khi Sương · Vấn Đạo Kiếm Pháp', skills: [
        { type: 'wave', art: art('nks_kiemkhi', art('w_kiem_h_r', 'g_slash')), cd: 4, dmg: 20, speed: 760, range: 780, maxR: 760, minR: 100, count: 1, s: 1.4, tele: 0.45, name: 'Vấn Đạo Kiếm Khí' },
        { type: 'dash', art: 'g_slash', cd: 6, maxR: 480, minR: 140, tele: 0.4, name: 'Kiếm Luật Truy Hình' },
        { type: 'blink', art: 'g_dash_r', dmg: 20, cd: 8, tele: 0.35, maxR: 640, minR: 150, name: 'Huyết Ảnh Bộ' },
        { type: 'aoe', art: art('nks_kiemlac', 'g_huyet'), r: 150, dmg: 20, cd: 9, tele: 0.75, maxR: 620, name: 'Vấn Đạo Trảm · Huyết Kiếm Lạc', st: [['nghichhuyet', 4]], maK: 1.25 }] },
      { hp: 0.65, name: 'Ngụy Khi Sương · Kiếm Trận', title: 'Đạo Diễn Vạn Pháp Kiếm', fxArt: 'kiemvu_r', reachK: 1.2, dmgK: 1.2, speedK: 1.08, skills: [
        { type: 'multi', art: 'kiemvu_r', n: 8, ring: true, spreadR: 220, r: 80, dmg: 20, cd: 8, tele: 0.95, maxR: 900, name: 'Đạo Diễn Vạn Pháp Kiếm', st: [['nghichhuyet', 4]], maK: 1.25 },
        { type: 'wave', art: art('w_kiem_h_r', 'g_slash'), cd: 3.5, dmg: 20, speed: 780, range: 800, maxR: 780, minR: 100, count: 3, spread: 0.2, s: 1.3, tele: 0.45, name: 'Vấn Đạo Kiếm Khí · Tam Liên' },
        { type: 'dash', art: 'g_slash', cd: 5, maxR: 500, minR: 140, tele: 0.35, name: 'Kiếm Luật Truy Hình' },
        { type: 'nova', art: art('nks_kiemtran', 'g_huyet'), r: 210, dmg: 22, cd: 10, tele: 0.85, maxR: 230, name: 'Kiếm Trận Hộ Thân' },
        { type: 'aoe', art: art('nks_vankiem', 'kiemvu_r'), r: 260, dmg: 26, cd: 13, first: 4, tele: 1.1, maxR: 720, name: 'Vạn Kiếm Quy Tông', st: [['nghichhuyet', 4]], maK: 1.25 }] },
      { hp: 0.35, name: 'Ngụy Khi Sương · Huyết Sương', title: 'Huyết Sương · Tịch Tử Kiếm Quyết', fxArt: art('nks_ult', 'g_huyet'), tint: 'rgba(200,0,30,0.25)', reachK: 1.35, dmgK: 1.35, speedK: 1.15, skills: [
        { type: 'ult', art: art('nks_ult', 'g_huyet'), r: 320, dmg: 42, cd: 14, first: 3, maxR: 780, name: 'Tịch Tử Kiếm Quyết · Đạo Yên Vạn Pháp Kiếp', weather: 'embers', buff: ['cuong', 8], st: [['nghichhuyet', 6], ['chay', 5]], maK: 1.25 },
        { type: 'multi', art: art('nks_kiemlac', 'g_huyet'), n: 4, spreadR: 200, r: 100, dmg: 24, cd: 8, tele: 0.85, maxR: 820, name: 'Huyết Sương Phi Kiếm', st: [['nghichhuyet', 4]], maK: 1.25 },
        { type: 'wave', art: art('w_kiem_h_r', 'g_slash'), cd: 3, dmg: 22, speed: 820, range: 820, maxR: 800, minR: 90, count: 5, spread: 0.16, s: 1.3, tele: 0.4, name: 'Đạo Diễn Vạn Pháp Kiếm · Huyết Hà' },
        { type: 'blink', art: 'g_dash_r', dmg: 24, cd: 5, tele: 0.3, maxR: 660, minR: 140, name: 'Huyết Ảnh Bộ' }] },
    ] });
  arAdd(['ar_nguykhisuong', 'Ngụy Khi Sương', 'Vấn Đạo Tông · Huyết Sương', 'Chương 314'], 'ar_tadaouan');

  // ================== 2) NHÂN VẬT CHÍNH CHƯA CÓ BẢN KHIÊU CHIẾN ==================
  AR('ar_tadaouan', { char: 'tadaouan', realm: 11, hp: 1250, dmg: 25, speed: 185, auraKind: 'bang', name: 'Tạ Đạo Uẩn · Phạn Tâm Trai', fx: { col: [170, 220, 255], kind: 'slash' }, skills: [
    { type: 'wave', art: X('phantu'), cd: 5, dmg: 22, speed: 720, range: 760, maxR: 740, minR: 100, count: 1, tele: 0.5, s: 1.5, name: 'Trích Tiên Minh Tâm Kiếm Quyết · Nhất Kiếm Phân Tú Niệm' },
    { type: 'blink', art: 'g_dash', dmg: 18, cd: 8, tele: 0.4, maxR: 620, minR: 150, name: 'Thanh Minh Kiếm Tâm' },
    { type: 'aoe', art: art('mv_ph_phatquang', 'g_shield'), r: 170, dmg: 14, cd: 11, tele: 0.8, maxR: 600, name: 'Kim Cương Kinh', st: [['cham', 3]] },
    { type: 'ult', art: X('kiemlinh'), r: 290, dmg: 34, cd: 18, first: 8, hp: 0.7, maxR: 760, name: 'Kiếm Linh Hóa Sinh', weather: 'sparkle' }] });
  AR('ar_detieudao', { char: 'detieudao', realm: 11, hp: 1200, dmg: 25, auraKind: 'lua', name: 'Đế Tiêu Dao · Đằng Hư Li Long Kinh', fx: { col: [120, 220, 255], kind: 'heavy' }, skills: [
    { type: 'wave', art: X('lilong'), cd: 5, dmg: 20, speed: 600, range: 720, maxR: 700, minR: 110, count: 2, spread: 0.25, tele: 0.55, name: 'Li Long Thanh Diễm', st: [['bong', 3]] },
    { type: 'dash', art: art('w_tien_h', 'g_slash'), cd: 7, maxR: 460, minR: 140, tele: 0.5, name: 'Kim Tiên Quất' },
    { type: 'ult', art: X('lilong'), r: 280, dmg: 34, cd: 17, first: 8, hp: 0.7, maxR: 760, name: 'Đằng Hư Li Long Kinh', weather: 'embers' }] });
  AR('ar_khongduyen', { char: 'khongduyen', realm: 11, hp: 1400, dmg: 24, speed: 150, auraKind: 'kim', name: 'Không Duyên · Chu Tước Tự', fx: { col: [255, 215, 120], kind: 'palm' }, skills: [
    { type: 'multi', art: X('lahan'), n: 5, spreadR: 220, r: 100, dmg: 20, cd: 8, tele: 0.9, maxR: 800, name: 'Thập Bát La Hán Thần Thủ' },
    { type: 'nova', art: art('kimchung', 'g_shield'), r: 160, dmg: 12, cd: 12, tele: 0.6, maxR: 200, name: 'La Hán Bế Tức Công' },
    { type: 'ult', art: X('lahan'), r: 300, dmg: 34, cd: 18, first: 9, hp: 0.65, maxR: 760, name: 'Tam Thiên Hoàng Yêu Ma Chu Phục Trận', weather: 'sparkle' }] });
  AR('ar_thuongquanyen', { char: 'thuongquanyen', realm: 10, hp: 1100, dmg: 26, speed: 185, auraKind: 'thuy', name: 'Thượng Quan Yến · Trường Sinh Lưu', fx: { col: [120, 190, 255], kind: 'heavy' }, skills: [
    { type: 'wave', art: X('thienkinh'), cd: 5, dmg: 22, speed: 640, range: 700, maxR: 680, minR: 100, count: 1, tele: 0.5, s: 1.6, name: 'Trường Sinh Lưu · Thiên Kình Bá Quyền' },
    { type: 'dash', art: 'g_quyen', cd: 7, maxR: 460, minR: 140, tele: 0.5, name: 'Bá Quyền Xung' },
    { type: 'ult', art: X('thienkinh'), r: 290, dmg: 34, cd: 17, first: 8, hp: 0.7, maxR: 760, name: 'Thiên Kình Bá Quyền thức hai · Dời Sông Quét Biển', weather: 'rain' }] });
  AR('ar_haclongvuong', { char: 'haclongvuong', realm: 7, hp: 800, dmg: 20, speed: 145, auraKind: 'kim', name: 'Hắc Long Vương · pháp sư trừ tà', fx: { col: [255, 210, 120], kind: 'palm' }, skills: [
    { type: 'wave', art: art('mv_ph_dainhat', 'g_chuong'), cd: 6, dmg: 16, speed: 520, range: 640, maxR: 620, minR: 120, count: 1, tele: 0.6, s: 1.3, name: 'Đại Uy Thiên Long' },
    { type: 'aoe', art: art('mv_ph_phatquang', 'g_shield'), r: 150, dmg: 16, cd: 9, tele: 0.9, maxR: 560, name: 'Bàn Nhược Ba Ma Không' },
    { type: 'dash', art: 'g_rong', cd: 8, maxR: 460, minR: 140, tele: 0.55, name: 'Phi Long Tại Thiên' },
    { type: 'ult', art: X('hoarong'), r: 260, dmg: 30, cd: 16, first: 8, hp: 0.6, maxR: 700, name: 'Hóa Rồng Nuốt Quỷ' }] });
  AR('ar_thanhnhi', { char: 'thanhnhi', realm: 6, hp: 700, dmg: 16, speed: 190, auraKind: 'ma', name: 'Thanh Nhi · Diễm quỷ', fx: { col: [140, 255, 220], kind: 'palm' }, skills: [
    { type: 'wave', art: 'quytrao', cd: 5, dmg: 13, speed: 520, range: 600, maxR: 580, minR: 100, count: 2, spread: 0.3, tele: 0.5, name: 'Quỷ Trảo' },
    { type: 'aoe', art: 'kientamma', r: 150, dmg: 12, cd: 9, tele: 0.8, maxR: 560, name: 'Quỷ Hoặc Mê Tâm', st: [['choang', 1]] },
    { type: 'ult', art: art('bachquy', 'quytrao'), r: 260, dmg: 26, cd: 16, first: 7, hp: 0.6, maxR: 700, name: 'Bách Quỷ Dạ Hành Chi Thuật' }] });
  AR('ar_yenthua', { ...ENEMIES.yt_ao, boss: true, hp: 760, name: 'Yến Thừa · Hợp Hoan Tông', skills: (ENEMIES.yt_ao || {}).skills });
  arAdd(['ar_haclongvuong', 'Hắc Long Vương', 'Pháp sư trừ tà', 'Chương 63'], 'ungtuan_b');
  arAdd(['ar_thanhnhi', 'Thanh Nhi', 'Diễm quỷ', 'Chương 66'], 'ar_haclongvuong');
  arAdd(['ar_yenthua', 'Yến Thừa', 'Luyện Ma Thủ', 'Chương 57'], 'ar_tantamtu');
  arAdd(['ar_tadaouan', 'Tạ Đạo Uẩn', 'Phạn Tâm Trai', 'Chương 13x'], 'hitammuoi_b');
  arAdd(['ar_detieudao', 'Đế Tiêu Dao', 'Đằng Hư Li Long Kinh', 'Chương 124'], 'ar_tadaouan');
  arAdd(['ar_khongduyen', 'Không Duyên', 'Chu Tước Tự', 'Chương 139'], 'ar_detieudao');
  arAdd(['ar_thuongquanyen', 'Thượng Quan Yến', 'Thiên Kình Bá Quyền', 'Chương 145'], 'klos_b');
}

// ================== 3) CHIÊU RIÊNG CỦA TẠ DIỆM THEO TIẾN ĐỘ TRUYỆN ==================
// ch: chương lĩnh ngộ. Tới chương đó (hoặc bỏ qua tới đó) là tự học LV1, nâng cấp như kĩ năng phụ.
export const TD_STORY = [
  { id: 'td_lientram', ch: 71, name: 'Ngũ Thập Liên Trảm', short: 'Liên Trảm', desc: 'Bách Hoa Điêu Linh chém liên hoàn: 9 đạo kiếm khí hồng hình quạt, mỗi đạo 12 sát thương.', cost: 22, cd: 5, col: [255, 130, 200], k: 'fan', n: 9, spread: 0.1, dmg: 12, art: 'hgkc2', stat: { atk: 0.025 } },
  { id: 'td_sucsinh', ch: 102, name: 'Vô Hạ Bát Nạn · Súc Sinh Nạn', short: 'Súc Sinh Nạn', desc: 'Ma khí biến kẻ địch quanh điểm ngắm thành súc sinh: 26 sát thương, choáng 1.5 giây.', cost: 26, cd: 9, col: [120, 255, 200], k: 'at', r: 190, dmg: 26, st: 'choang', stD: 1.5, art: 'kientamma', stat: { atk: 0.02, qi: 5 } },
  { id: 'td_ngaquy', ch: 112, name: 'Bát Nạn Ma Công · Ngã Quỷ Nạn', short: 'Ngã Quỷ Nạn', desc: 'Quỷ đói ngoạm xé hình quạt phía trước: 30 sát thương, hút lại máu.', cost: 24, cd: 7, col: [140, 230, 120], k: 'cone', r: 300, half: 0.6, dmg: 30, steal: 0.3, art: 'c_ngaquy', fb: 'mv_mt_maquy', stat: { hp: 0.03 } },
  { id: 'td_phattien', ch: 122, name: 'Phật Tiền Phật Hậu Nạn', short: 'Phật Tiền', desc: 'Bát Nạn Ma Công hóa kim quang (giả Phật quang): bùng quanh thân 34 sát thương, hồi 10% khí huyết.', cost: 30, cd: 14, col: [255, 215, 120], k: 'self', r: 240, dmg: 34, heal: 0.1, art: 'c_phattien', fb: 'mv_ph_phatquang', stat: { def: 0.03 }, ult: true },
  { id: 'td_baoluan', ch: 134, name: 'Thiên Ma Bảo Luân Vũ · Định', short: 'Bảo Luân', desc: 'Vòng bảo luân kim quang giam kẻ địch tại điểm ngắm: 20 sát thương, định thân 2.5 giây.', cost: 28, cd: 12, col: [255, 225, 140], k: 'at', r: 200, dmg: 20, st: 'choang', stD: 2.5, art: 'c_baoluan', fb: 'mv_ph_phatquang', stat: { def: 0.02, qi: 8 } },
  { id: 'td_hongquang', ch: 138, name: 'Hồng Quang Độn', short: 'Hồng Quang', desc: 'Hóa hồng quang lao thẳng một quãng dài, 24 sát thương mọi kẻ trên đường, vô địch khi lướt.', cost: 18, cd: 5, col: [255, 90, 90], k: 'dash', len: 460, dmg: 24, art: 'c_hongquang', fb: 'huyetdon', stat: { spd: 0.04 } },
  { id: 'td_nguyenlinh', ch: 141, name: 'Hoa Gian Kiếm Chỉ · Kiếm Sinh Nguyên Linh', short: 'Nguyên Linh', desc: 'Gọi Hoa Gian Nguyên Linh (hình Tạ Đạo Uẩn) chiến đấu cạnh mình 20 giây: tự bắn kiếm khí hồng, không tốn chân khí của chủ.', cost: 40, cd: 30, col: [255, 150, 210], summon: 'nguyenlinh', dur: 20, dmg: 14, stat: { atk: 0.04, qi: 10 }, ult: true },
  { id: 'td_sannan', ch: 160, name: 'Bát Nạn Ma Công · Sân Nạn', short: 'Sân Nạn', desc: 'Một tiếng "Câm miệng!" — tà khí đen trùm khắp quanh thân: kẻ địch quỳ xuống nhận tội 2.2 giây, 22 sát thương, suy yếu.', cost: 32, cd: 18, col: [150, 90, 200], k: 'self', r: 380, dmg: 22, st: 'choang', stD: 2.2, art: 'kientamma', fb: 'kientamma', stat: { qi: 8, atk: 0.02 }, ult: true },
  { id: 'td_khuynhthanh', ch: 125, name: 'Nhất Tiêu Khuynh Thành', short: 'Khuynh Thành', desc: 'Một nụ cười nghiêng thành: kẻ địch quanh thân ngây người 1.8 giây, mất 15% công lực trong lúc đó.', cost: 20, cd: 16, col: [255, 170, 210], k: 'self', r: 260, dmg: 6, st: 'choang', stD: 1.8, art: 'c_khuynhthanh', fb: 'bhdl', stat: { qi: 10 } },
];
export function addPlayerMoves() {
  for (const m of TD_STORY) { const { id, ch, ...o } = m; if (!SIDE[id]) SIDE[id] = { ...o, story: ch }; }
}

// ================== 3b) TRƯỜNG SINH BÁ QUYỀN · Thiên Kình Bá Quyền (Trường Sinh Lưu, thế giới Bá Quyền, chương 145–150) ==================
// Theo truyện: "phòng ngự mạnh nhất" (đứng giữa mưa tên lửa không hề hấn, chịu đòn 30 phút), luyện bằng áp lực tuyệt cảnh
// dưới biển sâu như cá voi để kích phát đấu chí; cách đấu gia "điểm lên ý chí", đốt cháy ý chí đẩy thân thể lên đỉnh điểm, đổi lại hao tổn tuổi thọ.
// Ba trạng thái: Kình Thể (bị động khi dùng lộ quyền) · Điểm Ý Chí (chủ động, đốt khí huyết) · Tuyệt Cảnh Đấu Chí (tự bùng khi khí huyết dưới 30%).
const QS = (name, rows, dur, dmg, reach, o = {}) => ({ name, rows, row: rows[0], dur, dmg, reach, hitAt: o.hitAt ?? 0.5, lunge: o.lunge ?? 50, sfx: o.sfx || 'punch', ...o });
export const TS = { ch: 153, cdWill: 40, will: 10, willDrain: 0.012, deep: 6, deepCd: 45 };
function addTruongSinh() {
  if (QUYEN_BY.truongsinh) return;
  const K = () => art('c_thienkinh', 'g_quyen');
  const q = { id: 'truongsinh', name: 'Trường Sinh Bá Quyền', cost: 0, dmg: 1.15, spd: 0.95, reach: 1.1, fx: K(), st: 'cham', p: 0.15, dur: 1.2, knock: true, excl: true,
    d: 'Phòng ngự mạnh nhất. Kình Thể: −25% sát thương, không bị đẩy lùi.',
    combo: [QS('Kình Quyền', [2], 0.36, 14, 92, { fx: K(), lunge: 60 }), QS('Bá Quyền Liên Kích', [1], 0.34, 14, 94, { fx: K() }), QS('Kình Vĩ Tảo', [3], 0.44, 16, 125, { around: 125, fxA: K(), lunge: 30, knock: true }),
      QS('Đạp Lãng', [4, 5], 0.42, 16, 100, { fx: K(), sfx: 'kick' }), QS('Thiên Kình Bá Quyền', [6, 7], 0.62, 28, 150, { line: 320, fx: K(), knock: true, st: 'cham', p: 1, dur2: 1.5 })] };
  QUYEN.push(q); QUYEN_BY.truongsinh = q;
  SIDE.ts_ychi = { name: 'Điểm Ý Chí', short: 'Ý Chí', desc: `Đốt cháy ý chí ${TS.will} giây: công lực ×1.4, miễn khống chế, đòn có sóng cá voi. Cái giá: mất ${TS.willDrain * 100}% khí huyết mỗi giây (hao tổn tuổi thọ). Chỉ dùng khi luyện Trường Sinh Bá Quyền.`, cost: 10, cd: TS.cdWill, col: [140, 210, 255], qx: 'truongsinh', special: 'ychi', stat: { atk: 0.03, hp: 0.02 } };
  SIDE.ts_doisong = { name: 'Thiên Kình Bá Quyền thức hai · Dời Sông Quét Biển', short: 'Dời Sông', desc: 'Hai đợt sóng cá voi quét hình quạt rộng phía trước, mỗi đợt 38 sát thương, đẩy lùi và làm chậm. Chỉ dùng khi luyện Trường Sinh Bá Quyền.', cost: 30, cd: 12, col: [120, 190, 255], qx: 'truongsinh', ult: true, k: 'cone', r: 360, half: 0.85, dmg: 38, waves: 2, gap: 380, knock: true, st: 'cham', stD: 2, art: K(), fb: 'g_rong', shake: 12, stat: { def: 0.03 } };
  STATUS.kinhthe = { name: 'Kình Thể', buff: true, col: [120, 190, 255], taken: 0.75, g: 'Kì' };
  STATUS.ychi = { name: 'Điểm Ý Chí', buff: true, col: [160, 220, 255], atk: 1.4, g: 'Ý' };
  STATUS.tuyetcanh = { name: 'Tuyệt Cảnh Đấu Chí', buff: true, col: [255, 215, 120], taken: 0.5, g: 'Tc' };
  const prev = globalThis.__daoNoStun;
  globalThis.__daoNoStun = (a, id) => !!(a && a.isPlayer && a.st2 && (a.st2.ychi || a.st2.tuyetcanh) && STATUS[id] && !STATUS[id].buff && (STATUS[id].stun || STATUS[id].speed)) || (prev ? prev(a, id) : false);
  globalThis.__chieuBonus = st => quyenOf(st).id === 'truongsinh' ? { hp: 0.1, def: 0.05 } : null;
}
const tsOn = st => quyenOf(st).id === 'truongsinh';
export function tsLearn(game) {
  const st = game.state, q = st.quyen = st.quyen || { cur: 'coban', own: { coban: 1 } };
  q.own.truongsinh = 1; st.side = st.side || {}; for (const id of ['ts_ychi', 'ts_doisong']) st.side[id] = Math.max(st.side[id] || 0, 1);
}

// ================== 4) THỜI GIAN CHẠY: tự lĩnh ngộ + Nguyên Linh triệu hồi ==================
const RT = { t: 0, sum: [] };
const curCh = game => { const f = globalThis.__curChapter; return f ? f() : 0; };
export function updateChieu(game, dt) {
  const st = game.state, p = game.player; if (!st || !p) return;
  RT.t -= dt;
  if (RT.t <= 0) { RT.t = 2; const c = curCh(game) || 0; st.side = st.side || {};
    for (const m of TD_STORY) if (c >= m.ch && !st.side[m.id]) { st.side[m.id] = 1; note(`Lĩnh ngộ chiêu mới theo truyện: ${m.name} (Kĩ năng → nhánh 2)`, [255, 210, 122]); bus.emit('sfx', 'upgrade'); } }
  // art của chiêu Tạ Diệm: dùng ảnh mới khi đã có
  for (const m of TD_STORY) { const s = SIDE[m.id]; if (s && m.art) s.art = artOk(m.art) ? m.art : m.fb || m.art; }
  // biểu tượng cho lộ quyền độc quyền: cắt từ khung hiệu ứng
  if (!RT.ic) { RT.ic = 1; for (const [id, n, f] of [['truongsinh', 'c_thienkinh', 6], ['ts_ychi', 'ts_ychi', 4], ['ts_doisong', 'c_thienkinh', 9]]) { const m = PFX[n], im = m && (assets.img['pfx/pfx_' + n + '_b'] || assets.img['pfx/pfx_' + n]); if (!im || assets.img['ic_' + id]) continue;
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#0c1a2c'; g.fillRect(0, 0, 96, 96); const fi = Math.min(f, m.n - 1); g.drawImage(im, (fi % m.cols) * m.fw, Math.floor(fi / m.cols) * m.fh, m.fw, m.fh, 0, 0, 96, 96); assets.img['ic_' + id] = c; } }
  // Hoa Gian Kiếm Chỉ theo tiến độ truyện: ch.71 đã có LV4 (Bách Hoa Điêu Linh), ch.144 LV5 (sau khi đột phá Tiên Thiên)
  { const c = curCh(game) || 0, L = (st.skills || {})['td.hgkc'] || 0;
    if (st.learned && st.learned['td.hgkc'] && RT.t === 2) { const want = c >= 144 && (st.realm || 0) >= 10 ? 5 : c >= 71 ? 4 : 0; if (want > L) { st.skills['td.hgkc'] = want; note(`Hoa Gian Kiếm Chỉ · LV${want}: ${SKILLS['td.hgkc'].levels[want - 1].move}`, [255, 150, 200]); } }
    if (c >= TS.ch && !(st.quyen && st.quyen.own && st.quyen.own.truongsinh) && RT.t === 2) { tsLearn(game); note('Lĩnh ngộ quyền pháp độc quyền: Trường Sinh Bá Quyền (Tu Luyện → Quyền pháp)', [140, 210, 255]); } }
  // Kiếm Khí Nhập Thể: đếm ngược rồi nở tung Bách Hoa Điêu Linh
  for (const e of game.enemies) { const H = e.hgEmbed; if (!H) continue; H.t -= dt;
    if (e.dead || H.t <= 0) { e.hgEmbed = null; const n = art('c_hgbloom', 'bhdl'); pfx(n, e.x, e.y - 40, { s: fitS(n, 240), world: true, speed: 1.1 }); addFx('shock', e.x, e.y, { life: 0.45, R: 130, col: [255, 120, 170], world: true }); fx.shake = Math.max(fx.shake, 6); bus.emit('sfx', 'qihit');
      for (const o of game.enemies) if (!o.dead && !o.yielded && Math.hypot(o.x - e.x, (o.y - e.y) * 1.4) < 125) damage(o, o === e ? H.dmg : H.dmg * 0.6, H.owner || p, { stagger: 0.4 }); } }
  // LV5 Hồng Phấn Nhập Đạo: Hoa Gian Nguyên Linh tự hiện khi giao chiến
  if (((st.skills || {})['td.hgkc'] || 0) >= 5 && !game.pvp && game.mode === 'play' && !RT.sum.length && game.enemies.some(e => !e.dead && !e.yielded && e.group !== 'rock' && Math.hypot(e.x - p.x, e.y - p.y) < 650)) globalThis.__chieuSummon(p, { summon: 'nguyenlinh', dur: 25, dmg: 16 }, game);
  // Trường Sinh Bá Quyền: Kình Thể / Điểm Ý Chí / Tuyệt Cảnh Đấu Chí
  if (tsOn(st) && !p.dead) {
    applyStatus(p, 'kinhthe', 0.6, { quiet: true }); if (p.kv && !p.dashT) p.kv = null;   // không bị đẩy lùi
    p.tsCd = Math.max(0, (p.tsCd || 0) - dt);
    if (p.st2 && p.st2.ychi) { p.hp = Math.max(1, p.hp - p.maxHp * TS.willDrain * dt); RT.wT = (RT.wT || 0) - dt; if (RT.wT <= 0) { RT.wT = 0.6; addText(p.x + 30, p.y - 120, 'tuổi thọ…', '#9fc8ff', 11); } }
    if (p.hp < p.maxHp * 0.3 && p.tsCd <= 0 && game.mode === 'play') { p.tsCd = TS.deepCd; applyStatus(p, 'tuyetcanh', TS.deep); const n = art('ts_tuyetcanh', 'g_rong'); pfx(n, p.x, p.y - 30, { s: fitS(n, 320), world: true });
      addText(p.x, p.y - 190, 'Tuyệt Cảnh Đấu Chí!', '#ffd27a', 24); fx.shake = Math.max(fx.shake, 12); bus.emit('sfx', 'soul');
      for (const e of game.enemies) { const d = Math.hypot(e.x - p.x, e.y - p.y) || 1; if (!e.dead && d < 260) { e.kv = [(e.x - p.x) / d * 480, (e.y - p.y) / d * 300]; } } }
    if (p.st2 && p.st2.tuyetcanh) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.03 * dt);
  }
  // Nguyên Linh
  for (const s of RT.sum) {
    s.t -= dt; s.cd -= dt; const tx = p.x - 70 * (p.dir === 2 || p.dir === 1 || p.dir === 3 ? -1 : 1), ty = p.y - 20;
    s.x += (tx - s.x) * Math.min(1, dt * 4); s.y += (ty - s.y) * Math.min(1, dt * 4);
    if (s.cd <= 0 && game.mode === 'play') {
      const tg = game.enemies.filter(e => !e.dead && !e.yielded && Math.hypot(e.x - s.x, e.y - s.y) < 520).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
      if (tg) { s.cd = 0.75; const a = Math.atan2(tg.y - 40 - (s.y - 60), tg.x - s.x);
        pfxDir(art('hgkc2', 'g_slash'), (s.x + tg.x) / 2, (s.y - 60 + tg.y - 40) / 2, a, { s: fitS(art('hgkc2', 'g_slash'), Math.min(380, Math.hypot(tg.x - s.x, tg.y - s.y) + 60)), world: true });
        damage(tg, s.dmg, p, { stagger: 0.3 }); if (Math.random() < 0.25) applyStatus(tg, 'pha', 3); }
    }
  }
  RT.sum = RT.sum.filter(s => s.t > 0 && !game.pvp);
}
globalThis.__chieuSummon = (p, s, game) => {
  if (s.special === 'ychi') { applyStatus(p, 'ychi', TS.will); const n = art('ts_tuyetcanh', 'g_rong'); pfx(n, p.x, p.y - 30, { s: fitS(n, 260), world: true }); addText(p.x, p.y - 190, 'Điểm Ý Chí!', '#a8dcff', 26); fx.shake = Math.max(fx.shake, 10); bus.emit('sfx', 'soul'); for (const id of ['choang', 'bang', 'cham', 'tram']) if (p.st2) delete p.st2[id]; return; }
  const lv = Math.min(SIDE_MAX, (p.state.side || {})[s.summon === 'nguyenlinh' ? 'td_nguyenlinh' : ''] || 1);
  RT.sum = [{ x: p.x - 60, y: p.y - 20, t: s.dur || 20, cd: 0.4, dmg: (s.dmg || 14) * (1 + 0.25 * (lv - 1)), max: s.dur || 20 }];
  pfx(art('bhdl', 'g_hgkc3'), p.x - 60, p.y - 40, { s: fitS(art('bhdl', 'g_hgkc3'), 220), world: true }); addText(p.x, p.y - 170, 'Kiếm Sinh Nguyên Linh!', '#ffb0e0', 20); bus.emit('sfx', 'soul');
};
// vẽ Nguyên Linh: ô 11 trong assets/pets.webp, lơ lửng, viền hồng
function tsActor(p) {
  if (!p || !p.state || !tsOn(p.state) || p.dead) return null;
  return { x: p.x, y: p.y - 0.5, draw(ctx) {
    const t = performance.now() / 1000, w = p.st2 && p.st2.ychi, d = p.st2 && p.st2.tuyetcanh;
    const sheet = (name, size, alpha, dy = 30) => { const m = PFX[name], im = m && (assets.img['pfx/pfx_' + name + '_b'] || assets.img['pfx/pfx_' + name]); if (!im) return false; const i = Math.floor(t * 14) % m.n, s = size / m.fw;
      ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(im, (i % m.cols) * m.fw, Math.floor(i / m.cols) * m.fh, m.fw, m.fh, p.x - m.pivot[0] * s, p.y - dy - m.pivot[1] * s, m.fw * s, m.fh * s); ctx.restore(); return true; };
    if (w || d) sheet('ts_ychi', 250, 0.9, 80) || (() => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(p.x, p.y - 60, 10, p.x, p.y - 60, 120); g.addColorStop(0, 'rgba(160,220,255,0.5)'); g.addColorStop(1, 'rgba(160,220,255,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - 130, p.y - 190, 260, 260); ctx.restore(); })();
    else sheet('ts_kinhthe', 190, 0.3, 45);
    // nhãn trạng thái
    const tags = [['Kình Thể', '#8fd0ff']]; if (w) tags.push([`Ý Chí ${Math.ceil(p.st2.ychi.t || 0)}s`, '#cfeaff']); if (d) tags.push(['Tuyệt Cảnh', '#ffd27a']);
    ctx.save(); ctx.font = `bold 12px ${FONT}`; ctx.textAlign = 'center'; tags.forEach(([n, c], i) => { ctx.fillStyle = 'rgba(0,0,0,0.55)'; const x = p.x + (i - (tags.length - 1) / 2) * 74; ctx.fillRect(x - 34, p.y + 12, 68, 16); ctx.fillStyle = c; ctx.fillText(n, x, p.y + 24); }); ctx.restore();
  } };
}
export function chieuActors(game) {
  const ts = game && tsActor(game.player);
  return (ts ? [ts] : []).concat(RT.sum.map(s => ({ x: s.x, y: s.y, isSummon: true, draw(ctx) {
    const im = assets.img.pets, t = performance.now() / 1000, a = Math.min(1, s.t / 1.2, (s.max - s.t) / 0.5 + 0.2);
    ctx.save(); ctx.globalAlpha = Math.max(0, a);
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(s.x, s.y - 60, 4, s.x, s.y - 60, 70); g.addColorStop(0, 'rgba(255,150,210,0.45)'); g.addColorStop(1, 'rgba(255,150,210,0)'); ctx.fillStyle = g; ctx.fillRect(s.x - 80, s.y - 140, 160, 160); ctx.globalCompositeOperation = 'source-over';
    if (im) { const c = im.width / 4; ctx.drawImage(im, 3 * c, 2 * c, c, c, s.x - 55, s.y - 125 + Math.sin(t * 2.5) * 6, 110, 110); }
    ctx.restore(); } })));
}

// ================== 5) ĐỒ PHỔ CHIÊU THỨC ==================
const TYPE = { wave: 'phóng xa', aoe: 'vùng', multi: 'nhiều điểm', dash: 'lướt', blink: 'độn', nova: 'quanh thân', ult: 'tuyệt kĩ', at: 'vùng ngắm', self: 'quanh thân', cone: 'hình quạt', line: 'một dải', chain: 'nảy', fan: 'tỏa', buff: 'hộ thân' };
function codexList() {
  const tdMoves = [
    ...['td.basic', 'td.hgkc', 'td.nbc', 'td.khd', 'td.tqct', 'td.tmcl'].filter(k => SKILLS[k]).map(k => ({ name: SKILLS[k].name, kind: 'công pháp', art: { 'td.hgkc': 'hgkc2', 'td.nbc': 'g_nbc', 'td.khd': 'khd', 'td.tqct': 'g_tqt2', 'td.tmcl': 'g_tmcl', 'td.basic': 'g_quyen' }[k] })),
    { name: 'Bách Hoa Điêu Linh (Hoa Gian Kiếm Chỉ LV4)', kind: 'hiệu ứng', art: 'bhdl' },
    ...TD_STORY.map(m => ({ name: m.name, kind: `chương ${m.ch}`, art: m.art, fb: m.fb, desc: m.desc })),
  ];
  const out = [{ key: null, name: 'Tạ Diệm', title: 'Nhân vật chính', where: 'Toàn truyện', char: 'tadiem', moves: tdMoves }];
  for (const [key, name, title, where] of ARENA) { const e = ENEMIES[key]; if (!e) continue;
    out.push({ key, name, title, where, char: e.char, moves: allSk(e).map(s => ({ name: s.name || (s.type === 'dash' ? 'Lướt đánh' : s.type === 'blink' ? 'Độn thân' : 'Chiêu thường'), kind: TYPE[s.type] || s.type, art: s.art })) }); }
  return out;
}
export function drawCodex(ctx, game, x0, y0) {
  const L = codexList(), sel = Math.min(ui.cxSel || 0, L.length - 1), C = L[sel], per = 13, page = Math.min(ui.cxPage || 0, Math.ceil(L.length / per) - 1);
  text(ctx, 'Đồ phổ chiêu thức · theo truyện gốc', x0, y0 + 14, 20, INK, { bold: true });
  text(ctx, `${L.length} nhân vật · tên chiêu lấy đúng theo truyện. Chọn một người để xem từng chiêu và hiệu ứng.`, x0, y0 + 34, 12, DIM);
  for (let k = 0; k < per; k++) { const i = page * per + k; if (i >= L.length) break; const it = L[i], y = y0 + 48 + k * 32, on = i === sel;
    button(ctx, it.name, x0, y, 210, 28, () => { ui.cxSel = i; }, { primary: on, size: 13 }); }
  const pages = Math.ceil(L.length / per);
  if (pages > 1) { button(ctx, '‹', x0, y0 + 48 + per * 32, 60, 26, () => { ui.cxPage = Math.max(0, page - 1); }, { size: 14 }); text(ctx, `${page + 1}/${pages}`, x0 + 105, y0 + 66 + per * 32, 13, DIM, { align: 'center' }); button(ctx, '›', x0 + 150, y0 + 48 + per * 32, 60, 26, () => { ui.cxPage = Math.min(pages - 1, page + 1); }, { size: 14 }); }
  // chi tiết
  const rx = x0 + 230, ry = y0 + 48, t = performance.now() / 1000;
  ctx.fillStyle = 'rgba(20,14,10,0.6)'; ctx.beginPath(); ctx.roundRect(rx, ry, 640, 446, 10); ctx.fill();
  const c = CHARACTERS[C.char], at = globalThis.__walkAtlas ? globalThis.__walkAtlas(c) : c && (atlases[c.combatAtlas] || atlases[c.atlas]);
  ctx.save(); ctx.beginPath(); ctx.roundRect(rx + 10, ry + 10, 120, 170, 8); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(rx + 10, ry + 10, 120, 170);
  if (at) try { at.draw(ctx, 'walk', 0, 0, rx + 70, ry + 172, 0.85); } catch (e) {}
  ctx.restore();
  text(ctx, C.name, rx + 145, ry + 34, 22, GOLD, { bold: true });
  text(ctx, `${C.title} · ${C.where}`, rx + 145, ry + 56, 13, DIM);
  text(ctx, `${C.moves.length} chiêu`, rx + 145, ry + 78, 13, INK);
  if (C.key) { const ai = ARENA.findIndex(r => r[0] === C.key); button(ctx, 'Khiêu chiến (Đấu trường)', rx + 145, ry + 92, 220, 32, () => { if (ai >= 0) startArena(game, ai, 1); }, { primary: true, size: 13 }); }
  const mi = Math.min(ui.cxMove || 0, C.moves.length - 1), M = C.moves[mi];
  C.moves.forEach((m, i) => { const col = i % 2, row = Math.floor(i / 2), bx = rx + 10 + col * 312, by = ry + 192 + row * 30; if (by > ry + 420) return;
    button(ctx, `${m.name} · ${m.kind}`, bx, by, 306, 26, () => { ui.cxMove = i; }, { primary: i === mi, size: 11 }); });
  // xem hiệu ứng chiêu đang chọn
  if (M) { const n = art(M.art, M.fb || 'crit'); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(rx + 400, ry + 10, 230, 170, 8); ctx.fill();
    if (n) drawSheetUI(ctx, n, rx + 515, ry + 95, 160, t % 2, true, 1);
    if (M.desc) { ctx.save(); text(ctx, M.desc, rx + 145, ry + 150, 11, DIM, { max: 250 }); ctx.restore(); } }
}

let inited = false;
export function initChieu() { if (inited) return; inited = true; patchEnemies(); addPlayerMoves(); addTruongSinh(); globalThis.__drawCodex = drawCodex; globalThis.__tsLearn = tsLearn; }
