// ============================================================
// AI KÊU TIẾNG GÌ (bản Online): dịch sự kiện của game sang tiếng thật (sfx.js), chọn nhạc và âm nền theo bản đồ, theo việc đang diễn ra
//  · Mỗi nhân vật một chất tiếng: quyền sư quyền phong, kiếm sư kim loại, ảnh sát phi đao, tinh xạ tinh quang, hỏa pháp lửa, băng tâm băng; ma đạo pha thêm tiếng ma
//  · Bộ mới: mỗi phái mỗi đạo một bó riêng, mỗi chiêu một tiếng liền từ lúc ra tay tới lúc chạm, khớp với hình. Bộ trước (chọn trong bảng Âm lượng): hai tiếng ghép, lúc ra tay và lúc chạm
//  · Quái kêu theo loài, bước chân theo mặt đất, thú cưỡi có tiếng riêng
// ============================================================
import { W, H, gfx, input } from './core.js?v=327681';
import { audio, toggleMute, datAm, doiBo, phat, chonNhac, chonNen, keo, taiBo, giaiSan, amCo } from './sfx.js?v=327681';
import { OL_SKILLS, OL_SKILLS_MA } from './oldata.js?v=327681';
import { HX } from './olx.js?v=327681';
import { ui, button } from './ui.js?v=327681';
import { panel, txt, INK, GOLD, DIM } from './olui.js?v=327681';

