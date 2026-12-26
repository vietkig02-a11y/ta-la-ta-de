// CHỌN NHÂN VẬT: đổi người điều khiển (cốt truyện vẫn của Tạ Diệm; Tạ Diệm đi cùng và vẫn có mặt trong các cảnh).
// Mỗi nàng dùng model đi lại + model chiến đấu riêng, bộ chiêu riêng (tên, hiệu ứng, trạng thái) trên khung phím của Tạ Diệm.
import { atlases, NPC } from './entities.js?v=294766';
import { CHARACTERS, heroCls } from './data.js?v=294766';
import { pfx, pfxDir, addFx, addText, fx, fitS, PFX, particle, applyStatus, damage, setWeather, SIG, Projectile } from './combat.js?v=294766';
import { bus, dir8 } from './core.js?v=294766';
import { nhMa, nhPfx } from './olnhuom.js?v=294766';

export const HEROES = {
  tadiem: { name: 'Tạ Diệm', sub: 'Ký chủ Hệ thống · đệ tử Ma Tình Tông', walk: 'tadiem', col: [255, 150, 200],
    desc: 'Nhân vật chính của truyện. Quyền cước, Hoa Gian Kiếm Chỉ, Niết Bàn Chỉ, Thiên Ma Cực Lạc công.' },
  duchongnhan: { name: 'Dục Hồng Nhan', sub: 'Tông chủ Ma Tình Tông', walk: 'duchongnhan', fight: 'm_dhn1', col: [255, 120, 80], aura: 'phuong', pt: 'pt_dhn',
    desc: 'Ma công hệ hỏa. Chưởng lực thiêu đốt, tuyệt kĩ gọi Phượng Hoàng.',
    j: { art: 'madiem', name: 'Ma Diễm chưởng', st: 'bong', p: 0.25 },
    k: { name: 'Dục Hỏa Liên Hoa', art: 'madiem', hit: 'g_madiem', st: 'bong' },
    l: { name: 'Phượng Hoàng Niết Bàn', art: 'sk_dhn_nb', kind: 'heal', heal: 0.16, r: 170, dmg: 3, st: 'bong' },
    f: { name: 'Dục Hỏa Hộ Thân', art: 'phuonghoang', st: 'kien' },
    g: { name: 'Ma Thai Dục Tiên Thể · Phượng Hoàng', art: 'phuonghoang', r: 300, k: 2.4, st: 'bong', weather: 'embers' } },
  tantamtu: { name: 'Tần Tâm Từ', sub: 'Ma Ngọc mỹ nhân · Ma Tình Tông', walk: 'tantamtu', fight: 'tantamtu2', col: [240, 130, 210], aura: 'ma', pt: 'pt_ttt',
    desc: 'Hoa Gian Kiếm Chỉ, Xà Nữ Kinh và Hoan Hỉ bí pháp. Đánh nhanh, khống chế bằng độc xà.',
    j: { art: 'g_tim', name: 'Nhược Liễu Phù Phong' },
    k: { name: 'Hoa Gian Kiếm Chỉ' },
    l: { name: 'Hoan Hỉ Bí Pháp · Thải Bổ', art: 'sk_dht2', kind: 'drain', r: 190, dmg: 3.6, st: 'yeu' },
    f: { name: 'Nhược Liễu Phù Phong', art: 'g_tim', st: 'toc', blink: true },
    g: { name: 'Xà Nữ Kinh · Vạn Xà Phệ Tâm', art: 'kientamma', r: 280, k: 2.1, st: 'doc', weather: 'petals' } },
  tadaouan: { name: 'Tạ Đạo Uẩn', sub: 'Thánh nữ Phạn Tâm Trai', walk: 'nv_tadaouan', fight: 'cb_tadaouan', col: [170, 220, 255], aura: 'bang', pt: 'ptc02',
    desc: 'Trích Tiên Minh Tâm Kiếm Quyết. Kiếm khí xa, Kim Cương Kinh hộ thể, Kiếm Linh Hóa Sinh.',
    j: { art: 'nguyetnha', name: 'Minh Tâm Kiếm' },
    k: { name: 'Nhất Kiếm Phân Tú Niệm', art: 'c_phantu', hit: 'g_ice', st: 'cham' },
    l: { name: 'Kim Cương Kinh', art: 'mv_ph_phatquang', kind: 'guard', st: 'kimchung', dur: 4, heal: 0.06 },
    f: { name: 'Thanh Minh Kiếm Tâm', art: 'nguyetnha', st: 'kien' },
    g: { name: 'Kiếm Linh Hóa Sinh', art: 'c_kiemlinh', r: 290, k: 2.3, st: 'cham', weather: 'sparkle' } },
  nguykhisuong: { name: 'Ngụy Khi Sương', sub: 'Vấn Đạo Tông · thiên sinh kiếm chủng', walk: 'nv_nguykhisuong', fight: 'cb_nguykhisuong', col: [235, 40, 60], aura: 'huyet', pt: 'pt_nks',
    desc: 'Thiên sinh kiếm chủng, dùng trường kiếm, hào quang kiếm khí huyết sắc. Huyết kiếm Vấn Đạo Tông: vết thương làm huyết mạch chảy ngược (Huyết Mạch Nghịch Lưu).',
    j: { art: 'nks_slash', name: 'Vấn Đạo Kiếm Pháp', st: 'nghichhuyet', p: 0.2, big: 1.6 },
    k: { name: 'Vấn Đạo Kiếm Khí', art: 'nks_kiemkhi', hit: 'g_huyet', st: 'nghichhuyet' },
    l: { name: 'Vấn Đạo Trảm · Huyết Kiếm Lạc', art: 'nks_kiemlac', kind: 'strike', r: 170, dmg: 4.5, st: 'nghichhuyet', drain: 0.35 },
    f: { name: 'Kiếm Trận Hộ Thân', art: 'nks_kiemtran', st: 'kien', r: 160, dmg: 2.4 },
    g: { name: 'Tịch Tử Kiếm Quyết · Đạo Yên Vạn Pháp Kiếp', art: 'nks_ult', r: 330, k: 2.9, st: 'nghichhuyet', weather: 'embers', hits: 2 },
    r: { name: 'Vạn Kiếm Quy Tông', art: 'nks_vankiem', r: 290, dmg: 3.2, waves: 3, st: 'nghichhuyet' } },
  covandao: { name: (CHARACTERS.covandao && CHARACTERS.covandao.name) || 'Cơ Vân Đạo', sub: 'Uyên Thông Thiên Đế truyền nhân', walk: 'covandao', fight: 'm_cvd', col: [180, 150, 255], aura: 'bang', pt: 'pt_cvd2',
    desc: 'Bắc Đẩu Thất Tinh, Phá Quân Thất Sát, Thiên Đế Cự Thủ và Nhất Kiếm của Uyên Thông Thiên Đế.',
    j: { art: 'sk_cvd_pq', name: 'Phá Quân Kiếm' },
    k: { name: 'Phá Quân Thất Sát', art: 'sk_cvd_pq', hit: 'sk_cvd_tt' },
    l: { name: 'Bắc Đẩu Thất Tinh', art: 'sk_cvd_tt', kind: 'stars', n: 7, r: 70, dmg: 1.4, st: 'cham' },
    f: { name: 'Vô Cực Hóa Kình', art: 'sk_cvd_ct', st: 'kien' },
    g: { name: 'Uyên Thông Thiên Đế · Nhất Kiếm', art: 'sk_cvd_kiem', r: 320, k: 2.6, weather: 'sparkle' } },
};
export const HERO_IDS = Object.keys(HEROES);
globalThis.__heroName = id => (HEROES[id || 'tadiem'] || HEROES.tadiem).name;
export const heroOf = st => (st && st.hero && st.hero !== 'tadiem' && HEROES[st.hero]) ? st.hero : null;
const rgb = c => `rgb(${c.join(',')})`;

