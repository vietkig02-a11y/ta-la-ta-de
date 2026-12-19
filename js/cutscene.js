// ĐẠO DIỄN ĐOẠN PHIM: chạy danh sách "cảnh quay" trong assets/story/cutscenes.json.
// Lời thoại vẫn lấy từ kich_ban.json theo mã dòng ({ "say": "c198_01_01" }); file cutscenes chỉ lo máy quay,
// diễn viên, chiêu thức, hiệu ứng. Dòng thoại nào không được nhắc tới vẫn tự hiện đúng thứ tự, nên sửa kịch bản không làm kẹt phim.
// Một phần tử là mảng [...] thì các lệnh bên trong chạy song song.
import { dir8, W, H } from './core.js?v=629402';
import { ui, FONT } from './ui.js?v=629402';
import { NPC } from './entities.js?v=629402';
import { fx, addFx, pfx, fitS, addText, petalBurst, setWeather } from './combat.js?v=629402';

// ---- lớp phủ điện ảnh: tên chiêu lớn giữa màn hình, vệt tốc độ, quay chậm ----
const ov = { banner: null, lines: null };
const rnow = () => performance.now() / 1000;
// quay chậm theo thời gian thật (k = 0.05 gần như khựng hình); hết hạn tự trở lại bình thường
function slow(k, sec) { globalThis.__timeScale = k; const id = (slow.id = (slow.id || 0) + 1); setTimeout(() => { if (slow.id === id) globalThis.__timeScale = 1; }, sec * 1000); }
export function drawCutsceneOverlay(ctx) {
  const now = rnow();
  if (ov.lines) {
    const t = now - ov.lines.t0, d = ov.lines.dur; if (t > d) ov.lines = null; else {
      const a = Math.min(1, t * 6, (d - t) * 4) * 0.55, cx = W / 2, cy = H / 2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${ov.lines.col},${a})`;
      for (let i = 0; i < 70; i++) { const g = (i * 2.399 + Math.floor(now * 20) * 0.7) % (Math.PI * 2), r0 = 330 + ((i * 97) % 200), r1 = r0 + 260 + ((i * 53) % 300);
        ctx.lineWidth = 1 + (i % 3); ctx.beginPath(); ctx.moveTo(cx + Math.cos(g) * r0, cy + Math.sin(g) * r0 * 0.6); ctx.lineTo(cx + Math.cos(g) * r1, cy + Math.sin(g) * r1 * 0.6); ctx.stroke(); }
      ctx.restore(); }
  }
  const b = ov.banner; if (!b) return;
  const t = now - b.t0, d = b.dur; if (t > d) { ov.banner = null; return; }
  const a = Math.min(1, t * 5, (d - t) * 3), sc = 1 + Math.max(0, 0.35 - t) * 1.6, y = H * 0.36;
  ctx.save(); ctx.globalAlpha = a;
  const gr = ctx.createLinearGradient(0, y - 70, 0, y + 70); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.62)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  const sw = Math.min(1, t * 4) * W; ctx.fillStyle = gr; ctx.fillRect(W / 2 - sw / 2, y - 70, sw, 140);
  ctx.strokeStyle = `rgba(${b.col},0.9)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - sw * 0.32, y - 44); ctx.lineTo(W / 2 + sw * 0.32, y - 44); ctx.moveTo(W / 2 - sw * 0.32, y + 46); ctx.lineTo(W / 2 + sw * 0.32, y + 46); ctx.stroke();
  ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (b.sub) { ctx.font = `italic 18px ${FONT}`; ctx.fillStyle = 'rgba(240,225,200,0.9)'; ctx.fillText(b.sub, 0, -26); }
  ctx.font = `bold 50px ${FONT}`; ctx.shadowColor = `rgba(${b.col},1)`; ctx.shadowBlur = 26; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,8,14,0.9)'; ctx.strokeText(b.text, 0, 8);
  ctx.fillStyle = '#fff6e4'; ctx.fillText(b.text, 0, 8); ctx.shadowBlur = 0;
  ctx.restore();
}

// diễn viên còn đứng trên cùng bản đồ thì cảnh sau gọi lại được bằng tên cũ
let castMem = { scene: null, cast: {} };
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

