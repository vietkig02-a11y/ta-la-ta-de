// THẦN THÔNG riêng của từng pháp tướng: khi pháp tướng hiện thân, chủ nhân nhận 4–7 hiệu ứng (tăng chỉ số, hồi máu, khiên, hút máu, phản đòn...).
// Một nhân vật chỉ có MỘT pháp tướng tại một thời điểm (không thể thi triển chồng).
import { bus } from './core.js?v=714432';
import { addText, addFx, pfx, applyStatus, clearDebuffs, fx, damage, PFX } from './combat.js?v=714432';

// mô tả từng loại hiệu ứng
export const TT_DEF = {
  atk: { n: 'Công', f: v => `Công +${Math.round(v * 100)}%` },
  def: { n: 'Thủ', f: v => `Giảm sát thương nhận ${Math.round(v * 100)}%` },
  spd: { n: 'Tốc', f: v => `Tốc độ +${Math.round(v * 100)}%` },
  heal: { n: 'Hồi', f: v => `Hiện thân hồi ngay ${Math.round(v * 100)}% khí huyết` },
  regen: { n: 'Sinh', f: v => `Hồi ${(v * 100).toFixed(1)}% khí huyết mỗi giây` },
  shield: { n: 'Khiên', f: v => `Khiên hộ thể ${Math.round(v * 100)}% khí huyết` },
  steal: { n: 'Hút', f: v => `Hút máu ${Math.round(v * 100)}% sát thương gây ra` },
  thorns: { n: 'Phản', f: v => `Phản ${Math.round(v * 100)}% sát thương phải nhận` },
  crit: { n: 'Bạo', f: v => `Bạo kích ${Math.round(v * 100)}% (×1.8)` },
  nova: { n: 'Chấn', f: v => `Hiện thân chấn động quanh thân (×${v.toFixed(1)} sát thương)` },
  immune: { n: 'Miễn', f: () => 'Giải mọi hiệu ứng xấu · miễn khống chế' },
  slow: { n: 'Chậm', f: v => `Kẻ địch quanh thân bị làm chậm ${Math.round(v * 100)}%` },
  qi: { n: 'Khí', f: v => `Hồi chân khí +${Math.round(v)}/giây` },
};
const RANGE = { atk: [0.15, 0.35], def: [0.15, 0.32], spd: [0.15, 0.4], heal: [0.1, 0.22], regen: [0.012, 0.03], shield: [0.15, 0.3], steal: [0.08, 0.2], thorns: [0.15, 0.35], crit: [0.15, 0.3], nova: [2.4, 4], immune: [1, 1], slow: [0.25, 0.4], qi: [6, 14] };

