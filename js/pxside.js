// ============================================================
// BẢN ĐỒ PHỤ (bản Online): nền chấm pixel + mô hình có sẵn trong kho. Mỗi bản đồ một bố cục riêng.
//  exits  : cổng ra theo cạnh  { mã cổng: ['N'|'S'|'W'|'E', toạ độ dọc cạnh] } — đi ra cạnh nào thì bản kế vào từ cạnh đối diện
//  camps  : bãi quái [x, y, bán kính] (xếp theo thứ tự cấp) · boss: đài trùm [x, y]
//  water  : sông {r:[điểm], w} hoặc hồ {e:[x,y,rx,ry]} · cliffs: bệ đá cao {p:[đa giác], h} · paths: đường {p:[điểm], w, brick}
//  obj    : mô hình đặt tay [ảnh, x, y chân, tỉ lệ] · groves: cụm cây [x, y, bán kính, số cây]
// Toạ độ: chấm bản đồ (1 chấm = 2 điểm thế giới)
// ============================================================
import { PAL, INK, hex, rngOf, hsh, noiseOf, buf, px, mix, dim, tone, makeTiles, tileAt, inPoly, curve } from './pxkit.js?v=965829';

const R = (...a) => a.map(hex);
const W0 = 1920, H0 = 1408;

// ---------------- sinh cảnh ----------------
const BIO = {
  bamboo: { grass: R('#24421c', '#315522', '#406a2a', '#528034', '#699841', '#87b055', '#aaca74'), trees: [['pxn/tre', 2], ['pxn/tre', 2.4], ['px/ly_mt_tre', 1.3], ['px/ly_mt_tre', 1.7]], flora: ['pxn/mangtre', 'pxn/duongxi', 'pxn/co', 'pxn/nam'] },
  jungle: { grass: R('#152c14', '#1f3f1a', '#2b5422', '#3a6a2a', '#4f8334', '#6a9c44', '#8cb85a'), trees: [['pxn/cothu', 1.5], ['pxn/cothu', 1.2], ['px/ly_hs_cay1', 0.8], ['px/ly_hs_cay2', 0.75], ['pxn/phong', 2]], flora: ['pxn/duongxi', 'pxn/buihoa', 'pxn/nam', 'pxn/co'] },
  autumn: { grass: R('#4a3a16', '#63501c', '#7e6824', '#98822e', '#b39c3c', '#ccb654', '#e4d07a'), trees: [['pxn/phong', 2], ['px/ly_vs_phong', 0.75], ['pxn/cothu', 1.3], ['pxn/thong', 2]], tint: [32, 1.25, 1.2], flora: ['pxn/hoadai', 'pxn/co', 'pxn/bingan', 'pxn/buihoa'] },
  green: { grass: R('#2d471d', '#3c5c25', '#4d722d', '#608837', '#769f43', '#92b755', '#b4cf74'), trees: [['pxn/thong', 2], ['px/ly_vs_tung', 0.75], ['pxn/lieu', 2], ['px/ly_hs_cay1', 0.65]], flora: ['pxn/buihoa', 'pxn/dienvi', 'pxn/hoadai', 'pxn/co'] },
  peach: { grass: R('#31492a', '#416034', '#547840', '#6a904e', '#84a860', '#a2c076', '#c4d894'), trees: [['pxn/anhdao', 2], ['px/ly_vs_dao1', 0.75], ['px/ly_vs_dao2', 0.7], ['px/ly_mt_dao1', 0.85]], flora: ['pxn/buihoa', 'pxn/canhhoa', 'pxn/hoadai', 'pxn/dienvi'] },
  snow: { grass: R('#7f93ad', '#95a9c2', '#adc0d4', '#c6d5e4', '#dae6f0', '#eaf2f8', '#fbfdff'), path: R('#56607a', '#737e98', '#8e99b0', '#a6b0c4', '#bcc5d6', '#d0d8e6', '#e6ecf5'), dirt: R('#66728a', '#808ca4', '#98a4ba', '#aeb9cc', '#c4cede', '#dae2ee'), water: R('#1d3a5c', '#2a5078', '#3a6894', '#5286ae', '#70a4c6', '#98c4dc', '#c4e0ee', '#f0faff'),
    trees: [['pxn/thong', 2], ['pxn/thong', 1.6], ['px/ly_vs_tung', 0.7], ['pxn/caykho', 1.6]], tint: [205, 0.4, 1.55], flora: ['pxn/tangda', 'pxn/co', 'pxn/duongxi'], ftint: [205, 0.3, 1.7] },
  desert: { grass: R('#8a6a3a', '#a48246', '#ba9a56', '#ccae68', '#dcc07c', '#e9d294', '#f4e4b4'), path: R('#5a4a38', '#77664c', '#928062', '#aa9878', '#c0ae8e', '#d4c4a4', '#e8dcc0'), dirt: R('#7a5a30', '#94713e', '#ac884e', '#c29e62', '#d4b478', '#e4c892'), water: R('#0e4a52', '#166270', '#207c88', '#30969e', '#4cb0b0', '#7acac0', '#b0e2d4', '#eafaf0'),
    trees: [['pxn/caykho', 2], ['pxn/caykho', 1.5]], flora: ['pxn/tangda', 'pxn/co'], ftint: [42, 1.1, 1.1] },
  swamp: { grass: R('#141f16', '#1d2c1c', '#283b23', '#344b2a', '#435c32', '#57703e', '#728850'), water: R('#0e1c14', '#17291c', '#213a26', '#2e4c30', '#40603a', '#5a7a46', '#80985c', '#b4c488'), dirt: R('#261e14', '#352a1c', '#463826', '#584830', '#6c5a3c', '#83704c'),
    trees: [['pxn/caykho', 2], ['pxn/lieu', 2], ['pxn/caykho', 1.6], ['pxn/cothu', 1.2]], tint: [95, 0.75, 0.72], flora: ['pxn/nam', 'pxn/lausen', 'pxn/duongxi', 'pxn/nam'] },
  lava: { grass: R('#1a1214', '#261a1a', '#332322', '#422e2a', '#533a32', '#684a3c', '#86604a'), water: R('#5a1204', '#8a2004', '#b83608', '#dc5410', '#f27a18', '#fca42c', '#ffd25c', '#fff4b8'), dirt: R('#1c1210', '#2c1c16', '#3e281e', '#523428', '#684434', '#825844'), path: R('#1e1a1e', '#322c32', '#474046', '#5c545a', '#736a70', '#8c8288', '#aaa0a6'), rock: R('#100a0c', '#1e1416', '#2e2022', '#402c2e', '#543a3a', '#6c4c48', '#8a645a', '#b08872'),
    trees: [['pxn/caykho', 2], ['pxn/caykho', 1.6]], tint: [18, 1.1, 0.7], flora: ['pxn/tangda'], ftint: [15, 1.2, 0.6] },
  coast: { grass: R('#3a5a28', '#4a7030', '#5e883a', '#749f46', '#8eb656', '#aaca6c', '#cadc8c'), dirt: R('#a08a58', '#b8a26c', '#ccb880', '#dcca94', '#e8daaa', '#f4e8c2'), water: R('#0a3a60', '#105080', '#186a9c', '#2486b4', '#38a2c4', '#60c0d4', '#9cdce4', '#e8fbfa'),
    trees: [['pxn/lieu', 2], ['pxn/thong', 1.8], ['px/ly_hs_cay2', 0.7], ['pxn/anhdao', 1.7]], flora: ['pxn/co', 'pxn/buihoa', 'pxn/tangda'] },
  dark: { grass: R('#140e1e', '#1e1630', '#292040', '#352a50', '#443662', '#584676', '#70608e'), path: R('#1c1826', '#2e283c', '#423a52', '#564e68', '#6c647e', '#857c96', '#a49cb2'), dirt: R('#1e141c', '#2c1e28', '#3c2a36', '#4c3644', '#604656', '#765a6a'), water: R('#160a24', '#241238', '#361c50', '#4a2a68', '#623c82', '#82569e', '#a87cbc', '#dcbce8'),
    trees: [['pxn/caykho', 2], ['pxn/caykho', 2.4], ['pxn/thong', 1.8]], tint: [285, 0.8, 0.75], flora: ['pxn/nam', 'pxn/duongxi', 'pxn/bingan'], ftint: [285, 0.9, 0.85] },
};
const ROCKS = [['px/ly_vs_da1', 0.55], ['px/ly_vs_da2', 0.55], ['px/ly_vs_da3', 0.55], ['px/ly_vs_da4', 0.55], ['px/ly_mt_da1', 0.55], ['px/ly_mt_da2', 0.55]];