// gắn nhân vật đã chọn vào người chơi vừa tạo ở loadScene (thân Tạ Diệm của thế giới đó chuyển sang người đi cùng)
if (globalThis.__OL_ONLY) HEROES.tadiem.fight = 'hf_tadiem';   // trang Online: Tạ Diệm có bộ đánh thường / thi triển riêng
export function applyHero(game) {
  const p = game.player, id = heroOf(game.state);
  game.heroBody = p.atlas;
  const pre = () => { const F = p.fightAtlas; if (F && F.need) F.need(); };   // xin tải trước bộ khung đánh, tới lúc ra đòn là có ngay
  if (!id || p.form === 'soul' || p.soul) { p.hero = null; if (HEROES.tadiem.fight && atlases[HEROES.tadiem.fight]) p.fightAtlas = atlases[HEROES.tadiem.fight]; pre(); return; }
  const H = HEROES[id], A = atlases[H.walk];
  if (!A) { p.hero = null; return; }
  p.hero = H; p.heroId = id; p.atlas = A; p.fightAtlas = atlases[H.fight] || A; pre();
}

// Tạ Diệm đi cùng: model đúng thân thể của hắn ở thế giới hiện tại
const RT = { buddy: null, swapped: new WeakSet() };
// (đã bỏ Tạ Diệm đi theo khi đổi nhân vật: gây khó hiểu; chỉ giữ việc thay NPC trùng nhân vật trong cảnh truyện)
export function heroActors(game) { return []; }
export function updateHero(game, dt) {
  const p = game.player; if (!p || !p.hero) { RT.buddy = null; return; }
  // NPC trùng với nhân vật đang điều khiển (vd. truyện cho Tần Tâm Từ xuất hiện): đổi thành Tạ Diệm đứng ở chỗ đó
  let swapNpc = null;
  for (const n of [...game.npcs, ...(game.extras || [])]) {
    if (!n || !n.def || !n.ch) continue;
    const cid = n.def.id;
    if (cid === p.heroId || (p.heroId === 'duchongnhan' && cid === 'tongchu')) {
      if (!RT.swapped.has(n)) { RT.swapped.add(n); n.atlas = game.heroBody || atlases.tadiem; n.label = 'Tạ Diệm'; n.tint = null; n.forms = null; }
      swapNpc = n;
    }
  }
  let b = RT.buddy;
  if (!b || b._scene !== game.scene) {
    b = RT.buddy = new NPC({ id: 'tadiem', x: p.x - 70, y: p.y + 24, dir: p.dir });
    b._scene = game.scene; b.label = 'Tạ Diệm'; b.followP = true; b.isBuddy = true;
  }
  b.atlas = game.heroBody || atlases.tadiem;
  b.hidden = !!(p.hidden || swapNpc || p.dead);
  if (b.hidden) { b.x = p.x - 70; b.y = p.y + 24; return; }
  // xa quá (dịch chuyển, chuyển cảnh trong truyện) thì hiện ngay cạnh
  if (Math.hypot(b.x - p.x, b.y - p.y) > 700) { b.x = p.x - 70; b.y = p.y + 24; }
  b.update(dt, game);
}

