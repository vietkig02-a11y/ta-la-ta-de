// CHỌN NHÂN VẬT: đổi người điều khiển (cốt truyện vẫn của Tạ Diệm; Tạ Diệm đi cùng và vẫn có mặt trong các cảnh).
// Mỗi nàng dùng model đi lại + model chiến đấu riêng, bộ chiêu riêng (tên, hiệu ứng, trạng thái) trên khung phím của Tạ Diệm.
import { atlases, NPC } from './entities.js?v=518318';
import { CHARACTERS } from './data.js?v=518318';
import { pfx, pfxDir, addFx, addText, fx, fitS, PFX, particle, applyStatus, damage, setWeather, SIG } from './combat.js?v=518318';
import { bus } from './core.js?v=518318';

export const HEROES = {
  tadiem: { name: 'Tạ Diệm', sub: 'Ký chủ Hệ thống · đệ tử Ma Tình Tông', walk: 'tadiem', col: [255, 150, 200],
    desc: 'Nhân vật chính của truyện. Quyền cước, Hoa Gian Kiếm Chỉ, Niết Bàn Chỉ, Thiên Ma Cực Lạc công.' },
  duchongnhan: { name: 'Dục Hồng Nhan', sub: 'Tông chủ Ma Tình Tông', walk: 'duchongnhan', fight: 'm_dhn1', col: [255, 120, 80], aura: 'phuong', pt: 'pt_dhn',
    desc: 'Ma công hệ hỏa. Chưởng lực thiêu đốt, tuyệt kĩ gọi Phượng Hoàng.',
    j: { art: 'madiem', name: 'Ma Diễm chưởng', st: 'bong', p: 0.25 },
    k: { name: 'Dục Hỏa Liên Hoa', art: 'madiem', hit: 'g_madiem', st: 'bong' },
    l: { name: 'Phượng Hoàng Niết Bàn', art: 'sk_dhn_nb' },
    f: { name: 'Dục Hỏa Hộ Thân' },
    g: { name: 'Ma Thai Dục Tiên Thể · Phượng Hoàng', art: 'phuonghoang', r: 300, k: 2.4, st: 'bong', weather: 'embers' } },
  tantamtu: { name: 'Tần Tâm Từ', sub: 'Ma Ngọc mỹ nhân · Ma Tình Tông', walk: 'tantamtu', fight: 'tantamtu2', col: [240, 130, 210], aura: 'ma', pt: 'pt_ttt',
    desc: 'Hoa Gian Kiếm Chỉ, Xà Nữ Kinh và Hoan Hỉ bí pháp. Đánh nhanh, khống chế bằng độc xà.',
    j: { art: 'g_tim', name: 'Nhược Liễu Phù Phong' },
    k: { name: 'Hoa Gian Kiếm Chỉ' },
    l: { name: 'Hoan Hỉ Bí Pháp · Thải Bổ', art: 'sk_dht2' },
    f: { name: 'Nhược Liễu Phù Phong' },
    g: { name: 'Xà Nữ Kinh · Vạn Xà Phệ Tâm', art: 'kientamma', r: 280, k: 2.1, st: 'doc', weather: 'petals' } },
  tadaouan: { name: 'Tạ Đạo Uẩn', sub: 'Thánh nữ Phạn Tâm Trai', walk: 'nv_tadaouan', fight: 'cb_tadaouan', col: [170, 220, 255], aura: 'bang', pt: null,
    desc: 'Trích Tiên Minh Tâm Kiếm Quyết. Kiếm khí xa, Kim Cương Kinh hộ thể, Kiếm Linh Hóa Sinh.',
    j: { art: 'nguyetnha', name: 'Minh Tâm Kiếm' },
    k: { name: 'Nhất Kiếm Phân Tú Niệm', art: 'c_phantu', hit: 'g_ice', st: 'cham' },
    l: { name: 'Kim Cương Kinh', art: 'mv_ph_phatquang' },
    f: { name: 'Thanh Minh Kiếm Tâm' },
    g: { name: 'Kiếm Linh Hóa Sinh', art: 'c_kiemlinh', r: 290, k: 2.3, st: 'cham', weather: 'sparkle' } },
  nguykhisuong: { name: 'Ngụy Khi Sương', sub: 'Vấn Đạo Tông · thiên sinh kiếm chủng', walk: 'nv_nguykhisuong', fight: 'cb_nguykhisuong', col: [235, 40, 60], aura: 'huyet', pt: 'pt_nks',
    desc: 'Huyết kiếm Vấn Đạo Tông: vết thương làm huyết mạch chảy ngược (Huyết Mạch Nghịch Lưu).',
    j: { art: 'g_huyet', name: 'Vấn Đạo Kiếm Pháp', st: 'nghichhuyet', p: 0.2 },
    k: { name: 'Vấn Đạo Kiếm Khí', art: 'kiemvu', hit: 'g_huyet', st: 'nghichhuyet' },
    l: { name: 'Huyết Kiếm Dưỡng Thân', art: 'huyetlien' },
    f: { name: 'Kiếm Trận Hộ Thân' },
    g: { name: 'Tịch Tử Kiếm Quyết', art: 'huyetlien', r: 300, k: 2.5, st: 'nghichhuyet', weather: 'embers' } },
  covandao: { name: (CHARACTERS.covandao && CHARACTERS.covandao.name) || 'Cơ Vân Đạo', sub: 'Uyên Thông Thiên Đế truyền nhân', walk: 'covandao', fight: 'm_cvd', col: [180, 150, 255], aura: 'bang', pt: 'pt_cvd2',
    desc: 'Bắc Đẩu Thất Tinh, Phá Quân Thất Sát, Thiên Đế Cự Thủ và Nhất Kiếm của Uyên Thông Thiên Đế.',
    j: { art: 'sk_cvd_pq', name: 'Phá Quân Kiếm' },
    k: { name: 'Phá Quân Thất Sát', art: 'sk_cvd_pq', hit: 'sk_cvd_tt' },
    l: { name: 'Bắc Đẩu Thất Tinh', art: 'sk_cvd_tt' },
    f: { name: 'Vô Cực Hóa Kình' },
    g: { name: 'Uyên Thông Thiên Đế · Nhất Kiếm', art: 'sk_cvd_kiem', r: 320, k: 2.6, weather: 'sparkle' } },
};
export const HERO_IDS = Object.keys(HEROES);
export const heroOf = st => (st && st.hero && st.hero !== 'tadiem' && HEROES[st.hero]) ? st.hero : null;
const rgb = c => `rgb(${c.join(',')})`;

