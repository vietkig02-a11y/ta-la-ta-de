// DUYỆT CHIÊU (bản Online): xem và thử toàn bộ chiêu của 6 hệ ngay trong game, đánh dấu Duyệt / Cần sửa + ghi chú, xuất kết quả gửi lại để sửa.
// Mở: Chức năng → "Duyệt chiêu". Thử chiêu không tốn chân khí, hồi chiêu 0.6 giây; "Gọi bù nhìn" đặt 5 hình nhân đứng yên để đánh thử.
import { KIN } from './hk.js?v=728222';
import './core.js?v=728222';
import { ui, button, toast, FONT } from './ui.js?v=728222';
import { OL_CLASSES, OL_SKILLS, OL_SKILLS_MA, OL_MAPS } from './oldata.js?v=728222';
import { olCast, spawnMob } from './online.js?v=728222';
import { skPreload, skPreload2 } from './olskfx.js?v=728222';
import { BK0, OL_SKILLS2 } from './olsk2.js?v=728222';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
const TYPE = { bolt: 'Bay tới từng mục tiêu', hit: 'Giáng từng mục tiêu', pin: 'Ghim 1 mục tiêu', multi: 'Nhiều mục tiêu', chain: 'Nảy liên tiếp', storm: 'Mưa vật bay', drop5: 'Giáng 5 mục tiêu', proj: 'Phóng xuyên', cone: 'Quét hình nón', nova: 'Nổ quanh thân',
  strike: 'Giáng đòn vùng', rain: 'Mưa đòn vùng', dash: 'Lướt chém', buff: 'Tự cường hóa', heal: 'Hồi máu', pbuff: 'Buff tổ đội' };
const KEY = 'tld_duyet';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
const store = R => { try { localStorage.setItem(KEY, JSON.stringify(R)); } catch (e) {} };
const R0 = { cls: null, br: null, page: 0, bk: 0 };
const skList = (cls, br) => (R0.bk ? OL_SKILLS2[cls][br === 'm' ? 'm' : 'p'] : br === 'm' ? OL_SKILLS_MA[cls] : OL_SKILLS[cls]) || [];
const rKey = (cls, br) => (br === 'm' ? cls + ':m' : cls) + (R0.bk ? ':b' : '');
const nap = () => { if (R0.bk) skPreload2(skList(R0.cls, R0.br)); else skPreload(R0.cls, R0.br); };
// mở bảng ở nhánh ma đạo (nút "Test chiêu ma" trong Chức năng)
export function openReview(br) { if (br) { R0.br = br; R0.cls = null; } ui.olReview = true; }
KIN.__olReviewOpen = openReview;

