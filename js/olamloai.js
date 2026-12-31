// ============================================================
// TRẠNG THÁI ÂM THANH CỦA MÁY NÀY VÀ TỪNG LOẠI NHẠC, TIẾNG (bản Online)
//  · audio: tắt hết (muted) · độ to nhạc và hiệu ứng (vM, vS từ 0 tới 1) · tat: những loại đang tắt, thêm 'M' là cả nhóm nhạc, 'S' là cả nhóm hiệu ứng
//  · amgoc.js, olamkiep.js hỏi amTat trước khi phát: loại nhạc nào tắt thì tệp của nó cũng không tải nữa. Bảng chỉnh nằm ở olam.js
//  · Lưu theo máy (localStorage), không theo nhân vật. Thêm tiếng mới: ghi tên vào XEP, không ghi thì tính là "Bấm nút, thông báo"
// ============================================================
import { KIN } from './hk.js?v=687506';
const doc = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, ghi = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } };

// mã · tên · giải thích · bài để nghe thử
export const NHAC_LOAI = [
  ['n_dau', 'Màn đầu', 'lúc chưa vào game', 'bgm_main'], ['n_thanh', 'Thành, tông môn', 'đàn cổ phong, thong thả', 'bgm_thanh'], ['n_yen', 'Bãi quái núi rừng', 'sáo trúc, nhẹ nhàng', 'bgm_tieudao'],
  ['n_hiem', 'Bãi quái hiểm địa', 'ma vực, cấm địa, chiến trường cổ', 'bgm_kichtinh'], ['n_tran', 'Phòng boss, hoạt động', 'phó bản, Võ Đài, bang chiến', 'bgm_kichtinh'], ['n_kiep', 'Độ kiếp', 'thiên lôi, vượt kiếp', 'k_nhac_loi']];
// mã · tên · giải thích · tiếng kêu thử lúc bật lên
export const TIENG_LOAI = [
  ['danh', 'Đánh thường', 'vung vũ khí, đòn trúng đích', 'trung'], ['chieu', 'Chiêu thức', 'tung chiêu, chiêu nổ, pháp bảo, phù', 'phoenix'], ['quai', 'Quái và boss', 'ra đòn, gầm, gục ngã', 'boss_gam'],
  ['dau', 'Nhân vật bị đánh', 'tiếng kêu, né, phản đòn', 'bidanh'], ['khac', 'Người khác đánh nhau', 'người chơi khác quanh mình', 'vung'], ['buoc', 'Đi lại, cưỡi thú', 'bước chân, lướt, tọa kỵ, dịch chuyển', 'luot'],
  ['thuong', 'Nhặt đồ, phần thưởng', 'bạc, vật phẩm, nhiệm vụ, lên cấp, đập đồ', 'nhat_hiem'], ['nut', 'Bấm nút, thông báo', 'nút bấm, tin nhắn, báo lỗi', 'ui_bao'], ['kiep', 'Sấm sét độ kiếp', 'giông bão, thiên lôi, thánh thú', 'thunder']];

const HOP = new Set(['M', 'S', ...NHAC_LOAI.map(q => q[0]), ...TIENG_LOAI.map(q => q[0])]), so = (k, d) => { const v = +doc(k, d); return v >= 0 && v <= 1 ? v : 1; };
export const audio = { muted: doc('talatade_mute', '0') === '1', started: false, vS: so('tld_am_s', 1), vM: so('tld_am_m', 1), tat: new Set(doc('tld_am_tat', '').split(',').filter(k => HOP.has(k))) };
export function luuAm() { ghi('talatade_mute', audio.muted ? '1' : '0'); ghi('tld_am_s', String(audio.vS)); ghi('tld_am_m', String(audio.vM)); ghi('tld_am_tat', [...audio.tat].join(',')); }

// cả nhóm có đang kêu không: 'M' nhạc · 'S' hiệu ứng
export const nhomBat = k => !audio.muted && !audio.tat.has(k) && (k === 'M' ? audio.vM : audio.vS) > 0;
export const amTat = id => !nhomBat(id[0] === 'n' && id[1] === '_' ? 'M' : 'S') || audio.tat.has(id);

const XEP = {}; for (const [k, s] of Object.entries({
  danh: 'vung trung quyen_trung swing hit punch kick',
  chieu: 'chieu va qi qi1 qi2 qi3 qihit hgkc palm phoenix lotus ice heal thud doom buff_chinh buff_ma sao_ban ma_ban ngu_hanh phap_bao cot_sang',
  quai: 'enemyswing death boss boss_gam boss_dap boss_canh crash thunder gun',
  dau: 'bidanh ne phandon parry',
  buoc: 'step dash luot hac phuong_keu su_tu rong_gam ho_ly ky_lan con_bang kiem_vung bo lua lac_da dich_chuyen cong portal',
  thuong: 'bac tien_thach nhat nhat_hiem roi_do roi_hang ruong nv_nhan nv_xong hoc_chieu len_cap thang thua upgrade victory cuong_ok cuong_hong ngoc_ok phu_ok bua dot_pha_ok mac_do uong_thuoc hoi_mau hoi_sinh chet bia_mo cuop' })) for (const n of s.split(' ')) XEP[n] = k;
// sự kiện tiếng → loại. __sfxQuiet: đang chạy hiệu ứng của kẻ khác (1 người chơi, đạo hữu máy · 2 quái, boss)
export function loaiTieng(o) {
  const q = KIN.__sfxQuiet, by = o.by, tg = o.tg; if (q) return q === 2 ? 'quai' : 'khac';
  if (by && !by.isPlayer && (by.isHero || by.isRemote) && !(tg && tg.isPlayer)) return 'khac';
  return XEP[o.n] || 'nut';
}
