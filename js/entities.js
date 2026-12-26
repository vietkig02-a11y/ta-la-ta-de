// Thực thể: người chơi, kẻ địch, NPC, đồng minh. AI dạng máy trạng thái.
import { idlePose, drawSeated } from './sprites.js?v=294766';
import { input, bus, dir8, DIRV, dist, rand, clamp, assets } from './core.js?v=294766';
import { CHARACTERS, SKILLS, ENEMIES, realmHp, SIDE, REALM_RULE, skillBonus, SIDE_MAX, AURA_CLS, eqBonus, daoBonus, auraBonus, sideOk, sideClsName, quyenOf, heroCls } from './data.js?v=294766';
import { sigTick, drawSwordAura, hasSwordAura, damage, particle, Projectile, Bullet, addFx, addText, fx, windupFx, strikeFx, hitFx, styleOf, sparks, drawShield, shieldShatter, pfx, pfxDir, enemyArt, PFX, fitS, DIFF, DIFF_K, drawAura, toneOf, auraKindOf, setWeather, weatherOfArt, applyStatus, tickStatus, statusMul, isStunned, hasStatus, drawStatusIcons, STATUS, clearDebuffs, drawPhapTuong, lifesteal } from './combat.js?v=294766';
import { ptOn } from './thanthong.js?v=294766';
import { heroHitFx, heroOnHit, heroProj, heroCast, heroUlt, heroKeys } from './hero.js?v=294766';

export let atlases = {};
export function setAtlases(a) { atlases = a; }

