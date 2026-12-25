// Điểm nối cho các mô-đun thêm sau (Vô Luật Thành, treo thưởng, việc của NPC, bí cảnh, suy diễn thiên cơ):
// mô-đun tự ghi tên vào đây, online.js gọi lần lượt — không mô-đun nào phải nạp vòng qua online.js.
//  tick(game, dt) · bonus(o) → chỉ số cộng · hudC(ctx, game) cụm giữa trên · hudTop(ctx, game) vẽ thẳng lên màn hình · chips(o) → biểu tượng dưới khung nhân vật
//  mini(dot, game, ic, ctx, X, Y): chấm và hình trên bản đồ nhỏ
//  deal(game, là người?) → hệ số sát thương mình gây ra · shield(game, p, n) → sát thương còn lại sau hộ thuẫn
export const HX = { tick: [], bonus: [], hudC: [], hudTop: [], chips: [], deal: [], shield: [], over: [], mini: [] };   // over(ctx, người chơi): vẽ phủ ngay sau khi vẽ nhân vật (trong bản đồ)
