// Chiến đấu: sát thương, phản đòn, đạn kiếm mang, hiệu ứng và số sát thương.
import { assets, bus, dist, rand, gfx } from './core.js?v=294766';
import { floatDraw, floatFree, dot } from './nhe.js?v=294766';
import { suppress, realmAtk, REALM_RULE, skillBonus, heroCls, SWORD_SIDE, BINH_BY } from './data.js?v=294766';
import { ttMul, ttShield, ttAfter } from './thanthong.js?v=294766';

export const fx = { list: [], texts: [], shake: 0 };

export function addText(x, y, text, color = '#fff', size = 20) {
  if (globalThis.__fxOn) globalThis.__fxTap('text', [x, y, text, color, size]);
  // đông người: chữ nhỏ (số của người khác) nhường chỗ; ngoài màn hình thì khỏi tạo
  if (fx.texts.length >= (gfx.touch ? 14 : 30)) { if (size < 18) return; const i = fx.texts.findIndex(t => t.size < 18); if (i >= 0) floatFree(fx.texts.splice(i, 1)[0]); else if (fx.texts.length > 44) floatFree(fx.texts.shift()); }
  { const V = gfx.view0; if (V && size < 18 && (x < V[0] - 40 || x > V[2] + 40 || y < V[1] - 40 || y > V[3] + 60)) return; }
  fx.texts.push({ x, y, text, color, size, t: 0 });
}
export function addFx(kind, x, y, opts = {}) {
  if (globalThis.__fxOn && kind !== 'heal') globalThis.__fxTap('fx', [kind, x, y, opts]);
  if (kind === 'heal' && !opts.raw) return nbcBurst(x, y, opts);
  fx.list.push({ kind, x, y, t: 0, life: opts.life || 0.5, ...opts });
}

// áp sát thương; trả về true nếu trúng
// độ khó: 0 Dễ, 1 Thường, 2 Khó, 3 Địa ngục (cài đặt chung, lưu ở localStorage)
export const DIFF = { i: (() => { try { return +(localStorage.getItem('tld_diff') ?? 1); } catch (e) { return 1; } })() };
export const DIFF_NAME = ['Dễ', 'Thường', 'Khó', 'Địa ngục'];
export const SUPPRESS_K = [0.1, 0.25, 0.75, 1];
// ngược lại: Tạ Diệm cao cảnh giới hơn đối thủ -> dễ áp chế mạnh, địa ngục không còn áp chế
export const SUPPRESS_UP = [1, 0.75, 0.25, 0];
const CHIP_MOB = [0.12, 0.08, 0.06, 0.04];
export const DIFF_K = { hp: [0.7, 1, 1.35, 1.85], dmg: [0.55, 1, 1.3, 1.7], cd: [1.3, 1, 0.85, 0.7], tele: [1.25, 1, 0.9, 0.8] };
export function setDiff(i) { DIFF.i = (i + 4) % 4; try { localStorage.setItem('tld_diff', DIFF.i); } catch (e) {} }
export function damage(target, amount, source, opts = {}) {
  if (globalThis.__olDmg) { const r = globalThis.__olDmg(target, amount, source, opts); if (r !== undefined) return r; }   // bản Online: hệ sát thương riêng (online.js)
  const pv = !!opts.pvp;   // 1 đấu 1: sát thương đã quy đổi sẵn, bỏ mọi hệ số độ khó / cảnh giới của địch
  if (!pv && target && target.isPlayer && source && !source.isPlayer) amount *= DIFF_K.dmg[DIFF.i];
  if (!pv && target && target.isPlayer && source && source.arK) amount *= source.arK;   // đấu trường: độ khó riêng 1–10
  if (!pv && target && target.isPlayer && source && source.gearK) amount *= source.gearK;
  if (!pv && target && target.isPlayer && source && !source.isPlayer) { if (source.ptT > 0) amount *= 1.2; if (source.btT > 0) amount *= 1.15; }   // pháp tướng / biến thân của boss
  if (source && source.ptT > 0 && !(target && target.isPlayer)) amount *= 1.2;
  if (!pv && source && source.isPlayer && globalThis.__dpAtk) amount *= globalThis.__dpAtk(source) + (globalThis.__bondK ? globalThis.__bondK(source.state).atk : 0);   // Luyện khí thất (động phủ)   // Tạ Diệm / đồng đội đang mở pháp tướng: công +20%
  if (target && target.ptT > 0 && (target.isPlayer || !target.d)) amount *= 0.8;   // và thủ +20%
  // Địa ngục: lướt né đúng lúc trúng đòn → phản đòn (cách duy nhất gây sát thương khi địch bất hoại)
  if (!pv && DIFF.i === 3 && target && target.isPlayer && source && !source.isPlayer && source.hurt && target.dashT > 0 && !opts.projectile && !source.dead) {
    source.hurt(amount * 1.3, target, { stagger: 0.7, noReflect: true, counter: true }); addText(source.x, source.y - 150, 'Phản đòn!', '#9fe8ff', 20); pfx('crit', source.x, source.y - 52, { s: 1.3, speed: 1.4 }); bus.emit('sfx', 'parry');
  }

  // địch đánh mạnh lên theo cảnh giới của nó (mỗi tầng ×REALM_RULE.edmg)
  if (!pv && target && target.isPlayer && source && !source.isPlayer && source.realmL > 0 && !opts.flat) amount *= REALM_RULE.edmg ** source.realmL;
  if (!target || target.dead || target.invuln > 0) return false;
  if (!pv) sigHit(target, source);
  if (opts.art && target && !target.isPlayer !== !source?.isPlayer) artStatus(target, opts.art);
  // cảnh giới: người chơi đánh theo công lực của tầng mình; hai bên chênh tầng thì bị áp chế
  const raw0 = amount;
  // đòn phụ (trang bị, dây chuyền lôi...) truyền vào sát thương ĐÃ TÍNH XONG: không nhân lại công lực lần nữa
  // (lỗi cũ: nhân lại cảnh giới + chiêu thức khiến đòn phụ mạnh gấp 30–100 lần, boss chết ngay)
  const fin = !!(opts.gearProc || opts.final);
  if (!fin && source && source.isPlayer && source.realmL != null) amount *= realmAtk(source.realmL) * (source.qiMul || 1);
  if (!fin && source && source.isPlayer && source.atkK) amount *= source.atkK;
  // chỉ số từ chiêu thức đã học/nâng (công lực, hộ thể) và cấp kĩ năng phụ vừa thi triển
  if (!fin && source && source.isPlayer && source.state) { const b = skillBonus(source.state); amount *= 1 + b.atk; if (source.sideT > 0 && !source.combo) amount *= source.sideMul || 1; }
  if (target && target.isPlayer && target.state) amount *= 1 - skillBonus(target.state).def;
  // HỆ TU: chỉ số của nhân vật khởi đầu
  if (!fin && !pv && source && source.isPlayer && source.state && target && !target.isPlayer) { const C = heroCls(source.state);
    if (source.combo) { const qid = source.state.quyen, B = qid && BINH_BY[qid]; amount *= C.basic * (B ? (C.weapon[B.wp] ?? C.wpOther) : 1); }
    else if (source.sideT > 0 && source.sideId) amount *= SWORD_SIDE.has(source.sideId) ? C.sideSword : C.side;
    if (C.assassin > 1 && target.d && !target.dead) { const v = [[0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1]][target.dir || 0], dx = source.x - target.x, dy = source.y - target.y, l = Math.hypot(dx, dy) || 1;
      if (target.st === 'idle' || (v[0] * dx + v[1] * dy) / (Math.hypot(v[0], v[1]) * l) < -0.35) { amount *= C.assassin; if (!(source._asT > performance.now())) { source._asT = performance.now() + 700; bus.emit('assassin'); addText(target.x, target.y - 170 * (target.scale || 1), 'Ám sát!', '#ffb070', 18); } } } }
  if (!pv && target && target.isPlayer && target.state && source && source !== target) { const C = heroCls(target.state); amount *= C.taken * (opts.projectile ? C.ranged : C.melee); }
  amount *= (fin ? 1 : statusMul(source, 'atk')) * statusMul(target, 'taken');
  amount = ttMul(target, amount, pv ? null : source);   // thần thông pháp tướng: công / thủ / bạo kích (1 đấu 1: phía đánh đã tính)
  // (đã bỏ áp chế cảnh giới theo yêu cầu: chênh lệch cảnh giới không còn giảm sát thương)
  // quái thường (không phải boss): đòn của người chơi không bị áp chế xuống dưới 20% — vẫn luôn mất máu, nhất là ở Khó/Địa ngục
  if (source && source.isPlayer && !target.isPlayer && amount < raw0 * 0.35) amount = raw0 * 0.35;
  // quái thường (không phải boss): mỗi đòn vẫn ăn tối thiểu một phần khí huyết; boss chỉ nhận sát thương thật (đã bỏ mức sàn theo % máu boss)
  if (source && source.isPlayer && !target.isPlayer && target.maxHp && raw0 > 0 && !(target.d && target.d.boss)) { const fl = CHIP_MOB[DIFF.i] * Math.min(2.5, raw0 / 12); amount = Math.max(amount, target.maxHp * fl); }
  if (opts.breakShield && target.shieldT > 0) { target.shieldT = 0.01; target.parryT = 0; addText(target.x, target.y - 140, 'Phá hộ thể!', '#ff7070', 22); pfx('g_heavy', target.x, target.y, { s: 1, fb: 'crit', fbS: 1.6 }); }
  // phản đòn: Thái Cực Chân Thiên (Quần Hùng) hoặc Thiên Quan Thủ đã dung hợp (thế giới chủ)
  const refl = target.isPlayer && source && source !== target && !opts.projectile && !opts.noReflect && source.hurt ? target.reflectK : 0;
  if (refl > 0 && amount > 0) {
    source.hurt(amount * refl, target, { stagger: 0.6, noReflect: true });
    addText(source.x, source.y - 140, 'Phản ' + Math.round(refl * 100) + '%', '#9fe8ff', 18);
    pfx('crit', source.x, source.y - 52 * (source.scale || 1), { s: 1.4, speed: 1.4 });
  }
  if (target.shieldT > 0 && source && source !== target) {
    // khiên Thiên Quan Thủ: gợn sóng ở phía bị đánh
    const ang = Math.atan2(source.y - target.y, source.x - target.x);
    fx.list.push({ kind: 'shieldHit', x: target.x + Math.cos(ang) * 58, y: target.y - 62 + Math.sin(ang) * 46, t: 0, life: 0.35, ang });
    if (target.parryT > 0 && !opts.projectile && !opts.noReflect) {
      // đỡ đúng lúc (đầu khiên): dội ngược sát thương, khiên vẫn giữ
      addText(target.x, target.y - 120, 'Phản chấn!', '#ffe08a', 22); pfx('g_tqt2', target.x, target.y - 50, { s: 1, speed: 1.3 });
      addFx('ring', target.x, target.y - 40, { color: '#ffe08a', life: 0.35 });
      sparks(target.x + Math.cos(ang) * 58, target.y - 62 + Math.sin(ang) * 46, ang, [255, 220, 120], 12, 560);
      target.parryT = 0;
      if (source.hurt) source.hurt(amount * 1.5, target, { stagger: 1.1, noReflect: true });
      bus.emit('sfx', 'parry'); fx.shake = Math.max(fx.shake, 6);
      return false;
    }
    amount *= opts.projectile ? 0.15 : 0.3;
    addText(target.x, target.y - 132, 'Đỡ', '#ffe7a8', 16); bus.emit('sfx', 'parry');
  } else if (target.isPlayer && target.tqtLv > 0 && source && amount > 0) target.passiveT = 0.3; // hộ thể lóe sáng
  if (globalThis.__daoHit) { const r = globalThis.__daoHit(target, amount, source, opts); if (r === false) return false; amount = r; }
  amount = ttShield(target, amount);
  if (amount <= 0) return true;
  const hp0 = target.hp; target.hurt(amount, source, opts);
  if (source && source.isPlayer && source.state && !target.isPlayer && !pv) { const st = heroCls(source.state).steal; if (st > 0 && source.hp < source.maxHp) source.hp = Math.min(source.maxHp, source.hp + Math.max(0, hp0 - target.hp) * st); }
  ttAfter(target, target._dealt != null ? target._dealt : Math.max(0, hp0 - target.hp) || amount, source, opts); target._dealt = null;
  if (globalThis.__daoAfter) globalThis.__daoAfter(target, amount, source, opts);
  if (!opts.projectile) bus.emit('sfx', target.isPlayer ? 'hurt' : 'hit');
  return true;
}