export class Actor {
  constructor(charId, x, y) {
    this.ch = CHARACTERS[charId];
    this.atlas = atlases[this.ch.atlas] || atlases[this.ch.fb] || atlases.tadiem;
    this.fallback = !atlases[this.ch.atlas];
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
    addText(this.x + rand(-12, 12), this.y - 125 * this.scale, String(n), this.isPlayer ? '#ff7a7a' : (src && src.isPlayer ? '#ffe28a' : '#fff'), this.isPlayer ? 22 : 21);
    if (opts.stagger) this.stagger = Math.max(this.stagger, opts.stagger);
    if (src && !opts.projectile) { const d = Math.hypot(this.x - src.x, this.y - src.y) || 1; this.kx = (this.x - src.x) / d * 260; this.ky = (this.y - src.y) / d * 260; }
    if (this.onHurt) this.onHurt(n);
    if (this.hp <= 0 && !this.dead) { this.hp = 0; this.dead = true; bus.emit('sfx', 'death'); this.anim = 'fall'; this.frame = 3; this.onDeath && this.onDeath(); if (!this.isPlayer && this.d) bus.emit('enemy_dead', { e: this, src, opts }); }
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
    if (this.ch.hidden) return drawRock(ctx, this);
    if (this.ptT > 0 && !this.d && !this.dead) drawPhapTuong(ctx, this);
    else if (!this.d && !this.dead && this.isPlayer) ghostPT(ctx, this);   // pháp tướng của Tạ Diệm / đồng đội (boss tự vẽ trong Enemy.draw)
    // đang cưỡi tọa kỵ (không ra đòn): vẽ cả người lẫn thú bằng model "có người cưỡi" 8 hướng
    if (this._rider && !this.dead) { const R = this._rider; R.A.draw(ctx, 'walk', this.dir, R.f, this.x, this.y - R.bob - (this._lift || 0), this.scale * 1.08, { flash: this.flash > 0, alpha: this.invuln > 0 && this.isPlayer ? 0.6 : 1 }); return; }
    this.shadow(ctx);
    let anim = this.anim, fr = this.frame;
    if (this.dead) { anim = 'fall'; fr = Math.min(7, 3 + this.deadT * 8); }
    // ngoại hình theo tiến độ truyện (lateAtlas) và model chiến đấu (combatAtlas) khi đang giao chiến
    const late = !this.disguised && this.ch.lateAtlas && globalThis.__tldLate && globalThis.__tldLate(this.ch) ? atlases[this.ch.lateAtlas] : null;
    const fight = !this.disguised && this.ch.combatAtlas && (!this.ch.combatLate || late) && (globalThis.__tldCombat || anim === 'attack' || this.act) ? atlases[this.ch.combatAtlas] : null;
    let A = fight || late || this.atlas, own = A !== this.atlas;
    // boss nhiều hình thái: model của hình thái đang dùng
    if (this.phAtlas) { const atk = anim === 'attack' || anim === 'ult' || anim === 'cast'; A = atk && this.phCombat ? this.phCombat : this.phAtlas; own = A !== this.atlas; }
    if (anim === 'attack' && this.st === 'cast' && this.cast) { const c = this.cast; anim = (c.ult || c.big || c.type === 'ult') && A.m.anims.ult ? 'ult' : (c.type === 'wave' || c.type === 'multi') && A.m.anims.cast2 ? 'cast2' : A.m.anims.cast ? 'cast' : 'attack'; }
    // model chiến đấu chỉ có các đòn (không có dáng đi): đi lại vẫn dùng model thường
    if (fight && !A.m.anims[anim] && !A.m.anims.walk) { A = late || this.atlas; own = A !== this.atlas; }
    const has = A.m.anims[anim];
    const still = !this.dead && (anim === 'walk' || anim === 'idle') && Math.floor(fr) === 0 && Math.abs(this.vx || 0) + Math.abs(this.vy || 0) < 12;
    const opts = { breath: still && !(this instanceof NPC) && !A.m.anims.idle ? performance.now() / 420 + ((this.x * 0.013 + this.y * 0.007) % 6.28) : null, wave: null, tint: own ? (this.tint || null) : this.tint || this.ch.tint || (this.d && this.d.tint) || (this.ch.fbTint && this.atlas !== atlases[this.ch.atlas] ? this.ch.fbTint : null), flash: this.flash > 0, alpha: this.dead ? Math.max(0, 1 - Math.max(0, this.deadT - 1.2)) : (this.invuln > 0 && this.isPlayer && !this._solid ? 0.55 : 1) };
    // NPC đứng trên bản đồ Online: chạy hoạt ảnh nghỉ (thở, tóc áo lay, thỉnh thoảng làm một động tác riêng)
    if (still && this instanceof NPC && !this.down && this.dir === 0 && A.m.idle && window.__OL_ONLY && idleMix(this, A.m.idle.n, opts) && A.drawIdle(ctx, this.x, this.y - (this._lift || 0), this.scale, opts.f0, opts)) return;
    // model nhân vật chính bản mới: có hàng đứng thở riêng (đứng là chạy vòng thở, tóc áo lay theo gió)
    if (A.m.anims.idle && !this.dead && !this.down && (anim === 'walk' || anim === 'idle' || (this._onMount && anim === 'run')) && (this.isPlayer || still)) { const q = idlePose(A, this, this.dir); if (this._onMount && this._sit) drawSeated(A, ctx, q, this.dir, this.x, this.y - (this._lift || 0), this.scale, this._sit, opts); else A.draw(ctx, q[0], this.dir, q[1], this.x, this.y - (this._lift || 0), this.scale, opts); return; }
    A.draw(ctx, has ? anim : 'walk', this.dir, fr, this.x, this.y - (this._lift || 0), this.scale * (own && A.m.res ? 1 : 1), opts);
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
    // lộ quyền đã lắp thay HẲN bộ 5 đòn cơ bản (Quần Hùng dùng kiếm của thân võ lâm)
    const Q0 = this.world !== 'quanhung' ? quyenOf(this.state) : null, list = Q0 && Q0.combo ? Q0.combo : SKILLS['td.basic'].combo;
    const i = this.comboGap > 0 && this.comboSet === list ? (this.comboI + 1) % list.length : 0; this.comboSet = list;
    let tg = this.autoTarget(game, list[i]); const gh = !!(this.state && this.state.online && globalThis.__olGhimCan); if (gh) tg = globalThis.__olGhimCan(this, tg, 190 * (this.olXa || 1));   // Online: bám mục tiêu đang ghim
    // Online: cả chuỗi đánh thường bám MỘT mục tiêu (không nhảy sang con khác giữa chuỗi)
    const lk = this.comboLock; if (this.state && this.state.online && i > 0 && !(gh && this._ghim === tg) && lk && !lk.dead && game.enemies.includes(lk) && Math.hypot(lk.x - this.x, lk.y - this.y) < 185 * (this.olXa || 1)) tg = lk;
    this.comboLock = tg;
    const a = tg ? Math.atan2(tg.y - this.y, tg.x - this.x) : this.aim(game);
    this.combo = { i, t: 0, hit: false, ang: a, step: list[i], queued: false, tg };
    this.comboI = i; this.dir = dir8(Math.cos(a), Math.sin(a));
    bus.emit('sfx', 'swing');
  }
  updateCombo(dt, game) {
    const c = this.combo, s = c.step;
    const QS = this.world !== 'quanhung' ? quyenOf(this.state) : null, own = !!(QS && QS.combo);
    const online = !!(this.state && this.state.online);   // Online: tốc đánh khóa (olPlayerUpdate đã nhân hệ số chung)
    if (!online) { if (QS && !own) dt *= QS.spd || 1; dt *= heroCls(this.state).atkSpd || 1; }   // tốc độ đánh theo hệ tu
    c.t += dt;
    const k = c.t / (online ? 0.55 : s.dur);   // Online: mọi đòn đánh thường đều 0,55 giây như đánh xa
    // lướt tới trong nửa đầu đòn
    if (c.tg && !c.tg.dead) c.ang = Math.atan2(c.tg.y - this.y, c.tg.x - this.x);
    const near = c.tg && !c.tg.dead ? Math.hypot(c.tg.x - this.x, (c.tg.y - this.y) * 1.25) : 1e9, lk = near < 46 ? 0 : near < 200 ? Math.min(2.2, near / 70) : 1;
    if (k < 0.5) this.move(Math.cos(c.ang), Math.sin(c.ang) * 0.7, s.lunge * (s.knock ? 1.4 : 1) * lk, dt, game.scene);
    else this.move(0, 0, 0, dt, game.scene);
    if (!c.hit && k >= (s.hitAt ?? 0.42)) {
      c.hit = true;
      const xa = online && this.olXa || 1, hx = this.x + Math.cos(c.ang) * (online ? 66 : 52) * xa, hy = this.y + Math.sin(c.ang) * (online ? 44 : 34) * xa;   // cưỡi thú: đòn của thú, tầm xa hơn
      if (xa > 1 && globalThis.__olThuDanh && globalThis.__olThuDanh(this, c)) { /* thú ra đòn: olthu.js */ }
      else if (online && globalThis.__olSk && globalThis.__olSk.hasBasic(this)) globalThis.__olSk.basic(this, c.ang, c.i, s);   // Online: đòn J 16 khung vẽ riêng cho nhân vật
      else if (this.hero && !waSheet(this)) heroHitFx(this, hx, hy, c, s);   // cầm binh khí có hoạt ảnh riêng: dùng hiệu ứng của binh khí
      else if (this.world === 'quanhung') {
        // kiếm: vệt kiếm khí xanh bạc đúng tầm đánh
        fx.list.push({ kind: 'crescent', x: hx, y: hy - 46, t: 0, life: 0.26, ang: c.ang, R: s.reach * 0.9, w: s.knock ? 26 : 18, col: [170, 225, 255], flip: c.i % 2 === 1, world: true });
        if (s.knock) pfxDir('g_kiem_hit', hx, hy - 46, c.ang, { s: fitS('g_kiem_hit', s.reach * 1.8), speed: 1.4, world: true });
      } else if (own) {
        // bộ quyền riêng: chỉ hiệu ứng của lộ quyền, không còn nắm đấm vàng của bộ cơ bản
        if (s.fxA) pfx(s.fxA, s.at ? this.x + Math.cos(c.ang) * s.at : this.x, s.at ? this.y + Math.sin(c.ang) * s.at * 0.7 - 20 : this.y - 20, { s: fitS(s.fxA, (s.at ? s.r : s.around) * 2.1), world: true, speed: 1.4, fb: 'g_heavy' });
        if (s.fx) { const L = s.line || s.reach; pfxDir(s.fx, s.line ? this.x + Math.cos(c.ang) * 20 : hx - Math.cos(c.ang) * 20, (s.line ? this.y : hy) - 50, c.ang, { s: fitS(s.fx, L * (s.line ? (QS && QS.wp === 'cung' ? 0.5 : 1.15) : s.knock ? 2.3 : 1.9)), speed: 1.6, world: true, alpha: 0.95, fb: 'g_quyen' }); }
      } else if (s.fist && assets.img.fx_fist) {
        // nắm đấm vàng theo hướng đánh; đòn xoay quét ra hai bên
        const pick = s.fist[Math.floor(Math.random() * s.fist.length)], fs = s.reach * 2.1 / 480;
        // nắm đấm vừa đúng vùng trúng đòn (tầm đánh quanh điểm hx, hy)
        fx.list.push({ kind: 'fist', i: pick, x: hx - Math.cos(c.ang) * 12, y: hy - 50, t: 0, life: s.knock ? 0.42 : 0.3, ang: c.ang, s: fs, world: true });
        if (s.spin) fx.list.push({ kind: 'fist', i: s.fist[1] ?? pick, x: this.x - Math.cos(c.ang) * 30, y: this.y - 50, t: 0, life: 0.3, ang: c.ang + Math.PI, s: fs * 0.8, world: true });
      } else pfxDir(s.sfx === 'kick' ? 'g_cuoc' : 'g_quyen', hx, hy - 50, c.ang, { s: fitS('g_quyen', s.reach * 2), speed: 1.5, world: true });
      if (s.knock && this.world === 'quanhung') pfx('g_thaicuc', hx, hy - 50, { s: fitS('g_thaicuc', s.reach * 2), speed: 1.3, world: true });
      bus.emit('sfx', s.sfx);
      let any = false; const Q = QS, RK = heroCls(this.state).reach, qr = (own ? s.reach : s.reach * ((Q && Q.reach) || 1)) * RK * (online ? 1.22 * xa : 1);   // Online: tầm đánh thường cận chiến dài hơn
      if (Q && !own && Q.fx && !this.hero) pfxDir(Q.fx, hx - Math.cos(c.ang) * 20, hy - 50, c.ang, { s: fitS(Q.fx, qr * (s.knock ? 2.4 : 1.9)), speed: 1.6, world: true, alpha: 0.9 });
      // vùng trúng: quanh điểm đánh · quét quanh thân (around) · dải thẳng (line)
      const inHit = e => { if (s.at) return Math.hypot(e.x - (this.x + Math.cos(c.ang) * s.at), (e.y - (this.y + Math.sin(c.ang) * s.at * 0.7)) * 1.4) < s.r;
        if (s.around) return Math.hypot(e.x - this.x, (e.y - this.y) * 1.4) < s.around * RK * xa;
        if (s.line) { const dx = e.x - this.x, dy = (e.y - this.y) * 1.3, al = dx * Math.cos(c.ang) + dy * Math.sin(c.ang), sd = Math.abs(-dx * Math.sin(c.ang) + dy * Math.cos(c.ang)); return al > -10 && al < s.line * RK * xa && sd < 70; }
        return Math.hypot(e.x - hx, e.y - hy) < qr; };
      let tgs = game.enemies.filter(e => !e.dead && inHit(e));
      if (online) {   // Online: đánh thường luôn chỉ trúng MỘT mục tiêu (ưu tiên kẻ đang nhắm, rồi kẻ gần nhất)
        tgs = tgs.filter(e => !e.friendly && !e.yielded).concat((globalThis.__olPvpList ? globalThis.__olPvpList() : []).filter(inHit));
        const d = e => e === c.tg ? -1 : Math.hypot(e.x - this.x, e.y - this.y);
        if (tgs.length > 1) tgs = [tgs.reduce((a, b) => d(a) <= d(b) ? a : b)];
        if (tgs[0] && tgs[0]._net) { globalThis.__olPvpHit(tgs[0], 1); tgs = []; any = true; }
      }
      for (const e of tgs) {
        // cung: tầm xa nhưng kém chính xác · càng xa càng dễ trượt (12% → 32%)
        if (Q && Q.wp === 'cung' && s.line) { const d = Math.hypot(e.x - this.x, e.y - this.y); if (Math.random() < 0.12 + 0.2 * Math.min(1, d / (s.line * RK))) { addText(e.x, e.y - 130 * (e.scale || 1), 'Trượt', '#cfd6e0', 16); continue; } }
        any = true; const ok = damage(e, online ? 14 : s.dmg * (own ? 1 : (Q && Q.dmg) || 1), this, { stagger: s.knock ? 0.6 : 0.3 }); if (ok && this.hero) heroOnHit(this, e);
        if (s.knock || (Q && Q.knock)) { const kk = s.knock ? 1 : 0.5, ka = s.around ? Math.atan2(e.y - this.y, e.x - this.x) : c.ang; e.kx = Math.cos(ka) * 520 * kk; e.ky = Math.sin(ka) * 360 * kk; }
        if (ok && Q) { if (Q.st && Math.random() < Q.p) applyStatus(e, Q.st, Q.dur); if (s.st && Math.random() < (s.p ?? 1)) applyStatus(e, s.st, s.dur2 || 2);
          if (s.freeze) { applyStatus(e, 'bang', s.freeze, { quiet: true }); e.frozenT = Math.max(e.frozenT || 0, s.freeze); }
          const stl = (Q.steal || 0) + (s.steal2 || 0); if (stl) lifesteal(this, e, this.maxHp * stl); }
      }
      if (any) fx.shake = Math.max(fx.shake, s.knock ? 9 : 3);
    }
    if (k >= 0.55 && (input.hit('j') || input.hit('1') || input.mouse.clicked)) c.queued = true;
    if (k >= 1) {
      this.combo = null; this.comboGap = 0.45;
      if (c.queued) this.startCombo(game);
    }
  }
  applySoul(soul) {
    // khí huyết theo cảnh giới (mỗi tầng ×1.3); Cố Dương Công cộng thêm ở thế giới chủ.
    // Vân Sơn: nhập hồn vào thân công tử yếu ớt, không tính cảnh giới. Càn Minh: theo cấp Thần Quyền của thân thể nguyên chủ.
    const lv = (this.state && this.state.skills['td.cdc']) || 0, cdc = SKILLS['td.cdc'].levels;
    if (this.world === 'canminh' || this.world === 'quanhung') this.maxHp = realmHp(this.realmL);
    else if (soul) this.maxHp = 90 + (lv ? cdc[lv - 1].hp : 0);
    else this.maxHp = realmHp(this.realmL) + (lv ? cdc[lv - 1].hp : 0);
    // đan dược vĩnh viễn (bí cảnh): Tẩy Tủy Đan +8% khí huyết, Ngưng Khí Đan +10 chân khí
    const pm = (this.state && this.state.perm) || {};
    if (!soul) { this.maxHp = Math.round(this.maxHp * (1 + 0.08 * (pm.hp || 0))); this.maxQi = 100 + 10 * (pm.qi || 0); }
    // chiêu thức đã học / nâng cấp cộng chỉ số theo mô tả chiêu (khí huyết, chân khí, thân pháp)
    const sb = skillBonus(this.state), HC = soul ? { hp: 1, qi: 1, spd: 1 } : heroCls(this.state); this.maxHp = Math.round(this.maxHp * (1 + sb.hp) * (soul ? 1 : PLAYER_HP_K) * HC.hp); this.maxQi = Math.round(((this.maxQi || 100) + sb.qi) * HC.qi); this.speed = Math.round(250 * (1 + sb.spd) * HC.spd);
    if (!soul && globalThis.__dpHp) { const bk = globalThis.__bondK ? globalThis.__bondK(this.state) : { hp: 0, qi: 0 }; this.maxHp = Math.round(this.maxHp * (1 + globalThis.__dpHp(this.state) + bk.hp)); this.maxQi += bk.qi; }   // động phủ + hảo cảm
    this.hp = this.maxHp; this.qi = this.maxQi;
  }
  // bậc cảnh giới L (0 = phàm) dùng cho chỉ số và áp chế; null = không tính cảnh giới
  get realmL() {
    const st = this.state; if (!st) return null;
    if (this.world === 'canminh') return (st.cm && st.cm.tq) || 2;
    if (this.world === 'quanhung') return (st.qh && st.qh.realm) || 3;
    if (this.soul) return null;
    return (st.realm ?? -1) + 1;
  }
  ready(id) { return !(this.cd[id] > 0); }
  // Thiên Quan Thủ (hộ thể, bị động): mỗi cấp giảm thêm sát thương phải nhận
  get tqtLv() { return this.world === 'quanhung' ? 6 : this.world === 'canminh' ? ((this.state.cm && this.state.cm.tqt) || 0) : ((this.state && this.state.tqt) || 0); }
  // hộ thể: Thiên Quan Thủ (+ hoa gian chân khí dẫn động), danh xưng Quốc Hồn ở Càn Minh
  dmgMul() {
    const f = (this.state && this.state.flags) || {}, main = this.world !== 'canminh';
    let r = Math.min(0.7, this.tqtLv * 0.11 + (main && this.hgkcOn ? 0.08 : 0)), m = 1 - r;
    if (!main && f.quochon) m *= 0.6;
    if (!main && f.quochon2) m *= 0.5;
    const b = this.bf || {};
    if (b.kimchung > 0) m *= 0.4;
    if (b.kimcuong > 0) m *= 0.65;
    return m;
  }
  // đạn súng: Thiên Quan Thủ LV5 ở tiểu thế giới này mạnh hơn hẳn hỏa khí
  bulletMul() { const f = this.state.flags, t = this.tqtLv; if (this.world !== 'canminh') return 1; return f.quochon ? 0.05 : t >= 5 ? 0.15 : 1; }
  get hgkcOn() { return !!(this.state && this.state.learned && this.state.learned['td.hgkc']) && (this.world !== 'quanhung' || !!this.state.flags.qh_hgkc); }
  // phản đòn: Thái Cực Chân Thiên (thân Quần Hùng, LV6 đặc cách; Quốc Hồn nhân đôi khi dựng khiên) / Thiên Quan Thủ dung hợp
  get reflectK() {
    const f = (this.state && this.state.flags) || {};
    if (this.world === 'quanhung') return this.shieldT > 0 ? (f.quochon ? 2 : 1) : 0.4;
    const tc = (this.bf && this.bf.thaicuc > 0) ? 0.4 : 0;
    if (this.world !== 'canminh' && f.tqt_fused) return Math.max(tc, this.shieldT > 0 ? 0.5 : 0.15);
    return tc;
  }
  // hoa gian chân khí: một tầng bằng ba tầng chân khí thường (công lực ×1.56)
  get qiMul() { return this.world !== 'canminh' && this.hgkcOn ? 1.5625 : 1; }
  // thuốc / tuyệt kĩ tăng công lực
  get atkK() { const b = this.bf || {}; return (b.baokhi > 0 ? 1.3 : 1) * (b.cuuduong > 0 ? 1.35 : 1); }
  updateBuffs(dt, game) {
    const b = this.bf = this.bf || {};
    for (const k in b) b[k] -= dt;
    // hiện buff thuốc/tuyệt kĩ trong hệ trạng thái (chỉ hiển thị, hệ số đã tính ở dmgMul/atkK)
    for (const [k, id] of [['kimchung', 'kimchung'], ['kimcuong', 'kien'], ['baokhi', 'cuong'], ['cuuduong', 'cuuduong']]) if (b[k] > 0) { this.st2 = this.st2 || {}; const s = this.st2[id]; if (!s) this.st2[id] = { t: b[k], dur: b[k], mirror: true }; else { s.t = b[k]; s.mirror = true; } }
    // uy áp bùng lên một lúc sau khi dùng tuyệt kĩ
    if (b.kimchung > 0 && Math.random() < dt * 10) particle(this.x + rand(-40, 40), this.y - rand(10, 110), { vx: 0, vy: -40, g: -10, life: 0.5, size: 3, col: [255, 215, 110], shape: 'ember' });
    // độc vụ
    game.pzones = (game.pzones || []).filter(z => (z.t -= dt) > 0);
    for (const z of game.pzones) {
      z.tick = (z.tick || 0) - dt;
      if (Math.random() < dt * 14) particle(z.x + rand(-z.r, z.r) * 0.8, z.y + rand(-z.r, z.r) * 0.4, { vx: rand(-10, 10), vy: -20, g: -5, life: 0.9, size: rand(8, 14), col: [120, 220, 80], shape: 'smoke' });
      if (z.tick <= 0) { z.tick = 0.5; for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - z.x, (e.y - z.y) * 1.6) < z.r) { damage(e, 6, this, { ignoreRealm: false }); applyStatus(e, 'doc', 3, { quiet: !!(e.st2 && e.st2.doc) }); } }
    }
    // Phong Long Cước: lướt đá trúng ai thì gây sát thương một lần
    if (this.sideKick && this.dashT > 0) for (const e of game.enemies) if (!e.dead && !this.sideKick.has(e) && Math.hypot(e.x - this.x, (e.y - this.y) * 1.4) < 70) { this.sideKick.add(e); damage(e, 20, this, { stagger: 0.6 }); pfx('crit', e.x, e.y - 50, { s: 1 }); }
    if (this.dashT <= 0) this.sideKick = null;
  }
  // hào quang khí thế: khi có thuốc/tuyệt kĩ hoặc vừa bùng uy áp
  get auraA() { const b = this.bf || {}; return Math.max(b.cuuduong > 0 ? 0.9 : 0, b.ultT > 0 ? Math.min(1, b.ultT) : 0, b.baokhi > 0 ? 0.45 : 0, b.kimchung > 0 ? 0.6 : 0); }
  // đánh thường ưu tiên quay về phía kẻ địch gần nhất (trước mặt ưu tiên hơn), không có thì theo chuột/hướng đứng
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
  thanQuyen(game, mx, my, l, dt) {
    if (this.kickT > 0) {
      this.kickT -= dt; this.move(this.kickV[0], this.kickV[1] * 0.75, 900, dt, game.scene); this.anim = 'run'; this.stepAnim(dt * 2);
      for (const e of game.enemies) if (!e.dead && !this.kickHit.has(e) && Math.hypot(e.x - this.x, e.y - this.y) < 70) {
        this.kickHit.add(e); damage(e, 30, this, { stagger: 0.6 }); e.kx = this.kickV[0] * 520; e.ky = this.kickV[1] * 360;
        addFx('impact', e.x, e.y - 60, { life: 0.35, gold: true, big: true, ang: Math.atan2(this.kickV[1], this.kickV[0]) }); pfx('g_bangthu', e.x, e.y - 60, { s: 0.85, speed: 1.4 }); bus.emit('sfx', 'kick'); fx.shake = 8;
      }
      return true;
    }
    if (game.noAttack) return false;
    if ((input.hit('k') || input.hit('2') || input.mouse.rclicked) && this.ready('tq.kick')) {
      if (this.qi < 15) { addText(this.x, this.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return false; }
      const a = this.aim(game); this.qi -= 15; this.cd['tq.kick'] = 1.1;
      this.kickV = l ? [mx, my] : [Math.cos(a), Math.sin(a)]; this.dir = dir8(this.kickV[0], this.kickV[1]);
      this.kickT = 0.24; this.invuln = 0.28; this.kickHit = new Set();
      addText(this.x, this.y - 140, 'Xuyên Đồi Thoái!', '#ffe08a', 18); addFx('mist', this.x, this.y - 40, { life: 0.4 }); pfxDir('g_dash', this.x, this.y - 44, Math.atan2(this.kickV[1], this.kickV[0]), { s: 0.9, speed: 1.4 }); bus.emit('sfx', 'dash');
      return true;
    }
    if ((input.hit('f') || input.hit('6')) && this.ready('tq.shoulder')) {
      if (this.qi < 22) { addText(this.x, this.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return false; }
      this.qi -= 22; this.cd['tq.shoulder'] = 2.4; this.atkT = 0.35;
      addText(this.x, this.y - 140, 'Thiết Sơn Kháo!', '#ffe08a', 18);
      for (let i = 0; i < 3; i++) addFx('ring', this.x, this.y - 40, { color: '#ffd36b', life: 0.35 + i * 0.12 });
      bus.emit('sfx', 'palm'); fx.shake = 12;
      for (const e of game.enemies) if (!e.dead) {
        const dx = e.x - this.x, dy = e.y - this.y, d = Math.hypot(dx, dy) || 1;
        if (d < 140) { damage(e, 26, this, { stagger: 0.9 }); e.kx = dx / d * 620; e.ky = dy / d * 420; }
      }
      return true;
    }
    return false;
  }
  update(dt, game) {
    if (this.heroPose) { this.heroPose.t += dt; if (this.heroPose.t >= this.heroPose.dur) this.heroPose = null; }
    for (const k in this.cd) this.cd[k] -= dt;
    this.comboGap -= dt; this.bob = (this.bob || 0) + dt;
    if (this.locked) { this.combo = null; if (!this.pose) { this.anim = 'walk'; this.animSpeed = 0; this.frame = 0; } return; }
    const canFight = this.state.flags.system_on && this.form === 'body';
    this.invuln -= dt; this.flash -= dt; this.parryT -= dt; this.passiveT = (this.passiveT || 0) - dt;
    if (this.shieldT > 0) { this.shieldT -= dt; if (this.shieldT <= 0) shieldShatter(this); } this.stagger -= dt; this.atkT -= dt;
    this.qi = Math.min(this.maxQi, this.qi + 9 * dt);
    tickStatus(this, dt);
    if (this.dead) { this.deadT += dt; return; }
    if (isStunned(this)) { this.combo = null; this.anim = 'walk'; this.frame = 0; this.move(0, 0, 0, dt, game.scene); this.updateBuffs && this.updateBuffs(dt, game); return; }
    let mx = 0, my = 0;
    if (input.down('a') || input.down('arrowleft')) mx -= 1;
    if (input.down('d') || input.down('arrowright')) mx += 1;
    if (input.down('w') || input.down('arrowup')) my -= 1;
    if (input.down('s') || input.down('arrowdown')) my += 1;
    { const A = globalThis.__autoMove; if (A && !mx && !my) { mx = A[0]; my = A[1]; } }
    const l = Math.hypot(mx, my); if (l) { mx /= l; my /= l; }

    // đang đánh thường vẫn né được: bấm né là hủy đòn đang ra
    if (this.combo) {
      const dId = this.state.learned['td.khd'] ? 'td.khd' : 'td.dodge';
      if ((input.hit(' ') || input.hit('shift') || input.hit('5')) && this.ready(dId) && canFight) { this.combo = null; this.comboGap = 0; this.atkT = 0; }
      else { this.updateCombo(dt, game); return; }
    }
    if (!canFight) {
      if (input.hit('j') || input.hit('k') || input.hit('l') || input.hit(' ') || input.mouse.clicked)
        addText(this.x, this.y - 130, this.form === 'soul' ? 'Linh hồn không thể ra đòn' : 'Thân thể quá yếu', '#9fc8ff', 16);
      const sp = this.weak ? 95 : this.speed * 0.8;
      if (l) { this.dir = dir8(mx, my); this.anim = 'walk'; this.animSpeed = this.weak ? 6 : 9; this.move(mx, my, sp, dt, game.scene); this.stepAnim(dt);
        this.stepT = (this.stepT || 0) - dt; if (this.stepT <= 0 && this.form !== 'soul') { this.stepT = 0.42; bus.emit('sfx', 'step'); } }
      else { this.anim = 'walk'; this.frame = 0; this.move(0, 0, 0, dt, game.scene); }
      return;
    }
    const know = id => !!this.state.learned[id];
    // hồi khí huyết chậm nhờ Cố Dương Công đặc biệt
    this.calm = (this.calm || 0) + dt;
    if (this.world !== 'canminh' && this.state.skills['td.cdc'] >= 2 && this.calm > 3 && this.hp < this.maxHp) this.hp = Math.min(this.maxHp, this.hp + 1.5 * dt);
    // né (Kinh Hồng độn khi đã học)
    const dodgeId = !this.hero && know('td.khd') ? 'td.khd' : 'td.dodge';
    if ((input.hit(' ') || input.hit('shift') || input.hit('5')) && this.ready(dodgeId)) {
      const s = SKILLS[dodgeId]; this.dashSp = s.speed;
      this.cd[dodgeId] = s.cd * (globalThis.__auraDodgeK || 1) * (globalThis.__gearDodgeK || 1) * heroCls(this.state).dodgeCd; this.justDodged = true;
      const v = l ? [mx, my] : DIRV[this.dir];
      this.dashV = v; this.dashT = s.dur; this.invuln = s.dur + 0.08;
      addFx('mist', this.x, this.y - 40, { life: 0.4 }); if (dodgeId === 'td.khd') pfxDir('khd', this.x, this.y - 44, Math.atan2(v[1], v[0]), { s: 1.1, speed: 1.3, fb: 'g_dash', fbS: 0.9 }); bus.emit('sfx', 'dash');
    }
    // Thiên Quan Chấn Thiền
    const dqOn = game.arena && game.arena.cd === 'dq';   // Đối Quyết: F là Thủ / Hóa kình của chế độ
    const locked = (keys, id) => { if (dqOn && keys.includes('f')) return false; if (keys.some(k => input.hit(k)) && !know(id)) { addText(this.x, this.y - 130, `Chưa học ${SKILLS[id].name}`, '#c9b8d8', 16); return true; } return false; };
    // nhân vật khác: bộ chiêu riêng, không dùng công pháp của Tạ Diệm
    if (this.hero) heroKeys(this, game, input, mx, my);
    else {
    if (this.world === 'canminh') { if (this.thanQuyen(game, mx, my, l, dt)) return; }
    else { locked(['f', '6'], 'td.tqct'); locked(['k', '2'], 'td.hgkc'); }
    locked(['l', '3'], 'td.nbc');
    }
    if (!dqOn && !this.hero && this.world !== 'canminh' && !game.noAttack && (input.hit('f') || input.hit('6')) && know('td.tqct') && this.ready('td.tqct')) {
      // khiên chuông vàng: giữ lâu hơn theo cấp hộ thể; đầu khiên là lúc đỡ đúng để phản chấn
      const s = SKILLS['td.tqct'], fl = this.state.flags, cost = s.cost * (fl.quochon ? 0.1 : 1);
      if (this.qi < cost) { addText(this.x, this.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return; }
      this.qi -= cost; this.shieldDur = this.shieldT = (s.dur + s.durLv * this.tqtLv) * (fl.quochon2 ? 1.5 : 1);
      this.parryT = s.window; this.cd['td.tqct'] = s.cd; if (this.hero) heroCast(this, 'f');
      addFx('ring', this.x, this.y - 40, { color: '#ffe08a', life: 0.3 }); pfx('tqcs', this.x, this.y - 50, { s: 1.15, speed: 1.4, alpha: 0.9, fb: 'g_shield', fbS: 0.9 }); bus.emit('sfx', 'parry');
    }
    // tỷ võ chương 15: Tạ Diệm không ra đòn; luyện tập chương 14: chỉ quyền cước
    const noAtk = game.noAttack, basic = game.basicOnly;
    if (noAtk && (input.hit('j') || input.hit('1') || input.hit('k') || input.hit('2') || input.hit('f') || input.hit('6') || input.mouse.clicked || input.mouse.rclicked)) {
      addText(this.x, this.y - 130, 'Tạ Diệm không ra đòn', '#ffe7a8', 16); input.mouse.clicked = false;
    }
    if (basic && (input.hit('k') || input.hit('2') || input.hit('l') || input.hit('3'))) addText(this.x, this.y - 130, 'Chỉ dùng quyền cước cơ bản', '#ffe7a8', 16);
    // đánh thường: chuỗi 5 đòn
    if (!noAtk && (input.hit('j') || input.hit('1') || input.mouse.clicked) && this.dashT <= 0) { this.startCombo(game); this.updateCombo(0, game); return; }
    // Hoa Gian Kiếm Chỉ
    if (this.hero) {}
    else if (this.world === 'quanhung' && !this.state.flags.qh_hgkc && (input.hit('k') || input.hit('2'))) addText(this.x, this.y - 130, 'Thân này chưa luyện Hoa Gian Kiếm Chỉ', '#ffc6dd', 16);
    else if (this.world !== 'canminh' && !noAtk && !basic && (input.hit('k') || input.hit('2') || input.mouse.rclicked) && know('td.hgkc') && this.ready('td.hgkc')) {
      const s = SKILLS['td.hgkc'], lv = s.levels[this.state.skills['td.hgkc'] - 1];
      if (!lv) addText(this.x, this.y - 130, 'Kiếm chỉ mới nhập môn, chưa ép ra kiếm mang', '#ffc6dd', 16);
      else if (this.qi >= s.cost) {
        this.qi -= s.cost; this.cd['td.hgkc'] = s.cd; this.atkT = 0.3; this.frame = 2; this.anim = 'attack'; this.animSpeed = 20;
        const a = this.aim(game); this.dir = dir8(Math.cos(a), Math.sin(a));
        const lvn = this.state.skills['td.hgkc'];
        { const pj = new Projectile(this.x + Math.cos(a) * 30, this.y - 45 + Math.sin(a) * 20, a, { dmg: lv.dmg, pierce: lv.pierce, homing: lv.homing, life: lv.life || 0.9, owner: this, vscale: [0.62, 0.78, 0.92, 1, 1.08][lvn - 1] || 1, speed: 820, bloom: !!lv.bloom }); if (this.hero) { heroProj(this, pj); heroCast(this, 'k'); } game.projectiles.push(pj); }
        if (lvn === 1) pfxDir(PFX.c_hgmang ? 'c_hgmang' : 'g_kiem_on', this.x + Math.cos(a) * 30, this.y - 45 + Math.sin(a) * 20, a, { s: fitS(PFX.c_hgmang ? 'c_hgmang' : 'g_kiem_on', 170), speed: 1.5, world: true });
        bus.emit('sfx', 'hgkc'); addFx('charge', this.x + Math.cos(a) * 30, this.y - 45 + Math.sin(a) * 20, { life: 0.25 }); pfxDir('g_kiem_on', this.x + Math.cos(a) * 40, this.y - 45 + Math.sin(a) * 24, a, { s: 0.7, speed: 1.6 }); if (lvn >= 3) { (this.bf = this.bf || {}).ultT = Math.max(this.bf.ultT || 0, 0.9); setWeather('petals', 6); } if (lvn >= 3) pfxDir('g_hgkc3', this.x + Math.cos(a) * 110, this.y - 45 + Math.sin(a) * 50, a, { s: 1, speed: 1.4, alpha: 0.85 }); bus.emit('sfx', 'qi' + lvn);
      } else addText(this.x, this.y - 130, 'Không đủ chân khí', '#9fc8ff', 16);
    }
    // Niết Bàn Chỉ
    if (!this.hero && !basic && (input.hit('l') || input.hit('3')) && know('td.nbc') && this.ready('td.nbc')) {
      const s = SKILLS['td.nbc'];
      if (this.qi >= s.cost) {
        this.qi -= s.cost; this.cd['td.nbc'] = s.cd; if (this.hero) heroCast(this, 'l');
        const L = s.levels[this.state.skills['td.nbc'] || 0], heal = Math.round(Math.min(this.maxHp - this.hp, this.maxHp * 0.1, Math.max(L.heal, (L.pct || 0) * this.maxHp))); this.hp += heal; if ((this.state.skills['td.nbc'] || 0) >= 3) this.qi = Math.min(this.maxQi, this.qi + this.maxQi * 0.15);
        addText(this.x, this.y - 130, '+' + heal, '#9ff0b0', 22); addFx('heal', this.x, this.y, { dirX: DIRV[this.dir][0] }); if ((this.state.skills['td.nbc'] || 0) >= 3) pfx('g_nbc2', this.x, this.y - 40, { s: 0.95, speed: 1.1, fb: 'g_nbc' }); else pfx('g_nbc', this.x, this.y - 40, { s: 0.9, speed: 1.1, alpha: 0.9 }); this.atkT = 0.35; this.anim = 'attack'; this.frame = 2; bus.emit('sfx', 'heal');
      } else addText(this.x, this.y - 130, 'Không đủ chân khí', '#9fc8ff', 16);
    }

    // kỹ năng phụ (nhánh 2 của thanh chiêu thức): Z X C V theo ô đã lắp
    { const side = this.state.side || {}, slots = this.state.sideSlots || [];   // bộ chiêu thứ 2 (Z X C V) dùng chung cho mọi nhân vật
      ['z', 'x', 'c', 'v'].forEach((k, i) => { const id = slots[i]; if (id && side[id] && input.hit(k)) castSide(this, id, game, noAtk); }); }
    if (this.sideT > 0) this.sideT -= dt;
    this.updateBuffs(dt, game);
    // Thiên Ma Cực Lạc công: kẻ luyện công này (cảnh giới không cao hơn) bị chân khí ma công phản phệ
    if ((input.hit('g') || input.hit('7')) && !noAtk && this.hero && this.hero.g) { if (this.ready('hero.g')) heroUlt(this, game); else addText(this.x, this.y - 130, 'Tuyệt kĩ đang hồi', '#c9b8d8', 15); }
    else if (!this.hero && (input.hit('g') || input.hit('7')) && !noAtk) {
      if (!know('td.tmcl')) { if (this.state.flags.c32_cross) addText(this.x, this.y - 130, 'Thiên Ma Cực Lạc công còn khuyết, kẹt ở LV0', '#e88', 16); }
      else if (this.ready('td.tmcl')) {
        const s = SKILLS['td.tmcl'];
        if (this.qi < s.cost) addText(this.x, this.y - 130, 'Không đủ chân khí', '#9fc8ff', 16);
        else {
          this.qi -= s.cost; this.cd['td.tmcl'] = s.cd; this.atkT = 0.5; (this.bf = this.bf || {}).ultT = 1.8; setWeather('ash', 7); this.anim = 'attack'; this.frame = 2;
          pfx('g_tmcl', this.x, this.y - 20, { s: 1.1, speed: 1.3, fb: 'sigil', fbS: 1.5 }); bus.emit('sfx', 'soul'); fx.shake = Math.max(fx.shake, 8);
          addText(this.x, this.y - 150, 'Thiên ma cực lạc, địa ngục vãng sinh!', '#ff7a8a', 20);
          let n = 0;
          for (const e of game.enemies) {
            if (e.dead || !e.d.tmcl || dist(this, e) > s.range) continue;
            const up = (e.realmL ?? 0) > (this.realmL ?? 0) + 1;
            pfx('g_tmcl2', e.x, e.y - 30, { s: 0.8, delay: 0.2 + n * 0.05, speed: 1.4 }); pfx('dexp', e.x, e.y - 20, { s: 0.9, delay: 0.25 + n * 0.05, speed: 1.6 });
            e.hurt(up ? e.maxHp * 0.25 : e.maxHp * 0.7 + 30, this, { stagger: 1.6 }); n++;
          }
          bus.emit('tmcl_cast', n);
        }
      }
    }
    // R / 4: pháp tướng · thần thông (xử lý ở admin.js cùng phím O), không còn giới hạn Tiên Thiên

    if (this.dashT > 0) {
      this.dashT -= dt; this.move(this.dashV[0], this.dashV[1], this.dashSp || 760, dt, game.scene);
      this.anim = 'run'; this.stepAnim(dt * 2);
    } else if (this.atkT > 0) {
      this.move(mx, my, this.speed * 0.25, dt, game.scene); this.stepAnim(dt);
    } else if (l) {
      this.dir = dir8(mx, my); this.anim = 'run'; this.animSpeed = 14;
      this.stepT = (this.stepT || 0) - dt; if (this.stepT <= 0) { this.stepT = 0.3; bus.emit('sfx', 'step'); }
      this.hasteT = (this.hasteT || 0) - dt; this.move(mx, my, this.speed * (this.hasteT > 0 ? 1.6 : 1) * (this.ptT > 0 ? 1.3 : 1) * (this.mountK || 1), dt, game.scene); if (this.hasteT > 0 && Math.random() < 0.3) addFx('mist', this.x, this.y - 10, { life: 0.3 }); this.stepAnim(dt);
    } else {
      this.anim = 'walk'; this.animSpeed = 5; this.move(0, 0, 0, dt, game.scene); this.stepAnim(dt);
    }
  }
}

Player.prototype.draw = function (ctx) { const lift = globalThis.__mountDraw ? globalThis.__mountDraw(ctx, this) : 0; this._onMount = lift > 0; if (lift) { ctx.save(); ctx.translate(0, -lift); } this.drawMain(ctx); if (lift) ctx.restore(); };
Player.prototype.drawMain = function (ctx) { const aa = !this.hidden && this.form !== 'soul' && !(this.state && this.state.auraOff) ? Math.max(this.auraA, this.inCombat ? 0.8 : 0) : 0; if (aa > 0) { const b = this.bf || {}; { const au = this.state && this.state.aura, cl = au && AURA_CLS.find(c => c.id === au.cls); drawAura(ctx, this, cl ? cl.col : [255, 190, 220], aa, b.kimchung > 0 ? 'thanh' : b.cuuduong > 0 ? 'long' : (au && au.kind) || 'hoa'); } } const sa = hasSwordAura(this) && this.form !== 'soul' && !(this.state && this.state.online && this.state.ol && this.state.ol.noQuanh); if (sa) drawSwordAura(ctx, this, 'back', aa > 0 ? 1 : 0.55); const vk = globalThis.__olVk; if (vk && !(this._rider && this._rider.ol)) vk(ctx, this, false); this.drawBody(ctx); if (vk) vk(ctx, this, true); if (sa) drawSwordAura(ctx, this, 'front', aa > 0 ? 1 : 0.55); if (!this.hidden && this.form !== 'soul') drawShield(ctx, this); };
// bộ khung đánh tải sau: chưa về kịp thì dùng tạm model đi lại, không để nhân vật biến mất
function fightAtl(a) { const F = a.fightAtlas; if (F && F.nap) F.nap(); if (F && F.lazyName) { F.need(); return a.atlas; } return F || a.atlas; }   // nap: trang phục tải tờ ra đòn riêng, phải xin ngay cả với phái đánh xa (không đi qua nhát chém)
Player.prototype.drawBody = function (ctx) {
  if (this.hidden || !isFinite(this.x) || !isFinite(this.y)) return;
  if (this.form === 'soul') {
    // linh hồn: trôi nhẹ, tỏa sáng xanh
    const fy = Math.sin((this.bob || 0) * 2.2) * 6 - 14;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(this.x, this.y - 60 + fy, 4, this.x, this.y - 60 + fy, 90);
    g.addColorStop(0, 'rgba(120,220,255,0.35)'); g.addColorStop(1, 'rgba(120,220,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(this.x, this.y - 60 + fy, 90, 0, 7); ctx.fill(); ctx.restore();
    this.atlas.draw(ctx, 'walk', this.dir, this.frame, this.x, this.y + fy, this.scale, { tint: 'rgba(90,200,255,0.62)', alpha: (this.soulAlpha ?? 1) * 0.82 });
    return;
  }
  // đang ra đòn liên hoàn: các nhánh vẽ dưới không qua Actor.draw → tự vẽ pháp tướng (đã bật) hoặc bóng mờ pháp tướng ở đây để không bị ẩn
  if (this.combo || this.pose) { if (this.ptT > 0 && !this.dead) drawPhapTuong(ctx, this); else if (!this.dead && !(this.combo && waSheet(this))) ghostPT(ctx, this); }
  if (this._rider && this._rider.ol && !this.dead) return;   // Online: thú cưỡi đã vẽ trọn người lẫn thú, kể cả lúc ra đòn trên yên
  // thân võ lâm (Quần Hùng): chiêu kiếm 8 hướng theo sheet đòn đánh
  if (this.combo && this.world === 'quanhung' && atlases.tadiem_vl_a) {
    const c = this.combo, k = Math.min(0.999, c.t / c.step.dur);
    this.shadow(ctx); atlases.tadiem_vl_a.draw(ctx, 'walk', this.dir, Math.floor(k * 8), this.x, this.y, this.scale, { alpha: this.invuln > 0 ? 0.6 : 1 }); return;
  }
  if (this.heroPose && !this.combo) { const hp = this.heroPose, FA = fightAtl(this); if (FA.m.anims[hp.anim] || FA.m.anims.cast) { this.shadow(ctx); FA.draw(ctx, FA.m.anims[hp.anim] ? hp.anim : 'cast', this.dir, Math.min(7.99, hp.t / hp.dur * 8), this.x, this.y, this.scale, { alpha: this.invuln > 0 ? 0.6 : 1 }); return; } }
  // binh khí có hoạt ảnh tấn công riêng cho nhân vật (Gemini vẽ theo model): wa/wa_<nhân vật>_<binh khí>, 1 hàng 8 khung, quay phải
  if (this.combo && this.world !== 'quanhung') { const W0 = waSheet(this), im = W0 && W0.im, M = W0 && W0.M;
    if (M && M.g8) { const c = this.combo, k = Math.min(0.999, c.t / (c.step.dur || 0.3)), f = Math.floor(k * 8), row = this.dir & 7, sc = this.scale * g8H(this) / (0.8 * M.fw);
      this.shadow(ctx); ctx.save(); if (this.invuln > 0) ctx.globalAlpha = 0.6; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, f * M.fw, row * M.fh, M.fw, M.fh, this.x - M.ax * sc, this.y - M.ay * sc, M.fw * sc, M.fh * sc); ctx.restore(); return; }
    if (M) { const c = this.combo, k = Math.min(0.999, c.t / (c.step.dur || 0.3)), f = Math.floor(k * M.n), flip = Math.cos(c.ang) < 0, FA = this.fightAtlas || this.atlas, sc = this.scale * ((FA && FA.m.res) || 0.49) * (M.k || 1);
      this.shadow(ctx); ctx.save(); ctx.translate(this.x, this.y); if (flip) ctx.scale(-1, 1); if (this.invuln > 0) ctx.globalAlpha = 0.6;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, f * M.fw, 0, M.fw, M.fh, -M.ax * sc, -M.ay * sc, M.fw * sc, M.fh * sc); ctx.restore(); return; } }
  // bản Online (kể cả Tạ Diệm): đánh thường dùng đúng model của nhân vật, phát đủ khung và lao người nhẹ theo hướng đòn
  if (this.combo && (this.atlas !== atlases.tadiem || (this.state && this.state.online))) { const c = this.combo, k = Math.min(0.999, c.t / (c.step.dur || 0.3)), FA = fightAtl(this), an = FA.m.anims.attack ? 'attack' : 'strike';
    const push = Math.sin(Math.min(1, k * 1.4) * Math.PI) * (c.step.knock ? 18 : c.i % 2 ? 11 : 7);
    const d = FA === atlases.tadiem && this.dir === 0 ? (c.i % 2 ? 7 : 1) : this.dir;   // model Tạ Diệm nhìn thẳng gần như đứng yên: ra chưởng chếch trái/phải luân phiên
    this.shadow(ctx); FA.draw(ctx, an, d, k * (FA.m.anims[an] ? FA.frames(an) : 6), this.x + Math.cos(c.ang) * push, this.y + Math.sin(c.ang) * push * 0.6, this.scale, { flash: this.flash > 0, alpha: this.invuln > 0 ? 0.6 : 1 }); drawWeapon(ctx, this, c); return; }
  if (this.combo) {
    // thân thế giới chủ: bộ 5 đòn liên hoàn (đánh ngang) hoặc thế công 8 hướng (đánh lên/xuống)
    const c = this.combo, s = c.step, k = Math.min(0.999, c.t / s.dur), vert = Math.abs(Math.sin(c.ang)) > 0.8;
    const name = vert ? 'tdatk8' : 'tdcombo2', im = assets.img[name], m = assets.json[name];
    if (im && m) {
      let row, col, flip = false;
      if (vert) { row = [0, 7, 6, 5, 4, 3, 2, 1][this.dir]; col = Math.floor(k * 8); }
      else { const rows = s.rows || [0], idx = Math.floor(k * rows.length * 8); row = rows[Math.floor(idx / 8)]; col = idx % 8; flip = Math.cos(c.ang) < 0; }
      const sc = this.scale * (assets.json.tadiem.res || 1) * 101 / 220;
      this.shadow(ctx);
      ctx.save(); ctx.translate(this.x, this.y); if (flip) ctx.scale(-1, 1);
      if (this.invuln > 0) ctx.globalAlpha = 0.6;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, col * m.cell, row * m.cellH, m.cell, m.cellH, -m.ax * sc, -m.ay * sc, m.cell * sc, m.cellH * sc);
      ctx.restore();
      drawWeapon(ctx, this, c);
      return;
    }
  }
  if (this.combo) {
    const im = assets.img.tdcombo, m = assets.json.tdcombo, c = this.combo, cs = m.cell;
    const f = Math.min(3, Math.floor(c.t / c.step.dur * 4)), [ax, ay] = m.anchors[Math.min(4, c.step.row)];
    const sc = this.scale * 0.5 * (assets.json.tadiem.res || 1) * (m.k || 1), flip = Math.cos(c.ang) < 0;
    this.shadow(ctx);
    ctx.save(); ctx.translate(this.x, this.y); if (flip) ctx.scale(-1, 1);
    if (this.invuln > 0) ctx.globalAlpha = 0.6;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; const chh = m.cellH || cs; ctx.drawImage(im, f * cs, Math.min(4, c.step.row) * chh, cs, chh, -ax * sc, -ay * sc, cs * sc, chh * sc);
    ctx.restore();
    drawWeapon(ctx, this, c);
    return;
  }
  if (this.pose) { this.shadow(ctx); this.atlas.draw(ctx, this.pose.anim, this.pose.dir ?? this.dir, this.pose.frame, this.x, this.y, this.scale); return; }
  // cầm binh khí khi đi/đứng: bảng mặc định 8 hướng × 8 khung do Gemini vẽ (wd8/<nhân vật>_<binh khí>)
  const WD = !this.dead && !this._rider && !this.ch.hidden && (this.anim === 'walk' || this.anim === 'run') && wdSheet(this);
  if (WD) { const f = this.animSpeed ? Math.floor(this.frame) & 7 : 0;
    if (this.ptT > 0) drawPhapTuong(ctx, this); else ghostPT(ctx, this);
    this.shadow(ctx); ctx.save(); if (this.invuln > 0) ctx.globalAlpha = 0.6; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const fw = WD.width / 8, s2 = this.scale * g8H(this) / (0.8 * fw); ctx.drawImage(WD, f * fw, (this.dir & 7) * fw, fw, fw, this.x - fw / 2 * s2, this.y - fw * 0.94 * s2, fw * s2, fw * s2); ctx.restore(); return; }
  Actor.prototype.draw.call(this, ctx);
};