// ---- chiêu thức ----
export function heroHitFx(p, hx, hy, c, s) {
  const H = p.hero, J = H.j || {}, a0 = J.art && PFX[J.art] ? J.art : 'g_slash', ma = p.state && p.state.online && p._of ? nhMa(p._of, p.heroId) : '', art = ma ? nhPfx(PFX, a0, ma) : a0;   // mặc trang phục: nét chém đổi theo màu trang phục
  // đủ 4 hướng: chiêu đánh thường xoay theo hướng ra đòn (phải / dưới / trái / trên)
  const q = Math.round(c.ang / (Math.PI / 2)), a4 = q * Math.PI / 2, side = ((q % 4) + 4) % 4;   // 0 phải, 1 dưới, 2 trái, 3 trên
  // xen kẽ đòn chéo lên / chéo xuống (lật dọc) mà vẫn đúng hướng
  const v = c.i % 2 === 1, rot = side === 1 ? Math.PI / 2 : side === 3 ? -Math.PI / 2 : v ? Math.PI : 0, flip = side === 0 ? v : side === 2 ? !v : v;
  const big = (J.big || 1) * (s.knock ? 2.3 : 1.75);
  if (a0 === 'nks_slash' || /^sk_|^c_|^g_|^mv_/.test(art) || !PFX[art].pivot || PFX[art].pivot[0] > 40) pfx(art, hx + Math.cos(a4) * 10, hy - 50 + Math.sin(a4) * 8, { s: fitS(art, s.reach * big), speed: a0 === 'nks_slash' ? 1.6 : 1.5, world: true, rot, flip });
  else pfxDir(art, hx - Math.cos(a4) * 30, hy - 50, a4, { s: fitS(art, s.reach * (s.knock ? 2.2 : 1.7)), speed: 1.5, world: true });
  // (đã bỏ vệt chém tự vẽ bằng code: chỉ dùng hiệu ứng từ ảnh)
}
export function heroOnHit(p, e) { const J = p.hero && p.hero.j; if (J && J.st && Math.random() < (J.p ?? 0.2) * heroCls(p.state).status) applyStatus(e, J.st, 3); }
export function heroProj(p, pj) {
  const K = p.hero.k || {}; if (!K.art || !PFX[K.art]) return;
  pj.heroArt = K.art; pj.heroHit = K.hit && PFX[K.hit] ? K.hit : K.art; pj.heroCol = p.hero.col; pj.heroSt = K.st || null; pj.bloom = false;
}
export function heroCast(p, key) {
  const H = p.hero, S = H && H[key]; if (!S) return;
  if (key === 'k' || key === 'g') p.heroPose = { anim: key === 'g' ? 'ult' : 'cast', t: 0, dur: key === 'g' ? 0.7 : 0.35 };
  addText(p.x, p.y - 150, S.name, rgb(H.col), key === 'g' ? 22 : 17);
  if (key === 'l' && S.art && PFX[S.art] && S.kind !== 'stars' && S.kind !== 'strike') pfx(S.art, p.x, p.y - 20, { s: fitS(S.art, 180), speed: 1.2, world: true });
}