const G = () => globalThis.__tldGame, now = () => performance.now(), rnd = Math.random;
globalThis.__olTai = () => { const g = G(); return g && g.player && g.state && g.state.online ? g.player : null; };
// ---------- CHẤT TIẾNG TỪNG NHÂN VẬT ----------
const CHAT = { tadiem: 'quyen', nguykhisuong: 'kiem', tantamtu: 'phi', covandao: 'sao', duchongnhan: 'hoa', tadaouan: 'bang' }, VUNG = { quyen: 'quyen_vung', kiem: 'kiem_vung', phi: 'phi_vung', sao: 'sao_ban', hoa: 'hoa_ban', bang: 'bang_ban' };
// chiêu 1–9 của hai đạo: [ra tay, chạm, chạm thêm]
const Q = 'q_dat', T = 'troi', C = ['buff_chinh'], M = ['buff_ma'];
const BANG = {
  tadiem: [[['quyen_vung', 'quyen_trung'], ['q_mua', 'quyen_trung'], C, ['set_2', 't_set'], ['q_rong', Q], C, ['quyen_vung', Q], ['q_rong', 'q_vuot'], ['q_rong', T]], [['ma_ban', 'quyen_trung'], ['ma_hut', Q], M, ['ma_ban', 'q_vuot'], ['ma_ban', Q], M, ['hu_khong', 'q_mua'], ['ma_lua', Q], ['ma_ban', T]]],
  nguykhisuong: [[['kiem_vung', 'kiem_trung'], ['kiem_vung', 'k_roi'], C, ['k_xoay', 'kiem_trung'], ['kiem_vung', 'k_set'], C, ['k_xoay', 'k_roi'], ['k_mua', 'k_roi', Q], ['k_xoay', T]], [['ma_ban', 'kiem_trung'], ['kiem_vung', 'a_cat'], M, ['ma_ban', 'k_roi', Q], ['ma_hut', 'k_roi'], M, ['hu_khong', 'k_mua'], ['set_2', 'k_set', 'k_roi'], ['ma_hut', T]]],
  tantamtu: [[['phi_vung', 'phi_trung'], ['phi_vung', 'a_cat'], C, ['a_hoa', 'phi_trung'], ['hu_khong', 'a_cat'], C, ['a_hoa', 'a_cat'], ['a_chuong', Q], ['a_hoa', T]], [['ma_ban', 'phi_trung'], ['ma_ban', 'a_hoa'], M, ['a_hoa', 'ma_trung'], ['a_ran', 'q_vuot'], M, ['phi_vung', 'a_cat'], ['a_chuong', 'ma_lua'], ['a_hoa', T]]],
  covandao: [[['sao_ban', 'sao_trung'], ['sao_ban', 't_co'], C, ['t_set', 'sao_trung'], ['sao_ban', 'kiem_trung'], C, ['t_co', Q], ['t_thien', 'k_roi'], ['t_co', T]], [['ma_ban', 'sao_trung'], ['ma_ban', 'h_no'], M, ['ma_hut', 'ma_trung'], ['t_thien', 'h_no'], M, ['q_rong', 'q_vuot'], ['hu_khong', 'h_no'], ['ma_hut', T]]],
  duchongnhan: [[['hoa_ban', 'hoa_trung'], ['h_phuong', 'hoa_trung'], C, ['h_phuong', 'h_no'], ['hoa_ban', 'h_no'], C, ['h_rong', 'h_no'], ['h_phuong', 'h_no', 'hoa_trung'], ['hoa_ban', T]], [['hoa_ban', 'ma_trung'], ['ma_lua', 'hoa_trung'], M, ['ma_lua', 'h_no'], ['ma_lua', 'hoa_trung'], M, ['ma_lua', 'q_vuot'], ['h_phuong', 'h_no'], ['ma_lua', T]]],
  tadaouan: [[['bang_ban', 'bang_trung'], ['kiem_vung', 'bang_trung'], C, ['b_rong', 'bang_trung'], ['bang_ban', 'b_bao'], C, ['b_rong', 'bang_trung'], ['bang_ban', 'b_kiem'], ['bang_ban', T]], [['ma_ban', 'bang_trung'], ['b_bao', 'bang_trung'], M, ['bang_ban', 'bang_trung'], ['hu_khong', 'b_bao'], M, ['hu_khong', 'b_kiem'], ['b_rong', 'b_bao'], ['bang_ban', T]]],
};
const CHIEU = new Map(), CM = new Map(); for (const [L, j] of [[OL_SKILLS, 0], [OL_SKILLS_MA, 1]]) for (const c in L) L[c].forEach((s, i) => { const q = BANG[c] && BANG[c][j][i]; if (q) { CHIEU.set(s, q); CM.set(s, [`${c}_${j ? 'm' : 'p'}:${i + 1}`, i]); } });
// giây từ lúc phát tới lúc chạm trong tiếng của từng ô chiêu; phái và đạo → tên bó
const TC = [0.35, 0.45, 0, 0.55, 0.6, 0, 0.7, 0.8, 0.55], BO = (c, b) => audio.bo !== 'cu' && CHAT[c] ? `${c}_${b === 'm' ? 'm' : 'p'}` : null;
// chiêu nghề ẩn, thế lực, ngũ hành: theo tên nguồn
const NGOAI = { dan: ['hoa_ban', 'h_no'], tran: ['ngu_hanh', 't_co'], phu: ['a_hoa', 't_set'], chapphap: ['set_2', 'kiem_trung'], thiendinh: ['t_thien', 't_set'], diaphu: ['ma_lua', 'ma_trung'], thantai: ['bac', 'sao_trung'], gianho: ['kiem_vung', 'a_cat'], h: ['ngu_hanh', 'h_no'] };
// ---------- QUÁI KÊU THEO LOÀI ----------
const DA = /khôi|thạch|nham|giáp|sơn quân|cự nhân|tượng|quy\b/i, MAQ = /quỷ|hồn|ma\b|thi\b|tà|yêu nữ|linh tướng|âm|minh|huyết/i, NGUOI = /tặc|vệ|đệ tử|binh|tướng|kiếm|tu sĩ|sát thủ|cướp|giặc|đao|thiên nữ|tiên nữ/i, LOAI = new Map();
const loai = e => { const n = (e && (e.olName || (e.d && e.d.name))) || ''; let k = LOAI.get(n); if (!k) { k = DA.test(n) ? 'da' : MAQ.test(n) ? 'ma' : NGUOI.test(n) ? 'nguoi' : 'thu'; LOAI.set(n, k); } return k; };
const isBoss = e => !!(e && (e.olKind === 'boss' || e.olKind === 'world' || e._wb || (e.d && e.d.boss)));
// ---------- MẶT ĐẤT, ÂM NỀN, NHẠC CỦA TỪNG BẢN ĐỒ ----------
const goc = id => String(id || '').replace(/^ol_/, '').replace(/_boss$/, '');
const VUNGD = [[/^(vanson|lacduong|kimlang|thuongthanh|thienkiem|cho|voluat|thuong)$/, 'thanh', 'da', 'town'], [/^(matinh|thaihuyen|quylinh|honghoa|phuhoa|danha|vantran)$/, 'nuoc', 'da', 'sect'], [/^(luanvo|vandao|quangtruong)/, 'nui', 'da', 'sect'],
  [/^(bangphong|bangviem|th_)/, 'bang', 'cat', 'wild'], [/^(haigiac|bonglai)/, 'bien', 'go', 'wild'], [/^huyethai/, 'bien', 'nuoc', 'dark'], [/^hoadiem/, 'lua', 'da', 'wild'], [/^(diacung|longuyen|kiemtrung|thienco|phungoc|linh)/, 'hang', 'da', 'dark'], [/^(umminh|tm_|mavuc|hoangtuyen|huyetnhai|tula|tamma|nc)/, 'ma', 'da', 'dark'],
  [/^(hoangmac|quanhung)/, 'sa_mac', 'cat', 'wild'], [/^(truclam|vanthu|ql_|manhoang|hacthi|tieu)/, 'rung', 'co', 'wild'], [/^(phudao|tienkhu|vanhai|tinhha|dangtien|daotri|tienlo|tiencung|vangioi|vg_|ydao|thanminh|tien)/, 'tien', 'da', 'heaven'], [/^(hh_|duocvien|tinh)/, 'nuoc', 'co', 'wild'], [/^(loitrach|loidai|thienkiep)/, 'nui', 'da', 'heaven'], [/./, 'nui', 'co', 'wild']];