export class Projectile {
  constructor(x, y, ang, o) {
    Object.assign(this, { x, y, ang, speed: 760, life: 0.9, dmg: 20, pierce: false, homing: false, owner: null, hitSet: new Set() }, o);
  }
  update(dt, targets) {
    this.age = (this.age || 0) + dt; this.trailT = (this.trailT || 0) - dt;
    if (this.owner && this.owner.state && this.owner.state.online) { /* Online: đuôi sáng vẽ liền khối, không rải hạt */ }
    else if (this.trailT <= 0 && this.heroArt) { this.trailT = 0.03; particle(this.x - Math.cos(this.ang) * 30, this.y - Math.sin(this.ang) * 30, { vx: -Math.cos(this.ang) * 80, vy: -Math.sin(this.ang) * 80 - 20, g: 0, life: 0.35, size: 4, col: this.heroCol, shape: 'ember' }); }
    else if (this.trailT <= 0) {
      this.trailT = 0.025;
      fx.list.push({ kind: 'petal', x: this.x - Math.cos(this.ang) * 40 + (Math.random() - 0.5) * 20, y: this.y - Math.sin(this.ang) * 40 + (Math.random() - 0.5) * 14, vx: -Math.cos(this.ang) * 60 + (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 40 + 30, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, t: 0, life: 0.6, col: PETAL[Math.floor(Math.random() * 3)] });
    }
    if (this.homing) {
      let best = null, bd = 420;
      for (const t of targets) { if (t.dead || this.hitSet.has(t)) continue; const d = dist(this, t); if (d < bd) { bd = d; best = t; } }
      if (best) {
        const want = Math.atan2(best.y - 40 - this.y, best.x - this.x);
        let da = want - this.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        this.ang += Math.max(-6 * dt, Math.min(6 * dt, da));
      }
    }
    this.x += Math.cos(this.ang) * this.speed * dt;
    this.y += Math.sin(this.ang) * this.speed * dt;
    (this.hist = this.hist || []).push([this.x, this.y]); if (this.hist.length > 16) this.hist.shift();
    this.life -= dt;
    if (this.only) { const t = this.only; if (t.dead || t.hidden) this.only = null; else { const w = Math.atan2(t.y - 40 - this.y, t.x - this.x); let da = w - this.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; if (Math.abs(da) < 1.2) this.ang += Math.max(-5 * dt, Math.min(5 * dt, da)); } }   // Online: đang ghim, đạn lái nhẹ theo mục tiêu
    for (const t of targets) {
      if (t.dead || this.hitSet.has(t) || (this.only && t !== this.only)) continue;
      if (Math.hypot(t.x - this.x, t.y - 40 - this.y) < t.r + 18) {
        this.hitSet.add(t);
        damage(t, this.dmg, this.owner, { projectile: true, stagger: 0.25, olExec: this.olExec, olK: this.olK });
        if (this.olKnock && !t.dead) { t.kx = Math.cos(this.ang) * 360; t.ky = Math.sin(this.ang) * 260; }
        if (this.bloom && !t.dead) t.hgEmbed = { t: 0.7, dmg: this.dmg * 0.9, owner: this.owner };   // Kiếm Khí Nhập Thể: cắm vào thân, chốc lát nở thành Bách Hoa Điêu Linh
        if (this.heroArt) { if (!(this.skk && globalThis.__olSk && globalThis.__olSk.burst(this.skk, this.x, this.y, this.ang, this.sksize, this.nh))) pfx(this.heroHit, this.x, this.y - 10, { s: fitS(this.heroHit, 150), speed: 1.4, world: true }); if (this.heroSt) applyStatus(t, this.heroSt, 3); fx.list.push({ kind: 'ring', x: this.x, y: this.y, t: 0, life: 0.35, color: `rgb(${this.heroCol.join(',')})` }); bus.emit('sfx', 'qihit'); } else {
        petalBurst(this.x, this.y, 16, 260); pfx('bhdl', this.x, this.y - 10, { s: 0.75, speed: 1.4 }); fx.list.push({ kind: 'ring', x: this.x, y: this.y, t: 0, life: 0.35, color: '#ff9cc4' }); bus.emit('sfx', 'qihit'); }
        if (!this.skk) pfxDir('g_kiem_hit', t.x, t.y - 34, this.ang, { s: 0.85, speed: 1.3, fb: 'slash', fbS: 1.1 });
        if (!this.pierce) { this.life = 0; break; }
      }
    }
    return this.life > 0;
  }
  draw(ctx) {
    if (this.skk && globalThis.__olSk && globalThis.__olSk.fly(ctx, this)) return;   // đạn đánh thường 16 khung (Online)
    if (this.heroArt) { const m = PFX[this.heroArt], im = assets.img['pfx/pfx_' + this.heroArt + '_b'] || assets.img['pfx/pfx_' + this.heroArt];
      if (globalThis.__olSk && this.owner && this.owner.state && this.owner.state.online) globalThis.__olSk.colTail(ctx, this.heroCol, this.x, this.y, this.ang, Math.min(130, (this.age || 0) * this.speed), 34, Math.min(1, this.life * 6));
      if (m && im) { const f0 = Math.floor((this.age || 0) * m.fps), i = m.fly ? (f0 < m.fly[0] ? f0 : m.fly[0] + (f0 - m.fly[0]) % (m.fly[1] - m.fly[0])) : f0 % m.n, sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh, s = 150 / m.fw * (this.vscale || 0.8) * 1.3 * (m.k || 1), a = Math.min(1, this.life * 6, (this.age || 0) * 14);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(this.x, this.y); ctx.rotate(this.ang); if (m.add !== false) ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, sx, sy, m.fw, m.fh, -m.pivot[0] * s, -m.pivot[1] * s, m.fw * s, m.fh * s); ctx.restore(); }
      return; }
    // ảnh kiếm khí Gemini vẽ theo truyện (đỏ thẫm, lõi trắng, cánh đào bay theo) đè lên đường bay
    { const m = PFX.c_hgfly, im = m && (assets.img['pfx/pfx_c_hgfly_b'] || assets.img['pfx/pfx_c_hgfly']);
      if (im) { const i = Math.floor((this.age || 0) * 24) % m.n, sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh, s = 1.9 * (this.vscale || 0.8) * 140 / m.fw, a = Math.min(1, this.life * 6, (this.age || 0) * 14);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(this.x, this.y); ctx.rotate(this.ang); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, sx, sy, m.fw, m.fh, -m.fw * s * 0.88, -m.pivot[1] * s, m.fw * s, m.fh * s); ctx.restore(); } }
    // Hoa Gian Kiếm Chỉ (vẽ lại): dải kiếm khí hồng đào nhiều lớp — quầng ngoài, lõi đỏ thẫm, tim trắng nóng,
    // tinh quang bốn cánh ở mũi kiếm, vệt cong theo đường bay (LV3 "cong thẳng như ý"), hoạ tiết hoa gian mờ phía sau.
    const s = this.vscale || 0.75, t = this.age || 0, grow = Math.min(1, t * 10), fade = Math.min(1, this.life * 6);
    const L = 190 * s * grow, W = 13 * s * (1 + 0.18 * Math.sin(t * 40));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade;
    // vệt cong theo lịch sử đường bay
    const h = this.hist || [];
    if (h.length > 3) {
      for (const [w, col] of [[16 * s, 'rgba(255,90,150,0.16)'], [8 * s, 'rgba(255,150,190,0.32)'], [3 * s, 'rgba(255,235,245,0.6)']]) {
        ctx.beginPath(); ctx.moveTo(h[0][0], h[0][1]);
        for (let k = 1; k < h.length - 1; k++) ctx.quadraticCurveTo(h[k][0], h[k][1], (h[k][0] + h[k + 1][0]) / 2, (h[k][1] + h[k + 1][1]) / 2);
        ctx.lineTo(this.x, this.y); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
      }
    }
    ctx.translate(this.x, this.y); ctx.rotate(this.ang);
    // hoạ tiết hoa gian (sprite cũ) mờ phía sau để có kết cấu
    const im = assets.img.hoagian;
    if (im) { const fw = im.width / 4, fh = im.height / 8, f = Math.floor(t * 30) % 32; ctx.globalAlpha = 0.45 * fade; ctx.drawImage(im, (f % 4) * fw, Math.floor(f / 4) * fh, fw, fh, -0.955 * fw * s * grow, -0.59 * fh * s, fw * s * grow, fh * s); ctx.globalAlpha = fade; }
    // dải kiếm khí: ba lớp thon nhọn
    const blade = (w, c0, c1) => { const g = ctx.createLinearGradient(-L, 0, 6, 0); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.quadraticCurveTo(-L * 0.4, -w, 8, 0); ctx.quadraticCurveTo(-L * 0.4, w, -L, 0); ctx.fill(); };
    blade(W * 2.4, 'rgba(255,60,130,0)', 'rgba(255,90,160,0.55)');
    blade(W, 'rgba(230,20,70,0)', 'rgba(255,60,110,0.95)');
    blade(W * 0.38, 'rgba(255,220,235,0)', 'rgba(255,255,255,1)');
    // tinh quang bốn cánh ở mũi kiếm
    ctx.rotate(t * 7); const R = 26 * s * (1 + 0.25 * Math.sin(t * 30));
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, R); rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(0.35, 'rgba(255,140,190,0.6)'); rg.addColorStop(1, 'rgba(255,80,150,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,250,0.9)';
    for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -2.2 * s); ctx.lineTo(R * 1.5, 0); ctx.lineTo(0, 2.2 * s); ctx.fill(); }
    ctx.restore();
  }
}

export function petalBurst(x, y, n = 12, spread = 260) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = spread * (0.4 + Math.random() * 0.6);
    fx.list.push({ kind: 'petal', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 60, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, t: 0, life: 0.7 + Math.random() * 0.5, col: PETAL[i % 3] });
  }
  fx.list.push({ kind: 'bloom', x, y, t: 0, life: 0.35 });
}
const PETAL = ['#ffb3cf', '#ff86b0', '#f6cfe6'];

export function clearLoops() { fx.list = fx.list.filter(f => !f.loop); }
export function updateFx(dt) {
  for (const f of fx.list) if (f.vx != null) { const dm = Math.pow(f.damp ?? 0.15, dt); f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= dm; f.vy = f.vy * dm + (f.g ?? 40) * dt; f.rot = (f.rot || 0) + (f.vr || 0) * dt; }
  fx.list = fx.list.filter(f => (f.t += dt) < f.life);
  // giới hạn số hạt/hiệu ứng cùng lúc (bỏ bớt hạt cũ nhất) để không tụt khung hình khi đánh nhau đông
  { const cap = globalThis.__lowGfx ? 220 : 480; if (fx.list.length > cap) { let drop = fx.list.length - cap; fx.list = fx.list.filter(f => !(drop > 0 && (f.kind === 'p' || f.kind === 'shard' || f.vx != null) && drop--)); } }
  fx.texts = fx.texts.filter(t => (t.t += dt) < 0.9 || (floatFree(t), false));
  fx.shake = Math.max(0, fx.shake - dt * 30);
}

export function drawFx(ctx, scaleAt) {
  const V0 = gfx.view;
  for (const f of fx.list) {
    if (f.t < 0) continue;
    if (V0 && f.kind !== 'sheet' && f.kind !== 'gather' && (f.x < V0[0] - 160 || f.x > V0[2] + 160 || f.y < V0[1] - 160 || f.y > V0[3] + 260)) continue;   // ngoài màn hình
    const k = f.t / f.life;
    ctx.save();
    // cảnh nội thất phóng to nhân vật theo chiều sâu: hiệu ứng phóng theo cùng tỉ lệ
    const sc = scaleAt && !f.world ? scaleAt(f.y + 60) / 0.85 : 1;
    if (sc !== 1 && sc > 0) { ctx.translate(f.x, f.y); ctx.scale(sc, sc); ctx.translate(-f.x, -f.y); }
    if (DRAW[f.kind]) { try { DRAW[f.kind](ctx, f, k); } catch (e) { f.t = f.life; } ctx.restore(); continue; }
    if (f.kind === 'ring') {
      ctx.strokeStyle = f.color; ctx.globalAlpha = 1 - k; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, 20 + k * 60, (20 + k * 60) * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (f.kind === 'spark') {
      ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fff3d6';
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + f.x; ctx.fillRect(f.x + Math.cos(a) * k * 40, f.y + Math.sin(a) * k * 40, 4, 4); }
    } else if (f.kind === 'impact') {
      // hiệu ứng trúng đòn của chuỗi quyền cước: xanh ngọc (quyền, cước) hoặc vàng kim (chưởng, phi cước)
      ctx.globalCompositeOperation = 'lighter';
      const col = f.col || (f.gold ? [255, 205, 110] : [120, 230, 255]), R = (f.big ? 70 : 44) * (0.5 + k);
      ctx.globalAlpha = 1 - k; ctx.drawImage(dot(typeof col === 'string' ? col.split(',').map(Number) : col, 'hit'), f.x - R, f.y - R, R * 2, R * 2); ctx.globalAlpha = 1;
      ctx.strokeStyle = `rgba(${col},${1 - k})`; ctx.lineWidth = 2.5;
      const n = f.big ? 14 : 9; ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (f.seed || 0), r0 = R * 0.35, r1 = R * (0.9 + (i % 3) * 0.25);
        ctx.moveTo(f.x + Math.cos(a) * r0, f.y + Math.sin(a) * r0 * 0.8); ctx.lineTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1 * 0.8);
      } ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, R * 0.8, f.ang - 1.1, f.ang + 1.1); ctx.stroke();
    } else if (f.kind === 'slash') {
      ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = '#ffe9f2'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rad, f.rad * 0.55, 0, f.ang - 1.0, f.ang + 1.0); ctx.stroke();
    } else if (f.kind === 'heal') {
      const im = assets.img.vfx_0; ctx.globalAlpha = 1 - k;
      ctx.drawImage(im, f.x - im.width * (0.6 + k) / 2, f.y - im.height * (0.6 + k) / 2, im.width * (0.6 + k), im.height * (0.6 + k));
    } else if (f.kind === 'petal') {
      ctx.globalAlpha = Math.min(1, (1 - k) * 1.4); ctx.fillStyle = f.col;
      ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
    } else if (f.kind === 'bloom') {
      ctx.globalCompositeOperation = 'lighter';
      const R = 30 + k * 70; ctx.globalAlpha = 0.9 * (1 - k); ctx.drawImage(dot([255, 175, 214], 'lin'), f.x - R, f.y - R, R * 2, R * 2);
    } else if (f.kind === 'charge') {
      ctx.globalCompositeOperation = 'lighter';
      const r = 26 * (1 - k) + 8;
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      g.addColorStop(0, 'rgba(255,240,250,0.95)'); g.addColorStop(1, 'rgba(255,120,190,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.fill();
    } else if (f.kind === 'mist') {
      const im = assets.img.vfx_17; ctx.globalAlpha = (1 - k) * 0.8;
      if (im) ctx.drawImage(im, f.x - im.width * 0.4, f.y - im.height * 0.5, im.width * 0.8, im.height * 0.8);
    }
    ctx.restore();
  }
  for (const t of fx.texts) {
    const k = t.t / 0.9, V = V0; if (V && (t.x < V[0] - 60 || t.x > V[2] + 60 || t.y < V[1] - 10 || t.y > V[3] + 60)) continue;
    // số sát thương: phông Baloo 2 đậm, nảy to lúc vừa hiện, viền tối cho dễ đọc — vẽ sẵn thành ảnh lúc hiện ra, mỗi khung chỉ dán
    ctx.globalAlpha = 1 - k * k; floatDraw(ctx, t, t.y - k * 40, 1 + 0.45 * Math.max(0, 1 - t.t / 0.12));
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}


// Đạn súng của lính liên bang (Càn Minh): đạn không bị cảnh giới áp chế
export class Bullet {
  constructor(x, y, ang, o) { Object.assign(this, { x, y, ang, speed: 720, life: 1.2, dmg: 12, owner: null }, o); }
  update(dt, targets) {
    this.age = (this.age || 0) + dt;
    this.x += Math.cos(this.ang) * this.speed * dt; this.y += Math.sin(this.ang) * this.speed * dt; this.life -= dt;
    for (const t of targets) {
      if (t.dead || t.hidden || (this.hitSet && this.hitSet.has(t))) continue;
      if (Math.hypot(t.x - this.x, t.y - 48 - this.y) < (t.r || 22) + (this.rad || 10)) {
        if (damage(t, this.dmg * (t.bulletMul ? t.bulletMul() : 1), this.owner, { projectile: true, ignoreRealm: true, stagger: 0.15, art: this.art })) { bus.emit('sfx', 'hurt'); fx.shake = Math.max(fx.shake, 4); }
        if (this.art) pfx(this.art, t.x, t.y - 40, { s: 0.7, speed: 1.8, delay: -0.25 });
        else { addFx('impact', this.x, this.y, { life: 0.18, ang: this.ang, col: [255, 210, 120] }); sparks(this.x, this.y, this.ang, [255, 210, 120], 6, 420); }
        if (!this.pierce) { this.life = 0; break; } this.hitSet = this.hitSet || new Set(); this.hitSet.add(t);
      }
    }
    return this.life > 0;
  }
  draw(ctx) {
    if (this.art && hasArt(this.art)) {
      // chiêu sóng khí của boss/NPC: lặp các khung giữa của ảnh Gemini, bay theo hướng bắn
      const m = PFX[this.art], im = assets.img['pfx/pfx_' + this.art], a0 = Math.floor(m.n * 0.3), a1 = Math.max(a0 + 1, Math.floor(m.n * 0.7));
      const i = a0 + Math.floor((this.age || 0) * m.fps) % (a1 - a0), s = this.artS || 0.8;
      const c = Math.cos(this.ang), flip = c < 0, rot = Math.atan2(Math.sin(this.ang) * 0.75, Math.abs(c)) * (flip ? -1 : 1);
      const bold = assets.img['pfx/pfx_' + this.art + '_b'], sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh;
      ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(rot); if (flip) ctx.scale(-1, 1); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      if (bold) { ctx.globalAlpha = FX_BOLD; ctx.drawImage(bold, sx, sy, m.fw, m.fh, -m.pivot[0] * s, -m.pivot[1] * s, m.fw * s, m.fh * s); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = FX_CORE; }
      else { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = FX_GLOW; }
      ctx.drawImage(im, sx, sy, m.fw, m.fh, -m.pivot[0] * s, -m.pivot[1] * s, m.fw * s, m.fh * s);
      ctx.restore(); return;
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,230,140,0.95)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(this.x - Math.cos(this.ang) * 34, this.y - Math.sin(this.ang) * 34); ctx.stroke();
    ctx.restore();
  }
}