// thần thông soạn tay cho pháp tướng của nhân vật chính / boss quan trọng
export const TT_HAND = {
  pt_td: { name: 'Hoa Gian Tà Mị', fx: { atk: 0.3, crit: 0.25, steal: 0.15, spd: 0.3, nova: 3.2, immune: 1 } },
  ptc32: { name: 'Tà Đế Ma Uy', fx: { atk: 0.4, steal: 0.2, thorns: 0.25, def: 0.2, nova: 4, regen: 0.02 } },
  pt_ttt: { name: 'Ma Ngọc Mê Hồn', fx: { slow: 0.35, heal: 0.2, shield: 0.2, steal: 0.12, crit: 0.15 } },
  pt_cvd2: { name: 'Tử Vi Bắc Đẩu Trận', fx: { shield: 0.3, def: 0.3, regen: 0.025, nova: 3, slow: 0.3, immune: 1 } },
  pt_cvd3: { name: 'Nguyên Động Kiếm Ý', fx: { atk: 0.35, crit: 0.3, nova: 4, thorns: 0.2, spd: 0.2 } },
  pt_olt: { name: 'Hắc Long Phệ Hồn', fx: { atk: 0.3, thorns: 0.25, def: 0.2, nova: 3.5, steal: 0.1 } },
  pt_dhn: { name: 'Phượng Hoàng Niết Bàn', fx: { heal: 0.22, regen: 0.025, atk: 0.25, nova: 3, immune: 1, spd: 0.2, shield: 0.15 } },
  pt_dht: { name: 'Cực Lạc Huyết Liên', fx: { steal: 0.2, atk: 0.3, crit: 0.2, slow: 0.3 } },
  pt_htm: { name: 'Thanh Nga Nhiếp Hồn', fx: { steal: 0.18, slow: 0.35, regen: 0.02, thorns: 0.25, atk: 0.25, nova: 3 } },
  pt_kd: { name: 'Kim Cang Bất Hoại', fx: { def: 0.32, shield: 0.3, immune: 1, heal: 0.18, regen: 0.025, thorns: 0.2 } },
  pt_ltt: { name: 'Kỳ Lân Liệt Diễm', fx: { atk: 0.3, nova: 3.6, def: 0.2, thorns: 0.2, spd: 0.25 } },
};
// chủ đề theo tên: lửa/huyết thiên công, băng/thủy thiên khống chế-phòng thủ, Phật/tiên thiên hồi phục...
const THEMES = [
  [/Hỏa|Diễm|Huyết|Ma |Ma$|Tu La|Sát|Cuồng|Lang|Hổ|Sư|Báo|Chúc Dung|Xi Vưu|Đao/, { atk: 4, crit: 3, steal: 3, nova: 2, spd: 1 }, 'Sát Phạt'],
  [/Băng|Hàn|Tuyết|Thủy|Nguyệt|Hằng Nga|Vũ Sư|Long Vương|Kình|Mẫu/, { slow: 4, shield: 3, def: 3, regen: 2, qi: 1 }, 'Hàn Ngưng'],
  [/Phật|Quan Âm|Bồ Tát|Liên|Thánh|Quang|Tiên|Thiên Nữ|Thần Nông|Nữ Oa|Hạc|Bạch Trạch|Ngọc Đế/, { heal: 4, regen: 4, immune: 3, shield: 2, def: 1 }, 'Hồi Xuân'],
  [/Kiếm|Lôi|Phong|Điểu|Bằng|Ưng|Điệp|Nghệ|Nhị Lang|Đại Thánh/, { crit: 4, spd: 4, atk: 3, nova: 2 }, 'Phong Lôi'],
  [/Long|Kỳ Lân|Quy|Huyền Vũ|Kim Cương|Minh Vương|Sơn|Thần Tướng|Cơ Giới|Giáp|Thổ|Kim/, { def: 4, thorns: 4, shield: 3, atk: 2 }, 'Hộ Thể'],
  [/Độc|Xà|Giao|Mãng|Quỷ|U |U$|Cốt|Diêm|Hồn|Yêu/, { slow: 3, steal: 3, thorns: 2, atk: 2, regen: 1 }, 'U Minh'],
];
const ALL = Object.keys(TT_DEF);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
const _cache = {};
// thần thông của một pháp tướng (cố định theo mã ảnh + tên)
export function ttOf(art, name = '') {
  const key = art + '|' + name; if (_cache[key]) return _cache[key];
  if (TT_HAND[art]) return (_cache[key] = { ...TT_HAND[art], fx: { ...TT_HAND[art].fx } });
  let r = hash(key) || 1; const rnd = () => { r ^= r << 13; r >>>= 0; r ^= r >>> 17; r ^= r << 5; r >>>= 0; return r / 4294967296; };
  const T = THEMES.find(t => t[0].test(name)) || [null, { atk: 2, def: 2, heal: 2, shield: 2, regen: 1, crit: 1, thorns: 1, spd: 1 }, 'Vạn Tượng'];
  const n = 4 + Math.floor(rnd() * 4), w = {}; for (const k of ALL) w[k] = (T[1][k] || 0) * 3 + 1;
  const out = {};
  while (Object.keys(out).length < n) { let sum = 0; for (const k in w) if (!(k in out)) sum += w[k]; let x = rnd() * sum; for (const k in w) { if (k in out) continue; x -= w[k]; if (x <= 0) { const [a, b] = RANGE[k]; out[k] = k === 'immune' ? 1 : Math.round((a + (b - a) * rnd()) * 1000) / 1000; break; } } }
  const base = (name || 'Pháp Tướng').replace(/\s*Pháp Tướng\s*/g, '').trim() || 'Pháp Tướng';
  return (_cache[key] = { name: `${base} · ${T[2]}`, fx: out });
}
export const ttLines = tt => Object.entries(tt.fx).map(([k, v]) => TT_DEF[k].f(v));