// h: { G, wait, now, say, fade, flash, caption, sfx, music, gp(line) }
export async function runCutscene(h, sceneDef, shots) {
  const { G } = h, p = G.player, focus = { x: p.x, y: p.y }, z0 = G.scene.zoom;
  if (castMem.scene !== G.scene) castMem = { scene: G.scene, cast: {} };
  const cast = castMem.cast;
  for (const k of Object.keys(cast)) if (!G.npcs.includes(cast[k])) delete cast[k];
  const lines = sceneDef.lines, done = new Set();
  const skipping = () => !!ui.skipScene;
  G.camFocus = focus; ui.skipScene = false;

  const who = k => k === 'tadiem' || k === 'player' ? p : cast[k] || p;   // tên sai: không làm kẹt phim
  // vị trí: [x, y] | "tên diễn viên" | "spot:tên" | { of, dx, dy } | { mid: [a, b] }
  const pos = t => {
    if (Array.isArray(t)) return t;
    if (typeof t === 'string') { if (t.startsWith('spot:')) { const s = (G.scene.def.spots || {})[t.slice(5)]; return s ? [...s] : [p.x, p.y]; } const a = who(t); return a ? [a.x, a.y] : [p.x, p.y]; }
    if (t && t.mid) { const [a, b] = t.mid.map(pos); return [(a[0] + b[0]) / 2 + (t.dx || 0), (a[1] + b[1]) / 2 + (t.dy || 0)]; }
    if (t && t.of) { const [x, y] = pos(t.of); return [x + (t.dx || 0), y + (t.dy || 0)]; }
    return [p.x, p.y];
  };
  const tween = async (dur, fn) => {
    if (skipping() || dur <= 0) { fn(1); return; }
    const t0 = h.now();
    for (;;) { const k = Math.min(1, (h.now() - t0) / dur); fn(ease(k)); if (k >= 1) return; await h.wait(0.001); }
  };
  const face = (a, t) => { const [x, y] = pos(t); a.dir = dir8(x - a.x, y - a.y); };
  const pose = (a, anim, dur = 0.5) => {
    if (a === p) { const t0 = h.now(); p.pose = { anim, dir: p.dir, frame: 0 }; const tick = () => { if (!p.pose || p.pose.anim !== anim) return; const k = (h.now() - t0) / dur; if (k >= 1) { p.pose = null; return; } p.pose.frame = Math.min(7, Math.floor(k * 8)); h.wait(0.001).then(tick); }; tick(); }
    else a.act = { anim, t: 0, dur };
  };
  // đi / chạy / lướt từ chỗ đang đứng tới đích trong t giây
  const moveTo = async (a, to, dur, anim) => {
    const [tx, ty] = pos(to), x0 = a.x, y0 = a.y; a.dir = dir8(tx - x0, ty - y0);
    if (a !== p && anim !== 'attack') a.act = { anim: anim || 'walk', t: 0, dur: 99 };
    let f = 0;
    await tween(dur, k => {
      a.x = x0 + (tx - x0) * k; a.y = y0 + (ty - y0) * k; f += 0.35;
      if (a === p) p.pose = { anim: anim || 'walk', dir: p.dir, frame: anim === 'attack' ? Math.min(7, k * 8) : f % 8 };
      else if (a.act) a.act.t = anim === 'attack' ? k * a.act.dur : (f % 8) / 8 * a.act.dur;
    });
    if (a === p) p.pose = null; else a.act = null;
  };
  // đọc dòng thoại, đọc bù các dòng trước đó chưa ai nhắc tới
  const sayIds = async ids => {
    for (const id of ids) {
      const i = lines.findIndex(l => l.id === id); if (i < 0) continue;
      const list = lines.slice(0, i + 1).filter(l => !done.has(l.id) && !l.id.endsWith('_gp'));
      list.forEach(l => done.add(l.id));
      if (list.length && !skipping()) await h.say(list);
    }
  };

  const cmd = async c => {
    if (Array.isArray(c)) { await Promise.all(c.map(cmd)); return; }
    const [k, v] = Object.entries(c)[0];
    switch (k) {
      case 'wait': if (!skipping()) await h.wait(v); break;
      case 'say': await sayIds([].concat(v)); break;
      case 'gp': { const l = lines.find(q => q.id === v); if (!l) break; await sayIds(lines.slice(0, lines.indexOf(l)).map(q => q.id)); done.add(v);
        for (const a of Object.values(cast)) G.npcs = G.npcs.filter(n => n !== a);   // diễn viên nhường chỗ cho trận đánh
        G.camFocus = null; G.scene.setZoom(z0); await h.gp(l); G.camFocus = focus; focus.x = p.x; focus.y = p.y;
        for (const a of Object.values(cast)) {
          // đối thủ vừa đánh chính là diễn viên này (đầu hàng / gục): diễn viên đứng vào chỗ đó, bỏ bản trên sân
          const e = (G.enemies || []).find(q => q.d && q.d.char === (a.def && a.def.id));
          if (e) { a.x = e.x; a.y = e.y; a.dir = e.dir ?? a.dir; G.enemies = G.enemies.filter(q => q !== e); }
          if (!G.npcs.includes(a)) G.npcs.push(a);
        }
        ui.skipScene = false; break; }
      case 'cam': { const [tx, ty] = pos(v.at || [focus.x, focus.y]), fx0 = focus.x, fy0 = focus.y, zA = G.scene.zoom, zB = v.zoom ?? zA;
        await tween(v.t ?? 1, e => { focus.x = fx0 + (tx - fx0) * e; focus.y = fy0 + (ty - fy0) * e; G.scene.setZoom(zA + (zB - zA) * e); });
        if (v.snap) G.scene.snap(focus); break; }
      case 'actor': { const prev = cast[v.id] && G.npcs.includes(cast[v.id]) ? cast[v.id] : null, [x, y] = v.at ? pos(v.at) : prev ? [prev.x, prev.y] : [p.x + 160, p.y]; let n = G.npcs.find(q => q.def && q.def.id === v.char && !q.hidden);
        if (!n) { n = new NPC({ id: v.char, x, y, dir: 0 }); n.label = ''; G.npcs.push(n); } else { n.x = x; n.y = y; n.target = null; n.act = null; n.stageAuto = false; }
        cast[v.id] = n; if (v.face) face(n, v.face); if (v.fx) pfx(v.fx, x, y - 40, { s: fitS(v.fx, v.size || 220), world: true }); break; }
      case 'drop': for (const id of [].concat(v)) { G.npcs = G.npcs.filter(n => n !== cast[id]); delete cast[id]; } break;
      case 'face': face(who(v.who), v.to); break;
      case 'pose': pose(who(v.who), v.anim, v.t || 0.5); if (v.wait && !skipping()) await h.wait(v.t || 0.5); break;
      case 'move': await moveTo(who(v.who), v.to, v.t ?? 1, v.anim); if (v.face) face(who(v.who), v.face); break;
      case 'dash': { const a = who(v.who); pfx('g_dash', a.x, a.y - 40, { s: 0.8, world: true }); h.sfx('dash'); await moveTo(a, v.to, v.t ?? 0.25, v.anim || 'attack'); if (v.face) face(a, v.face); break; }
      case 'knock': { const a = who(v.who), [fx0, fy0] = pos(v.from), g = Math.atan2(a.y - fy0, a.x - fx0), d = v.dist || 120;
        addFx('impact', a.x, a.y - 60, { life: 0.35, big: true, ang: g }); await moveTo(a, [a.x + Math.cos(g) * d, a.y + Math.sin(g) * d * 0.6], v.t || 0.3, 'hurt'); face(a, v.from); break; }
      case 'fx': { const [x, y] = pos(v.at); pfx(v.art, x, y + (v.dy || 0), { s: fitS(v.art, v.size || 240), speed: v.speed || 1, world: true }); if (v.sfx) h.sfx(v.sfx); break; }
      case 'shock': { const [x, y] = pos(v.at); addFx('shock', x, y, { life: v.t || 0.6, R: v.R || 220, col: v.col || [255, 220, 160], world: true }); break; }
      case 'petals': { const [x, y] = pos(v.at); petalBurst(x, y + (v.dy || -40), v.n || 18, v.spread || 300); break; }
      case 'name': { const a = who(v.who); addText(a.x, a.y - 200, '【' + v.text + '】', v.col || '#ffd27a', v.size || 30); h.sfx('soul'); break; }
      case 'shake': fx.shake = Math.max(fx.shake, v); break;
      case 'flash': h.flash(v.col || '255,255,255', v.k ?? 0.8); break;
      case 'fade': await h.fade(v.to, v.t ?? 0.6); break;
      case 'sfx': h.sfx(v); break;
      case 'music': h.music(v); break;
      case 'caption': h.caption(v); break;
      case 'night': G.scene.night = v === true ? 1 : v || false; break;   // phủ màu đêm (số 0–1 = độ tối)
      case 'banner': ov.banner = { text: v.text, sub: v.sub, col: v.col || '255,200,120', t0: rnow(), dur: v.t || 1.6 }; h.sfx(v.sfx || 'soul'); break;
      case 'lines': ov.lines = { col: v.col || '255,255,255', t0: rnow(), dur: v.t || 0.6 }; break;
      case 'slow': if (!skipping()) slow(v.k ?? 0.3, v.t ?? 0.8); break;
      case 'hitstop': if (!skipping()) { slow(0.04, v || 0.12); await new Promise(r => setTimeout(r, (v || 0.12) * 1000)); } break;
      case 'weather': setWeather(v.kind, v.t || 6); break;
    }
  };
  try {
    for (const c of shots) await cmd(c);
    await sayIds(lines.filter(l => !l.id.endsWith('_gp')).map(l => l.id));   // dòng còn sót cuối cảnh
    for (const l of lines) if (l.id.endsWith('_gp') && !done.has(l.id)) { done.add(l.id); await h.gp(l); }
  } finally {
    if (p.pose && p.pose.anim !== 'fall') p.pose = null;
    G.camFocus = null; G.scene.setZoom(z0); ui.skipScene = false; globalThis.__timeScale = 1; ov.banner = ov.lines = null;
  }
  return cast;
}
