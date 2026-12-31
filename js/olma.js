// ============================================================
// MÃ QUÀ THỬ NGHIỆM (bản Online): tám mã, mỗi mã một nhóm, nhập không giới hạn. Chỉ tài khoản chủ game dùng được, người khác nhập thì báo mã không đúng. Nhận quyền chủ game: đăng nhập tài khoản rồi nhập mã chủ game (chu-…) một lần
//  admin1 cấp và đột phá · admin2 bạc, tiên thạch, vật phẩm tiêu hao · admin3 trang bị, trang phục · admin4 phù, ngọc, linh châu
//  admin5 linh thú, tọa kỵ, pháp bảo · admin6 bật/tắt chắc chắn thành công · admin7 bí kỹ, nghề ẩn, thế lực, nội công, ngũ hành · admin8 hoạt động, bang hội, đạo lữ, đường buôn
//  Mã trang phục (skin-…): mở toàn bộ trang phục của nhân vật đang chơi. Ai có mã cũng dùng được, không cần tài khoản chủ game, không ảnh hưởng xếp hạng
//  Mã tặng (qua-…): ai có mã cũng nhập được, mỗi nhân vật nhận mỗi mã một lần, quà khóa theo người, không cần tài khoản chủ game, không ảnh hưởng xếp hạng. Thêm mã mới = thêm một dòng vào bảng TANG. Tặng nhiều bạc thì cộng bằng nhanBac (js/olnhan.js), đừng cộng thẳng: tăng vọt quá mức máy chủ sẽ không nhận bản lưu
//  Không mã nào cộng điểm tiềm năng. Mã cũ admin9 tới admin14 đã gộp vào tám mã này
// ============================================================
import { KIN } from './hk.js?v=728222';
import { bus } from './core.js?v=728222';
import { ogState, ogMake, ogTierOfLv, ogReq, ogAllKinds, ogFits, ogIcon, OG_SLOTS, OG_T } from './olgear.js?v=728222';
import { HX } from './olx.js?v=728222';
import { ui } from './ui.js?v=728222';
import { askBox } from './olbao.js?v=728222';
import { AO, MOC, VK, capAo, tongNghe } from './olnghe.js?v=728222';
import { so } from './olwdiem.js?v=728222';
import { givePhu, PHU } from './olphu.js?v=728222';
import { GEMS, GEM_MAX, giveGem } from './olextra.js?v=728222';
import { ORBS, orbsOf } from './olpet.js?v=728222';
import { khoaNhip, khoaDoi } from './olkhoa.js?v=728222';
import { hanhQua } from './olhanh.js?v=728222';
import { giftAdmin5 } from './olng.js?v=728222';
import { giveCos, COS, cosHop, moHetCos } from './olcos.js?v=728222';
import { olBranch, olCap, olExpNeed, OL_CLASS_IDS } from './oldata.js?v=728222';
import { olGainExp } from './online.js?v=728222';
import { matsOf, giveMat, allMats } from './olbreak.js?v=728222';
import { matNeed } from './olpham.js?v=728222';
import { K2_MS } from './olcity.js?v=728222';
import { resetAct } from './olreset.js?v=728222';
import { vdThu, VD_LV } from './olvdai.js?v=728222';
import { save } from './quest.js?v=728222';
import { thuDuoc, chuGame } from './olgg.js?v=728222';
import { BKN, olBiKy, sk2Of } from './olsk2.js?v=728222';
import { skPreload2 } from './olskfx.js?v=728222';