// pháp tướng hiện thân: gắn thần thông, áp hiệu ứng tức thì (hồi máu, khiên, chấn động, giải trừ)
export function ptOn(a, game, o = {}) {
  if (!a || !a.ptArt) return;
  const tt = ttOf(a.ptArt, a.ptName || ''), F = tt.fx, enemy = !!a.d && !a.isPlayer && !a.remote, k = enemy ? 0.55 : 1;   // boss / quái: hồi máu-khiên giảm nửa để trận đấu không kéo dài vô tận
  a.ptFx = F; a.ptTT = tt.name; a._ptOn = true;
  const col = `rgb(${(a.ptCol || [255, 220, 150]).join(',')})`;
  if (F.heal) { const h = Math.round(a.maxHp * F.heal * k); a.hp = Math.min(a.maxHp, a.hp + h); addText(a.x, a.y - 120, '+' + h, '#9ff0b0', 20); }
  if (F.shield) { a.ptShield = Math.round(a.maxHp * F.shield * k); a.ptShieldMax = a.ptShield; }
  if (F.immune) clearDebuffs(a);
  if (F.nova && game && !o.noNova) {
    const foes = a.isPlayer || a.charKey ? (game.enemies || []) : [game.player, ...(game.allies || [])], base = a.isPlayer ? 26 : a.d ? (a.d.dmg || 20) : (a.dmg || 14);
    pfx(PFX.g_rong ? 'g_rong' : 'crit', a.x, a.y - 30, { s: 1.4, world: true }); addFx('shock', a.x, a.y, { life: 0.7, R: 330, col: a.ptCol || [255, 220, 150], world: true });
    for (const e of foes) if (e && !e.dead && !e.yielded && Math.hypot(e.x - a.x, (e.y - a.y) * 1.5) < 330) damage(e, base * F.nova * (enemy ? 0.6 : 1), a, { stagger: 0.6, ttNova: true });
    fx.shake = Math.max(fx.shake, 10);
  }
  addText(a.x, a.y - 285 * (a.scale || 1), 'Thần thông · ' + tt.name, col, 20);
  addText(a.x, a.y - 262 * (a.scale || 1), ttLines(tt).slice(0, 4).join(' · '), col, 13);
  bus.emit('sfx', 'soul');
}
export function ptOff(a) { if (!a) return; a.ptFx = null; a.ptShield = 0; a._ptOn = false; }

// mỗi khung hình: hồi máu, hồi chân khí, làm chậm kẻ địch quanh thân; pháp tướng tan thì gỡ thần thông
export function tickThanThong(game, dt) {
  const L = [game.player, ...(game.allies || []), ...(game.enemies || [])];
  for (const a of L) {
    if (!a) continue;
    if (a._ptOn && (!(a.ptT > 0) || a.dead)) { ptOff(a); continue; }
    if (!a._ptOn && a.ptT > 0 && a.ptArt && !a.remote) ptOn(a, game, { noNova: true });   // pháp tướng bật từ nơi khác (bản lưu cũ, đồng đội...)
    const F = a.ptFx; if (!F || a.dead) continue;
    const enemy = !!a.d && !a.isPlayer, k = enemy ? 0.55 : 1;
    if (F.regen && !a.remote) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * F.regen * k * dt);
    if (F.qi && a.isPlayer) a.qi = Math.min(a.maxQi, a.qi + F.qi * dt);
    if (F.slow) { a._slowT = (a._slowT || 0) - dt; if (a._slowT <= 0) { a._slowT = 0.5;
      const foes = a.isPlayer || a.charKey ? (game.enemies || []) : [game.player, ...(game.allies || [])];
      for (const e of foes) if (e && !e.dead && !e.remote && Math.hypot(e.x - a.x, (e.y - a.y) * 1.5) < 340) applyStatus(e, 'cham', 0.7, { quiet: true }); } }
  }
}
// gọi trong damage(): hệ số công/thủ/bạo kích của thần thông
export function ttMul(target, amount, source) {
  if (source && source.ptT > 0 && source.ptFx) { const F = source.ptFx; amount *= 1 + (F.atk || 0); if (F.crit && Math.random() < F.crit) { amount *= 1.8; if (target) addText(target.x + 18, target.y - 150 * (target.scale || 1), 'Bạo kích!', '#ffcf5a', 16); } }
  if (target && target.ptT > 0 && target.ptFx && target.ptFx.def) amount *= 1 - target.ptFx.def;
  return amount;
}
// khiên thần thông hấp thụ trước; trả về sát thương còn lại
export function ttShield(target, amount) {
  if (!(target && target.ptShield > 0 && amount > 0)) return amount;
  const a = Math.min(target.ptShield, amount); target.ptShield -= a;
  if (a >= 1) addText(target.x - 20, target.y - 140 * (target.scale || 1), 'Khiên −' + Math.round(a), '#bfe6ff', 14);
  if (target.ptShield <= 0) addText(target.x, target.y - 165 * (target.scale || 1), 'Khiên vỡ', '#9fd0ff', 15);
  return amount - a;
}
// sau khi trúng: hút máu cho người đánh, phản đòn cho người bị đánh
export function ttAfter(target, dealt, source, opts) {
  if (!(dealt > 0) || !source || source === target) return;
  if (source.ptT > 0 && source.ptFx && source.ptFx.steal && !source.dead && !source.remote) { const h = Math.min(source.maxHp * 0.06, dealt * source.ptFx.steal); if (h >= 1) { source.hp = Math.min(source.maxHp, source.hp + h); if (Math.random() < 0.35) addText(source.x, source.y - 130, '+' + Math.round(h), '#9ff0b0', 14); } }
  if (target.ptT > 0 && target.ptFx && target.ptFx.thorns && !opts.noReflect && !opts.thorn && source.hurt && !source.dead) source.hurt(dealt * target.ptFx.thorns, target, { noReflect: true, thorn: true });
}
