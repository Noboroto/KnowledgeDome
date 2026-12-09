/* ============================================================================
   contest-builder.js — S-13 → S-16 Contest builder (quản trị)
   Nguồn hành vi: specs/004
   - Luật & vòng (S-13): FR-001 (contest mới chưa cấu hình luật), FR-002 (một
     thao tác "Áp dụng luật 2026" đặt mọi giá trị về O26_DEFAULT@1), FR-003
     (mọi giá trị là dữ liệu cấu hình), FR-004/FR-006/FR-007 (khoá cứng v1:
     rowCount 4, playlist 4 vòng cố định, tieBreakPositions [1]), FR-032 (giá
     trị ngoài khoá cứng: hiện giá trị thật và khoá trường), FR-027 (hai option
     ngoài preset), FR-028 (khoá sửa luật khi một vòng đang chạy).
   - Mode & ghế (S-14): FR-009/FR-010/FR-011 (một mode cho cả contest; preset
     không đụng mode), FR-012/FR-029/FR-014 (gán ghế + vị trí liên tục 1..N,
     dialog "thay thế?", khoá sau khi vòng đầu đã chạy), FR-030/FR-013 (1-12
     ghế lưu được; trên 4 ghế bị chặn ở cú bắt đầu trận — không chặn ở đây).
   - Chọn câu + kiểm kho (S-15): FR-015 (admin tự chọn danh sách — hệ thống
     KHÔNG tự lấy đề), FR-016/FR-017 (pre-flight theo vòng; VCNV đếm bộ nguyên
     vẹn), FR-018 (sửa danh sách khi contest không có trận chưa đóng sổ; chạy
     lại pre-flight sau mỗi lần sửa), FR-019 (câu đã hiển thị không gỡ được),
     FR-022 + specs/002 FR-017 (everPublic: chặn mặc định, ép qua hai bước, có
     nhật ký).
   - Chủ đề & âm thanh (S-16): FR-023 → FR-025, FR-031; QĐ-120 (hai nhóm khe,
     nguồn phát), QĐ-121 (ba trục tĩnh, chỉ màn khán giả + lớp phủ), QĐ-122 +
     QĐ-079 (danh sách khe; khe trống là im lặng, không có bộ âm mặc định).
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    tabs: { luat: "Luật và vòng", "mode-ghe": "Chế độ và ghế", "cau-hoi": "Chọn câu", "trinh-dien": "Chủ đề và âm thanh" },
    pageTitle: "Cấu hình contest",
    newName: "Contest mới",
    rename: "Đổi tên…",
    renameTitle: "Đổi tên contest",
    renameLabel: "Tên contest",
    renameOk: "Lưu tên mới",
    renamed: "Đã đổi tên contest",
    room: "Mã phòng {code}",
    stIdle: "Không có trận chưa đóng sổ",
    stLobby: "Trận lần {n} ở phòng chờ",
    stRunning: "Trận lần {n} đang thi · {round}",
    toContests: "Danh sách contest",
    save: "Lưu",
    saved: "Đã lưu — áp từ trận kế tiếp; trận đã bắt đầu giữ cấu hình cũ",
    savedNoMatch: "Đã lưu cấu hình contest",
    fixErrors: "Chưa lưu — kiểm lại các ô đánh dấu đỏ",
    req: "Cần nhập giá trị",
    notInt: "Nhập số nguyên",
    notPos: "Nhập số nguyên dương",
    /* Luật */
    presetLine: "Luật đang áp: {preset}",
    presetName: "Luật 2026",
    presetManual: "Tự nhập",
    presetDiff: "{n} giá trị khác luật 2026",
    presetSame: "Khớp luật 2026",
    applyTitle: "Áp dụng luật 2026?",
    applyBody: "{n} giá trị đang khác sẽ về giá trị của luật 2026: {list}.",
    applyKeepMode: "Chế độ trả lời giữ nguyên.",
    applyOk: "Áp dụng luật 2026 — ghi đè {n} giá trị",
    applied: "Đã áp dụng luật 2026",
    noRules: "Contest chưa cấu hình luật.",
    manual: "Nhập tay từng giá trị",
    playlist: "Thứ tự vòng",
    lockedV1: "Cố định",
    roundsLabel: "Chọn vòng để xem cấu hình",
    differs: "Luật 2026: {v}",
    lockRunning: "Trận lần {n} đang thi vòng {round} — luật chỉ sửa được khi trận về phòng chờ hoặc đã đóng sổ.",
    lockOutside: "Có giá trị cố định bị đổi từ bên ngoài — trường đó chỉ xem, phần còn lại sửa bình thường.",
    outsideNote: "Giá trị bị đổi — chỉ xem",
    stealMode: "Cách tính khi cướp quyền đúng",
    stealTransfer: "Chuyển điểm — lấy điểm của người trả lời sai (luật 2026)",
    stealAdd: "Cộng thêm — người sai không bị trừ",
    chpExhaust: "Hết 3 câu chưa phân định",
    exhaustDraw: "Bốc thăm (luật 2026)",
    exhaustAdmin: "Admin tự quyết",
    notPreset: "Khác luật 2026",
    tieBreak: "Phạm vi phân định hoà",
    tieBreakFirst: "Vị trí Nhất",
    chpSource: "Câu hỏi phụ rút từ Về đích → Khởi động → VCNV; chỉ định câu dự phòng ở phòng chờ của trận.",
    /* Mode & ghế */
    modeTitle: "Chế độ trả lời",
    modeHint: "Áp cho Khởi động, Về đích và Câu hỏi phụ; VCNV và Tăng tốc luôn gõ máy.",
    modeStage: "Thí sinh đọc đáp án, máy chỉ để giành quyền trả lời.",
    modeInput: "Thí sinh gõ đáp án.",
    seatsTitle: "Ghế và vị trí",
    seatsCount: "{n} ghế",
    seatAdd: "Thêm một ghế",
    seatRemove: "Bớt một ghế",
    seatMax: "Tối đa 12 ghế",
    cSeat: "Ghế", cContestant: "Thí sinh", cPos: "Vị trí", cState: "Tình trạng",
    seatN: "Ghế {n}",
    noContestant: "— Chưa gán —",
    noPos: "Chưa gán",
    inactive: "{name} (tài khoản đã vô hiệu)",
    forfeit: "Ghế bỏ thi",
    forfeitHint: "Điểm luôn 0, xếp hạng bình thường, không vào phân định hoà",
    active: "Đang thi",
    over4: "{n} ghế: lưu được nhưng chưa bắt đầu trận được — luật hiện chỉ có thang điểm cho tối đa 4 ghế.",
    under4: "{n} ghế: trận áp nguyên luật 4 ghế; ghế không có thí sinh chạy như ghế bỏ thi.",
    seatsLocked: "Contest đã thi — không đổi được ghế và vị trí nữa.",
    posTitle: "Vị trí {p} đang thuộc ghế {from}",
    posBody: "Chuyển vị trí {p} sang ghế {to}? Ghế {from} trở về \"chưa gán vị trí\".",
    posOk: "Chuyển vị trí {p} sang ghế {to}",
    posContig: "Vị trí phải liên tục 1..{n}, mỗi ghế một vị trí",
    dupContestant: "{name} đang ở ghế khác",
    /* Chọn câu */
    roundSeg: "Vòng đang chọn câu",
    assigned: "Đã chọn",
    assignedNone: "Chưa chọn câu nào cho vòng này.",
    pickTitle: "Thêm từ kho đề",
    pickSearch: "Tìm mã, đề hoặc lĩnh vực",
    pickLevel: "Mức điểm",
    pickAllLevels: "Mọi mức",
    pickNone: "Không còn câu nào khớp",
    pickAdd: "Thêm {n} câu",
    pickAddSets: "Thêm {n} bộ",
    pickNoneSel: "Chưa chọn câu nào",
    shown: "Đã hiển thị ở contest — không gỡ được",
    shownShort: "Đã hiển thị",
    remove: "Gỡ {id} khỏi danh sách",
    removed: "Đã gỡ {id}",
    added: "Đã thêm {n}",
    practical: "Thực hành",
    setMeta: "Từ khoá {n} chữ",
    epTitle: "Câu đã từng công khai (bước 1/2)",
    epBody: "{ids} từng thuộc một bộ đề công khai. Đưa vào contest chính thức có nguy cơ thí sinh đã biết đề.",
    epOk1: "Tôi hiểu rủi ro — sang bước 2",
    epTitle2: "Xác nhận ép đưa {n} câu đã từng công khai vào contest (bước 2/2)",
    epBody2: "Câu sẽ được thêm và lần ép thêm này được ghi vào nhật ký thao tác.",
    epOk2: "Ép thêm {n} câu đã từng công khai",
    epCancelled: "Không thêm {ids}",
    listLockedLobby: "Trận lần {n} đang ở phòng chờ — sửa danh sách câu ở đó.",
    listLockedRunning: "Trận lần {n} đang thi — chưa sửa được danh sách câu.",
    toLobby: "Mở phòng chờ",
    pfTitle: "Kiểm đủ câu",
    pfRun: "Kiểm lại",
    pfRan: "Lúc {at}",
    pfDone: "Đã kiểm đủ câu",
    pfHave: "{have}/{need}",
    pfOk: "Đủ câu",
    pfShort: "Thiếu {n}",
    pfKd: "Khởi động",
    pfVc: "VCNV",
    pfTt: "Tăng tốc",
    pfVd: "Về đích {lv} điểm",
    pfKdBasis: "Khởi động: {per} câu × {seats} ghế lượt riêng + {common} câu lượt chung; không tính câu đã hiển thị",
    pfVcBasis: "VCNV: đếm bộ nguyên vẹn (đủ sáu thành phần, chưa dùng)",
    pfTtBasis: "Tăng tốc: {n} câu",
    pfVdBasis: "Về đích mức {lv} điểm: {per} câu × {seats} ghế",
    pfShortHint: "Vòng thiếu câu sẽ không bắt đầu được",
    setIntact: "Nguyên vẹn",
    setBroken: "Vỡ",
    unitQ: "câu", unitSet: "bộ",
    /* Chủ đề & âm thanh */
    themeTitle: "Chủ đề hiển thị",
    themeScope: "Áp cho màn khán giả và lớp phủ dựng stream.",
    themeOptional: "Tuỳ chọn — để trống vẫn bắt đầu trận được.",
    palette: "Bảng màu",
    logo: "Logo giải",
    bg: "Ảnh nền",
    fileNone: "Chưa chọn",
    filePick: "Chọn ảnh…",
    fileClear: "Bỏ {what}",
    fileNew: "Tải lên khi Lưu",
    imgTooBig: "Ảnh {name} ({size}) vượt giới hạn {limit}.",
    audioTooBig: "Tệp {name} ({size}) vượt giới hạn âm thanh {limit}.",
    badType: "Tệp {name} không đúng loại {kind}.",
    limitImg: "Ảnh tối đa {limit}",
    limitAudio: "Âm thanh tối đa {limit}",
    packTitle: "Gói dựng sẵn",
    packNone: "— Chọn gói —",
    packApply: "Áp dụng gói",
    packPickFirst: "Chưa chọn gói nào",
    packTitleConfirm: "Áp dụng \"{name}\"?",
    packBody: "Gói thay bảng màu, logo, ảnh nền và {n} khe âm thanh đang có tệp. Khe gói không có sẽ giữ nguyên.",
    packOk: "Áp dụng gói — thay cấu hình hiện có",
    packApplied: "Đã áp \"{name}\" — nhớ Lưu để giữ",
    soundTitle: "Âm thanh",
    soundSource: "Nguồn phát cho nhóm hướng khán giả",
    srcOverlay: "Lớp phủ dựng stream",
    srcAdmin: "Máy admin",
    srcNote: "Chọn lớp phủ mà không có lớp phủ nào đang mở thì khán giả không nghe gì.",
    audienceOn: "Phát nhóm hướng khán giả",
    on: "Bật", off: "Tắt",
    groupSeg: "Nhóm khe âm thanh",
    slotCount: "{set}/{total} khe có tệp",
    groupCount: "{set}/{total} khe",
    aud: "Hướng khán giả",
    adminOnly: "Chỉ máy admin",
    empty: "Trống — im lặng",
    upload: "Tải lên…",
    replace: "Thay…",
    clearSlot: "Gỡ tệp của khe {name}",
    slotFor: "Tải tệp cho khe {name}",
    demo: { "ct-03": "Contest đang soạn", "ct-02": "Có trận ở phòng chờ", "ct-01": "Vòng đang chạy", "new": "Contest mới", "ngoai-khoa": "Giá trị cố định bị đổi", "am-thanh-vuot": "Âm thanh quá lớn" }
  };

  /* Giả lập cấu hình môi trường của bản cài (PRD-REQ-019). Thông điệp từ chối đọc ngưỡng từ đây. */
  var MEDIA_LIMITS = { image: 5 * 1048576, video: 200 * 1048576, audio: 20 * 1048576 };

  /* ------------------------------------------------- preset O26_DEFAULT@1 --
     Giá trị theo docs/traceability.md và docs/game-rules.md. */
  var PRESET_ID = "O26_DEFAULT@1";
  var PRESET = {
    "kd.rieng.count": 6, "kd.rieng.time": 3, "kd.rieng.ok": 10, "kd.rieng.wrong": 0,
    "kd.chung.count": 12, "kd.chung.time": 3, "kd.chung.ok": 10, "kd.chung.wrong": -5, "kd.chung.window": 3,
    "vc.rowCount": 4, "vc.rowTime": 15, "vc.rowPts": 10, "vc.centerTime": 15, "vc.centerPts": 10,
    "vc.band1": 60, "vc.band2": 50, "vc.band3": 40, "vc.band4": 30, "vc.bandFinal": 20, "vc.finalWindow": 15,
    "tt.count": 4, "tt.s1": 40, "tt.s2": 30, "tt.s3": 20, "tt.s4": 10, "tt.t1": 20, "tt.t2": 20, "tt.t3": 30, "tt.t4": 30,
    "vd.perPack": 3, "vd.lvLow": 20, "vd.lvHigh": 30, "vd.timeLow": 15, "vd.timeHigh": 20,
    "vd.pracLow": 30, "vd.pracHigh": 60, "vd.stealPracLow": 20, "vd.stealPracHigh": 40,
    "vd.stealWindow": 5, "vd.stealWrongPct": 50, "vd.starOk": 2, "vd.starWrong": 1, "vd.stealMode": "transfer",
    "chp.count": 3, "chp.time": 15, "chp.exhaust": "draw", "chp.tieBreak": "1"
  };
  var LOCKED = { "vc.rowCount": "4", "chp.tieBreak": "1" }; /* khoá cứng v1 */
  var ROUNDS = ["khoi-dong", "vcnv", "tang-toc", "ve-dich", "cau-phu"];
  /* [khoá, nhãn, đơn vị, cho phép âm] — nhóm theo vòng */
  var FIELDS = {
    "khoi-dong": [
      ["Lượt riêng", [["kd.rieng.count", "Số câu mỗi thí sinh", "câu"], ["kd.rieng.time", "Thời lượng mặc định mỗi câu", "giây"], ["kd.rieng.ok", "Điểm khi đúng", "điểm", 1], ["kd.rieng.wrong", "Điểm khi sai", "điểm", 1]]],
      ["Lượt chung", [["kd.chung.count", "Số câu", "câu"], ["kd.chung.time", "Thời lượng mặc định mỗi câu", "giây"], ["kd.chung.window", "Cửa sổ bấm chuông", "giây"], ["kd.chung.ok", "Điểm khi đúng", "điểm", 1], ["kd.chung.wrong", "Điểm khi sai", "điểm", 1]]]
    ],
    "vcnv": [
      ["Hàng ngang và ô trung tâm", [["vc.rowCount", "Số hàng ngang", "hàng"], ["vc.rowTime", "Thời lượng mặc định hàng ngang", "giây"], ["vc.rowPts", "Điểm hàng ngang đúng", "điểm", 1], ["vc.centerTime", "Thời lượng ô trung tâm", "giây"], ["vc.centerPts", "Điểm ô trung tâm đúng", "điểm", 1]]],
      ["Băng điểm Chướng ngại vật", [["vc.band1", "Giải khi mới mở 1 hàng", "điểm", 1], ["vc.band2", "Giải khi đã mở 2 hàng", "điểm", 1], ["vc.band3", "Giải khi đã mở 3 hàng", "điểm", 1], ["vc.band4", "Giải khi đã mở 4 hàng", "điểm", 1], ["vc.bandFinal", "Sau gợi ý cuối (sàn)", "điểm", 1], ["vc.finalWindow", "Thời gian giải sau gợi ý cuối", "giây"]]]
    ],
    "tang-toc": [
      ["Câu hỏi", [["tt.count", "Số câu", "câu"], ["tt.t1", "Thời lượng mặc định câu 1", "giây"], ["tt.t2", "Thời lượng mặc định câu 2", "giây"], ["tt.t3", "Thời lượng mặc định câu 3", "giây"], ["tt.t4", "Thời lượng mặc định câu 4", "giây"]]],
      ["Thang điểm theo thứ hạng tốc độ", [["tt.s1", "Nhanh nhất", "điểm", 1], ["tt.s2", "Thứ hai", "điểm", 1], ["tt.s3", "Thứ ba", "điểm", 1], ["tt.s4", "Thứ tư", "điểm", 1]]]
    ],
    "ve-dich": [
      ["Gói câu", [["vd.perPack", "Số câu mỗi gói", "câu"], ["vd.lvLow", "Mức điểm thấp", "điểm"], ["vd.lvHigh", "Mức điểm cao", "điểm"], ["vd.timeLow", "Thời lượng mặc định — mức thấp", "giây"], ["vd.timeHigh", "Thời lượng mặc định — mức cao", "giây"]]],
      ["Câu thực hành", [["vd.pracLow", "Người thi chính — mức thấp", "giây"], ["vd.pracHigh", "Người thi chính — mức cao", "giây"], ["vd.stealPracLow", "Người cướp quyền — mức thấp", "giây"], ["vd.stealPracHigh", "Người cướp quyền — mức cao", "giây"]]],
      ["Cướp quyền và Ngôi sao hy vọng", [["vd.stealWindow", "Cửa sổ cướp quyền", "giây"], ["vd.stealWrongPct", "Cướp sai bị trừ", "% giá trị câu"], ["vd.starOk", "Ngôi sao — đúng nhân", "lần"], ["vd.starWrong", "Ngôi sao — sai trừ", "lần giá trị câu"]]]
    ],
    "cau-phu": [
      ["Câu hỏi phụ", [["chp.count", "Số câu", "câu"], ["chp.time", "Thời lượng mặc định mỗi câu", "giây"]]]
    ]
  };
  var FIELD_LABEL = {};
  Object.keys(FIELDS).forEach(function (r) { FIELDS[r].forEach(function (g) { g[1].forEach(function (f) { FIELD_LABEL[f[0]] = f[1]; }); }); });
  FIELD_LABEL["vd.stealMode"] = S.stealMode; FIELD_LABEL["chp.exhaust"] = S.chpExhaust;

  /* --------------------------------------------------------- khe âm thanh --
     Dẫn xuất từ docs/source/fandom-olympia-26-am-thanh.md theo QĐ-122 (52 khe
     mốc thi đấu) + 6 khe điều khiển của QĐ-079. Về đích tách "Đếm giờ — câu
     thực hành" để khớp số 15 khe mà QĐ-122 công bố (xem báo cáo: CONFLICT). */
  var SLOT_GROUPS = [
    ["khoi-dong", "Khởi động", ["Bắt đầu", "Chuẩn bị sẵn sàng", "Mở câu hỏi", "Nhạc nền câu hỏi", "Đếm giờ", "Báo hiệu hết giờ", "3 giây chờ tín hiệu / câu trả lời của thí sinh", "Đúng", "Sai", "Tín hiệu trả lời", "Hoàn thành"]],
    ["vcnv", "VCNV", ["Bắt đầu", "Ẩn số", "Mở các hàng ngang", "Mở hàng ngang", "Mở câu hỏi", "Đếm giờ", "Hiện đáp án", "Đúng hàng ngang", "Sai", "Mở miếng ghép hình ảnh", "Tín hiệu trả lời", "Đếm ngược chờ tín hiệu", "Mở tất cả các hàng ngang", "Đúng Chướng ngại vật"]],
    ["tang-toc", "Tăng tốc", ["Bắt đầu", "Mở câu hỏi", "Đếm giờ", "Chọn đáp án", "Hiện đáp án", "Mở từng đáp án", "Đúng", "Sai"]],
    ["ve-dich", "Về đích", ["Bắt đầu", "Bước lên sân khấu", "Mở gói điểm", "Chọn mức điểm", "Mở câu hỏi", "Chào mừng khách mời câu hỏi thực hành", "Mở câu hỏi thực hành", "Đếm giờ", "Đếm giờ — câu thực hành", "Ngôi sao hy vọng", "Đúng", "Sai", "5 giây dành cho thí sinh còn lại", "Tín hiệu trả lời", "Về vị trí"]],
    ["cau-phu", "Câu hỏi phụ", ["Mở câu hỏi", "Đếm giờ", "Tín hiệu trả lời", "Đúng"]],
    ["dieu-khien", "Điều khiển", ["Mở màn công bố", "Hoàn nguyên", "Bỏ vòng", "Chạy lại vòng", "Kết thúc sớm", "Ép qua cảnh báo"]]
  ];
  var ADMIN_ONLY = { "dieu-khien:1": 1, "dieu-khien:2": 1, "dieu-khien:3": 1, "dieu-khien:4": 1, "dieu-khien:5": 1 }; /* QĐ-120 */
  var ALL_SLOTS = [];
  SLOT_GROUPS.forEach(function (g) { g[2].forEach(function (n, i) { ALL_SLOTS.push({ key: g[0] + ":" + i, group: g[0], name: n }); }); });

  /* Bảng màu và gói dựng sẵn — dữ liệu mẫu của mockup */
  var PALETTES = [
    ["he-thong", "Bảng màu hệ thống", ["#1f4e8c", "#f2b705", "#ffffff"]],
    ["olympia", "Xanh Olympia", ["#0a3d91", "#00a3e0", "#f5c400"]],
    ["do-san-khau", "Đỏ sân khấu", ["#8c1c13", "#f2a541", "#1b1b1e"]],
    ["trung-tinh", "Trung tính", ["#2f3e46", "#84a98c", "#f4f4f4"]]
  ];
  function slug(s) { return KD.fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  var PACKS = {
    "co-dien": { name: "Gói sân khấu cổ điển", palette: "olympia", logo: null, bg: { name: "nen-san-khau.jpg", status: "ok" },
      sounds: ALL_SLOTS.filter(function (s) { return !ADMIN_ONLY[s.key]; }).reduce(function (o, s) { o[s.key] = { name: "co-dien/" + s.group + "-" + slug(s.name) + ".mp3", status: "ok" }; return o; }, {}) },
    "toi-gian": { name: "Gói tối giản", palette: "trung-tinh", logo: null, bg: null,
      sounds: ALL_SLOTS.filter(function (s) { return /^(Đúng|Sai|Đếm giờ)$/.test(s.name); }).reduce(function (o, s) { o[s.key] = { name: "toi-gian/" + s.group + "-" + slug(s.name) + ".mp3", status: "ok" }; return o; }, {}) }
  };

  /* ------------------------------------------------------------- dữ liệu -- */
  var A = window.KD_ADMIN;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KD.esc;
  var UI = window.KD_UI;
  var BTN = UI.BTN;
  var live = A.questions.filter(function (q) { return !q.softDeleted; });
  var activeOf = function (kind) { return live.filter(function (q) { return q.kind === kind && q.status === "ACTIVE"; }); };
  var ids = function (list) { return list.map(function (q) { return q.id; }); };
  var contestants = A.users.filter(function (u) { return u.roles.indexOf("contestant") >= 0; });

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function presetRules() { var r = clone(PRESET); r.__preset = PRESET_ID; return r; }

  /* Fixture theo contest. "used" (đã hiển thị) của admin-data đo cho ct-01. */
  function buildContest(id) {
    var c, base = A.contests.filter(function (x) { return x.id === id; })[0];
    var vd20 = activeOf("VD").filter(function (q) { return q.points === 20; }), vd30 = activeOf("VD").filter(function (q) { return q.points === 30; });
    if (id === "ct-01") {
      c = Object.assign(clone(base), { rules: presetRules(), everRan: true,
        seats: A.matches.filter(function (m) { return m.id === "m-01"; })[0].seats.map(function (s) { return { no: s.no, userId: s.userId, name: s.name, pos: s.no, forfeit: !!s.forfeit }; }),
        assigned: { KD: ids(activeOf("KD")), TT: ids(activeOf("TT")), VD: ids(activeOf("VD")), VC: ["vc-01", "vc-02", "vc-03"] },
        shown: live.filter(function (q) { return q.used; }).reduce(function (o, q) { o[q.id] = 1; return o; }, {}),
        theme: { palette: "olympia", logo: { name: "logo-olympia-tuan3.png", status: "ok" }, bg: null },
        sound: { source: "overlay", on: true, files: { "khoi-dong:0": { name: "kd-bat-dau.mp3", status: "ok" }, "khoi-dong:7": { name: "dung.mp3", status: "ok" }, "khoi-dong:8": { name: "sai.mp3", status: "ok" }, "dieu-khien:0": { name: "cong-bo.mp3", status: "ok" } } } });
    } else if (id === "ct-02") {
      var m3 = A.matches.filter(function (m) { return m.id === "m-03"; })[0];
      c = Object.assign(clone(base), { rules: presetRules(), everRan: true,
        seats: m3.seats.map(function (s) { return { no: s.no, userId: s.userId, name: s.name, pos: s.no, forfeit: false }; }),
        assigned: { KD: ids(activeOf("KD").slice(0, 24)), TT: ids(activeOf("TT").slice(0, 3)), VD: ids(vd20.slice(0, 8).concat(vd30)), VC: ["vc-03"] },
        shown: {}, theme: { palette: "he-thong", logo: null, bg: null }, sound: { source: "admin", on: true, files: {} } });
      c.rules["vd.stealMode"] = "add";
    } else {
      c = { id: id === "new" ? "new" : "ct-03", roomCode: id === "new" ? "350418" : "617204", mode: "stage", gateLocked: false, matchPurpose: "official",
        name: id === "new" ? (KD.param("name") || S.newName) : "Vòng loại khối 10 — đang soạn",
        rules: id === "new" ? null : presetRules(), everRan: false,
        seats: id === "new" ? [1, 2, 3, 4].map(function (n) { return { no: n, userId: null, name: null, pos: n, forfeit: false }; })
          : [{ no: 1, userId: "u-06", pos: 1 }, { no: 2, userId: "u-07", pos: 2 }, { no: 3, userId: "u-08", pos: 3 }],
        assigned: id === "new" ? { KD: [], TT: [], VD: [], VC: [] }
          : { KD: ids(activeOf("KD").slice(0, 30)), TT: ids(activeOf("TT").slice(0, 3)), VD: ids(vd20.slice(0, 9).concat(vd30.slice(0, 5))), VC: ["vc-03"] },
        shown: {}, theme: { palette: null, logo: null, bg: null }, sound: { source: "overlay", on: true, files: {} } };
      if (c.rules) { c.rules["tt.t4"] = 40; c.rules["kd.chung.window"] = 4; }
    }
    return c;
  }
  function matchState(cid) {
    var open = A.matches.filter(function (m) { return m.contestId === cid && m.status !== "FINISHED"; })[0] || null;
    return open;
  }

  /* -------------------------------------------------------------- trạng thái -- */
  var TABS = ["luat", "mode-ghe", "cau-hoi", "trinh-dien"];
  var st = {
    demo: null, c: null, saved: null, open: null, tab: TABS.indexOf(KD.param("tab")) >= 0 ? KD.param("tab") : "luat",
    vong: ROUNDS.indexOf(KD.param("vong")) >= 0 ? KD.param("vong") : "khoi-dong",
    pickRound: "KD", pickText: "", pickLevel: "", picked: {}, sgroup: "khoi-dong", pfAt: null, errors: {}, slotErr: {}, themeErr: {}, pack: ""
  };
  var dirty = false;

  function setUrl(params) {
    try {
      var u = new URL(location.href);
      Object.keys(params).forEach(function (k) { if (params[k] == null) u.searchParams.delete(k); else u.searchParams.set(k, params[k]); });
      history.replaceState(null, "", u.toString());
    } catch (e) { /* file:// */ }
  }
  function userName(id) { var u = A.users.filter(function (x) { return x.id === id; })[0]; return u ? u.displayName : id; }
  function fmtBytes(n) { return n >= 1048576 ? (Math.round(n / 104857.6) / 10).toString().replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  var fold = KD.fold;
  /* Trạng thái bình thường: chỉ icon màu, nhãn ở title + aria-label (không chỉ bằng màu) */
  function okIcon(icon, label) { return '<span class="kd-status" data-tone="ok" title="' + esc(label) + '">' + KD.icon(icon, { label: label }) + "</span>"; }
  function alertBox(type, title, desc, extra) {
    return UI.alertBox(type, title, (desc ? esc(desc) : "") + (extra ? '<div class="kd-row" style="margin-block-start:8px">' + extra + "</div>" : ""));
  }
  function segmented(name, items, value, label) {
    return UI.segmented(name, items.map(function (it) { return { id: it[0], label: it[1] }; }), value, label);
  }
  function radio(name, value, label, checked, disabled) {
    return '<label class="ant-radio-wrapper ant-radio-css-var' + (checked ? " ant-radio-wrapper-checked" : "") + (disabled ? " ant-radio-wrapper-disabled" : "") + '"><span class="ant-radio' + (checked ? " ant-radio-checked" : "") + (disabled ? " ant-radio-disabled" : "") +
      '"><input class="ant-radio-input" type="radio" name="' + name + '" value="' + esc(value) + '"' + (checked ? " checked" : "") + (disabled ? " disabled" : "") + '></span><span class="ant-radio-label">' + label + "</span></label>";
  }
  function switchBtn(id, on, labelledBy) {
    return '<button type="button" id="' + id + '" role="switch" aria-checked="' + on + '"' + (labelledBy ? ' aria-labelledby="' + labelledBy + '"' : "") + ' class="ant-switch' + (on ? " ant-switch-checked" : "") +
      '"><div class="ant-switch-handle"></div><span class="ant-switch-inner"><span class="ant-switch-inner-checked">' + S.on + '</span><span class="ant-switch-inner-unchecked">' + S.off + "</span></span></button>";
  }
  function numberBox(id, value, unit, disabled, err) {
    return '<div class="ant-space-compact" style="width:100%"><div class="ant-input-number ant-input-number-mode-input ant-input-number-css-var ant-input-number-compact-item ant-input-number-compact-first-item ant-input-number-outlined' +
      (disabled ? " ant-input-number-disabled" : "") + (err ? " ant-input-number-status-error" : "") + '" style="flex:1"><input id="' + id + '" class="ant-input-number-input" inputmode="numeric" value="' + esc(value) + '"' + (disabled ? " disabled" : "") +
      (err ? ' aria-invalid="true" aria-describedby="' + id + '-err"' : "") + '></div><div class="ant-space-addon ant-space-addon-compact-item ant-space-addon-compact-last-item ant-space-addon-variant-outlined ant-input-number-addon">' + esc(unit) + "</div></div>";
  }

  /* ---------------------------------------------------------------- khung -- */
  KD.renderShell({ active: "contests", role: "admin", breadcrumb: [{ label: VI.nav.contests, href: "contests.html" }, { label: VI.nav.contestBuilder }], backHref: "contests.html" });

  function rulesLocked() { return !!(st.open && st.open.status !== "LOBBY"); }          /* FR-028 */
  function listLocked() { return !!st.open; }                                          /* FR-018 */
  function seatsLocked() { return !!st.c.everRan; }                                    /* FR-012, FR-014 */

  function renderHead() {
    var c = st.c, o = st.open;
    $("#cb-title").textContent = c.name;
    document.title = c.name + " — " + S.pageTitle + " — KnowledgeDome";
    var stTxt = !o ? '<span class="kd-status" title="' + esc(S.stIdle) + '">' + KD.icon("check", { label: S.stIdle }) + "</span>"
      : o.status === "LOBBY" ? '<span class="kd-pill" data-tone="info">' + KD.icon("pause-circle") + esc(VI.fmt(S.stLobby, { n: o.runNo })) + "</span>"
      : '<span class="kd-pill" data-tone="ok">' + KD.icon("play-circle") + esc(VI.fmt(S.stRunning, { n: o.runNo, round: VI.rounds[o.round] || "" })) + "</span>";
    $("#cb-meta").innerHTML = '<span class="kd-mono">' + esc(VI.fmt(S.room, { code: c.roomCode })) + "</span>" + stTxt;
    $("#cb-actions").innerHTML = '<button type="button" class="' + BTN.text + '" data-act="rename"><span>' + esc(S.rename) + "</span></button>" +
      '<a class="' + BTN.normal + '" href="contests.html' + (c.id !== "new" ? "?contest=" + esc(c.id) : "") + '"><span>' + esc(S.toContests) + "</span></a>";
    $("#cb-tabs .ant-tabs-nav-list").innerHTML = TABS.map(function (t) {
      var on = t === st.tab;
      return '<div class="ant-tabs-tab' + (on ? " ant-tabs-tab-active" : "") + '"><a role="tab" class="ant-tabs-tab-btn" id="tab-' + t + '" aria-controls="cb-panel" href="?contest=' + esc(c.id) + "&tab=" + t +
        '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-tab="' + t + '">' + esc(S.tabs[t]) + "</a></div>";
    }).join("");
    $("#cb-panel").setAttribute("aria-labelledby", "tab-" + st.tab);
  }

  function render() {
    renderHead();
    var b = "";
    if (st.tab === "luat" && rulesLocked()) b += alertBox("warning", VI.fmt(S.lockRunning, { n: st.open.runNo, round: VI.rounds[st.open.round] }));
    if (st.tab === "luat" && st.c.rules && Object.keys(LOCKED).some(function (k) { return String(st.c.rules[k]) !== LOCKED[k]; })) b += alertBox("warning", S.lockOutside);
    if (st.tab === "mode-ghe" && seatsLocked()) b += alertBox("info", S.seatsLocked);
    if (st.tab === "cau-hoi" && listLocked()) {
      b += st.open.status === "LOBBY"
        ? alertBox("info", VI.fmt(S.listLockedLobby, { n: st.open.runNo }), null, '<a class="' + BTN.normal + ' ant-btn-sm" href="match-lobby.html?tab=cau"><span>' + esc(S.toLobby) + "</span></a>")
        : alertBox("warning", VI.fmt(S.listLockedRunning, { n: st.open.runNo }));
    }
    $("#cb-banner").innerHTML = b;
    var p = $("#cb-panel");
    if (st.tab === "luat") p.innerHTML = panelRules();
    else if (st.tab === "mode-ghe") p.innerHTML = panelSeats();
    else if (st.tab === "cau-hoi") p.innerHTML = panelQuestions();
    else p.innerHTML = panelShow();
  }

  /* =================================================== Luật và vòng (S-13) == */
  function diffKeys(r) { return Object.keys(PRESET).filter(function (k) { return !(k in LOCKED) && String(r[k]) !== String(PRESET[k]); }); }
  function panelRules() {
    var r = st.c.rules, ro = rulesLocked();
    if (!r) {
      return '<div class="kd-card"><div class="kd-empty" role="status"><span class="kd-empty__icon">' + KD.icon("setting") + "</span><span>" + esc(S.noRules) + '</span><div class="kd-row">' +
        '<button type="button" class="' + BTN.primary + '" data-act="apply-preset"><span class="ant-btn-icon">' + KD.icon("check-circle") + "</span><span>" + esc(VI.actions.applyPreset2026) + "</span></button>" +
        '<button type="button" class="' + BTN.normal + '" data-act="manual"><span>' + esc(S.manual) + "</span></button></div></div></div>";
    }
    var d = diffKeys(r);
    var presetName = (r.__preset || PRESET_ID) === PRESET_ID ? S.presetName : S.presetManual;
    var bar = '<div class="cb-panel-bar"><span>' + esc(VI.fmt(S.presetLine, { preset: presetName })) + "</span>" +
      (d.length ? '<span class="kd-pill" data-tone="warn">' + KD.icon("edit") + esc(VI.fmt(S.presetDiff, { n: d.length })) + "</span>" : okIcon("check-circle", S.presetSame)) +
      '<div class="cb-panel-bar__end">' + (ro ? "" : '<button type="button" class="' + BTN.normal + '" data-act="apply-preset"><span>' + esc(VI.actions.applyPreset2026) + "</span></button>" +
        '<button type="button" class="' + BTN.primary + '" data-act="save-rules"><span class="ant-btn-icon">' + KD.icon("check") + "</span><span>" + esc(S.save) + "</span></button>") + "</div></div>";
    var playlist = '<div class="cb-card-title">' + esc(S.playlist) + '<span class="kd-pill">' + KD.icon("lock") + esc(S.lockedV1) + '</span></div><div class="cb-playlist">' +
      ["khoi-dong", "vcnv", "tang-toc", "ve-dich"].map(function (k) { return '<span class="ant-tag ant-tag-filled ant-tag-default">' + esc(VI.rounds[k]) + "</span>"; }).join('<span class="cb-playlist__arrow" aria-hidden="true">→</span>') + "</div>";
    var seg = segmented("vong", ROUNDS.map(function (k) { return [k, VI.rounds[k]]; }), st.vong, S.roundsLabel);
    var body = FIELDS[st.vong].map(function (g) {
      return '<div class="cb-group"><div class="cb-group__title">' + esc(g[0]) + '</div><div class="cb-fields">' + g[1].map(function (f) {
        var k = f[0], locked = k in LOCKED, outside = locked && String(r[k]) !== LOCKED[k];
        var err = st.errors[k];
        var marker = locked ? '<span class="kd-pill"' + (outside ? ' data-tone="warn"' : "") + ">" + KD.icon("lock") + esc(outside ? S.outsideNote : S.lockedV1) + "</span>"
          : String(r[k]) !== String(PRESET[k]) && r[k] !== "" ? '<span class="kd-pill" data-tone="warn">' + esc(VI.fmt(S.differs, { v: PRESET[k] })) + "</span>" : "";
        return '<div class="cb-field"><label for="r-' + k + '">' + esc(f[1]) + "</label>" + numberBox("r-" + k, r[k], f[2], ro || locked, !!err) +
          (err ? '<div class="ant-form-item-explain-error" id="r-' + k + '-err" role="alert">' + esc(err) + "</div>" : "") + marker + "</div>";
      }).join("") + "</div></div>";
    }).join("");
    if (st.vong === "ve-dich") {
      body += '<div class="cb-group"><div class="cb-group__title" id="lbl-steal">' + esc(S.stealMode) + '</div><div class="cb-radios cb-radios--stack" role="radiogroup" aria-labelledby="lbl-steal">' +
        radio("vd.stealMode", "transfer", esc(S.stealTransfer), r["vd.stealMode"] === "transfer", ro) +
        radio("vd.stealMode", "add", esc(S.stealAdd) + ' <span class="kd-pill" data-tone="warn">' + esc(S.notPreset) + "</span>", r["vd.stealMode"] === "add", ro) +
        (st.errors["vd.stealMode"] ? '<div class="ant-form-item-explain-error" role="alert">' + esc(st.errors["vd.stealMode"]) + "</div>" : "") + "</div></div>";
    }
    if (st.vong === "cau-phu") {
      var tbOutside = String(r["chp.tieBreak"]) !== LOCKED["chp.tieBreak"];
      body += '<div class="cb-group"><div class="cb-group__title">' + esc(S.tieBreak) + '</div><div class="cb-row kd-row"><span class="ant-tag ant-tag-filled ' + (tbOutside ? "ant-tag-warning" : "ant-tag-default") + '">' + KD.icon("lock") +
        "<span>" + esc(tbOutside ? "[" + r["chp.tieBreak"] + "]" : S.tieBreakFirst) + "</span></span><span class=\"kd-subtle\">" + esc(tbOutside ? S.outsideNote : S.lockedV1) + "</span></div>" +
        '<p class="kd-subtle">' + esc(S.chpSource) + "</p></div>" +
        '<div class="cb-group"><div class="cb-group__title" id="lbl-exh">' + esc(S.chpExhaust) + '</div><div class="cb-radios" role="radiogroup" aria-labelledby="lbl-exh">' +
        radio("chp.exhaust", "draw", esc(S.exhaustDraw), r["chp.exhaust"] === "draw", ro) +
        radio("chp.exhaust", "admin", esc(S.exhaustAdmin) + ' <span class="kd-pill" data-tone="warn">' + esc(S.notPreset) + "</span>", r["chp.exhaust"] === "admin", ro) +
        (st.errors["chp.exhaust"] ? '<div class="ant-form-item-explain-error" role="alert">' + esc(st.errors["chp.exhaust"]) + "</div>" : "") + "</div></div>";
    }
    return bar + '<div class="cb-stack"><section class="kd-card">' + playlist + '</section><section class="kd-card cb-stack">' + seg + body + "</section></div>";
  }
  function readRules() {
    var r = st.c.rules;
    if (!r) return;
    $$("#cb-panel input.ant-input-number-input").forEach(function (el) {
      var k = el.id.replace(/^r-/, "");
      if (k in LOCKED) return;
      var v = el.value.trim();
      r[k] = /^-?\d+$/.test(v) ? +v : v;
    });
    $$("#cb-panel input.ant-radio-input:checked").forEach(function (el) { r[el.name] = el.value; });
  }
  function validateRules() {
    var r = st.c.rules, errs = {};
    var signed = {};
    Object.keys(FIELDS).forEach(function (rd) { FIELDS[rd].forEach(function (g) { g[1].forEach(function (f) { if (f[3]) signed[f[0]] = 1; }); }); });
    Object.keys(PRESET).forEach(function (k) {
      if (k in LOCKED) return;
      var v = r[k];
      if (k === "vd.stealMode" || k === "chp.exhaust") { if (!v) errs[k] = S.req; return; }
      if (v === "" || v == null) errs[k] = S.req;
      else if (!/^-?\d+$/.test(String(v))) errs[k] = S.notInt;
      else if (!signed[k] && +v <= 0) errs[k] = S.notPos;
    });
    return errs;
  }
  function roundOfKey(k) {
    var p = k.split(".")[0];
    return { kd: "khoi-dong", vc: "vcnv", tt: "tang-toc", vd: "ve-dich", chp: "cau-phu" }[p];
  }
  function saveRules(btn) {
    readRules();
    st.errors = validateRules();
    var bad = Object.keys(st.errors);
    if (bad.length) {
      if (roundOfKey(bad[0]) !== st.vong) st.vong = roundOfKey(bad[0]);
      setUrl({ vong: st.vong });
      render();
      var f = document.getElementById("r-" + bad[0]); if (f) f.focus();
      KD.toast(S.fixErrors, "error");
      return;
    }
    KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: st.open || st.c.everRan ? S.saved : S.savedNoMatch, error: VI.toast.saveFailed }).then(function (ok) {
      if (!ok) return;
      markSaved(); render();
    });
  }
  function applyPreset(btn) {
    readRules();
    var r = st.c.rules;
    var d = r ? diffKeys(r) : [];
    var go = function () {
      KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: S.applied }).then(function (ok) {
        if (!ok) return;
        var keep = r ? Object.keys(LOCKED).reduce(function (o, k) { o[k] = r[k]; return o; }, {}) : {};
        st.c.rules = Object.assign(presetRules(), keep); /* khoá cứng ngoài v1 hiển thị giá trị thật, không ghi đè (FR-032) */
        st.errors = {};
        markSaved(); render(); /* mode không đổi (FR-010) */
      });
    };
    if (!d.length) { go(); return; }
    var list = d.map(function (k) { return FIELD_LABEL[k] + " (" + VI.rounds[roundOfKey(k)] + ")"; }).join("; ");
    KD.confirm({ title: S.applyTitle, body: VI.fmt(S.applyBody, { n: d.length, list: list }) + "\n\n" + S.applyKeepMode, okText: VI.fmt(S.applyOk, { n: d.length }) }).then(function (ok) { if (ok) go(); });
  }

  /* ===================================================== Mode và ghế (S-14) == */
  function panelSeats() {
    var c = st.c, lk = seatsLocked(), n = c.seats.length;
    var mode = '<section class="kd-card"><div class="cb-card-title" id="lbl-mode">' + esc(S.modeTitle) + '</div><p class="kd-subtle" style="margin-block-end:8px">' + esc(S.modeHint) + "</p>" +
      '<div class="cb-radios cb-radios--stack" role="radiogroup" aria-labelledby="lbl-mode">' +
      radio("mode", "stage", "<strong>" + esc(VI.answerMode.stage) + "</strong> — " + esc(S.modeStage), c.mode === "stage") +
      radio("mode", "input", "<strong>" + esc(VI.answerMode.input) + "</strong> — " + esc(S.modeInput), c.mode === "input") + "</div></section>";
    var used = {};
    c.seats.forEach(function (s) { if (s.userId) used[s.userId] = s.no; });
    var rows = c.seats.map(function (s) {
      var opts = '<option value="">' + esc(S.noContestant) + "</option>" + contestants.map(function (u) {
        var lab = u.active ? u.displayName : VI.fmt(S.inactive, { name: u.displayName });
        return '<option value="' + u.id + '"' + (s.userId === u.id ? " selected" : "") + ">" + esc(lab) + "</option>";
      }).join("") + (s.userId && !contestants.some(function (u) { return u.id === s.userId; }) ? '<option value="' + esc(s.userId) + '" selected>' + esc(s.name || s.userId) + "</option>" : "");
      var posOpts = '<option value="">' + esc(S.noPos) + "</option>";
      for (var p = 1; p <= n; p++) posOpts += '<option value="' + p + '"' + (s.pos === p ? " selected" : "") + ">" + p + "</option>";
      var forfeit = !s.userId || s.forfeit;
      var err = st.errors["seat-" + s.no];
      return '<tr class="ant-table-row"><td class="ant-table-cell kd-num" data-label="' + esc(S.cSeat) + '">' + esc(VI.fmt(S.seatN, { n: s.no })) + "</td>" +
        '<td class="ant-table-cell" data-label="' + esc(S.cContestant) + '"><select class="ant-input ant-input-outlined ant-input-css-var" data-seat-user="' + s.no + '" aria-label="' + esc(S.cContestant + " — " + VI.fmt(S.seatN, { n: s.no })) + '"' + (lk ? " disabled" : "") + ">" + opts + "</select></td>" +
        '<td class="ant-table-cell" data-label="' + esc(S.cPos) + '"><select class="ant-input ant-input-outlined ant-input-css-var' + (err ? " ant-input-status-error" : "") + '" data-seat-pos="' + s.no + '" aria-label="' + esc(S.cPos + " — " + VI.fmt(S.seatN, { n: s.no })) + '"' + (lk ? " disabled" : "") + ">" + posOpts + "</select>" +
          (err ? '<div class="ant-form-item-explain-error" role="alert">' + esc(err) + "</div>" : "") + "</td>" +
        '<td class="ant-table-cell" data-label="' + esc(S.cState) + '">' + (forfeit ? '<span class="kd-pill" title="' + esc(S.forfeitHint) + '">' + KD.icon("stop") + esc(S.forfeit) + "</span>" : okIcon("user", S.active)) + "</td></tr>";
    }).join("");
    var warn = n > 4 ? alertBox("warning", VI.fmt(S.over4, { n: n })) : n < 4 ? alertBox("info", VI.fmt(S.under4, { n: n })) : "";
    var seats = '<section class="kd-card cb-stack"><div class="cb-card-title">' + esc(S.seatsTitle) + '<span class="cb-end"><span class="cb-seat-count">' +
      '<button type="button" class="' + BTN.normal + ' ant-btn-icon-only ant-btn-sm" data-act="seat-minus" aria-label="' + esc(S.seatRemove) + '"' + (lk || n <= 1 ? " disabled" : "") + '><span class="ant-btn-icon">−</span></button>' +
      '<strong class="kd-num">' + esc(VI.fmt(S.seatsCount, { n: n })) + "</strong>" +
      '<button type="button" class="' + BTN.normal + ' ant-btn-icon-only ant-btn-sm" data-act="seat-plus" aria-label="' + esc(n >= 12 ? S.seatMax : S.seatAdd) + '"' + (lk || n >= 12 ? " disabled" : "") + '><span class="ant-btn-icon">' + KD.icon("plus") + "</span></button></span></span></div>" + warn +
      '<div class="ant-table-wrapper ant-table-css-var kd-table-cards cb-seat-table"><div class="ant-table ant-table-small ant-table-css-var"><div class="ant-table-container"><div class="ant-table-content"><table style="table-layout:fixed">' +
      '<colgroup><col style="width:80px"><col><col style="width:140px"><col style="width:160px"></colgroup><thead class="ant-table-thead"><tr>' +
      [S.cSeat, S.cContestant, S.cPos, S.cState].map(function (h) { return '<th class="ant-table-cell" scope="col">' + esc(h) + "</th>"; }).join("") +
      '</tr></thead><tbody class="ant-table-tbody">' + rows + "</tbody></table></div></div></div></div></section>";
    var bar = '<div class="cb-panel-bar"><span class="kd-subtle">' + esc(VI.fmt(S.seatsCount, { n: n }) + " · " + VI.answerMode[c.mode]) + '</span><div class="cb-panel-bar__end"><button type="button" class="' + BTN.primary + '" data-act="save-seats"><span class="ant-btn-icon">' + KD.icon("check") + "</span><span>" + esc(S.save) + "</span></button></div></div>";
    return bar + '<div class="cb-two">' + seats + mode + "</div>";
  }
  function changePos(no, sel) {
    var seat = st.c.seats.filter(function (s) { return s.no === no; })[0];
    var p = sel.value ? +sel.value : null;
    var holder = p && st.c.seats.filter(function (s) { return s.pos === p && s.no !== no; })[0];
    if (!holder) { seat.pos = p; dirty = true; delete st.errors["seat-" + no]; return; }
    KD.confirm({ title: VI.fmt(S.posTitle, { p: p, from: holder.no }), body: VI.fmt(S.posBody, { p: p, to: no, from: holder.no }), okText: VI.fmt(S.posOk, { p: p, to: no }) }).then(function (ok) {
      if (ok) { holder.pos = null; seat.pos = p; dirty = true; } /* FR-029: Yes chuyển, ghế cũ về chưa gán */
      render();
    });
  }
  function saveSeats(btn) {
    var c = st.c, n = c.seats.length, errs = {};
    var seen = {};
    c.seats.forEach(function (s) {
      if (!s.pos || s.pos > n || seen[s.pos]) errs["seat-" + s.no] = VI.fmt(S.posContig, { n: n });
      if (s.pos) seen[s.pos] = 1;
    });
    st.errors = errs;
    if (Object.keys(errs).length) { render(); KD.toast(VI.fmt(S.posContig, { n: n }), "error"); return; }
    KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: st.open || c.everRan ? S.saved : S.savedNoMatch, error: VI.toast.saveFailed }).then(function (ok) {
      if (ok) { markSaved(); render(); }
    });
  }

  /* ========================================== Chọn câu và kiểm kho (S-15) == */
  var KIND_OF = { "khoi-dong": "KD", vcnv: "VC", "tang-toc": "TT", "ve-dich": "VD" };
  function intactNow(sid) {
    var s = A.obstacleSets.filter(function (x) { return x.id === sid; })[0];
    return !!s && s.intact;
  }
  function available(kind) {
    var c = st.c;
    return c.assigned[kind].filter(function (id) { var q = A.questionById(id); return q && !q.softDeleted && q.status === "ACTIVE" && !c.shown[id]; });
  }
  function preflight() {
    var r = st.c.rules || PRESET, n = st.c.seats.length, lines = [];
    var num = function (k) { var v = +r[k]; return isFinite(v) && v > 0 ? v : +PRESET[k]; };
    var kdNeed = num("kd.rieng.count") * n + num("kd.chung.count");
    lines.push({ label: S.pfKd, have: available("KD").length, need: kdNeed, unit: S.unitQ, basis: VI.fmt(S.pfKdBasis, { per: num("kd.rieng.count"), seats: n, common: num("kd.chung.count") }) });
    lines.push({ label: S.pfVc, have: st.c.assigned.VC.filter(intactNow).length, need: 1, unit: S.unitSet, basis: S.pfVcBasis });
    lines.push({ label: S.pfTt, have: available("TT").length, need: num("tt.count"), unit: S.unitQ, basis: VI.fmt(S.pfTtBasis, { n: num("tt.count") }) });
    [num("vd.lvLow"), num("vd.lvHigh")].forEach(function (lv) {
      lines.push({ label: VI.fmt(S.pfVd, { lv: lv }), have: available("VD").filter(function (id) { return A.questionById(id).points === lv; }).length, need: num("vd.perPack") * n, unit: S.unitQ,
        basis: VI.fmt(S.pfVdBasis, { lv: lv, per: num("vd.perPack"), seats: n }) });
    });
    return lines;
  }
  /* Kiểm đủ câu là dải mỏng phía trên: mỗi vòng một ô, căn cứ tính ở title — để hai danh sách câu nằm cạnh nhau trong một màn.
     Đủ câu (bình thường) ⇒ chỉ icon có nhãn; thiếu câu ⇒ icon + chữ. Vòng thiếu bị chặn ở cửa vào vòng, không chặn lưu contest. */
  function pfHtml() {
    var lines = preflight();
    return '<section class="kd-card cb-pfstrip" aria-labelledby="pf-h"><div class="cb-pfstrip__head"><span class="cb-card-title" id="pf-h">' + esc(S.pfTitle) + "</span>" +
      (st.pfAt ? '<span class="kd-subtle">' + esc(VI.fmt(S.pfRan, { at: KD.fmtTime(st.pfAt, "HH:mm:ss") })) + "</span>" : "") +
      '<button type="button" class="' + BTN.normal + ' ant-btn-sm" data-act="pf-run"><span>' + esc(S.pfRun) + "</span></button></div>" +
      '<ul class="cb-pf" aria-live="polite">' + lines.map(function (l) {
        var ok = l.have >= l.need;
        return '<li data-ok="' + ok + '" title="' + esc(l.basis) + '"><strong>' + esc(l.label) + "</strong>" +
          '<span class="cb-pf__row"><span class="kd-num">' + esc(VI.fmt(S.pfHave, { have: l.have, need: l.need }) + " " + l.unit) + "</span>" +
          (ok ? okIcon("check-circle", S.pfOk) : '<span class="kd-status" data-tone="err" title="' + esc(S.pfShortHint) + '">' + KD.icon("close-circle") + esc(VI.fmt(S.pfShort, { n: l.need - l.have })) + "</span>") +
          "</span></li>";
      }).join("") + "</ul></section>";
  }
  /* Danh sách đã chọn chỉ hiện mã + đề (lĩnh vực, điểm, thời lượng ở title); danh sách chọn thêm hiện đủ để lọc bằng mắt */
  function qLine(q, withCheckbox, checked, disabled) {
    var meta = [q.field, q.points != null ? VI.fmt(VI.question.points, { n: q.points }) : null, q.timeSeconds != null ? VI.fmt(VI.question.time, { n: q.timeSeconds }) : null].filter(Boolean).join(" · ");
    var tags = (q.everPublic ? '<span class="kd-pill" data-tone="warn">' + KD.icon("warning") + esc(VI.visibility.everPublic) + "</span>" : "") +
      (q.isPractical ? '<span class="kd-pill" data-tone="accent">' + esc(S.practical) + "</span>" : "");
    var text = '<span class="cb-qlist__text" title="' + esc(meta) + '"><span class="cb-qlist__prompt"><span class="kd-mono">' + esc(q.id) + "</span> " + esc(q.prompt) + "</span>" +
      (withCheckbox ? '<span class="kd-subtle">' + esc(meta) + "</span>" : "") + "</span>";
    if (!withCheckbox) return text + '<span class="cb-qlist__tags">' + tags;
    return '<label class="ant-checkbox-wrapper ant-checkbox-css-var"><span class="ant-checkbox' + (checked ? " ant-checkbox-checked" : "") + (disabled ? " ant-checkbox-disabled" : "") + '"><input type="checkbox" class="ant-checkbox-input" data-pick="' + q.id + '"' + (checked ? " checked" : "") + (disabled ? " disabled" : "") + "></span>" + text + "</label>" +
      '<span class="cb-qlist__tags">' + tags + "</span>";
  }
  function setLine(s, withCheckbox, checked) {
    var pill = s.intact ? okIcon("check-circle", S.setIntact) : '<span class="kd-pill" data-tone="err">' + KD.icon("close-circle") + esc(S.setBroken) + "</span>";
    var text = '<span class="cb-qlist__text"><span class="cb-qlist__prompt">' + esc(s.name) + '</span><span class="kd-subtle">' + esc(VI.fmt(S.setMeta, { n: s.keyword.length })) + "</span></span>";
    if (!withCheckbox) return text + '<span class="cb-qlist__tags">' + pill;
    return '<label class="ant-checkbox-wrapper ant-checkbox-css-var"><span class="ant-checkbox' + (checked ? " ant-checkbox-checked" : "") + '"><input type="checkbox" class="ant-checkbox-input" data-pick="' + s.id + '"' + (checked ? " checked" : "") + "></span>" + text + "</label>" +
      '<span class="cb-qlist__tags">' + pill + "</span>";
  }
  function panelQuestions() {
    var c = st.c, lk = listLocked(), kind = KIND_OF[st.vong] || "KD";
    if (!KIND_OF[st.vong]) st.vong = "khoi-dong";
    var seg = segmented("qvong", ["khoi-dong", "vcnv", "tang-toc", "ve-dich"].map(function (k) { return [k, VI.rounds[k] + " (" + c.assigned[KIND_OF[k]].length + ")"]; }), st.vong, S.roundSeg);
    var assigned = c.assigned[kind];
    var list = assigned.length ? '<ul class="cb-qlist">' + assigned.map(function (id) {
      if (kind === "VC") {
        var s = A.obstacleSets.filter(function (x) { return x.id === id; })[0];
        return "<li>" + setLine(s, false) + (lk ? "" : '<button type="button" class="' + BTN.text + ' ant-btn-icon-only ant-btn-sm" data-remove="' + id + '" aria-label="' + esc(VI.fmt(S.remove, { id: s.name })) + '"><span class="ant-btn-icon">' + KD.icon("close") + "</span></button>") + "</span></li>";
      }
      var q = A.questionById(id), shown = !!c.shown[id];
      return "<li>" + qLine(q, false) + (shown ? '<span class="kd-pill" title="' + esc(S.shown) + '">' + KD.icon("lock") + esc(S.shownShort) + "</span>" : "") +
        (lk || shown ? "" : '<button type="button" class="' + BTN.text + ' ant-btn-icon-only ant-btn-sm" data-remove="' + id + '" aria-label="' + esc(VI.fmt(S.remove, { id: id })) + '"><span class="ant-btn-icon">' + KD.icon("close") + "</span></button>") + "</span></li>";
    }).join("") + "</ul>" : '<p class="kd-subtle">' + esc(S.assignedNone) + "</p>";
    var assignedCard = '<section class="kd-card"><div class="cb-card-title">' + esc(S.assigned) + '<span class="cb-end kd-subtle">' + assigned.length + " " + esc(kind === "VC" ? S.unitSet : S.unitQ) + "</span></div>" + list + "</section>";
    var picker = "";
    if (!lk) {
      var pool;
      if (kind === "VC") pool = A.obstacleSets.filter(function (s) { return assigned.indexOf(s.id) < 0; });
      else {
        var t = fold(st.pickText.trim());
        pool = activeOf(kind).filter(function (q) {
          return assigned.indexOf(q.id) < 0 && (!st.pickLevel || String(q.points) === st.pickLevel) && (!t || fold(q.id + " " + q.prompt + " " + q.field).indexOf(t) >= 0);
        });
      }
      var nSel = Object.keys(st.picked).length;
      var levelSel = kind === "VD" ? '<select class="ant-input ant-input-outlined ant-input-css-var" data-pick-level aria-label="' + esc(S.pickLevel) + '"><option value="">' + esc(S.pickAllLevels) + "</option>" +
        [st.c.rules ? st.c.rules["vd.lvLow"] : 20, st.c.rules ? st.c.rules["vd.lvHigh"] : 30].map(function (lv) { return '<option value="' + lv + '"' + (st.pickLevel === String(lv) ? " selected" : "") + ">" + esc(VI.fmt(VI.question.points, { n: lv })) + "</option>"; }).join("") + "</select>" : "";
      picker = '<section class="kd-card cb-picker" aria-labelledby="pick-h"><div class="cb-card-title" id="pick-h">' + esc(S.pickTitle) + "</div>" +
        (kind === "VC" ? "" : '<div class="cb-picker__bar"><input type="search" class="ant-input ant-input-outlined ant-input-css-var" data-pick-text value="' + esc(st.pickText) + '" placeholder="' + esc(S.pickSearch) + '" aria-label="' + esc(S.pickSearch) + '">' + levelSel + "</div>") +
        (pool.length ? '<ul class="cb-qlist" data-pick-list>' + pool.map(function (x) {
          return "<li>" + (kind === "VC" ? setLine(x, true, !!st.picked[x.id]) : qLine(x, true, !!st.picked[x.id], !!c.shown[x.id])) + "</li>";
        }).join("") + "</ul>" : '<p class="kd-subtle">' + esc(S.pickNone) + "</p>") +
        '<div class="kd-row kd-row--end"><span class="kd-subtle" data-pick-count>' + esc(nSel ? "" : S.pickNoneSel) + '</span><button type="button" class="' + BTN.primary + '" data-act="pick-add"><span class="ant-btn-icon">' + KD.icon("plus") + "</span><span>" +
        esc(VI.fmt(kind === "VC" ? S.pickAddSets : S.pickAdd, { n: nSel })) + "</span></button></div></section>";
    }
    return '<div class="cb-panel-bar">' + seg + "</div>" + pfHtml() + '<div class="cb-qcols">' + assignedCard + picker + "</div>";
  }
  function rerunPreflight(silent) {
    st.pfAt = new Date().toISOString();
    if (!silent) KD.toast(S.pfDone, "success");
  }
  function addPicked(btn) {
    var c = st.c, kind = KIND_OF[st.vong], picked = Object.keys(st.picked);
    if (!picked.length) { KD.toast(S.pickNoneSel, "warning"); return; }
    /* specs/002 FR-017: contest official + câu everPublic ⇒ chặn mặc định, ép qua hai bước */
    var ep = kind === "VC" ? [] : picked.filter(function (id) { return A.questionById(id).everPublic; });
    var commit = function (list) {
      if (!list.length) return;
      KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: VI.fmt(S.added, { n: list.length + " " + (kind === "VC" ? S.unitSet : S.unitQ) }) }).then(function (ok) {
        if (!ok) return;
        list.forEach(function (id) { if (c.assigned[kind].indexOf(id) < 0) c.assigned[kind].push(id); });
        st.picked = {}; rerunPreflight(true); render();
      });
    };
    if (!ep.length) { commit(picked); return; }
    var plain = picked.filter(function (id) { return ep.indexOf(id) < 0; });
    KD.confirm({ title: S.epTitle, body: VI.fmt(S.epBody, { ids: ep.join(", ") }), okText: S.epOk1, cancelText: VI.actions.cancel, danger: true }).then(function (ok1) {
      if (!ok1) { KD.toast(VI.fmt(S.epCancelled, { ids: ep.join(", ") }), "warning"); commit(plain); return; }
      KD.confirm({ title: VI.fmt(S.epTitle2, { n: ep.length }), body: S.epBody2, okText: VI.fmt(S.epOk2, { n: ep.length }), cancelText: VI.actions.cancel, danger: true }).then(function (ok2) {
        if (!ok2) { KD.toast(VI.fmt(S.epCancelled, { ids: ep.join(", ") }), "warning"); commit(plain); return; }
        commit(picked);
      });
    });
  }
  function removeAssigned(id, btn) {
    var c = st.c, kind = KIND_OF[st.vong];
    if (c.shown[id]) return; /* FR-019 — nút không hiện; chặn thật ở server */
    KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: VI.fmt(S.removed, { id: id }) }).then(function (ok) {
      if (!ok) return;
      c.assigned[kind] = c.assigned[kind].filter(function (x) { return x !== id; });
      rerunPreflight(true); render();
    });
  }

  /* ========================================= Chủ đề và âm thanh (S-16) == */
  function fileRow(what, key, f, label) {
    var err = st.themeErr[key];
    return '<div class="cb-field"><span class="cb-field__label" id="lbl-' + key + '">' + esc(label) + '</span><div class="cb-file">' +
      (f ? KD.icon("desktop") + '<span class="kd-ellipsis">' + esc(f.name) + (f.size ? ' <span class="kd-subtle">· ' + fmtBytes(f.size) + "</span>" : "") + "</span>" + (f.status === "new" ? '<span class="kd-pill" data-tone="info">' + esc(S.fileNew) + "</span>" : "") : '<span class="kd-subtle">' + esc(S.fileNone) + "</span>") +
      '<button type="button" class="' + BTN.normal + ' ant-btn-sm" data-file="' + key + '" aria-describedby="lbl-' + key + '"><span>' + esc(S.filePick) + "</span></button>" +
      (f ? '<button type="button" class="' + BTN.text + ' ant-btn-sm" data-file-clear="' + key + '"><span>' + esc(VI.fmt(S.fileClear, { what: what })) + "</span></button>" : "") + "</div>" +
      (err ? '<div class="ant-form-item-explain-error" role="alert">' + esc(err) + "</div>" : "") + "</div>";
  }
  function panelShow() {
    var c = st.c, th = c.theme, snd = c.sound;
    var pal = '<div class="cb-field"><span class="cb-field__label" id="lbl-pal">' + esc(S.palette) + '</span><div class="cb-radios cb-radios--stack" role="radiogroup" aria-labelledby="lbl-pal">' + PALETTES.map(function (p) {
      return radio("palette", p[0], '<span class="cb-swatches" aria-hidden="true">' + p[2].map(function (h) { return '<span style="background:' + h + '"></span>'; }).join("") + "</span> " + esc(p[1]), th.palette === p[0]);
    }).join("") + "</div></div>";
    var theme = '<section class="kd-card cb-stack" aria-labelledby="th-h"><div class="cb-card-title" id="th-h">' + esc(S.themeTitle) + "</div>" +
      '<p class="kd-subtle">' + esc(S.themeScope) + "</p>" + pal +
      fileRow(S.logo.toLowerCase(), "logo", th.logo, S.logo) + fileRow(S.bg.toLowerCase(), "bg", th.bg, S.bg) +
      '<p class="kd-subtle">' + esc(VI.fmt(S.limitImg, { limit: fmtBytes(MEDIA_LIMITS.image) })) + "</p>" +
      '<input type="file" id="f-theme-file" accept="image/*" hidden>' +
      '<div class="cb-group"><div class="cb-group__title">' + esc(S.packTitle) + '</div><div class="kd-row"><select class="ant-input ant-input-outlined ant-input-css-var" data-pack aria-label="' + esc(S.packTitle) + '" style="inline-size:auto"><option value="">' + esc(S.packNone) + "</option>" +
      Object.keys(PACKS).map(function (k) { return '<option value="' + k + '"' + (st.pack === k ? " selected" : "") + ">" + esc(PACKS[k].name) + "</option>"; }).join("") + '</select><button type="button" class="' + BTN.normal + '" data-act="pack-apply"><span>' + esc(S.packApply) + "</span></button></div></div></section>";
    var total = ALL_SLOTS.length, setN = ALL_SLOTS.filter(function (s) { return snd.files[s.key]; }).length;
    var grp = SLOT_GROUPS.filter(function (g) { return g[0] === st.sgroup; })[0];
    var seg = segmented("sgroup", SLOT_GROUPS.map(function (g) {
      var n = g[2].filter(function (x, i) { return snd.files[g[0] + ":" + i]; }).length;
      return [g[0], g[1] + " " + VI.fmt(S.groupCount, { set: n, total: g[2].length })];
    }), st.sgroup, S.groupSeg);
    var slots = '<ul class="cb-slots">' + grp[2].map(function (name, i) {
      var key = grp[0] + ":" + i, f = snd.files[key], adm = !!ADMIN_ONLY[key], err = st.slotErr[key];
      return '<li><span class="cb-slots__name"><span>' + esc(name) + "</span>" + (adm ? '<span class="kd-pill" data-tone="accent">' + KD.icon("lock") + esc(S.adminOnly) + "</span>" : '<span class="kd-pill">' + KD.icon("audio") + esc(S.aud) + "</span>") + "</span>" +
        '<span class="cb-slots__file">' + (f ? '<span class="kd-status" data-tone="ok">' + KD.icon("audio") + '<span class="kd-ellipsis">' + esc(f.name) + "</span></span>" + (f.status === "new" ? ' <span class="kd-pill" data-tone="info">' + esc(S.fileNew) + "</span>" : "")
          : '<span class="kd-status">' + KD.icon("stop") + esc(S.empty) + "</span>") + "</span>" +
        '<span class="cb-slots__actions"><button type="button" class="' + BTN.normal + ' ant-btn-sm" data-slot="' + key + '" aria-label="' + esc(VI.fmt(S.slotFor, { name: name })) + '"><span>' + esc(f ? S.replace : S.upload) + "</span></button>" +
        (f ? '<button type="button" class="' + BTN.text + ' ant-btn-icon-only ant-btn-sm" data-slot-clear="' + key + '" aria-label="' + esc(VI.fmt(S.clearSlot, { name: name })) + '"><span class="ant-btn-icon">' + KD.icon("close") + "</span></button>" : "") + "</span>" +
        (err ? '<span class="cb-slots__err ant-form-item-explain-error" role="alert">' + esc(err) + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
    var sound = '<section class="kd-card cb-stack" aria-labelledby="snd-h"><div class="cb-card-title" id="snd-h">' + esc(S.soundTitle) + '<span class="cb-end kd-subtle">' + esc(VI.fmt(S.slotCount, { set: setN, total: total })) + "</span></div>" +
      '<div class="cb-field"><span class="cb-field__label" id="lbl-src">' + esc(S.soundSource) + '</span><div class="kd-row"><div class="cb-radios" role="radiogroup" aria-labelledby="lbl-src">' +
      radio("source", "overlay", esc(S.srcOverlay), snd.source === "overlay") + radio("source", "admin", esc(S.srcAdmin), snd.source === "admin") + "</div>" +
      '<span class="kd-row"><span id="lbl-aud">' + esc(S.audienceOn) + "</span>" + switchBtn("sw-aud", snd.on, "lbl-aud") + "</span></div>" +
      '<span class="cb-field__note">' + esc(S.srcNote) + "</span></div>" + seg + slots +
      '<p class="kd-subtle">' + esc(VI.fmt(S.limitAudio, { limit: fmtBytes(MEDIA_LIMITS.audio) })) + '</p><input type="file" id="f-slot-file" accept="audio/*" hidden></section>';
    var bar = '<div class="cb-panel-bar"><span class="kd-subtle">' + esc(S.themeOptional) + '</span><div class="cb-panel-bar__end"><button type="button" class="' + BTN.primary + '" data-act="save-show"><span class="ant-btn-icon">' + KD.icon("check") + "</span><span>" + esc(S.save) + "</span></button></div></div>";
    return bar + '<div class="cb-two">' + sound + theme + "</div>";
  }
  var fileTarget = null;
  function checkFile(f, kind) {
    var type = String(f.type || "").split("/")[0];
    if (type !== kind) return VI.fmt(S.badType, { name: f.name, kind: kind === "image" ? "ảnh" : "âm thanh" });
    if (f.size > MEDIA_LIMITS[kind]) return VI.fmt(kind === "image" ? S.imgTooBig : S.audioTooBig, { name: f.name, size: fmtBytes(f.size), limit: fmtBytes(MEDIA_LIMITS[kind]) });
    return null;
  }
  function applyPack(btn) {
    var p = PACKS[st.pack];
    if (!p) { KD.toast(S.packPickFirst, "warning"); return; }
    var c = st.c;
    var go = function () {
      c.theme = { palette: p.palette, logo: p.logo ? clone(p.logo) : c.theme.logo, bg: p.bg ? clone(p.bg) : null };
      Object.keys(p.sounds).forEach(function (k) { c.sound.files[k] = clone(p.sounds[k]); });
      dirty = true; st.slotErr = {}; st.themeErr = {};
      KD.toast(VI.fmt(S.packApplied, { name: p.name }), "success");
      render();
    };
    var existing = Object.keys(c.sound.files).length;
    if (!existing && !c.theme.palette && !c.theme.logo && !c.theme.bg) { go(); return; }
    KD.confirm({ title: VI.fmt(S.packTitleConfirm, { name: p.name }), body: VI.fmt(S.packBody, { n: existing }), okText: S.packOk }).then(function (ok) { if (ok) go(); });
  }
  function saveShow(btn) {
    KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: st.open || st.c.everRan ? S.saved : S.savedNoMatch, error: VI.toast.saveFailed }).then(function (ok) {
      if (!ok) return;
      ALL_SLOTS.forEach(function (s) { var f = st.c.sound.files[s.key]; if (f) f.status = "ok"; });
      ["logo", "bg"].forEach(function (k) { if (st.c.theme[k]) st.c.theme[k].status = "ok"; });
      markSaved(); render();
    });
  }

  /* ------------------------------------------------------------ lưu / nháp -- */
  function markSaved() { st.saved = clone(st.c); dirty = false; }

  /* ------------------------------------------------------------- sự kiện -- */
  var panel = $("#cb-panel");
  panel.addEventListener("input", function (e) {
    var t = e.target;
    if (t.matches("[data-pick-text]")) {
      st.pickText = t.value; var pos = t.selectionStart; render();
      var n = $("[data-pick-text]"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* bỏ qua */ } }
      return;
    }
    if (t.matches(".ant-input-number-input")) { dirty = true; delete st.errors[t.id.replace(/^r-/, "")]; }
  });
  panel.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "vong" || t.name === "qvong") {
      readRules(); st.vong = t.value; st.picked = {}; st.pickText = ""; st.pickLevel = ""; setUrl({ vong: st.vong }); render(); return;
    }
    if (t.name === "sgroup") { st.sgroup = t.value; render(); return; }
    if (t.matches("[data-pick]")) {
      if (t.checked) st.picked[t.dataset.pick] = 1; else delete st.picked[t.dataset.pick];
      t.parentNode.classList.toggle("ant-checkbox-checked", t.checked);
      var n = Object.keys(st.picked).length, kind = KIND_OF[st.vong];
      var b = $('[data-act="pick-add"] span:last-child'); if (b) b.textContent = VI.fmt(kind === "VC" ? S.pickAddSets : S.pickAdd, { n: n });
      var cnt = $("[data-pick-count]"); if (cnt) cnt.textContent = n ? "" : S.pickNoneSel;
      return;
    }
    if (t.matches("[data-pick-level]")) { st.pickLevel = t.value; render(); return; }
    if (t.matches("[data-pack]")) { st.pack = t.value; return; }
    if (t.matches("[data-seat-user]")) {
      var seat = st.c.seats.filter(function (s) { return s.no === +t.dataset.seatUser; })[0];
      var other = t.value && st.c.seats.filter(function (s) { return s.userId === t.value && s !== seat; })[0];
      if (other) { KD.toast(VI.fmt(S.dupContestant, { name: userName(t.value) }) + " (" + VI.fmt(S.seatN, { n: other.no }) + ")", "error"); t.value = seat.userId || ""; return; }
      seat.userId = t.value || null; seat.forfeit = false; dirty = true; render(); return;
    }
    if (t.matches("[data-seat-pos]")) { changePos(+t.dataset.seatPos, t); render(); return; }
    if (t.name === "mode") { st.c.mode = t.value; dirty = true; render(); return; }
    if (t.matches(".ant-radio-input") && (t.name === "vd.stealMode" || t.name === "chp.exhaust")) { readRules(); dirty = true; delete st.errors[t.name]; render(); return; }
    if (t.name === "palette") { st.c.theme.palette = t.value; dirty = true; render(); return; }
    if (t.name === "source") { st.c.sound.source = t.value; dirty = true; render(); return; }
    if (t.id === "f-theme-file" && t.files.length) {
      var f = t.files[0]; t.value = "";
      var err = checkFile(f, "image");
      st.themeErr[fileTarget] = err;
      if (!err) { st.c.theme[fileTarget] = { name: f.name, size: f.size, status: "new" }; dirty = true; }
      render(); return;
    }
    if (t.id === "f-slot-file" && t.files.length) {
      var g = t.files[0]; t.value = "";
      var er = checkFile(g, "audio");
      st.slotErr[fileTarget] = er;
      if (!er) { st.c.sound.files[fileTarget] = { name: g.name, size: g.size, status: "new" }; dirty = true; }
      render();
    }
  });
  panel.addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("[data-remove]"))) { removeAssigned(t.dataset.remove, t); return; }
    if ((t = e.target.closest("[data-file]"))) { fileTarget = t.dataset.file; $("#f-theme-file").click(); return; }
    if ((t = e.target.closest("[data-file-clear]"))) { st.c.theme[t.dataset.fileClear] = null; delete st.themeErr[t.dataset.fileClear]; dirty = true; render(); return; }
    if ((t = e.target.closest("[data-slot]"))) { fileTarget = t.dataset.slot; $("#f-slot-file").click(); return; }
    if ((t = e.target.closest("[data-slot-clear]"))) { delete st.c.sound.files[t.dataset.slotClear]; delete st.slotErr[t.dataset.slotClear]; dirty = true; render(); return; }
    if ((t = e.target.closest("#sw-aud"))) { st.c.sound.on = !st.c.sound.on; dirty = true; render(); $("#sw-aud").focus(); return; }
    if (!(t = e.target.closest("[data-act]"))) return;
    var a = t.dataset.act;
    if (a === "apply-preset") applyPreset(t);
    else if (a === "manual") { st.c.rules = Object.keys(PRESET).reduce(function (o, k) { o[k] = k in LOCKED ? PRESET[k] : ""; return o; }, { __preset: "—" }); dirty = true; render(); }
    else if (a === "save-rules") saveRules(t);
    else if (a === "seat-plus" && st.c.seats.length < 12) { st.c.seats.push({ no: st.c.seats.length + 1, userId: null, pos: null }); dirty = true; render(); }
    else if (a === "seat-minus" && st.c.seats.length > 1) {
      var gone = st.c.seats.pop();
      st.c.seats.forEach(function (s) { if (s.pos && s.pos > st.c.seats.length) s.pos = null; });
      if (gone) delete st.errors["seat-" + gone.no];
      dirty = true; render();
    }
    else if (a === "save-seats") saveSeats(t);
    else if (a === "pick-add") addPicked(t);
    else if (a === "pf-run") KD.mockAsync({ btn: t, loading: VI.toast.processing }).then(function () { rerunPreflight(false); render(); });
    else if (a === "pack-apply") applyPack(t);
    else if (a === "save-show") saveShow(t);
  });
  $("#cb-actions").addEventListener("click", function (e) {
    var t = e.target.closest('[data-act="rename"]');
    if (!t) return;
    KD.prompt({ title: S.renameTitle, label: S.renameLabel, value: st.c.name, okText: S.renameOk, cancelText: VI.actions.cancel }).then(function (name) {
      if (!name || name === st.c.name) return;
      KD.mockAsync({ btn: t, loading: VI.toast.saving, success: S.renamed }).then(function (ok) { if (ok) { st.c.name = name; if (st.saved) st.saved.name = name; renderHead(); } });
    });
  });
  $("#cb-tabs").addEventListener("click", function (e) {
    var a = e.target.closest("[data-tab]");
    if (!a) return;
    e.preventDefault();
    if (a.dataset.tab === st.tab) return;
    guard(function () { revert(); st.tab = a.dataset.tab; st.errors = {}; setUrl({ tab: st.tab }); render(); var n = $("#tab-" + st.tab); if (n) n.focus(); });
  });
  $("#cb-tabs").addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var i = TABS.indexOf(st.tab) + (e.key === "ArrowRight" ? 1 : -1);
    var next = $("#tab-" + TABS[(i + TABS.length) % TABS.length]); if (next) { e.preventDefault(); next.click(); }
  });

  /* --------------------------------------------- chặn rời khi chưa lưu -- */
  function revert() { if (dirty && st.saved) { st.c = clone(st.saved); } dirty = false; }
  KD.guardLeave({ isDirty: function () { return dirty; }, backHref: "contests.html", onDiscard: revert });
  /* Đổi tab / đổi trạng thái demo vẫn ở trong trang nên hỏi riêng */
  function guard(go) {
    if (!dirty) { go(); return; }
    KD.confirm({ title: VI.confirm.unsavedTitle, body: VI.confirm.unsavedBody, okText: VI.confirm.unsavedOk, danger: true })
      .then(function (ok) { if (ok) { revert(); go(); } });
  }

  /* ------------------------------------------------------------- demo -- */
  function load(id) {
    var cid = id === "ngoai-khoa" || id === "am-thanh-vuot" ? "ct-03" : id;
    st.demo = id;
    st.c = buildContest(cid);
    st.open = cid === "ct-01" || cid === "ct-02" ? matchState(cid) : null;
    st.errors = {}; st.slotErr = {}; st.themeErr = {}; st.picked = {}; st.pickText = ""; st.pickLevel = ""; st.pfAt = null; st.pack = "";
    if (id === "ngoai-khoa") { st.c.rules["vc.rowCount"] = 6; st.c.rules["chp.tieBreak"] = "1, 2"; st.tab = "luat"; st.vong = "vcnv"; }
    if (id === "am-thanh-vuot") {
      st.tab = "trinh-dien"; st.sgroup = "ve-dich";
      st.slotErr["ve-dich:0"] = VI.fmt(S.audioTooBig, { name: "nhac-ve-dich-ban-goc.wav", size: fmtBytes(MEDIA_LIMITS.audio + 14 * 1048576), limit: fmtBytes(MEDIA_LIMITS.audio) });
    }
    markSaved();
    setUrl({ contest: cid === "ct-03" ? "ct-03" : cid, state: id === cid ? null : id, tab: st.tab, vong: st.vong });
    render();
  }
  var states = Object.keys(S.demo).map(function (k) { return { id: k, label: S.demo[k] }; });
  var start = KD.param("state") && S.demo[KD.param("state")] ? KD.param("state") : S.demo[KD.param("contest")] ? KD.param("contest") : "ct-03";
  KD.renderDemoBar({ states: states, current: start, autoload: false, onChange: function (id) { guard(function () { load(id); }); } });
  load(start);
})();
