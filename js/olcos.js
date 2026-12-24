// Bản Online · TRANG PHỤC: mặc lên thì thay hẳn hình hiển thị của nhân vật (không ảnh hưởng chỉ số trang bị), kèm một chút chỉ số.
// Mỗi nhân vật một bộ Vạn Hóa Tiên Y riêng. Hình trong trận do olkhung.js dựng (người ghép từng bộ phận).
import { bus } from './core.js?v=076245';
import { ui, button, toast, note } from './ui.js?v=076245';
import { save } from './quest.js?v=076245';
import { txt, GOLD, INK, DIM } from './olui.js?v=076245';
import { OL_CLASSES, OL_CLASS_IDS } from './oldata.js?v=076245';
import { cell } from './olart.js?v=076245';

const vn = n => Math.round(n).toLocaleString('vi-VN'), rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
export const COS = { tienyi: { name: 'Vạn Hóa Tiên Y', tt: 200, gold: 600000, b: { atk: 0.03, hp: 0.03, defp: 0.03 }, d: { tadiem: 'Áo gấm bạch kim thêu vân long, dải lụa bảy sắc.', nguykhisuong: 'Giáp vai lông bạc, trường bào trắng đỏ, huyết ngọc giữa ngực.', tantamtu: 'Váy hoa đào mười tầng cánh, trâm hoa cài tóc.', covandao: 'Trường bào tinh hà, dải lụa ánh sao quấn quanh.', duchongnhan: 'Phượng bào lông lửa, mũ phượng tua vàng.', tadaouan: 'Váy băng tinh, hoa tuyết đính ngọc lam.' } } };
export const cosOf = o => o.cos || (o.cos = { own: {}, on: '' });
export const cosOn = o => { const c = o && o.cos; return c && c.on && c.own && c.own[c.on] ? c.on : ''; };
globalThis.__olCosBonus = o => { const id = cosOn(o); return id ? COS[id].b : {}; };
export function giveCos(game, id) { const o = game.state.ol, c = cosOf(o); if (c.own[id]) return false; c.own[id] = 1; c.on = id; note(`Nhận được trang phục ${COS[id].name}`, [255, 226, 160]); if (globalThis.__olRefresh) globalThis.__olRefresh(); return true; }
export const cosArt = (ctx, cls, cx, by, h, a = 1) => cell(ctx, 'olu_tienyi', 6, 1, ['tadiem', 'nguykhisuong', 'tantamtu', 'covandao', 'duchongnhan', 'tadaouan'].indexOf(cls), cx, by, h * 320 / 460, { py: 0.985, a });