// ---------------- bố cục từng bản đồ ----------------
// NPC: toạ độ chấm bản đồ
export const SIDE = {
  // ===== quanh Ma Tình Tông, Vân Sơn =====
  ol_hauson: { bio: 'bamboo', seed: 101, exits: { down: ['E', 700] }, // Trúc Lâm: đường chữ S, suối chéo, ba lán sơn tặc
    paths: [{ w: 46, p: [[1920, 700], [1640, 690], [1430, 520], [1120, 400], [820, 470], [640, 690], [800, 950], [620, 1120], [360, 1080], [270, 840]] }, { w: 30, p: [[800, 950], [1120, 1040], [1420, 1010]] }],
    water: [{ r: [[980, 0], [930, 260], [1010, 620], [1190, 820], [1150, 1140], [1240, 1408]], w: 66 }],
    camps: [[1500, 990, 150], [640, 300, 165], [420, 1120, 160], [300, 520, 170]], boss: [200, 850],
    obj: [['pxn/dinh', 1590, 460, 2], ['pxn/xego', 520, 250, 2], ['pxn/chumvai', 760, 250, 2], ['pxn/xego', 320, 1000, 2], ['pxn/chumvai', 1620, 900, 2], ['px/ol_bangnv_b6', 1760, 640, 2]],
    groves: [[1400, 220, 150, 16], [230, 260, 160, 18], [1650, 1220, 190, 20], [900, 1220, 130, 12], [700, 830, 80, 6]], npc: { dongmon: [1700, 640], nudetu: [1720, 780] } },
  ol_vanthu: { bio: 'jungle', seed: 111, exits: { north: ['N', 960], r_th: ['E', 760], west: ['W', 640] }, // Vạn Thú Lâm: rừng già, đường chẻ ba quanh cây thần
    paths: [{ w: 52, p: [[960, 0], [940, 260], [960, 520], [960, 700]] }, { w: 44, p: [[960, 700], [1250, 800], [1560, 720], [1920, 760]] }, { w: 44, p: [[960, 700], [660, 760], [380, 620], [0, 640]] }, { w: 30, p: [[960, 700], [880, 980], [1100, 1140]] }],
    water: [{ e: [470, 1010, 190, 120] }, { e: [1430, 360, 170, 100] }],
    pads: [{ e: [960, 700, 170, 125], dirt: true }],
    camps: [[1500, 960, 185], [380, 340, 185], [760, 1180, 180], [1620, 1180, 170]], boss: [1200, 1140],
    obj: [['pxn/daithu', 960, 690, 1.6], ['pxn/tangda', 820, 760, 2], ['pxn/tangda', 1100, 760, 2]],
    groves: [[180, 180, 180, 16], [720, 300, 150, 10], [1230, 220, 140, 10], [1760, 300, 190, 16], [190, 1220, 190, 16], [1250, 990, 90, 6], [1800, 960, 130, 10]], npc: { giangho: [1080, 200] } },
  ol_quanhung: { bio: 'autumn', seed: 121, exits: { north: ['N', 520], east: ['E', 520], south: ['S', 1320] }, // Quần Hùng cốc: hẻm núi hai tầng vách, võ đài giữa
    paths: [{ w: 50, brick: true, p: [[520, 0], [540, 250], [760, 460], [960, 700]] }, { w: 50, brick: true, p: [[1920, 520], [1640, 530], [1340, 660], [960, 700]] }, { w: 50, brick: true, p: [[960, 700], [1100, 960], [1320, 1140], [1320, 1408]] }, { w: 34, p: [[960, 700], [640, 860], [430, 820]] }],
    cliffs: [{ h: 40, p: [[0, 0], [380, 0], [430, 200], [330, 420], [0, 470]] }, { h: 40, p: [[800, 0], [1920, 0], [1920, 300], [1540, 340], [1180, 260], [860, 280]] }, { h: 34, p: [[0, 1060], [520, 1000], [820, 1130], [880, 1408], [0, 1408]] }, { h: 34, p: [[1600, 860], [1920, 800], [1920, 1408], [1500, 1408], [1480, 1100]] }],
    pads: [{ e: [960, 700, 210, 150] }],
    camps: [[1560, 720, 130], [400, 700, 175], [1000, 1180, 140], [1350, 440, 145]], boss: [960, 690],
    obj: [['pxn/lauthap', 1180, 490, 2], ['pxa/mt_dinh', 700, 320, 2], ['px/ly_vs_den', 800, 620, 0.55], ['px/ly_vs_den', 1120, 620, 0.55], ['px/ly_vs_den', 800, 850, 0.55], ['px/ly_vs_den', 1120, 850, 0.55]],
    groves: [[170, 250, 130, 10], [1500, 150, 220, 16], [330, 1240, 200, 14], [1760, 1130, 120, 9]], npc: { hoavanhung: [1760, 440], truongduong: [1780, 620], giangho: [640, 200] } },
  ol_haigiac: { bio: 'coast', seed: 131, exits: { west: ['W', 420], sw: ['W', 1040], south: ['S', 620] }, // Hải Giác: bến cảng, biển phía đông, ba cầu tàu
    paths: [{ w: 56, brick: true, p: [[0, 420], [300, 430], [640, 560], [900, 640], [1180, 640]] }, { w: 40, p: [[0, 1040], [300, 1030], [620, 900], [640, 560]] }, { w: 44, p: [[620, 900], [620, 1150], [620, 1408]] },
      { w: 46, plank: true, p: [[1180, 640], [1760, 640]] }, { w: 40, plank: true, p: [[1100, 290], [1640, 290]] }, { w: 40, plank: true, p: [[1100, 1010], [1600, 1010]] }, { w: 40, p: [[900, 640], [950, 340], [1100, 290]] }, { w: 40, p: [[900, 640], [940, 930], [1100, 1010]] }],
    water: [{ p: [[1230, 0], [1920, 0], [1920, 1408], [1180, 1408], [1250, 1150], [1150, 900], [1220, 520], [1160, 180]] }],
    pads: [{ x: [1680, 570, 1840, 710] }, { x: [1590, 240, 1710, 345] }, { x: [1550, 955, 1680, 1065] }, { x: [900, 520, 1180, 760] }],
    beach: 46,
    camps: [[860, 240, 150], [360, 700, 170], [940, 1180, 165], [330, 200, 150]], boss: [1040, 640],
    obj: [['pxa/mt_nghisu', 560, 420, 2], ['pxn/xego', 1000, 530, 2], ['pxn/chumvai', 1130, 750, 2], ['pxn/chumvai', 800, 540, 2], ['pxn/dinh', 1760, 630, 1.3], ['px/ly_vs_den', 1200, 560, 0.5], ['px/ly_vs_den', 1200, 760, 0.5]],
    groves: [[150, 180, 140, 9], [180, 1260, 160, 11], [950, 1310, 120, 7], [220, 870, 90, 5]], npc: { khach: [1000, 700], giangho: [760, 700], linhthanh: [240, 340] } },
  ol_umminh: { bio: 'swamp', seed: 141, exits: { nw: ['N', 420] }, // U Minh Trạch: đầm lầy, các gò đất nối bằng cầu ván, đi vòng xoắn
    water: [{ p: [[0, 0], [1920, 0], [1920, 1408], [0, 1408]] }],
    isles: [[420, 180, 200, 150], [430, 640, 250, 190], [560, 1140, 260, 180], [1120, 1150, 240, 180], [1560, 880, 250, 210], [1500, 340, 270, 200], [990, 540, 230, 190]],
    paths: [{ w: 48, plank: true, p: [[420, 0], [420, 180], [430, 640], [560, 1140], [1120, 1150], [1560, 880], [1500, 340], [990, 540], [890, 600]] }],
    camps: [[430, 640, 175], [560, 1140, 180], [1120, 1150, 170], [1560, 880, 185]], boss: [1500, 350],
    obj: [['pxn/caykho', 990, 500, 2.6], ['pxn/luhuong', 940, 580, 2], ['pxn/luhuong', 1050, 580, 2], ['pxn/denda', 370, 220, 2], ['pxn/denda', 470, 220, 2]],
    groves: [[180, 430, 60, 3], [760, 930, 60, 3], [1340, 620, 70, 4], [1800, 620, 90, 5], [180, 930, 100, 6], [1400, 1330, 130, 6], [800, 250, 90, 4]], npc: { onglao: [520, 200] } },
  ol_hoadiem: { bio: 'lava', seed: 151, exits: { east: ['E', 760] }, // Hỏa Diệm Sơn: sông dung nham chia ba bậc, miệng núi phía tây
    paths: [{ w: 48, p: [[1920, 760], [1640, 760], [1420, 960], [1100, 1050], [900, 820], [960, 500], [720, 340], [460, 480], [380, 700]] }, { w: 32, p: [[960, 500], [1250, 380], [1520, 340]] }],
    water: [{ r: [[1300, 0], [1220, 300], [1330, 620], [1240, 900], [1300, 1180], [1200, 1408]], w: 80 }, { r: [[620, 0], [560, 260], [680, 640], [560, 950], [650, 1408]], w: 92 }, { e: [180, 700, 130, 190] }],
    cliffs: [{ h: 46, p: [[0, 0], [430, 0], [360, 200], [0, 260]] }, { h: 46, p: [[1450, 1140], [1920, 1080], [1920, 1408], [1400, 1408]] }, { h: 38, p: [[730, 0], [1100, 0], [1080, 150], [760, 170]] }],
    camps: [[1650, 560, 165], [1020, 1180, 175], [1530, 330, 170], [950, 320, 130]], boss: [400, 800],
    obj: [['px/ol_kiemlon_b3', 380, 660, 1.4], ['pxn/luhuong', 290, 830, 3], ['pxn/luhuong', 500, 830, 3]],
    groves: [[1780, 180, 130, 7], [330, 1200, 200, 11], [920, 1300, 100, 5], [1720, 920, 90, 4]], rocks: 46, npc: { truonglao_b: [1720, 680] } },
  // ===== vùng Lạc Dương =====
  ol_truclam: { bio: 'bamboo', seed: 161, w: 1600, h: 1600, exits: { north: ['N', 800], south: ['E', 1100] }, // Vạn Trúc Lâm: mê trúc đường vuông góc, ba khoảng trống
    paths: [{ w: 44, p: [[800, 0], [800, 300], [360, 300], [360, 800], [900, 800], [900, 1100], [1600, 1100]] }, { w: 30, p: [[800, 300], [1250, 300], [1250, 750], [900, 800]] }, { w: 30, p: [[360, 800], [360, 1280], [900, 1300], [900, 1100]] }],
    camps: [[1260, 540, 170], [620, 560, 165], [360, 1190, 170], [1330, 1340, 160]], boss: [800, 800],
    obj: [['pxn/denda', 730, 330, 2], ['pxn/denda', 870, 330, 2], ['pxn/dinh', 620, 1060, 2]],
    groves: [[200, 170, 150, 26], [1360, 130, 170, 28], [620, 140, 90, 12], [120, 640, 110, 16], [640, 960, 110, 12], [1470, 760, 130, 20], [180, 1470, 130, 18], [1100, 940, 100, 12], [1050, 540, 90, 10], [620, 1470, 110, 14], [1100, 1450, 100, 12]] },
  ol_hoangmac: { bio: 'desert', seed: 171, w: 1920, h: 1280, exits: { south: ['E', 640] }, // Cổ Thành: phố đổ nát lát gạch, ốc đảo, sân đền phía tây
    paths: [{ w: 62, brick: true, p: [[1920, 640], [1400, 640], [960, 640], [520, 640], [300, 640]] }, { w: 40, brick: true, p: [[960, 640], [960, 240], [1360, 200]] }, { w: 40, brick: true, p: [[960, 640], [980, 1050], [560, 1090]] }],
    water: [{ e: [1450, 970, 180, 110] }],
    cliffs: [{ h: 30, p: [[0, 0], [700, 0], [620, 180], [280, 220], [0, 330]] }, { h: 30, p: [[0, 1000], [240, 1050], [360, 1280], [0, 1280]] }],
    pads: [{ x: [130, 480, 520, 800] }, { x: [800, 500, 1120, 780] }, { e: [1360, 220, 180, 100] }],
    camps: [[1540, 380, 185], [1200, 970, 130], [560, 1080, 170], [520, 340, 140]], boss: [320, 640],
    obj: [['pxa/mt_congchinh', 1620, 600, 2], ['pxa/ol_thaptt', 960, 560, 1.5], ['pxa/mt_vandai', 250, 530, 2], ['pxa/mt_chuong', 250, 860, 2], ['pxn/luhuong', 440, 560, 3], ['pxn/luhuong', 440, 760, 3], ['pxn/gieng', 1160, 760, 2], ['pxn/xego', 760, 560, 2]],
    groves: [[1800, 150, 100, 4], [1780, 1150, 120, 5], [860, 1220, 90, 3], [1220, 450, 80, 2]], rocks: 30 },
  ol_bangphong: { bio: 'snow', seed: 181, w: 1600, h: 1600, exits: { north: ['E', 420], south: ['S', 800] }, // Băng Phong Cốc: hồ băng giữa, đường vòng quanh hồ
    paths: [{ w: 46, p: [[1600, 420], [1260, 430], [1100, 300], [700, 270], [360, 480], [300, 860], [470, 1180], [800, 1280], [800, 1600]] }, { w: 34, p: [[800, 1280], [1180, 1190], [1300, 880], [1260, 430]] }],
    water: [{ e: [800, 750, 300, 260] }], isles: [[800, 750, 130, 100]],
    bridges: [{ w: 34, p: [[800, 1270], [800, 740]] }],
    cliffs: [{ h: 48, p: [[0, 0], [520, 0], [400, 170], [180, 320], [0, 360]] }, { h: 48, p: [[950, 0], [1600, 0], [1600, 230], [1240, 180]] }, { h: 40, p: [[1430, 720], [1600, 660], [1600, 1600], [1180, 1600], [1220, 1400], [1450, 1200]] }],
    camps: [[1260, 620, 130], [560, 300, 140], [240, 1050, 165], [1100, 1260, 140]], boss: [800, 740],
    obj: [['px/ol_kiemlon_b3', 800, 690, 1.3]],
    groves: [[140, 560, 110, 9], [160, 1420, 180, 16], [520, 1500, 110, 8], [1460, 560, 100, 7], [1020, 130, 90, 6]], rocks: 28 },
  // ===== hậu sơn năm tông môn =====
  ol_vd_hauson: { bio: 'green', seed: 201, w: 1600, h: 1600, exits: { down: ['E', 1200] }, // Lôi Kiếm Phong: leo ba tầng đài đá lên đỉnh cắm kiếm
    paths: [{ w: 46, p: [[1600, 1200], [1200, 1210], [700, 1100], [420, 900], [700, 750], [1150, 720], [1250, 520], [880, 420], [800, 260]] }],
    cliffs: [{ h: 40, p: [[180, 940], [1380, 900], [1460, 1010], [1000, 1060], [200, 1040]] }, { h: 40, p: [[160, 560], [700, 600], [1460, 560], [1470, 640], [700, 680], [170, 650]] }, { h: 44, p: [[480, 90], [1120, 90], [1220, 320], [1000, 380], [600, 380], [400, 300]] }],
    pads: [{ e: [800, 240, 200, 110] }],
    camps: [[360, 1300, 185], [1150, 1330, 185], [330, 790, 150], [1280, 790, 130]], boss: [800, 250],
    obj: [['px/ol_kiemlon_b3', 800, 180, 1.6], ['px/ol_kiemlon_b3', 640, 250, 0.8], ['px/ol_kiemlon_b3', 970, 250, 0.8], ['pxn/denda', 720, 460, 2], ['pxn/denda', 920, 460, 2]],
    groves: [[180, 200, 160, 12], [1430, 180, 170, 13], [120, 760, 90, 6], [1480, 820, 90, 6], [780, 1420, 120, 8], [760, 870, 90, 5]], rocks: 40 },
  ol_th_hauson: { bio: 'green', seed: 211, w: 1600, h: 1600, exits: { down: ['E', 820] }, // Thiên Trì: hồ lớn trên đỉnh, đảo giữa, hai cầu
    paths: [{ w: 44, p: [[1600, 820], [1380, 810], [1330, 440], [900, 230], [420, 360], [250, 800], [420, 1250], [880, 1390], [1320, 1200], [1380, 810]] }],
    water: [{ e: [800, 810, 410, 360] }], isles: [[800, 810, 190, 160]],
    bridges: [{ w: 40, p: [[1340, 810], [800, 810]] }, { w: 34, p: [[280, 810], [800, 810]] }],
    pads: [{ e: [800, 810, 130, 100] }],
    camps: [[1150, 230, 160], [200, 420, 150], [240, 1220, 160], [1100, 1420, 140]], boss: [800, 820],
    obj: [['pxn/dinh', 800, 760, 2], ['pxn/denda', 730, 880, 2], ['pxn/denda', 870, 880, 2], ['pxn/lausen', 560, 640, 2], ['pxn/lausen', 1040, 990, 2], ['pxn/lausen', 1060, 620, 2], ['pxn/lausen', 600, 1020, 2]],
    groves: [[180, 160, 160, 12], [640, 90, 110, 7], [1420, 180, 160, 12], [1460, 1420, 160, 12], [180, 1480, 130, 8], [640, 1500, 110, 6], [1500, 1080, 90, 5]] },
  ol_ql_hauson: { bio: 'autumn', seed: 221, w: 1600, h: 1600, exits: { down: ['E', 460] }, // Bồ Đề Lâm: vòng tròn đồng tâm quanh cây bồ đề
    paths: [{ w: 46, brick: true, p: [[1600, 460], [1380, 470], [1180, 600]] }, { w: 40, brick: true, p: [[800, 340], [1180, 480], [1280, 820], [1140, 1180], [800, 1300], [460, 1180], [320, 820], [440, 480], [800, 340]] }, { w: 30, p: [[800, 340], [800, 600]] }, { w: 30, p: [[800, 1300], [800, 1020]] }, { w: 30, p: [[320, 820], [580, 820]] }, { w: 30, p: [[1280, 820], [1020, 820]] }],
    pads: [{ e: [800, 820, 250, 210] }],
    camps: [[1340, 1340, 180], [260, 1330, 180], [230, 300, 180], [800, 160, 140]], boss: [800, 930],
    obj: [['pxn/daithu', 800, 800, 2], ['pxn/luhuong', 700, 880, 3], ['pxn/luhuong', 900, 880, 3], ['px/ly_mt_den1', 610, 680, 0.4], ['px/ly_mt_den1', 990, 680, 0.4], ['px/ly_mt_den1', 610, 980, 0.4], ['px/ly_mt_den1', 990, 980, 0.4]],
    groves: [[560, 620, 60, 2], [1050, 1040, 60, 2], [100, 640, 90, 6], [100, 1040, 90, 6], [1500, 880, 100, 7], [800, 1500, 140, 8], [1250, 140, 140, 10], [520, 150, 100, 6]] },
  ol_hh_hauson: { bio: 'peach', seed: 231, w: 1600, h: 1600, exits: { down: ['E', 760] }, // Đào Hoa Đảo: đảo giữa biển, rừng đào, bãi cát
    water: [{ p: [[0, 0], [1600, 0], [1600, 1600], [0, 1600]] }], beach: 54,
    isles: [[760, 800, 640, 590], [1460, 760, 200, 110], [330, 300, 230, 190], [1150, 1350, 230, 180]],
    paths: [{ w: 46, p: [[1600, 760], [1300, 760], [1000, 620], [760, 420], [480, 520], [420, 850], [640, 1100], [960, 1050], [1000, 620]] }, { w: 30, p: [[480, 520], [320, 300]] }, { w: 30, p: [[960, 1050], [1150, 1330]] }],
    pads: [{ e: [720, 770, 170, 130] }],
    camps: [[1080, 900, 170], [760, 260, 150], [300, 1050, 160], [800, 1240, 150]], boss: [320, 300],
    obj: [['pxa/mt_dinh', 720, 750, 2], ['pxn/denda', 640, 850, 2], ['pxn/denda', 800, 850, 2], ['pxn/dinh', 1150, 1330, 1.6]],
    groves: [[1050, 420, 130, 10], [640, 640, 70, 4], [250, 680, 100, 8], [460, 1240, 110, 9], [1200, 1100, 100, 7], [520, 340, 80, 5], [900, 850, 60, 3]] },
  ol_tm_hauson: { bio: 'dark', seed: 241, w: 1600, h: 1600, exits: { down: ['E', 620] }, // Ma Ảnh Lâm: rừng chết, khe vực chéo, tế đàn
    paths: [{ w: 44, p: [[1600, 620], [1300, 640], [1100, 420], [760, 300], [420, 420], [520, 760], [860, 900], [900, 1200], [600, 1330], [300, 1200]] }],
    water: [{ r: [[0, 640], [380, 640], [700, 560], [1000, 720], [1240, 1010], [1600, 1180]], w: 56 }],
    pads: [{ e: [300, 1180, 190, 140] }],
    camps: [[1340, 320, 180], [260, 300, 170], [1180, 1330, 170], [640, 1120, 130]], boss: [300, 1190],
    obj: [['px/ol_kiemlon_b3', 300, 1100, 1.2], ['pxn/luhuong', 180, 1200, 3], ['pxn/luhuong', 420, 1200, 3]],
    groves: [[760, 120, 140, 10], [130, 120, 130, 9], [1480, 130, 120, 8], [130, 900, 110, 8], [1480, 880, 130, 9], [1480, 1480, 130, 8], [880, 1500, 110, 6], [820, 620, 70, 4]], rocks: 30 },
  // ===== sơn đạo: trên xuống dưới, mỗi đường một thế đất =====
  ol_vd_sondao: { bio: 'snow', seed: 301, w: 1600, h: 1920, exits: { top: ['N', 800], bottom: ['S', 800], left: ['W', 920] }, // Vấn Kiếm: đường ngoằn ngoèo giữa các vách tuyết
    paths: [{ w: 52, brick: true, p: [[800, 0], [820, 280], [1200, 470], [1180, 760], [760, 920], [420, 1140], [460, 1460], [800, 1640], [800, 1920]] }, { w: 40, p: [[0, 920], [380, 920], [760, 920]] }],
    cliffs: [{ h: 46, p: [[0, 0], [540, 0], [600, 340], [900, 560], [820, 700], [260, 640], [0, 700]] }, { h: 46, p: [[1100, 0], [1600, 0], [1600, 900], [1440, 800], [1420, 380], [1080, 260]] }, { h: 40, p: [[800, 1140], [1600, 1060], [1600, 1920], [1060, 1920], [1060, 1600], [760, 1400]] }, { h: 40, p: [[0, 1200], [200, 1240], [240, 1640], [560, 1780], [520, 1920], [0, 1920]] }],
    camps: [[1180, 940, 170], [240, 920, 140], [640, 1260, 140], [960, 420, 110]], boss: [1240, 620],
    obj: [['px/ol_kiemlon_b3', 640, 250, 1], ['px/ol_kiemlon_b3', 990, 160, 0.8], ['px/ol_kiemlon_b3', 180, 1080, 0.9], ['pxn/denda', 720, 1660, 2], ['pxn/denda', 880, 1660, 2]],
    groves: [[250, 200, 150, 10], [1400, 180, 140, 9], [1340, 1420, 180, 12], [110, 1500, 80, 5], [120, 1100, 70, 4]], rocks: 30 },
  ol_th_sondao: { bio: 'green', seed: 311, w: 1600, h: 1920, exits: { top: ['N', 800], bottom: ['W', 1600] }, // Thanh Vân Lĩnh: suối ngang hai lần, ruộng bậc đá
    paths: [{ w: 50, p: [[800, 0], [790, 300], [420, 520], [460, 820], [900, 940], [1180, 1140], [1100, 1420], [700, 1560], [300, 1600], [0, 1600]] }, { w: 30, p: [[790, 300], [1220, 420], [1300, 700], [900, 940]] }],
    water: [{ r: [[0, 660], [420, 690], [780, 620], [1100, 700], [1600, 640]], w: 70 }, { r: [[1600, 1240], [1240, 1290], [940, 1270], [600, 1380], [430, 1920]], w: 60 }],
    cliffs: [{ h: 34, p: [[0, 0], [520, 0], [480, 180], [180, 330], [0, 350]] }, { h: 34, p: [[1260, 0], [1600, 0], [1600, 300], [1340, 260]] }, { h: 30, p: [[1340, 1500], [1600, 1440], [1600, 1920], [1200, 1920], [1220, 1680]] }],
    camps: [[1180, 260, 130], [220, 920, 165], [1360, 940, 170], [760, 1750, 150]], boss: [700, 1170],
    obj: [['pxn/dinh', 1020, 870, 2], ['pxn/denda', 720, 340, 2], ['pxn/denda', 870, 340, 2], ['pxn/gieng', 360, 1480, 2]],
    groves: [[250, 180, 140, 10], [170, 560, 90, 6], [1420, 470, 110, 8], [140, 1220, 130, 10], [1460, 1120, 90, 6], [180, 1800, 120, 8], [1420, 1660, 90, 5], [700, 420, 80, 4]] },
  ol_ql_sondao: { bio: 'autumn', seed: 321, w: 1600, h: 1920, exits: { top: ['N', 800], bottom: ['W', 1620] }, // Thiền Lâm Cổ Đạo: đại lộ gạch thẳng, hàng đèn đá, sân tháp hai bên
    paths: [{ w: 74, brick: true, p: [[800, 0], [800, 600], [800, 1200], [790, 1520], [640, 1620], [0, 1620]] }, { w: 40, brick: true, p: [[800, 480], [360, 480]] }, { w: 40, brick: true, p: [[800, 1000], [1240, 1000]] }],
    pads: [{ x: [150, 330, 560, 640] }, { x: [1040, 850, 1450, 1160] }, { x: [640, 1500, 960, 1740] }],
    camps: [[360, 540, 150], [1240, 1040, 150], [1160, 400, 180], [420, 1150, 185]], boss: [800, 1620],
    obj: [...[220, 380, 640, 800, 1180, 1340].flatMap(y => [['pxn/denda', 730, y, 2], ['pxn/denda', 872, y, 2]]), ['px/ol_thaptt_b3', 250, 420, 1.2], ['px/ol_thaptt_b3', 1350, 920, 1.2], ['pxn/luhuong', 360, 390, 3], ['pxn/luhuong', 1240, 900, 3]],
    groves: [[250, 160, 170, 12], [1350, 170, 180, 13], [160, 860, 110, 8], [1420, 660, 110, 8], [1280, 1500, 220, 18], [150, 1350, 100, 6], [500, 1840, 120, 7], [1100, 1820, 120, 7]] },
  ol_hh_sondao: { bio: 'coast', seed: 331, w: 1600, h: 1920, exits: { top: ['N', 800], bottom: ['S', 800] }, // Liên Hồ Thủy Đạo: chuỗi hồ sen, đi bằng cầu ván giữa các cù lao
    water: [{ p: [[0, 180], [1600, 180], [1600, 1740], [0, 1740]] }], beach: 34,
    isles: [[800, 400, 250, 160], [360, 720, 280, 210], [1130, 760, 300, 210], [700, 1100, 260, 190], [1180, 1420, 290, 210], [440, 1500, 270, 180]],
    paths: [{ w: 46, plank: true, p: [[800, 0], [800, 400], [360, 720], [700, 1100], [1130, 760], [800, 400]] }, { w: 46, plank: true, p: [[700, 1100], [1180, 1420], [800, 1680], [800, 1920]] }, { w: 40, plank: true, p: [[700, 1100], [440, 1500], [800, 1680]] }],
    camps: [[360, 720, 190], [1130, 760, 195], [1180, 1420, 190], [440, 1500, 165]], boss: [700, 1100],
    obj: [['pxn/dinh', 800, 360, 2], ...[[140, 1060], [240, 1180], [1420, 1080], [1320, 1180], [680, 760], [800, 860], [1450, 420], [250, 380], [880, 1350]].map(([x, y]) => ['pxn/lausen', x, y, 2])],
    groves: [[180, 80, 150, 8], [1420, 80, 150, 8], [220, 1860, 150, 7], [1400, 1860, 150, 7], [620, 420, 60, 2], [990, 420, 60, 2]] },
  ol_tm_sondao: { bio: 'dark', seed: 341, w: 1600, h: 1920, exits: { top: ['N', 800], bottom: ['W', 1500] }, // U Hồn Sơn Đạo: đường rẽ đôi quanh vực tím rồi nhập lại
    paths: [{ w: 46, p: [[800, 0], [800, 340], [360, 620], [340, 1080], [720, 1360], [620, 1500], [0, 1500]] }, { w: 46, p: [[800, 340], [1240, 600], [1260, 1120], [720, 1360]] }, { w: 30, p: [[1260, 1120], [1260, 1560], [980, 1720]] }],
    water: [{ e: [800, 860, 250, 330] }],
    cliffs: [{ h: 40, p: [[0, 0], [520, 0], [440, 260], [0, 440]] }, { h: 40, p: [[1100, 0], [1600, 0], [1600, 420], [1220, 300]] }, { h: 36, p: [[1500, 700], [1600, 660], [1600, 1920], [1440, 1920], [1460, 1400]] }],
    camps: [[1280, 860, 170], [240, 860, 165], [1000, 1650, 180], [330, 1780, 130]], boss: [720, 1360],
    obj: [['pxn/luhuong', 700, 300, 3], ['pxn/luhuong', 900, 300, 3], ['pxn/denda', 640, 1400, 2], ['pxn/denda', 800, 1400, 2]],
    groves: [[230, 170, 130, 9], [1380, 150, 130, 9], [120, 1240, 110, 8], [820, 1150, 40, 1], [1100, 260, 80, 4], [520, 260, 70, 4], [1280, 1800, 110, 7], [110, 1760, 80, 4], [640, 1800, 100, 5]], rocks: 26 },
};

