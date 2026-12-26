// 6 NHÂN VẬT CHÍNH: model đi lại, model ra đòn và nét chém đánh thường.
import { atlases } from './entities.js?v=317196';
import { pfx, pfxDir, fitS, PFX } from './combat.js?v=317196';
import { nhMa, nhPfx } from './olnhuom.js?v=317196';

export const HEROES = {
  tadiem: { name: 'Tạ Diệm', walk: 'tadiem', fight: 'hf_tadiem' },
  duchongnhan: { name: 'Dục Hồng Nhan', walk: 'duchongnhan', fight: 'm_dhn1', j: { art: 'madiem' } },
  tantamtu: { name: 'Tần Tâm Từ', walk: 'tantamtu', fight: 'tantamtu2', j: { art: 'g_tim' } },
  tadaouan: { name: 'Tạ Đạo Uẩn', walk: 'nv_tadaouan', fight: 'cb_tadaouan', j: { art: 'nguyetnha' } },
  nguykhisuong: { name: 'Ngụy Khi Sương', walk: 'nv_nguykhisuong', fight: 'cb_nguykhisuong', j: { art: 'nks_slash', big: 1.6 } },
  covandao: { name: 'Cơ Vân Đạo', walk: 'covandao', fight: 'm_cvd', j: { art: 'sk_cvd_pq' } },
};

// gắn nhân vật đã chọn vào người chơi vừa tạo ở loadScene
export function applyHero(game) {
  const p = game.player, st = game.state, id = st && st.hero && st.hero !== 'tadiem' && HEROES[st.hero] ? st.hero : null;
  const pre = () => { const F = p.fightAtlas; if (F && F.need) F.need(); };   // xin tải trước bộ khung đánh, tới lúc ra đòn là có ngay
  if (!id) { p.hero = null; if (atlases[HEROES.tadiem.fight]) p.fightAtlas = atlases[HEROES.tadiem.fight]; pre(); return; }
  const H = HEROES[id], A = atlases[H.walk];
  if (!A) { p.hero = null; return; }
  p.hero = H; p.heroId = id; p.atlas = A; p.fightAtlas = atlases[H.fight] || A; pre();
}

// nét chém đánh thường của các phái cận chiến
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