const DAT = {}; const vung = id => DAT[id] || (DAT[id] = VUNGD.find(q => q[0].test(goc(id))));
const DANHTRAN = { son: 1, lien: 1, war: 1, lm: 1, duel: 1, pvp: 1, team: 1 };   // hoạt động đánh trận đông người
let canhBoss = 0, canhTran = 0, mood = '';
function bai(g) {
  if (!g || !g.state || !g.state.online || !g.scene || (g.mode && g.mode !== 'play')) return 'title'; if (g._kiep) return 'kiep'; const id = g.scene.id, n = now(), p = g.player, V = vung(id), D = g._inst;
  if (p && !p.dead) for (const e of g.enemies || []) if (!e.dead && isBoss(e) && Math.hypot(e.x - p.x, e.y - p.y) < 620 && (e.hp < e.maxHp || Math.hypot(e.x - p.x, e.y - p.y) < 420)) { canhBoss = n + 6000; break; }
  if (n < canhBoss) return 'boss'; if (D && DANHTRAN[D.kind]) return 'battle'; if (g._linhmach) return 'battle'; if (globalThis.__olTieuNhac && globalThis.__olTieuNhac(g)) return 'route'; if (n < canhTran) return 'battle'; return V[3];
}
let kn = 0, nen = '', boMinh = '';
HX.tick.push((g, dt) => {
  if ((kn -= dt) > 0) return; kn = 0.4; const m = bai(g); if (m !== mood) { mood = m; chonNhac(m); } const v = g._kiep ? '' : vung(g.scene.id)[1]; if (v !== nen) { nen = v; chonNen(v); }
  const o = g.state.ol || {}, p = g.player; { const b = BO(o.cls, o.br); if (b && b !== boMinh) { boMinh = b; taiBo(b).then(() => giaiSan([b + ':v', b + ':t'])); } } keo('kiep_may', g._kiep ? 0.9 : 0); keo('linh_khi', g._kiep ? (globalThis.__olKiepTu && globalThis.__olKiepTu() ? 0.95 : 0.3) : p && p._v && p._v.sit ? 0.32 : 0); keo('kiem_bay', o.mountOn && o.mount === 'ngukiem' && p && !p.dead && !g._kiep ? 0.16 : 0); keo('luc_lac', globalThis.__olThuGan ? globalThis.__olThuGan(g) : 0);
});
globalThis.__olNhac = m => { if (m === 'boss') { canhBoss = now() + 5000; return; } const g = G(); if (!g || !g.state || !g.state.online || m === 'title') { mood = 'title'; chonNhac('title'); chonNen(''); nen = ''; for (const k of ['kiep_may', 'linh_khi', 'kiem_bay', 'luc_lac']) keo(k, 0); } else { taiBo('chien').then(() => giaiSan(['kiem_vung', 'quai_chet', 'thu_can', ...san(g)])); setTimeout(() => { taiBo('lon'); taiBo('chieu'); if (audio.bo === 'cu') taiBo('cu'); }, 5000); } };
const san = g => { const o = g.state.ol, c = o && CHAT[o.cls], b = c && BO(o.cls, o.br); return c ? [...(b ? [] : [VUNG[c], c + '_trung']), 'chi_mang', 'xuyen_giap', 'ne'] : []; };
globalThis.__olTran = (s = 8) => { canhTran = now() + s * 1000; };   // vào trận (bang chiến, linh mạch…): nhạc chiến trận thêm s giây