// ---- BINH KHÍ: vẽ vũ khí trong tay theo nhịp đòn (ảnh vũ khí nằm chéo: chuôi dưới-trái, mũi trên-phải) ----
// khung hoạt ảnh tấn công theo binh khí (xem Player.draw)
// hoạt ảnh tấn công theo binh khí của nhân vật đang điều khiển (null nếu chưa có)
// chiều cao nhân vật (px ở scale 1) theo model thường của chính nhân vật đó, để bảng binh khí 8 hướng hiện đúng cỡ
function g8H(p) { const m = p.atlas && p.atlas.m; return m && m.cellH ? Math.max(90, Math.min(120, m.cellH * (m.res || 1) * 0.8)) : 104; }
function wdSheet(p) { if (!p || !p.isPlayer || p.world === 'quanhung') return null; const Q = quyenOf(p.state); return (Q && Q.wp && assets.img[`wd8/${p.heroId || 'tadiem'}_${Q.wp}`]) || null; }
const WA_ASK = {};
const WA8_WP = ['kiem', 'dao', 'thuong', 'cung', 'phien', 'tien', 'chuy', 'con', 'trao', 'cam'];
function waSheet(p) { if (!p || !p.isPlayer || p.world === 'quanhung') return null; const Q = quyenOf(p.state), h = p.heroId || 'tadiem';
  // bảng 8 hướng × 8 khung (Gemini vẽ theo mẫu tấn công): wa8/<nhân vật>_<binh khí>
  const k8 = Q && Q.wp && `wa8/${h}_${Q.wp}`, im8 = k8 && assets.img[k8];
  if (k8 && !im8 && assets.needPack && !WA_ASK[h]) { WA_ASK[h] = 1; assets.needPack(new RegExp('x_wa8_' + h + '\\.')).catch(() => { WA_ASK[h] = 0; }); } if (im8) { const fw = im8.width / 8; return { im: im8, M: { g8: true, n: 8, fw, fh: fw, ax: fw / 2, ay: fw * 0.94 } }; }
  const key = Q && Q.wp && `wa/wa_${h}_${Q.wp}`, im = key && assets.img[key], M = im && WA_META[key]; return M ? { im, M } : null; }
