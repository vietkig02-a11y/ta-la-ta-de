// ĐẶT LẠI HOẠT ĐỘNG để thử nghiệm: lượt trong ngày, giờ hồi sinh của boss, nhiệm vụ bang, thôn phệ…
import { toast } from './ui.js?v=570622';
import { bus } from './core.js?v=570622';
import { save } from './quest.js?v=570622';
import { actState } from './olinst.js?v=570622';
import { bossForget } from './olboss.js?v=570622';
import { askBox } from './olbao.js?v=570622';

// what: 'war' chỉ bang chiến · 'all' mọi hoạt động kể cả boss
export function resetAct(game, what = 'all') {
  const o = game.state.ol, A = actState(o);
  if (what === 'war') { A.war = 0; if (o.bang) { o.bang.day = null; o.bang.ask = {}; } }
  else {
    A.team = A.war = A.sweep = A.than = A.tamma = A.bc = A.sd = A.son = A.lien = 0; if (o.xs) o.xs = { ruou: o.xs.ruou, moc: o.xs.moc }; if (o.gh) { o.gh.day = null; o.gh.tnx = {}; } if (o.ngh) o.ngh.hai = {}; if (o.vdai) o.vdai.n = 0; o.bd3 = null; o.bt = {}; o.wbSay = {}; bossForget(game); if (globalThis.__olWbXoa) globalThis.__olWbXoa(); if (o.dg) o.dg.day = null; if (o.bang) { o.bang.day = null; o.bang.ask = {}; }
    if (globalThis.__olBuonMoi) globalThis.__olBuonMoi(o); if (o.pets) { o.pets.day = null; o.pets.eat = null; for (const p of o.pets.list || []) p.fu = null; } o.q = null; o.tham = null; o.bxhD = null; if (globalThis.__olLm) globalThis.__olLm.datLai();
  }
  bus.emit('sfx', 'uong_thuoc'); save(game.state);
  toast(what === 'war' ? 'Đã đặt lại lượt bang chiến và nhiệm vụ bang.' : 'Đã đặt lại mọi hoạt động: võ đài, luận võ, phó bản, công sơn thủ sơn, đại chiến liên server, bí cảnh, thiên cơ, truy nã, thần minh, tâm ma, bang chiến, ải thử luyện, boss phòng, Yêu Đế thế giới, linh mạch, thưởng hạng, đi buôn, nhiệm vụ ngày.', true);
}
export const askReset = (game, what) => askBox({ title: what === 'war' ? 'Đặt lại bang chiến?' : 'Đặt lại mọi hoạt động?', icon: (c, x, y, s) => { c.save(); c.translate(x + s / 2, y + s / 2); c.strokeStyle = '#ffd76a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, s * 0.3, -0.4, 4.4); c.stroke(); c.fillStyle = '#ffd76a'; c.beginPath(); c.moveTo(s * 0.42, -s * 0.2); c.lineTo(s * 0.14, -s * 0.12); c.lineTo(s * 0.34, s * 0.1); c.closePath(); c.fill(); c.restore(); },
  lines: what === 'war' ? ['Lượt bang chiến hôm nay và nhiệm vụ bang trong ngày trở về ban đầu.', ['Dùng để thử nghiệm.', '#ffb890']] : ['Mọi lượt trong ngày trở về ban đầu: võ đài, luận võ, phó bản tổ đội, công sơn thủ sơn, đại chiến liên server, bí cảnh, suy diễn thiên cơ, lệnh truy nã, thần minh, tâm ma, bang chiến, Ải Thử Luyện, càn quét, việc nhờ NPC, rút thăm, nhiệm vụ ngày, độ no của linh thú, điểm hái trong ẩn môn, chủ của chín linh mạch, thưởng hạng, chuyến buôn.', ['Boss trong phòng đủ lượt lại, năm Yêu Đế thế giới sống lại ngay.', '#9fe68a'], ['Dùng để thử nghiệm.', '#ffb890']], btn: 'Đặt lại', fn: () => resetAct(game, what) });
