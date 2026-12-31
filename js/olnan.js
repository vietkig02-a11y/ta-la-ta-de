// ============================================================
// ĐƯA NHÂN VẬT VỀ MỨC BÌNH THƯỜNG (bản Online): chủ game chỉ đích danh nhân vật có số liệu không thể có ở cấp đó (bản lưu bị sửa từ trước khi có niêm phong và máy chủ kiểm)
//  · NAN: mã nhân vật → { v: lần chỉnh, gold: số bạc sau khi chỉnh, lc: lực chiến hiện trong sổ bang cho tới khi họ vào lại }. Muốn chỉnh ai thì thêm một dòng ở đây VÀ ở NAN trong server/src/web.js (máy chủ chỉ nhận bản lưu đã chỉnh, và cất bản cũ riêng để lấy lại được)
//  · nanLai(s) chạy lúc mở nhân vật (quest.js): dựng lại nhân vật cùng cấp, giữ tên, hệ, bang, đạo lữ, nhiệm vụ chính, trang phục; điểm tiềm năng và kỹ năng trả lại đúng số của cấp để tự cộng; đồ, ngọc, linh thú, pháp bảo… làm lại từ đầu
//  · Vào game thì được phát một bộ đồ Lương phẩm đúng cấp (olma.js: nanDo): cộng hết điểm thì lực chiến ngang người chơi cùng cấp
// ============================================================
import { OL_MUA, OL_BANG } from './olcfg.js?v=742025';
import { OL_RULE, OL_DP, OL_DP2, OL_LVGIFT, olExpNeed } from './oldata.js?v=742025';

export const NAN = { hz5row72zrov: { v: 1, gold: 420000, lc: 40000 } };   // LyLy (31/12/2026): 499,8 triệu bạc và lực chiến 7,68 triệu ở cấp 51
export const nanLc = (id, v) => Object.hasOwn(NAN, id) && v > 1e6 ? NAN[id].lc : v;   // lực chiến người ấy đã ghi trong sổ bang từ trước (olbangs.js)
const so = v => Number.isFinite(+v) ? +v : 0, vat = o => !!o && typeof o === 'object' && !Array.isArray(o);
export function nanLai(s) {
  const c = s && s.ol, N = c && Object.hasOwn(NAN, c.nid || '') ? NAN[c.nid] : null; if (!N || c.nan === N.v) return s;
  const lv = Math.max(1, Math.min(100, so(c.lv) | 0)), dp = lv > 90 ? 2 : lv > 50 ? 1 : 0, Q = OL_LVGIFT.filter(q => q.lv <= lv), tong = k => Q.reduce((a, q) => a + (q[k] || 0), 0);
  const cos = { own: {}, on: '' }, C = vat(c.cos) ? c.cos : {}; for (const k of Object.keys(vat(C.own) ? C.own : {})) if (/^[a-z0-9]{2,20}$/.test(k)) cos.own[k] = 1; if (cos.own[C.on]) cos.on = C.on;
  const tran = (v, m) => Math.max(0, Math.min(m, Math.floor(so(v)))), D = vat(c.dl) && c.dl.id ? c.dl : null, gp = vat(c.gh) && vat(c.gh.p) ? c.gh.p : {}, dv = tran(gp.t, 600);   // đạo lữ vẫn giữ (rương chung thì lấy lại từ máy người kia) · danh vọng
  const dh = k => /^cos_/.test(k) && cos.own[k.slice(4)], ol = {
    ver: 2, mua: OL_MUA, bangV: c.bangV || OL_BANG, xpV: c.xpV, cls: c.cls, br: c.br, brV: 2, _brSeen: c._brSeen, nm: c.nm, nid: c.nid, nkh: c.nkh, lv, exp: tran(c.exp, Math.floor(olExpNeed(lv) * 0.99)),
    pts: OL_RULE.ptsLv * (lv - 1) + (dp >= 1 ? OL_DP.pts : 0) + (dp >= 2 ? OL_DP2.pts : 0) + tong('pts'), skPts: OL_RULE.skLv * (lv - 1) + tong('sk'), attr: { str: 0, agi: 0, vit: 0, int: 0 }, sk: [1, 0, 0, 0, 0], skv: 2, pas: [0, 0, 0, 1], dp, dpPts: dp,
    gold: N.gold, tt: tran(c.tt, 200), items: { hp4: 30, mp4: 20 }, qitems: {}, lvGift: Object.fromEntries(Q.map(q => [q.lv, 1])), kills: tran(c.kills, 3000),
    mq: c.mq, bang: c.bang, cos, title: dh(String(c.title || '')) ? c.title : '', titlesU: Object.fromEntries(Object.keys(vat(c.titlesU) ? c.titlesU : {}).filter(dh).map(k => [k, 1])), hd: c.hd, auto: c.auto, loot: c.loot, login: c.login, maQ: c.maQ, gs: c.gs, nan: N.v, nanDo: 1,
    dl: D ? { id: D.id, ...(D.b ? { b: D.b } : {}), n: D.n, cls: D.cls, br: D.br, lv: D.lv, t: tran(D.t, 36000), pb: tran(D.pb, 30), nhan: D.nhan ? 1 : 0, ok: D.ok || 0, di: D.di ? 1 : 0, at: D.at } : undefined, gh: { p: { n: Math.min(tran(gp.n, 600), dv), t: dv } },
  };
  for (const k in ol) if (ol[k] === undefined) delete ol[k]; return { ...s, bag: {}, learned: {}, skills: {}, points: 0, realm: 0, ol };
}