const WA_META = { 'wa/wa_tantamtu_cung': { n: 8, fw: 161, fh: 240, ax: 81, ay: 237 }, 'wa/wa_tadiem_kiem': { n: 8, fw: 188, fh: 240, ax: 94, ay: 236, k: 0.5 } };   // Tạ Diệm cầm kiếm: Gemini vẽ chuỗi chém có kiếm khí đỏ
const WP_LEN = { kiem: 150, dao: 140, thuong: 210, cung: 130, phien: 90, tien: 140, chuy: 130, con: 210, trao: 90, cam: 130 };
function drawWeapon(ctx, p, c) {
  const Q = p.world !== 'quanhung' ? quyenOf(p.state) : null, ws = assets.img.wp_icons; if (!Q || !Q.wp || !ws) return;
  const s = c.step, k = Math.min(1, c.t / s.dur), wi = Q.icon, L = WP_LEN[Q.wp] || 140, flip = Math.cos(c.ang) < 0;
  // kiểu cầm: đâm thẳng (thương, cung, đàn) · xoay quanh thân (đòn quét) · chém vòng cung (còn lại)
  const thrust = ['thuong', 'cung', 'cam'].includes(Q.wp) || s.line, spin = !!s.around && !s.at;
  let rot, hx = p.x, hy = p.y - 62, push = 0;
  if (spin) rot = c.ang + k * Math.PI * 2;
  else if (thrust) { rot = c.ang; push = Math.sin(Math.min(1, k * 1.6) * Math.PI) * 26; }
  else { const e = k < 0.35 ? -1.25 : -1.25 + Math.min(1, (k - 0.35) / 0.4) * 2.5; rot = c.ang + (flip ? -e : e) * (c.i % 2 ? -1 : 1); }
  hx += Math.cos(c.ang) * (18 + push); hy += Math.sin(c.ang) * 10;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(Math.sin(rot) * 0.8, Math.cos(rot)) + Math.PI / 4);
  ctx.globalAlpha = 0.95; ctx.imageSmoothingEnabled = true;
  // chuôi (góc dưới-trái ảnh) đặt tại tay
  ctx.drawImage(ws, (wi % 5) * 128, Math.floor(wi / 5) * 128, 128, 128, -L * 0.18, -L * 0.82, L, L);
  ctx.restore();
}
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
// chiêu bổ sung cho boss ở độ khó cao (Địa ngục: nhiều chiêu ngoài truyện)
// công pháp phụ trợ cho mọi boss: dùng ở mọi khoảng cách, có điều kiện máu
// cân bằng: khí huyết Tạ Diệm ×1.6 (thân thể tu luyện dày hơn), đi cùng trần sát thương một đòn của địch trong combat.js
export const PLAYER_HP_K = 1.6;
// MÁU BOSS THEO CẢNH GIỚI: base × 1.35^cảnh giới × kiểu boss × siêu trùm × độ khó × (tiểu thế giới 0.7)
// Địa ngục · Hậu Thiên cửu trọng (cảnh giới 8): boss 70k (cuồng công) → siêu trùm 157k (thể trâu)
export const BOSS_HP = { base: 2000, sup: 1.6, diff: [0.7, 1, 1.8, 3.7], sub: 0.7, dmg: [0.9, 1.35, 1.7, 2.6] };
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
export const MILD_BOSS = { phanuy: { hp: 0.6, dmg: 0.7 }, lvd_boss: { hp: 0.6, dmg: 0.7 } };
export const BOSS_SUPPORT = [
  { id: 'b_heal', type: 'heal', pct: 0.06, cd: 24, hp: 0.6, tele: 1.1, maxR: 99999, minR: 0, names: ['Hồi Nguyên Quyết', 'Khô Mộc Phùng Xuân', 'Huyết Liệu Thuật', 'Dưỡng Khí Hồi Thiên'] },
  { id: 'b_buff', type: 'buff', st: 'cuong', dur: 9, cd: 22, tele: 0.7, maxR: 99999, minR: 0, names: ['Bạo Khí Quyết', 'Cuồng Ma Biến', 'Nộ Huyết Công', 'Thiên Lực Gia Thân'] },
  { id: 'b_ward', type: 'ward', k: 0.5, dur: 6, cd: 18, hp: 0.9, tele: 0.6, maxR: 99999, minR: 0, names: ['Hộ Thể Cương Khí', 'Kim Cương Bất Hoại', 'Huyền Quy Giáp', 'Bất Động Minh Vương Thân'] },
];
export const HELL_SKILLS = [
  { id: 'h_meteor', type: 'multi', art: 'g_fire', n: 4, spreadR: 170, r: 95, dmg: 22, cd: 9, tele: 1.0, maxR: 900, name: 'Thiên Hỏa Lạc' },
  { id: 'h_nova', type: 'nova', art: 'g_heavy', r: 230, dmg: 26, cd: 11, tele: 1.1, maxR: 260, name: 'Chấn Địa Hoàn' },
  { id: 'h_fan', type: 'wave', art: 'g_huyet', count: 5, spread: 0.32, dmg: 14, speed: 520, range: 680, cd: 8, tele: 0.75, maxR: 700, minR: 120, name: 'Huyết Phiến' },
  { id: 'h_blink', type: 'blink', art: 'g_dash', dmg: 20, cd: 10, tele: 0.45, maxR: 700, minR: 160, name: 'Quỷ Ảnh Bộ' },
  { id: 'h_ring', type: 'multi', art: 'g_ice', n: 6, ring: true, spreadR: 210, r: 80, dmg: 18, cd: 13, tele: 1.1, maxR: 900, name: 'Băng Liên Trận' },
];
// TIẾN HÓA THEO HÌNH THÁI: boss nhiều hình thái mỗi lần đổi hình thái lĩnh ngộ chiêu độc quyền mới.
// Hình thái 2: một chiêu tấn công riêng · từ hình thái 3: PHÁP TƯỚNG (hiện to sau lưng, tồn tại lâu, tăng công/thủ/tốc ra chiêu)
// · hình thái 4: thêm 2 chiêu Biến Thân (tăng sức, hồi máu, giải hiệu ứng xấu) và Phá Ấn (xóa mọi hiệu ứng có lợi của Tạ Diệm)
export const BOSS_EVO = {
  olinhtien: { pt: 'pt_olt', ptName: 'Hắc Long Pháp Tướng', col: [150, 80, 230], s2: { type: 'wave', art: 'sk_olt2', count: 3, spread: 0.22, dmgK: 1.3, speed: 560, range: 720, cd: 9, tele: 0.8, maxR: 720, minR: 80, name: 'Hắc Long Phệ Thiên' } },
  duchongnhan: { pt: 'pt_dhn', ptName: 'Phượng Hoàng Pháp Tướng', col: [255, 120, 70], s2: { type: 'multi', art: 'sk_dhn2', n: 6, spreadR: 200, r: 90, dmgK: 0.8, cd: 10, tele: 1.0, maxR: 900, name: 'Phượng Vũ Cửu Thiên' },
    bt: { art: 'sk_dhn_nb', name: 'Phượng Hoàng Niết Bàn' }, pa: { art: 'sk_phaam', name: 'Phá Cấm Âm' } },
  danghongtran: { pt: 'pt_dht', ptName: 'Cực Lạc Tu La Pháp Tướng', col: [255, 90, 150], s2: { type: 'multi', art: 'sk_dht2', n: 4, spreadR: 170, r: 110, dmgK: 0.9, cd: 10, tele: 1.0, maxR: 900, name: 'Huyết Liên Cực Lạc' } },
  longtieuthien: { pt: 'pt_ltt', ptName: 'Hỏa Kỳ Lân Pháp Tướng', col: [255, 130, 50] },
  // Cơ Vân Đạo: một hình thái nhưng có pháp tướng riêng, hiện khi còn dưới 70% máu
  // hai pháp tướng, mỗi lần triệu hồi chọn ngẫu nhiên một (không bao giờ hiện cùng lúc)
  covandao: { pt: 'pt_cvd2', ptName: 'Trung Thiên Tử Vi Pháp Tướng', col: [170, 140, 255], ptAt: 0.7,
    pts: [{ pt: 'pt_cvd2', ptName: 'Trung Thiên Tử Vi Pháp Tướng', col: [170, 140, 255] }, { pt: 'pt_cvd3', ptName: 'Uyên Thông Nguyên Động Thiên Đế Pháp Tướng', col: [140, 150, 255] }] },
  // Hỉ Tam Muội: pháp tướng Thanh Nga Quỷ Mẫu hiện khi còn 60% máu
  hitammuoi: { pt: 'pt_htm', ptName: 'Thanh Nga Quỷ Mẫu Pháp Tướng', col: [120, 255, 120], ptAt: 0.6 },
  // Tần Tâm Từ: 4 hình thái (Ma Ngọc mỹ nhân → Tiên Thiên · Xà Nữ Kinh → Ma Ngọc Pháp Tướng → Hoan Hỉ Ma Thân)
  tantamtu: { pt: 'pt_ttt', ptName: 'Ma Ngọc Mỹ Nhân Pháp Tướng', col: [230, 120, 220],
    s2: { type: 'multi', art: 'xaanh', n: 5, spreadR: 190, r: 90, dmgK: 0.9, cd: 10, tele: 0.9, maxR: 820, name: 'Xà Nữ Kinh · Vạn Xà Triền Ti', st: [['doc', 4]] },
    bt: { art: 'sk_dht2', name: 'Hoan Hỉ Ma Thân' }, pa: { art: 'sk_phaam', name: 'Mị Ảnh Phá Ấn' } },
  // Ngụy Khi Sương (Vấn Đạo Tông, chương 314–316): huyết kiếm khắc chế mọi truyền thừa Thủy Ma Tông
  nguykhisuong: { pt: 'pt_nks', ptName: 'Huyết Sương Kiếm Cơ Pháp Tướng', col: [235, 40, 60],
    s2: { type: 'multi', art: 'kiemvu_r', n: 8, ring: true, spreadR: 220, r: 80, dmgK: 0.85, cd: 11, tele: 1.0, maxR: 900, name: 'Đạo Diễn Vạn Pháp Kiếm', st: [['nghichhuyet', 4]], maK: 1.25 },
    bt: { art: 'nks_kiemtran', name: 'Huyết Sương Kiếm Thể' }, pa: { art: 'sk_phaam', name: 'Chấp Pháp · Đoạn Ma Ấn' } },
};
// PHÁP TƯỚNG RIÊNG theo ngoại hình chủ nhân (Gemini vẽ): mọi nhân vật có model và có chiến đấu
export const CHAR_PT = {
  khongduyen: { pt: 'pt_kd', ptName: 'Thập Bát La Hán Kim Thân', col: [255, 210, 90] },
  lieuvandao: { pt: 'ptc01', ptName: 'Cơ Giới Chiến Thần Pháp Tướng', col: [120, 180, 255] },
  lieuthanhmi: { pt: 'ptc02', ptName: 'Băng Liên Nguyệt Cơ Pháp Tướng', col: [120, 220, 255] },
  thienngu: { pt: 'ptc03', ptName: 'Huyết Kiếm Cuồng Sư Pháp Tướng', col: [255, 80, 80] },
  lamphong: { pt: 'ptc04', ptName: 'Quỷ Vương U Hỏa Pháp Tướng', col: [90, 240, 170] },
  banggiachu: { pt: 'ptc05', ptName: 'Kim Phù Lão Tổ Pháp Tướng', col: [255, 210, 90] },
  milanh: { pt: 'ptc06', ptName: 'Tử Liên Thiên Thủ Pháp Tướng', col: [200, 130, 255] },
  ungvo: { pt: 'ptc07', ptName: 'Tỏa Liên Thời Luân Pháp Tướng', col: [220, 225, 235] },
  chanchannhi: { pt: 'ptc08', ptName: 'Hắc Lang Nữ Vương Pháp Tướng', col: [255, 120, 220] },
  diephophap: { pt: 'ptc09', ptName: 'Hoàng Thổ Phù Văn Pháp Tướng', col: [230, 190, 100] },
  thophidau: { pt: 'ptc10', ptName: 'Hỏa Phủ Man Vương Pháp Tướng', col: [255, 140, 50] },
  hoalienco: { pt: 'ptc11', ptName: 'Hỏa Liên Tiên Tử Pháp Tướng', col: [255, 90, 80] },
  phanuy: { pt: 'ptc12', ptName: 'Phong Kiếm Lãng Khách Pháp Tướng', col: [170, 240, 240] },
  quytuong: { pt: 'ptc13', ptName: 'Cốt Quỷ Tướng Quân Pháp Tướng', col: [110, 240, 170] },
  ungtuan: { pt: 'ptc14', ptName: 'Tử Hồn Quỷ Hỏa Pháp Tướng', col: [170, 120, 255] },
  cathoaingoc: { pt: 'ptc15', ptName: 'Thiên Diện Hí Vương Pháp Tướng', col: [255, 150, 70] },
  vuonghungthien: { pt: 'ptc16', ptName: 'Lôi Quyền Hắc Y Pháp Tướng', col: [210, 220, 240] },
  tranhoang: { pt: 'ptc17', ptName: 'Tu La Chiến Thần Pháp Tướng', col: [255, 70, 70] },
  laodai_odt: { pt: 'ptc18', ptName: 'Tử Diễm Đao Khách Pháp Tướng', col: [190, 110, 255] },
  truongchichinh: { pt: 'ptc19', ptName: 'Lôi Đình Kim Giáp Pháp Tướng', col: [120, 190, 255] },
  tantamtu: { pt: 'pt_ttt', ptName: 'Ma Ngọc Mỹ Nhân Pháp Tướng', col: [230, 120, 220] },
  hoangdinhtien: { pt: 'ptc21', ptName: 'Thánh Quang Bế Mục Pháp Tướng', col: [255, 230, 130] },
  diemmilinh: { pt: 'ptc22', ptName: 'Huyết Liên Nữ Đế Pháp Tướng', col: [255, 90, 90] },
  vinhudao: { pt: 'ptc23', ptName: 'Hàn Băng Tiên Tử Pháp Tướng', col: [150, 210, 255] },
  nguhuyenco: { pt: 'ptc24', ptName: 'Bích Ngư Độc Vụ Pháp Tướng', col: [110, 230, 170] },
  suyennhi: { pt: 'ptc25', ptName: 'Yến Vũ Thanh Y Pháp Tướng', col: [170, 220, 255] },
  haclongvuong: { pt: 'ptc26', ptName: 'Hắc Long Vương Pháp Tướng', col: [200, 170, 120] },
  tadiem: { pt: 'pt_td', ptName: 'Hoa Gian Tà Đế Pháp Tướng', col: [255, 140, 200] },
  cotruongvo: { pt: 'ptc28', ptName: 'Tinh Hà Tử Y Pháp Tướng', col: [190, 160, 255] },
  bachmanhmanh: { pt: 'ptc29', ptName: 'Bạch Hồn Song Vĩ Pháp Tướng', col: [255, 200, 230] },
  thanhnhi: { pt: 'ptc30', ptName: 'U Linh Bích Hỏa Pháp Tướng', col: [110, 230, 240] },
  hoalongnguyet: { pt: 'ptc31', ptName: 'Nguyệt Hoa Tiên Cơ Pháp Tướng', col: [200, 240, 255] },
};
// pháp tướng thứ hai của Tạ Diệm (Tà Đế ma thân)
export const TD_PT2 = { pt: 'ptc32', ptName: 'Tà Đế Ma Thân Pháp Tướng', col: [220, 90, 200] };
// KHO 56 PHÁP TƯỚNG dựng sẵn (Gemini vẽ): boss nhiều hình thái chưa có pháp tướng riêng sẽ nhận một pháp tướng trong kho (cố định theo tên)
const PTN = ['Thanh Long', 'Bạch Hổ', 'Chu Tước', 'Huyền Vũ', 'Kỳ Lân', 'Cửu Vĩ Hồ', 'Côn Bằng', 'Bạch Trạch', 'Tu La', 'Kim Cương Hộ Pháp', 'Thiên Thủ Quan Âm', 'Bất Động Minh Vương', 'Diêm La Vương', 'Thiên Binh Thần Tướng', 'Hỏa Thần Chúc Dung', 'Lôi Công',
  'Băng Phượng', 'Huyết Lang', 'Độc Giao', 'Kim Sí Đại Bằng', 'Bạch Viên', 'Hắc Báo', 'Ma Long', 'Thôn Thiên Mãng', 'Kiếm Tiên', 'Đao Thần', 'Cầm Ma', 'Kỳ Thánh', 'Thư Thánh', 'Họa Thánh', 'Thiên Nữ', 'Nhật Thần',
  'Thụ Yêu', 'Thủy Mẫu', 'Sơn Thần', 'Phong Bá', 'Vũ Sư', 'Long Vương', 'Ngọc Đế', 'Nữ Oa', 'Thần Nông', 'Xi Vưu', 'Hậu Nghệ', 'Hằng Nga', 'Cửu Đầu Xà', 'Nhị Lang Thần', 'Tề Thiên Đại Thánh', 'Lôi Điểu',
  'Hỏa Sư', 'Băng Lang', 'Hư Không Điệp', 'Liên Hoa Bồ Tát', 'Cốt Long', 'Bạch Hạc Tiên', 'Huyết Nguyệt Ma Nữ', 'Tinh Không Kình'];