for (const [id, L] of Object.entries(SIDE)) { L.side = id; L.w = L.w || W0; L.h = L.h || H0; }

// ---------------- nền vẽ sẵn + viền ngoại cảnh ----------------
// Bản đồ có trong danh sách dùng nền Gemini vẽ (assets/olg_<mã>.webp); mô hình pixel đặt lên trên.
const PAINTED = ['ol_hauson', 'ol_vd_hauson', 'ol_th_hauson', 'ol_ql_hauson', 'ol_hh_hauson', 'ol_tm_hauson', 'ol_vd_sondao', 'ol_th_sondao', 'ol_ql_sondao', 'ol_hh_sondao', 'ol_tm_sondao', 'ol_truclam', 'ol_vanthu', 'ol_umminh', 'ol_hoangmac', 'ol_hoadiem', 'ol_haigiac', 'ol_bangphong', 'ol_quanhung'];
// rim: bề dày vùng trời / núi / biển mây quanh rìa [trên, phải, dưới, trái] — thu hẹp lại nếu vướng bãi quái, đài trùm, mô hình, NPC
function autoRim(L) {
  const P = [...L.camps.map(([x, y, r]) => [x, y, r * 0.6]), [L.boss[0], L.boss[1], 110], ...(L.obj || []).map(([k, x, y]) => [x, y, /lausen|den|tangda|chumvai/.test(k) ? 20 : 60]),
    ...(L.pads || []).map(p => p.e ? [p.e[0], p.e[1], Math.min(p.e[2], p.e[3])] : [(p.x[0] + p.x[2]) / 2, (p.x[1] + p.x[3]) / 2, Math.min(p.x[2] - p.x[0], p.x[3] - p.x[1]) / 2]), ...Object.values(L.npc || {}).map(([x, y]) => [x, y, 40])];
  const m = f => Math.min(...P.map(f)), fit = (v, lo, hi) => Math.max(lo, Math.min(hi, v | 0));
  return [fit(m(([, y, r]) => y - r), 90, 180), fit(m(([x, , r]) => L.w - x - r), 70, 95), fit(m(([, y, r]) => L.h - y - r), 70, 120), fit(m(([x, , r]) => x - r), 70, 95)];
}
for (const [id, L] of Object.entries(SIDE)) { L.rim = L.rim || autoRim(L); if (PAINTED.includes(id)) L.paint = 'olg_' + id; if (/lava|swamp|dark/.test(L.bio)) L.noWaterFx = 1; }
// màu cảnh ngoài rìa cho ảnh mẫu: [trời trên, chân trời, núi gần, núi xa, mây/sương, biển dưới (nếu có)]
const SKY = {
  bamboo: ['#9fd0e8', '#e8f6e4', '#4e7e5a', '#8cb496', '#eef6ee'], jungle: ['#8cc0d8', '#def0d6', '#2a5436', '#628e72', '#d8e6da'],
  autumn: ['#e8a868', '#fde6b4', '#8a4a2c', '#c08464', '#faead6'], coast: ['#72b4f0', '#d8f2fc', '#38688a', '#78a8c6', '#f4fbff', '#1c7aac'],
  swamp: ['#4e5e4e', '#9aa484', '#22301e', '#465640', '#848e74'], lava: ['#32100c', '#c4481c', '#1a0a0a', '#48180f', '#6a463e', '#c8400c'],
  desert: ['#f4c070', '#fff0c4', '#a46434', '#d2985c', '#e0c084'], snow: ['#9cbcdc', '#eef6fc', '#6c84a8', '#a8bcd6', '#f6faff'],
  green: ['#84bcf0', '#e6f6fc', '#34645a', '#7aa49e', '#f4f8fa'], peach: ['#f0b0c4', '#fdeee6', '#84567a', '#bc8ca6', '#fceef4', '#2486b4'],
  dark: ['#100820', '#4a2a68', '#080612', '#231338', '#4e3270'],
};