function dummies(game) {
  const p = game.player, m = OL_MAPS[game.scene.id], type = (m && m.mobs[0][0]) || 'ol_n5';
  game.enemies = game.enemies.filter(e => !e._dummy);
  for (let j = 0; j < 5; j++) { const a = -0.9 + j * 0.45, x = p.x + Math.cos(a) * 260, y = p.y + Math.sin(a) * 150;
    const e = spawnMob(game, type, 'Bù nhìn', 1, x, y, 'mob'); if (!e) continue;
    e._dummy = true; e.maxHp = e.hp = 5e7; e.olAtk = 0; e.olExp = 0; e.olGold = 0; e._olCd = 1e9; e.olAggro = 0; e.d.speed = 0; e.speed = 0; e.olName = 'Bù nhìn · thử chiêu'; e.olHome = [x, y]; }
  toast('Đã gọi 5 bù nhìn đứng yên quanh bạn.', true);
}
function exportRes() {
  const R = load(), lines = ['KẾT QUẢ DUYỆT CHIÊU · Ta Là Tà Đế Online', ''];
  for (const br of ['o', 'm']) for (const [cls, C] of Object.entries(OL_CLASSES)) { lines.push(`== ${C.name} (${C.who}) · ${br === 'm' ? 'Ma đạo' : 'Chính đạo'} ==`);
    skList(cls, br).forEach((s, i) => { const r = (R[rKey(cls, br)] || {})[i] || {}; lines.push(`${r.s === 'ok' ? '✓ Duyệt' : r.s === 'fix' ? '✎ Cần sửa' : '· Chưa xem'} · ${i + 1}. ${s.name}${r.note ? ' — ' + r.note : ''}`); });
    lines.push(''); }
  const txt = lines.join('\n');
  try { navigator.clipboard && navigator.clipboard.writeText(txt); } catch (e) {}
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = 'duyet_chieu.txt'; document.body.append(a); a.click(); a.remove(); } catch (e) {}
  toast('Đã chép kết quả và tải file duyet_chieu.txt — gửi lại để sửa chiêu.', true);
}
KIN.__olReviewDraw = (ctx, game) => {
  const o = game.state.ol, R = load(); if (!R0.br) R0.br = o.br === 'm' ? 'm' : 'o'; if (!R0.cls) { R0.cls = o.cls; nap(); }
  const cls = R0.cls, br = R0.br, rk = rKey(cls, br), C = OL_CLASSES[cls], L = skList(cls, br), x = 10, y = 4, w = 580, rh = 56, h = 150 + L.length * rh;
  ctx.fillStyle = 'rgba(20,13,8,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, 'Duyệt chiêu thức', x + 16, y + 26, 18, GOLD, { bold: true });
  let done = 0, all = 0; for (const b of ['o', 'm']) for (const [k] of Object.entries(OL_CLASSES)) skList(k, b).forEach((_, i) => { all++; const q = R[rKey(k, b)]; if (q && q[i] && q[i].s) done++; });
  text(ctx, `Đã xem ${done}/${all}`, x + 160, y + 26, 12, DIM);
  button(ctx, 'Gọi bù nhìn', x + w - 318, y + 8, 100, 26, () => dummies(game), { size: 11 });
  button(ctx, '⬇ Xuất kết quả', x + w - 212, y + 8, 120, 26, exportRes, { size: 11, primary: true });
  button(ctx, '✕', x + w - 40, y + 8, 30, 26, () => { ui.olReview = false; }, { size: 12 });
  // 6 hệ
  Object.entries(OL_CLASSES).forEach(([k, K], i) => button(ctx, `${K.name}`, x + 10 + i * 94, y + 42, 90, 28, () => { R0.cls = k; nap(); }, { size: 10, primary: k === cls, col: rgb(K.col) }));
  text(ctx, `${C.who} · ${C.ranged ? 'tầm xa' : 'cận chiến'}`, x + 16, y + 92, 12, rgb(C.col), { max: 190 });
  button(ctx, R0.bk ? 'Bí kỹ' : 'Chiêu gốc', x + w - 356, y + 75, 110, 24, () => { R0.bk = R0.bk ? 0 : 1; nap(); }, { size: 11, col: '#ffe9b0' });
  [['o', '☯ Chính đạo'], ['m', '☠ Ma đạo']].forEach(([b, nm], j) => button(ctx, nm, x + w - 238 + j * 116, y + 75, 110, 24, () => { R0.br = b; nap(); }, { size: 11, primary: br === b, col: b === 'm' ? '#ff7a9a' : '#ffe9b0' }));
  L.forEach((s, i) => { const yy = y + 104 + i * rh, r = (R[rk] || {})[i] || {};
    ctx.fillStyle = r.s === 'ok' ? 'rgba(110,220,120,0.12)' : r.s === 'fix' ? 'rgba(255,160,80,0.14)' : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(x + 10, yy, w - 20, rh - 6, 8); ctx.fill();
    text(ctx, `${i + 1}. ${s.name}`, x + 20, yy + 19, 14, r.s === 'ok' ? '#9fe68a' : r.s === 'fix' ? '#ffb070' : INK, { bold: true, max: 210 });
    text(ctx, `${TYPE[s.t] || s.t} · cấp ${s.lv} · ${s.mp} khí · ${s.cd}s`, x + 232, yy + 19, 10, DIM, { max: 116 });
    text(ctx, r.note ? '✎ ' + r.note : (s.desc || ''), x + 20, yy + 39, 11, r.note ? '#ffcf9a' : DIM, { max: 330 });
    const bx = x + w - 220;
    button(ctx, '▶ Thử', bx, yy + 9, 64, 32, () => { if (!olCast(game, R0.bk ? BK0 + i : i, false, { s, cls })) toast(s.t === 'buff' || s.t === 'heal' || s.t === 'pbuff' ? 'Chiêu hỗ trợ đã dùng.' : 'Cần mục tiêu trong tầm — bấm "Gọi bù nhìn".', false); }, { size: 12, primary: true });
    button(ctx, 'Đạt', bx + 70, yy + 9, 46, 32, () => { const Q = load(); (Q[rk] = Q[rk] || {})[i] = { s: 'ok', note: '' }; store(Q); }, { size: 14, primary: r.s === 'ok' });
    button(ctx, 'Sửa', bx + 122, yy + 9, 54, 32, () => { const n = prompt(`Chiêu "${s.name}" cần sửa thế nào? (hiệu ứng, tầm, số mục tiêu, sát thương…)`, r.note || ''); if (n == null) return; const Q = load(); (Q[rk] = Q[rk] || {})[i] = { s: 'fix', note: n.trim() }; store(Q); }, { size: 12, primary: r.s === 'fix' });
    button(ctx, '↺', bx + 182, yy + 9, 32, 32, () => { const Q = load(); if (Q[rk]) delete Q[rk][i]; store(Q); }, { size: 11 });
  });
};