const PTC = [[90, 200, 255], [230, 240, 255], [255, 120, 60], [150, 130, 255], [255, 210, 90], [255, 160, 210], [120, 210, 255], [255, 240, 200]];
export const PT_LIB = PTN.map((n, i) => ({ art: 'ptl' + String(i + 1).padStart(2, '0'), name: n + ' Pháp Tướng', col: PTC[i % 8] }));
function ptFor(e) {
  const ok = PT_LIB.filter(p => PFX[p.art]); if (!ok.length) return null;
  let h = 7; const k = e.d.name || e.type; for (let i = 0; i < k.length; i++) h = (h * 33 + k.charCodeAt(i)) >>> 0; return ok[h % ok.length];
}
const EVO_DEF = { bt: { art: 'sk_dhn_nb', name: 'Ma Hóa Biến Thân' }, pa: { art: 'sk_phaam', name: 'Phá Ấn Quyết' } };
export function bossEvolve(e, stage, game) {
  if (!e.d.boss || e.mild || (e.evo || 0) >= stage) return;
  const E = BOSS_EVO[e.d.char] || CHAR_PT[e.d.char] || {}, k0 = e.d.dmg || 22, got = [];
  for (let s = (e.evo || 0) + 1; s <= stage; s++) {
    if (s === 1 && E.s2) { e.skills.push({ ...E.s2, id: 'evo2', dmg: Math.round(k0 * (E.s2.dmgK || 1.2)), first: 1.5, excl: true }); got.push(E.s2.name); }
    if (s === 2) { const L = E.pt ? null : ptFor(e), art = E.pt || (L && L.art) || 'pt_dhn', nm = E.ptName || (L && L.name) || 'Pháp Tướng';
      e.skills.push({ id: 'evo_pt', type: 'phaptuong', evoTick: true, art, name: nm, pts: E.pts, cd: 45, first: 0.6, tele: 1.2, maxR: 99999, dur: 28, col: E.col || (L && L.col) || [255, 200, 120], excl: true }); got.push(nm); }
    if (s === 3) { const bt = E.bt || EVO_DEF.bt, pa = E.pa || EVO_DEF.pa;
      e.skills.push({ id: 'evo_bt', type: 'bienthan', evoTick: true, art: bt.art, name: bt.name, cd: 30, first: 3, tele: 0.9, maxR: 99999, dur: 12, excl: true },
        { id: 'evo_pa', type: 'phaam', evoTick: true, art: pa.art, name: pa.name, cd: 20, first: 7, tele: 0.8, maxR: 420, r: 260, dmg: Math.round(k0 * 1.1), excl: true }); got.push(bt.name, pa.name); }
  }
  e.evo = stage;
  { const F = (CHARACTERS[e.d.char] || {}).forms; if (F && !e.forms) { const k = F[Math.min(F.length - 1, stage)]; if (atlases[k] && atlases[k].m.anims.walk) { e.atlas = atlases[k]; e.tint = null; } } }
  if (got.length) { addText(e.x, e.y - 235 * (e.scale || 1), 'Lĩnh ngộ: ' + got.join(' · '), '#ffe6a0', 20); }
}
const HP_G = [null, null];   // dải màu thanh máu quái: tạo một lần dùng mãi
function hpGrad(ctx, high) { let g = HP_G[+high]; if (!g) { g = HP_G[+high] = ctx.createLinearGradient(0, 0, 0, 7); g.addColorStop(0, high ? '#ff6a6a' : '#ffb347'); g.addColorStop(1, high ? '#a3122a' : '#b85a00'); } return g; }

