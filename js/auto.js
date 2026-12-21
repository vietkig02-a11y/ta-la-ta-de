// TỰ ĐÁNH và TỰ DÙNG CHIÊU: bật tắt bằng 2 nút cạnh bản đồ nhỏ (lưu vĩnh viễn vào bản lưu).
// Tự đánh: tự chạy tới kẻ địch gần nhất và đánh thường. Tự dùng chiêu: chiêu nào hồi xong là tung (hồi máu khi yếu, khiên khi nguy, tuyệt kĩ, kỹ năng phụ Z X C V, pháp tướng khi gặp boss).
import { W, input } from './core.js?v=895237';
import { ui, button } from './ui.js?v=895237';
import { btActivate } from './bienthan.js?v=895237';

const DIRKEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
const foes = game => (game.enemies || []).filter(e => !e.dead && !e.friendly && !e.yielded && !(e.ch && e.ch.hidden) && e.group !== 'rock' && !(e.d && e.d.still && e.d.dmg === 0));

export function updateAuto(game, dt) {
  const st = game.state, p = game.player; if (!st || !p || p.dead) return;
  if (!st.autoFight && !st.autoSkill) return;
  if (game.mode !== 'play' || game.cutscene || ui.dialog || ui.panel || ui.map || (globalThis.__cine && globalThis.__cine.mode) || game.noAttack) return;
  const sight = game.arena || game.pocket || game.vg || st.online ? 2400 : 950;
  let foe = null, fd = sight; for (const e of foes(game)) { if (e.d && e.d.boss && !st.flags.boss_started && !game.arena && !game.vg && !st.online) continue; const d = Math.hypot(e.x - p.x, (e.y - p.y) * 1.2); if (d < fd) { fd = d; foe = e; } }
  if (!foe) return;
  const A = game._auto = game._auto || { t: {} };
  for (const k in A.t) A.t[k] -= dt;
  const manual = DIRKEYS.some(k => input.down(k));
  // hướng ngắm: đặt chuột ảo về phía mục tiêu (chiêu phóng xa, đánh thường đều quay theo)
  const a = Math.atan2(foe.y - p.y, foe.x - p.x);
  if (game.scene && game.scene.toScreen) { const [sx, sy] = game.scene.toScreen(p.x, p.y - 40); input.mouse.x = sx + Math.cos(a) * 140; input.mouse.y = sy + Math.sin(a) * 140; }
  const reach = (p.reachK || 1) * 105;
  if (st.autoFight) {
    if (!manual) globalThis.__autoMove = fd > reach ? [Math.cos(a), Math.sin(a)] : null;
    if (fd < reach + 30 && !(p.dashT > 0)) input.pressed.add('j');
  }
  if (!st.autoSkill) return;
  const fire = (key, gap = 0.9) => { if ((A.t[key] || 0) > 0) return; A.t[key] = gap; input.pressed.add(key); };
  const ready = id => !(p.cd && p.cd[id] > 0);
  const hpk = p.hp / p.maxHp, H = p.hero, know = id => !!(st.learned && st.learned[id]), boss = !!(foe.d && foe.d.boss);
  if (H) {
    if (fd < 720 && ready('hero.k')) fire('k');
    if (ready('hero.l') && fd < 420) fire('l', 1.2);
    if (ready('hero.f') && (hpk < 0.6 || fd < 160)) fire('f', 1.5);
    if (H.g && ready('hero.g') && (boss || fd < 300)) fire('g', 2);
    if (H.r && ready('hero.r') && fd < 500) fire('r', 2);
  } else if (p.world !== 'canminh') {
    if (know('td.hgkc') && ready('td.hgkc') && fd < 720 && p.qi > 20) fire('k');
    if (know('td.nbc') && ready('td.nbc') && hpk < 0.72) fire('l', 1.5);
    if (know('td.tqct') && ready('td.tqct') && hpk < 0.5 && fd < 260) fire('f', 2);
    if (know('td.tmcl') && ready('td.tmcl') && fd < 360) fire('g', 3);
  }
  // kỹ năng phụ Z X C V đã lắp
  { const side = st.side || {}, slots = st.sideSlots || [];
    ['z', 'x', 'c', 'v'].forEach((k, i) => { const id = slots[i]; if (id && side[id] && ready('s.' + id) && fd < 520) fire(k, 1.4); }); }
  // đạo kỹ Vạn Đạo (T / P)
  { const d = st.dao; if (d && d.keys) { if (d.keys[0] && fd < 520) fire('t', 4); if (d.keys[1] && fd < 520) fire('p', 4); } }
  // biến thân: gặp boss thì vào Hóa Hình, Bộc Phát khi hồi xong
  { const b = p.bt || {}; if (boss && fd < 700 && (A.t.bt || 0) <= 0 && ((!b.tier && p.qi > 30) || (b.tier === 1 && !(b.cd2 > 0)))) { A.t.bt = 2; btActivate(game); } }
  // pháp tướng: tự hiện thân khi gặp boss (hồi 90 giây)
  if (boss && !(p.ptT > 0) && !(p.ptCd > 0) && fd < 700) fire('o', 5);
}

// 2 nút bật tắt cạnh bản đồ nhỏ
export function drawAutoBtns(ctx, game) {
  const st = game.state; if (!st || game.mode !== 'play' || game.cutscene || !game.player || !(st.flags && st.flags.system_on)) return;
  const x = W - 224 - 112, y = 14;
  button(ctx, (st.autoFight ? '◉ ' : '○ ') + 'Tự đánh', x, y, 104, 28, () => { st.autoFight = !st.autoFight; if (!st.autoFight) globalThis.__autoMove = null; }, { size: 12, primary: !!st.autoFight });
  button(ctx, (st.autoSkill ? '◉ ' : '○ ') + 'Tự dùng chiêu', x, y + 32, 104, 28, () => { st.autoSkill = !st.autoSkill; }, { size: 11, primary: !!st.autoSkill });
}
