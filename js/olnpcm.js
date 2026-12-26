// NPC có hoạt ảnh đứng riêng (bản Online): tranh Gemini 4 × 2 khung, thở nhẹ, áo bay; khung sau hiện dần đè lên khung trước nên không giật
//  def.to = tên tờ ảnh (assets/olu_np_<tên>), chân ở mép dưới ô; dùng cho Nguyệt Lão (olyen.js), ba thương nhân (olbuon.js)
import { NPC } from './entities.js?v=290176';
import { CHARACTERS, SCENES, DIALOGUE } from './data.js?v=290176';
import { art } from './olart.js?v=290176';
import { NPC_FN } from './olcity.js?v=290176';

const SEQ = [0, 1, 2, 3, 3, 7, 6, 5, 5, 4, 0, 0], H = 132;
const d0 = NPC.prototype.draw;
NPC.prototype.draw = function (ctx) {
  const k = this.def && this.def.to, im = k ? art('olu_np_' + k) : null; if (!k) return d0.call(this, ctx); if (!im || this.alpha === 0) return;
  const w = im.width / 4, h = im.height / 2, t = performance.now() / 420 + this.x * 0.01, i = Math.floor(t), f = t - i, s = H / h, m = Math.max(0, (f - 0.45) / 0.55), one = (n, a) => { const q = SEQ[n % SEQ.length]; ctx.globalAlpha = a; ctx.drawImage(im, (q & 3) * w, (q >> 2) * h, w, h, this.x - w * s / 2, this.y - h * s + 4, w * s, h * s); };
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(this.x, this.y, 26, 9, 0, 0, 7); ctx.fill(); const a0 = ctx.globalAlpha; one(i, a0); if (m > 0 && SEQ[(i + 1) % SEQ.length] !== SEQ[i % SEQ.length]) one(i + 1, a0 * m); ctx.globalAlpha = a0;
};
// thêm một NPC vào bản đồ: id nhân vật, tờ ảnh, nhãn, lời chào, các nút chức năng
export function themNpc(id, name, to, P, greet, opts) {
  if (!CHARACTERS[id]) CHARACTERS[id] = { name, atlas: 'dongmon', portrait: 'pt_' + id }; const talk = 'olc_x_' + id; DIALOGUE[talk] = [[id, greet]]; NPC_FN[id] = { greet, opts };
  for (const [sid, x, y] of P) { const S = SCENES[sid]; if (S) S.npcs = [...(S.npcs || []), { id, x, y, dir: 0, label: name, talk, fn: id, greet, to, moi: 1 }]; }
}