export class Enemy extends Actor {
  constructor(type, x, y, group) {
    const d = ENEMIES[type];
    super(d.vars ? d.vars[Math.floor(Math.random() * d.vars.length)] : d.char, x, y);
    this.d = d; this.type = type; this.group = group;
    // độ khó
    this.skills = [...(d.skills || [])];
    if (d.boss && DIFF.i >= 2) this.skills.push(...HELL_SKILLS.slice(0, DIFF.i === 3 ? 5 : 1).map(k => ({ ...k })));
    // máu địch tăng theo cảnh giới của nó, khớp với công lực của Tạ Diệm cùng tầng
    // cảnh giới hiệu dụng: địch cao hơn Tạ Diệm tối đa 2 tầng (vẫn rất mạnh nhưng không thành bất khả chiến bại)
    const pL = globalThis.__tldPL, effL = d.realm == null ? null : pL == null ? d.realm : Math.min(d.realm, Math.max(0, pL) + 2);
    const hpL = effL == null ? 0 : pL == null ? effL : Math.min(effL, pL);   // không còn áp chế: máu địch không vượt nhịp công lực của Tạ Diệm
    this.hp = this.maxHp = Math.round(d.hp * (d.still ? 1 : DIFF_K.hp[DIFF.i] * REALM_RULE.ehp ** Math.max(0, hpL))); this.scale = d.scale; this.r = d.boss ? 30 : 22;
    this.reachK = 1; this.dmgK = 1; this.phaseI = 0;
    // địch mạnh theo đồ và tu luyện phụ của Tạ Diệm: trang bị/Vạn Đạo/lưu phái không làm boss thành bao cát
    { const st = globalThis.__tldGame && globalThis.__tldGame.state;
      if (st && !d.still && group !== 'story') { const a = eqBonus(st), b = daoBonus(st), c = auraBonus(st), atk = a.atk + b.atk + c.atk, tank = a.hp + b.hp + c.hp + 1.5 * (a.def + b.def + c.def);
        if (!d.boss) this.hp = this.maxHp = Math.round(this.maxHp * Math.min(3.5, 1 + 0.9 * atk + 0.3 * tank)); this.gearK = Math.min(2.2, 1 + 0.5 * tank + 0.25 * atk); } }
    this.hpDK = DIFF_K.hp[DIFF.i];
    // boss: máu chỉ theo cảnh giới + kiểu chỉ số (không theo đồ của Tạ Diệm); công theo kiểu, thủ giảm sát thương nhận
    if (d.boss && !d.still && !d.yield && d.hp < 50000) {
      const A = this.arch = bossArch(type, d), sup = this.sup = d.hp >= 900 || group === 'arena' || !!d.super;
      const pw = globalThis.__tldGame && globalThis.__tldGame.player && globalThis.__tldGame.player.world, sub = this.subW = !!pw && pw !== 'main';
      this.hpDK = BOSS_HP.diff[DIFF.i];
      this.hp = this.maxHp = Math.round(BOSS_HP.base * REALM_RULE.ehp ** Math.max(0, hpL || 0) * A.hp * (sup ? BOSS_HP.sup : 1) * this.hpDK * (sub ? BOSS_HP.sub : 1));
      this.gearK = (this.gearK || 1) * A.atk * BOSS_HP.dmg[DIFF.i] * (sub ? 0.85 : 1); this.armor = A.def;
    }
    // boss có công pháp phụ trợ: tăng công, hộ thể, hồi máu (cùng chiêu tấn công)
    if (d.boss && !d.still && !d.yield) for (const k of BOSS_SUPPORT) this.skills.push({ ...k, name: k.names[Math.floor(Math.random() * k.names.length)] });
    // 2 boss đầu của chính tuyến (Phan Uy ch.8, Liễu Văn Đào ch.20): yếu hơn, không hồi máu, không pháp tướng / tiến hóa. Đấu trường, bản đồ… giữ nguyên
    if (group === 'boss' && MILD_BOSS[type]) { const m = MILD_BOSS[type]; this.mild = true;
      this.hp = this.maxHp = Math.round(this.maxHp * m.hp); this.gearK = (this.gearK || 1) * m.dmg;
      this.skills = this.skills.filter(k => k.type !== 'heal' && k.type !== 'phaptuong'); }
    this.home = { x, y }; this.st = 'idle'; this.t = 0; this.dir = 0;
    this.shield = 0; // Khí Vận: tỉ lệ giảm sát thương
    this.realmL = effL;
    // AI chiến đấu: né, đỡ, đánh liên hoàn, phản kích, rút lui. Mạnh dần theo loại địch và độ khó
    const tier = this.tier = d.boss ? 2 : (d.hp >= 250 || (d.realm || 0) >= 5) ? 1 : 0, dk = [0.5, 1, 1.4, 1.8][DIFF.i];
    this.ai = Object.assign({ dodge: Math.min(d.boss ? 0.45 : 0.28, [0.1, 0.22, 0.34][tier] * dk), guard: Math.min(d.boss ? 0.4 : 0.25, [0.08, 0.2, 0.3][tier] * dk), combo: [1, 2, 3][tier] + (DIFF.i >= 2 ? 1 : 0), retreat: tier === 0, counter: tier > 0 || DIFF.i >= 2 }, d.ai || {});
    if (this.mild) { this.ai.dodge *= 0.5; this.ai.guard *= 0.5; this.ai.combo = Math.max(1, this.ai.combo - 1); }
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
  // boss nhiều giai đoạn: máu xuống mốc thì đổi kiểu tấn công, mạnh hơn, đánh rộng hơn
  enterPhase(i, game) {
    const ph = this.d.phases[i]; this.phaseI = i;
    this.skills = [...ph.skills.map(k => ({ ...k })), ...this.skills.filter(k => k.id && (k.id.startsWith('h_') || k.id.startsWith('b_') || k.id.startsWith('evo')))];
    this.skCd = {}; this.reachK = ph.reachK || 1; this.dmgK = ph.dmgK || 1; this.speedK = ph.speedK || 1;
    this.scale = this.d.scale * (ph.scaleK || 1); this.atkName = ph.atk; this.dispName = ph.name;
    // hình thái mới: đổi model (đi lại / ra đòn) và màu theo hình thái
    if (ph.atlas !== undefined) { this.phAtlas = (ph.atlas && atlases[ph.atlas]) || null; this.phCombat = (ph.combat && atlases[ph.combat]) || null; }
    if (ph.tint !== undefined) this.tint = ph.tint;
    if (i > 0) {
      this.invuln = 1.4; this.st = 'recover'; this.t = 1.2; this.stagger = 0;
      addText(this.x, this.y - 190, ph.title || ph.name, '#ffd27a', 26); fx.shake = 16; bus.emit('sfx', 'soul');
      pfx(ph.fxArt || 'g_rong', this.x, this.y - 40, { s: fitS(ph.fxArt || 'g_rong', 300), world: true, speed: 1 }); addFx('shock', this.x, this.y, { life: 0.6, R: 260, col: [255, 160, 60], world: true });
      for (const a of [game.player, ...game.allies]) { const d = Math.hypot(a.x - this.x, a.y - this.y) || 1; if (d < 260) { a.kx = (a.x - this.x) / d * 520; a.ky = (a.y - this.y) / d * 520; } }
      bus.emit('boss_phase', i); bossEvolve(this, i, game);
    }
  }
  trySkill(tgt, l, dx, dy, game, only) {
    if (hasStatus(this, 'tram')) return false;
    this.skCd = this.skCd || {};
    for (const k of this.skills) {
      if (only && !only(k)) continue;
      const id = k.id || k.art + k.type; if (k.evoTick) this.skCd[id] = this.skCd[id] ?? k.first; else this.skCd[id] = (this.skCd[id] ?? (k.first ?? k.cd * 0.5)) - (game.dt || 1 / 60) * (this.ptT > 0 ? 1.3 : 1);
      if ((k.type === 'phaptuong' && this.ptT > 0) || (k.type === 'bienthan' && this.btT > 0)) continue;
      if (this.skCd[id] > 0 || l > (k.maxR || 520) || l < (k.minR || 0)) continue;
      if (k.hp && this.hp > this.maxHp * k.hp) continue;
      this.skCd[id] = k.cd * (0.85 + Math.random() * 0.3) * DIFF_K.cd[DIFF.i] * (this.enraged ? 0.72 : 1);
      const ang = Math.atan2(dy, dx);
      this.cast = { ...k, ang, x: tgt.x, y: tgt.y, tele: (k.tele || 0.7) * DIFF_K.tele[DIFF.i] };
      // boss đang hiện pháp tướng: ra chiêu nhanh hơn, phạm vi rộng hơn
      if (this.ptT > 0 && k.type !== 'phaptuong') { const c = this.cast; c.tele *= 0.78; for (const f of ['r', 'spreadR', 'range']) if (c[f]) c[f] = c[f] * 1.25; if (c.count) c.count = c.count + (c.count > 1 ? 1 : 0); }
      // tuyệt kĩ của boss mạnh hơn (thêm nữa khi đang mở pháp tướng)
      if (k.type === 'ult') this.cast.dmg = (k.dmg || 30) * 1.4 * (this.ptT > 0 ? 1.15 : 1);
      if (k.type === 'multi') this.cast.pts = Array.from({ length: k.n }, (_, i) => { const SR = this.cast.spreadR || k.spreadR, a = k.ring ? i / k.n * Math.PI * 2 : Math.random() * Math.PI * 2, r = k.ring ? SR : (i === 0 ? 0 : Math.random() * SR); return [tgt.x + Math.cos(a) * r, tgt.y + Math.sin(a) * r * 0.7]; });
      if (k.type === 'nova') { this.cast.x = this.x; this.cast.y = this.y; }
      if (k.type === 'phaptuong') { addText(this.x, this.y - 200 * (this.scale || 1), '【' + k.name + '】', '#ffd27a', 32); (game.ultCast = game.ultCast || []).push({ name: k.name, t: 2.4, col: k.col }); fx.shake = Math.max(fx.shake, 8); bus.emit('sfx', 'soul'); }
      if (k.type === 'ult') {
        // tuyệt kĩ riêng của boss: báo trước lâu, vòng cảnh báo lớn, tên chiêu to
        if (k.self) { this.cast.x = this.x; this.cast.y = this.y; }
        this.cast.tele = (k.tele || 1.6) * DIFF_K.tele[DIFF.i];
        addText(this.x, this.y - 190 * (this.scale || 1), '【' + k.name + '】', '#ffd27a', 30); fx.shake = Math.max(fx.shake, 6); bus.emit('sfx', 'soul');
        if (k.weather) setWeather(k.weather, 9);
        if (k.buff) applyStatus(this, k.buff[0], k.buff[1]);
        (game.ultCast = game.ultCast || []).push({ name: k.name, t: 2.2, col: styleOf(this).col });
      }
      this.st = 'cast'; this.t = this.cast.tele; this.anim = 'attack'; this.frame = 0; this.animSpeed = 4; this.vx = this.vy = 0;
      this.face(dx, dy, 0, true); windupFx(this, this.cast.tele);
      if (k.name && k.type !== 'ult') addText(this.x, this.y - 150 * (this.scale || 1), k.name, '#ffb08a', 20);
      if (this.d.boss && k.type !== 'ult') { const w = weatherOfArt(k.art); if (w) setWeather(w, 7); }
      return true;
    }
    return false;
  }
  dmgMul() {
    // Hải Nạp Kim Thân: hào quang hút đòn (giới hạn tần suất)
    if (this.d.absorb && !this.hnBroken) { const t = performance.now(); if (!(this.hnFx > t)) { this.hnFx = t + 700; pfx('g_hainap', this.x, this.y - 50, { s: 0.9 * (this.scale || 1), speed: 1.4, alpha: 0.85 }); } }
    return (1 - this.shield) * (1 - (this.armor || 0)) * (this.ptT > 0 ? 0.8 : 1) * (this.d.absorb && !this.hnBroken ? 1 - this.d.absorb : 1) * (this.wardT > 0 ? 1 - (this.wardK || 0) : 1);
  }
  update(dt, game) {
    this.dk = game.scene && game.scene.def.depth ? game.scene.scaleAt(this.y) : 1;
    this.flash -= dt; this.stagger -= dt; this.t -= dt; if (this.wardT > 0) this.wardT -= dt; if (this.ptT > 0) this.ptT -= dt; if (this.btT > 0) this.btT -= dt;
    { const E = this.d.boss && BOSS_EVO[this.d.char], C = this.d.boss && !E && CHAR_PT[this.d.char], at = E && E.ptAt ? E.ptAt : C ? 0.5 : (!E && this.d.boss && ((this.group === 'arena' && (this.arLv || 0) >= 10) || this.wb) ? 0.5 : 0);   // nhân vật có pháp tướng riêng: gọi pháp tướng khi còn nửa máu   // đấu trường cấp 10+: boss nào cũng gọi pháp tướng trong kho khi còn nửa máu
      if (at && (this.evo || 0) < 2 && !this.dead && this.hp < this.maxHp * at && !this.d.still && !this.d.yield) { this.evo = Math.max(1, this.evo || 0); bossEvolve(this, 2, game); } }
    // chiêu tiến hóa (pháp tướng, biến thân, phá ấn): hồi chiêu chạy mọi lúc, tung được cả khi đang áp sát đánh liên hoàn
    if (this.evo >= 2 && !this.dead) { this.skCd = this.skCd || {}; for (const k of this.skills) if (k.evoTick) this.skCd[k.id] = (this.skCd[k.id] ?? k.first) - dt * (this.ptT > 0 ? 1.3 : 1);
      const tg = game.player; if ((this.st === 'chase' || this.st === 'recover') && tg && !tg.dead && !isStunned(this)) { const dx = tg.x - this.x, dy = tg.y - this.y; if (this.trySkill(tg, Math.hypot(dx, dy), dx, dy, game, k => k.evoTick)) return; } }
    // LỖI CŨ: bất khả xâm phạm của địch (né, đổi hình thái, chuyển pha) không bao giờ giảm → né một lần là miễn sát thương vĩnh viễn
    if (this.invuln > 0) this.invuln -= dt;
    tickStatus(this, dt); sigTick(this, dt);
    if (this.dead) { this.deadT += dt; return; }
    if (isStunned(this)) { this.frozenT = Math.max(this.frozenT || 0, 0.05); }
    if (this.d.still) { this.kx = this.ky = 0; return; }
    if (this.d.phases) { let i = 0; this.d.phases.forEach((ph, k) => { if (this.hp <= this.maxHp * ph.hp + 0.01) i = k; }); if (!this.phaseInit || i > this.phaseI) { this.phaseInit = true; this.enterPhase(i, game); } this.invuln = Math.max(0, (this.invuln || 0) - dt); }
    else if (this.d.atk && !this.atkName) this.atkName = this.d.atk;
    const targets = [game.player, ...game.allies, ...(this._ngXa || [])].filter(a => !a.dead);
    let tgt = null, td = 1e9;
    for (const a of targets) { const d = dist(this, a); if (d < td) { td = d; tgt = a; } }
    if (this.d.boss && this.group !== 'ol' && !game.state.flags.boss_started) tgt = null;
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
        let sp = this.d.speed * (this.speedK || 1) * (this.btT > 0 ? 1.1 : 1);   // pháp tướng chỉ làm ra chiêu nhanh hơn, không tăng tốc chạy/đánh thường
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
        const ang = Math.atan2(v[1], v[0]); strikeFx(this, hx, hy, ang, this.d.reach); bus.emit('sfx', 'enemyswing');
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
        } else if (k.type === 'phaptuong') {
          const P = k.pts && k.pts.filter(q => PFX[q.pt]).length ? (L => L[Math.floor(Math.random() * L.length)])(k.pts.filter(q => PFX[q.pt])) : null;   // nhiều pháp tướng: chọn ngẫu nhiên
          this.ptT = this.ptMax = k.dur; this.ptArt = P ? P.pt : k.art; this.ptName = P ? P.ptName : k.name; this.ptCol = P ? P.col : k.col; ptOn(this, game);
          addText(this.x, this.y - 215 * (this.scale || 1), '【' + this.ptName + '】', `rgb(${this.ptCol.join(',')})`, 24);
          addFx('shock', this.x, this.y, { life: 0.8, R: 320, col: k.col, world: true }); fx.shake = Math.max(fx.shake, 14); bus.emit('sfx', 'soul');
        } else if (k.type === 'bienthan') {
          this.btT = k.dur; clearDebuffs(this); applyStatus(this, 'cuong', k.dur); const h = Math.round(this.maxHp * 0.08); this.hp = Math.min(this.maxHp, this.hp + h);
          pfx(k.art, this.x, this.y + 10, { s: fitS(k.art, 320 * (this.scale || 1)), world: true, speed: 1, fb: 'g_madiem' }); addText(this.x, this.y - 200, '【' + k.name + '】 +' + h, '#ffb070', 26); fx.shake = Math.max(fx.shake, 12);
        } else if (k.type === 'phaam') {
          clearDebuffs(this); pfx(k.art, this.x, this.y + 10, { s: fitS(k.art, k.r * 2.3), world: true, speed: 1.1, fb: 'g_tqt2' }); addFx('shock', this.x, this.y, { life: 0.6, R: k.r, col: [255, 200, 220], world: true }); fx.shake = Math.max(fx.shake, 10);
          for (const a of targets) if (Math.hypot(a.x - this.x, (a.y - this.y) * 1.4) < k.r) {
            damage(a, k.dmg * this.dmgK, this, { stagger: 0.4 });
            if (a.isPlayer) { let n = 0; if (a.bf) for (const id in a.bf) if (id !== 'ultT' && a.bf[id] > 0) { a.bf[id] = 0; n++; } if (a.st2) for (const id in a.st2) if (STATUS[id] && STATUS[id].buff) { delete a.st2[id]; n++; } if (a.shieldT > 0) { a.shieldT = 0; n++; }
              addText(a.x, a.y - 140, n ? `Phá ấn! Mất ${n} hiệu ứng có lợi` : 'Phá ấn!', '#ff9ad0', 18); }
          }
        } else if (k.type === 'ward') {
          this.wardT = k.dur; this.wardK = k.k; addFx('ring', this.x, this.y - 40, { color: '#ffe08a', life: 0.7, world: true }); pfx('kimchung', this.x, this.y, { s: fitS('kimchung', 150 * (this.scale || 1)), world: true });
        } else if (k.type === 'multi') {
          for (const [px, py] of k.pts) { pfx(k.art, px, py + k.r * 0.12, { s: fitS(k.art, k.r * 2), speed: 1.2, fb: 'dexp', fbS: fitS('dexp', k.r * 2), world: true, delay: Math.random() * 0.12 });
            for (const a of targets) if (Math.hypot(a.x - px, (a.y - py) * 1.6) < k.r) { if (damage(a, k.dmg * this.dmgK * (a.isPlayer && k.maK ? k.maK : 1), this, { stagger: 0.3, art: k.art })) { hitFx(a, -Math.PI / 2, styleOf(this).col); for (const [id, d] of k.st || []) applyStatus(a, id, d); } } }
          fx.shake = Math.max(fx.shake, 9);
        } else if (k.type === 'ult') {
          const x = k.x, y = k.y;
          pfx(k.art, x, y + k.r * 0.2, { s: fitS(k.art, k.r * 2.4), speed: 0.85, fb: 'dexp', fbS: fitS('dexp', k.r * 2.2), world: true });
          addFx('shock', x, y, { life: 0.8, R: k.r * 1.15, col: styleOf(this).col, world: true }); addFx('shock', x, y, { life: 0.5, R: k.r * 0.6, col: [255, 240, 200], world: true }); fx.shake = Math.max(fx.shake, 18);
          for (const a of targets) if (Math.hypot(a.x - x, (a.y - y) * 1.6) < k.r) { if (damage(a, k.dmg * this.dmgK * (a.isPlayer && k.maK ? k.maK : 1), this, { stagger: 0.8 })) { hitFx(a, Math.atan2(a.y - y, a.x - x), styleOf(this).col); for (const [id, d] of k.st || []) applyStatus(a, id, d); } }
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
    if (this.ptT > 0 && !this.dead) drawPhapTuong(ctx, this);
    // (đã tắt bóng pháp tướng mờ của boss khi ra chiêu: pháp tướng chỉ hiện khi boss thật sự mở pháp tướng)
    if (!this.dead && !this.ch.hidden && !this.d.still && !this.d.yield && (this.d.boss || this.tier >= 1 || (this.st !== 'idle' && !globalThis.__lowGfx))) { const col = this.auraCol || (this.auraCol = toneOf(this.atlas, this.ch)); drawAura(ctx, this, col, (this.d.boss ? (this.enraged ? 1 : this.phaseI ? 0.9 : 0.75) : this.tier >= 1 ? 0.38 : 0.22) * (this.auraBoost || 1), this.d.boss ? (this.d.auraKind || this.ch.auraKind || auraKindOf(col)) : null); }
    if (this.st === 'aim' && !this.dead && this.tgt) {
      const k = 1 - Math.max(0, this.t) / this.d.ranged.aim;
      ctx.strokeStyle = `rgba(255,60,60,${0.25 + k * 0.5})`; ctx.lineWidth = 1.5 + k * 1.5; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(this.x, this.y - 55); ctx.lineTo(this.tgt.x, this.tgt.y - 48); ctx.stroke(); ctx.setLineDash([]);
    }
    // cảnh báo chiêu: vẽ đúng vùng trúng đòn (đơn vị thế giới), lấp dần tới lúc ra đòn
    if (this.st === 'cast' && !this.dead && this.cast) {
      const k = this.cast, q = Math.min(1, 1 - Math.max(0, this.t) / k.tele), now = performance.now() / 1000;
      ctx.save();
      if (k.type === 'ult') { teleCircle(ctx, k.x, k.y, k.r, k.r / 1.6, q, now); ctx.globalCompositeOperation = 'lighter'; const c = styleOf(this).col.join(','); ctx.strokeStyle = `rgba(${c},${0.5 + 0.5 * Math.sin(now * 14)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(k.x, k.y, k.r + 10, (k.r + 10) / 1.6, 0, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(this.x, this.y - 60); ctx.lineTo(k.x, k.y); ctx.lineWidth = 2; ctx.stroke(); }
      else if (k.type === 'aoe' || k.type === 'nova') teleCircle(ctx, k.type === 'nova' ? this.x : k.x, k.type === 'nova' ? this.y : k.y, k.r, k.r / 1.6, q, now);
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
    const atkA = this.atkName && atlases[this.atkName];
    if (atkA && !this.dead && (this.st === 'windup' || this.st === 'cast' || (this.st === 'recover' && this.t > 0))) {
      // khung đòn: ra chiêu 0–4, thu chiêu 5–7
      const T = this.st === 'windup' ? (this.wuT || this.d.windup) : this.st === 'cast' ? this.cast.tele : (this.d.boss ? BOSS_MELEE.recover : 0.5), q = Math.max(0, Math.min(1, 1 - Math.max(0, this.t) / (T || 0.5)));
      const f = this.st === 'recover' ? 4 + Math.min(3, Math.floor(q * 4)) : Math.min(4, Math.floor(q * 5));
      const keep = this.atlas, ka = this.anim, kf = this.frame; this.atlas = atkA; this.anim = 'walk'; this.frame = f;
      if (this.phaseI === 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(this.x, this.y - 10, 4, this.x, this.y - 10, 120); g.addColorStop(0, 'rgba(255,150,40,0.35)'); g.addColorStop(1, 'rgba(255,90,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(this.x, this.y - 6, 120, 50, 0, 0, 7); ctx.fill(); ctx.restore(); }
      { const sa = hasSwordAura(this) && !this.dead; if (sa) drawSwordAura(ctx, this, 'back'); super.draw(ctx); if (sa) drawSwordAura(ctx, this, 'front'); }; this.atlas = keep; this.anim = ka; this.frame = kf;
    } else {
      if (this.phaseI === 2 && !this.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const t = performance.now() / 300, g = ctx.createRadialGradient(this.x, this.y - 10, 4, this.x, this.y - 10, 100); g.addColorStop(0, `rgba(255,140,30,${0.22 + Math.sin(t) * 0.06})`); g.addColorStop(1, 'rgba(255,90,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(this.x, this.y - 6, 100, 42, 0, 0, 7); ctx.fill(); ctx.restore(); }
      { const sa = hasSwordAura(this) && !this.dead; if (sa) drawSwordAura(ctx, this, 'back'); super.draw(ctx); if (sa) drawSwordAura(ctx, this, 'front'); }
    }
    if (!this.dead && !this.d.boss && !this.ch.hidden && this.d.hp > 1) {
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

export class Ally extends Actor {
  constructor(x, y, id = 'hoavanhung', dmg = 10, realm = null) { super(id, x, y); this.charKey = id; this.realmL = realm; this.hp = this.maxHp = 80; this.speed = 190 + Math.random() * 40; this.cd = Math.random(); this.dmg = dmg; this.off = Math.random() * Math.PI * 2; }
  update(dt, game) {
    this.flash -= dt; this.cd -= dt; this.stagger -= dt; if (this.ptT > 0) this.ptT -= dt;
    if (this.dead) { this.deadT += dt; return; }
    // đồng đội có pháp tướng riêng: gọi pháp tướng khi giao chiến với boss (18 giây, hồi 60 giây)
    { const P = CHAR_PT[this.charKey], b = game.enemies.find(e => e.d.boss && !e.dead && !e.d.still); this.ptCd = (this.ptCd ?? 5) - dt;
      if (P && b && this.ptCd <= 0 && !(this.ptT > 0) && PFX[P.pt]) { this.ptCd = 60; this.ptT = this.ptMax = 18; this.ptArt = P.pt; this.ptName = P.ptName; this.ptCol = P.col; ptOn(this, game);
        addText(this.x, this.y - 190, '【' + P.ptName + '】', `rgb(${P.col.join(',')})`, 22); addFx('shock', this.x, this.y, { life: 0.7, R: 240, col: P.col, world: true }); fx.shake = Math.max(fx.shake, 7); bus.emit('sfx', 'soul'); } }
    let boss = game.enemies.find(e => e.d.boss && !e.dead);
    if (!boss) { let bd = 1e9; for (const e of game.enemies) { if (e.dead || e.yielded) continue; const d = Math.hypot(e.x - this.x, e.y - this.y); if (d < bd) { bd = d; boss = e; } } }
    if (!boss) { this.anim = 'walk'; this.frame = 0; return; }
    // mỗi người vây một góc quanh mục tiêu
    const tx = boss.x + Math.cos(this.off) * 70, ty = boss.y + Math.sin(this.off) * 40;
    const dx = tx - this.x, dy = ty - this.y, l = Math.hypot(dx, dy) || 1;
    if (l > 30) { this.anim = 'run'; this.steer(dx, dy, this.speed, dt, game, { crowd: game.allies, noFace: l < 120 }); if (l < 120) this.face(boss.x - this.x, boss.y - this.y, dt); }
    else if (this.cd <= 0) { this.cd = 1.1; this.face(boss.x - this.x, boss.y - this.y, 0, true); this.anim = 'attack'; this.frame = 0; this.animSpeed = 18; const ang = Math.atan2(boss.y - this.y, boss.x - this.x); strikeFx(this, (this.x + boss.x) / 2, (this.y + boss.y) / 2, ang, 50); if (damage(boss, this.dmg, this, { stagger: 0.15 })) hitFx(boss, ang, styleOf(this).col); this.off += 0.4; }
    else { this.stepAnim(dt); this.move(0, 0, 0, dt, game.scene); }
  }
}

// đá tảng (chương 30): vẽ bằng tay, vỡ vụn khi hết máu
function drawRock(ctx, e) {
  // đá tảng Gemini (4 khung: nguyên · nứt · nứt nặng · vỡ vụn), chưa có ảnh thì vẽ tay
  const R = assets.img['pfx/pfx_rock'], M = PFX.rock;
  if (R && M) {
    const a = e.dead ? Math.max(0, 1 - e.deadT * 0.8) : 1; if (a <= 0) return;
    const k = 1 - e.hp / e.maxHp, i = e.dead ? 3 : k < 0.34 ? 0 : k < 0.67 ? 1 : 2, s = 112 / M.fw;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(e.x + (e.flash > 0 ? Math.sin(e.flash * 90) * 3 : 0), e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(R, (i % M.cols) * M.fw, Math.floor(i / M.cols) * M.fh, M.fw, M.fh, -M.pivot[0] * s, -M.pivot[1] * s, M.fw * s, M.fh * s);
    if (e.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * Math.min(1, e.flash * 4) * 0.5; ctx.drawImage(R, (i % M.cols) * M.fw, Math.floor(i / M.cols) * M.fh, M.fw, M.fh, -M.pivot[0] * s, -M.pivot[1] * s, M.fw * s, M.fh * s); }
    ctx.restore(); return;
  }
  const a = e.dead ? Math.max(0, 1 - e.deadT * 1.5) : 1; if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(e.x, e.y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 14, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(0, -80, 0, 0); g.addColorStop(0, e.flash > 0 ? '#fff' : '#9a9388'); g.addColorStop(1, '#4b463f');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-38, -50); ctx.lineTo(-12, -78); ctx.lineTo(22, -70); ctx.lineTo(42, -36); ctx.lineTo(40, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,25,20,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  const k = 1 - e.hp / e.maxHp; ctx.strokeStyle = 'rgba(20,15,10,0.8)';
  for (let i = 0; i < Math.floor(k * 5); i++) { ctx.beginPath(); ctx.moveTo(-20 + i * 10, -70 + i * 6); ctx.lineTo(-5 + i * 9, -40 + i * 5); ctx.lineTo(-15 + i * 11, -10); ctx.stroke(); }
  ctx.restore();
}

// ---------- kỹ năng phụ ----------
// đánh thường: pháp tướng hiện mờ sau lưng (người đã có pháp tướng: Tiên Thiên trở lên / Admin / boss có pháp tướng)
function ghostArt(e) {
  if (e.isPlayer) { const st = e.state || {}; if (e.ptArt && PFX[e.ptArt]) return e.ptArt; if (st.ptCfg && st.ptCfg.art && PFX[st.ptCfg.art]) return st.ptCfg.art; const A = st.admin; if (A && A.pt && PFX[A.pt]) return A.pt; return (e.hero && e.hero.pt && PFX[e.hero.pt]) ? e.hero.pt : e.hero ? null : 'pt_td'; }
  const E = BOSS_EVO[e.d && e.d.char] || CHAR_PT[e.d && e.d.char]; const P = E && (E.pts ? E.pts[0] : E); return e.ptArt || (P && P.pt) || null;
}
function ghostPT(ctx, e) {
  const atk = e.isPlayer ? (e.anim === 'attack' || !!e.combo || (e.atkT || 0) > 0) : (e.st === 'cast' || e.st === 'windup' || e.st === 'attack');
  // giữ bóng pháp tướng suốt chuỗi đòn: đánh thường, Hoa Gian Kiếm Chỉ hay bất kỳ chiêu nào vừa vận (thời gian hồi vừa được đặt lại)
  let fired = false; if (e.isPlayer && e.cd) { const sn = e._cdSnap || (e._cdSnap = {}); for (const k in e.cd) { const v = e.cd[k] || 0; if (v > (sn[k] || 0) + 0.05) fired = true; sn[k] = v; } }
  const now = performance.now(); if (atk || fired) e._ptHoldT = now;
  const hold = now - (e._ptHoldT || -1e9) < (e.isPlayer ? 1800 : 600);
  // bóng pháp tướng khi đánh thường: TẮT mặc định (trước đây hiện mờ ảo khác thường). Chỉ Tạ Diệm bật lại được trong bảng Pháp tướng.
  const cfg = e.isPlayer && e.state && e.state.ptCfg; if (!cfg || !cfg.ghost) { e.ptGhost = 0; return; }
  e.ptGhost = Math.max(0, Math.min(1, (e.ptGhost || 0) + (hold ? 0.12 : -0.03)));
  if (e.ptGhost <= 0.01) return; const art = ghostArt(e); if (!art) return;
  drawPhapTuong(ctx, { x: e.x, y: e.y, scale: e.scale, dk: e.dk, ptArt: art, ptT: 9, ptMax: 10, ghost: e.ptGhost, isPlayer: true, state: e.state });
}
export function castSide(p, id, game, noAtk) {
  const s = SIDE[id]; if (!s) return;
  if (!sideOk(p.state, id)) { if (!p._sideMsgT || performance.now() > p._sideMsgT) { p._sideMsgT = performance.now() + 1500; addText(p.x, p.y - 130, `${s.short}: chỉ lưu phái ${sideClsName(id)} vận được`, '#ff9a8a', 15); } return; }
  const key = 's.' + id;
  if (!p.ready(key)) return;
  const needAtk = !['thanhanh', 'kimchung', 'thanhtam', 'cuuduong', 'thaicuc'].includes(id);
  if (needAtk && noAtk) return;
  const HC = heroCls(p.state), sCost = Math.round(s.cost * (HC.sideCost || 1));
  if (p.qi < sCost) { addText(p.x, p.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return; }
  p.qi -= sCost; p.cd[key] = s.cd * (HC.sideCd || 1); p.sideId = id;
  const slv = Math.min(SIDE_MAX, (p.state.side && p.state.side[id]) || 1); p.sideMul = 1 + 0.25 * (slv - 1); p.sideT = 1.2;
  const a0 = p.aim(game), col = s.col, b = p.bf = p.bf || {};
  addText(p.x, p.y - 145, s.name + (slv > 1 ? ' · LV' + slv : ''), `rgb(${col.join(',')})`, 18);
  p.atkT = Math.max(p.atkT, 0.25); p.anim = 'attack'; p.frame = 2; p.dir = dir8(Math.cos(a0), Math.sin(a0));
  const near = (r) => game.enemies.filter(e => !e.dead && Math.hypot(e.x - p.x, (e.y - p.y) * 1.5) < r);
  const inCone = (e, a, half, r) => { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d > r) return false; let da = Math.atan2(e.y - p.y, e.x - p.x) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) < half; };
  switch (id) {
    case 'luutinh':
      for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.16; game.projectiles.push(new Projectile(p.x + Math.cos(a) * 30, p.y - 45 + Math.sin(a) * 20, a, { dmg: 9, pierce: false, homing: true, life: 1.1, owner: p, vscale: 0.55, speed: 700 })); }
      pfxDir('sd_luutinh', p.x, p.y - 45, a0, { s: fitS('sd_luutinh', 200), world: true }); bus.emit('sfx', 'swing'); break;
    case 'thanhanh': p.hasteT = 4; applyStatus(p, 'toc', 4, { quiet: true }); p.st2.toc.mirror = true; addFx('mist', p.x, p.y - 30, { life: 0.5 }); pfx('sd_thanhanh', p.x, p.y - 40, { s: fitS('sd_thanhanh', 180), world: true }); bus.emit('sfx', 'dash'); break;
    case 'baoviem': setWeather('embers', 7);
      pfx('g_fire', p.x, p.y, { s: fitS('g_fire', 260), world: true, speed: 1.2 }); addFx('shock', p.x, p.y, { life: 0.5, R: 140, col, world: true }); fx.shake = Math.max(fx.shake, 8);
      for (const e of near(140)) { damage(e, 22, p, { stagger: 0.4 }); applyStatus(e, 'bong', 4); } bus.emit('sfx', 'palm'); break;
    case 'hanbang': setWeather('snow', 10);
      pfxDir('g_ice', p.x + Math.cos(a0) * 120, p.y - 30 + Math.sin(a0) * 70, a0, { s: 1.1, world: true, fb: 'sigil' }); addFx('shock', p.x + Math.cos(a0) * 90, p.y + Math.sin(a0) * 50, { life: 0.5, R: 160, col, world: true });
      for (const e of game.enemies) if (!e.dead && inCone(e, a0, 0.65, 300)) { damage(e, 18, p, { stagger: 1.6 }); e.frozenT = 1.6; applyStatus(e, 'bang', 1.6, { quiet: true }); applyStatus(e, 'cham', 4); addText(e.x, e.y - 150, 'Đóng băng', '#bfe8ff', 16); }
      bus.emit('sfx', 'qi'); break;
    case 'loiquang': setWeather('storm', 8); {
      let from = { x: p.x, y: p.y - 50 }; const hit = near(460).sort((A, B) => Math.hypot(A.x - p.x, A.y - p.y) - Math.hypot(B.x - p.x, B.y - p.y)).slice(0, 4);
      hit.forEach((e, k) => { const to = { x: e.x, y: e.y - 50 }; const n = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 16);
        for (let i = 0; i <= n; i++) { const t = i / n; particle(from.x + (to.x - from.x) * t + rand(-8, 8), from.y + (to.y - from.y) * t + rand(-8, 8), { delay: k * 0.06, vx: 0, vy: 0, g: 0, life: 0.28, size: 3.5, col: [230, 225, 255], shape: 'ember' }); }
        damage(e, 20, p, { stagger: 0.5 }); if (Math.random() < 0.4) applyStatus(e, 'choang', 0.9); pfx('sd_loiquang', e.x, e.y - 50, { s: fitS('sd_loiquang', 170), world: true, delay: k * 0.06, fb: 'crit', fbS: 1.1 }); from = to; });
      if (!hit.length) addText(p.x, p.y - 120, 'Không có mục tiêu', '#ccc', 14);
      bus.emit('sfx', 'qihit'); fx.shake = Math.max(fx.shake, 5); break; }
    case 'kimchung': setWeather('sparkle', 5); b.kimchung = 5; b.ultT = 1.2; addFx('ring', p.x, p.y - 40, { color: '#ffd76e', life: 0.6 }); pfx('kimchung', p.x, p.y - 20, { s: fitS('kimchung', 220), world: true, fb: 'g_shield' }); bus.emit('sfx', 'upgrade'); break;
    case 'hapthu': setWeather('ash', 6); pfx('sd_hapthu', p.x, p.y - 50, { s: fitS('sd_hapthu', 300), world: true }); {
      let got = 0;
      for (const e of near(230)) { damage(e, 14, p, { stagger: 0.3 }); got += 14;
        for (let i = 0; i < 8; i++) particle(e.x, e.y - 50, { delay: i * 0.03, vx: (p.x - e.x) * 2, vy: (p.y - 50 - e.y + 50) * 2, g: 0, damp: 0, life: 0.45, size: 4, col, shape: 'ember' }); }
      const heal = Math.round(Math.min(p.maxHp - p.hp, got * 0.8)); if (heal > 0) { p.hp += heal; addText(p.x, p.y - 120, '+' + heal, '#9ff0b0', 20); }
      addFx('shock', p.x, p.y, { life: 0.6, R: 230, col, world: true }); bus.emit('sfx', 'soul'); break; }
    case 'phonglong': p.dashT = 0.28; p.dashV = [Math.cos(a0), Math.sin(a0) * 0.7]; p.dashSp = 900; p.sideKick = new Set(); p.invuln = Math.max(p.invuln, 0.28); addFx('mist', p.x, p.y - 30, { life: 0.4 }); pfxDir('sd_phonglong', p.x, p.y - 40, a0, { s: fitS('sd_phonglong', 220), world: true }); bus.emit('sfx', 'kick'); break;
    case 'vanxa': setWeather('fog', 6); { const x = p.x + Math.cos(a0) * 140, y = p.y + Math.sin(a0) * 90; (game.pzones = game.pzones || []).push({ x, y, r: 140, t: 4 }); pfx('g_doc', x, y, { s: 1, world: true, fb: 'sigil' }); bus.emit('sfx', 'palm'); break; }
    case 'thienla': setWeather('sparkle', 6);
      for (const e of near(270)) { e.stagger = Math.max(e.stagger, 2.2); e.frozenT = 2.2; applyStatus(e, 'choang', 2.2, { quiet: true }); applyStatus(e, 'tram', 4); addText(e.x, e.y - 150, 'Bị trói', '#fff0b0', 16); }
      addFx('shock', p.x, p.y, { life: 0.8, R: 270, col, world: true }); pfx('sd_thienla', p.x, p.y - 10, { s: fitS('sd_thienla', 440), world: true, fb: 'sigil', fbS: 1.4 }); b.ultT = 1; bus.emit('sfx', 'soul'); break;
    case 'huyetsat': setWeather('blood', 6); pfxDir('sd_huyetsat', p.x + Math.cos(a0) * 30, p.y - 45 + Math.sin(a0) * 20, a0, { s: fitS('sd_huyetsat', 300), world: true });
      for (let k = -1; k <= 1; k++) { const a = a0 + k * 0.38; addFx('crescent', p.x + Math.cos(a) * 110, p.y - 40 + Math.sin(a) * 70, { life: 0.4, ang: a, R: 120, w: 22, col, world: true }); }
      for (const e of game.enemies) if (!e.dead && inCone(e, a0, 0.75, 320)) { damage(e, 26, p, { stagger: 0.6 }); applyStatus(e, 'chay', 5); applyStatus(e, 'pha', 4, { quiet: true }); }
      fx.shake = Math.max(fx.shake, 7); bus.emit('sfx', 'swing'); break;
    case 'thanhtam': p.qi = Math.min(p.maxQi, p.qi + 45); p.stagger = 0; clearDebuffs(p); applyStatus(p, 'hoi', 6); addFx('heal', p.x, p.y, {}); pfx('sd_thanhtam', p.x, p.y - 60, { s: fitS('sd_thanhtam', 200), world: true }); addText(p.x, p.y - 120, '+45 chân khí', '#9fe6ff', 18); bus.emit('sfx', 'heal'); break;
    case 'loiquyen': { const x = p.x + Math.cos(a0) * 150, y = p.y - 40 + Math.sin(a0) * 90;
      pfxDir('loiquyen', x, y, a0, { s: fitS('loiquyen', 300), world: true, speed: 1.3, fb: 'crit' });
      for (const e of game.enemies) if (!e.dead && inCone(e, a0, 0.45, 340)) { damage(e, 28, p, { stagger: 0.6 }); if (Math.random() < 0.45) applyStatus(e, 'choang', 0.8); }
      fx.shake = Math.max(fx.shake, 6); bus.emit('sfx', 'palm'); break; }
    case 'tcquyen': { const x = p.x + Math.cos(a0) * 170, y = p.y + Math.sin(a0) * 100;
      pfx('tc_xoay', x, y, { s: fitS('tc_xoay', 300), world: true, speed: 1.1, fb: 'thaicuc' }); addFx('shock', x, y, { life: 0.6, R: 170, col, world: true });
      for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - x, (e.y - y) * 1.4) < 180) { const g = Math.atan2(y - e.y, x - e.x); e.kv = [Math.cos(g) * 300, Math.sin(g) * 200]; damage(e, 28, p, { stagger: 0.5 }); applyStatus(e, 'cham', 2.5); }
      fx.shake = Math.max(fx.shake, 6); bus.emit('sfx', 'palm'); break; }
    case 'tckiem': { for (let w = 0; w < 2; w++) setTimeout(() => { const x = p.x + Math.cos(a0) * 110, y = p.y - 40 + Math.sin(a0) * 65;
        pfxDir('tc_kiem', x, y, a0 + (w ? 0.25 : -0.25), { s: fitS('tc_kiem', 300), world: true, speed: 1.5, flip: w === 1, fb: 'nguyetnha' });
        for (const e of game.enemies) if (!e.dead && inCone(e, a0, 1.05, 320)) damage(e, 20, p, { stagger: 0.35 }); bus.emit('sfx', 'swing'); }, w * 180);
      break; }
    case 'nguyetnha': { const x = p.x + Math.cos(a0) * 120, y = p.y - 40 + Math.sin(a0) * 70;
      pfxDir('nguyetnha', x, y, a0, { s: fitS('nguyetnha', 280), world: true, speed: 1.4, fb: 'crit' });
      for (const e of game.enemies) if (!e.dead && inCone(e, a0, 1.0, 300)) damage(e, 24, p, { stagger: 0.5 });
      bus.emit('sfx', 'swing'); break; }
    case 'bangthuong': { const x = p.x + Math.cos(a0) * 170, y = p.y - 40 + Math.sin(a0) * 100;
      pfxDir('bangthuong', x, y, a0, { s: fitS('bangthuong', 320), world: true, speed: 1.3, fb: 'g_ice' });
      for (const e of game.enemies) if (!e.dead && inCone(e, a0, 0.28, 460)) { damage(e, 22, p, { stagger: 1.2 }); e.frozenT = 1.2; applyStatus(e, 'bang', 1.2, { quiet: true }); }
      bus.emit('sfx', 'ice'); break; }
    case 'phongquyen': { const x = p.x + Math.cos(a0) * 200, y = p.y + Math.sin(a0) * 120;
      pfx('phongquyen', x, y, { s: fitS('phongquyen', 240), world: true, speed: 1, fb: 'sigil' });
      for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - x, (e.y - y) * 1.4) < 260) { const g = Math.atan2(y - e.y, x - e.x); e.kv = [Math.cos(g) * 380, Math.sin(g) * 260]; damage(e, 16, p, { stagger: 0.8 }); }
      setWeather('leaves', 5); bus.emit('sfx', 'dash'); break; }
    case 'hacdiem': { const t = near(520).sort((A, B) => Math.hypot(A.x - p.x, A.y - p.y) - Math.hypot(B.x - p.x, B.y - p.y))[0];
      const x = t ? t.x : p.x + Math.cos(a0) * 180, y = t ? t.y : p.y + Math.sin(a0) * 110;
      pfx('hacdiem', x, y, { s: fitS('hacdiem', 230), world: true, speed: 1.1, fb: 'g_fire' });
      for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - x, (e.y - y) * 1.4) < 130) { damage(e, 30, p, { stagger: 0.5 }); applyStatus(e, 'chay', 5); }
      bus.emit('sfx', 'soul'); break; }
    case 'thaicuc': b.thaicuc = 4; b.ultT = Math.max(b.ultT || 0, 0.8); pfx('thaicuc', p.x, p.y - 10, { s: fitS('thaicuc', 240), world: true, speed: 0.8, fb: 'sigil' }); addText(p.x, p.y - 160, 'Phản kình 40%', '#dff2ff', 16); bus.emit('sfx', 'parry'); break;
    case 'thienloi': { const x = p.x + Math.cos(a0) * 220, y = p.y + Math.sin(a0) * 130; setWeather('storm', 6);
      pfx('thienloi', x, y, { s: fitS('thienloi', 280), world: true, speed: 1.1, fb: 'crit' }); addFx('shock', x, y, { life: 0.6, R: 200, col, world: true });
      for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - x, (e.y - y) * 1.4) < 200) { damage(e, 34, p, { stagger: 0.7 }); if (Math.random() < 0.3) applyStatus(e, 'choang', 1); }
      fx.shake = Math.max(fx.shake, 9); bus.emit('sfx', 'crash'); break; }
    case 'tinhlac': { const x = p.x + Math.cos(a0) * 240, y = p.y + Math.sin(a0) * 140;
      pfx('tinhlac', x, y, { s: fitS('tinhlac', 300), world: true, speed: 1, fb: 'g_heavy' });
      setTimeout(() => { addFx('shock', x, y, { life: 0.7, R: 230, col, world: true }); fx.shake = Math.max(fx.shake, 12); bus.emit('sfx', 'crash');
        for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - x, (e.y - y) * 1.4) < 220) { const g = Math.atan2(e.y - y, e.x - x); e.kv = [Math.cos(g) * 520, Math.sin(g) * 360]; damage(e, 40, p, { stagger: 1 }); } }, 380);
      break; }
    case 'hoalong': { setWeather('embers', 8); b.ultT = 1.5;
      pfxDir('hoalong', p.x + Math.cos(a0) * 200, p.y - 50 + Math.sin(a0) * 120, a0, { s: fitS('hoalong', 420), world: true, speed: 1, fb: 'g_fire' });
      for (const e of game.enemies) if (!e.dead && inCone(e, a0, 0.4, 560)) { damage(e, 46, p, { stagger: 1 }); applyStatus(e, 'chay', 6); }
      fx.shake = Math.max(fx.shake, 12); bus.emit('sfx', 'phoenix'); break; }
    case 'vankiem': { const x = p.x + Math.cos(a0) * 220, y = p.y + Math.sin(a0) * 130; b.ultT = 2;
      for (let w = 0; w < 3; w++) setTimeout(() => { pfx('kiemvu', x + rand(-40, 40), y + rand(-20, 20), { s: fitS('kiemvu', 300), world: true, speed: 1.3, fb: 'g_kiem_hit' }); bus.emit('sfx', 'swing');
        for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - x, (e.y - y) * 1.4) < 240) damage(e, 22, p, { stagger: 0.4 }); fx.shake = Math.max(fx.shake, 7); }, w * 420);
      break; }
    case 'cuuduong': setWeather('embers', 8); pfx('sd_cuuduong', p.x, p.y - 60, { s: fitS('sd_cuuduong', 320), world: true, alpha: 0.85 }); b.cuuduong = 8; b.ultT = 2; fx.shake = Math.max(fx.shake, 10); addFx('shock', p.x, p.y, { life: 0.8, R: 260, col, world: true }); addText(p.x, p.y - 170, 'Cửu Dương hộ thể!', '#ffc070', 24); bus.emit('sfx', 'boss'); break;
    default: if ((s.summon || s.special) && globalThis.__chieuSummon) globalThis.__chieuSummon(p, s, game); else if (s.k) castMove(p, s, game, a0, b); break;
  }
}
// ---------- võ học lưu phái: chiêu mô tả bằng dữ liệu (SIDE[id].k) ----------
// k: 'cone' quạt trước mặt · 'at' nổ ở điểm ngắm · 'self' quanh thân · 'line' dải thẳng · 'chain' nảy qua nhiều địch
//    'dash' lướt xuyên · 'fan' bắn kim/phi đao · 'buff' tự cường hóa. waves: số đợt; pull: hút vào; knock: hất văng
function castMove(p, s, game, a0, b) {
  const live = () => game.enemies.filter(e => !e.dead && !e.yielded);
  const hitE = e => { damage(e, s.dmg, p, { stagger: s.stag ?? 0.4 }); if (s.st && Math.random() < (s.stp ?? 1)) applyStatus(e, s.st, s.stD || 3); if (s.freeze) { applyStatus(e, 'bang', s.freeze, { quiet: true }); e.frozenT = Math.max(e.frozenT || 0, s.freeze); } if (s.steal) p.hp = Math.min(p.maxHp, p.hp + s.dmg * s.steal * 3); };
  const art = (x, y, r, dir) => { if (!s.art) return; const o = { s: fitS(s.art, r * 2 * (s.artK || 1)), world: true, speed: s.artSp || 1.2, fb: s.fb || 'crit' }; if (dir != null) pfxDir(s.art, x, y, dir, o); else pfx(s.art, x, y, o); };
  const wave = (w) => {
    if (s.k === 'cone') { const x = p.x + Math.cos(a0) * s.r * 0.45, y = p.y - 40 + Math.sin(a0) * s.r * 0.28; art(x, y, s.r * 0.6, a0 + (w % 2 ? 0.2 : -0.2));
      for (const e of live()) { const d = Math.hypot(e.x - p.x, e.y - p.y); let da = Math.atan2(e.y - p.y, e.x - p.x) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); if (d < s.r && Math.abs(da) < (s.half || 0.7)) { hitE(e); if (s.knock) e.kv = [Math.cos(a0) * 420, Math.sin(a0) * 300]; } } }
    else if (s.k === 'at' || s.k === 'self') { const at = s.k === 'self', x = at ? p.x : p.x + Math.cos(a0) * (s.dist || 190) + (w ? rand(-40, 40) : 0), y = at ? p.y : p.y + Math.sin(a0) * (s.dist || 190) * 0.6 + (w ? rand(-25, 25) : 0);
      art(x, y - (s.artY || 0), s.r); addFx('shock', x, y, { life: 0.5, R: s.r, col: s.col, world: true });
      for (const e of live()) if (Math.hypot(e.x - x, (e.y - y) * 1.4) < s.r) { if (s.pull) { const g = Math.atan2(y - e.y, x - e.x); e.kv = [Math.cos(g) * 320, Math.sin(g) * 220]; } if (s.knock) { const g = Math.atan2(e.y - y, e.x - x); e.kv = [Math.cos(g) * 460, Math.sin(g) * 320]; } hitE(e); } }
    else if (s.k === 'line') { const L = s.len || 380, wd = s.w || 80; art(p.x + Math.cos(a0) * L * 0.5, p.y - 40 + Math.sin(a0) * L * 0.3, L * 0.5, a0);
      for (const e of live()) { const dx = e.x - p.x, dy = (e.y - p.y) * 1.3, along = dx * Math.cos(a0) + dy * Math.sin(a0), side = Math.abs(-dx * Math.sin(a0) + dy * Math.cos(a0)); if (along > 0 && along < L && side < wd) { hitE(e); if (s.knock) e.kv = [Math.cos(a0) * 460, Math.sin(a0) * 320]; } } }
    else if (s.k === 'chain') { let from = p, hit = new Set();
      for (let i = 0; i < (s.n || 4); i++) { const t = live().filter(e => !hit.has(e) && Math.hypot(e.x - from.x, e.y - from.y) < (i ? 260 : 420)).sort((a, c) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(c.x - from.x, c.y - from.y))[0]; if (!t) break;
        hit.add(t); addFx('crescent', t.x, t.y - 60, { life: 0.3, ang: Math.atan2(t.y - from.y, t.x - from.x), R: 44, w: 9, col: s.col, world: true }); art(t.x, t.y - 40, 70); hitE(t); from = t; } }
    else if (s.k === 'dash') { const L = s.len || 300; p.dashT = 0.26; p.dashV = [Math.cos(a0), Math.sin(a0) * 0.7]; p.dashSp = L / 0.26; p.invuln = Math.max(p.invuln, 0.3); addFx('mist', p.x, p.y - 30, { life: 0.5 }); art(p.x + Math.cos(a0) * L * 0.5, p.y - 40, L * 0.45, a0);
      for (const e of live()) { const dx = e.x - p.x, dy = (e.y - p.y) * 1.3, along = dx * Math.cos(a0) + dy * Math.sin(a0), side = Math.abs(-dx * Math.sin(a0) + dy * Math.cos(a0)); if (along > -20 && along < L + 40 && side < 70) hitE(e); } }
    else if (s.k === 'fan') { const n = s.n || 7; art(p.x + Math.cos(a0) * 40, p.y - 45 + Math.sin(a0) * 25, 110, a0); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * (s.spread || 0.13); game.projectiles.push(new Projectile(p.x + Math.cos(a) * 30, p.y - 45 + Math.sin(a) * 20, a, { dmg: s.dmg, pierce: !!s.pierce, homing: !!s.homing, life: 0.9, owner: p, vscale: 0.5, speed: 760 })); } }
    else if (s.k === 'buff') { b[s.buff] = s.dur || 5; art(p.x, p.y, 120); addText(p.x, p.y - 170, s.buffTxt || s.name, `rgb(${s.col.join(',')})`, 16); if (s.heal) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * s.heal); }
    if (s.heal && s.k !== 'buff' && w === 0) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * s.heal);
    fx.shake = Math.max(fx.shake, s.shake || 5); bus.emit('sfx', s.sfx || 'palm');
  };
  const W = s.waves || 1; for (let w = 0; w < W; w++) { if (w === 0) wave(0); else setTimeout(() => wave(w), w * (s.gap || 260)); }
  if (s.weather) setWeather(s.weather, 6);
}
globalThis.__NPC = NPC;