const fmt = n => Math.round(n).toLocaleString('vi-VN'), them = (o, L, n) => { for (const k of L) o.items[k] = (o.items[k] || 0) + n; }, capDo = (o, T, sl) => ogReq(T, sl) <= o.lv ? T : Math.max(1, T - 1);
// toàn bộ phù (đủ 5 cấp, cả lá đã tinh luyện), ngọc, linh châu, mỗi thứ 999, không khóa
KIN.__olPhuNgoc = game => {
  const st = game.state, o = st.ol, N = 999; let a = 0, b = 0; for (const P of PHU) for (let c = 1; c <= 5; c++) { givePhu(st, P.id + c, N); a++; if (P.rf) { givePhu(st, P.id + c + 'r', N); a++; } } for (const Q of GEMS) for (let L = 1; L <= GEM_MAX; L++) { giveGem(st, Q.id + L, N); b++; } const v = orbsOf(o); for (const k of Object.keys(ORBS)) v[k] = (v[k] || 0) + N; khoaNhip(o); return [N, a, b];
};
const QUA = {
  admin1: game => {
    const o = game.state.ol, lv0 = o.lv; let exp = 0; for (let L = o.lv; L < Math.min(o.lv + 10, olCap(o)); L++) exp += olExpNeed(L); exp = Math.max(exp - o.exp, olExpNeed(o.lv)); olGainExp(game, exp); const M = matsOf(o); for (const s of [1, 2]) for (const m of matNeed(s, 5)) M[m.id] = (M[m.id] || 0) + m.need * 2; o.dpFail = 0; o.xem = 1;
    return `Nhận ${fmt(exp)} kinh nghiệm${o.lv > lv0 ? ` (cấp ${lv0} → ${o.lv})` : ''} và nguyên liệu đủ đột phá Tiên phẩm hai lần cho cả kiếp cấp 50 lẫn cấp 90. Bảng Đột phá có nút Thử nghiệm để xem trước cảnh độ kiếp.`;
  },
  admin2: game => {
    const o = game.state.ol, g = ogState(game.state); o.gold += 1e9; o.tt = (o.tt || 0) + 5000; g.stone += 3000; for (let i = 1; i <= 6; i++) them(o, ['hp' + i, 'mp' + i], 99); them(o, ['phuongvu', 'da_mm', 'bua_bh', 'xu', 'que'], 99); them(o, ['vbr', 'bcve', 'sdve', 'dbl'], 20); o.k2Ms = (o.k2Ms || 0) + K2_MS * 3;
    return `Nhận ${fmt(1e9)} bạc, 5.000 tiên thạch, 3.000 đá cường hóa, 99 bình máu và khí mỗi cấp, 99 Phượng Vũ, 99 Đá may mắn, 99 Bùa bảo hộ, 99 Đồng xu may mắn, 99 Quẻ bói, 20 Vạn Bảo Rương, 20 lượt bí cảnh, 20 lượt suy diễn thiên cơ và 180 phút Khu 2.`;
  },
  admin3: game => {
    const st = game.state, o = st.ol, g = ogState(st), T = ogTierOfLv(o.lv), br = olBranch(o); let a = 0, b = 0;
    for (const [sl, v, x] of ogAllKinds()) { const it = ogMake(st, sl, capDo(o, T, sl), 5, { cls: o.cls, v, el: x.el || br, bd: 0 }); if (x.d2) it.d2 = x.d2; delete it._m; g.bag.push(it); a++; }
    for (const p of ['ts', 'sf', 'kc', 'th']) for (const [sl] of OG_SLOTS) { const v = KIN.__olPhaiV(sl, p); if (v == null) continue; const it = ogMake(st, sl, capDo(o, T, sl), 5, { cls: o.cls, v, bd: 0 }); it.lv = 12; g.bag.push(it); b++; }
    for (const sl of ['nhan', 'daychuyen', 'ngocboi']) { g.bag.push(ogMake(st, sl, capDo(o, T, sl), 5, { v: br === 'm' ? 'hs' : 'hn', bd: 1 })); a++; }
    const C = Object.keys(COS).filter(k => cosHop(k, o.cls) && giveCos(game, k)).map(k => COS[k].name);
    return `Nhận ${a} món Thiên phẩm đủ mọi loại, ${b} món Thiên phẩm +12 của bốn trường phái${C.length ? `, trang phục ${C.join(', ')}` : ', trang phục đã có đủ'}. Túi có thể vượt số ô, đồ vẫn giữ nguyên.`;
  },
  admin4: game => { const [N, a, b] = KIN.__olPhuNgoc(game); return `Nhận ${N} lá mỗi loại phù (${a} loại, đủ 5 cấp, cả lá đã tinh luyện), ${N} viên mỗi loại ngọc (${b} loại, cấp 1 tới ${GEM_MAX}) và ${N} mỗi loại linh châu. Tất cả không khóa.`; },
  admin5: game => {
    const st = game.state, o = st.ol, g = ogState(st), T = ogTierOfLv(o.lv), B = KIN.__olBangThu(game); B.mo = { ...(B.mo || {}), hac: 1, sutu: 1, ho: 1, phuong: 1, lan: 1, rong: 1, bang: 1, loc: 1, cungky: 1, quy: 1 }; KIN.__olPetTest(o); o.pets.eggs[3] = (o.pets.eggs[3] || 0) + 3; const p = KIN.__olPetMax(o), t = KIN.__olThuMax(o); KIN.__olPbTest(o);
    for (let i = 0; i < 20; i++) g.bag.push(ogMake(st, OG_SLOTS[i % OG_SLOTS.length][0], Math.max(1, T - 1 - i % 2), i % 4, { cls: OL_CLASS_IDS[Math.floor(Math.random() * OL_CLASS_IDS.length)], bd: i % 2 }));
    return `${p} ${t}, mở đủ thú cưỡi của bang. Thêm 5 trứng hiếm nhất, 20 món đồ thừa cho linh thú ăn và nguyên liệu chế tạo, nâng cấp, thức tỉnh pháp bảo vài lần. Ấp thêm trứng thì nhập lại để linh thú mới đạt tối đa.`;
  },
  admin6: game => { const o = game.state.ol; o.chac = o.chac ? 0 : 1; return o.chac ? 'Đã BẬT chắc chắn thành công: cường hóa, khảm ngọc và yểm phù đều 100%, đập đồ không còn tụt cấp. Nhập lại admin6 để tắt.' : 'Đã TẮT: cường hóa, khảm ngọc và yểm phù trở lại tỉ lệ thường.'; },
  admin7: game => {
    const o = game.state.ol, k2 = sk2Of(o), B2 = olBiKy(o); let nb = 0; for (let i = 0; i < BKN; i++) { const v = Math.min(10, o.lv - B2[i].lv + 1); if (v > 0) { k2[i] = Math.max(k2[i], v); nb++; } } if (nb) skPreload2(B2.filter((s, i) => k2[i])); const cb = nb ? `Học sẵn ${nb} bí kỹ của đạo đang theo tới cấp cao nhất. ` : '';
    if (o.lv < 50) return cb + 'Nghề ẩn mở ở cấp 50, thế lực và ngũ hành ở cấp 60. Lên cấp 50 rồi nhập lại (mã admin1 cho kinh nghiệm).'; const s = giftAdmin5(game); hanhQua(game);
    return `${cb}Nhận Ẩn Môn Lệnh, Thế Lực Lệnh, nguyên liệu nghề ẩn, tàn trang nội công và nguyên liệu học hết năm công pháp ngũ hành. ${s ? s + '.' : 'Đã nhập môn từ trước.'}${o.lv < 60 ? ' Thế lực và ngũ hành cần cấp 60.' : ''}`;
  },
  admin8: game => {
    const st = game.state, o = st.ol, a = KIN.__olQuaDanh(game), B = KIN.__olQuaBang(game), n = KIN.__olYenThu(game); for (const m of ['son', 'lien']) { const q = so(o, m); q.n += 3000; q.t += 3000; } KIN.__olBuonMoi(o, 1); const b = o.buon; b.diem = b.diem || {}; for (const v of VK) { const d = tongNghe(o, v), k = capAo(o, v); b.diem[v] = Math.max(d, MOC[Math.min(2, k)]); }   // mỗi lần nhập giáp lên một cấp
    for (const k of Object.keys(o.bt || {})) if (k.includes('~w#')) delete o.bt[k]; o.bd3 = null; resetAct(game, 'all'); if (o.lv >= VD_LV) vdThu(game, 'diem');
    return `${a} Thêm 3.000 Chiến công, 3.000 Vạn Giới Lệnh. ${B} ${n ? `Đủ điều kiện thành thân với ${n}.` : 'Chưa có đạo lữ nên chưa thành thân được.'} Đủ ba bộ áo đường buôn (${VK.map(v => `${AO[v].n} cấp ${capAo(o, v)}`).join(', ')}) và 100 con thú thồ mỗi loại. Mọi lượt trong ngày, boss và Yêu Đế được làm mới.${o.lv >= VD_LV ? ' Võ Đài: đủ lại 10 ván và thêm 250 điểm.' : ''}`;
  },
};
const CU = { admin9: 'admin8', admin10: 'admin5', admin11: 'admin3', admin12: 'admin4', admin13: 'admin8', admin14: 'admin8' };
// trả về câu báo kết quả, null nếu mã không có
const SKIN = 'c8f248f03757f4f017b4ae145bf2d84dbe91cb887119f52c001c013de3599a00';   // chỉ giữ băm SHA-256 của mã trang phục, đọc mã nguồn không ra mã thật
const bam = async C => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(C)))].map(x => x.toString(16).padStart(2, '0')).join('');
async function moSkin(game, C) {
  if (await bam(C) !== SKIN) throw new Error('Mã không đúng.');
  const [n, t] = moHetCos(game); if (KIN.__olRefresh) KIN.__olRefresh(); save(game.state); bus.emit('sfx', 'upgrade');
  return n ? `Đã mở đủ ${t} bộ trang phục của nhân vật này. Vào Hành trang, thẻ Trang phục để chọn bộ muốn mặc.` : `Nhân vật này đã có đủ ${t} bộ trang phục.`;
}
// MÃ TẶNG: băm SHA-256 của mã → [khóa ghi nhớ đã nhận (không đổi sau khi phát mã), nguyên liệu đột phá, số lượng]
const TANG = { 'e6b5ad910555d3ca0d4d60528a5252a4580a07b59bae61e3ccdac0bc30d64137': ['tl1', 'thienlien', 1], '794de9e2dd1dccc56789e18397d7cfa3912893d66eb2e1467f627aa241861301': ['tl3', 'thienlien', 3], '4a0c88994bd370c19ac7062b4c8e7234d468157dd933a2f834b2c8a834bd8a12': ['tl3b', 'thienlien', 3] };
async function moTang(game, C) {
  const q = TANG[await bam(C)]; if (!q) throw new Error('Mã không đúng.'); const o = game.state.ol, D = o.maQ || (o.maQ = {}), [k, id, n] = q; if (D[k]) throw new Error('Nhân vật này đã nhận mã này rồi.');
  D[k] = 1; khoaDoi(game, () => giveMat(game, id, n));   // quà mã tặng khóa theo người: dùng được, không bán hay giao dịch được
  if (KIN.__olRefresh) KIN.__olRefresh(); save(game.state); bus.emit('sfx', 'upgrade'); return `Nhận ${n} ${allMats().find(m => m.id === id).name}. Mỗi nhân vật nhận mã này một lần.`;
}
export function redeem(game, code) {
  const C = String(code || '').trim().toLowerCase(); if (/^skin-/.test(C)) return moSkin(game, C); if (/^qua-/.test(C)) return moTang(game, C); if (/^chu-/.test(C)) return chuGame(C).then(() => 'Tài khoản này từ nay là tài khoản chủ game: dùng được mã admin1 tới admin8 và các nút đặt lại.'); if (!thuDuoc()) return null; if (CU[C]) return `Mã này đã gộp vào ${CU[C]}, bạn nhập ${CU[C]} nhé.`; const f = QUA[C]; if (!f) return null; game.state.ol.thuMa = 1;   // nhân vật đã dùng mã thử thì không ghi tên lên bảng xếp hạng chung
  const s = f(game); if (KIN.__olRefresh) KIN.__olRefresh(); save(game.state); bus.emit('sfx', 'upgrade'); return s;
}
KIN.__olMa = redeem;
// nhân vật vừa được đưa về mức bình thường (olnan.js): phát một bộ đồ Lương phẩm đúng cấp, mặc sẵn, rồi báo cho người chơi biết
HX.tick.push(game => {
  const st = game.state, o = st && st.online && st.ol; if (!o || !o.nanDo || game.mode !== 'play' || game.cutscene || ui.ask) return; delete o.nanDo; const g = ogState(st); let vk = null;
  for (const [sl] of OG_SLOTS) { let t = 1, it = null; while (t < OG_T && ogReq(t + 1, sl) <= o.lv) t++; for (let i = 0; i < 30 && !(it && ogFits(st, it)); i++) it = ogMake(st, sl, t, 1, { cls: o.cls, bd: 1 }); g.bag.push(it); g.on[sl] = it.uid; if (sl === 'vukhi') vk = it; }
  g.stone = Math.max(g.stone || 0, 100); if (KIN.__olRefresh) KIN.__olRefresh(); save(st);
  askBox({ title: 'Nhân vật đã được chỉnh lại', icon: vk ? (c, x, y, s) => ogIcon(c, vk, x, y, s) : null, lines: [[`Số liệu của nhân vật này vượt xa mức có thể có ở cấp ${o.lv}, nên chủ game đã đưa về mức bình thường.`, '#ffe9b0', true], [`Còn lại: ${fmt(o.gold)} bạc và một bộ đồ Lương phẩm đúng cấp, đã mặc sẵn.`], [`Điểm tiềm năng (${fmt(o.pts)}) và điểm kỹ năng (${fmt(o.skPts)}) đã trả lại đủ, mở bảng Nhân vật và bảng Kỹ năng để cộng lại.`], ['Cấp độ, bang hội, đạo lữ, nhiệm vụ chính và trang phục giữ nguyên.', '#9fe68a']], no: 'Đóng', btn: 'Đã hiểu', fn: () => {} });
});