// gắn nhân vật đã chọn vào người chơi vừa tạo ở loadScene (thân Tạ Diệm của thế giới đó chuyển sang người đi cùng)
export function applyHero(game) {
  const p = game.player, id = heroOf(game.state);
  game.heroBody = p.atlas;
  if (!id || p.form === 'soul' || p.soul) { p.hero = null; return; }
  const H = HEROES[id], A = atlases[H.walk];
  if (!A) { p.hero = null; return; }
  p.hero = H; p.heroId = id; p.atlas = A; p.fightAtlas = atlases[H.fight] || A;
}

// Tạ Diệm đi cùng: model đúng thân thể của hắn ở thế giới hiện tại
const RT = { buddy: null, swapped: new WeakSet() };
export function heroActors(game) { const b = RT.buddy; return b && !b.hidden && game.player && game.player.hero ? [b] : []; }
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
  const H = p.hero, J = H.j || {}, art = J.art && PFX[J.art] ? J.art : 'g_slash';
  if (/^sk_|^c_|^g_|^mv_/.test(art) || !PFX[art].pivot || PFX[art].pivot[0] > 40) pfx(art, hx, hy - 50, { s: fitS(art, s.reach * (s.knock ? 2.4 : 1.8)), speed: 1.5, world: true });
  else pfxDir(art, hx - Math.cos(c.ang) * 30, hy - 50, c.ang, { s: fitS(art, s.reach * (s.knock ? 2.2 : 1.7)), speed: 1.5, world: true });
  fx.list.push({ kind: 'crescent', x: hx, y: hy - 46, t: 0, life: 0.24, ang: c.ang, R: s.reach * 0.85, w: s.knock ? 24 : 16, col: H.col, flip: c.i % 2 === 1, world: true });
}
export function heroOnHit(p, e) { const J = p.hero && p.hero.j; if (J && J.st && Math.random() < (J.p ?? 0.2)) applyStatus(e, J.st, 3); }
export function heroProj(p, pj) {
  const K = p.hero.k || {}; if (!K.art || !PFX[K.art]) return;
  pj.heroArt = K.art; pj.heroHit = K.hit && PFX[K.hit] ? K.hit : K.art; pj.heroCol = p.hero.col; pj.heroSt = K.st || null; pj.bloom = false;
}
export function heroCast(p, key) {
  const H = p.hero, S = H && H[key]; if (!S) return;
  if (key === 'k' || key === 'g') p.heroPose = { anim: key === 'g' ? 'ult' : 'cast', t: 0, dur: key === 'g' ? 0.7 : 0.35 };
  addText(p.x, p.y - 150, S.name, rgb(H.col), key === 'g' ? 22 : 17);
  if (key === 'l' && S.art && PFX[S.art]) pfx(S.art, p.x, p.y - 20, { s: fitS(S.art, 180), speed: 1.2, world: true });
}
// tuyệt kĩ (G): đòn lớn quanh vị trí nhắm, dùng ảnh hiệu ứng riêng của nàng
export function heroUlt(p, game) {
  const G = p.hero.g, cost = 35;
  if (p.cd['hero.g'] > 0) return;
  if (p.qi < cost) { addText(p.x, p.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return; }
  p.qi -= cost; p.cd['hero.g'] = 10; p.atkT = 0.6;
  const a = p.aim(game), d = 170, cx = p.x + Math.cos(a) * d, cy = p.y + Math.sin(a) * d * 0.7;
  heroCast(p, 'g'); (p.bf = p.bf || {}).ultT = 1.6; if (G.weather) setWeather(G.weather, 6);
  { const S = SIG[p.heroId]; if (S && S.buff) applyStatus(p, S.buff[0], S.buff[1]); }   // hiệu ứng riêng: tuyệt kĩ gia thân
  bus.emit('sfx', /phuong/.test(G.art) ? 'phoenix' : 'soul'); fx.shake = Math.max(fx.shake, 12);
  if (PFX[G.art]) pfx(G.art, cx, cy, { s: fitS(G.art, G.r * 2.2), speed: 1, world: true, fb: 'g_heavy' });
  addFx('shock', cx, cy, { life: 0.8, R: G.r * 1.3, col: p.hero.col, world: true });
  const base = 30 + (p.realmL || 0) * 6;
  setTimeout(() => {
    for (const e of game.enemies) {
      if (e.dead || Math.hypot(e.x - cx, (e.y - cy) * 1.35) > G.r) continue;
      damage(e, base * G.k, p, { stagger: 1 }); if (G.st) applyStatus(e, G.st, 4);
      const k = Math.atan2(e.y - cy, e.x - cx); e.kx = Math.cos(k) * 420; e.ky = Math.sin(k) * 300;
    }
    for (let i = 0; i < 22; i++) particle(cx + (Math.random() - 0.5) * G.r, cy - 20, { vx: (Math.random() - 0.5) * 300, vy: -120 - Math.random() * 220, g: 380, life: 0.8, size: 5, col: p.hero.col, shape: 'ember' });
  }, 320);
}
export const heroKeyName = (st, key, def, short) => { const id = heroOf(st); if (!id) return def; if (short) return (HERO_SHORT[id] || {})[key] || def; const S = HEROES[id][key]; return (S && S.name) || def; };
globalThis.__heroKeyName = heroKeyName;

export const HERO_SHORT = {"duchongnhan": {"j": "Ma Diễm", "k": "Liên Hoa", "l": "Hồi Hỏa", "f": "Hộ Thân", "g": "Phượng Hoàng"}, "tantamtu": {"j": "Phù Phong", "k": "Kiếm Chỉ", "l": "Thải Bổ", "f": "Liễu Ảnh", "g": "Vạn Xà"}, "tadaouan": {"j": "Minh Tâm", "k": "Phân Tú", "l": "Kim Cương", "f": "Kiếm Tâm", "g": "Kiếm Linh"}, "nguykhisuong": {"j": "Kiếm Pháp", "k": "Kiếm Khí", "l": "Dưỡng Thân", "f": "Kiếm Trận", "g": "Tịch Tử"}, "covandao": {"j": "Phá Quân", "k": "Thất Sát", "l": "Bắc Đẩu", "f": "Hóa Kình", "g": "Thiên Đế"}};