// ---- BỘ CHIÊU RIÊNG (không dùng công pháp của Tạ Diệm): K phóng chiêu, L bí kĩ, F hộ thân, G tuyệt kĩ; có ngay từ đầu ----
export const HERO_CD = { 'hero.r': { cd: 16, cost: 40 }, 'hero.k': { cd: 1.1, cost: 10 }, 'hero.l': { cd: 8, cost: 22 }, 'hero.f': { cd: 7, cost: 14 }, 'hero.g': { cd: 10, cost: 35 } };
globalThis.__heroCD = HERO_CD;
const CRISP = 3;   // hệ số phóng tối đa của ảnh hiệu ứng chiêu: lớn hơn sẽ nhòe
const heroDmg = (p, k) => (14 + (p.realmL || 0) * 2) * k * heroCls(p.state).kit;
export function heroKeys(p, game, input, mx, my) {
  if (game.noAttack) return;
  const H = p.hero, hit = (...ks) => ks.some(k => input.hit(k)), basic = game.basicOnly;
  const C = heroCls(p.state), AR = C.area || 1;
  const go = id => { const c = HERO_CD[id]; if (p.cd[id] > 0) return false; p.sideT = 0; if (p.qi < c.cost) { addText(p.x, p.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return false; } p.qi -= c.cost; p.cd[id] = c.cd * (C.castCd || 1); return true; };
  if (basic && hit('k', '2', 'l', '3', 'f', '6')) { addText(p.x, p.y - 130, 'Chỉ dùng đòn cơ bản', '#ffe7a8', 16); return; }
  // K: chiêu phóng xa
  if ((hit('k', '2') || input.mouse.rclicked) && go('hero.k')) {
    const a = p.aim(game); p.dir = dir8(Math.cos(a), Math.sin(a));
    p.atkT = 0.3; heroCast(p, 'k');
    { const pj = new Projectile(p.x + Math.cos(a) * 30, p.y - 45 + Math.sin(a) * 20, a, { dmg: heroDmg(p, 1.6), pierce: true, homing: (p.realmL || 0) >= 5, life: 1, owner: p, speed: 820 }); heroProj(p, pj); game.projectiles.push(pj); }
    bus.emit('sfx', 'hgkc');
  }
  // L: bí kĩ riêng
  if (hit('l', '3') && go('hero.l')) {
    const L = { ...(H.l || {}), r: ((H.l || {}).r || 160) * AR }; heroCast(p, 'l'); bus.emit('sfx', 'soul');
    const near = r => game.enemies.filter(e => !e.dead && !e.yielded && Math.hypot(e.x - p.x, (e.y - p.y) * 1.3) < r);
    if (L.kind === 'heal') { const h = Math.round(Math.min(p.maxHp - p.hp, p.maxHp * L.heal * heroCls(p.state).heal)); p.hp += h; if (h > 0) addText(p.x, p.y - 130, '+' + h, '#9ff0b0', 22); for (const e of near(L.r)) { damage(e, heroDmg(p, L.dmg), p, { stagger: 0.5 }); if (L.st) applyStatus(e, L.st, 3); } }
    else if (L.kind === 'drain') { let sum = 0; for (const e of near(L.r)) { const hp0 = e.hp; damage(e, heroDmg(p, L.dmg), p, { stagger: 0.5 }); sum += Math.max(0, hp0 - e.hp); if (L.st) applyStatus(e, L.st, 3); } const h = Math.round(Math.min(p.maxHp - p.hp, (sum * 0.4 + p.maxHp * 0.03) * heroCls(p.state).heal)); p.hp += h; if (h > 0) addText(p.x, p.y - 130, '+' + h, '#9ff0b0', 20); }
    else if (L.kind === 'strike') { const a = p.aim(game), cx = p.x + Math.cos(a) * 170, cy = p.y + Math.sin(a) * 115;
      if (PFX[L.art]) pfx(L.art, cx, cy, { s: Math.min(fitS(L.art, L.r * 2.6), CRISP), speed: 1, world: true });
      setTimeout(() => { let sum = 0; for (const e of game.enemies) if (!e.dead && !e.yielded && Math.hypot(e.x - cx, (e.y - cy) * 1.3) < L.r + 20) { const h0 = e.hp; damage(e, heroDmg(p, L.dmg), p, { stagger: 0.8 }); sum += Math.max(0, h0 - e.hp); if (L.st) applyStatus(e, L.st, 4); }
        fx.shake = Math.max(fx.shake, 9); const h = Math.round(Math.min(p.maxHp - p.hp, sum * (L.drain || 0))); if (h > 0) { p.hp += h; addText(p.x, p.y - 130, '+' + h, '#9ff0b0', 20); } }, 330); }
    else if (L.kind === 'guard') { applyStatus(p, L.st, L.dur); const h = Math.round(Math.min(p.maxHp - p.hp, p.maxHp * (L.heal || 0) * heroCls(p.state).heal)); p.hp += h; }
    else if (L.kind === 'stars') { const a = p.aim(game), cx = p.x + Math.cos(a) * 160, cy = p.y + Math.sin(a) * 110;
      for (let i = 0; i < L.n; i++) setTimeout(() => { const x = cx + (Math.random() - 0.5) * 220, y = cy + (Math.random() - 0.5) * 150; if (PFX[L.art]) pfx(L.art, x, y - 20, { s: fitS(L.art, L.r * 2.2), speed: 1.4, world: true });
        for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - x, (e.y - y) * 1.3) < L.r + 20) { damage(e, heroDmg(p, L.dmg), p, { stagger: 0.3 }); if (L.st) applyStatus(e, L.st, 2); } }, 90 * i); }
    addFx('shock', p.x, p.y, { life: 0.5, R: (L.r || 160), col: H.col, world: true });
  }
  // R: chiêu lớn thứ hai (vd. Vạn Kiếm Quy Tông của Ngụy Khi Sương): vạn kiếm xoáy về điểm ngắm, hút kẻ địch vào rồi chém nhiều đợt
  if (H.r && hit('r') && go('hero.r')) {
    const R = { ...H.r, r: H.r.r * AR }, a = p.aim(game), cx = p.x + Math.cos(a) * 190, cy = p.y + Math.sin(a) * 125;
    p.heroPose = { anim: 'ult', t: 0, dur: 0.8 }; p.atkT = 0.6; addText(p.x, p.y - 150, R.name, rgb(H.col), 22); bus.emit('sfx', 'soul'); fx.shake = Math.max(fx.shake, 8);
    if (PFX[R.art]) pfx(R.art, cx, cy - 30, { s: Math.min(fitS(R.art, R.r * 2.1), CRISP), speed: 1, world: true });
    for (let w = 0; w < (R.waves || 1); w++) setTimeout(() => {
      for (const e of game.enemies) { if (e.dead || e.yielded) continue; const dx = cx - e.x, dy = cy - e.y, d = Math.hypot(dx, dy * 1.3); if (d > R.r + 40) continue;
        if (w < (R.waves || 1) - 1 && d > 30) { e.kx = dx / d * 420; e.ky = dy / d * 300; }   // quy tông: kéo về tâm
        damage(e, heroDmg(p, R.dmg * (w === (R.waves || 1) - 1 ? 1.6 : 1)), p, { stagger: 0.5 }); if (R.st) applyStatus(e, R.st, 4); }
      fx.shake = Math.max(fx.shake, w === (R.waves || 1) - 1 ? 16 : 7);
    }, 380 + w * 320);
  }
  // F: hộ thân
  if (!(game && game.arena && game.arena.cd === 'dq') && hit('f', '6') && go('hero.f')) {
    const F = { ...(H.f || {}), r: (H.f || {}).r ? H.f.r * AR : 0 }; heroCast(p, 'f'); p.invuln = Math.max(p.invuln || 0, 0.3); applyStatus(p, F.st || 'kien', 3);
    if (F.blink) { const v = mx || my ? [mx, my] : [Math.cos(p.aim(game)), Math.sin(p.aim(game))], l = Math.hypot(v[0], v[1]) || 1; p.dashV = [v[0] / l, v[1] / l]; p.dashT = 0.2; p.dashSp = 1000; }
    if (F.art && PFX[F.art]) pfx(F.art, p.x, p.y - (F.r ? 10 : 40), { s: Math.min(fitS(F.art, F.r ? F.r * 2.3 : 170), CRISP), speed: F.r ? 1.1 : 1.4, world: true });
    if (F.r) setTimeout(() => { for (const e of game.enemies) if (!e.dead && !e.yielded && Math.hypot(e.x - p.x, (e.y - p.y) * 1.3) < F.r + 20) { damage(e, heroDmg(p, F.dmg || 1), p, { stagger: 0.5 }); const k = Math.atan2(e.y - p.y, e.x - p.x); e.kx = Math.cos(k) * 360; e.ky = Math.sin(k) * 260; } }, 250);
    bus.emit('sfx', 'parry');
  }
}