// ===================== Hiệu ứng nâng cấp =====================
const TAU = Math.PI * 2, rr = (a, b) => a + Math.random() * (b - a);
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a))})`;
// ảnh hiệu ứng do Gemini vẽ trên nền đen (vẽ cộng sáng): fx_shield (chuông vàng), fx_nbc (2x2: sen lửa, phượng, ấn, tinh quang)
function tex(name, q) {
  const im = assets.img[name]; if (!im) return null;
  if (q == null) return [im, 0, 0, im.width, im.height];
  const w = im.width / 2, h = im.height / 2; return [im, (q % 2) * w, Math.floor(q / 2) * h, w, h];
}
function drawTex(ctx, t, x, y, w, h, alpha, rot = 0) {
  if (!t) return false;
  // Niết Bàn Chỉ (fx_nbc): vẽ kiểu screen và giảm độ đậm cho đỡ chói
  const nbc = t[0] === assets.img.fx_nbc;
  ctx.globalCompositeOperation = nbc ? 'screen' : 'lighter'; ctx.globalAlpha = alpha * (nbc ? NBC_DIM : 1);
  ctx.translate(x, y); if (rot) ctx.rotate(rot);
  ctx.drawImage(t[0], t[1], t[2], t[3], t[4], -w / 2, -h / 2, w, h); return true;
}

// hạt chung: dot / streak / ember
export function particle(x, y, o) { fx.list.push({ kind: 'p', x, y, t: o.delay ? -o.delay : 0, life: 0.5, size: 3, col: [255, 255, 255], ...o }); }
export function sparks(x, y, ang, col, n = 8, sp = 480, spread = 0.9) {
  for (let i = 0; i < n; i++) { const a = ang + rr(-spread, spread), v = sp * rr(0.45, 1); particle(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, g: 260, damp: 0.02, life: rr(0.18, 0.34), size: rr(1.6, 3), col, shape: 'streak' }); }
}
function dust(x, y, n = 6, col = [190, 170, 140]) {
  for (let i = 0; i < n; i++) { const a = rr(0, TAU); particle(x + Math.cos(a) * 14, y, { vx: Math.cos(a) * rr(60, 160), vy: Math.sin(a) * rr(20, 60) - 20, g: -10, damp: 0.08, life: rr(0.4, 0.7), size: rr(8, 14), col, shape: 'smoke' }); }
}

// màu và kiểu đòn đánh thường theo từng kẻ địch / NPC
const STYLES = {
  syn_duel: { col: [200, 150, 255], kind: 'palm' }, ttt_train: { col: [255, 150, 205], kind: 'palm' },
  lb_caitao: { col: [255, 96, 40], kind: 'heavy' }, lb_linh: { col: [255, 205, 130], kind: 'fist' },
  phanuy: { col: [255, 70, 80], kind: 'heavy' },
};
export function styleOf(e) {
  const d = e.d || {}; if (d.fx) return d.fx; if (STYLES[e.type]) return STYLES[e.type];
  if (d.boss) return { col: [255, 80, 80], kind: 'heavy' };
  const L = e.realmL ?? 0;
  return L >= 3 ? { col: [190, 120, 255], kind: 'palm' } : L >= 1 ? { col: [110, 200, 255], kind: 'palm' } : { col: [255, 190, 130], kind: 'fist' };
}
// tụ lực trước khi ra đòn (gọi một lần khi vào thế ra đòn)
export function windupFx(e, life) {
  const st = styleOf(e); fx.list.push({ kind: 'gather', x: e.x, y: e.y - 58 * (e.scale || 1), t: 0, life, col: st.col, R: st.kind === 'heavy' ? 70 : 46, ent: e });
}
// ra đòn: vệt trăng khuyết + bụi / sóng chấn tùy kiểu
export function strikeFx(e, hx, hy, ang, reach) {
  const st = styleOf(e), heavy = st.kind === 'heavy', R = (heavy ? 1.3 : 1) * Math.max(48, reach * 0.85);
  fx.list.push({ kind: 'crescent', x: hx - Math.cos(ang) * R * 0.45, y: hy - 44, t: 0, life: heavy ? 0.32 : 0.24, ang, R, w: heavy ? 30 : 20, col: st.col, flip: Math.random() < 0.5, world: true });
  if (st.kind === 'palm') fx.list.push({ kind: 'palmwave', x: hx + Math.cos(ang) * 10, y: hy - 44, t: 0, life: 0.3, ang, col: st.col, world: true });
  if (heavy) { fx.list.push({ kind: 'shock', x: hx, y: hy, t: 0, life: 0.45, col: st.col, R: reach * 1.2, world: true }); dust(hx, hy, 8); fx.shake = Math.max(fx.shake, 5); }
  else dust(e.x + Math.cos(ang) * 12, e.y, 3);
}
export function hitFx(target, ang, col) {
  const x = target.x, y = target.y - 52 * (target.scale || 1);
  addFx('impact', x, y, { life: 0.26, ang, col, big: true, seed: Math.random() * 6 });
  sparks(x, y, ang, col, 9, 520);
}

// Niết Bàn Chỉ: tinh quang đầu ngón tay → ấn lửa dưới chân → sen lửa nở → phượng hoàng lửa bay lên, tàn lửa tung bay
export function nbcBurst(x, y, o = {}) {
  const s = o.scale || 1, cy = y - 50 * s;
  fx.list.push({ kind: 'nbcStar', x: x + (o.dirX || 0) * 26, y: cy - 22, t: 0, life: 0.45, s });
  fx.list.push({ kind: 'nbcSeal', x, y: y + 6, t: -0.08, life: 1.35, s });
  fx.list.push({ kind: 'nbcLotus', x, y: cy, t: -0.18, life: 0.95, s });
  fx.list.push({ kind: 'nbcPhoenix', x, y: cy, t: -0.3, life: 1.05, s });
  for (let i = 0; i < 18; i++) {
    const a = rr(0, TAU), r = rr(10, 46) * s;
    particle(x + Math.cos(a) * r, y - rr(0, 90) * s, { delay: rr(0.1, 0.55), vx: rr(-40, 40), vy: rr(-200, -70), g: -60, damp: 0.4, life: rr(0.6, 1.2), size: rr(2, 4.5), col: [[255, 210, 110], [255, 140, 60], [255, 240, 200]][i % 3], shape: 'ember', wob: rr(0, 6) });
  }
}

// ---------------- các kiểu vẽ ----------------

// ---- hiệu ứng pixel art làm bằng pixelfx (sheet trong suốt, vẽ nearest-neighbour, cộng sáng) ----
// độ sáng hiệu ứng ảnh (giảm chói: vẽ kiểu screen thay vì cộng sáng, độ đậm 0,72)
export const FX_GLOW = 0.72;
// hiệu ứng chiêu thức bản đậm (ảnh *_b): độ đậm nét màu và độ rực lớp lõi
export const FX_BOLD = 1, FX_CORE = 0.35;
// ảnh hiệu ứng không phóng quá 3.5 lần cỡ gốc (to hơn sẽ nhòe, nhất là lúc tung tuyệt kĩ)
export const PFX_MAX_S = 3.5;
// Niết Bàn Chỉ dịu hơn các chiêu khác
export const NBC_DIM = 0.5;
const FX_DIM = { g_nbc: 0.5, g_nbc2: 0.5 };
export const PFX = {"slash": {"fw": 136, "fh": 104, "cols": 12, "n": 24, "fps": 30.0, "pivot": [44, 92]}, "dagger": {"fw": 148, "fh": 104, "cols": 12, "n": 30, "fps": 30.0, "pivot": [36, 86]}, "crit": {"fw": 216, "fh": 136, "cols": 12, "n": 28, "fps": 30.0, "pivot": [84, 106]}, "sigil": {"fw": 168, "fh": 128, "cols": 12, "n": 64, "fps": 15.0, "pivot": [84, 112]}, "dexp": {"fw": 280, "fh": 248, "cols": 12, "n": 58, "fps": 15.0, "pivot": [140, 206]}, "whip": {"fw": 192, "fh": 80, "cols": 12, "n": 27, "fps": 30.0, "pivot": [30, 68]}, "snow": {"fw": 140, "fh": 120, "cols": 12, "n": 49, "fps": 15.0, "pivot": [70, 106]}, "g_quyen": {"fw": 220, "fh": 214, "cols": 8, "n": 16, "fps": 24.0, "pivot": [110, 107]}, "g_cuoc": {"fw": 220, "fh": 211, "cols": 8, "n": 16, "fps": 24.0, "pivot": [110, 105]}, "g_chuong": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 22.0, "pivot": [110, 110]}, "g_kiem_on": {"fw": 220, "fh": 110, "cols": 4, "n": 4, "fps": 24.0, "pivot": [17, 55]}, "g_kiem_fly": {"fw": 220, "fh": 154, "cols": 6, "n": 6, "fps": 20.0, "pivot": [17, 77]}, "g_kiem_hit": {"fw": 220, "fh": 200, "cols": 6, "n": 6, "fps": 22.0, "pivot": [110, 100]}, "g_nbc": {"fw": 193, "fh": 220, "cols": 8, "n": 16, "fps": 14.0, "pivot": [96, 110]}, "g_dash": {"fw": 220, "fh": 112, "cols": 8, "n": 16, "fps": 24.0, "pivot": [17, 56]}, "g_shield": {"fw": 220, "fh": 216, "cols": 8, "n": 16, "fps": 16.0, "pivot": [110, 108]}, "g_tmcl": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 16.0, "pivot": [110, 110]}, "g_slash": {"fw": 220, "fh": 215, "cols": 8, "n": 16, "fps": 24.0, "pivot": [110, 107]}, "g_heavy": {"fw": 220, "fh": 174, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 87]}, "g_fire": {"fw": 220, "fh": 192, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 96]}, "g_ice": {"fw": 220, "fh": 207, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 103]}, "g_tim": {"fw": 220, "fh": 196, "cols": 8, "n": 16, "fps": 22.0, "pivot": [110, 98]}, "g_huyet": {"fw": 220, "fh": 194, "cols": 8, "n": 16, "fps": 24.0, "pivot": [110, 97]}, "g_rong": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 18.0, "pivot": [110, 110]}, "g_doc": {"fw": 220, "fh": 179, "cols": 8, "n": 16, "fps": 16.0, "pivot": [110, 89]}, "rock": {"fw": 260, "fh": 198, "cols": 4, "n": 4, "fps": 20, "pivot": [130, 182], "add": false}, "g_bangthu": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 22.0, "pivot": [110, 110]}, "g_bathoai": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 16.0, "pivot": [110, 202]}, "g_hainap": {"fw": 220, "fh": 195, "cols": 8, "n": 16, "fps": 18.0, "pivot": [110, 97]}, "g_hgkc3": {"fw": 220, "fh": 185, "cols": 8, "n": 16, "fps": 22.0, "pivot": [17, 92]}, "g_luyenma": {"fw": 220, "fh": 178, "cols": 8, "n": 16, "fps": 22.0, "pivot": [110, 89]}, "g_madiem": {"fw": 220, "fh": 199, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 99]}, "g_nbc2": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 14.0, "pivot": [110, 110]}, "g_thaicuc": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 18.0, "pivot": [110, 110]}, "g_tmcl2": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 16.0, "pivot": [110, 202]}, "g_tqt2": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 18.0, "pivot": [110, 110]}, "campfire": {"fw": 128, "fh": 128, "cols": 10, "n": 90, "fps": 30.0, "pivot": [64, 112], "add": false}, "portal": {"fw": 152, "fh": 116, "cols": 8, "n": 72, "fps": 30.0, "pivot": [76, 106], "add": false}, "portal_open": {"fw": 208, "fh": 150, "cols": 10, "n": 115, "fps": 30.0, "pivot": [104, 122], "add": false}, "u_lamphong": {"fw": 202, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [101, 202]}, "u_chanchan": {"fw": 196, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [98, 202]}, "u_ungvo": {"fw": 195, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [97, 202]}, "u_thienngu": {"fw": 220, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [110, 202]}, "u_lieuthanhmi": {"fw": 215, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [107, 202]}, "u_milanh": {"fw": 208, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [104, 202]}, "u_banggia": {"fw": 195, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [97, 202]}, "u_dct": {"fw": 211, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [105, 202]}, "u_ltt": {"fw": 209, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [104, 202]}, "u_thophi": {"fw": 212, "fh": 220, "cols": 8, "n": 8, "fps": 12.0, "pivot": [106, 202]}, "khd": {"fw": 220, "fh": 133, "cols": 8, "n": 16, "fps": 20.0, "pivot": [17, 66]}, "bhdl": {"fw": 220, "fh": 212, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 106]}, "hgkc2": {"fw": 220, "fh": 132, "cols": 8, "n": 16, "fps": 20.0, "pivot": [17, 66]}, "huyetdon": {"fw": 220, "fh": 204, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 102]}, "kientamma": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 110]}, "lucduc": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 110]}, "tamtai": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 110]}, "thanhnhi": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 20.0, "pivot": [110, 110]}, "xaanh": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20.0, "pivot": [13, 85]}, "huyetmi": {"fw": 170, "fh": 153, "cols": 8, "n": 16, "fps": 20.0, "pivot": [13, 76]}, "ngulong": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20.0, "pivot": [13, 85]}, "hoalien": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20.0, "pivot": [85, 85]}, "hanbang": {"fw": 170, "fh": 167, "cols": 8, "n": 16, "fps": 20.0, "pivot": [13, 83]}, "hoangdinh": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20.0, "pivot": [85, 156]}, "madiem": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20.0, "pivot": [13, 85]}, "cuclacchi": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20.0, "pivot": [13, 85]}, "bachquy": {"fw": 169, "fh": 167, "cols": 8, "n": 16, "fps": 20.0, "pivot": [84, 83]}, "votuong": {"fw": 168, "fh": 170, "cols": 8, "n": 16, "fps": 20.0, "pivot": [84, 85]}, "thuongthang": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20.0, "pivot": [13, 85]}, "lucduchh": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20.0, "pivot": [85, 85]}, "bacdau": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 18.0, "pivot": [85, 156]}, "tqcs": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 18.0, "pivot": [85, 85]}, "phuonghoang": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 18.0, "pivot": [85, 156]}, "botat": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 18.0, "pivot": [85, 156]}, "thienloi": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20, "pivot": [85, 156]}, "kiemvu": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20, "pivot": [85, 156]}, "huyetlien": {"fw": 170, "fh": 168, "cols": 8, "n": 16, "fps": 20, "pivot": [85, 154]}, "dialiet": {"fw": 170, "fh": 160, "cols": 8, "n": 16, "fps": 20, "pivot": [85, 147]}, "phongquyen": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20, "pivot": [85, 156]}, "nguyetnha": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20, "pivot": [85, 85]}, "thaicuc": {"fw": 170, "fh": 139, "cols": 8, "n": 16, "fps": 20, "pivot": [85, 69]}, "hoalong": {"fw": 170, "fh": 167, "cols": 8, "n": 16, "fps": 20, "pivot": [13, 83]}, "docvu": {"fw": 168, "fh": 165, "cols": 8, "n": 16, "fps": 20, "pivot": [84, 82]}, "tinhlac": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20, "pivot": [85, 156]}, "quytrao": {"fw": 160, "fh": 153, "cols": 8, "n": 16, "fps": 20, "pivot": [80, 76]}, "bangthuong": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20, "pivot": [13, 85]}, "loiquyen": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20, "pivot": [13, 85]}, "hacdiem": {"fw": 149, "fh": 170, "cols": 8, "n": 16, "fps": 20, "pivot": [74, 156]}, "kimchung": {"fw": 170, "fh": 170, "cols": 8, "n": 16, "fps": 20, "pivot": [85, 156]}, "daotrung": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 20, "pivot": [110, 110]}, "daotran": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 20, "pivot": [110, 110]}, "daophu": {"fw": 220, "fh": 218, "cols": 8, "n": 16, "fps": 20, "pivot": [110, 109]}, "daothu": {"fw": 220, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [110, 128]}, "tc_quyen": {"fw": 220, "fh": 220, "cols": 8, "n": 16, "fps": 20, "pivot": [17, 110]}, "tc_kiem": {"fw": 220, "fh": 203, "cols": 8, "n": 16, "fps": 20, "pivot": [110, 101]}, "tc_xoay": {"fw": 220, "fh": 172, "cols": 8, "n": 16, "fps": 20, "pivot": [110, 86]}, "mv_tt_kimthan": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "mv_ds_vandoc": {"fw": 140, "fh": 115, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 57]}, "mv_ds_docxa": {"fw": 139, "fh": 115, "cols": 8, "n": 16, "fps": 20, "pivot": [69, 57]}, "mv_ph_phatquang": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "mv_ph_dainhat": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "mv_ht_phuonghoang": {"fw": 135, "fh": 126, "cols": 8, "n": 16, "fps": 20, "pivot": [10, 63]}, "mv_ht_hoalien": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "mv_kk_phitien": {"fw": 140, "fh": 107, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 53]}, "mv_kk_kiemtran": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "mv_mt_huyethai": {"fw": 140, "fh": 120, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 60]}, "mv_mt_maquy": {"fw": 140, "fh": 136, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 68]}, "mv_pt_tinhthan": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "mv_pt_phuchu": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "mv_bt_tuyettran": {"fw": 140, "fh": 132, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 66]}, "mv_bt_thiencham": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "mv_lt_loibao": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "mv_lt_loixa": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "mv_pg_cuongphong": {"fw": 132, "fh": 135, "cols": 8, "n": 16, "fps": 20, "pivot": [66, 124]}, "mv_tt_liedia": {"fw": 140, "fh": 105, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 52]}, "mv_pg_phongnhan": {"fw": 134, "fh": 121, "cols": 8, "n": 16, "fps": 20, "pivot": [10, 60]}, "q_thaicuc_h": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "q_thaicuc_f": {"fw": 140, "fh": 132, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 66]}, "q_loiquyen_f": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "q_liethoa_h": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "q_liethoa_f": {"fw": 140, "fh": 122, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 61]}, "q_hanbang_h": {"fw": 140, "fh": 135, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 67]}, "q_hanbang_f": {"fw": 140, "fh": 128, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 64]}, "q_baquai_h": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "q_baquai_f": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "q_loiquyen_h": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "q_phongthan_h": {"fw": 136, "fh": 130, "cols": 8, "n": 16, "fps": 20, "pivot": [10, 65]}, "q_phongthan_f": {"fw": 140, "fh": 138, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 69]}, "q_huyetsat_h": {"fw": 131, "fh": 121, "cols": 8, "n": 16, "fps": 20, "pivot": [10, 60]}, "q_huyetsat_f": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "pt_olt": {"fw": 222, "fh": 240, "cols": 8, "n": 16, "fps": 20, "pivot": [111, 220]}, "sk_olt2": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "sk_dhn2": {"fw": 140, "fh": 135, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 124]}, "pt_dhn": {"fw": 240, "fh": 224, "cols": 8, "n": 16, "fps": 20, "pivot": [120, 206]}, "pt_dht": {"fw": 221, "fh": 240, "cols": 8, "n": 16, "fps": 20, "pivot": [110, 220]}, "pt_ltt": {"fw": 226, "fh": 240, "cols": 4, "n": 4, "fps": 20, "pivot": [113, 220]}, "sk_dht2": {"fw": 140, "fh": 131, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 120]}, "sk_dhn_nb": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "sk_phaam": {"fw": 140, "fh": 129, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 118]}, "pt_cvd": {"fw": 260, "fh": 260, "cols": 4, "n": 4, "fps": 20, "pivot": [130, 239]}, "sk_cvd_tt": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "sk_cvd_pq": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "ptl01": {"fw": 461, "fh": 487, "cols": 1, "n": 1, "fps": 20, "pivot": [230, 448]}, "ptl02": {"fw": 439, "fh": 439, "cols": 1, "n": 1, "fps": 20, "pivot": [219, 403]}, "ptl03": {"fw": 477, "fh": 486, "cols": 1, "n": 1, "fps": 20, "pivot": [238, 447]}, "ptl04": {"fw": 439, "fh": 464, "cols": 1, "n": 1, "fps": 20, "pivot": [219, 426]}, "ptl05": {"fw": 388, "fh": 519, "cols": 1, "n": 1, "fps": 20, "pivot": [194, 477]}, "ptl06": {"fw": 485, "fh": 499, "cols": 1, "n": 1, "fps": 20, "pivot": [242, 459]}, "ptl07": {"fw": 481, "fh": 459, "cols": 1, "n": 1, "fps": 20, "pivot": [240, 422]}, "ptl08": {"fw": 408, "fh": 516, "cols": 1, "n": 1, "fps": 20, "pivot": [204, 474]}, "ptl09": {"fw": 474, "fh": 511, "cols": 1, "n": 1, "fps": 20, "pivot": [237, 470]}, "ptl10": {"fw": 377, "fh": 533, "cols": 1, "n": 1, "fps": 20, "pivot": [188, 490]}, "ptl11": {"fw": 500, "fh": 559, "cols": 1, "n": 1, "fps": 20, "pivot": [250, 514]}, "ptl12": {"fw": 439, "fh": 500, "cols": 1, "n": 1, "fps": 20, "pivot": [219, 460]}, "ptl13": {"fw": 473, "fh": 544, "cols": 1, "n": 1, "fps": 20, "pivot": [236, 500]}, "ptl14": {"fw": 480, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [240, 515]}, "ptl15": {"fw": 476, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [238, 515]}, "ptl16": {"fw": 479, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [239, 515]}, "ptl17": {"fw": 540, "fh": 554, "cols": 1, "n": 1, "fps": 20, "pivot": [270, 509]}, "ptl18": {"fw": 450, "fh": 526, "cols": 1, "n": 1, "fps": 20, "pivot": [225, 483]}, "ptl19": {"fw": 510, "fh": 541, "cols": 1, "n": 1, "fps": 20, "pivot": [255, 497]}, "ptl20": {"fw": 516, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [258, 515]}, "ptl21": {"fw": 512, "fh": 537, "cols": 1, "n": 1, "fps": 20, "pivot": [256, 494]}, "ptl22": {"fw": 401, "fh": 547, "cols": 1, "n": 1, "fps": 20, "pivot": [200, 503]}, "ptl23": {"fw": 534, "fh": 546, "cols": 1, "n": 1, "fps": 20, "pivot": [267, 502]}, "ptl24": {"fw": 497, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [248, 515]}, "ptl25": {"fw": 505, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [252, 515]}, "ptl26": {"fw": 451, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [225, 515]}, "ptl27": {"fw": 534, "fh": 522, "cols": 1, "n": 1, "fps": 20, "pivot": [267, 480]}, "ptl28": {"fw": 490, "fh": 501, "cols": 1, "n": 1, "fps": 20, "pivot": [245, 460]}, "ptl29": {"fw": 486, "fh": 517, "cols": 1, "n": 1, "fps": 20, "pivot": [243, 475]}, "ptl30": {"fw": 498, "fh": 523, "cols": 1, "n": 1, "fps": 20, "pivot": [249, 481]}, "ptl31": {"fw": 480, "fh": 528, "cols": 1, "n": 1, "fps": 20, "pivot": [240, 485]}, "ptl32": {"fw": 499, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [249, 515]}, "sk_cvd_ct": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "sk_cvd_kiem": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "ptl33": {"fw": 473, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [236, 515]}, "ptl34": {"fw": 504, "fh": 528, "cols": 1, "n": 1, "fps": 20, "pivot": [252, 485]}, "ptl35": {"fw": 540, "fh": 534, "cols": 1, "n": 1, "fps": 20, "pivot": [270, 491]}, "ptl36": {"fw": 470, "fh": 520, "cols": 1, "n": 1, "fps": 20, "pivot": [235, 478]}, "ptl37": {"fw": 485, "fh": 547, "cols": 1, "n": 1, "fps": 20, "pivot": [242, 503]}, "ptl38": {"fw": 480, "fh": 538, "cols": 1, "n": 1, "fps": 20, "pivot": [240, 494]}, "ptl39": {"fw": 484, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [242, 515]}, "ptl40": {"fw": 440, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [220, 515]}, "ptl41": {"fw": 431, "fh": 551, "cols": 1, "n": 1, "fps": 20, "pivot": [215, 506]}, "ptl42": {"fw": 524, "fh": 535, "cols": 1, "n": 1, "fps": 20, "pivot": [262, 492]}, "ptl43": {"fw": 520, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [260, 515]}, "ptl44": {"fw": 479, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [239, 515]}, "ptl45": {"fw": 517, "fh": 538, "cols": 1, "n": 1, "fps": 20, "pivot": [258, 494]}, "ptl46": {"fw": 497, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [248, 515]}, "ptl47": {"fw": 504, "fh": 548, "cols": 1, "n": 1, "fps": 20, "pivot": [252, 504]}, "ptl48": {"fw": 540, "fh": 554, "cols": 1, "n": 1, "fps": 20, "pivot": [270, 509]}, "ptl49": {"fw": 465, "fh": 535, "cols": 1, "n": 1, "fps": 20, "pivot": [232, 492]}, "ptl50": {"fw": 460, "fh": 512, "cols": 1, "n": 1, "fps": 20, "pivot": [230, 471]}, "ptl51": {"fw": 513, "fh": 506, "cols": 1, "n": 1, "fps": 20, "pivot": [256, 465]}, "ptl52": {"fw": 476, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [238, 515]}, "ptl53": {"fw": 509, "fh": 549, "cols": 1, "n": 1, "fps": 20, "pivot": [254, 505]}, "ptl54": {"fw": 497, "fh": 528, "cols": 1, "n": 1, "fps": 20, "pivot": [248, 485]}, "ptl55": {"fw": 516, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [258, 515]}, "ptl56": {"fw": 496, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [248, 515]}, "ptc01": {"fw": 476, "fh": 539, "cols": 1, "n": 1, "fps": 20, "pivot": [238, 495]}, "pt_mt": {"fw": 672, "fh": 768, "cols": 1, "n": 1, "fps": 20, "pivot": [336, 706]}, "pt_tdu": {"fw": 528, "fh": 720, "cols": 1, "n": 1, "fps": 20, "pivot": [264, 662]}, "ptc02": {"fw": 473, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [236, 515]}, "ptc03": {"fw": 486, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [243, 515]}, "ptc04": {"fw": 478, "fh": 544, "cols": 1, "n": 1, "fps": 20, "pivot": [239, 500]}, "ptc05": {"fw": 456, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [228, 515]}, "ptc06": {"fw": 481, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [240, 515]}, "ptc07": {"fw": 481, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [240, 515]}, "ptc08": {"fw": 489, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [244, 515]}, "ptc09": {"fw": 464, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [232, 515]}, "ptc10": {"fw": 485, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [242, 515]}, "ptc11": {"fw": 470, "fh": 553, "cols": 1, "n": 1, "fps": 20, "pivot": [235, 508]}, "ptc12": {"fw": 425, "fh": 531, "cols": 1, "n": 1, "fps": 20, "pivot": [212, 488]}, "ptc13": {"fw": 454, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [227, 515]}, "ptc14": {"fw": 410, "fh": 558, "cols": 1, "n": 1, "fps": 20, "pivot": [205, 513]}, "ptc15": {"fw": 473, "fh": 558, "cols": 1, "n": 1, "fps": 20, "pivot": [236, 513]}, "ptc16": {"fw": 504, "fh": 547, "cols": 1, "n": 1, "fps": 20, "pivot": [252, 503]}, "ptc17": {"fw": 460, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [230, 515]}, "ptc18": {"fw": 456, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [228, 515]}, "ptc19": {"fw": 504, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [252, 515]}, "ptc20": {"fw": 499, "fh": 526, "cols": 1, "n": 1, "fps": 20, "pivot": [249, 483]}, "ptc21": {"fw": 454, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [227, 515]}, "ptc22": {"fw": 491, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [245, 515]}, "ptc23": {"fw": 478, "fh": 553, "cols": 1, "n": 1, "fps": 20, "pivot": [239, 508]}, "ptc24": {"fw": 481, "fh": 552, "cols": 1, "n": 1, "fps": 20, "pivot": [240, 507]}, "ptc25": {"fw": 482, "fh": 525, "cols": 1, "n": 1, "fps": 20, "pivot": [241, 483]}, "ptc26": {"fw": 475, "fh": 553, "cols": 1, "n": 1, "fps": 20, "pivot": [237, 508]}, "ptc27": {"fw": 461, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [230, 515]}, "ptc28": {"fw": 496, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [248, 515]}, "ptc29": {"fw": 470, "fh": 559, "cols": 1, "n": 1, "fps": 20, "pivot": [235, 514]}, "ptc30": {"fw": 443, "fh": 551, "cols": 1, "n": 1, "fps": 20, "pivot": [221, 506]}, "ptc31": {"fw": 493, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [246, 515]}, "ptc32": {"fw": 488, "fh": 560, "cols": 1, "n": 1, "fps": 20, "pivot": [244, 515]}, "pt_td": {"fw": 436, "fh": 620, "cols": 1, "n": 1, "fps": 20, "pivot": [218, 570]}, "pt_nks": {"fw": 413, "fh": 620, "cols": 1, "n": 1, "fps": 20, "pivot": [206, 585]}, "pt_ttt": {"fw": 468, "fh": 620, "cols": 1, "n": 1, "fps": 20, "pivot": [234, 570]}, "pt_cvd2": {"fw": 442, "fh": 620, "cols": 1, "n": 1, "fps": 20, "pivot": [221, 570]}, "pt_cvd3": {"fw": 463, "fh": 620, "cols": 1, "n": 1, "fps": 20, "pivot": [231, 570]}, "pt_htm": {"fw": 443, "fh": 620, "cols": 1, "n": 1, "fps": 20, "pivot": [221, 570]}, "pt_kd": {"fw": 388, "fh": 620, "cols": 1, "n": 1, "fps": 20, "pivot": [194, 570]}, "lp_matu": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "lp_kiemkhach": {"fw": 127, "fh": 127, "cols": 8, "n": 16, "fps": 20, "pivot": [63, 63]}, "cr_thi": {"fw": 123, "fh": 117, "cols": 8, "n": 16, "fps": 20, "pivot": [61, 58]}, "cr_tran": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "lp_phaptu": {"fw": 140, "fh": 139, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 69]}, "lp_bangtu": {"fw": 140, "fh": 126, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 63]}, "cr_dan": {"fw": 115, "fh": 133, "cols": 8, "n": 16, "fps": 20, "pivot": [57, 66]}, "lp_thetu": {"fw": 140, "fh": 114, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 57]}, "lp_docsu": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "lp_loitu": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "lp_phongtu": {"fw": 127, "fh": 126, "cols": 8, "n": 16, "fps": 20, "pivot": [63, 63]}, "cr_phu": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "cr_kiem": {"fw": 140, "fh": 133, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 66]}, "cr_huyet": {"fw": 140, "fh": 127, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 63]}, "cr_co_van": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "sd_huyetsat": {"fw": 269, "fh": 228, "cols": 8, "n": 16, "fps": 20, "pivot": [21, 114]}, "sd_thanhtam": {"fw": 290, "fh": 245, "cols": 8, "n": 16, "fps": 20, "pivot": [145, 122]}, "sd_cuuduong": {"fw": 290, "fh": 290, "cols": 8, "n": 16, "fps": 20, "pivot": [145, 145]}, "cr_co": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "cr_hon": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "cr_thu": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "sd_hapthu": {"fw": 300, "fh": 300, "cols": 8, "n": 16, "fps": 20, "pivot": [150, 150]}, "sd_phonglong": {"fw": 283, "fh": 226, "cols": 8, "n": 16, "fps": 20, "pivot": [22, 113]}, "sd_thienla": {"fw": 275, "fh": 193, "cols": 8, "n": 16, "fps": 20, "pivot": [137, 96]}, "lp_amduong": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "lp_hoatu": {"fw": 139, "fh": 136, "cols": 8, "n": 16, "fps": 20, "pivot": [69, 68]}, "lp_phattu": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "sd_luutinh": {"fw": 279, "fh": 253, "cols": 8, "n": 16, "fps": 20, "pivot": [22, 126]}, "sd_thanhanh": {"fw": 281, "fh": 269, "cols": 8, "n": 16, "fps": 20, "pivot": [140, 134]}, "sd_loiquang": {"fw": 136, "fh": 128, "cols": 8, "n": 16, "fps": 20, "pivot": [68, 64]}, "w_kiem_h": {"fw": 139, "fh": 117, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 58]}, "w_cung_h": {"fw": 131, "fh": 77, "cols": 8, "n": 16, "fps": 20, "pivot": [10, 38]}, "w_cung_f": {"fw": 300, "fh": 292, "cols": 8, "n": 16, "fps": 20, "pivot": [150, 268]}, "w_kiem_f": {"fw": 300, "fh": 300, "cols": 8, "n": 16, "fps": 20, "pivot": [150, 150]}, "w_dao_h": {"fw": 135, "fh": 122, "cols": 8, "n": 16, "fps": 20, "pivot": [10, 61]}, "w_phien_h": {"fw": 140, "fh": 103, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 51]}, "w_tien_h": {"fw": 140, "fh": 118, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 59]}, "w_con_h": {"fw": 140, "fh": 133, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 66]}, "w_trao_h": {"fw": 140, "fh": 101, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 50]}, "w_phien_f": {"fw": 290, "fh": 290, "cols": 8, "n": 16, "fps": 20, "pivot": [145, 145]}, "w_tien_f": {"fw": 275, "fh": 272, "cols": 8, "n": 16, "fps": 20, "pivot": [137, 136]}, "w_con_f": {"fw": 274, "fh": 256, "cols": 8, "n": 16, "fps": 20, "pivot": [137, 235]}, "w_trao_f": {"fw": 275, "fh": 264, "cols": 8, "n": 16, "fps": 20, "pivot": [137, 132]}, "w_dao_f": {"fw": 300, "fh": 300, "cols": 8, "n": 16, "fps": 20, "pivot": [150, 276]}, "w_chuy_h": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "w_cam_h": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "w_thuong_h": {"fw": 137, "fh": 94, "cols": 8, "n": 16, "fps": 20, "pivot": [10, 47]}, "w_thuong_f": {"fw": 300, "fh": 213, "cols": 8, "n": 16, "fps": 20, "pivot": [24, 106]}, "w_chuy_f": {"fw": 300, "fh": 236, "cols": 8, "n": 16, "fps": 20, "pivot": [150, 217]}, "w_cam_f": {"fw": 286, "fh": 291, "cols": 8, "n": 16, "fps": 20, "pivot": [143, 145]}, "c_lahan": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "c_amloi": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 70]}, "c_vankiemam": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "c_hoarong": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "c_giangtu": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "c_hungbi": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 128]}, "c_tamcau": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "c_phattien": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "c_ngaquy": {"fw": 140, "fh": 105, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 52]}, "c_hongquang": {"fw": 140, "fh": 96, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 48]}, "c_khuynhthanh": {"fw": 140, "fh": 138, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 69]}, "c_phantu": {"fw": 140, "fh": 139, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 69]}, "c_baoluan": {"fw": 140, "fh": 140, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 70]}, "c_thienkinh": {"fw": 140, "fh": 114, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 57]}, "c_kiemlinh": {"fw": 140, "fh": 137, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 68]}, "c_lilong": {"fw": 140, "fh": 117, "cols": 8, "n": 16, "fps": 20, "pivot": [11, 58]}, "c_hgfly": {"fw": 137, "fh": 66, "cols": 8, "n": 16, "fps": 20, "pivot": [68, 33]}, "c_hgmang": {"fw": 140, "fh": 91, "cols": 8, "n": 14, "fps": 20, "pivot": [11, 45]}, "ts_ychi": {"fw": 130, "fh": 140, "cols": 8, "n": 15, "fps": 20, "pivot": [65, 70]}, "ts_tuyetcanh": {"fw": 140, "fh": 136, "cols": 8, "n": 14, "fps": 20, "pivot": [70, 68]}, "c_hgbloom": {"fw": 140, "fh": 140, "cols": 8, "n": 15, "fps": 20, "pivot": [70, 70]}, "ts_kinhthe": {"fw": 140, "fh": 114, "cols": 8, "n": 16, "fps": 20, "pivot": [70, 57]}};
export function pfx(name, x, y, o = {}) {
  const m = PFX[name];
  // ảnh Gemini chưa có thì dùng hiệu ứng dự phòng (o.fb)
  if (!m || !assets.img['pfx/pfx_' + name]) { if (o.fb) pfx(o.fb, x, y, { ...o, fb: null, s: o.fbS ?? o.s }); return; }
  if (globalThis.__fxOn && !o.loop) globalThis.__fxTap('pfx', [name, x, y, o]);
  const f = { kind: 'sheet', name, x, y, t: -(o.delay || 0), life: o.loop ? Infinity : m.n / m.fps / (o.speed || 1), loop: !!o.loop, speed: o.speed || 1, s: Math.min(o.s || 2, PFX_MAX_S), flip: !!o.flip, rot: o.rot || 0, add: o.add ?? m.add !== false, alpha: o.alpha ?? 1, scene: o.scene, pixel: m.add === false && !m.smooth, world: !!o.world };
  fx.list.push(f); return f;
}
// HIỆU ỨNG RIÊNG CỦA NGỤY KHI SƯƠNG (người dùng vẽ bằng Gemini, 4×4 khung, nền đen vẽ cộng sáng)
Object.assign(PFX, {
  nks_ult: { fw: 512, fh: 512, cols: 4, n: 16, fps: 14, pivot: [256, 444] },        // Tịch Tử Kiếm Quyết · Đạo Yên Vạn Pháp Kiếp: kiếm trời giáng (độ phân giải đầy đủ, không mờ)
  nks_tt: { fw: 256, fh: 256, cols: 4, n: 16, fps: 16, pivot: [128, 222] },         // bản nhỏ của nks_ult (có thêm lớp thân kiếm đặc) cho chiêu Online
  nks_vankiem: { fw: 512, fh: 512, cols: 4, n: 16, fps: 13, pivot: [256, 256] },    // Vạn Kiếm Quy Tông: vạn kiếm xoáy về một mối rồi nổ thành vòng kiếm
  nks_kiemlac: { fw: 384, fh: 384, cols: 4, n: 16, fps: 15, pivot: [192, 333] },
  nks_kiemkhi: { fw: 384, fh: 384, cols: 4, n: 16, fps: 16, pivot: [232, 192], fly: [3, 12], k: 1.55 },   // Vấn Đạo Kiếm Khí (Gemini vẽ lại): trăng lưỡi liềm huyết sắc có bóng kiếm    // Huyết Kiếm Lạc: chém vòng rồi cắm kiếm nổ đất
  nks_kiemtran: { fw: 256, fh: 256, cols: 4, n: 16, fps: 16, pivot: [128, 200] },   // Kiếm Trận: chém chữ thập, vạn kiếm tỏa ra
  nks_slash: { fw: 256, fh: 256, cols: 4, n: 4, fps: 18, pivot: [128, 128] },       // đánh thường: 4 khung chém đầu của sheet kiếm trận
});
// HÀO QUANG KIẾM KHÍ của Ngụy Khi Sương: phi kiếm huyết sắc xoay quanh thân + huyết khí bốc lên.
// side 'back' vẽ nửa sau (trước thân), 'front' nửa trước (sau thân)
export function drawSwordAura(ctx, a, side, k = 1) {
  const im = assets.img.nks_sword; if (!im || a.hidden || a.dead) return;
  const t = performance.now() / 1000, s = (a.scale || 1) * (a.dk || 1), n = 6, rx = 62 * s, ry = 20 * s, cy = a.y - 46 * s;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (side === 'back') {
    const g = ctx.createRadialGradient(a.x, cy, 4, a.x, cy, 95 * s); g.addColorStop(0, `rgba(255,40,60,${0.18 * k})`); g.addColorStop(1, 'rgba(255,20,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(a.x, cy, 95 * s, 70 * s, 0, 0, 7); ctx.fill();
    // vệt huyết khí bốc lên
    for (let i = 0; i < 5; i++) { const ph = (t * 0.7 + i / 5) % 1, x = a.x + Math.sin(i * 2.3 + t) * 30 * s, y = a.y - ph * 120 * s;
      ctx.strokeStyle = `rgba(255,${60 + 60 * (1 - ph)},80,${0.5 * (1 - ph) * k})`; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(t * 3 + i) * 4, y - 18 * s); ctx.stroke(); }
  }
  // kiếm bay: vẽ thường (đục, nét) trước, rồi một lớp cộng sáng mỏng cho viền đỏ phát quang; ảnh gốc độ phân giải cao, thu nhỏ nên rõ nét
  for (const pass of [0, 1]) {
    ctx.globalCompositeOperation = pass ? 'lighter' : 'source-over';
    for (let i = 0; i < n; i++) {
      const ang = t * 1.1 + i * Math.PI * 2 / n, sn = Math.sin(ang); if ((side === 'back') !== (sn < 0)) continue;
      const x = a.x + Math.cos(ang) * rx, y = cy + sn * ry - 6 * s * Math.sin(t * 2 + i), h = 76 * s * (1 + 0.16 * sn), w = h * im.width / im.height;
      ctx.globalAlpha = (pass ? 0.35 : 0.8 + 0.2 * (sn + 1) / 2) * k;
      ctx.drawImage(im, Math.round(x - w / 2), Math.round(y - h * 0.55), w, h);
    }
  }
  ctx.restore();
}
export const hasSwordAura = a => !!a && ((a.isPlayer && a.heroId === 'nguykhisuong') || (a.d && a.d.char === 'nguykhisuong') || (a.def && a.def.id === 'nguykhisuong'));
// BẢN MÀU ĐỎ của một số hiệu ứng (kiếm khí xanh → huyết kiếm): dựng lúc tải từ ảnh gốc, tên thêm hậu tố _r
export const RED_ARTS = ['kiemvu', 'w_kiem_h', 'w_kiem_f', 'c_vankiemam', 'g_dash', 'c_kiemlinh', 'nguyetnha', 'g_kiem_fly', 'g_kiem_hit'];
for (const n of RED_ARTS) if (PFX[n]) PFX[n + '_r'] = { ...PFX[n] };
export function makeRedArts() {
  // bí danh dùng chung một ảnh: nếu ảnh gốc chưa cắt thì chỉ tạo khi được gọi tới (không ép cắt sớm)
  const alias = (to, from) => { const v = assets.real(from); if (v) assets.img[to] = v; else if (Object.getOwnPropertyDescriptor(assets.img, from)) { delete assets.img[to]; assets.stub(to, () => assets.img[from]); } };
  if (!assets.real('pfx/pfx_nks_slash')) alias('pfx/pfx_nks_slash', 'pfx/pfx_nks_kiemtran');   // nét chém thường có tệp riêng nhỏ; chưa có thì lấy tạm từ tờ kiếm trận
  // hiệu ứng của Ngụy Khi Sương đã có kênh trong suốt: lớp thường (rõ nét) + lớp cộng sáng (phát quang) dùng chung một ảnh
  for (const n of ['nks_ult', 'nks_vankiem', 'nks_kiemlac', 'nks_kiemtran', 'nks_slash', 'nks_kiemkhi']) alias('pfx/pfx_' + n + '_b', 'pfx/pfx_' + n);
  for (const n of RED_ARTS) for (const suf of ['', '_b']) {
    const key = 'pfx/pfx_' + n + '_r' + suf, src = assets.real('pfx/pfx_' + n + suf);
    if (!src) { const load = assets._od['pfx/pfx_' + n + suf]; if (load) assets.stub(key, () => { if (!assets.img['pfx/pfx_' + n + suf]) return undefined; makeRedArts(); return assets.real(key) || undefined; }); continue; }
    if (assets.real(key) || !src.width) continue;
    try {
      const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const l = Math.max(a[i], a[i + 1], a[i + 2]); a[i] = Math.min(255, 30 + l * 1.05); a[i + 1] = Math.max(0, (l - 175) * 1.6); a[i + 2] = Math.max(0, (l - 175) * 1.35); }
      g.putImageData(d, 0, 0); assets.img[key] = c;
    } catch (e) {}
  }
}
globalThis.__PFX = PFX;
export const fitS = (name, w) => { const m = PFX[name]; return m ? w / (m.fw * 0.8) : 1; };
export const hasArt = name => !!(PFX[name] && assets.img['pfx/pfx_' + name]);
// hướng một hiệu ứng vẽ quay phải theo góc đánh (trục dọc nén kiểu 2.5D)
export function pfxDir(name, x, y, ang, o = {}) {
  const c = Math.cos(ang), sn = Math.sin(ang) * 0.75, flip = c < 0;
  const a = Math.atan2(sn, Math.abs(c)) * (flip ? -1 : 1);
  pfx(name, x, y, { ...o, flip, rot: a });
}
// đòn đánh của kẻ địch / NPC: chọn ảnh hiệu ứng theo kiểu đòn
// PHÁP TƯỚNG: tấm sheet lặp vẽ to sau lưng boss, nét đặc (bản _b) + lõi cộng sáng
export function drawPhapTuong(ctx, e) {
  const name = e.ptArt, m = PFX[name], im = assets.img['pfx/pfx_' + name]; if (!m || !im) return;
  const bold = assets.img['pfx/pfx_' + name + '_b'], t = performance.now() / 1000, i = Math.floor(t * 10) % m.n, sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh;
  // tuỳ chỉnh pháp tướng của Tạ Diệm (bảng Tu Luyện → Pháp tướng): cỡ, độ đậm, độ cao
  const C = (e.isPlayer && e.state && e.state.ptCfg) || null, cS = C ? C.size || 1 : 1, cA = C ? C.alpha ?? 1 : 1, cY = C ? C.dy || 0 : 0;
  const k = Math.min(1, (e.ptMax - e.ptT) / 0.7, e.ptT / 1.2), H = 400 * (e.scale || 1) * (e.dk || 1) * cS, s = H / m.fh, w = m.fw * s, bob = Math.sin(t * 1.6) * 6;
  const x = e.x - m.pivot[0] * s, y = e.y + 30 - m.pivot[1] * s + bob - (1 - k) * 40 - cY;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (cA < 1) ctx.globalAlpha = cA;
  if (bold) {
    if (e.ghost) { ctx.globalAlpha = 0.34 * e.ghost * cA; ctx.drawImage(bold, sx, sy, m.fw, m.fh, x, y, w, m.fh * s); ctx.restore(); return; }   // đánh thường: pháp tướng hiện mờ
    // pháp tướng mở hẳn: viền hào quang sắc nét theo dáng pháp tướng + lớp ảnh rõ nét
    const col = (e.ptCol || [255, 210, 140]).join(','), pul = 0.75 + 0.25 * Math.sin(t * 3);
    ctx.globalAlpha = k * cA; ctx.shadowColor = `rgba(${col},${0.95 * pul})`; ctx.shadowBlur = 22; ctx.drawImage(bold, sx, sy, m.fw, m.fh, x, y, w, m.fh * s);
    ctx.shadowBlur = 8; ctx.shadowColor = `rgba(255,255,255,${0.6 * pul})`; ctx.drawImage(bold, sx, sy, m.fw, m.fh, x, y, w, m.fh * s);
    ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 * k * pul * cA; ctx.drawImage(bold, sx, sy, m.fw, m.fh, x, y, w, m.fh * s);
    ctx.restore(); return; }
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9 * k * cA; ctx.drawImage(im, sx, sy, m.fw, m.fh, x, y, w, m.fh * s);
  ctx.restore();
}
export function enemyArt(e, x, y, ang) {
  const d = e.d || {}, st = styleOf(e), R = (d.reach || 66) + 10;
  const name = d.art || (st.kind === 'heavy' ? 'g_heavy' : 'g_slash');
  // ảnh hiệu ứng vừa đúng vùng trúng đòn (bán kính tầm đánh), không phóng theo chiều sâu cảnh
  if (name === 'g_heavy') { pfx('g_heavy', x, y + 6, { s: fitS('g_heavy', R * 2), speed: 1.3, world: true }); pfxDir('g_slash', x, y - 40, ang, { s: fitS('g_slash', R * 1.8), speed: 1.5, world: true }); }
  else if (name === 'g_fire' || name === 'g_ice') pfxDir(name, x, y - 30, ang, { s: fitS(name, R * 1.9), speed: 1.4, world: true });
  else pfxDir(name, x, y - 40, ang, { s: fitS(name, R * (st.kind === 'fist' ? 1.5 : 1.8)), speed: 1.6, alpha: 0.9, world: true });
}

const DRAW = {
  sheet(ctx, f, k) {
    const m = PFX[f.name], im = assets.img['pfx/pfx_' + f.name]; if (!im) return;
    const i = f.loop ? Math.floor(f.t * m.fps * f.speed) % m.n : Math.min(m.n - 1, Math.floor(k * m.n)), sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh;
    const bold = f.add && assets.img['pfx/pfx_' + f.name + '_b'];
    ctx.translate(f.x, f.y); if (f.rot) ctx.rotate(f.rot); if (f.flip) ctx.scale(-1, 1);
    const dx = -m.pivot[0] * f.s, dy = -m.pivot[1] * f.s, dw = m.fw * f.s, dh = m.fh * f.s;
    if (bold) {
      // bản đậm: nét màu đặc, rõ trên cả nền sáng; thêm một lớp cộng sáng mỏng cho lõi rực
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      const dim = FX_DIM[f.name] ?? 1;
      ctx.globalAlpha = Math.min(1, f.alpha * FX_BOLD * dim); ctx.drawImage(bold, sx, sy, m.fw, m.fh, dx, dy, dw, dh);
      ctx.globalCompositeOperation = dim < 1 ? 'screen' : 'lighter'; ctx.globalAlpha = f.alpha * FX_CORE * dim; ctx.drawImage(im, sx, sy, m.fw, m.fh, dx, dy, dw, dh);
      return;
    }
    ctx.imageSmoothingEnabled = !!m.smooth; if (f.add) ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = f.alpha * (f.add ? FX_GLOW : 1);
    ctx.drawImage(im, sx, sy, m.fw, m.fh, dx, dy, dw, dh);
  },
  p(ctx, f, k) {
    const a = (1 - k) * (f.alpha ?? 1);
    if (f.shape === 'smoke') { ctx.globalAlpha = a * 0.35; ctx.fillStyle = rgba(f.col, 1); ctx.beginPath(); ctx.arc(f.x, f.y, f.size * (0.6 + k), 0, TAU); ctx.fill(); return; }
    ctx.globalCompositeOperation = 'lighter';
    if (f.shape === 'streak') {
      const l = Math.hypot(f.vx, f.vy) * 0.035 + 2; const nx = f.vx / (Math.hypot(f.vx, f.vy) || 1), ny = f.vy / (Math.hypot(f.vx, f.vy) || 1);
      ctx.strokeStyle = rgba(f.col, a); ctx.lineWidth = f.size; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - nx * l, f.y - ny * l); ctx.stroke(); return;
    }
    const x = f.shape === 'ember' ? f.x + Math.sin(f.t * 9 + (f.wob || 0)) * 5 : f.x, r = f.size * (f.shape === 'ember' ? 1 - k * 0.6 : 1);
    if (!isFinite(x) || !isFinite(f.y) || !(r > 0)) return;
    ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.drawImage(dot(f.col), x - r * 3, f.y - r * 3, r * 6, r * 6);
  },
  gather(ctx, f, k) {
    const e = f.ent; if (e && (e.dead || e.st !== 'windup')) return;
    const x = e ? e.x : f.x, y = e ? e.y - 58 * (e.scale || 1) : f.y, R = f.R * (1 - k * 0.85);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + k * 5, rx = x + Math.cos(a) * R, ry = y + Math.sin(a) * R * 0.6;
      ctx.strokeStyle = rgba(f.col, 0.25 + k * 0.6); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(x + Math.cos(a) * (R + 14), y + Math.sin(a) * (R + 14) * 0.6); ctx.stroke();
    }
    const gr = ctx.createRadialGradient(x, y, 0, x, y, 12 + k * 26);
    gr.addColorStop(0, rgba([255, 255, 255], 0.3 + k * 0.6)); gr.addColorStop(0.4, rgba(f.col, 0.25 + k * 0.5)); gr.addColorStop(1, rgba(f.col, 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 12 + k * 26, 0, TAU); ctx.fill();
  },
  crescent(ctx, f, k) {
    // vệt đòn hình trăng khuyết, quét theo hướng đánh rồi tan
    const sweep = Math.min(1, k / 0.45), fade = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.55, span = 1.25, dir = f.flip ? -1 : 1;
    const a0 = f.ang - span * dir, aH = a0 + 2 * span * dir * sweep;
    ctx.translate(f.x, f.y); ctx.scale(1, 0.62); ctx.globalCompositeOperation = 'lighter';
    const R = f.R * (1 + k * 0.12), cx = Math.cos(f.ang) * f.w, cy = Math.sin(f.ang) * f.w;
    const lo = Math.min(a0, aH), hi = Math.max(a0, aH);
    ctx.beginPath(); ctx.arc(0, 0, R, lo, hi); ctx.arc(-cx, -cy, R - 2, hi, lo, true); ctx.closePath();
    const g = ctx.createRadialGradient(0, 0, R * 0.55, 0, 0, R);
    g.addColorStop(0, rgba(f.col, 0)); g.addColorStop(0.7, rgba(f.col, 0.55 * fade)); g.addColorStop(1, rgba([255, 255, 255], 0.95 * fade));
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = rgba([255, 255, 255], 0.9 * fade); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, R, lo, hi); ctx.stroke();
    // đầu vệt sáng
    const hx = Math.cos(aH) * R, hy = Math.sin(aH) * R, hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 18);
    hg.addColorStop(0, rgba([255, 255, 255], fade)); hg.addColorStop(1, rgba(f.col, 0));
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy, 18, 0, TAU); ctx.fill();
  },
  palmwave(ctx, f, k) {
    // chưởng phong: ba vòng khí bắn ra theo hướng đánh
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const kk = k - i * 0.12; if (kk < 0) continue;
      const d = 10 + kk * 70, x = f.x + Math.cos(f.ang) * d, y = f.y + Math.sin(f.ang) * d * 0.6;
      ctx.save(); ctx.translate(x, y); ctx.rotate(f.ang);
      ctx.strokeStyle = rgba(f.col, (1 - kk) * 0.9); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 8 + kk * 10, 18 + kk * 26, 0, 0, TAU); ctx.stroke(); ctx.restore();
    }
  },
  shock(ctx, f, k) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) {
      const kk = Math.max(0, k - i * 0.15), R = f.R * (0.3 + kk);
      ctx.strokeStyle = rgba(f.col, (1 - kk) * 0.8); ctx.lineWidth = 5 - i * 2;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, R, R * 0.45, 0, 0, TAU); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = rgba([40, 25, 15], (1 - k) * 0.5); ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.4; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(a) * 10, f.y + Math.sin(a) * 5); ctx.lineTo(f.x + Math.cos(a) * f.R * 0.7, f.y + Math.sin(a) * f.R * 0.3); ctx.stroke(); }
  },
  nbcStar(ctx, f, k) {
    const a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8, sz = (60 + k * 120) * f.s;
    if (!drawTex(ctx, tex('fx_nbc', 3), f.x, f.y, sz, sz, a, k * 0.8)) {
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba([255, 240, 200], a); ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + k; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(an) * sz * 0.5, f.y + Math.sin(an) * sz * 0.5); ctx.stroke(); }
    }
  },
  nbcSeal(ctx, f, k) {
    const a = k < 0.15 ? k / 0.15 : k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1, R = 95 * f.s * (0.7 + Math.min(1, k * 4) * 0.3);
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.45);
    if (!drawTex(ctx, tex('fx_nbc', 2), 0, 0, R * 2.2, R * 2.2, a * 0.9, k * 1.6)) {
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba([255, 170, 70], a); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R * 0.72, 0, TAU); ctx.stroke();
    }
    ctx.restore();
    // cột sáng ấm
    ctx.globalCompositeOperation = 'lighter';
    // cột sáng mềm hình bầu dục (không có cạnh cứng)
    ctx.translate(f.x, f.y - 80 * f.s); ctx.scale(R * 0.45 / 100, 110 * f.s / 100);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
    g.addColorStop(0, rgba([255, 200, 120], 0.38 * a)); g.addColorStop(0.6, rgba([255, 150, 60], 0.16 * a)); g.addColorStop(1, rgba([255, 120, 40], 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.fill();
  },
  nbcLotus(ctx, f, k) {
    const a = k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75, sz = (70 + 110 * Math.sqrt(k)) * f.s;
    if (!drawTex(ctx, tex('fx_nbc', 0), f.x, f.y + 10, sz, sz, a)) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; ctx.fillStyle = rgba([255, 150, 60], a * 0.6); ctx.beginPath(); ctx.ellipse(f.x + Math.cos(an) * sz * 0.25, f.y + Math.sin(an) * sz * 0.15, sz * 0.18, sz * 0.08, an, 0, TAU); ctx.fill(); }
    }
  },
  nbcPhoenix(ctx, f, k) {
    const a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8, sz = (110 + 60 * k) * f.s;
    if (!drawTex(ctx, tex('fx_nbc', 1), f.x, f.y - 30 - k * 120 * f.s, sz, sz, a * 0.95)) {
      ctx.globalCompositeOperation = 'lighter'; const y = f.y - 30 - k * 120;
      const g = ctx.createRadialGradient(f.x, y, 0, f.x, y, 50); g.addColorStop(0, rgba([255, 230, 160], a)); g.addColorStop(1, rgba([255, 100, 40], 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, y, 50, 0, TAU); ctx.fill();
    }
  },
  // nắm đấm vàng (ảnh người dùng fx_fist, nền đen): lao tới, phóng to rồi tan
  fist(ctx, f, k) {
    const im = assets.img.fx_fist, m = assets.json.fx_fist, bold = assets.img.fx_fist_b; if (!im || !m) return;
    const i = f.i % m.n, sx = (i % m.cols) * m.cw, sy = Math.floor(i / m.cols) * m.ch;
    const a = k < 0.15 ? k / 0.15 : Math.max(0, 1 - (k - 0.15) / 0.85), s = f.s * (0.62 + 0.45 * Math.min(1, k / 0.35));
    ctx.translate(f.x + Math.cos(f.ang) * k * 34, f.y + Math.sin(f.ang) * k * 22); if (Math.cos(f.ang) < 0) { ctx.scale(-1, 1); ctx.rotate(Math.PI - f.ang); } else ctx.rotate(f.ang);
    const w = m.cw * s, h = m.ch * s; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (bold) { ctx.globalAlpha = a; ctx.drawImage(bold, sx, sy, m.cw, m.ch, -w * 0.3, -h / 2, w, h); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.4; }
    else { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.95; }
    ctx.drawImage(im, sx, sy, m.cw, m.ch, -w * 0.3, -h / 2, w, h);
  },
  shieldHit(ctx, f, k) {
    // gợn sóng trên khiên chuông vàng tại điểm trúng
    ctx.globalCompositeOperation = 'lighter';
    const R = 14 + k * 46;
    ctx.translate(f.x, f.y); ctx.rotate(f.ang);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      ctx.strokeStyle = rgba([255, 225, 130], (1 - k) * 0.9); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R * 1.4); ctx.lineTo(Math.cos(a + TAU / 6) * R, Math.sin(a + TAU / 6) * R * 1.4); ctx.stroke();
    }
  },
  shard(ctx, f, k) {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ffe39a';
    ctx.translate(f.x, f.y); ctx.rotate(f.rot || 0); ctx.beginPath(); ctx.moveTo(0, -f.size); ctx.lineTo(f.size * 0.6, f.size); ctx.lineTo(-f.size * 0.6, f.size * 0.6); ctx.closePath(); ctx.fill();
  },
};

// Khiên Thiên Quan Thủ: chuông vàng úp quanh người (vẽ sau thân nhân vật)
export function drawShield(ctx, p) {
  const T = p.shieldT || 0, flick = p.passiveT || 0;
  if (T <= 0 && flick <= 0) return;
  const now = performance.now() / 1000;
  let a, sc;
  if (T > 0) { const age = p.shieldDur - T; a = (age < 0.1 ? age / 0.1 : T < 0.15 ? T / 0.15 : 1) * (0.7 + Math.sin(now * 14) * 0.08); sc = age < 0.1 ? 0.7 + age * 3 : 1; }
  else { a = flick / 0.3 * 0.45; sc = 1.02; }
  const w = 190 * sc * p.scale / 0.85, h = w * 1.08, cx = p.x, cy = p.y - 62 * p.scale / 0.85;
  ctx.save();
  if (!drawTex(ctx, tex('fx_shield'), cx, cy, w, h, a)) {
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, w * 0.2, cx, cy, w * 0.5);
    g.addColorStop(0, rgba([255, 220, 120], 0.05 * a)); g.addColorStop(0.85, rgba([255, 210, 110], 0.35 * a)); g.addColorStop(1, rgba([255, 240, 190], 0.8 * a));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.42, h * 0.5, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
  // vòng phù văn dưới chân xoay
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(p.x, p.y); ctx.scale(1, 0.4);
  ctx.strokeStyle = rgba([255, 214, 120], a * 0.9); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, w * 0.46, 0, TAU); ctx.stroke();
  ctx.setLineDash([10, 9]); ctx.lineDashOffset = -now * 40; ctx.beginPath(); ctx.arc(0, 0, w * 0.38, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
export function shieldShatter(p) {
  for (let i = 0; i < 18; i++) {
    const a = rr(0, TAU), r = rr(40, 80);
    fx.list.push({ kind: 'shard', x: p.x + Math.cos(a) * r, y: p.y - 62 + Math.sin(a) * r * 1.1, vx: Math.cos(a) * rr(80, 220), vy: Math.sin(a) * rr(80, 200) - 60, g: 380, damp: 0.3, rot: rr(0, 6), vr: rr(-12, 12), size: rr(4, 8), t: 0, life: rr(0.35, 0.6) });
  }
}

// ---------- uy áp / hào quang khí thế quanh nhân vật ----------
// Sheet trắng-xám 4x2 khung (Gemini vẽ) được tô theo tông màu chủ đạo của nhân vật, vẽ cộng sáng sau lưng.
const toneCache = new Map(), auraTint = new Map();
export function toneOf(atlas, ch) {
  if (ch && ch.auraCol) return ch.auraCol;
  const im = atlas && atlas.img; if (!im || (atlas && atlas.lazyName)) return [170, 200, 255];
  if (toneCache.has(im)) return toneCache.get(im);
  let col = [190, 205, 255];
  try {
    const c = document.createElement('canvas'); c.width = 72; c.height = 72; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, 72, 72); const d = g.getImageData(0, 0, 72, 72).data;
    const bins = Array.from({ length: 12 }, () => [0, 0, 0, 0]);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 140) continue;
      const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), s = mx ? (mx - mn) / mx : 0;
      if (s < 0.25 || mx < 0.22) continue;
      let h = mx === r ? (gg - b) / (mx - mn) : mx === gg ? 2 + (b - r) / (mx - mn) : 4 + (r - gg) / (mx - mn); h = ((h * 60) + 360) % 360;
      // bỏ qua màu da người (cam nhạt) để lấy màu áo
      if (h > 12 && h < 42 && s < 0.6 && mx > 0.55) continue;
      const bn = bins[Math.floor(h / 30) % 12], w = s * mx; bn[0] += d[i] * w; bn[1] += d[i + 1] * w; bn[2] += d[i + 2] * w; bn[3] += w;
    }
    const best = bins.reduce((a, b) => b[3] > a[3] ? b : a);
    if (best[3] > 3) {
      let [r, gg, b] = [best[0] / best[3], best[1] / best[3], best[2] / best[3]];
      const mx = Math.max(r, gg, b, 1); r = r / mx * 255; gg = gg / mx * 255; b = b / mx * 255;
      // nhấc độ sáng, giữ sắc
      col = [r, gg, b].map(v => Math.round(Math.min(255, v * 0.75 + 70)));
    }
  } catch (e) {}
  toneCache.set(im, col); return col;
}
function tintedAura(col) {
  const im = assets.img['pfx/aura'];
  const key = col.join(',');
  if (!im) return null;
  if (auraTint.has(key)) return auraTint.get(key);
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${key})`; g.fillRect(0, 0, c.width, c.height);
  auraTint.set(key, c); return c;
}
// 10 kiểu hào quang màu (Gemini vẽ, nền đen → cộng sáng): chọn theo tông màu nhân vật
export const AURA_KINDS = ['hoa', 'lua', 'set', 'bang', 'gio', 'ma', 'thanh', 'huyet', 'thuy', 'long'];
export function auraKindOf(col) {
  const [r, g, b] = col, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx - mn < 30) return 'thanh';
  let h = mx === r ? (g - b) / (mx - mn) : mx === g ? 2 + (b - r) / (mx - mn) : 4 + (r - g) / (mx - mn); h = (h * 60 + 360) % 360;
  if (h < 12 || h >= 345) return 'huyet'; if (h < 38) return 'lua'; if (h < 62) return 'long'; if (h < 150) return 'gio';
  if (h < 195) return 'bang'; if (h < 235) return 'thuy'; if (h < 265) return 'set'; if (h < 320) return 'ma'; return 'huyet';
}
export function drawAura(ctx, a, col, alpha = 0.5, kind = null, fr = null) {   // fr: khung hình do nơi gọi tự tính (hào quang bộ đồ chạy chậm)
  if (!a || alpha <= 0) return;
  const t = performance.now() / 1000 + (a.x * 0.003), s = (a.scale || 0.85) * (a.dk || 1), kim = kind && assets.img['pfx/aura_' + kind], sh = kim || tintedAura(col);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // vầng sáng dưới chân (bỏ khi đồ họa thấp)
  if (!globalThis.__lowGfx) { const g = ctx.createRadialGradient(a.x, a.y - 6, 4, a.x, a.y - 6, 90 * s);
    g.addColorStop(0, `rgba(${col.join(',')},${0.28 * alpha})`); g.addColorStop(1, `rgba(${col.join(',')},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(a.x, a.y - 4, 90 * s, 34 * s, 0, 0, 7); ctx.fill(); }
  if (sh) {
    const fw = sh.width / 4, fh = sh.height / 2, f = fr == null ? Math.floor(t * 10) % 8 : Math.floor(fr) % 8, sx = (f % 4) * fw, sy = Math.floor(f / 4) * fh;
    const H = 230 * s, Wd = H * fw / fh;
    const pa = Math.min(1, alpha * (0.8 + Math.sin(t * 3) * 0.15));
    if (kim) {
      // ảnh hào quang có kênh trong suốt: vẽ màu đặc cho rõ nét trên nền sáng, thêm một lớp cộng sáng mỏng cho lõi rực
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, pa * 1.1); ctx.drawImage(sh, sx, sy, fw, fh, a.x - Wd / 2, a.y - H * 0.9, Wd, H);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = pa * 0.35; ctx.drawImage(sh, sx, sy, fw, fh, a.x - Wd / 2, a.y - H * 0.9, Wd, H);
    } else { ctx.globalAlpha = pa; ctx.drawImage(sh, sx, sy, fw, fh, a.x - Wd / 2, a.y - H * 0.9, Wd, H); }
  } else {
    // dự phòng khi chưa có ảnh: các dải khí bốc lên
    for (let i = 0; i < 6; i++) {
      const ph = t * 1.6 + i * 1.05, k = (ph % 1), x = a.x + Math.sin(i * 2.1 + t) * 34 * s, y = a.y - k * 150 * s;
      const gr = ctx.createRadialGradient(x, y, 2, x, y, 34 * s); gr.addColorStop(0, `rgba(${col.join(',')},${0.22 * alpha * (1 - k)})`); gr.addColorStop(1, `rgba(${col.join(',')},0)`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 34 * s, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- thời tiết (lớp hạt trên màn hình) ----------
// base: thời tiết sẵn có của bản đồ; temp: do chiêu thức gây ra (băng tuyết → tuyết rơi, hỏa → tàn lửa, lôi → giông...)
export const weather = { base: null, temp: null, until: 0, cur: null, k: 0, parts: [], last: 0, flash: 0, baseK: 1 };
export function setWeather(type, dur = 8) { weather.temp = type; weather.until = performance.now() + dur * 1000; }
export function setBaseWeather(type, k = 1) { weather.base = type || null; weather.baseK = k; weather.temp = null; weather.parts = []; weather.cur = weather.base; weather.k = weather.base ? k : 0; }
export function weatherOfArt(art = '') {
  if (/ice|bang|snow/.test(art)) return 'snow';
  if (/fire|madiem|viem/.test(art)) return 'embers';
  if (/huyet|blood/.test(art)) return 'blood';
  if (/loi|set|thunder/.test(art)) return 'storm';
  if (/doc/.test(art)) return 'fog';
  if (/hoa|hgkc|kiem_on/.test(art)) return 'petals';
  return null;
}
const WCFG = {
  snow: { n: 140, col: [240, 248, 255] }, rain: { n: 220, col: [170, 190, 230] }, storm: { n: 300, col: [170, 190, 235] },
  petals: { n: 70, col: [255, 180, 210] }, embers: { n: 110, col: [255, 150, 60] }, leaves: { n: 45, col: [150, 190, 80] },
  fog: { n: 0 }, sand: { n: 160, col: [220, 190, 130] }, ash: { n: 120, col: [120, 110, 110] }, blood: { n: 160, col: [200, 30, 40] },
  sparkle: { n: 60, col: [255, 240, 180] },
};
function spawnW(type, W, H, top) {
  const r = Math.random;
  const p = { x: r() * W, y: top ? -20 - r() * 60 : r() * H, s: 0.6 + r() * 0.8, ph: r() * 6.28, rot: r() * 6.28 };
  if (type === 'embers' || type === 'sparkle') { p.y = top ? H + 20 + r() * 40 : r() * H; }
  if (type === 'sand') { p.x = top ? -20 : r() * W; p.y = r() * H; }
  return p;
}
export function drawWeather(ctx, W, H) {
  const now = performance.now(), dt = Math.min(0.05, (now - (weather.last || now)) / 1000); weather.last = now;
  if (weather.temp && now > weather.until) weather.temp = null;
  const want = weather.temp || weather.base, wantK = weather.temp ? 1 : weather.baseK;
  if (want !== weather.cur) { weather.k -= dt * 1.5; if (weather.k <= 0) { weather.cur = want; weather.k = 0; weather.parts = []; } }
  else weather.k = Math.min(wantK, weather.k + dt * 0.8);
  const type = weather.cur; if (!type || weather.k <= 0.01) return;
  const cfg = WCFG[type] || { n: 0 }, n = Math.round(cfg.n * weather.k * (globalThis.__lowGfx ? 0.4 : 1)), P = weather.parts;
  while (P.length < n) P.push(spawnW(type, W, H, false));
  if (P.length > n) P.length = n;
  ctx.save();
  const t = now / 1000, col = cfg.col;
  if (type === 'fog' || type === 'storm' || type === 'blood' || type === 'sand') {
    const fc = type === 'fog' ? '200,220,210' : type === 'storm' ? '20,26,50' : type === 'blood' ? '80,0,10' : '200,170,110', fa = (type === 'fog' ? 0.28 : 0.18) * weather.k;
    for (let i = 0; i < 3; i++) {
      const x = ((t * (12 + i * 7)) % (W + 600)) - 300 + i * 200, y = H * (0.3 + i * 0.22);
      const g = ctx.createRadialGradient(x, y, 20, x, y, 420); g.addColorStop(0, `rgba(${fc},${fa})`); g.addColorStop(1, `rgba(${fc},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (type !== 'fog') { ctx.fillStyle = `rgba(${fc},${0.12 * weather.k})`; ctx.fillRect(0, 0, W, H); }
  }
  if (type === 'storm') {
    weather.flash -= dt; if (weather.flash < -2 - Math.random() * 4) { weather.flash = 0.18; bus.emit('sfx', 'thud'); }
    if (weather.flash > 0) { ctx.fillStyle = `rgba(220,225,255,${weather.flash * 2.2 * weather.k})`; ctx.fillRect(0, 0, W, H); }
  }
  for (const p of P) {
    switch (type) {
      case 'snow': p.y += (40 + 50 * p.s) * dt; p.x += Math.sin(t * 1.3 + p.ph) * 22 * dt;
        ctx.fillStyle = `rgba(${col.join(',')},${0.8 * weather.k})`; ctx.beginPath(); ctx.arc(p.x, p.y, 1.5 + p.s * 2.2, 0, 7); ctx.fill(); break;
      case 'rain': case 'storm': case 'blood': p.y += (900 + 400 * p.s) * dt; p.x -= 180 * dt;
        ctx.strokeStyle = `rgba(${col.join(',')},${(type === 'blood' ? 0.55 : 0.45) * weather.k})`; ctx.lineWidth = 1 + p.s * 0.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 7, p.y - 22 * p.s); ctx.stroke(); break;
      case 'petals': case 'leaves': p.y += (45 + 35 * p.s) * dt; p.x += (Math.sin(t * 1.1 + p.ph) * 50 + 25) * dt; p.rot += dt * (1 + p.s);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.sin(p.rot * 1.3)) * 0.7 + 0.3);
        ctx.fillStyle = type === 'petals' ? `rgba(${255},${170 + p.s * 40 | 0},${200 + p.s * 30 | 0},${0.85 * weather.k})` : `rgba(${120 + p.s * 60 | 0},${160 + p.s * 30 | 0},60,${0.85 * weather.k})`;
        ctx.beginPath(); ctx.ellipse(0, 0, 6 * p.s + 3, 3 * p.s + 2, 0, 0, 7); ctx.fill(); ctx.restore(); break;
      case 'embers': case 'sparkle': p.y -= (50 + 60 * p.s) * dt; p.x += Math.sin(t * 2 + p.ph) * 30 * dt;
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${col.join(',')},${(0.5 + 0.4 * Math.sin(t * 6 + p.ph)) * weather.k})`; ctx.beginPath(); ctx.arc(p.x, p.y, 1.2 + p.s * 2, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; break;
      case 'ash': p.y += (25 + 25 * p.s) * dt; p.x += (Math.sin(t + p.ph) * 20 + 15) * dt;
        ctx.fillStyle = `rgba(${col.join(',')},${0.6 * weather.k})`; ctx.fillRect(p.x, p.y, 2 + p.s * 2, 2 + p.s * 2); break;
      case 'sand': p.x += (380 + 200 * p.s) * dt; p.y += Math.sin(t * 3 + p.ph) * 20 * dt;
        ctx.fillStyle = `rgba(${col.join(',')},${0.55 * weather.k})`; ctx.fillRect(p.x, p.y, 3 + p.s * 3, 1.5); break;
    }
    if (p.y > H + 30 || p.y < -90 || p.x > W + 40 || p.x < -60) Object.assign(p, spawnW(type, W, H, true));
  }
  ctx.restore();
}

// ---------- hệ thống trạng thái: buff / debuff ----------
// Mỗi thực thể có a.st2 = { id: { t, dur, dps } }. Hệ số tấn công/nhận sát thương/tốc độ gộp từ mọi trạng thái đang có.
export const STATUS = {
  cuong: { name: 'Cuồng Bạo', buff: true, col: [255, 120, 60], atk: 1.3, g: 'C' },
  cuuduong: { name: 'Cửu Dương', buff: true, col: [255, 180, 70], atk: 1.35, g: 'D' },
  kien: { name: 'Kiên Cố', buff: true, col: [240, 200, 90], taken: 0.65, g: 'K' },
  kimchung: { name: 'Kim Chung', buff: true, col: [255, 215, 110], taken: 0.4, g: 'Ki' },
  toc: { name: 'Thần Tốc', buff: true, col: [160, 255, 200], speed: 1.5, g: 'T' },
  hoi: { name: 'Hồi Phục', buff: true, col: [120, 255, 140], regen: 8, g: 'H' },
  doc: { name: 'Trúng Độc', col: [120, 220, 80], dot: 0.012, g: 'Đ' },
  bong: { name: 'Thiêu Đốt', col: [255, 120, 40], dot: 0.015, g: 'B' },
  chay: { name: 'Chảy Máu', col: [220, 30, 50], dot: 0.01, g: 'M' },
  bang: { name: 'Đóng Băng', col: [150, 210, 255], stun: true, g: '❄' },
  choang: { name: 'Choáng', col: [255, 240, 120], stun: true, g: '✦' },
  cham: { name: 'Làm Chậm', col: [140, 170, 255], speed: 0.6, g: 'Ch' },
  yeu: { name: 'Suy Yếu', col: [170, 140, 200], atk: 0.7, g: 'Y' },
  pha: { name: 'Phá Giáp', col: [210, 120, 90], taken: 1.3, g: 'P' },
  tram: { name: 'Phong Ấn', col: [200, 100, 255], silence: true, g: 'Ấ' },
  // huyết kiếm Vấn Đạo Tông: đạo vận sôi sục, huyết mạch chảy ngược — mất máu, rò chân khí, chịu thêm sát thương
  nghichhuyet: { name: 'Huyết Mạch Nghịch Lưu', col: [220, 20, 50], dot: 0.016, taken: 1.15, qiDrain: 6, g: 'Ng' },
  // ---- hiệu ứng riêng của nhân vật đặc biệt (xem SIG) ----
  phuongnb: { name: 'Phượng Hoàng Hỏa Thể', buff: true, col: [255, 140, 70], atk: 1.2, taken: 0.9, g: 'Ph' },
  mituc: { name: 'Mị Tức Câu Hồn', col: [255, 110, 170], atk: 0.8, speed: 0.85, g: 'Mị' },
  mangoc: { name: 'Ma Ngọc Hộ Thể', buff: true, col: [230, 120, 220], taken: 0.72, g: 'MN' },
  tinhdoc: { name: 'Tình Độc Triền Tâm', col: [200, 90, 200], dot: 0.014, qiDrain: 5, g: 'TĐ' },
  kiemtam: { name: 'Thanh Minh Kiếm Tâm', buff: true, col: [170, 220, 255], atk: 1.2, speed: 1.15, g: 'KT' },
  kiemy: { name: 'Kiếm Ý Tỏa Thân', col: [150, 200, 255], taken: 1.2, speed: 0.85, g: 'KY' },
  huyetsuong: { name: 'Huyết Sương Kiếm Thể', buff: true, col: [240, 50, 70], atk: 1.25, taken: 0.88, g: 'HS' },
  tuvi: { name: 'Tử Vi Tinh Hộ', buff: true, col: [180, 150, 255], taken: 0.7, g: 'TV' },
  batdau: { name: 'Bắc Đẩu Tỏa Tinh', col: [160, 170, 255], speed: 0.6, atk: 0.85, g: 'BĐ' },
  haclong: { name: 'Hắc Long Ma Khí', buff: true, col: [150, 80, 230], atk: 1.25, speed: 1.1, g: 'HL' },
  phethon: { name: 'Phệ Hồn Ma Âm', col: [130, 60, 200], qiDrain: 10, taken: 1.12, g: 'PH' },
  docthe: { name: 'Vạn Độc Chi Thể', buff: true, col: [120, 230, 110], taken: 0.85, atk: 1.1, g: 'VĐ' },
  thanhnga: { name: 'Thanh Nga Kịch Độc', col: [110, 240, 120], dot: 0.02, speed: 0.8, g: 'TN' },
  quandao: { name: 'Quân Đạo Sát Ý', buff: true, col: [255, 150, 70], atk: 1.32, g: 'QĐ' },
  chancot: { name: 'Sát Quyền Chấn Cốt', col: [255, 120, 60], taken: 1.25, g: 'CC' },
  lahan: { name: 'La Hán Kim Thân', buff: true, col: [255, 210, 90], taken: 0.6, g: 'LH' },
  tula: { name: 'Tu La Sát Thể', buff: true, col: [255, 80, 60], atk: 1.3, speed: 1.1, g: 'TL' },
  cuclac: { name: 'Cực Lạc Mê Hồn', col: [255, 100, 160], atk: 0.75, speed: 0.85, g: 'CL' },
  hoalien: { name: 'Hỏa Liên Hộ Thể', buff: true, col: [255, 130, 50], taken: 0.78, g: 'HLi' },
  liethoa: { name: 'Liệt Hỏa Phần Thân', col: [255, 100, 30], dot: 0.022, taken: 1.08, g: 'LP' },
  banglien: { name: 'Băng Liên Hộ Thân', buff: true, col: [140, 220, 255], taken: 0.78, g: 'BL' },
  hanbang: { name: 'Hàn Băng Thấu Cốt', col: [140, 200, 255], speed: 0.55, atk: 0.9, g: 'HB' },
  huyetthan: { name: 'Huyết Tiên Chi Thân', buff: true, col: [255, 70, 110], atk: 1.2, speed: 1.12, g: 'HT' },
  huyetchu: { name: 'Huyết Tiên Chú', col: [230, 40, 90], dot: 0.012, taken: 1.15, g: 'HC' },
  quyhoa: { name: 'Quỷ Vương U Hỏa', buff: true, col: [90, 240, 170], atk: 1.22, taken: 0.9, g: 'QV' },
  uhoa: { name: 'U Hỏa Phệ Thể', col: [80, 220, 160], dot: 0.016, qiDrain: 4, g: 'UH' },
  huyety: { name: 'Huyết Y Cuồng Kiếm', buff: true, col: [255, 60, 60], atk: 1.35, taken: 1.1, g: 'HY' },
};
// HIỆU ỨNG RIÊNG của nhân vật đặc biệt: buff tự gia thân (boss: khi còn 75% máu rồi lặp lại; nhân vật điều khiển: khi tung tuyệt kĩ G)
// và debuff gieo lên đối thủ khi đánh trúng (tỉ lệ p, có thời gian chờ)
export const SIG = {
  duchongnhan: { buff: ['phuongnb', 10], debuff: ['mituc', 5], p: 0.3 },
  tantamtu: { buff: ['mangoc', 10], debuff: ['tinhdoc', 6], p: 0.3 },
  tadaouan: { buff: ['kiemtam', 10], debuff: ['kiemy', 5], p: 0.3 },
  nguykhisuong: { buff: ['huyetsuong', 10], debuff: ['nghichhuyet', 5], p: 0.3 },
  covandao: { buff: ['tuvi', 9], debuff: ['batdau', 4], p: 0.28 },
  olinhtien: { buff: ['haclong', 10], debuff: ['phethon', 5], p: 0.3 },
  hitammuoi: { buff: ['docthe', 10], debuff: ['thanhnga', 5], p: 0.35 },
  klos: { buff: ['quandao', 9], debuff: ['chancot', 4], p: 0.3 },
  khongduyen: { buff: ['lahan', 8], debuff: ['choang', 0.8], p: 0.15 },
  tranhoang: { buff: ['tula', 10], debuff: ['pha', 5], p: 0.3 },
  danghongtran: { buff: ['tula', 9], debuff: ['cuclac', 5], p: 0.3 },
  hoalienco: { buff: ['hoalien', 10], debuff: ['liethoa', 5], p: 0.32 },
  lieuthanhmi: { buff: ['banglien', 10], debuff: ['hanbang', 4], p: 0.3 },
  diemmilinh: { buff: ['huyetthan', 10], debuff: ['huyetchu', 5], p: 0.3 },
  lamphong: { buff: ['quyhoa', 10], debuff: ['uhoa', 5], p: 0.3 },
  thienngu: { buff: ['huyety', 9], debuff: ['chay', 5], p: 0.35 },
};
export const sigOf = a => a && !a.mild && (a.isPlayer ? (a.heroId && SIG[a.heroId]) : (a.d && a.d.boss && !a.d.still && !a.d.yield && SIG[a.d.char])) || null;
// gieo debuff riêng khi đánh trúng
function sigHit(target, source) {
  if (!source || !target || target.dead || target === source || !!target.isPlayer === !!source.isPlayer) return;
  const S = sigOf(source); if (!S || !S.debuff) return;
  const now = performance.now(); if (source.sigHitT > now || Math.random() > S.p * (source.isPlayer ? 0.8 * heroCls(source.state).status : 1)) return;
  source.sigHitT = now + (source.isPlayer ? 2500 : 3500);
  applyStatus(target, S.debuff[0], S.debuff[1]);
}
// boss tự gia thân buff riêng
export function sigTick(e, dt) {
  const S = sigOf(e); if (!S || !S.buff || e.dead) return;
  if (!e.sigOn) { if (e.hp < e.maxHp * 0.75) { e.sigOn = true; e.sigT = 0; addText(e.x, e.y - 210 * (e.scale || 1), `【${STATUS[S.buff[0]].name}】`, `rgb(${STATUS[S.buff[0]].col.join(',')})`, 24); } else return; }
  e.sigT -= dt; if (e.sigT <= 0) { e.sigT = 22; applyStatus(e, S.buff[0], S.buff[1]); addFx('shock', e.x, e.y, { life: 0.5, R: 160, col: STATUS[S.buff[0]].col, world: true }); }
}
export function applyStatus(a, id, dur, o = {}) {
  if (globalThis.__daoNoStun && globalThis.__daoNoStun(a, id)) return;
  const S = STATUS[id]; if (!a || a.dead || !S) return;
  if (!S.buff && globalThis.__game?.state?.online) return;   // bản Online: bỏ hết hiệu ứng xấu kiểu cũ (độc, chảy máu, chậm…), chỉ còn hiệu ứng riêng từng phái (oldt.js) và khống chế (olcc.js)
  if (!S.buff && a.ptT > 0 && a.ptFx && a.ptFx.immune && (S.stun || S.speed || S.silence)) return;   // thần thông: miễn khống chế
  if (!S.buff && a.d && a.d.boss && S.stun) dur *= 0.45;      // boss kháng khống chế
  if (!S.buff && a.isPlayer && a.st2 && a.st2.kimchung && S.stun) dur *= 0.5;
  a.st2 = a.st2 || {};
  const cur = a.st2[id];
  if (cur) { cur.t = Math.max(cur.t, dur); cur.dur = Math.max(cur.dur, dur); if (o.dps) cur.dps = Math.max(cur.dps || 0, o.dps); }
  else { a.st2[id] = { t: dur, dur, dps: o.dps, tick: 0.5 }; if (S.noHeal) a._dsHp = a.hp; if (!o.quiet) addText(a.x, a.y - 150 * (a.scale || 1), (S.buff ? '▲ ' : '▼ ') + S.name, `rgb(${S.col.join(',')})`, 15); }
}
// ĐOẠN SINH: không thể hồi máu (hút máu, thuốc, hồi sinh lực, trận pháp… đều vô hiệu) trong thời gian hiệu lực
STATUS.doansinh = { name: 'Đoạn Sinh · không thể hồi máu', col: [190, 30, 60], g: 'ĐS', noHeal: true };
// HÚT MÁU dùng chung cho mọi nguồn: h = lượng hồi dự tính; base = sát thương gốc dùng để tính (nếu hút theo sát thương).
// Đang Đoạn Sinh → 0. Đánh đối thủ 1 vs 1 → pvp.js quy đổi về khí huyết đấu và giảm (globalThis.__pvpSteal).
export function lifesteal(src, target, h, base) {
  if (!src || src.dead || !(h > 0) || hasStatus(src, 'doansinh')) return 0;
  if (src.isPlayer && globalThis.__game?.state?.online) return 0;   // bản Online đã bỏ hút máu
  if (target && target.remote && globalThis.__pvpSteal) h = globalThis.__pvpSteal(src, h, base);
  const a = Math.min(src.maxHp - src.hp, h); if (a > 0) src.hp += a; return Math.max(0, a);
}
export const hasStatus = (a, id) => !!(a && a.st2 && a.st2[id] && a.st2[id].t > 0);
export function statusMul(a, key) { let m = 1; if (a && a.st2) for (const id in a.st2) { const S = STATUS[id]; if (S && S[key] != null && a.st2[id].t > 0 && !a.st2[id].mirror) m *= S[key]; } return m; }
export const isStunned = a => !!(a && a.st2 && (hasStatus(a, 'bang') || hasStatus(a, 'choang')));
export function clearDebuffs(a) { if (a && a.st2) for (const id in a.st2) if (!STATUS[id].buff) delete a.st2[id]; }
// chạy mỗi khung: trừ thời gian, sát thương theo thời gian, hồi máu, hạt hiệu ứng
function noHealClamp(a) {
  if (a.st2 && a.st2.doansinh && a.st2.doansinh.t > 0 && !a.dead) {
    if (a._dsHp == null || a._dsHp > a.maxHp) a._dsHp = a.hp;
    if (a.hp > a._dsHp + 0.01) { a.hp = a._dsHp; if (!a._dsTxt || performance.now() - a._dsTxt > 1200) { a._dsTxt = performance.now(); addText(a.x, a.y - 135 * (a.scale || 1), 'Đoạn Sinh: không hồi được', '#ff6a80', 14); } }
    else a._dsHp = a.hp;
  } else a._dsHp = null;
}
export function tickStatus(a, dt) {
  noHealClamp(a);
  if (!a.st2) return;
  for (const id in a.st2) {
    const s = a.st2[id], S = STATUS[id]; s.t -= dt;
    if (s.t <= 0) { delete a.st2[id]; continue; }
    if (a.dead) continue;
    if (S.dot || S.regen) {
      s.tick -= dt;
      if (s.tick <= 0) {
        s.tick = 0.5;
        if (S.dot) { const n = Math.max(1, Math.round((s.dps || a.maxHp * S.dot * (a.isPlayer ? 1 : a.d && a.d.boss ? 0.1 : 1.5)) * 0.5)); a.hp -= n; addText(a.x + rand(-14, 14), a.y - 115 * (a.scale || 1), String(n), `rgb(${S.col.join(',')})`, 15);
          if (a.hp <= 0 && !a.dead) { a.hp = 0; a.dead = true; bus.emit('sfx', 'death'); a.anim = 'fall'; a.frame = 3; a.onDeath && a.onDeath(); } }
        if (S.regen && !hasStatus(a, 'doansinh')) { const h = Math.min(a.maxHp - a.hp, S.regen); if (h > 0) { a.hp += h; addText(a.x, a.y - 120, '+' + Math.round(h), '#9ff0b0', 14); } }
      }
    }
    const r = Math.random() < dt * 10;
    if (r && id === 'bong') particle(a.x + rand(-20, 20), a.y - rand(20, 100), { vx: rand(-10, 10), vy: -70, g: -20, life: 0.5, size: 4, col: S.col, shape: 'ember' });
    if (r && id === 'doc') particle(a.x + rand(-18, 18), a.y - rand(30, 90), { vx: 0, vy: -30, g: -5, life: 0.7, size: rand(4, 7), col: S.col, shape: 'smoke' });
    if (S.qiDrain && a.qi > 0) a.qi = Math.max(0, a.qi - S.qiDrain * dt);
    if (r && id === 'nghichhuyet') particle(a.x + rand(-14, 14), a.y - rand(20, 100), { vx: rand(-15, 15), vy: -50, g: -30, life: 0.6, size: 3.5, col: S.col, shape: 'ember' });
    if (r && id === 'chay') particle(a.x + rand(-12, 12), a.y - rand(40, 90), { vx: rand(-20, 20), vy: 20, g: 300, life: 0.5, size: 3, col: S.col });
    if (r && S.buff) particle(a.x + rand(-26, 26), a.y - rand(0, 30), { vx: 0, vy: -60, g: -10, life: 0.6, size: 2.5, col: S.col, shape: 'ember' });
  }
}
// biểu tượng trạng thái trên đầu (kẻ địch) hoặc trong HUD
export function drawStatusIcons(ctx, a, x, y, sz = 14) {
  if (!a.st2) return;
  const ids = Object.keys(a.st2).filter(id => a.st2[id].t > 0); if (!ids.length) return;
  let cx = x - (ids.length * (sz + 3)) / 2;
  ctx.save(); ctx.font = `bold ${Math.round(sz * 0.62)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const id of ids) {
    const S = STATUS[id], s = a.st2[id], k = s.t / s.dur;
    ctx.fillStyle = 'rgba(10,6,6,0.8)'; ctx.beginPath(); ctx.arc(cx + sz / 2, y, sz / 2 + 1, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(${S.col.join(',')},0.9)`; ctx.beginPath(); ctx.moveTo(cx + sz / 2, y); ctx.arc(cx + sz / 2, y, sz / 2, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = S.buff ? '#ffe08a' : '#ff6a6a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx + sz / 2, y, sz / 2, 0, 7); ctx.stroke();
    ctx.fillStyle = '#1a0f08'; ctx.fillText(S.g, cx + sz / 2, y + 1);
    cx += sz + 3;
  }
  ctx.restore();
}
// chiêu của kẻ địch gây debuff theo hệ (ảnh hiệu ứng)
export function artStatus(target, art) {
  if (!art || !target) return;
  if (/fire|madiem/.test(art)) applyStatus(target, 'bong', 3);
  else if (/ice|bangthu/.test(art)) applyStatus(target, 'cham', 2.5);
  else if (/doc/.test(art)) applyStatus(target, 'doc', 4);
  else if (/huyet/.test(art)) applyStatus(target, 'chay', 3);
  else if (/tim|tmcl/.test(art)) applyStatus(target, 'yeu', 3);
  else if (/thaicuc|rong/.test(art)) applyStatus(target, 'pha', 3);
  else if (/heavy/.test(art) && Math.random() < 0.3) applyStatus(target, 'choang', 0.7);
  else if (/^u_/.test(art)) applyStatus(target, 'yeu', 4);
}
globalThis.__Proj = Projectile;
globalThis.__STATUS = STATUS;
