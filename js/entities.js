// Thực thể: người chơi, kẻ địch, NPC, đồng minh. AI dạng máy trạng thái.
import { idlePose, drawSeated } from './sprites.js?v=329164';
import { input, bus, dir8, DIRV, dist, rand } from './core.js?v=329164';
import { CHARACTERS, SKILLS, ENEMIES } from './data.js?v=329164';
import { drawSwordAura, hasSwordAura, damage, particle, Bullet, addFx, addText, fx, windupFx, strikeFx, hitFx, styleOf, sparks, drawShield, pfx, pfxDir, enemyArt, fitS, drawAura, toneOf, auraKindOf, setWeather, weatherOfArt, applyStatus, tickStatus, statusMul, isStunned, hasStatus, drawStatusIcons } from './combat.js?v=329164';
import { heroHitFx } from './hero.js?v=329164';

export let atlases = {};
export function setAtlases(a) { atlases = a; }

export class Actor {
  constructor(charId, x, y) {
    this.ch = CHARACTERS[charId];
    this.atlas = atlases[this.ch.atlas] || atlases.tadiem;
    this.x = x; this.y = y; this.dir = 0; this.r = 22;
    this.anim = 'walk'; this.frame = 0; this.animSpeed = 6;
    this.hp = this.maxHp = 100; this.dead = false; this.invuln = 0; this.flash = 0; this.stagger = 0; this.parryT = 0;
    this.scale = 0.85; this.deadT = 0;
  }
  hurt(n, src, opts = {}) {
    n = Math.round(n * (this.dmgMul ? this.dmgMul() : 1)); this.calm = 0;
    // đòn của Tạ Diệm luôn làm mất máu (ít nhất 1), dù bị đỡ hay bị áp chế cảnh giới
    if (!this.isPlayer && src && src.isPlayer && n < 1 && !(this.d && this.d.still)) n = 1;
    this.hp -= n; this.flash = 0.12;
    if (opts.km) addText(this.x + rand(-16, 16), this.y - 128 * this.scale, String(n), '#fff', src && src.isPlayer ? (opts.km === 'b' ? 36 : 32) : this.isPlayer ? 29 : 25, opts.km, opts.kn); else
    addText(this.x + rand(-12, 12), this.y - 125 * this.scale, String(n), this.isPlayer ? '#ff7a7a' : (src && src.isPlayer ? '#ffe28a' : '#fff'), this.isPlayer ? 22 : 21);
    if (opts.stagger) this.stagger = Math.max(this.stagger, opts.stagger);
    if (src && !opts.projectile) { const d = Math.hypot(this.x - src.x, this.y - src.y) || 1; this.kx = (this.x - src.x) / d * 260; this.ky = (this.y - src.y) / d * 260; }
    if (this.onHurt) this.onHurt(n);
    if (this.hp <= 0 && !this.dead) { this.hp = 0; this.dead = true; bus.emit('sfx', { n: 'death', by: this }); this.anim = 'fall'; this.frame = 3; this.onDeath && this.onDeath(); if (!this.isPlayer && this.d) bus.emit('enemy_dead', { e: this, src, opts }); }
  }
  stepAnim(dt) { this.frame += dt * this.animSpeed; }
  // quay mặt có quán tính: lệch ít (< 30°) giữ hướng cũ, đổi hướng xa thì xoay từng nấc 45° (không bật ngược)
  face(dx, dy, dt = 0, inst = false) {
    if (!dx && !dy) return;
    const want = dir8(dx, dy);
    if (inst) { this.dir = want; return; }
    if (want === this.dir) { this.turnT = 0; return; }
    const a = Math.atan2(dy, dx), v = DIRV[this.dir], cur = Math.atan2(v[1], v[0]);
    const da = Math.abs(((a - cur + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    if (da < 0.52) return;
    this.turnT = (this.turnT || 0) - dt;
    if (this.turnT > 0) return;
    const diff = (want - this.dir + 8) % 8;
    this.dir = (this.dir + (diff <= 4 ? 1 : -1) + 8) % 8; this.turnT = 0.05;
  }
  // đi có lái: tách đám đông, vòng qua vật cản, tăng/giảm tốc mượt, chân bước khớp tốc độ
  steer(dx, dy, sp, dt, game, o = {}) {
    const l0 = Math.hypot(dx, dy) || 1; dx /= l0; dy /= l0;
    let sx = 0, sy = 0;
    const crowd = o.crowd || (game.player ? [...game.enemies, game.player] : game.enemies);
    for (const q of crowd) {
      if (q === this || q.dead) continue;
      const ox = this.x - q.x, oy = (this.y - q.y) * 1.5, d = Math.hypot(ox, oy), R = (this.r + q.r) * (q.isPlayer ? 1.15 : 2.2);
      if (d < R && d > 0.01) { const w = (R - d) / R; sx += ox / d * w; sy += oy / d * w; }
    }
    let vx = dx + sx * 1.3, vy = dy + sy * 1.3;
    const lv = Math.hypot(vx, vy) || 1; vx /= lv; vy /= lv;
    // dò vật cản phía trước: bị chặn thì thử lệch trái/phải (nhớ bên đã chọn một lúc để khỏi lắc qua lại)
    this.avoidT = (this.avoidT || 0) - dt;
    const blocked = (ax, ay) => { const t = { x: this.x + ax * 46, y: this.y + ay * 32, r: this.r }; game.scene.collide(t); return Math.hypot(t.x - (this.x + ax * 46), t.y - (this.y + ay * 32)) > 6; };
    if (blocked(vx, vy)) {
      const side = this.avoidT > 0 ? this.avoidSide : (Math.random() < 0.5 ? 1 : -1);
      for (const k of [0.6, 1.1, 1.6, 2.2]) {
        let hit = false;
        for (const sd of [side, -side]) {
          const a = Math.atan2(vy, vx) + k * sd, ax = Math.cos(a), ay = Math.sin(a);
          if (!blocked(ax, ay)) { vx = ax; vy = ay; this.avoidSide = sd; this.avoidT = 0.6; hit = true; break; }
        }
        if (hit) break;
      }
    }
    // gia tốc
    const k = 1 - Math.pow(0.0005, dt);
    this.vx = (this.vx || 0) + (vx * sp - (this.vx || 0)) * k; this.vy = (this.vy || 0) + (vy * sp * 0.82 - (this.vy || 0)) * k;
    this.move(this.vx, this.vy, 1, dt, game.scene);
    if (!o.noFace) this.face(this.vx, this.vy, dt);
    const real = Math.hypot(this.vx, this.vy);
    this.animSpeed = (o.anim || 12) * Math.max(0.5, Math.min(1.4, real / (o.base || 200))); this.stepAnim(dt);
    return real;
  }
  brake(dt, scene) { const k = Math.pow(0.0005, dt); this.vx = (this.vx || 0) * k; this.vy = (this.vy || 0) * k; this.move(this.vx, this.vy, 1, dt, scene); }
  move(dx, dy, sp, dt, scene) {
    if (this.st2) sp *= statusMul(this, 'speed');
    if (this.ptT > 0 && this.ptFx && this.ptFx.spd) sp *= 1 + this.ptFx.spd;   // thần thông: tốc độ
    this.x += dx * sp * dt; this.y += dy * sp * dt;
    if (this.kx) { this.x += this.kx * dt; this.y += this.ky * dt; this.kx *= Math.pow(0.002, dt); this.ky *= Math.pow(0.002, dt); if (Math.abs(this.kx) < 5) this.kx = this.ky = 0; }
    scene.collide(this);
  }
  shadow(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(this.x, this.y - 2, 30 * this.scale, 11 * this.scale, 0, 0, Math.PI * 2); ctx.fill();
  }
  draw(ctx) {
    this.shadow(ctx);
    let anim = this.anim, fr = this.frame;
    if (this.dead) { anim = 'fall'; fr = Math.min(7, 3 + this.deadT * 8); }
    const A = this.atlas;
    if (anim === 'attack' && this.st === 'cast' && this.cast) { const c = this.cast; anim = (c.ult || c.big || c.type === 'ult') && A.m.anims.ult ? 'ult' : (c.type === 'wave' || c.type === 'multi') && A.m.anims.cast2 ? 'cast2' : A.m.anims.cast ? 'cast' : 'attack'; }
    const has = A.m.anims[anim];
    const still = !this.dead && (anim === 'walk' || anim === 'idle') && Math.floor(fr) === 0 && Math.abs(this.vx || 0) + Math.abs(this.vy || 0) < 12;
    const opts = { breath: still && !(this instanceof NPC) && !A.m.anims.idle ? performance.now() / 420 + ((this.x * 0.013 + this.y * 0.007) % 6.28) : null, wave: null, tint: this.tint || this.ch.tint || (this.d && this.d.tint) || null, flash: this.flash > 0, alpha: this.dead ? Math.max(0, 1 - Math.max(0, this.deadT - (this.isPlayer ? 0.65 : 1.2)) * (this.isPlayer ? 2 : 1)) : (this.invuln > 0 && this.isPlayer && !this._solid ? 0.55 : 1) };
    // NPC đứng trên bản đồ Online: chạy hoạt ảnh nghỉ (thở, tóc áo lay, thỉnh thoảng làm một động tác riêng)
    if (still && this instanceof NPC && !this.down && this.dir === 0 && A.m.idle && idleMix(this, A.m.idle.n, opts) && A.drawIdle(ctx, this.x, this.y - (this._lift || 0), this.scale, opts.f0, opts)) return;
    // model nhân vật chính bản mới: có hàng đứng thở riêng (đứng là chạy vòng thở, tóc áo lay theo gió)
    if (A.m.anims.idle && !this.dead && !this.down && (anim === 'walk' || anim === 'idle' || (this._onMount && anim === 'run')) && (this.isPlayer || still)) { const q = idlePose(A, this, this.dir); if (this._onMount && this._sit) drawSeated(A, ctx, q, this.dir, this.x, this.y - (this._lift || 0), this.scale, this._sit, opts); else A.draw(ctx, q[0], this.dir, q[1], this.x, this.y - (this._lift || 0), this.scale, opts); return; }
    A.draw(ctx, has ? anim : 'walk', this.dir, fr, this.x, this.y - (this._lift || 0), this.scale, opts);
  }
}

export class Player extends Actor {
  constructor(x, y, state) {
    super('tadiem', x, y);
    this.isPlayer = true; this.state = state;
    this.speed = 250; this.qi = this.maxQi = 100;
    this.cd = {}; this.atkT = 0; this.dashT = 0; this.healLock = 0;
    this.form = 'body';   // 'soul' = linh hồn xanh trong phần mở đầu
    this.weak = false;    // thân thể bị hút cạn: đi chậm, chưa chiến đấu được
    this.locked = false;  // đang chạy đoạn phim
    this.combo = null; this.comboI = 0; this.comboGap = 0;
    this.applySoul(false);
  }
  // chuỗi 5 đòn đánh thường
  startCombo(game) {
    const list = SKILLS['td.basic'].combo;
    const i = this.comboGap > 0 && this.comboSet === list ? (this.comboI + 1) % list.length : 0; this.comboSet = list;
    let tg = this.autoTarget(game, list[i]); const gh = !!globalThis.__olGhimCan; if (gh) tg = globalThis.__olGhimCan(this, tg, 190 * (this.olXa || 1));   // Online: bám mục tiêu đang ghim
    // Online: cả chuỗi đánh thường bám MỘT mục tiêu (không nhảy sang con khác giữa chuỗi)
    const lk = this.comboLock; if (i > 0 && !(gh && this._ghim === tg) && lk && !lk.dead && game.enemies.includes(lk) && Math.hypot(lk.x - this.x, lk.y - this.y) < 185 * (this.olXa || 1)) tg = lk;
    this.comboLock = tg;
    const a = tg ? Math.atan2(tg.y - this.y, tg.x - this.x) : this.aim(game);
    this.combo = { i, t: 0, hit: false, ang: a, step: list[i], queued: false, tg };
    this.comboI = i; this.dir = dir8(Math.cos(a), Math.sin(a));
    bus.emit('sfx', { n: 'vung', by: this });
  }
  updateCombo(dt, game) {
    const c = this.combo, s = c.step;
    c.t += dt;
    const k = c.t / 0.55;   // mọi đòn đánh thường đều 0,55 giây như đánh xa
    // lướt tới trong nửa đầu đòn
    if (c.tg && !c.tg.dead) c.ang = Math.atan2(c.tg.y - this.y, c.tg.x - this.x);
    const near = c.tg && !c.tg.dead ? Math.hypot(c.tg.x - this.x, (c.tg.y - this.y) * 1.25) : 1e9, lk = near < 46 ? 0 : near < 200 ? Math.min(2.2, near / 70) : 1;
    if (k < 0.5) this.move(Math.cos(c.ang), Math.sin(c.ang) * 0.7, s.lunge * (s.knock ? 1.4 : 1) * lk, dt, game.scene);
    else this.move(0, 0, 0, dt, game.scene);
    if (!c.hit && k >= (s.hitAt ?? 0.42)) {
      c.hit = true;
      const xa = this.olXa || 1, hx = this.x + Math.cos(c.ang) * 66 * xa, hy = this.y + Math.sin(c.ang) * 44 * xa;   // cưỡi thú: đòn của thú, tầm xa hơn
      if (xa > 1 && globalThis.__olThuDanh && globalThis.__olThuDanh(this, c)) { /* thú ra đòn: olthu.js */ }
      else if (globalThis.__olSk && globalThis.__olSk.hasBasic(this)) globalThis.__olSk.basic(this, c.ang, c.i, s);   // Online: đòn J 16 khung vẽ riêng cho nhân vật
      else if (this.hero) heroHitFx(this, hx, hy, c, s);
      else pfxDir(s.sfx === 'kick' ? 'g_cuoc' : 'g_quyen', hx, hy - 50, c.ang, { s: fitS('g_quyen', s.reach * 2), speed: 1.5, world: true });
      let any = false; const qr = s.reach * 1.22 * xa;   // tầm đánh thường cận chiến
      // vùng trúng: quanh điểm đánh · quét quanh thân (around) · dải thẳng (line)
      const inHit = e => { if (s.at) return Math.hypot(e.x - (this.x + Math.cos(c.ang) * s.at), (e.y - (this.y + Math.sin(c.ang) * s.at * 0.7)) * 1.4) < s.r;
        if (s.around) return Math.hypot(e.x - this.x, (e.y - this.y) * 1.4) < s.around * xa;
        if (s.line) { const dx = e.x - this.x, dy = (e.y - this.y) * 1.3, al = dx * Math.cos(c.ang) + dy * Math.sin(c.ang), sd = Math.abs(-dx * Math.sin(c.ang) + dy * Math.cos(c.ang)); return al > -10 && al < s.line * xa && sd < 70; }
        return Math.hypot(e.x - hx, e.y - hy) < qr; };
      let tgs = game.enemies.filter(e => !e.dead && inHit(e));
      {   // đánh thường luôn chỉ trúng MỘT mục tiêu (ưu tiên kẻ đang nhắm, rồi kẻ gần nhất)
        tgs = tgs.filter(e => !e.friendly && !e.yielded).concat((globalThis.__olPvpList ? globalThis.__olPvpList() : []).filter(inHit));
        const d = e => e === c.tg ? -1 : Math.hypot(e.x - this.x, e.y - this.y);
        if (tgs.length > 1) tgs = [tgs.reduce((a, b) => d(a) <= d(b) ? a : b)];
        if (tgs[0] && tgs[0]._net) { globalThis.__olPvpHit(tgs[0], 1); tgs = []; any = true; }
      }
      for (const e of tgs) {
        any = true; damage(e, 14, this, { stagger: s.knock ? 0.6 : 0.3 });
        if (s.knock) { const ka = s.around ? Math.atan2(e.y - this.y, e.x - this.x) : c.ang; e.kx = Math.cos(ka) * 520; e.ky = Math.sin(ka) * 360; }
      }
      if (any) fx.shake = Math.max(fx.shake, s.knock ? 9 : 3);
    }
    if (k >= 0.55 && (input.hit('j') || input.hit('1') || input.mouse.clicked)) c.queued = true;
    if (k >= 1) {
      this.combo = null; this.comboGap = 0.45;
      if (c.queued) this.startCombo(game);
    }
  }
  applySoul() { this.maxHp = this.hp = 100; this.maxQi = this.qi = 100; this.speed = 250; }   // chỉ số thật do online.js tính (olStats)
  get realmL() { return 0; }
  ready(id) { return !(this.cd[id] > 0); }
  dmgMul() { return 1; }
  autoTarget(game, step) {
    const fv = DIRV[this.dir], R = Math.max(260, (step && step.reach || 70) * 3.2); let best = null, bs = 1e9;
    for (const e of game.enemies || []) {
      if (e.dead || e.yielded || e.hidden) continue;
      const dx = e.x - this.x, dy = (e.y - this.y) * 1.25, d = Math.hypot(dx, dy); if (d > R) continue;
      const front = (dx * fv[0] + dy * fv[1]) / (d || 1), sc = d * (1.35 - 0.35 * front) * (e.d && e.d.boss ? 0.9 : 1);
      if (sc < bs) { bs = sc; best = e; }
    }
    return best;
  }
  aim(game) {
    if (performance.now() - input.mouse.moved < 2500) {
      const [mx, my] = game.scene.toWorld(input.mouse.x, input.mouse.y);
      return Math.atan2(my - (this.y - 45), mx - this.x);
    }
    const v = DIRV[this.dir]; return Math.atan2(v[1], v[0]);
  }
  // Thần Quyền (thân thể nguyên chủ ở Càn Minh): K Xuyên Đồi Thoái (lướt đá), F Thiết Sơn Kháo (vai húc quét quanh)
  // khi đang chơi, online.js (olPlayerUpdate) điều khiển nhân vật; phần này chỉ chạy lúc bị khóa thao tác
  update(dt, game) {
    if (this.heroPose) { this.heroPose.t += dt; if (this.heroPose.t >= this.heroPose.dur) this.heroPose = null; }
    for (const k in this.cd) this.cd[k] -= dt;
    this.comboGap -= dt; this.bob = (this.bob || 0) + dt; this.combo = null; if (!this.pose) { this.anim = 'walk'; this.animSpeed = 0; this.frame = 0; }
  }
}

Player.prototype.draw = function (ctx) { const lift = globalThis.__mountDraw ? globalThis.__mountDraw(ctx, this) : 0; this._onMount = lift > 0; if (lift) { ctx.save(); ctx.translate(0, -lift); } this.drawMain(ctx); if (lift) ctx.restore(); };
Player.prototype.drawMain = function (ctx) { const aa = !this.hidden && !(this.state && this.state.auraOff) ? Math.max(this.auraA || 0, this.inCombat ? 0.8 : 0) : 0; if (aa > 0) drawAura(ctx, this, [255, 190, 220], aa, 'hoa'); const sa = hasSwordAura(this) && this.form !== 'soul' && !(this.state && this.state.online && this.state.ol && this.state.ol.noQuanh); if (sa) drawSwordAura(ctx, this, 'back', aa > 0 ? 1 : 0.55); const vk = globalThis.__olVk; if (vk && !(this._rider && this._rider.ol)) vk(ctx, this, false); this.drawBody(ctx); if (vk) vk(ctx, this, true); if (sa) drawSwordAura(ctx, this, 'front', aa > 0 ? 1 : 0.55); if (!this.hidden && this.form !== 'soul') drawShield(ctx, this); };
// bộ khung đánh tải sau: chưa về kịp thì dùng tạm model đi lại, không để nhân vật biến mất
function fightAtl(a) { const F = a.fightAtlas; if (F && F.nap) F.nap(); if (F && F.lazyName) { F.need(); return a.atlas; } return F || a.atlas; }   // nap: trang phục tải tờ ra đòn riêng, phải xin ngay cả với phái đánh xa (không đi qua nhát chém)
Player.prototype.drawBody = function (ctx) {
  if (this.hidden || !isFinite(this.x) || !isFinite(this.y)) return;
  if (this._rider && this._rider.ol && !this.dead) return;   // Online: thú cưỡi đã vẽ trọn người lẫn thú, kể cả lúc ra đòn trên yên
  if (this.heroPose && !this.combo) { const hp = this.heroPose, FA = fightAtl(this); if (FA.m.anims[hp.anim] || FA.m.anims.cast) { this.shadow(ctx); FA.draw(ctx, FA.m.anims[hp.anim] ? hp.anim : 'cast', this.dir, Math.min(7.99, hp.t / hp.dur * 8), this.x, this.y, this.scale, { alpha: this.invuln > 0 ? 0.6 : 1 }); return; } }
  // bản Online (kể cả Tạ Diệm): đánh thường dùng đúng model của nhân vật, phát đủ khung và lao người nhẹ theo hướng đòn
  if (this.combo) { const c = this.combo, k = Math.min(0.999, c.t / (c.step.dur || 0.3)), FA = fightAtl(this), an = FA.m.anims.attack ? 'attack' : 'strike';
    const push = Math.sin(Math.min(1, k * 1.4) * Math.PI) * (c.step.knock ? 18 : c.i % 2 ? 11 : 7);
    const d = FA === atlases.tadiem && this.dir === 0 ? (c.i % 2 ? 7 : 1) : this.dir;   // model Tạ Diệm nhìn thẳng gần như đứng yên: ra chưởng chếch trái/phải luân phiên
    this.shadow(ctx); FA.draw(ctx, an, d, k * (FA.m.anims[an] ? FA.frames(an) : 6), this.x + Math.cos(c.ang) * push, this.y + Math.sin(c.ang) * push * 0.6, this.scale, { flash: this.flash > 0, alpha: this.invuln > 0 ? 0.6 : 1 }); return; }
  if (this.pose) { this.shadow(ctx); this.atlas.draw(ctx, this.pose.anim, this.pose.dir ?? this.dir, this.pose.frame, this.x, this.y, this.scale); return; }
  Actor.prototype.draw.call(this, ctx);
};

// ---- vẽ cảnh báo đòn đánh ----
const TAU2 = Math.PI * 2;
// vòng tròn mặt đất: nền đỏ thẫm mờ, viền vàng đỏ mảnh, vòng sáng lấp từ tâm ra, vạch chia xoay chậm
function teleCircle(ctx, x, y, rx, ry, q, now, small) { q = Math.max(0, Math.min(1, q || 0));
  const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, `rgba(120,10,20,${0.05 + q * 0.12})`); g.addColorStop(0.75, `rgba(170,20,30,${0.12 + q * 0.14})`); g.addColorStop(1, `rgba(230,60,50,${0.22 + q * 0.2})`);
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU2); ctx.fill();
  // phần đã lấp
  ctx.fillStyle = `rgba(255,70,50,${0.14 + q * 0.18})`; ctx.beginPath(); ctx.arc(0, 0, rx * q, 0, TAU2); ctx.fill();
  ctx.strokeStyle = `rgba(255,190,120,${0.55 + q * 0.4})`; ctx.lineWidth = 1.6 * rx / ry; ctx.beginPath(); ctx.arc(0, 0, rx * q, 0, TAU2); ctx.stroke();
  // viền ngoài đôi
  
  ctx.strokeStyle = `rgba(255,96,70,${0.75 + q * 0.25})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU2); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,215,150,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, rx - 6, 0, TAU2); ctx.stroke();
  if (!small) {
    // vạch chia như ấn trận, xoay chậm
    ctx.strokeStyle = `rgba(255,220,160,${0.5 + q * 0.4})`; ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU2 + now * 0.6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (rx - 12), Math.sin(a) * (rx - 12)); ctx.lineTo(Math.cos(a) * (rx - (i % 4 ? 18 : 26)), Math.sin(a) * (rx - (i % 4 ? 18 : 26))); ctx.stroke(); }
  }
  ctx.restore();
}
// làn trước mặt (chưởng phóng ra, lao tới): khung mảnh, mũi tên sáng dần từ gốc tới ngọn
function teleLane(ctx, x, y, ang, L, Wd, q, now) {
  ctx.translate(x, y); ctx.rotate(ang);
  const g = ctx.createLinearGradient(0, 0, L, 0);
  g.addColorStop(0, `rgba(230,50,40,${0.22 + q * 0.15})`); g.addColorStop(1, 'rgba(230,50,40,0.04)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(0, -Wd / 2, L, Wd, Wd / 2); ctx.fill();
  ctx.fillStyle = `rgba(255,80,60,${0.16 + q * 0.16})`; ctx.beginPath(); ctx.roundRect(0, -Wd / 2, L * q, Wd, Wd / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,120,90,0.8)'; ctx.lineWidth = 1.6; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -now * 40;
  ctx.beginPath(); ctx.moveTo(0, -Wd / 2); ctx.lineTo(L, -Wd / 2); ctx.moveTo(0, Wd / 2); ctx.lineTo(L, Wd / 2); ctx.stroke(); ctx.setLineDash([]);
  const n = Math.max(3, Math.floor(L / 60));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.6) / n, lit = q >= t, cx = t * L, h = Wd * 0.28;
    ctx.strokeStyle = lit ? 'rgba(255,225,170,0.95)' : 'rgba(255,140,110,0.35)'; ctx.lineWidth = lit ? 3 : 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - h * 0.7, -h); ctx.lineTo(cx, 0); ctx.lineTo(cx - h * 0.7, h); ctx.stroke();
  }
}
// dấu cảnh báo trên đầu: hình thoi viền vàng, dấu chấm than, nhấp nháy nhanh dần
function warnGlyph(ctx, x, y, q, now, big) {
  const s = (big ? 15 : 11) * (1 + Math.max(0, Math.sin(now * (8 + q * 10))) * 0.12), a = 0.65 + q * 0.35;
  ctx.save(); ctx.translate(x, y);
  
  ctx.fillStyle = `rgba(150,16,24,${a})`; ctx.strokeStyle = `rgba(255,214,140,${a})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -s * 1.25); ctx.lineTo(s, 0); ctx.lineTo(0, s * 1.25); ctx.lineTo(-s, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = `rgba(255,240,215,${a})`;
  ctx.fillRect(-1.6, -s * 0.7, 3.2, s * 0.85); ctx.beginPath(); ctx.arc(0, s * 0.45, 2.1, 0, TAU2); ctx.fill();
  // vòng đếm ngược quanh dấu
  ctx.strokeStyle = `rgba(255,200,120,${0.8 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, s * 1.6, -Math.PI / 2, -Math.PI / 2 + q * TAU2); ctx.stroke();
  ctx.restore();
}
// boss: kiểu thủ + công pháp phụ trợ (hồi máu, tăng công, hộ thể)
// kiểu chỉ số: cùng cảnh giới máu chênh nhau ít, khác ở công / thủ
export const BOSS_ARCH = {
  hp: { id: 'hp', name: 'Thể trâu', hp: 1.2, atk: 0.85, def: 0 },
  atk: { id: 'atk', name: 'Cuồng công', hp: 0.85, atk: 1.3, def: 0 },
  def: { id: 'def', name: 'Thiết thủ', hp: 1, atk: 0.9, def: 0.25 },
  bal: { id: 'bal', name: 'Cân bằng', hp: 1, atk: 1, def: 0.1 },
};
export function bossArch(type, d) {
  if (d.arch && BOSS_ARCH[d.arch]) return BOSS_ARCH[d.arch];
  let h = 0; const k = (d.name || type).split(' · ')[0]; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  return BOSS_ARCH[['hp', 'atk', 'def', 'bal'][h % 4]];
}
// nhịp đánh thường của boss: vận đòn ×1.4, đòn nối ×0.8, hồi sau đòn 0.8s, tối đa 2 đòn liền, nghỉ 0.9s giữa hai chuỗi
export const BOSS_MELEE = { windup: 1.4, chain: 0.8, recover: 0.8, combo: 2, rest: 0.9 };
export const BOSS_SUPPORT = [
  { id: 'b_heal', type: 'heal', pct: 0.06, cd: 24, hp: 0.6, tele: 1.1, maxR: 99999, minR: 0, names: ['Hồi Nguyên Quyết', 'Khô Mộc Phùng Xuân', 'Huyết Liệu Thuật', 'Dưỡng Khí Hồi Thiên'] },
  { id: 'b_buff', type: 'buff', st: 'cuong', dur: 9, cd: 22, tele: 0.7, maxR: 99999, minR: 0, names: ['Bạo Khí Quyết', 'Cuồng Ma Biến', 'Nộ Huyết Công', 'Thiên Lực Gia Thân'] },
  { id: 'b_ward', type: 'ward', k: 0.5, dur: 6, cd: 18, hp: 0.9, tele: 0.6, maxR: 99999, minR: 0, names: ['Hộ Thể Cương Khí', 'Kim Cương Bất Hoại', 'Huyền Quy Giáp', 'Bất Động Minh Vương Thân'] },
];
const HP_G = [null, null];   // dải màu thanh máu quái: tạo một lần dùng mãi
function hpGrad(ctx, high) { let g = HP_G[+high]; if (!g) { g = HP_G[+high] = ctx.createLinearGradient(0, 0, 0, 7); g.addColorStop(0, high ? '#ff6a6a' : '#ffb347'); g.addColorStop(1, high ? '#a3122a' : '#b85a00'); } return g; }

export class Enemy extends Actor {
  constructor(type, x, y, group) {
    const d = ENEMIES[type];
    super(d.char, x, y);
    this.d = d; this.type = type; this.group = group;
    this.skills = [...(d.skills || [])];
    this.hp = this.maxHp = d.hp; this.scale = d.scale; this.r = d.boss ? 30 : 22; this.reachK = 1; this.dmgK = 1; this.gearK = 1;   // máu, công, thủ thật do online.js đặt theo cấp
    if (d.boss && !d.still && !d.yield && d.hp < 50000) this.armor = bossArch(type, d).def;
    // boss có công pháp phụ trợ: tăng công, hộ thể, hồi máu (cùng chiêu tấn công)
    if (d.boss && !d.still && !d.yield) for (const k of BOSS_SUPPORT) this.skills.push({ ...k, name: k.names[Math.floor(Math.random() * k.names.length)] });
    this.home = { x, y }; this.st = 'idle'; this.t = 0; this.dir = 0;
    this.shield = 0; this.realmL = 0;
    // AI chiến đấu: né, đỡ, đánh liên hoàn, phản kích, rút lui. Mạnh dần theo loại địch và độ khó
    const tier = this.tier = d.boss ? 2 : (d.hp >= 250 || (d.realm || 0) >= 5) ? 1 : 0;
    this.ai = Object.assign({ dodge: Math.min(d.boss ? 0.45 : 0.28, [0.1, 0.22, 0.34][tier]), guard: Math.min(d.boss ? 0.4 : 0.25, [0.08, 0.2, 0.3][tier]), combo: [1, 2, 3][tier], retreat: tier === 0, counter: tier > 0 }, d.ai || {});
    this.aiCd = rand(0.5, 1.5); this.guardT = 0; this.comboLeft = 0;
  }
  // đỡ đòn: giảm mạnh sát thương đòn cận chiến đánh vào mặt trước, sau đó tung phản kích
  hurt(n, src, o = {}) {
    if (this.guardT > 0 && src && !o.projectile && !o.noReflect) {
      const v = DIRV[this.dir], ax = src.x - this.x, ay = src.y - this.y, l = Math.hypot(ax, ay) || 1;
      if ((ax * v[0] + ay * v[1]) / l > -0.2) {
        n *= this.d.boss ? 0.3 : 0.5; o = { ...o, stagger: 0 }; this.guardT = 0; this.counterNext = this.ai.counter;
        addText(this.x, this.y - 150 * (this.scale || 1), 'Đỡ!', '#bfe3ff', 18); sparks(this.x + v[0] * 30, this.y - 50, Math.atan2(ay, ax), [190, 220, 255], 8, 420); bus.emit('sfx', 'parry');
      }
    }
    return super.hurt(n, src, o);
  }
  // né: lướt ngang khỏi đường đạn / lùi khỏi chuỗi đòn, có khoảnh khắc bất khả xâm phạm
  startDodge(ax, ay, game) {
    const l = Math.hypot(ax, ay) || 1; this.dv = [ax / l, ay / l]; this.st = 'dodge'; this.t = 0.24; this.invuln = Math.max(this.invuln || 0, 0.2);
    this.aiCd = this.d.boss ? 0.9 : 1.4; this.anim = 'run';
    addFx('mist', this.x, this.y - 20, { life: 0.3 }); pfxDir('g_dash', this.x, this.y - 40, Math.atan2(ay, ax), { s: 0.5, speed: 2, alpha: 0.6, world: true });
    if (Math.random() < 0.5) addText(this.x, this.y - 140 * (this.scale || 1), 'Né', '#d9f2ff', 16);
  }
  // cảm nhận nguy hiểm: kiếm chỉ / phi kiếm đang bay tới, Tạ Diệm đang tung chuỗi đòn ngay trước mặt
  sense(tgt, l, game) {
    this.aiCd -= game.dt || 1 / 60;
    if (this.aiCd > 0 || this.d.still) return false;
    for (const pr of game.projectiles || []) {
      if (!pr.owner || !pr.owner.isPlayer || (pr.hitSet && pr.hitSet.has(this))) continue;
      const dx = this.x - pr.x, dy = (this.y - 45) - pr.y, d = Math.hypot(dx, dy);
      if (d > 260 || d < 20) continue;
      const toward = (Math.cos(pr.ang) * dx + Math.sin(pr.ang) * dy) / d;
      if (toward < 0.85) continue;
      this.aiCd = 0.6;
      if (Math.random() < this.ai.dodge * 1.3) { const side = Math.random() < 0.5 ? 1 : -1; this.startDodge(-Math.sin(pr.ang) * side, Math.cos(pr.ang) * side, game); return true; }
      return false;
    }
    const p = game.player;
    if (tgt === p && p.combo && l < this.d.reach * this.reachK + 80) {
      this.aiCd = 0.7;
      const r = Math.random();
      if (r < this.ai.dodge) { const a = Math.atan2(this.y - p.y, this.x - p.x) + (Math.random() - 0.5) * 1.6; this.startDodge(Math.cos(a), Math.sin(a), game); return true; }
      if (r < this.ai.dodge + this.ai.guard) { this.guardT = 0.55; this.st = 'guard'; this.t = 0.55; this.face(p.x - this.x, p.y - this.y, 0, true); return true; }
    }
    return false;
  }
  trySkill(tgt, l, dx, dy, game) {
    if (hasStatus(this, 'tram')) return false;
    this.skCd = this.skCd || {};
    for (const k of this.skills) {
      const id = k.id || k.art + k.type; this.skCd[id] = (this.skCd[id] ?? (k.first ?? k.cd * 0.5)) - (game.dt || 1 / 60);
      if (this.skCd[id] > 0 || l > (k.maxR || 520) || l < (k.minR || 0)) continue;
      if (k.hp && this.hp > this.maxHp * k.hp) continue;
      this.skCd[id] = k.cd * (0.85 + Math.random() * 0.3) * (this.enraged ? 0.72 : 1);
      const ang = Math.atan2(dy, dx);
      this.cast = { ...k, ang, x: tgt.x, y: tgt.y, tele: (k.tele || 0.7) };
      if (k.type === 'multi') this.cast.pts = Array.from({ length: k.n }, (_, i) => { const SR = this.cast.spreadR || k.spreadR, a = k.ring ? i / k.n * Math.PI * 2 : Math.random() * Math.PI * 2, r = k.ring ? SR : (i === 0 ? 0 : Math.random() * SR); return [tgt.x + Math.cos(a) * r, tgt.y + Math.sin(a) * r * 0.7]; });
      if (k.type === 'nova') { this.cast.x = this.x; this.cast.y = this.y; }
      this.st = 'cast'; this.t = this.cast.tele; this.anim = 'attack'; this.frame = 0; this.animSpeed = 4; this.vx = this.vy = 0;
      this.face(dx, dy, 0, true); windupFx(this, this.cast.tele);
      if (k.name) addText(this.x, this.y - 150 * (this.scale || 1), k.name, '#ffb08a', 20);
      if (this.d.boss) { const w = weatherOfArt(k.art); if (w) setWeather(w, 7); }
      return true;
    }
    return false;
  }
  dmgMul() { return (1 - this.shield) * (1 - (this.armor || 0)) * (this.wardT > 0 ? 1 - (this.wardK || 0) : 1); }
  update(dt, game) {
    this.dk = game.scene && game.scene.def.depth ? game.scene.scaleAt(this.y) : 1;
    this.flash -= dt; this.stagger -= dt; this.t -= dt; if (this.wardT > 0) this.wardT -= dt;
    // LỖI CŨ: bất khả xâm phạm của địch (né, đổi hình thái, chuyển pha) không bao giờ giảm → né một lần là miễn sát thương vĩnh viễn
    if (this.invuln > 0) this.invuln -= dt;
    tickStatus(this, dt);
    if (this.dead) { this.deadT += dt; return; }
    if (isStunned(this)) { this.frozenT = Math.max(this.frozenT || 0, 0.05); }
    if (this.d.still) { this.kx = this.ky = 0; return; }
    const targets = [game.player, ...game.allies, ...(this._ngXa || [])].filter(a => !a.dead);
    let tgt = null, td = 1e9;
    for (const a of targets) { const d = dist(this, a); if (d < td) { td = d; tgt = a; } }
    this.guardT = Math.max(0, this.guardT - dt);
    // boss dưới 20% máu: nổi giận (nhanh hơn, ra chiêu dày hơn)
    if (this.d.boss && !this.enraged && this.hp < this.maxHp * 0.2) {
      this.enraged = true; this.speedK = (this.speedK || 1) * 1.15; addText(this.x, this.y - 200, 'Nổi giận!', '#ff5a5a', 28); fx.shake = Math.max(fx.shake, 10); bus.emit('sfx', 'soul');
      addFx('shock', this.x, this.y, { life: 0.6, R: 220, col: [255, 60, 60], world: true });
    }
    if (this.enraged && Math.random() < dt * 6) particle(this.x + rand(-30, 30), this.y - rand(20, 120) * (this.scale || 1), { vx: rand(-20, 20), vy: -60, g: -20, life: 0.6, size: 5, col: [255, 70, 50], shape: 'ember' });
    // quái thường sắp chết: lùi ra thở rồi quay lại liều mạng
    if (this.ai.retreat && !this.retreated && this.hp < this.maxHp * 0.25 && this.st === 'chase' && tgt) {
      this.retreated = true; this.st = 'retreat'; this.t = 1.4; addText(this.x, this.y - 130, '!', '#ffd27a', 22);
    }
    if (this.frozenT > 0) { this.frozenT -= dt; this.kx = this.ky = 0; this.move(0, 0, 0, dt, game.scene); this.st = 'chase'; this.cast = null; return; }
    if (this.stagger > (this.d.boss ? 0.5 : 0)) { this.anim = 'fall'; this.frame = 1; this.move(0, 0, 0, dt, game.scene); this.st = 'chase'; return; }
    if (this.st === 'idle') {
      // đứng canh: thỉnh thoảng đổi hướng nhìn, đi vài bước quanh chỗ đứng
      this.home = this.home || [this.x, this.y]; this.idleT = (this.idleT ?? rand(1, 3)) - dt;
      if (this.idleT <= 0) { this.idleT = rand(1.5, 4); this.wanderTo = Math.random() < 0.5 ? [this.home[0] + rand(-60, 60), this.home[1] + rand(-30, 30)] : null; if (!this.wanderTo) this.dir = (this.dir + (Math.random() < 0.5 ? 1 : 7)) % 8; }
      const w = this.wanderTo;
      if (w && Math.hypot(w[0] - this.x, w[1] - this.y) > 8 && !this.d.still) { this.anim = 'walk'; this.steer(w[0] - this.x, w[1] - this.y, 60, dt, game, { anim: 7, base: 60 }); }
      else { this.anim = 'walk'; this.frame = 0; this.brake(dt, game.scene); }
      if (tgt && td < this.d.sight) this.st = 'chase';
    } else if (this.st === 'chase') {
      if (!tgt || td > this.d.sight * 1.6) { this.st = 'idle'; return; }
      const dx = tgt.x - this.x, dy = tgt.y - this.y, l = Math.hypot(dx, dy) || 1;
      this.face(dx, dy, dt);
      // lính súng: giữ khoảng cách, ngắm rồi bắn
      const rg = this.d.ranged;
      if (rg && l < rg.range) {
        this.fireCd = (this.fireCd ?? Math.random() * rg.cd) - dt;
        if (this.fireCd <= 0) { this.st = 'aim'; this.t = rg.aim; this.tgt = tgt; this.anim = 'walk'; this.frame = 0; return; }
        // không lùi sát tường/mép bản đồ (chỗ khó thấy, khó với tới); lâu không bị đánh thì tiến lại gần
        const sc = game.scene, minY = sc.def.minY || 260, nearWall = this.y - minY < 90 || this.x < 140 || this.x > sc.w - 140 || this.y > sc.h - 70;
        this.calm = (this.calm || 0) + dt;
        let back = l < rg.keep * (this.calm > 6 ? 0.5 : 1) ? -1 : l > rg.range * 0.8 ? 1 : 0;
        if (back === -1 && nearWall) back = 0;
        if (back) { this.anim = 'run'; this.steer(dx * back, dy * back, this.d.speed, dt, game, { noFace: true, anim: 10 }); }
        else {
          // đứng ngắm thì bước ngang vòng quanh mục tiêu, không đứng trơ
          this.strafe = this.strafe || (Math.random() < 0.5 ? 1 : -1); this.anim = 'walk';
          const minY2 = game.scene.def.minY || 260, wy = this.y - minY2 < 90 ? 0.8 : 0;
          this.steer(-dy / l * this.strafe, dx / l * this.strafe + wy, this.d.speed * 0.35, dt, game, { noFace: true, anim: 8 });
        }
        return;
      }
      // né đạn / đỡ chuỗi đòn
      if (this.sense(tgt, l, game)) return;
      // vừa đỡ được: phản kích ngay
      if (this.counterNext && l < this.d.reach * this.reachK * 1.5) {
        this.counterNext = false; this.face(dx, dy, dt, true); this.st = 'windup'; this.t = this.wuT = 0.18; this.tgt = tgt; this.anim = 'attack'; this.frame = 0; this.animSpeed = 8; this.comboLeft = 0;
        addText(this.x, this.y - 150 * (this.scale || 1), 'Phản kích!', '#ffb08a', 18); windupFx(this, 0.18); return;
      }
      // chiêu riêng của boss / NPC (ảnh hiệu ứng Gemini): đánh lan có báo trước, sóng khí, lướt chém
      if (this.skills.length && this.trySkill(tgt, l, dx, dy, game)) return;
      // đông người vây cùng một mục tiêu: chiếm một góc riêng, chờ lượt nếu đã có hai kẻ đang ra đòn
      const busy = game.enemies.filter(e => e !== this && !e.dead && e.tgt === tgt && (e.st === 'windup' || e.st === 'recover') && dist(e, tgt) < 140).length;
      // Tạ Diệm giơ khiên hộ thể: quái thường không lao vào chịu phản chấn mà vòng quanh chờ; boss phá khiên thì dồn đòn phá
      const shieldUp = tgt.shieldT > 0 && l < 220;
      if (shieldUp && this.d.breakShield) this.swings = Math.max(this.swings || 0, 2);
      if (shieldUp && !this.d.boss && !this.d.breakShield) {
        this.strafe = this.strafe || (Math.random() < 0.5 ? 1 : -1); this.anim = 'walk';
        const R = this.d.reach * 1.8, gx = tgt.x - dy / l * this.strafe * R - this.x + (-dx / l) * 40, gy = tgt.y + dx / l * this.strafe * R * 0.6 - this.y;
        this.steer(gx, gy, this.d.speed * 0.6, dt, game, { noFace: true, anim: 8 }); return;
      }
      // boss: đánh thường chậm lại (vận đòn lâu hơn, nghỉ giữa các chuỗi, chuỗi ngắn hơn); pháp tướng không làm đánh thường nhanh hơn
      if (this.d.boss) this.atkCd = (this.atkCd || 0) - dt;
      if (l < this.d.reach && !(busy >= 2 && !this.d.boss) && !(this.d.boss && this.atkCd > 0)) { const wu = this.d.windup * (this.d.boss ? BOSS_MELEE.windup : 1); this.face(dx, dy, dt, true); this.vx = this.vy = 0; this.st = 'windup'; this.t = this.wuT = wu; this.tgt = tgt; this.anim = 'attack'; this.frame = 0; this.animSpeed = this.d.boss ? 3 : 4; windupFx(this, wu); this.comboLeft = this.d.boss ? Math.min(BOSS_MELEE.combo, this.ai.combo) - 1 : this.ai.combo - 1; }
      else {
        let sp = this.d.speed * (this.speedK || 1);
        if (this.d.boss && this.chargeCd <= 0 && l > 220 && l < 420) { this.face(dx, dy, dt, true); this.st = 'charge'; this.t = 0.5; this.cv = [dx / l, dy / l]; this.chargeCd = 4; return; }
        if (this.slotA == null) this.slotA = Math.random() * Math.PI * 2;
        let gx = dx, gy = dy;
        if (l < 240) {
          const R = this.d.reach * (busy >= 2 ? 1.9 : 0.9);
          gx = tgt.x + Math.cos(this.slotA) * R - this.x; gy = tgt.y + Math.sin(this.slotA) * R * 0.6 - this.y;
          if (busy >= 2) sp *= 0.55;
          if (Math.hypot(gx, gy) < 12) { gx = dx; gy = dy; sp *= 0.3; }
        }
        this.anim = 'run'; this.steer(gx, gy, sp, dt, game, { noFace: true });
      }
      this.chargeCd = (this.chargeCd || 0) - dt;
    } else if (this.st === 'windup') {
      this.stepAnim(dt);
      if (this.t <= 0) {
        this.st = 'recover'; this.t = this.d.boss ? BOSS_MELEE.recover : 0.5; this.frame = 4; this.animSpeed = 10;
        const v = DIRV[this.dir], hx = this.x + v[0] * 44, hy = this.y + v[1] * 30;
        const ang = Math.atan2(v[1], v[0]); strikeFx(this, hx, hy, ang, this.d.reach); bus.emit('sfx', { n: 'enemyswing', by: this });
        if (this.d.pfx) pfx(this.d.pfx, this.x + v[0] * 20, this.y - 40, { s: fitS(this.d.pfx, this.d.reach * 2), flip: v[0] < 0, speed: 1.5, world: true });
        enemyArt(this, hx, hy, ang);
        const brk = this.d.breakShield && (this.swings = (this.swings || 0) + 1) % 3 === 0;
        if (brk) { addText(this.x, this.y - 150, 'Luyện Ma Kiếm!', '#ff6a6a', 20); pfxDir('g_luyenma', hx, hy - 44, ang, { s: fitS('g_luyenma', this.d.reach * 2.2), speed: 1.3, world: true }); }
        for (const a of targets) if (Math.hypot(a.x - hx, a.y - hy) < this.d.reach * this.reachK + 10) { if (damage(a, this.d.dmg * this.dmgK * (brk ? 1.4 : 1), this, { stagger: 0.2, breakShield: brk })) hitFx(a, ang, styleOf(this).col); if (a.isPlayer) fx.shake = 6; }
      }
      this.move(0, 0, 0, dt, game.scene);
    } else if (this.st === 'aim') {
      const tg = this.tgt; if (tg) this.face(tg.x - this.x, tg.y - this.y, dt);
      this.brake(dt, game.scene);
      if (this.t <= 0) {
        const rg = this.d.ranged, a = Math.atan2(tg.y - 48 - (this.y - 55), tg.x - this.x) + (rg.spread ? (Math.random() - 0.5) * rg.spread : 0);
        game.eproj = game.eproj || []; game.eproj.push(new Bullet(this.x + Math.cos(a) * 30, this.y - 55 + Math.sin(a) * 20, a, { dmg: rg.dmg, speed: rg.speed, owner: this }));
        addFx('impact', this.x + Math.cos(a) * 34, this.y - 58 + Math.sin(a) * 22, { life: 0.12, gold: true, ang: a }); sparks(this.x + Math.cos(a) * 34, this.y - 58 + Math.sin(a) * 22, a, [255, 220, 140], 5, 380, 0.35); bus.emit('sfx', 'gun');
        // súng máy: bắn liền một loạt
        this.burstLeft = (this.burstLeft ?? (rg.burst || 1)) - 1;
        if (this.burstLeft > 0) { this.st = 'aim'; this.t = rg.gap || 0.1; }
        else { this.burstLeft = undefined; this.fireCd = rg.cd; this.st = 'recover'; this.t = 0.3; }
      }
    } else if (this.st === 'cast') {
      const k = this.cast; this.stepAnim(dt); this.brake(dt, game.scene);
      if (this.t <= 0) {
        this.st = 'recover'; this.t = k.rec ?? 0.6; this.anim = 'attack'; this.frame = 4;
        bus.emit('sfx', k.sfx || 'palm');
        if (k.type === 'heal') {
          const h = Math.round(this.maxHp * k.pct); this.hp = Math.min(this.maxHp, this.hp + h); addText(this.x, this.y - 160, '+' + h, '#9ff0b0', 22); addFx('heal', this.x, this.y, { world: true });
          pfx('g_nbc', this.x, this.y - 40, { s: 0.9 * (this.scale || 1), world: true }); bus.emit('sfx', 'heal');
        } else if (k.type === 'buff') {
          applyStatus(this, k.st, k.dur); addFx('ring', this.x, this.y - 40, { color: '#ff9a6a', life: 0.6, world: true }); pfx('g_huyet', this.x, this.y - 30, { s: 0.8, world: true }); fx.shake = Math.max(fx.shake, 5);
        } else if (k.type === 'ward') {
          this.wardT = k.dur; this.wardK = k.k; addFx('ring', this.x, this.y - 40, { color: '#ffe08a', life: 0.7, world: true }); pfx('kimchung', this.x, this.y, { s: fitS('kimchung', 150 * (this.scale || 1)), world: true });
        } else if (k.type === 'multi') {
          for (const [px, py] of k.pts) { pfx(k.art, px, py + k.r * 0.12, { s: fitS(k.art, k.r * 2), speed: 1.2, fb: 'dexp', fbS: fitS('dexp', k.r * 2), world: true, delay: Math.random() * 0.12 });
            for (const a of targets) if (Math.hypot(a.x - px, (a.y - py) * 1.6) < k.r) { if (damage(a, k.dmg * this.dmgK * (a.isPlayer && k.maK ? k.maK : 1), this, { stagger: 0.3, art: k.art })) { hitFx(a, -Math.PI / 2, styleOf(this).col); for (const [id, d] of k.st || []) applyStatus(a, id, d); } } }
          fx.shake = Math.max(fx.shake, 9);
        } else if (k.type === 'nova') {
          pfx(k.art, this.x, this.y, { s: fitS(k.art, k.r * 2), speed: 1.1, world: true }); addFx('shock', this.x, this.y, { life: 0.5, R: k.r, col: styleOf(this).col, world: true }); fx.shake = Math.max(fx.shake, 11);
          for (const a of targets) if (Math.hypot(a.x - this.x, (a.y - this.y) * 1.6) < k.r) { if (damage(a, k.dmg * this.dmgK, this, { stagger: 0.5, art: k.art })) hitFx(a, Math.atan2(a.y - this.y, a.x - this.x), styleOf(this).col); }
        } else if (k.type === 'blink') {
          // lướt ra sau lưng mục tiêu rồi chém
          const tg = targets[0]; if (tg) { pfx('dexp', this.x, this.y, { s: 0.5, world: true }); const a0 = Math.atan2(tg.y - this.y, tg.x - this.x); this.x = tg.x + Math.cos(a0) * 70; this.y = tg.y + Math.sin(a0) * 40; game.scene.collide(this); this.face(tg.x - this.x, tg.y - this.y, 0, true);
            pfxDir('g_slash', tg.x, tg.y - 40, a0 + Math.PI, { s: fitS('g_slash', 140), world: true, speed: 1.5 }); if (dist(this, tg) < 140 && damage(tg, k.dmg * this.dmgK, this, { stagger: 0.4 })) hitFx(tg, a0, styleOf(this).col); }
        } else if (k.type === 'aoe') {
          pfx(k.art, k.x, k.y + k.r * 0.12, { s: fitS(k.art, k.r * 2), speed: 1.2, fb: 'dexp', fbS: fitS('dexp', k.r * 2), world: true }); fx.shake = Math.max(fx.shake, 7);
          for (const a of targets) if (Math.hypot((a.x - k.x), (a.y - k.y) * 1.6) < k.r) { if (damage(a, k.dmg * this.dmgK * (a.isPlayer && k.maK ? k.maK : 1), this, { stagger: 0.4, art: k.art })) { hitFx(a, -Math.PI / 2, styleOf(this).col); for (const [id, d] of k.st || []) applyStatus(a, id, d); } }
        } else if (k.type === 'wave') {
          game.eproj = game.eproj || [];
          for (let n = 0; n < (k.count || 1); n++) {
            const a = k.ang + (n - ((k.count || 1) - 1) / 2) * (k.spread || 0.3);
            game.eproj.push(new Bullet(this.x + Math.cos(a) * 30, this.y - 50 + Math.sin(a) * 20, a, { dmg: k.dmg, speed: k.speed || 520, life: (k.range || 600) / (k.speed || 520), owner: this, art: k.art, artS: fitS(k.art, 96) * (k.s ? k.s / 0.8 : 1), rad: 30, pierce: true }));
          }
          pfxDir(k.art, this.x + Math.cos(k.ang) * 40, this.y - 50, k.ang, { s: fitS(k.art, 90), speed: 1.6, world: true });
        } else if (k.type === 'dash') {
          this.st = 'charge'; this.t = 0.42; this.cv = [Math.cos(k.ang), Math.sin(k.ang)]; this.dashArt = k.art;
          pfxDir(k.art, this.x, this.y - 44, k.ang, { s: fitS(k.art, 130), speed: 1.4, world: true });
        }
      }
      this.move(0, 0, 0, dt, game.scene);
    } else if (this.st === 'charge') {
      this.anim = 'run'; this.stepAnim(dt * 1.5);
      this.move(this.cv[0], this.cv[1], 620, dt, game.scene);
      if (this.dashArt) { this.trailT = (this.trailT || 0) - dt; if (this.trailT <= 0) { this.trailT = 0.07; pfxDir(this.dashArt, this.x, this.y - 44, Math.atan2(this.cv[1], this.cv[0]), { s: fitS(this.dashArt, 100), speed: 2.2, alpha: 0.6, world: true }); } }
      for (const a of targets) if (!a.hitByCharge && dist(a, this) < 60) { a.hitByCharge = true; if (damage(a, this.d.dmg * 1.2, this, { stagger: 0.4 })) hitFx(a, Math.atan2(this.cv[1], this.cv[0]), styleOf(this).col); }
      if (this.t <= 0) { this.st = 'recover'; this.t = 0.6; this.dashArt = null; targets.forEach(a => a.hitByCharge = false); }
    } else if (this.st === 'recover') {
      this.stepAnim(dt); this.brake(dt, game.scene);
      // đánh liên hoàn: còn lượt và mục tiêu vẫn trong tầm thì bồi đòn tiếp (nhanh hơn), bước tới một chút
      const tg = this.tgt;
      if (this.comboLeft > 0 && this.t <= 0.25 && tg && !tg.dead && dist(this, tg) < this.d.reach * this.reachK * 1.35 && !(tg.shieldT > 0 && !this.d.breakShield)) {
        this.comboLeft--; const ddx = tg.x - this.x, ddy = tg.y - this.y; this.face(ddx, ddy, 0, true);
        const ll = Math.hypot(ddx, ddy) || 1; this.kx = ddx / ll * 220; this.ky = ddy / ll * 220;
        this.st = 'windup'; this.t = this.wuT = (this.d.windup || 0.5) * (this.d.boss ? BOSS_MELEE.chain : 0.5); this.anim = 'attack'; this.frame = 0; this.animSpeed = 7; windupFx(this, this.t);
      } else if (this.t <= 0) { this.st = 'chase'; this.comboLeft = 0; if (this.d.boss) this.atkCd = BOSS_MELEE.rest; if (Math.random() < 0.35) this.slotA = Math.random() * Math.PI * 2; }
    } else if (this.st === 'dodge') {
      this.stepAnim(dt * 1.6); this.move(this.dv[0], this.dv[1], 560, dt, game.scene);
      if (Math.random() < dt * 30) addFx('mist', this.x, this.y - 10, { life: 0.25 });
      if (this.t <= 0) { this.st = 'chase'; if (this.ai.counter && Math.random() < 0.5) this.counterNext = true; }
    } else if (this.st === 'guard') {
      this.anim = 'walk'; this.frame = 0; this.brake(dt, game.scene);
      if (this.t <= 0 || this.guardT <= 0) this.st = 'chase';
    } else if (this.st === 'retreat') {
      const p = tgt || game.player, ax = this.x - p.x, ay = this.y - p.y;
      this.anim = 'run'; this.steer(ax, ay, this.d.speed * 1.1, dt, game, { anim: 10 });
      if (this.t <= 0) { this.st = 'chase'; this.speedK = (this.speedK || 1) * 1.2; this.dmgK = (this.dmgK || 1) * 1.15; addText(this.x, this.y - 140, 'Liều mạng!', '#ff8a6a', 18); }
    }
  }
  draw(ctx) {
    if (!this.dead && !this.d.still && !this.d.yield && (this.d.boss || this.tier >= 1 || (this.st !== 'idle' && !globalThis.__lowGfx))) { const col = this.auraCol || (this.auraCol = toneOf(this.atlas, this.ch)); drawAura(ctx, this, col, (this.d.boss ? (this.enraged ? 1 : 0.75) : this.tier >= 1 ? 0.38 : 0.22) * (this.auraBoost || 1), this.d.boss ? (this.d.auraKind || this.ch.auraKind || auraKindOf(col)) : null); }
    if (this.st === 'aim' && !this.dead && this.tgt) {
      const k = 1 - Math.max(0, this.t) / this.d.ranged.aim;
      ctx.strokeStyle = `rgba(255,60,60,${0.25 + k * 0.5})`; ctx.lineWidth = 1.5 + k * 1.5; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(this.x, this.y - 55); ctx.lineTo(this.tgt.x, this.tgt.y - 48); ctx.stroke(); ctx.setLineDash([]);
    }
    // cảnh báo chiêu: vẽ đúng vùng trúng đòn (đơn vị thế giới), lấp dần tới lúc ra đòn
    if (this.st === 'cast' && !this.dead && this.cast) {
      const k = this.cast, q = Math.min(1, 1 - Math.max(0, this.t) / k.tele), now = performance.now() / 1000;
      ctx.save();
      if (k.type === 'aoe' || k.type === 'nova') teleCircle(ctx, k.type === 'nova' ? this.x : k.x, k.type === 'nova' ? this.y : k.y, k.r, k.r / 1.6, q, now);
      else if (k.type === 'multi') for (const [px, py] of k.pts) teleCircle(ctx, px, py, k.r, k.r / 1.6, q, now);
      else if (k.type === 'blink') { const tg = this.tgt || null; }
      else {
        const L = k.type === 'dash' ? 270 : Math.min(k.range || 600, 560), Wd = k.type === 'dash' ? 120 : 76 + ((k.count || 1) - 1) * 40;
        teleLane(ctx, this.x, this.y, k.ang, L, Wd, q, now);
      }
      ctx.restore();
      warnGlyph(ctx, this.x, this.y - 150 * (this.scale || 1) * (this.dk || 1), q, now, true);
    }
    if (this.guardT > 0 && !this.dead) {
      const v = DIRV[this.dir], k = Math.min(1, this.guardT / 0.3);
      ctx.save(); ctx.strokeStyle = `rgba(180,220,255,${0.75 * k})`; ctx.lineWidth = 5; 
      ctx.beginPath(); ctx.ellipse(this.x + v[0] * 26, this.y - 50, 46, 60, Math.atan2(v[1], v[0]), -1.1, 1.1); ctx.stroke(); ctx.restore();
    }
    if (this.st === 'windup' && !this.dead) {
      const v = DIRV[this.dir], q = Math.min(1, Math.max(0, 1 - Math.max(0, this.t) / (this.wuT || this.d.windup || 0.5))), now = performance.now() / 1000;
      ctx.save(); teleCircle(ctx, this.x + v[0] * 44, this.y + v[1] * 30, this.d.reach + 10, this.d.reach + 10, q, now, true); ctx.restore();
      warnGlyph(ctx, this.x, this.y - 150 * (this.scale || 1) * (this.dk || 1), q, now, false);
    }
    if (this.shield > 0 && !this.dead) {
      ctx.strokeStyle = `rgba(240,200,90,${0.35 + Math.sin(performance.now() / 200) * 0.15})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(this.x, this.y - 55, 55, 80, 0, 0, Math.PI * 2); ctx.stroke();
    }
    super.draw(ctx);
    if (!this.dead && !this.d.boss && this.d.hp > 1) {
      // thanh máu rõ hơn: viền tối, vệt máu vừa mất nhạt dần, vạch chia 25%
      const th = this.group === 'ol' && this.atlas && this.atlas.topH ? this.atlas.topH() : null, k = Math.max(0, this.hp / this.maxHp), y = th ? this.y - (th * (this.scale || 0.85) + 4) * (this.dk || 1) : this.y - 132 * this.scale * (this.dk || 1), w = 68, x = this.x - w / 2;
      this.hpTrail = Math.max(k, (this.hpTrail ?? k) - 0.012);
      ctx.save();
      ctx.fillStyle = 'rgba(10,6,6,0.85)'; ctx.fillRect(x - 2, y - 2, w + 4, 11);
      ctx.fillStyle = 'rgba(255,235,190,0.85)'; ctx.fillRect(x, y, w * this.hpTrail, 7);
      ctx.translate(0, y); ctx.fillStyle = hpGrad(ctx, k > 0.35); ctx.fillRect(x, 0, w * k, 7); ctx.translate(0, -y);
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; for (let i = 1; i < 4; i++) ctx.fillRect(x + w * i / 4, y, 1, 7);
      ctx.strokeStyle = 'rgba(255,215,140,0.7)'; ctx.lineWidth = 1; ctx.strokeRect(x - 1.5, y - 1.5, w + 3, 10);
      ctx.restore();
    }
    if (!this.dead && !this.d.boss && this.st2) drawStatusIcons(ctx, this, this.x, this.y - 146 * this.scale * (this.dk || 1), 14);
    if (this.frozenT > 0 && !this.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,190,255,${Math.min(0.35, this.frozenT * 0.3)})`; ctx.beginPath(); ctx.ellipse(this.x, this.y - 55 * (this.scale || 1), 40, 70, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
}

// hoạt ảnh nghỉ của NPC: đứng yên hẳn 7–15 giây rồi mới làm một động tác, các khung hòa dần vào nhau (không giật, không rung)
const IDLE_STEPS = [[1, 0.2], [2, 0.2], [3, 0.24], [4, 0.9], [5, 0.24], [6, 0.24]];
const IDLE_ACT = IDLE_STEPS.reduce((s, q) => s + q[1], 0);
function idleMix(a, n, o) {
  if (a._idleH == null) a._idleH = Math.abs(Math.sin(a.x * 12.9898 + a.y * 78.233) * 43758.5453) % 1;
  const rest = 7 + a._idleH * 8, T = rest + IDLE_ACT; let t = (performance.now() / 1000 + a._idleH * T * 7) % T - rest; o.f0 = 0; o.f1 = null;
  if (t < 0) { if (t > -0.14) { o.f1 = 1; o.mix = 1 + t / 0.14; } return true; }
  for (let i = 0; i < IDLE_STEPS.length; i++) { const [f, d] = IDLE_STEPS[i]; if (t < d) { o.f0 = Math.min(f, n - 1); if (d - t < 0.14) { o.f1 = i + 1 < IDLE_STEPS.length ? Math.min(IDLE_STEPS[i + 1][0], n - 1) : 0; o.mix = 1 - (d - t) / 0.14; } return true; } t -= d; }
  return true;
}

export class NPC extends Actor {
  constructor(def) {
    super(def.id, def.x, def.y);
    this.def = def; this.dir = def.dir || 0; this.label = def.label || this.ch.name; this.r = 24; this.down = !!def.down;
  }
  update(dt, game) {
    if (this.act) { const a = this.act; a.t += dt; this.anim = a.anim; this.frame = Math.min(7, Math.floor(a.t / a.dur * 8)); if (this.kv) { this.x += this.kv[0] * dt; this.y += this.kv[1] * dt; this.kv[0] *= 0.86; this.kv[1] *= 0.86; } if (a.t >= a.dur) { this.act = null; this.anim = 'walk'; this.frame = 0; } return; }
    if (this.kv && Math.abs(this.kv[0]) + Math.abs(this.kv[1]) > 4) { this.x += this.kv[0] * dt; this.y += this.kv[1] * dt; this.kv[0] *= 0.86; this.kv[1] *= 0.86; }
    if (this.danceF != null) { this.frame = this.danceF; this.anim = 'walk'; return; }
    if (this.followP && !this.target && game) {
      // đi theo Tạ Diệm (Nguyệt Như dìu cô gia đi dạo)
      const p = game.player, dx = p.x + 60 - this.x, dy = p.y + 20 - this.y, l = Math.hypot(dx, dy);
      if (l > 70) { const sp = Math.min(l * 2.2, 260); this.x += dx / l * sp * dt; this.y += dy / l * sp * dt; this.face(dx, dy, dt); this.anim = 'walk'; this.animSpeed = 9 * Math.min(1.4, sp / 150); this.stepAnim(dt); }
      else { this.frame = 0; this.face(p.x - this.x, p.y - this.y, dt); }
      return;
    }
    if (this.target) {
      const [tx, ty, sp] = this.target, dx = tx - this.x, dy = ty - this.y, l = Math.hypot(dx, dy);
      if (l < 4) { this.target = null; this.walkT = 0; this.frame = 0; if (this.arrive) { const f = this.arrive; this.arrive = null; f(); } }
      else {
        // khởi động nhẹ, chậm dần khi tới nơi; hướng mặt theo đường đi, đổi hướng từng nấc
        this.walkT = (this.walkT || 0) + dt;
        const cur = sp * Math.min(1, 0.35 + this.walkT / 0.25) * Math.min(1, 0.4 + l / 50), st = Math.min(l, cur * dt);
        this.x += dx / l * st; this.y += dy / l * st;
        if (this.walkT < dt * 1.5) this.face(dx, dy, 0, true); else this.face(dx, dy, dt);
        this.anim = sp > 260 ? 'run' : 'walk'; if (!this.atlas.m.anims[this.anim]) this.anim = 'walk';
        this.animSpeed = 9 * Math.max(0.5, Math.min(1.6, cur / 150)); this.stepAnim(dt);
      }
    } else {
      this.anim = 'walk'; this.frame = 0;
      // NPC có thể nói chuyện: quay sang nhìn Tạ Diệm khi lại gần, đi xa thì quay về tư thế cũ
      // NPC đứng trên bản đồ: luôn quay mặt chính diện về phía người xem
      if (this.def.map && !game?.cutscene) { this.dir = 0; this.looking = false; }
      else if (game && game.mode === 'play' && !game.cutscene && game.player && !this.down && (this.def.talk || this.def.act)) {
        const p = game.player, d = Math.hypot(p.x - this.x, p.y - this.y);
        if (!this.looking) this.homeDir = this.dir;
        if (d < 170) { this.face(p.x - this.x, p.y - this.y, dt); this.looking = true; }
        else if (this.looking) { this.turnT = (this.turnT || 0) - dt; if (this.dir !== this.homeDir && this.turnT <= 0) { const diff = (this.homeDir - this.dir + 8) % 8; this.dir = (this.dir + (diff <= 4 ? 1 : -1) + 8) % 8; this.turnT = 0.08; } else if (this.dir === this.homeDir) this.looking = false; }
      }
    }
  }
  walkTo(x, y, sp = 150) { return new Promise(res => { this.target = [x, y, sp]; this.arrive = res; }); }
  draw(ctx) {
    if (this.alpha === 0) return;
    // aura chỉ tỏa ra khi đang có trận chiến quanh đó (hoặc đoạn phim bật riêng bằng auraA)
    const aa = this.auraA ?? (this.ch.aura && globalThis.__tldCombat ? (this.ch.aura === true ? 0.65 : this.ch.aura) : 0);
    if (aa > 0 && !this.down && !this.hidden) drawAura(ctx, this, this.auraCol || (this.auraCol = this.ch.auraCol || toneOf(this.atlas, this.ch)), aa, this.ch.auraKind || null);
    if (this.down) { // ngã gục (Tạ thành chủ thổ huyết)
      ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(-1.25); ctx.translate(-this.x, -this.y); super.draw(ctx); ctx.restore(); return;
    }
    { const sa = hasSwordAura(this) && aa > 0; if (sa) drawSwordAura(ctx, this, 'back', 0.8); super.draw(ctx); if (sa) drawSwordAura(ctx, this, 'front', 0.8); }
    if (this.hpv != null) { // thanh khí huyết khi giao chiến giữa hai phe
      const w = 64, y = this.y - 168 * (this.scale || 1), x = this.x - w / 2;
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 1, y - 1, w + 2, 7);
      ctx.fillStyle = this.side === 'b' ? '#c94bd6' : '#e0485a'; ctx.fillRect(x, y, w * Math.max(0, this.hpv), 5);
      ctx.font = '600 11px ' + "'Be Vietnam Pro', sans-serif"; ctx.textAlign = 'center'; ctx.fillStyle = '#f2e6d0'; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 3;
      if (this.tag) { ctx.strokeText(this.tag, this.x, y - 4); ctx.fillText(this.tag, this.x, y - 4); }
      ctx.restore();
    }
  }
}