// bảng chỉ số bộ chiêu thứ nhất (tab Kĩ năng): số liệu tính theo cảnh giới + hệ tu hiện tại
export function heroKitRows(p) {
  const H = p.hero; if (!H) return [];
  const C = heroCls(p.state), n = v => Math.round(v), cdx = id => Math.round(HERO_CD[id].cd * (C.castCd || 1) * 10) / 10, cost = id => HERO_CD[id].cost, st = id => STATUS_NAME(id), AR = C.area || 1;
  const rows = [];
  rows.push([`J · ${H.j.name}`, [`Đánh thường ×${C.basic}`, `Tầm ×${C.reach}`, `Tốc đánh ×${C.atkSpd || 1}`, H.j.st ? `${Math.round((H.j.p ?? 0.2) * C.status * 100)}% ${st(H.j.st)}` : null], 'Đánh thường']);
  rows.push([`K · ${H.k.name}`, [`Sát thương ${n(heroDmg(p, 1.6))}`, 'Xuyên thấu', `Chân khí ${cost('hero.k')}`, `Hồi ${cdx('hero.k')}s`, H.k.st ? st(H.k.st) : null], 'Chiêu']);
  const L = H.l, Lr = n((L.r || 160) * AR);
  const ld = L.kind === 'heal' ? [`Hồi ${Math.round(L.heal * C.heal * 100)}% máu`, `Sát thương ${n(heroDmg(p, L.dmg))}`, `Phạm vi ${Lr}`] : L.kind === 'drain' ? [`Sát thương ${n(heroDmg(p, L.dmg))}`, `Phạm vi ${Lr}`, 'Hút 40% thành máu'] : L.kind === 'guard' ? [`${st(L.st)} ${L.dur}s`, `Hồi ${Math.round((L.heal || 0) * C.heal * 100)}% máu`] : L.kind === 'stars' ? [`${L.n} sao × ${n(heroDmg(p, L.dmg))}`, `Phạm vi mỗi sao ${n(L.r * AR)}`] : L.kind === 'strike' ? [`Sát thương ${n(heroDmg(p, L.dmg))}`, `Phạm vi ${Lr}`, `Hút ${Math.round((L.drain || 0) * 100)}%`] : [];
  rows.push([`L · ${L.name}`, [...ld, `Chân khí ${cost('hero.l')}`, `Hồi ${cdx('hero.l')}s`, L.st && L.kind !== 'guard' ? st(L.st) : null], 'Bí kĩ']);
  rows.push([`F · ${H.f.name}`, [`${st(H.f.st || 'kien')} 3s`, H.f.r ? `Sát thương ${n(heroDmg(p, H.f.dmg || 1))}` : null, H.f.r ? `Phạm vi ${n(H.f.r * AR)}` : null, `Chân khí ${cost('hero.f')}`, `Hồi ${cdx('hero.f')}s`], 'Hộ thân']);
  const G = H.g;
  rows.push([`G · ${G.name}`, [`Sát thương ${n(heroDmg(p, 4.5) * G.k)}`, G.hits > 1 ? `+ đợt hai ${n(heroDmg(p, 4.5) * G.k * 0.5)}` : null, `Phạm vi ${n(G.r * AR)}`, `Chân khí ${cost('hero.g')}`, `Hồi ${cdx('hero.g')}s`, G.st ? st(G.st) : null], 'Tuyệt kĩ']);
  if (H.r) rows.push([`R · ${H.r.name}`, [`3 đợt × ${n(heroDmg(p, H.r.dmg))}`, `đợt cuối ${n(heroDmg(p, H.r.dmg * 1.6))}`, `Phạm vi ${n(H.r.r * AR)}`, 'Kéo địch vào tâm', `Chân khí ${cost('hero.r')}`, `Hồi ${cdx('hero.r')}s`], 'Tuyệt kĩ']);
  for (const r of rows) r[1] = r[1].filter(Boolean);
  return rows;
}
const STATUS_NAME = id => (globalThis.__STATUS && globalThis.__STATUS[id] && globalThis.__STATUS[id].name) || id;
globalThis.__heroKitRows = heroKitRows;
// tuyệt kĩ (G): đòn lớn quanh vị trí nhắm, dùng ảnh hiệu ứng riêng của nàng
export function heroUlt(p, game) {
  const G = p.hero.g, cost = 35;
  if (p.cd['hero.g'] > 0) return;
  if (p.qi < cost) { addText(p.x, p.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return; }
  p.qi -= cost; p.cd['hero.g'] = 10 * (heroCls(p.state).castCd || 1); p.atkT = 0.6;
  const base = heroDmg(p, 4.5), GR = G.r * (heroCls(p.state).area || 1);
  const a = p.aim(game), d = 170, cx = p.x + Math.cos(a) * d, cy = p.y + Math.sin(a) * d * 0.7;
  heroCast(p, 'g'); (p.bf = p.bf || {}).ultT = 1.6; if (G.weather) setWeather(G.weather, 6);
  { const S = SIG[p.heroId]; if (S && S.buff) applyStatus(p, S.buff[0], S.buff[1]); }   // hiệu ứng riêng: tuyệt kĩ gia thân
  bus.emit('sfx', /phuong/.test(G.art) ? 'phoenix' : 'soul'); fx.shake = Math.max(fx.shake, 12);
  if (PFX[G.art]) pfx(G.art, cx, cy, { s: Math.min(fitS(G.art, GR * 2.2), CRISP), speed: 1, world: true, fb: 'g_heavy' });   // không phóng quá to để giữ nét
  addFx('shock', cx, cy, { life: 0.8, R: GR * 1.3, col: p.hero.col, world: true });
  if (G.hits > 1) setTimeout(() => { for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - cx, (e.y - cy) * 1.35) < GR * 0.6) damage(e, base * G.k * 0.5, p, { stagger: 0.6 }); fx.shake = Math.max(fx.shake, 14); }, 650);
  setTimeout(() => {
    for (const e of game.enemies) {
      if (e.dead || Math.hypot(e.x - cx, (e.y - cy) * 1.35) > GR) continue;
      damage(e, base * G.k, p, { stagger: 1 }); if (G.st) applyStatus(e, G.st, 4);
      const k = Math.atan2(e.y - cy, e.x - cx); e.kx = Math.cos(k) * 420; e.ky = Math.sin(k) * 300;
    }
    for (let i = 0; i < 22; i++) particle(cx + (Math.random() - 0.5) * G.r, cy - 20, { vx: (Math.random() - 0.5) * 300, vy: -120 - Math.random() * 220, g: 380, life: 0.8, size: 5, col: p.hero.col, shape: 'ember' });
  }, 320);
}
export const heroKeyName = (st, key, def, short) => { const id = heroOf(st); if (!id) return def; if (short) return (HERO_SHORT[id] || {})[key] || def; const S = HEROES[id][key]; return (S && S.name) || def; };
globalThis.__heroKeyName = heroKeyName;

export const HERO_SHORT = {"duchongnhan": {"j": "Ma Diễm", "k": "Liên Hoa", "l": "Hồi Hỏa", "f": "Hộ Thân", "g": "Phượng Hoàng"}, "tantamtu": {"j": "Phù Phong", "k": "Kiếm Chỉ", "l": "Thải Bổ", "f": "Liễu Ảnh", "g": "Vạn Xà"}, "tadaouan": {"j": "Minh Tâm", "k": "Phân Tú", "l": "Kim Cương", "f": "Kiếm Tâm", "g": "Kiếm Linh"}, "nguykhisuong": {"j": "Kiếm Pháp", "k": "Kiếm Khí", "l": "Kiếm Lạc", "f": "Kiếm Trận", "g": "Tịch Tử", "r": "Vạn Kiếm"}, "covandao": {"j": "Phá Quân", "k": "Thất Sát", "l": "Bắc Đẩu", "f": "Hóa Kình", "g": "Thiên Đế"}};