// toạ độ cổng (điểm thế giới) theo cạnh
export function sideExit(L, id) {
  const [s, t] = L.exits[id], W = L.w * 2, H = L.h * 2, v = t * 2;
  if (s === 'N') return { g: [v, 34], in: [v, 190] };
  if (s === 'S') return { g: [v, H - 34], in: [v, H - 190] };
  if (s === 'W') return { g: [34, v], in: [190, v] };
  return { g: [W - 34, v], in: [W - 190, v] };
}

// áp hình học của bản đồ phụ vào SCENES (gọi ngay khi nạp dữ liệu, trước khi vào bản đồ)
export function applySide(SCENES) {
  for (const [id, L] of Object.entries(SIDE)) {
    const S = SCENES[id]; if (!S) continue;
    S.tileMap = id; delete S.codeMap; S.w = L.w * 2; S.h = L.h * 2;
    S.props = []; S.decals = []; S.blocks = []; S.paths = []; S.chests = []; S.walk = [[[0, 0], [S.w, 0], [S.w, S.h], [0, S.h]]]; S.minY = 1;
    S.spawn = {};
    S.portals = (S.portals || []).filter(p => L.exits[p.id]).map(p => { const e = sideExit(L, p.id); S.spawn[p.id] = [...e.in]; return { ...p, x: e.g[0], y: e.g[1], r: 90 }; });
    S.spawn.start = [...Object.values(S.spawn)[0]];
    S.camps = L.camps.map(([x, y, r]) => [x * 2, y * 2, r * 2]); S.bossAt = [L.boss[0] * 2, L.boss[1] * 2];
    for (const n of S.npcs || []) if (L.npc && L.npc[n.id]) [n.x, n.y] = [L.npc[n.id][0] * 2, L.npc[n.id][1] * 2];
  }
}