export function drawCosTab(ctx, game, x, y, w, h) {
  const st = game.state, o = st.ol, c = cosOf(o), C = OL_CLASSES[o.cls], F = COS.tienyi, own = !!c.own.tienyi, on = cosOn(o) === 'tienyi', card = (cx, cw, sel) => { ctx.fillStyle = sel ? 'rgba(255,214,130,0.14)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, y, cw, 470, 12); ctx.fill(); if (sel) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); } };
  // Vạn Hóa Tiên Y
  const cw = 400; card(x, cw, on); const g = ctx.createRadialGradient(x + 130, y + 240, 10, x + 130, y + 240, 220); g.addColorStop(0, rgb(C.col, 0.35)); g.addColorStop(1, rgb(C.col, 0)); ctx.fillStyle = g; ctx.fillRect(x, y, 270, 470); cosArt(ctx, o.cls, x + 130, y + 456, 440);
  const t = performance.now() / 1000; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const u = (t * 0.16 + i * 0.173) % 1, px = x + 130 + Math.sin(i * 4.7 + t * 0.5) * 110, py = y + 450 - u * 430; ctx.fillStyle = rgb([255, 240, 200], Math.sin(u * 3.14) * 0.85); ctx.beginPath(); ctx.arc(px, py, 1 + (i % 3) * 0.8, 0, 7); ctx.fill(); } ctx.restore();
  const tx = x + 262; txt(ctx, 'Vạn Hóa', tx, y + 48, 24, '#ffe28a', { bold: true }); txt(ctx, 'Tiên Y', tx, y + 78, 24, '#ffe28a', { bold: true }); wrap(ctx, F.d[o.cls], tx, y + 112, 128, 14.5, 20, INK); txt(ctx, 'Công lực +3%', tx, y + 236, 14.5, '#9fe68a', { bold: true }); txt(ctx, 'Khí huyết +3%', tx, y + 258, 14.5, '#9fe68a', { bold: true }); txt(ctx, 'Phòng thủ +3%', tx, y + 280, 14.5, '#9fe68a', { bold: true });
  const buy = (k, u) => { if (u === 'tt') { if ((o.tt || 0) < k) return toast('Không đủ tiên thạch.', false); o.tt -= k; } else { if (o.gold < k) return toast('Không đủ bạc.', false); o.gold -= k; } giveCos(game, 'tienyi'); bus.emit('sfx', 'upgrade'); save(st); };
  if (own) button(ctx, on ? 'Cởi ra' : 'Mặc lên', tx - 6, y + 380, 134, 48, () => { c.on = on ? '' : 'tienyi'; bus.emit('sfx', 'ding'); if (globalThis.__olRefresh) globalThis.__olRefresh(); save(st); }, { size: 17, primary: !on });
  else { button(ctx, `${F.tt} tiên thạch`, tx - 6, y + 336, 134, 42, () => buy(F.tt, 'tt'), { size: 14, primary: (o.tt || 0) >= F.tt }); txt(ctx, 'hoặc', tx + 61, y + 397, 13, DIM, { align: 'center' }); button(ctx, `${vn(F.gold)} bạc`, tx - 6, y + 406, 134, 42, () => buy(F.gold, 'bac'), { size: 14, primary: o.gold >= F.gold }); }
  // hiển thị theo trang bị
  const rx = x + cw + 12, rw = w - cw - 12; card(rx, rw, !on); txt(ctx, 'Theo trang bị', rx + 18, y + 40, 20, '#ffe28a', { bold: true }); wrap(ctx, o.cls === 'tadiem' ? 'Mặc món nào thì hình món đó hiện lên người: mũ, áo, hộ uyển, đai, quần, giày mỗi bậc một kiểu dáng riêng.' : `Màu áo, quần, đai của ${C.who} đổi theo trang bị đang mặc. Kiểu dáng riêng từng món đang thử với Tạ Diệm trước.`, rx + 18, y + 70, rw - 36, 14.5, 21, INK);
  button(ctx, o.noOutfit ? '○  Hình gốc của nhân vật' : '✓  Đổi hình theo trang bị', rx + 18, y + 190, rw - 36, 42, () => { o.noOutfit = o.noOutfit ? 0 : 1; if (globalThis.__olRefresh) globalThis.__olRefresh(); save(st); }, { size: 14.5, primary: !o.noOutfit }); button(ctx, o.noVk ? '○  Thần binh sau lưng: ẩn' : '✓  Thần binh sau lưng: hiện', rx + 18, y + 242, rw - 36, 42, () => { o.noVk = o.noVk ? 0 : 1; save(st); }, { size: 14.5, primary: !o.noVk }); button(ctx, o.noQuanh ? '○  Linh vật bay quanh: ẩn' : '✓  Linh vật bay quanh: hiện', rx + 18, y + 294, rw - 36, 42, () => { o.noQuanh = o.noQuanh ? 0 : 1; save(st); }, { size: 14.5, primary: !o.noQuanh });
  if (on) { txt(ctx, 'Đang mặc Tiên Y: hình trang bị tạm ẩn,', rx + 18, y + 372, 14, DIM); txt(ctx, 'chỉ số trang bị vẫn tính đủ.', rx + 18, y + 392, 14, DIM); }
  // Tiên Y của các nhân vật khác
  txt(ctx, 'Tiên Y của mỗi nhân vật một kiểu', x + 4, y + 498, 15, GOLD, { bold: true }); OL_CLASS_IDS.forEach((id, i) => { const cx = x + 58 + i * 116; ctx.fillStyle = id === o.cls ? 'rgba(255,214,130,0.16)' : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(cx - 54, y + 508, 108, h - 512, 8); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.rect(cx - 54, y + 508, 108, h - 512); ctx.clip(); cosArt(ctx, id, cx, y + 508 + 208, 206); ctx.restore(); });
}
function wrap(ctx, s, x, y, w, sz, lh, col) { ctx.font = `${sz}px sans-serif`; let l = '', i = 0; for (const k of s.split(' ')) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { txt(ctx, l, x, y + i++ * lh, sz, col); l = k; } else l = q; } if (l) txt(ctx, l, x, y + i * lh, sz, col); }