// ---------- BẢNG DỊCH ----------
const laMinh = p => !!(p && p.isPlayer), nhanh = p => { const g = G(); return laMinh(p) ? (g && g.state && g.state.ol && g.state.ol.br) || 'p' : (p && p.h && p.h.br) || 'p'; }, lop = p => { const g = G(); return laMinh(p) ? g && g.state && g.state.ol && g.state.ol.cls : p && (p.cls || (p.h && p.h.cls)); };
const NU = { nguykhisuong: 1, tantamtu: 1, duchongnhan: 1, tadaouan: 1 }; let tDau = 0, tGam = 0;
// tiếng tên cũ còn dùng ở vài nơi → tiếng mới
const CU = { click: 'ui_cham', blip: 'ui_cham', ding: 'ui_bao', upgrade: 'nv_xong', pop: 'ui_mo', soul: 'hoc_chieu', boss: 'boss_canh', crash: 'boss_dap', thunder: 't_set', doom: 'hu_khong', parry: 'phan_don', heal: 'hoi_mau', door: 'cong', portal: 'dich_chuyen', phoenix: 'h_phuong', ice: 'bang_trung', gun: 'set_2', victory: 'thang', sys_fail: 'ui_loi', lotus: 'a_hoa', horn: 'boss_canh', memory: 'nhat_hiem', boot: 'hoc_chieu', phap_bao: 'phap_bao' };
const VAO = { ui_cham: 0.75, ui_bao: 0.8, ui_mo: 0.8 };
const NHIP = {
  // chiêu: { s chiêu, by người ra chiêu, tg mục tiêu, ht giây tới lúc chạm }
  chieu(o, p) { const b = o.by, me = laMinh(b), x = me ? undefined : b && b.x, y = b && b.y, k = me ? 1 : 0.5, L = CHIEU.get(o.s) || NGOAI[(o.s.ng || o.s.src || o.code || '').split(':')[0].replace(/\d.*$/, '')] || (o.s.t === 'buff' || o.s.t === 'pbuff' || o.s.t === 'heal' ? (nhanh(b) === 'm' ? M : C) : ['hoc_chieu', 'sao_trung']); if (!me && gfx.war && rnd() < 0.55) return;
    const C = audio.bo !== 'cu' && CM.get(o.s); if (C) return p(C[0], { x, y, v: me ? 1 : 0.5, d: TC[C[1]] ? Math.max(0, (o.ht ?? TC[C[1]]) - TC[C[1]]) : 0, gap: 80, giu: 1 });
    p(L[0], { x, y, v: k * (L[1] ? 0.8 : 1), gap: 80 }); if (L[1] && o.tg) p(L[1], { x: me ? undefined : o.tg.x, y: o.tg.y, v: k, d: Math.max(0, (o.ht ?? 0.5) - 0.02), gap: 80 }); if (L[2] && o.tg && me) p(L[2], { v: 0.75, d: (o.ht ?? 0.5) + 0.05, gap: 80 }); },
  // vung tay đánh thường
  vung(o, p) { const c = CHAT[lop(o.by)] || 'quyen', me = laMinh(o.by), b = BO(lop(o.by), nhanh(o.by)); if (!me && gfx.war && rnd() < 0.6) return; p(b ? b + ':v' : nhanh(o.by) === 'm' && c === 'sao' ? 'ma_ban' : VUNG[c], { x: me ? undefined : o.by && o.by.x, y: o.by && o.by.y, v: me ? 0.8 : 0.4 }); if (me && now() - tDau > 5200 && rnd() < 0.16) { tDau = now(); p(NU[lop(o.by)] ? 'dau_nu' : 'dau_nam', { v: 0.32, d: 0.04 }); } },
  // đòn chạm mục tiêu: by người đánh, tg mục tiêu, km kiểu (c chí mạng, x xuyên giáp, b cả hai), kn lần đầu của đòn, sk là chiêu (chiêu đã có tiếng chạm riêng)
  trung(o, p) { const b = o.by, me = laMinh(b), t = o.tg, x = t && t.x, y = t && t.y; if (o.km && o.kn && me) { if (o.km !== 'x') p('chi_mang', { v: 0.95, gap: 120 }); if (o.km !== 'c') p('xuyen_giap', { v: 0.9, gap: 120, d: o.km === 'b' ? 0.05 : 0 }); } if (o.sk) return; const c = CHAT[lop(b)] || 'quyen', B = BO(lop(b), nhanh(b)); p(B ? B + ':t' : nhanh(b) === 'm' && (c === 'quyen' || c === 'sao') ? 'ma_trung' : c + '_trung', { x: me ? undefined : x, y, v: me ? 0.85 : 0.38, gap: 70 }); },
  // mình bị đánh trúng
  bidanh(o, p) { const b = o.by, l = b && (b.isHero || b._net) ? '' : loai(b); if (l) p(l === 'thu' ? 'con_trung' : l === 'da' ? 'quyen_trung' : l === 'ma' ? 'ma_trung' : 'kiem_trung', { v: 0.6, gap: 140 }); else { const B = BO(lop(b), nhanh(b)); p(B ? B + ':t' : (CHAT[lop(b)] || 'quyen') + '_trung', { v: 0.75, gap: 110 }); } if (now() - tDau > 2600 && rnd() < 0.3) { tDau = now(); const g = G(); p(NU[g && g.state.ol && g.state.ol.cls] ? 'dau_nu' : 'dau_nam', { v: 0.7, d: 0.03 }); } },
  ne(o, p) { p('ne', { v: 0.7, gap: 160 }); }, phandon(o, p) { p('phan_don', { v: 0.7, gap: 260 }); },
  quaidanh(o, p) { const e = o.by, l = loai(e), v = 0.55; if (isBoss(e)) return p('boss_dap', { x: e.x, y: e.y, v: 0.7, gap: 300 }); p(l === 'thu' ? 'thu_can' : l === 'ma' ? 'ma_quy' : l === 'da' ? 'da_quai' : 'kiem_vung', { x: e.x, y: e.y, v: l === 'nguoi' ? 0.4 : v, gap: l === 'ma' || l === 'da' ? 420 : 110 }); if (l === 'thu' && now() - tGam > 4200 && rnd() < 0.25) { tGam = now(); p('thu_gam', { x: e.x, y: e.y, v: 0.5 }); } },
  death(o, p) { const e = o.by; if (e && isBoss(e)) return p('boss_chet', { v: 1 }); if (e && e.isPlayer) return p('chet', { v: 0.9 }); const x = e && e.x, y = e && e.y; if (e && (e.isHero || e._net)) return p('chet', { x, y, v: 0.5, gap: 200 }); p('quai_chet', { x, y, v: 0.65, gap: 70 }); },
  step(o, p) { const g = G(), s = g && g.state && g.state.ol; if (!g || !g.scene) return; if (s && s.mountOn && g.player && !g._kiep) { if (s.mount === 'sutu' || s.mount === 'bo') { p('buoc_' + vung(g.scene.id)[2], { v: 0.9, p: 0.72, gap: 200 }); } return; } p('buoc_' + vung(g.scene.id)[2], { v: 0.8, gap: 150 }); },
  dash(o, p) { p('luot', { v: 0.8 }); }, qihit(o, p) { NHIP.trung({ by: o.by || (G() && G().player), tg: o.tg }, p); }, hurt(o, p) { if (o.by) NHIP.bidanh(o, p); else p('ui_loi', { v: 0.9 }); },
};
for (const k of ['swing', 'punch', 'kick', 'palm', 'hgkc', 'qi', 'qi1', 'qi2', 'qi3']) NHIP[k] = (o, p) => NHIP.vung({ by: o.by || (G() && G().player) }, p); for (const k of ['hit', 'choke']) NHIP[k] = (o, p) => NHIP.trung({ by: o.by || (G() && G().player), tg: o.tg }, p); NHIP.enemyswing = (o, p) => o.by ? NHIP.quaidanh(o, p) : p('thu_can', { v: 0.5 }); NHIP.thud = (o, p) => p('boss_dap', { v: 0.3, gap: 900 });
globalThis.__olTieng = (o, p) => { const f = NHIP[o.n]; if (f) return f(o, p); const n = CU[o.n] || o.n; p(n, { ...o, v: (o.v ?? 1) * (VAO[n] ?? 1) }); };
// mở, đóng bảng
let bang = null; HX.tick.push(() => { const b = ui.panel || null; if (b === bang) return; if (b && !bang) phat('ui_mo', { v: 0.55, gap: 200 }); else if (!b) phat('ui_dong', { v: 0.5, gap: 200 }); bang = b; });
globalThis.__olAmCo = () => ({ ...amCo(), bai: mood, vung: nen });