// ---------------- dựng ----------------
const V = 0, LAND = 1, PATH = 2, WATER = 3, WALL = 4, TOP = 5, STEP = 6, PLANK = 7, PAD = 8, DIRT = 9;
export function composeSide(L, LIBSZ) {
  const PW = L.w, PH = L.h, N = PW * PH, B = BIO[L.bio], r = rngOf(L.seed * 977);
  const PL = { ...PAL, grass: B.grass, lush: B.grass.map((c, i) => B.grass[Math.max(0, i - 1)]), dirt: B.dirt || PAL.dirt, path: B.path || PAL.path, water: B.water || PAL.water, rock: B.rock || PAL.rock };
  const T = makeTiles(PL), n1 = noiseOf(L.seed * 7 + 1), n2 = noiseOf(L.seed * 7 + 2), n3 = noiseOf(L.seed * 7 + 3);
  const out = buf(PW, PH), mat = new Uint8Array(N).fill(LAND), lv = new Float32Array(N), wallK = new Uint8Array(N), block = new Uint8Array(N), lit = new Uint8Array(N);
  const each = (x0, y0, x1, y1, f) => { for (let y = Math.max(0, y0 | 0); y < Math.min(PH, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(PW, x1); x++) f(x, y, y * PW + x); };
  const bb = P => [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])) + 1, Math.max(...P.map(p => p[1])) + 1];
  const jx = (x, y, a = 16) => x + (n1(x / 23, y / 23) - 0.5) * a * 2, jy = (x, y, a = 16) => y + (n2(x / 23, y / 23) - 0.5) * a * 2;
  const ell = (cx, cy, rx, ry, f, a = 12) => each(cx - rx - a * 2, cy - ry - a * 2, cx + rx + a * 2, cy + ry + a * 2, (x, y, k) => { if (((jx(x, y, a) - cx) / rx) ** 2 + ((jy(x, y, a) - cy) / ry) ** 2 < 1) f(x, y, k); });
  const stroke = (pts, w, f, wob = 8) => { const C = curve(pts, 6); let s = 0; const best = new Map(); for (let i = 1; i < C.length; i++) { const [ax, ay] = C[i - 1], [bx, by] = C[i], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, hw = w / 2;
      each(Math.min(ax, bx) - hw - wob - 2, Math.min(ay, by) - hw - wob - 2, Math.max(ax, bx) + hw + wob + 2, Math.max(ay, by) + hw + wob + 2, (x, y, k) => { let t = ((x - ax) * dx + (y - ay) * dy) / (l * l); t = Math.max(0, Math.min(1, t)); const d = Math.hypot(x - ax - dx * t, y - ay - dy * t), q = hw - d + (n3(x / 19, y / 19) - 0.5) * wob; if (q > 0) { const o = best.get(k); if (o === undefined || q > o) best.set(k, q); f(x, y, k, q, s + t * l); } }); s += l; } };

  // 1) đất: bãi trại (đất nện), sân đá
  for (const [x, y, rad] of L.camps) ell(x, y, rad * 0.78, rad * 0.6, (X, Y, k) => { if (L._ref || n3(X / 17, Y / 17) > 0.3) mat[k] = DIRT; }, L._ref ? 10 : 18);
  // 2) nước / vực / dung nham, đảo, bãi cát
  for (const w of L.water || []) if (w.r) stroke(w.r, w.w, (x, y, k) => { mat[k] = WATER; }, 26); else if (w.e) ell(...w.e, (x, y, k) => { mat[k] = WATER; }, 20); else each(...bb(w.p), (x, y, k) => { if (inPoly(w.p, jx(x, y, 22), jy(x, y, 22))) mat[k] = WATER; });
  for (const [x, y, rx, ry] of L.isles || []) { if (L.beach) ell(x, y, rx + L.beach, ry + L.beach * 0.75, (X, Y, k) => { mat[k] = DIRT; }, 18); ell(x, y, rx, ry, (X, Y, k) => { mat[k] = LAND; }, 18); }
  if (L.beach) for (const w of L.water || []) if (w.p) stroke([...w.p, w.p[0]], L.beach * 1.5, (x, y, k) => { if (mat[k] === LAND) mat[k] = DIRT; }, 24);
  // 3) bệ đá cao: mặt trên + vách phía nam
  for (const c of L.cliffs || []) { const [x0, y0, x1, y1] = bb(c.p); each(x0 - 20, y0 - 20, x1 + 20, y1 + c.h + 30, () => {});
    for (let x = Math.max(0, x0 - 16); x < Math.min(PW, x1 + 16); x++) { let in0 = false, last = -1; for (let y = Math.max(0, y0 - 16); y < Math.min(PH, y1 + c.h + 24); y++) { const k = y * PW + x, inside = inPoly(c.p, jx(x, y, 10), jy(x, y, 10)); if (inside) { mat[k] = TOP; lit[k] = 1; in0 = true; last = y; } else if (in0) { in0 = false; for (let j = 0; j < c.h && y + j < PH; j++) { const q = (y + j) * PW + x; mat[q] = WALL; wallK[q] = c.h; lv[q] = j; } y += c.h - 1; } } } }
  // 4) sân lát đá
  for (const p of L.pads || []) { const f = (x, y, k) => { mat[k] = p.dirt ? DIRT : PAD; }; if (p.e) ell(...p.e, f, 2); else each(...p.x, f); }
  // 4b) viền ngoại cảnh (không đi được): chỉ khi có nền vẽ sẵn hoặc đang dựng ảnh mẫu
  const rim = (L.paint || L._ref) && L.rim;
  if (rim) { const [rT, rR, rB, rL] = rim; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const w = (n3(x / 150 + 3, y / 150) - 0.5) * 70, X = jx(x, y, 24), Y = jy(x, y, 24); if (Y < rT + w || Y > PH - rB + w * 0.5 || X < rL + w * 0.5 || X > PW - rR + w * 0.5) mat[y * PW + x] = V; } }
  // 5) đường: đè lên đất thành đường, lên vách thành bậc thang, lên nước thành cầu ván
  const onPath = new Uint8Array(N), pq = new Float32Array(N), ps = new Float32Array(N);
  const road = p => stroke(p.p, p.w, (x, y, k, q, s) => { if (q < pq[k]) return; pq[k] = q; ps[k] = s; onPath[k] = p.brick ? 2 : p.plank ? 3 : 1; }, p.brick || p.plank ? 0 : 10);
  for (const p of L.paths || []) road(p); for (const p of L.bridges || []) road({ ...p, plank: true });
  for (let k = 0; k < N; k++) { if (!onPath[k]) continue; const m = mat[k]; if (m === WATER) mat[k] = PLANK; else if (m === WALL || (m === TOP && (mat[k + 3 * PW] === WALL || mat[k - 3 * PW] === WALL))) mat[k] = STEP; else if (m !== PAD && !(onPath[k] === 3 && m !== DIRT)) mat[k] = PATH; else if (onPath[k] === 3) mat[k] = PATH; }

  // lối ra cổng: chừa một đoạn đất xuyên qua viền
  if (rim) for (const [s, t] of Object.values(L.exits)) { const [rT, rR, rB, rL] = rim, hw = 62, f = (x, y, k) => { if (mat[k] === V) mat[k] = DIRT; };
    if (s === 'N') each(t - hw, 0, t + hw, rT + 60, f); else if (s === 'S') each(t - hw, PH - rB - 60, t + hw, PH, f); else if (s === 'W') each(0, t - hw, rL + 60, t + hw, f); else each(PW - rR - 60, t - hw, PW, t + hw, f); }

  // ===== mô hình =====
  const lib = [], tint = B.tint || null;
  const put = (k, x, y, s, o = {}) => { const z = LIBSZ[k]; if (!z) return null; const e = { k, x: x | 0, y: y | 0, s, w: z[0] * s / 2, h: z[1] * s / 2, ...o }; lib.push(e); return e; };
  const foot = (cx, cy, rx, ry) => each(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y, k) => { if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) block[k] = 1; });
  const shade = (cx, cy, rx, ry) => L._ref || each(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y, k) => { if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) lit[k] = 2; });
  const isExit = (x, y, d) => Object.values(L.exits).some(([s, t]) => s === 'N' ? y < d && Math.abs(x - t) < 90 : s === 'S' ? y > PH - d && Math.abs(x - t) < 90 : s === 'W' ? x < d && Math.abs(y - t) < 90 : x > PW - d && Math.abs(y - t) < 90);
  const inCamp = (x, y, k = 0.9) => L.camps.some(([cx, cy, rad]) => Math.hypot(x - cx, (y - cy) * 1.2) < rad * k) || Math.hypot(x - L.boss[0], y - L.boss[1]) < 130;
  const free = (x, y, d) => { for (const [a, c] of [[0, 0], [-d, 0], [d, 0], [0, -d], [0, d]]) { const X = x + a | 0, Y = y + c | 0; if (X < 0 || Y < 0 || X >= PW || Y >= PH) continue; const m = mat[Y * PW + X]; if ((m !== LAND && m !== TOP && m !== DIRT) || onPath[Y * PW + X] || block[Y * PW + X]) return false; } return true; };
  // đặt tay: chân vật chặn đường đi theo bề rộng
  for (const [k, x, y, s] of L.obj || []) { const e = put(k, x, y, s, { big: true }); if (!e) continue; const tree = /daithu|cothu|caykho|phong/.test(k); foot(e.x, e.y - 7, Math.max(8, tree ? e.w * 0.14 : e.w * 0.4), Math.max(5, tree ? 9 : Math.min(26, e.h * 0.14))); shade(e.x, e.y - 3, Math.min(150, e.w * 0.46), Math.max(5, Math.min(22, e.w * 0.09))); }
  const tree = (x, y) => { const [k, s0] = B.trees[r() * B.trees.length | 0], s = s0 * (0.88 + r() * 0.24); const e = put(k, x, y, s, { tree: true, tint }); if (!e) return; foot(x, y - 5, 12, 7); shade(x, y - 2, Math.min(52, e.w * 0.34), 9); };
  // cụm cây
  for (const [gx, gy, gr, n] of L.groves || []) { const at = []; for (let i = 0; i < n * 14 && at.length < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()), x = gx + Math.cos(a) * q * gr | 0, y = gy + Math.sin(a) * q * gr * 0.8 | 0; if (x < 20 || y < 30 || x > PW - 20 || y > PH - 4 || isExit(x, y, 220) || inCamp(x, y, 0.72) || !free(x, y, 24) || at.some(p => Math.hypot(p[0] - x, (p[1] - y) * 1.5) < 44)) continue; at.push([x, y]); tree(x, y); } }
  // viền rừng quanh bản đồ: chừa đúng chỗ cổng
  { const at = []; const ring = (x, y) => { if (isExit(x, y, 200) || x < 14 || x > PW - 14 || y < 24 || y > PH - 2) return; const m = mat[y * PW + x]; if (m !== LAND && m !== TOP && m !== DIRT) return; if (onPath[y * PW + x] || inCamp(x, y, 0.85) || at.some(p => Math.hypot(p[0] - x, (p[1] - y) * 1.4) < 56)) return; at.push([x, y]); tree(x, y); };
    const [oT, oR, oB, oL] = rim || [0, 0, 0, 0];
    for (let i = 0; i < 1100; i++) { const side = r() * 4 | 0, d = 18 + r() * r() * 90; ring(side === 2 ? oL + d | 0 : side === 3 ? PW - oR - d | 0 : r() * PW | 0, side === 0 ? oT + d + 20 | 0 : side === 1 ? PH - oB - d * 0.6 | 0 : r() * PH | 0); } }
  // đá
  const rock = (x, y, big) => { const [k, s0] = ROCKS[r() * ROCKS.length | 0], s = s0 * (big ? 0.9 + r() * 0.6 : 0.4 + r() * 0.35); const e = put(k, x, y, s, { tint: B.ftint || null }); if (!e) return; foot(x, y - 8, e.w * 0.36, Math.max(5, e.h * 0.18)); shade(x, y - 3, e.w * 0.45, 8); };
  for (let i = 0, n = 0, want = L.rocks ?? 18; i < 4000 && n < want; i++) { const x = 30 + r() * (PW - 60) | 0, y = 40 + r() * (PH - 60) | 0; if (!free(x, y, 34) || inCamp(x, y, 1) || isExit(x, y, 240) || lib.some(e => Math.hypot(e.x - x, e.y - y) < 80)) continue; rock(x, y, r() < 0.3); n++; }
  // đá quanh bãi trại (đánh dấu lãnh địa), cách quãng để ra vào thoải mái
  for (const [cx, cy, rad] of L.camps) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + r() * 0.3, x = cx + Math.cos(a) * rad * 0.95 | 0, y = cy + Math.sin(a) * rad * 0.72 | 0; if (r() < 0.45 && free(x, y, 20)) put('pxn/tangda', x, y, r() < 0.5 ? 1 : 2, { small: true, tint: B.ftint || null }); }
  // hoa cỏ
  const lava = L.bio === 'lava';
  for (let i = 0, n = 0; i < 9000 && n < 320; i++) { const x = r() * PW | 0, y = r() * PH | 0; if (!free(x, y, 12) || (inCamp(x, y, 0.7) && r() < 0.85)) continue; const k = B.flora[r() * B.flora.length | 0]; if (lava && r() < 0.7) { n++; continue; } if (put(k, x, y, k === 'pxn/tangda' || r() < 0.7 ? 1 : 2, { small: true, tint: B.ftint || null })) n++; }

  // ===== lát từng chấm =====
  const sky = SKY[L.bio] && SKY[L.bio].map(hex), rT0 = rim ? rim[0] : 0;
  const scene = (x, y, k) => { if (y < rT0 + 60) { const far = rT0 * 0.55 - 46 * n1(x / 90, 7.3) - 20 * n2(x / 31, 2.1), near = rT0 * 0.86 - 58 * n1(x / 64 + 11, 3.7) - 16 * n2(x / 19, 9.4);
      if (y > near) return mix(sky[2], Math.min(0.7, Math.max(0, (y - near - 20) / 60)), sky[4]); if (y > far) return sky[3]; return mix(sky[0], Math.max(0, Math.min(1, y / (rT0 * 0.7))), sky[1]); }
    for (let j = 1; j <= 34; j++) if (y - j >= 0 && mat[k - j * PW] !== V) return tone(PL.rock, 0.6 - j / 60 + (hsh(x / 13 | 0, j / 12 | 0, 8) - 0.5) * 0.35 + (x % 13 === 0 ? -0.2 : 0), x, y, 0.5);
    if (sky[5]) { const v = n2(x / 40, y / 18); return mix(sky[5], v > 0.62 ? 0.35 : 0, sky[4]); }
    const v = n1(x / 55, y / 38) * 0.65 + n2(x / 22, y / 16) * 0.35; return v > 0.56 ? sky[4] : v > 0.46 ? mix(sky[4], 0.45, sky[3]) : sky[3]; };
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const k = y * PW + x, m = mat[k]; let c;
    const green = () => { const j = (hsh(x, y >> 1, 3) - 0.5) * 0.07, z = n1(x / 130, y / 130) * 0.6 + n2(x / 36, y / 36) * 0.4 + j; const S = L._ref ? T.grass : z < 0.4 ? T.grassD : z > 0.63 ? T.grassL : T.grass; return tileAt(!L._ref && n3(x / 80 + 9, y / 80) > 0.68 ? T.lush : S, x, y, 1); };
    if (m === LAND || m === TOP) { c = green(); if (m === TOP) c = mix(c, 0.07, hex('#fff6d0')); if (lava && Math.abs(n3(x / 46, y / 46) - 0.5) < 0.012 && n1(x / 90, y / 90) > 0.45) c = PL.water[Math.abs(n3(x / 46, y / 46) - 0.5) < 0.005 ? 6 : 3];
      if (m === TOP) { for (let q = 1; q <= 3; q++) if (mat[k + q * PW] === WALL) { c = PL.rock[q === 1 ? 6 : 5]; break; } if (mat[k - 1] === LAND || mat[k + 1] === LAND || mat[k - PW] === LAND) c = PL.rock[4]; } }
    else if (m === DIRT) { c = tileAt(T.dirt, x, y, 2); if (!L._ref && n2(x / 14, y / 14) > 0.66) c = green(); else if (hsh(x >> 1, y >> 1, 9) < 0.012) c = PL.rock[5]; }
    else if (m === PATH) { if (onPath[k] === 2) { c = tileAt(T.brick, x, y, 4); if (pq[k] < 3.5) c = PL.path[pq[k] < 1.5 ? 1 : 5]; else if (hsh(x >> 3, y >> 3, 5) < 0.03) c = green(); } else if (onPath[k] === 3) { c = tileAt(T.dirt, x, y, 2); } else { c = tileAt(T.dirt, x, y, 2); if (pq[k] < 3) c = hsh(x, y, 4) < 0.5 ? green() : PL.dirt[1]; else if (hsh(x >> 2, y >> 1, 6) < 0.02) c = PL.rock[5]; } }
    else if (m === PAD) { c = tileAt(T.slab, x, y, 8); const up = mat[k - 2 * PW], e = mat[k - 2] !== PAD || mat[k + 2] !== PAD || up !== PAD || mat[k + 2 * PW] !== PAD; if (e) c = PL.slab[6]; if (!e && (mat[k - 7] !== PAD || mat[k + 7] !== PAD || mat[k - 7 * PW] !== PAD || mat[k + 7 * PW] !== PAD)) c = PL.slab[2]; if (mat[k + 2 * PW] !== PAD) c = PL.slab[1]; if (n1(x / 40, y / 40) > 0.7 && hsh(x, y, 11) < 0.25) c = PL.grass[2]; }
    else if (m === WATER) { let nn = 0; for (let q = 1; q <= 9; q++) { const a = y - q < 0 ? WATER : mat[(y - q) * PW + x]; if (a !== WATER && a !== PLANK) { nn = q; break; } }
      const near = mat[k - 4] !== WATER || mat[k + 4] !== WATER || mat[k + 4 * PW] !== WATER;
      if (nn) c = nn === 9 ? PL.water[7] : tone(PL.rock, 0.46 - nn * 0.035 + (hsh(x >> 1, y >> 2, 6) - 0.5) * 0.4 + (x % 9 === 0 ? -0.2 : 0));
      else { const d = n1(x / 60, y / 60); c = tileAt(T.water[near ? 2 : d > 0.55 ? 0 : 1], x, y, 3); if (near && hsh(x >> 1, y, 12) < 0.12) c = PL.water[6]; if (lava) { const v = n2(x / 26, y / 26); if (v > 0.62) c = PL.water[v > 0.7 ? 6 : 5]; else if (v < 0.3) c = PL.water[1]; } } }
    else if (m === PLANK) { const hor = mat[k - 14] === PLANK && mat[k + 14] === PLANK, f = hor ? x % 14 : y % 14; c = tone(PAL.wood, 0.62 + (hsh((hor ? x : y) / 14 | 0, 3, 2) - 0.5) * 0.3 + (f === 0 ? -0.45 : f === 1 ? 0.14 : 0) + (hsh(x >> 2, y, 13) < 0.06 ? -0.16 : 0));
      if (mat[k - 3] === WATER || mat[k + 3] === WATER || mat[k - 3 * PW] === WATER) c = PAL.wood[2]; if (mat[k - 1] === WATER || mat[k + 1] === WATER) c = PAL.wood[5]; if (mat[k + 3 * PW] === WATER) c = PAL.wood[1]; }
    else if (m === WALL) { const h = wallK[k], j = lv[k], col = x + (j / 14 | 0) * 7; let v = 0.56 - j / h * 0.34 + (hsh(col / 13 | 0, j / 14 | 0, 7) - 0.5) * 0.3; if (col % 13 === 0 || j % 14 === 13) v -= 0.22; else if (col % 13 === 1) v += 0.1; c = tone(PL.rock, v, x, y, 0.6); if (j < 3) c = PL.grass[j < 1 ? 5 : 3]; else if (j < 8 && hsh(x, 1, 14) < 0.3) c = PL.grass[2]; if (j > h - 4) c = dim(c, 0.35); }
    else if (m === V) { out.d[k] = scene(x, y, k); continue; }
    else if (m === STEP) { const j = y % 9; c = PL.slab[j === 0 ? 7 : j < 5 ? 5 : j < 7 ? 3 : 1]; if (pq[k] < 5) c = PL.slab[pq[k] < 2 ? 1 : 6]; }
    // bóng dưới chân vách, mép đất sáng cạnh nước
    if (m !== WATER && m !== WALL && (mat[k - PW] === WALL || mat[k - 6 * PW] === WALL || mat[k - 11 * PW] === WALL)) c = dim(c, 0.32);
    if ((m === LAND || m === DIRT) && (mat[k + 3] === WATER || mat[k - 3] === WATER || mat[k + 3 * PW] === WATER)) c = mat[k + PW] === WATER || mat[k + 1] === WATER || mat[k - 1] === WATER ? PL.rock[2] : PL.rock[5];
    if (lit[k] === 2 && m !== WATER) c = dim(c, 0.3);
    out.d[k] = c; }
  // sỏi, hoa li ti
  for (let i = 0; i < 9000; i++) { const x = 2 + r() * (PW - 4) | 0, y = 2 + r() * (PH - 4) | 0, k = y * PW + x; if (mat[k] !== LAND || n2(x / 90, y / 90) < 0.55) continue; const col = [PL.grass[6], hex('#f6f2e4'), hex('#f2d04a'), PL.pink[3]][L.bio === 'lava' || L.bio === 'snow' || L.bio === 'dark' ? 0 : n3(x / 110, y / 110) * 3.99 | 0]; px(out, x, y, col); px(out, x + 1, y, col); px(out, x, y - 1, PL.grass[5]); }

  // ===== mặt nạ va chạm (trắng đi được) =====
  const mask = buf(PW, PH, INK), WH = 0xffffffff;
  for (let k = 0; k < N; k++) { const m = mat[k]; if (m === LAND || m === PATH || m === DIRT || m === PAD || m === TOP || m === STEP || m === PLANK) mask.d[k] = WH; }
  // mép bệ cao không nhảy qua được
  for (let y = 4; y < PH - 4; y++) for (let x = 4; x < PW - 4; x++) { const k = y * PW + x; if (mat[k] === TOP && !onPath[k] && (mat[k - 4] === LAND || mat[k + 4] === LAND || mat[k - 4 * PW] === LAND)) mask.d[k] = INK; }
  for (let k = 0; k < N; k++) if (block[k] && !(onPath[k] && pq[k] > 6)) mask.d[k] = INK;
  return { ground: out, mask, props: [], lib, mat, stats: {} };
}