// ---------- BẢNG ÂM LƯỢNG ----------
let KEOT = null;   // thanh đang kéo
export function drawAmPanel(ctx) {
  const w = 640, h = 444, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97 }); txt(ctx, 'Âm lượng', x + w / 2, y + 44, 25, GOLD, { align: 'center', bold: true }); button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  [['vM', 'Nhạc và âm nền', 'nhạc của từng vùng, gió, suối, rừng'], ['vS', 'Hiệu ứng', 'chiêu thức, quái, bước chân, giao diện']].forEach(([k, n, d], i) => {
    const cy = y + 84 + i * 92, bx = x + 40, bw = w - 80 - 74, v = audio[k], mx = input.mouse.x, my = input.mouse.y; txt(ctx, n, bx, cy + 14, 18, INK, { bold: true }); txt(ctx, d, bx + bw + 74, cy + 14, 13, DIM, { align: 'right' });
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.roundRect(bx, cy + 34, bw, 14, 7); ctx.fill(); if (v > 0) { const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#a5551d'); g.addColorStop(1, '#ffd76a'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, cy + 34, Math.max(14, bw * v), 14, 7); ctx.fill(); }
    ctx.fillStyle = '#fff2c4'; ctx.strokeStyle = '#6b3a12'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bx + bw * v, cy + 41, 13, 0, 7); ctx.fill(); ctx.stroke(); txt(ctx, Math.round(v * 100) + '%', bx + bw + 74, cy + 47, 18, v > 0 ? '#ffe28a' : DIM, { align: 'right', bold: true });
    if (input.mouse.down && (KEOT === k || (!KEOT && mx > bx - 16 && mx < bx + bw + 16 && my > cy + 18 && my < cy + 64))) { KEOT = k; const u = Math.max(0, Math.min(1, Math.round((mx - bx) / bw * 10) / 10)); if (u !== audio[k]) { datAm(k, u); if (k === 'vS') phat('ui_bao', { gap: 120 }); } }
    ui.buttons.push({ x: bx - 16, y: cy + 18, w: bw + 32, h: 46, onClick: () => { datAm(k, (input.mouse.x - bx) / bw); } }); }); if (!input.mouse.down) KEOT = null;
  // tiếng đánh thường và tung chiêu: bộ mới hoặc bộ trước, đổi là nghe thử ngay
  const by = y + 268; txt(ctx, 'Tiếng đánh, tung chiêu', x + 40, by + 26, 18, INK, { bold: true }); [['moi', 'Bộ mới'], ['cu', 'Bộ trước']].forEach(([k, n], i) => button(ctx, n, x + 300 + i * 156, by, 146, 42, () => { doiBo(k); boMinh = ''; const o = (G() && G().state && G().state.ol) || {}, b = BO(o.cls, o.br); (b ? taiBo(b) : taiBo('chien')).then(() => phat(b ? b + ':v' : VUNG[CHAT[o.cls]] || 'kiem_vung', { gap: 0 })); }, { size: 15.5, primary: audio.bo === k }));
  button(ctx, audio.muted ? 'Đang tắt hết · bật lại' : 'Tắt hết âm thanh', x + w / 2 - 130, y + h - 104, 260, 42, () => toggleMute(), { size: 15.5, primary: audio.muted }); txt(ctx, 'Nhạc và hiệu ứng chung dựng bằng ElevenLabs (elevenlabs.io) · tiếng riêng của từng phái viết cùng ChatGPT', x + w / 2, y + h - 26, 13, DIM, { align: 'center', max: w - 40 });
}
