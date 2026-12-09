/* ============================================================================
   match-lobby.js — Phòng chờ trận của admin (họ Vận hành trận)
   S-18 LOBBY và cửa vào vòng · S-17 sửa danh sách câu ở LOBBY
   ----------------------------------------------------------------------------
   Nguồn hành vi: specs/005 (LOBBY, chốt/huỷ/FINISHED, sửa danh sách, đặt chỗ
   Câu hỏi phụ), specs/007 US-009/US-010/US-015, specs/004 US-7 + FR-030,
   GR-022, GR-023, GR-030, GR-031, GR-036.

   Dữ liệu: KD_ADMIN (câu, bộ VCNV, ghế, contest) và KD_OPS (nhật ký event điểm
   theo mốc — điểm luôn là reduce của nhật ký). Danh sách câu đã gán của trận
   m-02 và trạng thái ba mức của từng câu là FIXTURE RIÊNG của trang: admin-data
   chỉ giữ cờ "đã dùng" ở mốc cuối, không giữ "đã rút".

   Ba tầng dialog phía admin (specs/007 FR-061a):
     Yes/No thường  — Esc và click ra ngoài = No, phím Y/N (ynConfirm)
     phá huỷ        — không Esc, không click ngoài, bắt lý do, không phím tắt
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    runNo: "Trận lần chạy {n}",
    roomCode: "Mã phòng",
    controller: "Phiên điều khiển: {name}",
    touch: "Chế độ cảm ứng",
    tabsLabel: "Việc trong phòng chờ",
    tabs: { vong: "Cửa vào vòng", cau: "Danh sách câu" },
    tabShort: "Có vòng thiếu câu",

    statusPre: "Chưa bắt đầu trận",

    rec: {
      title: "Khuyến nghị",
      openRound: "Mở {round} — lần chạy {run}",
      close: "Chốt trận",
      closeAgain: "Chốt trận lần hai"
    },
    tagRec: "Khuyến nghị",

    roundsTitle: "Bốn vòng thi",
    notRun: "Chưa chạy",
    runChip: "Lần {n} · {exit}",
    runTime: "{from}–{to}",
    runningAtAbandon: "đang chạy lúc huỷ trận",
    exit: { "hoan-thanh": "hoàn thành", "ket-thuc-som": "kết thúc sớm", "da-bo": "đã bỏ", "da-chay-lai": "đã chạy lại" },
    revertNote: "đã hoàn nguyên điểm",
    reasonNote: "Lý do: {reason}",
    openRound: "Mở {round}",
    reopenRound: "Mở lại {round}",
    pfHave: "có {have}",
    pfNeed: "/ cần {need} {unit}",
    pfReopen: "Mở lại:",
    pfReserved: "(gồm {n} đặt chỗ Câu hỏi phụ)",
    unitQ: "câu",
    unitSet: "bộ nguyên vẹn",
    pf: {
      kd: "Khởi động",
      vcnv: "Bộ VCNV",
      tt: "Tăng tốc",
      vd: "Về đích mức {lv}",
      kdBasis: "Lượt riêng {per} × {seats} ghế + lượt chung {common}",
      vcBasis: "4 hàng ngang + ô trung tâm + chướng ngại vật, cả sáu thành phần chưa dùng",
      ttBasis: "{n} câu",
      vdBasis: "Mỗi mức {per} × {seats} ghế"
    },
    shortTitle: "Thiếu {n} {unit} — {round} không mở được",
    shortBody: "Thêm câu vào danh sách để mở được vòng.",
    shortAction: "Sửa danh sách câu {round}",

    seatsBlockTitle: "Không bắt đầu được trận: {n} ghế — luật hiện chỉ có thang điểm cho tối đa 4 ghế.",
    seatsBlockAction: "Sửa ghế ở contest builder",
    blockSeats: "Không bắt đầu được trận: {n} ghế — luật hiện chỉ có thang điểm cho tối đa 4 ghế",
    blockShort: "Không mở được {round}: thiếu {n} {unit}. Sửa danh sách câu rồi mở lại.",

    devTitle: "Mở {round} thay vì {rec}?",
    devTitleClose: "Mở {round} thay vì Chốt trận?",
    devBody: "Lệch thứ tự vòng theo luật: Khởi động → Vượt chướng ngại vật → Tăng tốc → Về đích. Hệ thống khuyến nghị {rec}.",
    devBodyClose: "Mọi vòng đã có lần chạy hiệu lực — hệ thống gợi ý Chốt trận.",
    devBodyDone: "{round} đã có lần chạy hiệu lực; mở lại sẽ tạo lần chạy {run}.",
    devOk: "Vẫn mở {round}",
    notOpened: "Đã quay lại — chưa mở vòng nào",

    startTitle: "Bắt đầu trận lần chạy {n} bằng {round}?",
    startBody: "Mở vòng đầu tiên là bắt đầu trận. Hệ thống đóng băng cấu hình trận tại mốc này: luật {preset}, chế độ trả lời {mode}, danh sách câu ({list}), công bố đáp án sau câu khép ({reveal}).",
    startForfeit: "Ghế bỏ thi ({seats}) bị vô hiệu hoá: điểm luôn 0; tới lượt của ghế này thì bỏ qua bằng tay.",
    startTail: "Sau mốc này không gán lại ghế được; sửa contest chỉ áp cho trận kế tiếp. Thao tác này không hoàn tác được.",
    startOk: "Bắt đầu trận — mở {round}",
    notStarted: "Đã quay lại — trận chưa bắt đầu",
    listSummary: "{kd} câu Khởi động · {vc} bộ VCNV · {tt} câu Tăng tốc · {vd} câu Về đích",
    opening: "Đang mở vòng…",
    opened: "Đã mở {round} — lần chạy {run}. Chuyển sang bàn điều khiển…",

    closeTitle: "Câu hỏi phụ và Chốt trận",
    closePre: "Chốt trận dùng được sau khi trận bắt đầu.",
    chpPool: "Câu hỏi phụ cần {need} câu khả dụng",
    chpHave: "hiện có {have} · đặt chỗ {res}",
    chpSources: "Rút theo thứ tự Về đích → Khởi động → VCNV; không dùng câu Tăng tốc và câu thực hành.",
    tbResolved: "Đã phân định lúc {at}: ghế {winner} thắng ({seats}). Chốt trận lần này sẽ đóng sổ.",
    tbOrphan: "Kết quả phân định lúc {at} hết hiệu lực vì điểm nhóm đã đổi — Chốt trận sẽ phân định lại.",
    reservedHead: "Đặt chỗ Câu hỏi phụ",
    reservedEmpty: "chưa có — vòng tự rút",
    reservedEdit: "Sửa đặt chỗ",
    reservedUsed: "dùng",
    reservedSpare: "dự phòng",
    closeBtn: "Chốt trận…",
    closeConfirmTitle: "Chốt trận lần chạy {n}?",
    closeConfirmBody: "Hoà ở vị trí Nhất ⇒ trận vào Câu hỏi phụ. Không hoà, hoặc hoà đã phân định ⇒ trận đóng sổ.",
    closeConfirmTail: "Trận đã đóng sổ không sửa điểm, bỏ vòng hay chạy lại vòng được nữa. Thao tác này không hoàn tác được.",
    closeOk: "Chốt trận",
    closeCancel: "Đã quay lại — trận chưa chốt",
    closing: "Đang chốt trận…",
    closedTie: "Hoà ở vị trí Nhất: {seats} — trận vào Câu hỏi phụ. Chuyển sang bàn điều khiển…",
    closedDone: "Đã chốt trận — đóng sổ, hoàn thành",
    closeBlocked: "Không vào được Câu hỏi phụ: chỉ còn {have}/{need} câu khả dụng. Trận ở lại phòng chờ — bổ sung câu hoặc gỡ bớt đặt chỗ rồi bấm lại.",
    skipChpBtn: "Bỏ vòng Câu hỏi phụ…",
    skipChpTitle: "Bỏ vòng Câu hỏi phụ lần chạy {run}?",
    skipChpBody: "Kết quả phân định (ghế {winner} thắng) bị gỡ; điểm không đổi. Vòng ghi «đã bỏ» trong biên bản; câu đã hiển thị không trả lại kho. Chốt trận lần sau sẽ phân định lại nếu còn hoà.\n\nThao tác này không hoàn tác được.",
    skipChpReason: "Lý do bỏ vòng",
    skipChpDone: "Đã bỏ vòng Câu hỏi phụ — kết quả phân định không còn hiệu lực",

    scoreTitle: "Bảng điểm",
    factsTitle: "Thông tin trận",
    fContest: "Contest",
    fRoom: "Mã phòng",
    fMode: "Chế độ trả lời",
    fRule: "Luật",
    fReveal: "Công bố đáp án sau câu khép",
    fFrozen: "Cấu hình",
    frozenAt: "Đã đóng băng lúc {at}",
    notFrozen: "Chưa đóng băng",
    on: "Bật",
    off: "Tắt",
    factsSummary: "{mode} · {rule} · {frozen}",
    frozenShort: "đóng băng {at}",
    notFrozenShort: "chưa đóng băng",

    dangerTitle: "Huỷ trận",
    dangerNote: "Chỉ dùng khi có sự cố nghiêm trọng.",
    abandonBtn: "Huỷ trận…",
    abandonTitle: "Huỷ trận lần chạy {n}?",
    abandonBody: "Trận đóng sổ với nhãn \"trận bỏ dở\". Điểm giữ nguyên tại mốc huỷ, không phân định thứ hạng, không công bố người thắng. Biên bản ghi người bấm, thời điểm và lý do.\n\nThao tác này không hoàn tác được.",
    abandonReason: "Lý do huỷ trận",
    abandonDone: "Đã đóng sổ trận — bỏ dở",

    finTitleDone: "Trận đã đóng sổ — hoàn thành",
    finTitleAbandon: "Trận đã đóng sổ — bỏ dở",
    finNoRank: "Không xếp hạng, không có người thắng.",
    fClosedAt: "Đóng sổ lúc",
    fClosedBy: "Người bấm",
    fReason: "Lý do",
    historyTitle: "Các vòng đã chạy",
    toResults: "Xem kết quả và biên bản",
    toContests: "Tạo trận mới — Contest và trận",
    readOnlyList: "Trận đã đóng sổ — danh sách câu chỉ đọc.",

    views: { "khoi-dong": "Khởi động", vcnv: "VCNV", "tang-toc": "Tăng tốc", "ve-dich": "Về đích", "cau-phu": "Đặt chỗ Câu hỏi phụ" },
    viewsLabel: "Chọn nhóm câu",
    filterLabel: "Lọc theo trạng thái câu",
    filters: { all: "Tất cả", none: "Chưa rút", drawn: "Đã rút, chưa hiển thị", shown: "Đã hiển thị" },
    mNeed: "Cần",
    mAvail: "Khả dụng",
    mShown: "Đã hiển thị",
    mDrawn: "Đã rút, chưa hiển thị",
    mReserved: "Đặt chỗ Câu hỏi phụ",
    pfOk: "Đủ câu",
    pfShort: "Thiếu {n} {unit}",
    pfDone: "Vòng đã chạy",
    cCode: "Mã",
    cPrompt: "Đề",
    cMeta: "Mức · thời lượng",
    cState: "Trạng thái",
    cAction: "Thao tác",
    shownRun: "{label} · lần chạy {run}",
    locked: "Đã tiêu — không gỡ được",
    remove: "Gỡ khỏi danh sách",
    removing: "Đang gỡ…",
    removed: "Đã gỡ {id}. Kiểm đủ câu: {pf}",
    reserve: "Đặt chỗ Câu hỏi phụ",
    unreserve: "Gỡ đặt chỗ",
    reserving: "Đang đặt chỗ…",
    reserved: "Đã đặt chỗ {id} làm Câu hỏi phụ #{n}.",
    reservedCost: " {round} giờ cần thêm {k} câu.",
    unreserved: "Đã gỡ đặt chỗ {id}.",
    chpTag: "Câu hỏi phụ #{n}",
    practical: "Thực hành",
    practicalNo: "Câu thực hành không dùng cho Câu hỏi phụ",
    ttNo: "Câu Tăng tốc không dùng cho Câu hỏi phụ",
    noRows: "Không có câu nào ở trạng thái này",
    clearFilter: "Xem tất cả",
    emptyList: "Danh sách chưa có câu nào cho nhóm này",
    add: "Thêm câu từ kho…",
    addTitle: "Thêm câu {round} vào danh sách",
    addLead: "Câu đã duyệt trong kho, chưa có trong danh sách và chưa dùng ở contest này.",
    addOk: "Thêm câu đã chọn",
    addNone: "Chưa chọn câu nào — danh sách không đổi",
    adding: "Đang thêm {n} câu…",
    added: "Đã thêm {n} câu. Kiểm đủ câu: {pf}",
    addEmptyTitle: "Kho không còn câu {round} để thêm",
    addEmptyBody: "Mọi câu đã duyệt chưa dùng đã nằm trong danh sách. Soạn hoặc duyệt thêm câu ở kho đề.",
    addEmptyOk: "Mở kho đề",
    addEmptyVcTitle: "Không còn bộ VCNV nào để thêm",
    addEmptyVcBody: "Mọi bộ VCNV trong kho đã nằm trong danh sách. Dựng bộ mới ở màn Bộ VCNV.",
    addEmptyVcOk: "Mở Bộ VCNV",
    setIntact: "Nguyên vẹn",
    setBroken: "Vỡ — {n} thành phần đã hiển thị",
    setReservedBroken: "Vỡ — có hàng đặt chỗ Câu hỏi phụ",
    setRemove: "Gỡ bộ khỏi danh sách",
    setRemoved: "Đã gỡ bộ {name}. Kiểm đủ câu: {pf}",
    rowN: "Hàng {n}",
    center: "Ô trung tâm",
    breakTitle: "Đặt chỗ hàng {n} của {set} cho Câu hỏi phụ?",
    breakBody: "Bộ {set} sẽ vỡ: vòng VCNV chỉ rút bộ còn nguyên cả sáu thành phần. Sau thao tác còn {k} bộ nguyên vẹn cho VCNV. Gỡ đặt chỗ thì bộ nguyên vẹn trở lại.",
    breakOk: "Đặt chỗ — chấp nhận vỡ bộ",
    chpLead: "Thứ tự đặt chỗ là thứ tự dùng; thiếu thì hệ thống tự bù.",
    chpEmpty: "Chưa đặt chỗ câu nào cho Câu hỏi phụ",
    chpEmptyAction: "Chọn câu ở Về đích",
    cOrder: "Thứ tự",
    cSource: "Nguồn",
    cUse: "Khi vòng mở",

    demo: {
      pre: "Trước trận · đủ câu", preShort: "Trước trận · thiếu câu", preSeats: "Trước trận · 5 ghế",
      mid: "Giữa vòng · khuyến nghị Tăng tốc", midShort: "Vòng kế thiếu câu", midSkipped: "Có vòng đã bỏ",
      last: "Phòng chờ cuối · hoà nhất", afterChp: "Sau Câu hỏi phụ · chốt lần hai",
      fin: "Đã đóng sổ · hoàn thành", finAbandon: "Đã đóng sổ · bỏ dở"
    }
  };

  var esc = KD.esc, fmt = VI.fmt;
  var A = window.KD_ADMIN, OPS = window.KD_OPS;
  if (!A || !OPS) { document.getElementById("kd-main").innerHTML = '<div class="kd-empty" data-tone="err">' + esc(VI.empty.loadError) + "</div>"; return; }

  /* ------------------------------------------------- hằng của trận m-02 -- */
  var MATCH = A.matches.filter(function (m) { return m.id === "m-02"; })[0];
  var CONTEST = A.contests.filter(function (c) { return c.id === MATCH.contestId; })[0];
  var USERS = {};
  A.users.forEach(function (u) { USERS[u.id] = u; });

  /* Số câu theo luật đã chụp vào trận (preset O26_DEFAULT@1, GR §Số câu theo luật,
     GR-017). Là RuleConfig — không viết số luật rải rác trong code. */
  var RULE = { preset: CONTEST.preset, kdPerSeat: 6, kdCommon: 12, vcnvSets: 1, tt: 4, vdPerSeatPerLevel: 3, vdLevels: [20, 30], chp: 3, maxSeatsV1: 4 };
  var ROUNDS = ["khoi-dong", "vcnv", "tang-toc", "ve-dich"];
  var KIND = { "khoi-dong": "KD", vcnv: "VC", "tang-toc": "TT", "ve-dich": "VD" };
  var ROUND_OF = { KD: "khoi-dong", VC: "vcnv", TT: "tang-toc", VD: "ve-dich" };
  var CHP_SOURCES = ["VD", "KD", "VC"];                 /* GR-023: thứ tự ưu tiên rút */
  var CONSOLE_STATE = { "khoi-dong": "kd-rieng-mo", vcnv: "vcnv-chon-hang", "tang-toc": "tang-toc-mo", "ve-dich": "ve-dich-chon-goi", "cau-phu": "cau-phu-mo" };
  var RESULTS_STATE = { "hoan-thanh": "m02-chot", "bo-do": "m02-bo-do" };

  /* ---------------------------------------------------- danh mục câu -- */
  var ITEMS = {};
  A.questions.forEach(function (q) {
    if (q.softDeleted) return;
    ITEMS[q.id] = { id: q.id, kind: q.kind, prompt: q.prompt, points: q.points, timeSeconds: q.timeSeconds, practical: !!q.isPractical, status: q.status };
  });
  var SETS = {};
  A.obstacleSets.forEach(function (s) {
    SETS[s.id] = s;
    s.rows.forEach(function (r) { ITEMS[r.id] = { id: r.id, kind: "VC", setId: s.id, part: "row", no: r.no, prompt: r.prompt, letters: r.letters, status: "ACTIVE" }; });
    ITEMS[s.center.id] = { id: s.center.id, kind: "VC", setId: s.id, part: "center", prompt: s.center.prompt, status: "ACTIVE" };
  });
  function setParts(setId) { var s = SETS[setId]; return s.rows.map(function (r) { return r.id; }).concat([s.center.id]); }
  function bankIds(kind) { return A.questions.filter(function (q) { return q.kind === kind && q.status === "ACTIVE" && !q.softDeleted; }).map(function (q) { return q.id; }); }
  function ids(kind, nums) { return nums.map(function (n) { var s = String(n); while (s.length < 4) s = "0" + s; return kind + "-" + s; }); }

  /* -------------------------------------------- fixture theo trạng thái -- */
  function T(hms) { return "2026-12-08T" + hms + "+07:00"; }
  var SHOWN_RUN1 = ["TT-0001", "vc-01#1", "vc-01#2"];   /* đã hiển thị ở trận m-01 cùng contest */
  var KD_R2 = ids("KD", [1, 2, 3, 7, 4, 8, 5, 6, 9, 11, 12, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 10, 31, 32, 33, 34, 35]);
  var KD_R2_DRAWN = ids("KD", [36, 37, 38, 39, 40, 41]); /* lượt riêng ghế 4 bỏ thi: rút rồi bỏ qua bằng tay */
  var VC_R2 = ["vc-02#2", "vc-02#4", "vc-02#3"], VC_R2_DRAWN = ["vc-02#1", "vc-02#cnv"];
  var TT_R2 = ids("TT", [5, 2, 3, 4]), TT_R2_CUT = ids("TT", [5, 2]);
  var VD_R2 = ids("VD", [1, 2, 3, 4, 5, 6, 18, 19, 20]);
  var CHP_R2 = ids("VD", [7, 8]);
  var RUN = {
    kd: { round: "khoi-dong", run: 1, exit: "hoan-thanh", from: T("09:15:02"), to: T("09:42:00") },
    vc: { round: "vcnv", run: 1, exit: "hoan-thanh", from: T("09:44:30"), to: T("09:51:00") },
    vcSkipped: { round: "vcnv", run: 1, exit: "da-bo", from: T("09:44:30"), to: T("09:51:30"), reason: "Màn khán giả không hiện ô chữ suốt vòng — khán giả không theo dõi được." },
    tt: { round: "tang-toc", run: 1, exit: "hoan-thanh", from: T("09:58:00"), to: T("10:08:00") },
    ttCut: { round: "tang-toc", run: 1, exit: null, from: T("09:58:00"), to: T("10:03:40") },
    vd: { round: "ve-dich", run: 1, exit: "hoan-thanh", from: T("10:10:00"), to: T("10:22:00") },
    chp: { round: "cau-phu", run: 1, exit: "hoan-thanh", from: T("10:31:30"), to: T("10:33:18") }
  };
  /* Khuyến nghị theo luật — chỉ là gợi ý, admin quyết vòng nào mở; lệch thì dialog cảnh báo.
     Căn cứ (không hiện trên giao diện): pre — QĐ-069, GR-036 C5b, GR-030 C4 · mid — QĐ-069,
     GR-030 C4 · redoVc — QĐ-069, GR-030 C1 C2, GR-031 C3b · close — GR-022 C6, specs/005
     FR-015 · closeAgain — GR-022 C7. text rỗng ⇒ tiêu đề thẻ khuyến nghị đã đủ ý. */
  var REC = {
    pre: { kind: "round", round: "khoi-dong", text: "Lượt riêng bắt đầu từ ghế 1; ghế 4 bỏ thi — tới lượt thì bỏ qua bằng tay." },
    mid: { kind: "round", round: "tang-toc", text: "" },
    redoVc: { kind: "round", round: "vcnv", text: "Lần chạy 1 đã bỏ; lần này chỉ dùng bộ ô chữ còn nguyên vẹn." },
    close: { kind: "close", text: "Đã xong bốn vòng." },
    closeAgain: { kind: "close", again: true, text: "Câu hỏi phụ đã phân định và điểm chưa đổi." }
  };

  /* Mỗi trạng thái demo: mốc ops (nhật ký event), giai đoạn, lần chạy, câu đã
     rút / đã hiển thị. Nhánh rẽ "có vòng đã bỏ" tách từ mạch m-02 sau VCNV. */
  var DEF = {
    "truoc-tran": { label: S.demo.pre, ops: "lobby", phase: "pre", rec: REC.pre },
    "truoc-tran-thieu": { label: S.demo.preShort, ops: "lobby", phase: "pre", rec: REC.pre, drop: ids("KD", [40, 41]) },
    "truoc-tran-5-ghe": { label: S.demo.preSeats, ops: "lobby", phase: "pre", rec: REC.pre, fiveSeats: true },
    "giua-vong": { label: S.demo.mid, ops: "tam-dung", phase: "lobby", rec: REC.mid, runs: [RUN.kd, RUN.vc],
      shown: KD_R2.concat(VC_R2), drawn: KD_R2_DRAWN.concat(VC_R2_DRAWN) },
    "giua-vong-thieu": { label: S.demo.midShort, ops: "tam-dung", phase: "lobby", rec: REC.mid, runs: [RUN.kd, RUN.vc],
      shown: KD_R2.concat(VC_R2), drawn: KD_R2_DRAWN.concat(VC_R2_DRAWN), drop: ids("TT", [5]) },
    "giua-vong-da-bo": { label: S.demo.midSkipped, ops: "tam-dung", phase: "lobby", rec: REC.redoVc, runs: [RUN.kd, RUN.vcSkipped],
      shown: KD_R2.concat(VC_R2), drawn: KD_R2_DRAWN.concat(VC_R2_DRAWN), revertRound: "vcnv" },
    "lobby-cuoi": { label: S.demo.last, ops: "cau-phu-mo", phase: "lobby", rec: REC.close, runs: [RUN.kd, RUN.vc, RUN.tt, RUN.vd],
      shown: KD_R2.concat(VC_R2, TT_R2, VD_R2), drawn: KD_R2_DRAWN.concat(VC_R2_DRAWN), noTieBreak: true },
    "sau-cau-phu": { label: S.demo.afterChp, ops: "cau-phu-khep", phase: "lobby", rec: REC.closeAgain, runs: [RUN.kd, RUN.vc, RUN.tt, RUN.vd, RUN.chp],
      shown: KD_R2.concat(VC_R2, TT_R2, VD_R2, CHP_R2), drawn: KD_R2_DRAWN.concat(VC_R2_DRAWN) },
    "da-dong-so": { label: S.demo.fin, ops: "ket-qua", phase: "finished", runs: [RUN.kd, RUN.vc, RUN.tt, RUN.vd, RUN.chp],
      shown: KD_R2.concat(VC_R2, TT_R2, VD_R2, CHP_R2), drawn: KD_R2_DRAWN.concat(VC_R2_DRAWN) },
    "da-dong-so-bo-do": { label: S.demo.finAbandon, ops: "ket-qua-bo-do", phase: "finished", runs: [RUN.kd, RUN.vc, RUN.ttCut],
      shown: KD_R2.concat(VC_R2, TT_R2_CUT), drawn: KD_R2_DRAWN.concat(VC_R2_DRAWN) }
  };
  var STATE_IDS = Object.keys(DEF);
  var SEAT5 = { no: 5, name: "Trịnh Gia Bảo", school: "THPT Nguyễn Trãi, Hải Dương", forfeit: false };

  function reduceScores(seats, events) {
    var s = {};
    seats.forEach(function (x) { s[x.no] = 0; });
    events.forEach(function (e) { Object.keys(e.deltas || {}).forEach(function (no) { s[no] = (s[no] || 0) + e.deltas[no]; }); });
    return s;
  }

  function build(id) {
    var d = DEF[id], o = OPS[d.ops];
    var seats = MATCH.seats.map(function (s) { return { no: s.no, name: s.name, school: s.school, forfeit: !!s.forfeit }; });
    if (d.fiveSeats) seats.push(Object.assign({}, SEAT5));
    var drop = d.drop || [];
    var assigned = [].concat(bankIds("KD"), setParts("vc-01"), setParts("vc-02"), setParts("vc-03"), bankIds("TT"), bankIds("VD"))
      .filter(function (x) { return drop.indexOf(x) < 0; });
    var st = {};
    SHOWN_RUN1.forEach(function (x) { st[x] = { s: "shown", run: 1 }; });
    (d.drawn || []).forEach(function (x) { st[x] = { s: "drawn", run: MATCH.runNo }; });
    (d.shown || []).forEach(function (x) { st[x] = { s: "shown", run: MATCH.runNo }; });

    var events = o.events.slice();
    if (d.noTieBreak) events = events.filter(function (e) { return e.kind !== "TIE_BREAK_RESOLVED"; });
    if (d.revertRound) {
      /* Bỏ vòng = THÊM event đảo ngược cho mọi event điểm của vòng (GR-030 C1) */
      var skipAt = (d.runs || []).filter(function (r) { return r.exit === "da-bo"; })[0].to;
      events.filter(function (e) { return e.round === d.revertRound; }).forEach(function (e, i) {
        var neg = {};
        Object.keys(e.deltas).forEach(function (no) { neg[no] = -e.deltas[no]; });
        events.push({ id: "ev-r" + (i + 1), at: skipAt, round: d.revertRound, kind: "REVERT", deltas: neg, revertOf: e.id, label: "Hoàn nguyên " + e.id });
      });
    }
    return {
      id: id, phase: d.phase, ops: o, seats: seats, assigned: assigned, st: st, reserved: [],
      runs: (d.runs || []).map(function (r) { return Object.assign({}, r); }),
      events: events, scores: reduceScores(seats, events), rec: d.rec || null,
      closure: o.closure || null, frozenAt: d.phase === "pre" ? null : RUN.kd.from,
      holder: o.control && o.control.holder ? o.control.holder : { name: "—", username: "" }
    };
  }

  /* ------------------------------------------------- phép tính trên model -- */
  function stateOf(m, id) { return m.st[id] ? m.st[id].s : "none"; }
  function isShown(m, id) { return stateOf(m, id) === "shown"; }
  function inList(m, id) { return m.assigned.indexOf(id) >= 0; }
  function seatCount(m) { return m.seats.length; }
  function runsOf(m, round) { return m.runs.filter(function (r) { return r.round === round; }); }
  function hasValidRun(m, round) { return runsOf(m, round).some(function (r) { return r.exit === "hoan-thanh" || r.exit === "ket-thuc-som"; }); }
  function reservedLive(m) { return m.reserved.filter(function (x) { return inList(m, x) && !isShown(m, x); }); }
  function avail(m, kind, pred) {
    return m.assigned.filter(function (x) { var it = ITEMS[x]; return it.kind === kind && !isShown(m, x) && (!pred || pred(it)); });
  }
  function intactSets(m) {
    var res = reservedLive(m);
    return Object.keys(SETS).filter(function (sid) {
      var parts = setParts(sid);
      return parts.every(function (x) { return inList(m, x) && !isShown(m, x); }) && !parts.some(function (x) { return res.indexOf(x) >= 0; });
    });
  }
  function reservedCount(m, kind, pred) {
    return reservedLive(m).filter(function (x) { var it = ITEMS[x]; return it.kind === kind && (!pred || pred(it)); }).length;
  }

  /* Pre-flight tại cửa vào vòng (GR-031 C3, C3b; specs/004 FR-016, FR-017).
     Mẫu số là số ghế ĐÃ GÁN, kể cả ghế bỏ thi (GR-017 §Biên). Đặt chỗ Câu hỏi
     phụ có hiệu lực từ lúc chỉ định ⇒ cộng vào nhu cầu (specs/005 FR-031). */
  function preflight(m, round) {
    var n = seatCount(m), lines = [];
    if (round === "khoi-dong") {
      var baseKd = RULE.kdPerSeat * n + RULE.kdCommon, resKd = reservedCount(m, "KD");
      lines.push({ label: S.pf.kd, need: baseKd + resKd, res: resKd, have: avail(m, "KD").length, unit: S.unitQ });
      return finish(lines, fmt(S.pf.kdBasis, { per: RULE.kdPerSeat, seats: n, common: RULE.kdCommon }));
    }
    if (round === "vcnv") {
      lines.push({ label: S.pf.vcnv, need: RULE.vcnvSets, res: 0, have: intactSets(m).length, unit: S.unitSet });
      return finish(lines, S.pf.vcBasis);
    }
    if (round === "tang-toc") {
      lines.push({ label: S.pf.tt, need: RULE.tt, res: 0, have: avail(m, "TT").length, unit: S.unitQ });
      return finish(lines, fmt(S.pf.ttBasis, { n: RULE.tt }));
    }
    RULE.vdLevels.forEach(function (lv) {
      var byLv = function (it) { return it.points === lv; };
      var base = RULE.vdPerSeatPerLevel * n, res = reservedCount(m, "VD", byLv);
      lines.push({ label: fmt(S.pf.vd, { lv: lv }), need: base + res, res: res, have: avail(m, "VD", byLv).length, unit: S.unitQ });
    });
    return finish(lines, fmt(S.pf.vdBasis, { per: RULE.vdPerSeatPerLevel, seats: n }));

    function finish(ls, basis) {
      ls.forEach(function (l) { l.ok = l.have >= l.need; l.short = Math.max(0, l.need - l.have); });
      var short = ls.reduce(function (a, l) { return a + l.short; }, 0);
      return { lines: ls, ok: short === 0, short: short, unit: ls[0].unit, basis: basis };
    }
  }
  function pfText(m, round) {
    var pf = preflight(m, round);
    return VI.rounds[round] + " " + pf.lines.map(function (l) { return l.have + "/" + l.need; }).join(" · ") + (pf.ok ? "" : " — thiếu " + pf.short);
  }

  /* Nguồn Câu hỏi phụ: đặt chỗ trước, phần thiếu bù theo VĐ → KĐ → VCNV (hàng
     ngang); loại câu thực hành và kho Tăng tốc (GR-023). */
  function chpEligible(it) { return CHP_SOURCES.indexOf(it.kind) >= 0 && !it.practical && !(it.kind === "VC" && it.part !== "row"); }
  function chpPool(m) {
    var res = reservedLive(m);
    var rest = m.assigned.filter(function (x) { return chpEligible(ITEMS[x]) && !isShown(m, x) && res.indexOf(x) < 0; });
    return { have: res.length + rest.length, res: res.length };
  }

  function activeSeats(m) { return m.seats.filter(function (s) { return !s.forfeit; }); }
  function tieBreakEvent(m) { return KD.tieBreak.latest(m.events); }
  function tieBreakValid(m, tb) { return KD.tieBreak.valid(m.scores, m.seats, tb); }
  /* Mô phỏng phép tính của server tại cú bấm Chốt trận (GR-022 thứ tự đánh giá) */
  function closeOutcome(m) {
    var act = activeSeats(m);
    var top = Math.max.apply(null, act.map(function (s) { return m.scores[s.no]; }));
    var group = act.filter(function (s) { return m.scores[s.no] === top; }).map(function (s) { return s.no; });
    if (group.length < 2) return { kind: "finished" };
    if (tieBreakValid(m, tieBreakEvent(m))) return { kind: "finished" };
    var pool = chpPool(m);
    if (pool.have < RULE.chp) return { kind: "blocked", have: pool.have };
    return { kind: "tie", group: group };
  }
  /* Xếp hạng khi đóng sổ hoàn thành — cùng phép tính với màn kết quả */
  function rank(m) { return KD.tieBreak.rank(m.scores, m.seats, m.events).ranks; }

  /* --------------------------------------------------------- tiện ích UI -- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function btn(label, o) {
    o = o || {};
    var k = o.kind || "default";
    var cls = "ant-btn " + (k === "primary" ? "ant-btn-primary ant-btn-color-primary ant-btn-variant-solid"
      : k === "danger" ? "ant-btn-default ant-btn-dangerous ant-btn-color-dangerous ant-btn-variant-outlined"
      : k === "text" ? "ant-btn-text ant-btn-color-default ant-btn-variant-text"
      : "ant-btn-default ant-btn-color-default ant-btn-variant-outlined") + (o.sm ? " ant-btn-sm" : "") + (o.cls ? " " + o.cls : "");
    var inner = (o.icon ? '<span class="ant-btn-icon">' + KD.icon(o.icon) + "</span>" : "") + "<span>" + esc(label) + "</span>";
    if (o.href) return '<a class="' + cls + '" href="' + esc(o.href) + '"' + (o.attrs || "") + ">" + inner + "</a>";
    return '<button type="button" class="' + cls + '"' + (o.attrs || "") + ">" + inner + "</button>";
  }
  function pill(tone, icon, text) { return '<span class="kd-pill"' + (tone ? ' data-tone="' + tone + '"' : "") + ">" + (icon ? KD.icon(icon) : "") + esc(text) + "</span>"; }
  function tag(text, color, icon) { return '<span class="ant-tag ant-tag-filled ant-tag-' + color + '">' + (icon ? KD.icon(icon) : "") + "<span>" + esc(text) + "</span></span>"; }
  function alertBox(type, icon, title, body, action, attrs) {
    return '<div class="ant-alert ant-alert-' + type + ' ant-alert-outlined' + (body ? " ant-alert-with-description" : "") + '" role="' + (type === "error" ? "alert" : "status") + '"' + (attrs || "") + ">" +
      '<span class="ant-alert-icon">' + KD.icon(icon) + '</span><div class="ant-alert-section"><div class="ant-alert-title">' + esc(title) + "</div>" +
      (body ? '<div class="ant-alert-description">' + esc(body) + (action ? '<div class="ml-actions" style="margin-top:8px">' + action + "</div>" : "") + "</div>" : "") + "</div></div>";
  }
  /* Alert một dòng: tiêu đề + nút hành động bên phải, cho thẻ chặn nằm trong lưới */
  function alertInline(type, icon, title, action, attrs) {
    return '<div class="ant-alert ant-alert-' + type + ' ant-alert-outlined ml-alert-inline" role="' + (type === "error" ? "alert" : "status") + '"' + (attrs || "") + ">" +
      '<span class="ant-alert-icon">' + KD.icon(icon) + '</span><div class="ant-alert-section"><div class="ant-alert-title">' + esc(title) + "</div></div>" +
      (action ? '<div class="ant-alert-actions">' + action + "</div>" : "") + "</div>";
  }
  function panel(title, body, o) {
    o = o || {};
    return '<section class="kd-panel' + (o.cls ? " " + o.cls : "") + '"' + (o.id ? ' id="' + o.id + '"' : "") + ' aria-labelledby="' + o.hid + '">' +
      '<div class="kd-panel__head"><h2 class="ml-panel-title" id="' + o.hid + '">' + esc(title) + "</h2>" + (o.extra ? '<span class="kd-spacer"></span>' + o.extra : "") + "</div>" +
      '<div class="kd-panel__body ml-card">' + body + "</div></section>";
  }
  function userLabel(u) { return u ? (u.name || u.displayName) + (u.username ? " (" + u.username + ")" : "") : "—"; }
  function forfeitSeats(m) { return m.seats.filter(function (s) { return s.forfeit; }).map(function (s) { return VI.seat.seat + " " + s.no; }).join(", "); }

  /* Dialog tầng Yes/No thường (specs/007 FR-060, FR-063a): Esc và click ra ngoài
     đều = No, phím Y/N. KD.confirm đã lo Esc; trang bù click ngoài + Y/N. */
  function ynConfirm(o) {
    var p = KD.confirm(o);
    var all = document.querySelectorAll("dialog.kd-dialog");
    var dlg = all[all.length - 1];
    if (dlg) {
      dlg.addEventListener("keydown", function (e) {
        /* đang gõ trong ô nhập của dialog thì Y/N là chữ, không phải phím tắt */
        if (e.ctrlKey || e.metaKey || e.altKey || KD.isTyping(e.target)) return;
        var k = e.key.toLowerCase();
        if (k === "y") { e.preventDefault(); dlg.querySelector("[data-kd-ok]").click(); }
        else if (k === "n") { e.preventDefault(); dlg.querySelector("[data-kd-cancel]").click(); }
      });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.querySelector("[data-kd-cancel]").click(); });
    }
    return p;
  }
  /* Dialog hạng phá huỷ (FR-061): không Esc, không click ngoài, bắt lý do, không phím tắt */
  function destructive(o) { return KD.prompt(Object.assign({ danger: true, multiline: true, escClose: false }, o)); }

  /* ------------------------------------------------------- trạng thái trang -- */
  var VIEWS = ["khoi-dong", "vcnv", "tang-toc", "ve-dich", "cau-phu"];
  var ui = {
    tab: KD.param("tab") === "cau" ? "cau" : "vong",
    view: VIEWS.indexOf(KD.param("vong")) >= 0 ? KD.param("vong") : "khoi-dong",
    filter: "all", page: 1, size: 10
  };
  var model = null, demo = null;

  function setUrl() {
    try {
      var u = new URL(location.href);
      u.searchParams.set("state", model.id);
      u.searchParams.set("tab", ui.tab);
      if (ui.tab === "cau") u.searchParams.set("vong", ui.view); else u.searchParams.delete("vong");
      history.replaceState(null, "", u.toString());
    } catch (e) { /* file:// có thể chặn replaceState — trạng thái trong trang vẫn đúng */ }
  }
  function linkTo(tab, view) {
    return "match-lobby.html?state=" + encodeURIComponent(model.id) + "&tab=" + tab + (view ? "&vong=" + view : "");
  }

  /* ---------------------------------------------------------- thanh trên -- */
  function renderBar() {
    var m = model, fin = m.phase === "finished";
    var statusPill = fin
      ? pill(m.closure.closedReason === "hoan-thanh" ? "ok" : "warn", m.closure.closedReason === "hoan-thanh" ? "check-circle" : "stop", VI.matchStatus.FINISHED + " · " + VI.matchClosedReason[m.closure.closedReason])
      : m.phase === "pre" ? pill("info", "clock-circle", VI.matchStatus.LOBBY + " · " + S.statusPre)
      : pill("info", "pause-circle", VI.matchStatus.LOBBY);
    var antdText = "ant-btn ant-btn-text ant-btn-color-default ant-btn-variant-text ant-btn-icon-only";
    $("#ml-bar").innerHTML =
      '<button type="button" class="' + antdText + '" data-act="back" aria-label="' + esc(VI.nav.back) + '" title="' + esc(VI.nav.back) + ' (Esc)"><span class="ant-btn-icon">' + KD.icon("arrow-left") + "</span></button>" +
      '<div class="ml-bar__title"><span class="kd-opsbar__title">' + esc(CONTEST.name) + '</span><span class="kd-subtle">' + esc(VI.nav.matchLobby) + " · " + esc(fmt(S.runNo, { n: MATCH.runNo })) + "</span></div>" +
      statusPill +
      '<span class="ml-bar__room">' + esc(S.roomCode) + ' <span class="kd-opsbar__code">' + esc(CONTEST.roomCode) + "</span></span>" +
      '<span class="kd-spacer"></span>' +
      '<span class="kd-subtle ml-bar__ctl">' + esc(fmt(S.controller, { name: m.holder.name })) + "</span>" +
      '<button type="button" class="ant-btn ant-btn-default ant-btn-color-default ant-btn-variant-outlined" data-kd-touch-toggle aria-pressed="' + (KD.touch.get() ? "true" : "false") + '"><span class="ant-btn-icon">' + KD.icon("appstore") + "</span><span>" + esc(S.touch) + "</span></button>" +
      KD.theme.button() +
      '<span class="ml-bar__user">' + tag(VI.roles.admin, "processing") + '<span class="ml-bar__name">' + esc(m.holder.name) + "</span>" +
      '<a class="' + antdText + '" href="login.html" aria-label="' + esc(VI.nav.logout) + '" title="' + esc(VI.nav.logout) + '"><span class="ant-btn-icon">' + KD.icon("logout") + "</span></a></span>";
    document.querySelectorAll("[data-kd-theme-toggle] [data-kd-theme-icon]").forEach(function (el) { el.innerHTML = KD.icon(KD.theme.get() === "dark" ? "moon" : "sun"); });
  }

  function anyShort(m) {
    if (m.phase === "finished") return false;
    return ROUNDS.some(function (r) { return !hasValidRun(m, r) && !preflight(m, r).ok; });
  }
  function renderTabs() {
    var short = anyShort(model);
    var items = [["vong", S.tabs.vong, short ? '<span class="kd-pill" data-tone="err">' + KD.icon("warning") + esc(S.tabShort) + "</span>" : ""], ["cau", S.tabs.cau, ""]];
    $("#ml-tabs").setAttribute("aria-label", S.tabsLabel);
    $("#ml-tabs").innerHTML = '<div class="ant-tabs ant-tabs-top ant-tabs-css-var"><div role="tablist" class="ant-tabs-nav"><div class="ant-tabs-nav-wrap"><div class="ant-tabs-nav-list">' +
      items.map(function (t) {
        var on = t[0] === ui.tab;
        return '<div class="ant-tabs-tab' + (on ? " ant-tabs-tab-active" : "") + '"><a role="tab" class="ant-tabs-tab-btn" href="' + esc(linkTo(t[0], t[0] === "cau" ? ui.view : null)) + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-tab="' + t[0] + '">' + esc(t[1]) + t[2] + "</a></div>";
      }).join("") + "</div></div></div></div>";
  }

  /* --------------------------------------------------- tab Cửa vào vòng -- */
  function recCard(m) {
    if (!m.rec || m.phase === "finished") return "";
    var title = m.rec.kind === "close" ? (m.rec.again ? S.rec.closeAgain : S.rec.close)
      : fmt(S.rec.openRound, { round: VI.rounds[m.rec.round], run: runsOf(m, m.rec.round).length + 1 });
    return '<section class="ml-rec" aria-labelledby="ml-rec-t"><div class="ml-rec__title" id="ml-rec-t">' + KD.icon("info-circle") + esc(S.rec.title) + ": " + esc(title) + "</div>" +
      (m.rec.text ? "<div>" + esc(m.rec.text) + "</div>" : "") + "</section>";
  }

  /* Một dòng trạng thái: lần chạy + giờ; lý do bỏ vòng cắt gọn, đọc đủ ở title */
  function runChips(m, round) {
    var runs = runsOf(m, round);
    if (!runs.length) return pill(null, "clock-circle", S.notRun);
    return runs.map(function (r) {
      var tone = r.exit === "hoan-thanh" ? "ok" : r.exit === "ket-thuc-som" ? "info" : "warn";
      var icon = r.exit === "hoan-thanh" ? "check-circle" : r.exit === "da-bo" ? "stop" : r.exit ? "history" : "warning";
      var chip = pill(tone, icon, fmt(S.runChip, { n: r.run, exit: r.exit ? S.exit[r.exit] : S.runningAtAbandon }));
      var extra = '<span class="kd-num">' + esc(fmt(S.runTime, { from: KD.fmtTime(r.from, "HH:mm"), to: KD.fmtTime(r.to, "HH:mm") })) + "</span>";
      if (r.exit === "da-bo") {
        extra += "<span>" + esc(S.revertNote) + "</span>";
        if (r.reason) extra += '<span class="kd-ellipsis ml-round__reason" title="' + esc(r.reason) + '">' + esc(fmt(S.reasonNote, { reason: r.reason })) + "</span>";
      }
      return chip + extra;
    }).join("");
  }

  /* Một dòng số câu; căn cứ tính nhu cầu nằm ở title (đọc đủ ở tab Danh sách câu) */
  function pfLine(m, round, muted) {
    var pf = preflight(m, round);
    return '<div class="ml-round__pf" title="' + esc(pf.basis) + '">' + (muted ? '<span class="ml-pf" data-muted>' + esc(S.pfReopen) + "</span>" : "") + pf.lines.map(function (l) {
      return '<span class="ml-pf" data-ok="' + l.ok + '"' + (muted ? " data-muted" : "") + ">" + KD.icon(l.ok ? "check-circle" : "close-circle") +
        esc(l.label) + " " + esc(fmt(S.pfHave, { have: l.have })) + ' <span class="ml-pf__need">' + esc(fmt(S.pfNeed, { need: l.need, unit: l.unit })) +
        (l.res ? " " + esc(fmt(S.pfReserved, { n: l.res })) : "") + "</span></span>";
    }).join("") + "</div>";
  }

  function roundRow(m, round, i) {
    var fin = m.phase === "finished", valid = hasValidRun(m, round);
    var pf = fin ? null : preflight(m, round);   /* trận đóng sổ không còn cửa vào vòng */
    var isRec = !fin && m.rec && m.rec.kind === "round" && m.rec.round === round;
    var short = !fin && !valid && !pf.ok;
    var act = fin ? "" : '<div class="ml-round__act">' + btn(fmt(valid ? S.reopenRound : S.openRound, { round: VI.rounds[round] }), { kind: isRec ? "primary" : "default", icon: "play-circle", attrs: ' data-act="open" data-round="' + round + '"' }) + "</div>";
    var alert = short ? alertInline("error", "close-circle", fmt(S.shortTitle, { n: pf.short, unit: pf.unit, round: VI.rounds[round] }),
      btn(fmt(S.shortAction, { round: VI.rounds[round] }), { sm: true, icon: "edit", href: linkTo("cau", round), attrs: ' data-act="goto-list" data-view="' + round + '"' }), ' id="ml-short-' + round + '" tabindex="-1"') : "";
    return '<li class="ml-round"' + (isRec ? " data-rec" : "") + (short ? " data-short" : "") + ">" +
      '<span class="ml-round__no" aria-hidden="true">' + (i + 1) + "</span>" +
      '<div class="ml-round__main"><div class="ml-round__head"><span class="ml-round__name">' + esc(VI.rounds[round]) + "</span>" + (isRec ? tag(S.tagRec, "processing", "star") : "") +
      '<span class="ml-round__runs">' + runChips(m, round) + "</span></div>" +
      (fin ? "" : pfLine(m, round, valid)) + "</div>" + act + alert + "</li>";
  }

  function closePanel(m) {
    if (m.phase === "pre") {
      return panel(S.closeTitle, '<p class="ml-note">' + esc(S.closePre) + "</p>" + reservedSummary(m), { hid: "ml-close-t" });
    }
    var pool = chpPool(m), tb = tieBreakEvent(m), tbOk = tieBreakValid(m, tb);
    var isRec = m.rec && m.rec.kind === "close";
    var body = '<div class="ml-round__pf" title="' + esc(S.chpSources) + '"><span class="ml-pf" data-ok="' + (pool.have >= RULE.chp) + '">' + KD.icon(pool.have >= RULE.chp ? "check-circle" : "close-circle") +
      esc(fmt(S.chpPool, { need: RULE.chp })) + ' <span class="ml-pf__need">· ' + esc(fmt(S.chpHave, { have: pool.have, res: pool.res })) + "</span></span></div>";
    if (tb) {
      body += alertInline(tbOk ? "info" : "warning", tbOk ? "check-circle" : "warning", fmt(tbOk ? S.tbResolved : S.tbOrphan, {
        at: KD.fmtTime(tb.at, "HH:mm:ss"), winner: tb.tieBreak.winnerSeat,
        seats: tb.tieBreak.seats.map(function (n) { return VI.seat.seat + " " + n; }).join(" · ")
      }));
    }
    body += reservedSummary(m);
    body += '<div class="ml-actions">' + btn(S.closeBtn, { kind: isRec ? "primary" : "default", icon: "trophy", attrs: ' data-act="close"' }) +
      (tb && tbOk ? btn(S.skipChpBtn, { kind: "danger", icon: "stop", attrs: ' data-act="skip-chp"' }) : "") + "</div>";
    return panel(S.closeTitle, body, { hid: "ml-close-t", extra: isRec ? tag(S.tagRec, "processing", "star") : "" });
  }

  function reservedSummary(m) {
    var res = reservedLive(m);
    var edit = m.phase === "finished" ? "" : btn(S.reservedEdit, { sm: true, icon: "edit", href: linkTo("cau", "cau-phu"), attrs: ' data-act="goto-list" data-view="cau-phu"' });
    if (!res.length) {
      return '<div class="kd-row kd-row--between ml-reserved-head"><span><strong>' + esc(S.reservedHead) + ':</strong> <span class="kd-subtle">' + esc(S.reservedEmpty) + "</span></span>" + edit + "</div>";
    }
    return '<div class="kd-stack kd-stack--tight"><div class="kd-row kd-row--between ml-reserved-head"><strong>' + esc(S.reservedHead) + "</strong>" + edit + "</div>" +
      '<ol class="ml-reserved">' + res.map(function (x, i) {
        return '<li><span class="kd-mono">' + esc(x) + '</span><span class="kd-ellipsis" title="' + esc(ITEMS[x].prompt) + '">' + esc(ITEMS[x].prompt) + "</span>" +
          pill(i < RULE.chp ? "info" : null, null, i < RULE.chp ? S.reservedUsed : S.reservedSpare) + "</li>";
      }).join("") + "</ol></div>";
  }

  /* Cột phải: bảng điểm → Chốt trận → Huỷ trận → thông tin trận (thu gọn).
     Hành động chính phải thấy ngay ở 1440×900 nên thông tin tĩnh nằm cuối, gập sẵn. */
  function sideColumn(m) {
    var fin = m.phase === "finished";
    var rk = fin && m.closure.closedReason === "hoan-thanh" ? rank(m) : null;
    /* Điểm = reduce của nhật ký event điểm (GR-028); thẻ ghế bỏ thi đã tự mang nhãn */
    var score = panel(S.scoreTitle, '<ol id="ml-score"></ol>', { hid: "ml-score-t" });
    var facts = [[S.fContest, esc(CONTEST.name)], [S.fRoom, '<span class="kd-mono">' + esc(CONTEST.roomCode) + "</span>"],
      [S.fMode, esc(VI.answerMode[CONTEST.mode])], [S.fRule, esc(RULE.preset)],
      [S.fReveal, MATCH.revealAnswerAfterJudge ? pill("ok", "check-circle", S.on) : pill(null, "stop", S.off)],
      [S.fFrozen, esc(m.frozenAt ? fmt(S.frozenAt, { at: KD.fmtTime(m.frozenAt, "HH:mm:ss dd/MM/yyyy") }) : S.notFrozen)]];
    var summary = fmt(S.factsSummary, { mode: VI.answerMode[CONTEST.mode], rule: RULE.preset,
      frozen: m.frozenAt ? fmt(S.frozenShort, { at: KD.fmtTime(m.frozenAt, "HH:mm") }) : S.notFrozenShort });
    var factsHtml = '<details class="kd-panel ml-factsbox"><summary class="kd-panel__head"><span class="ml-factsbox__chev" aria-hidden="true">' + KD.icon("right") + '</span><span class="ml-panel-title">' + esc(S.factsTitle) + '</span><span class="kd-subtle kd-ellipsis">' + esc(summary) + "</span></summary>" +
      '<div class="kd-panel__body"><dl class="ml-facts">' + facts.map(function (f) { return "<dt>" + esc(f[0]) + "</dt><dd>" + f[1] + "</dd>"; }).join("") + "</dl></div></details>";
    var danger = fin ? "" : '<section class="kd-panel ml-danger" aria-label="' + esc(S.dangerTitle) + '"><div class="kd-panel__body ml-danger__row">' +
      btn(S.abandonBtn, { kind: "danger", icon: "stop", attrs: ' data-act="abandon"' }) + '<span class="ml-note">' + esc(S.dangerNote) + "</span></div></section>";
    var close = fin ? "" : closePanel(m);
    return { html: '<div class="ml-col">' + score + close + danger + factsHtml + "</div>", rank: rk };
  }

  function finishedBlock(m) {
    var done = m.closure.closedReason === "hoan-thanh";
    var facts = [[S.fClosedAt, '<span class="kd-num">' + esc(KD.fmtTime(m.closure.at, "HH:mm:ss dd/MM/yyyy")) + "</span>"], [S.fClosedBy, esc(userLabel(m.closure.by))]];
    if (!done) facts.push([S.fReason, esc(m.closure.reason || "—")]);
    return alertBox(done ? "success" : "warning", done ? "check-circle" : "stop", done ? S.finTitleDone : S.finTitleAbandon, done ? "" : S.finNoRank) +
      panel(S.historyTitle, '<dl class="ml-facts">' + facts.map(function (f) { return "<dt>" + esc(f[0]) + "</dt><dd>" + f[1] + "</dd>"; }).join("") + "</dl>" +
        '<ul class="ml-rounds">' + ROUNDS.concat(runsOf(m, "cau-phu").length ? ["cau-phu"] : []).map(function (r, i) { return roundRow(m, r, i); }).join("") + "</ul>" +
        '<div class="ml-actions">' + btn(S.toResults, { kind: "primary", icon: "profile", href: "results.html?state=" + RESULTS_STATE[m.closure.closedReason] }) +
        btn(S.toContests, { icon: "trophy", href: "contests.html" }) + "</div>", { hid: "ml-hist-t" });
  }

  function renderRoundsTab() {
    var m = model, side = sideColumn(m), main;
    if (m.phase === "finished") {
      main = '<div class="ml-col">' + finishedBlock(m) + "</div>";
    } else {
      var seatBlock = m.phase === "pre" && seatCount(m) > RULE.maxSeatsV1
        ? alertInline("error", "close-circle", fmt(S.seatsBlockTitle, { n: seatCount(m) }), btn(S.seatsBlockAction, { sm: true, icon: "edit", href: "contest-builder.html?contest=" + MATCH.contestId + "&tab=mode-ghe" }))
        : "";
      main = '<div class="ml-col">' + seatBlock + recCard(m) +
        panel(S.roundsTitle, '<ol class="ml-rounds">' + ROUNDS.map(function (r, i) { return roundRow(m, r, i); }).join("") + "</ol>", { hid: "ml-rounds-t" }) + "</div>";
    }
    $("#kd-main").innerHTML = '<div class="ml-grid">' + main + side.html + "</div>";
    KD.renderScoreboard($("#ml-score"), m.seats.map(function (s) {
      return { no: s.no, name: s.name, school: s.school, score: m.scores[s.no] || 0, status: s.forfeit ? "forfeit" : "active", rank: side.rank ? side.rank[s.no] : null };
    }), { variant: "compact", sort: side.rank ? "rank" : "seat", label: S.scoreTitle });
  }

  /* --------------------------------------------------- tab Danh sách câu -- */
  function stateCell(m, id) {
    var s = stateOf(m, id), run = m.st[id] ? m.st[id].run : null;
    if (s === "shown") return pill("warn", "lock", fmt(S.shownRun, { label: VI.assignedQuestion.shown, run: run }));
    if (s === "drawn") return pill("info", "unlock", VI.assignedQuestion.drawnHidden);
    return pill(null, "inbox", VI.assignedQuestion.notDrawn);
  }
  function reserveCell(m, it, editable) {
    var res = reservedLive(m), idx = res.indexOf(it.id);
    if (idx >= 0) {
      return tag(fmt(S.chpTag, { n: idx + 1 }), "processing", "star") + (editable ? btn(S.unreserve, { sm: true, attrs: ' data-act="unreserve" data-id="' + esc(it.id) + '"' }) : "");
    }
    if (!editable || isShown(m, it.id)) return "";
    if (it.kind === "TT") return "";
    if (it.practical) return '<span class="ml-locked">' + KD.icon("stop") + esc(S.practicalNo) + "</span>";
    if (it.kind === "VC" && it.part !== "row") return "";
    return btn(S.reserve, { sm: true, icon: "star", attrs: ' data-act="reserve" data-id="' + esc(it.id) + '"' });
  }
  function actionCell(m, it, editable) {
    var parts = [];
    if (isShown(m, it.id)) parts.push('<span class="ml-locked">' + KD.icon("lock") + esc(S.locked) + "</span>");
    else if (editable) parts.push(btn(S.remove, { sm: true, attrs: ' data-act="remove" data-id="' + esc(it.id) + '"' }));
    var r = reserveCell(m, it, editable);
    if (r) parts.push(r);
    return '<div class="ml-rowact">' + parts.join("") + "</div>";
  }
  function metaText(it) {
    var p = [];
    if (it.points) p.push(fmt(VI.question.points, { n: it.points }));
    if (it.timeSeconds) p.push(fmt(VI.question.time, { n: it.timeSeconds }));
    return p.join(" · ") || "—";
  }

  function listHead(m, view) {
    var kind = KIND[view], pf = preflight(m, view), valid = hasValidRun(m, view), fin = m.phase === "finished";
    var inKind = m.assigned.filter(function (x) { return ITEMS[x].kind === kind; });
    var cnt = { shown: 0, drawn: 0 };
    inKind.forEach(function (x) { var s = stateOf(m, x); if (cnt[s] != null) cnt[s]++; });
    var res = reservedLive(m).filter(function (x) { return ITEMS[x].kind === kind; }).length;
    var needTxt = pf.lines.map(function (l) { return l.need; }).join(" + "), haveTxt = pf.lines.map(function (l) { return l.have; }).join(" + ");
    /* đủ câu là trạng thái bình thường ⇒ chỉ icon (chữ ở aria-label/title); thiếu ⇒ icon + chữ */
    var status = fin || valid ? pill(null, "history", S.pfDone)
      : pf.ok ? '<span class="kd-status" data-tone="ok" title="' + esc(S.pfOk) + '">' + KD.icon("check-circle", { label: S.pfOk }) + "</span>"
      : pill("err", "close-circle", fmt(S.pfShort, { n: pf.short, unit: pf.unit }));
    function metric(label, v) { return '<span class="kd-metric"><span class="kd-metric__label">' + esc(label) + '</span><span class="kd-metric__value">' + esc(v) + "</span></span>"; }
    var strip = '<div class="kd-metric-strip" role="group" aria-label="' + esc(VI.rounds[view]) + '">' +
      metric(S.mNeed + " (" + pf.unit + ")", needTxt) + metric(S.mAvail, haveTxt) + metric(S.mShown, cnt.shown) + metric(S.mDrawn, cnt.drawn) +
      (CHP_SOURCES.indexOf(kind) >= 0 ? metric(S.mReserved, res) : "") + status + "</div>";
    var alert = !fin && !valid && !pf.ok ? alertBox("error", "close-circle", fmt(S.shortTitle, { n: pf.short, unit: pf.unit, round: VI.rounds[view] }), S.shortBody,
      btn(S.add, { sm: true, kind: "primary", icon: "plus", attrs: ' data-act="add"' })) : "";
    return strip + alert;
  }

  function toolbar(m) {
    var fin = m.phase === "finished";
    var views = '<div role="radiogroup" aria-label="' + esc(S.viewsLabel) + '" class="ant-segmented"><div class="ant-segmented-group">' + VIEWS.map(function (v) {
      var on = v === ui.view;
      return '<label class="ant-segmented-item' + (on ? " ant-segmented-item-selected" : "") + '"><input class="ant-segmented-item-input" type="radio" name="ml-view" value="' + v + '"' + (on ? " checked" : "") + '><div class="ant-segmented-item-label">' + esc(S.views[v]) + "</div></label>";
    }).join("") + "</div></div>";
    var filters = ui.view === "cau-phu" || ui.view === "vcnv" ? "" : '<div role="radiogroup" aria-label="' + esc(S.filterLabel) + '" class="ant-segmented"><div class="ant-segmented-group">' +
      Object.keys(S.filters).map(function (f) {
        var on = f === ui.filter;
        return '<label class="ant-segmented-item' + (on ? " ant-segmented-item-selected" : "") + '"><input class="ant-segmented-item-input" type="radio" name="ml-filter" value="' + f + '"' + (on ? " checked" : "") + '><div class="ant-segmented-item-label">' + esc(S.filters[f]) + "</div></label>";
      }).join("") + "</div></div>";
    var actions = fin || ui.view === "cau-phu" ? "" : '<div class="kd-toolbar__actions">' + btn(S.add, { icon: "plus", attrs: ' data-act="add"' }) + "</div>";
    return '<div class="kd-toolbar" role="toolbar" aria-label="' + esc(S.tabs.cau) + '">' + views + filters + actions + "</div>";
  }

  function pager(total) {
    var pages = Math.max(1, Math.ceil(total / ui.size));
    ui.page = Math.min(ui.page, pages);
    if (pages === 1) return "";
    var p = '<li class="ant-pagination-prev' + (ui.page === 1 ? " ant-pagination-disabled" : "") + '"><button class="ant-pagination-item-link" type="button" data-page="' + (ui.page - 1) + '" aria-label="' + esc(VI.pager.prev) + '"' + (ui.page === 1 ? " disabled" : "") + ">" + KD.icon("left") + "</button></li>";
    for (var i = 1; i <= pages; i++) {
      p += '<li class="ant-pagination-item' + (i === ui.page ? " ant-pagination-item-active" : "") + '"><a role="button" tabindex="0" data-page="' + i + '" aria-label="' + esc(fmt(VI.pager.page, { n: i })) + '"' + (i === ui.page ? ' aria-current="page"' : "") + ">" + i + "</a></li>";
    }
    p += '<li class="ant-pagination-next' + (ui.page === pages ? " ant-pagination-disabled" : "") + '"><button class="ant-pagination-item-link" type="button" data-page="' + (ui.page + 1) + '" aria-label="' + esc(VI.pager.next) + '"' + (ui.page === pages ? " disabled" : "") + ">" + KD.icon("right") + "</button></li>";
    return '<ul class="ant-pagination ant-pagination-small" aria-label="Phân trang">' + p + "</ul>";
  }

  function table(cols, rows, emptyHtml) {
    return '<div class="ant-table-css-var ant-table-wrapper kd-table-cards ml-qtable"><div class="ant-table ant-table-small ant-table-css-var"><div class="ant-table-container"><div class="ant-table-content">' +
      '<table style="table-layout:fixed"><colgroup>' + cols.map(function (c) { return "<col" + (c.cls ? ' class="' + c.cls + '"' : "") + (c.w ? ' style="width:' + c.w + '"' : "") + ">"; }).join("") + "</colgroup>" +
      '<thead class="ant-table-thead"><tr>' + cols.map(function (c) { return '<th class="ant-table-cell' + (c.cls ? " " + c.cls : "") + '" scope="col">' + esc(c.label) + "</th>"; }).join("") + "</tr></thead>" +
      '<tbody class="ant-table-tbody">' + (rows.length ? rows.map(function (r) {
        return '<tr class="ant-table-row">' + r.map(function (cell, i) {
          var c = cols[i];
          return '<td class="ant-table-cell' + (c.cls ? " " + c.cls : "") + (c.ellipsis ? " ant-table-cell-ellipsis" : "") + '" data-label="' + esc(c.label) + '">' + cell + "</td>";
        }).join("") + "</tr>";
      }).join("") : '<tr><td colspan="' + cols.length + '" class="ant-table-cell">' + emptyHtml + "</td></tr>") +
      "</tbody></table></div></div></div></div>";
  }
  function emptyBox(icon, text, action) {
    return '<div class="kd-empty"><span class="kd-empty__icon">' + KD.icon(icon) + "</span><span>" + esc(text) + "</span>" + (action || "") + "</div>";
  }

  function questionTable(m) {
    var kind = KIND[ui.view], editable = m.phase !== "finished";
    var all = m.assigned.filter(function (x) { return ITEMS[x].kind === kind; });
    var list = all.filter(function (x) { return ui.filter === "all" || stateOf(m, x) === ui.filter; });
    var pagerHtml = pager(list.length), from = (ui.page - 1) * ui.size;
    var rows = list.slice(from, from + ui.size).map(function (x) {
      var it = ITEMS[x];
      return ['<span class="kd-mono">' + esc(it.id) + "</span>",
        '<span class="kd-ellipsis" style="display:block" title="' + esc(it.prompt) + '">' + esc(it.prompt) + "</span>" + (it.practical ? " " + tag(S.practical, "gold") : ""),
        esc(metaText(it)), stateCell(m, x), actionCell(m, it, editable)];
    });
    var cols = [{ label: S.cCode, w: "96px" }, { label: S.cPrompt, ellipsis: true }, { label: S.cMeta, w: "140px", cls: "kd-col-optional-md" }, { label: S.cState, w: "210px" }, { label: S.cAction, w: "300px" }];
    var empty = all.length ? emptyBox("filter", S.noRows, btn(S.clearFilter, { attrs: ' data-act="clear-filter"' }))
      : emptyBox("inbox", S.emptyList, editable ? btn(S.add, { kind: "primary", icon: "plus", attrs: ' data-act="add"' }) : "");
    return table(cols, rows, empty) +
      '<div class="kd-row kd-row--between" style="margin-top:12px"><span class="kd-subtle" aria-live="polite">' +
      (list.length ? esc(fmt(VI.pager.total, { from: from + 1, to: Math.min(from + ui.size, list.length), total: list.length })) : "") + "</span>" + pagerHtml + "</div>";
  }

  function vcnvCards(m) {
    var editable = m.phase !== "finished";
    var setIds = Object.keys(SETS).filter(function (sid) { return setParts(sid).some(function (x) { return inList(m, x); }); });
    if (!setIds.length) return emptyBox("inbox", S.emptyList, editable ? btn(S.add, { kind: "primary", icon: "plus", attrs: ' data-act="add"' }) : "");
    var intact = intactSets(m);
    return '<div class="ml-sets">' + setIds.map(function (sid) {
      var s = SETS[sid], parts = setParts(sid);
      var shownN = parts.filter(function (x) { return isShown(m, x); }).length;
      var state = intact.indexOf(sid) >= 0 ? '<span class="kd-status" data-tone="ok" title="' + esc(S.setIntact) + '">' + KD.icon("check-circle", { label: S.setIntact }) + "</span>"
        : shownN ? pill("warn", "lock", fmt(S.setBroken, { n: shownN })) : pill("warn", "star", S.setReservedBroken);
      var comps = parts.map(function (x) {
        var it = ITEMS[x];
        var label = it.part === "row" ? fmt(S.rowN, { n: it.no }) : S.center;
        var act = reserveCell(m, it, editable);
        return "<li><strong>" + esc(label) + '</strong><span class="kd-ellipsis" title="' + esc(it.prompt) + '">' + esc(it.prompt) + "</span>" + stateCell(m, x) +
          '<span class="ml-comps__act">' + act + "</span></li>";
      }).join("");
      var removable = editable && !shownN;
      return '<section class="kd-card ml-set" aria-label="' + esc(s.name) + '"><div class="ml-set__head"><span class="kd-mono">' + esc(sid) + '</span><span class="ml-set__name">' + esc(s.name) + "</span>" + state + "</div>" +
        '<ul class="ml-comps">' + comps + "</ul>" +
        (removable ? '<div class="ml-actions">' + btn(S.setRemove, { sm: true, attrs: ' data-act="remove-set" data-set="' + sid + '"' }) + "</div>"
          : shownN ? '<span class="ml-locked">' + KD.icon("lock") + esc(S.locked) + "</span>" : "") + "</section>";
    }).join("") + "</div>";
  }

  function chpView(m) {
    var editable = m.phase !== "finished", res = reservedLive(m);
    var lead = '<p class="ml-note">' + esc(S.chpLead) + "</p>";
    if (!res.length) {
      return lead + emptyBox("star", S.chpEmpty, editable ? btn(S.chpEmptyAction, { kind: "primary", attrs: ' data-act="view" data-view="ve-dich"' }) : "");
    }
    var cols = [{ label: S.cOrder, w: "80px" }, { label: S.cCode, w: "110px" }, { label: S.cPrompt, ellipsis: true }, { label: S.cSource, w: "140px", cls: "kd-col-optional-md" }, { label: S.cUse, w: "120px" }, { label: S.cAction, w: "160px" }];
    var rows = res.map(function (x, i) {
      var it = ITEMS[x];
      return ["<strong>#" + (i + 1) + "</strong>", '<span class="kd-mono">' + esc(x) + "</span>",
        '<span class="kd-ellipsis" style="display:block" title="' + esc(it.prompt) + '">' + esc(it.prompt) + "</span>",
        esc(VI.rounds[ROUND_OF[it.kind]]), pill(i < RULE.chp ? "info" : null, null, i < RULE.chp ? S.reservedUsed : S.reservedSpare),
        editable ? btn(S.unreserve, { sm: true, attrs: ' data-act="unreserve" data-id="' + esc(x) + '"' }) : ""];
    });
    return lead + table(cols, rows, "");
  }

  function renderListTab() {
    var m = model, fin = m.phase === "finished";
    var head = fin ? alertBox("info", "lock", S.readOnlyList) : "";
    var body;
    if (ui.view === "cau-phu") body = chpView(m);
    else body = '<div class="ml-list-head">' + listHead(m, ui.view) + "</div>" + (ui.view === "vcnv" ? vcnvCards(m) : questionTable(m));
    $("#kd-main").innerHTML = '<div class="kd-stack">' + head + toolbar(m) + "</div>" + body;
  }

  function render() {
    renderBar();
    renderTabs();
    if (ui.tab === "cau") renderListTab(); else renderRoundsTab();
    setUrl();
  }

  /* ---------------------------------------------------------- hành động -- */
  function seatsBlocked() { return model.phase === "pre" && seatCount(model) > RULE.maxSeatsV1; }

  function openRound(round, el) {
    var m = model;
    if (seatsBlocked()) { KD.toast(fmt(S.blockSeats, { n: seatCount(m) }), "error"); return; }
    var pf = preflight(m, round);
    if (!pf.ok) {
      KD.toast(fmt(S.blockShort, { round: VI.rounds[round], n: pf.short, unit: pf.unit }), "error");
      var al = document.getElementById("ml-short-" + round);
      if (al) al.focus();
      return;
    }
    var runNo = runsOf(m, round).length + 1;
    var isRec = m.rec && m.rec.kind === "round" && m.rec.round === round;
    var warn = isRec ? Promise.resolve(true) : ynConfirm(deviationDialog(round, runNo));
    warn.then(function (ok) {
      if (!ok) { KD.toast(S.notOpened, "info"); return; }
      if (m.phase !== "pre") { go(); return; }
      ynConfirm(startDialog(round)).then(function (yes) { if (yes) go(); else KD.toast(S.notStarted, "info"); });
    });
    function go() {
      KD.mockAsync({ btn: el, loading: S.opening, success: fmt(S.opened, { round: VI.rounds[round], run: runNo }) }).then(function (done) {
        if (done) setTimeout(function () { location.href = "console.html?state=" + CONSOLE_STATE[round]; }, 900);
      });
    }
  }

  function deviationDialog(round, runNo) {
    var m = model, rName = VI.rounds[round];
    var body = [];
    if (m.rec && m.rec.kind === "close") body.push(S.devBodyClose);
    else if (m.rec) body.push(fmt(S.devBody, { rec: VI.rounds[m.rec.round] }));
    if (hasValidRun(m, round)) body.push(fmt(S.devBodyDone, { round: rName, run: runNo }));
    return {
      title: m.rec && m.rec.kind === "close" ? fmt(S.devTitleClose, { round: rName }) : fmt(S.devTitle, { round: rName, rec: m.rec ? VI.rounds[m.rec.round] : "" }),
      body: body.join("\n\n"), okText: fmt(S.devOk, { round: rName })
    };
  }

  function startDialog(round) {
    var m = model;
    var c = { KD: 0, VC: 0, TT: 0, VD: 0 };
    m.assigned.forEach(function (x) { if (ITEMS[x].kind !== "VC") c[ITEMS[x].kind]++; });
    var vcSets = Object.keys(SETS).filter(function (sid) { return setParts(sid).some(function (x) { return inList(m, x); }); }).length;
    var parts = [fmt(S.startBody, {
      preset: RULE.preset, mode: String(VI.answerMode[CONTEST.mode] || "").toLowerCase(),
      list: fmt(S.listSummary, { kd: c.KD, vc: vcSets, tt: c.TT, vd: c.VD }),
      reveal: MATCH.revealAnswerAfterJudge ? S.on : S.off
    })];
    if (forfeitSeats(m)) parts.push(fmt(S.startForfeit, { seats: forfeitSeats(m) }));
    parts.push(S.startTail);
    return { title: fmt(S.startTitle, { n: MATCH.runNo, round: VI.rounds[round] }), body: parts.join("\n\n"), okText: fmt(S.startOk, { round: VI.rounds[round] }), width: 560 };
  }

  function closeMatch(el) {
    var m = model;
    ynConfirm({ title: fmt(S.closeConfirmTitle, { n: MATCH.runNo }), body: S.closeConfirmBody + "\n\n" + S.closeConfirmTail, okText: S.closeOk }).then(function (ok) {
      if (!ok) { KD.toast(S.closeCancel, "info"); return; }
      var out = closeOutcome(m);
      if (out.kind === "blocked") {
        KD.mockAsync({ btn: el, loading: S.closing, fail: true, error: fmt(S.closeBlocked, { have: out.have, need: RULE.chp }) });
        return;
      }
      if (out.kind === "tie") {
        KD.mockAsync({ btn: el, loading: S.closing, success: fmt(S.closedTie, { seats: out.group.map(function (n) { return VI.seat.seat + " " + n; }).join(", ") }) }).then(function (done) {
          if (done) setTimeout(function () { location.href = "console.html?state=" + CONSOLE_STATE["cau-phu"]; }, 900);
        });
        return;
      }
      KD.mockAsync({ btn: el, loading: S.closing, success: S.closedDone }).then(function (done) {
        if (!done) return;
        m.phase = "finished";
        m.closure = { closedReason: "hoan-thanh", at: new Date().toISOString(), by: m.holder, reason: null };
        ui.tab = "vong";
        render();
      });
    });
  }

  function skipTieBreak(el) {
    var m = model, tb = tieBreakEvent(m), run = runsOf(m, "cau-phu").slice(-1)[0];
    destructive({ title: fmt(S.skipChpTitle, { run: run ? run.run : 1 }), body: fmt(S.skipChpBody, { winner: tb.tieBreak.winnerSeat }), label: S.skipChpReason, okText: VI.actions.skipTieBreakAction }).then(function (reason) {
      if (!reason) return;
      KD.mockAsync({ btn: el, loading: VI.toast.processing, success: S.skipChpDone }).then(function (done) {
        if (!done) return;
        if (run) { run.exit = "da-bo"; run.reason = reason; }
        /* TIE_BREAK_RESOLVED không bị xoá: bỏ vòng THÊM event đảo ngược, là cửa hoàn nguyên duy nhất của nó (QĐ-083) */
        m.events = m.events.concat([{ id: "ev-r-" + tb.id, at: new Date().toISOString(), round: tb.round, kind: "REVERT", deltas: {}, revertOf: tb.id, label: fmt(VI.actions.undoLabel, { label: tb.label }), reason: reason }]);
        m.rec = REC.close;
        render();
      });
    });
  }

  function abandon(el) {
    var m = model;
    destructive({ title: fmt(S.abandonTitle, { n: MATCH.runNo }), body: S.abandonBody, label: S.abandonReason, okText: VI.actions.abandonMatchAction }).then(function (reason) {
      if (!reason) return;
      KD.mockAsync({ btn: el, loading: VI.toast.processing, success: S.abandonDone }).then(function (done) {
        if (!done) return;
        m.phase = "finished";
        m.closure = { closedReason: "bo-do", at: new Date().toISOString(), by: m.holder, reason: reason };
        m.runs.forEach(function (r) { if (!r.to) r.to = m.closure.at; });
        ui.tab = "vong";
        render();
      });
    });
  }

  function removeItem(id, el) {
    var m = model, it = ITEMS[id];
    if (!inList(m, id) || isShown(m, id)) return; /* đã hiển thị: không có đường gỡ (GR-031 C6) */
    KD.mockAsync({ btn: el, loading: S.removing }).then(function (ok) {
      if (!ok) return;
      m.assigned = m.assigned.filter(function (x) { return x !== id; });
      m.reserved = m.reserved.filter(function (x) { return x !== id; });
      render();
      KD.toast(fmt(S.removed, { id: id, pf: pfText(m, ROUND_OF[it.kind]) }), "success");
    });
  }

  function removeSet(sid, el) {
    var m = model, parts = setParts(sid);
    if (parts.some(function (x) { return isShown(m, x); })) return;
    KD.mockAsync({ btn: el, loading: S.removing }).then(function (ok) {
      if (!ok) return;
      m.assigned = m.assigned.filter(function (x) { return parts.indexOf(x) < 0; });
      m.reserved = m.reserved.filter(function (x) { return parts.indexOf(x) < 0; });
      render();
      KD.toast(fmt(S.setRemoved, { name: SETS[sid].name, pf: pfText(m, "vcnv") }), "success");
    });
  }

  function reserve(id, el) {
    var m = model, it = ITEMS[id];
    if (!chpEligible(it) || isShown(m, id) || reservedLive(m).indexOf(id) >= 0) return;
    var gate = Promise.resolve(true);
    if (it.kind === "VC") {
      var wasIntact = intactSets(m).indexOf(it.setId) >= 0;
      if (wasIntact) {
        gate = ynConfirm({ title: fmt(S.breakTitle, { n: it.no, set: SETS[it.setId].name }),
          body: fmt(S.breakBody, { set: SETS[it.setId].name, k: intactSets(m).length - 1 }), okText: S.breakOk });
      }
    }
    gate.then(function (ok) {
      if (!ok) return;
      KD.mockAsync({ btn: el, loading: S.reserving }).then(function (done) {
        if (!done) return;
        var round = ROUND_OF[it.kind];
        var before = preflight(m, round).short;
        m.reserved.push(id);
        var after = preflight(m, round).short;
        render();
        var msg = fmt(S.reserved, { id: id, n: reservedLive(m).indexOf(id) + 1 });
        if (!hasValidRun(m, round) && after > before) msg += fmt(S.reservedCost, { round: VI.rounds[round], k: after - before });
        KD.toast(msg, after > before && !hasValidRun(m, round) ? "warning" : "success");
      });
    });
  }

  function unreserve(id, el) {
    var m = model;
    KD.mockAsync({ btn: el, loading: VI.toast.processing }).then(function (done) {
      if (!done) return;
      m.reserved = m.reserved.filter(function (x) { return x !== id; });
      render();
      KD.toast(fmt(S.unreserved, { id: id }), "success");
    });
  }

  function candidates(kind) {
    var m = model;
    if (kind === "VC") return Object.keys(SETS).filter(function (sid) { return !setParts(sid).some(function (x) { return inList(m, x); }); });
    return A.questions.filter(function (q) {
      return q.kind === kind && q.status === "ACTIVE" && !q.softDeleted && !inList(m, q.id) && !isShown(m, q.id);
    }).map(function (q) { return q.id; });
  }

  function openAdd() {
    var m = model, round = ui.view, kind = KIND[round];
    var cands = candidates(kind);
    if (!cands.length) {
      var vc = kind === "VC";
      KD.confirm({ title: vc ? S.addEmptyVcTitle : fmt(S.addEmptyTitle, { round: VI.rounds[round] }), body: vc ? S.addEmptyVcBody : S.addEmptyBody,
        okText: vc ? S.addEmptyVcOk : S.addEmptyOk, cancelText: VI.actions.close }).then(function (ok) {
        if (ok) location.href = vc ? "vcnv-sets.html" : "bank.html";
      });
      return;
    }
    var box = document.createElement("div");
    box.className = "ml-pick";
    box.innerHTML = '<p class="ml-note">' + esc(S.addLead) + '</p><ul class="ml-pick__list">' + cands.map(function (x) {
      var label = kind === "VC" ? SETS[x].name : ITEMS[x].prompt;
      var meta = kind === "VC" ? x : x + " · " + metaText(ITEMS[x]);
      return '<li><label class="ant-checkbox-wrapper ant-checkbox-css-var"><span class="ant-checkbox"><input type="checkbox" class="ant-checkbox-input" value="' + esc(x) + '"></span>' +
        '<span><span>' + esc(label) + '</span><br><span class="ml-pick__meta">' + esc(meta) + "</span></span></label></li>";
    }).join("") + "</ul>";
    box.addEventListener("change", function (e) {
      var cb = e.target.closest(".ant-checkbox-input");
      if (cb) cb.parentElement.classList.toggle("ant-checkbox-checked", cb.checked);
    });
    KD.confirm({ title: fmt(S.addTitle, { round: VI.rounds[round] }), body: box, okText: S.addOk, width: 640 }).then(function (ok) {
      if (!ok) return;
      var picked = Array.prototype.map.call(box.querySelectorAll(".ant-checkbox-input:checked"), function (cb) { return cb.value; });
      if (!picked.length) { KD.toast(S.addNone, "warning"); return; }
      KD.mockAsync({ loading: fmt(S.adding, { n: picked.length }) }).then(function (done) {
        if (!done) return;
        picked.forEach(function (x) {
          (kind === "VC" ? setParts(x) : [x]).forEach(function (p) { if (!inList(m, p)) m.assigned.push(p); });
        });
        render();
        KD.toast(fmt(S.added, { n: picked.length, pf: pfText(m, round) }), "success");
      });
    });
  }

  /* ------------------------------------------------------------ sự kiện -- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act], [data-tab], [data-page]");
    if (!t || !model) return;
    if (t.dataset.tab) { e.preventDefault(); ui.tab = t.dataset.tab; render(); $("#kd-main").focus(); return; }
    if (t.dataset.page) { if (!t.disabled) { ui.page = +t.dataset.page; render(); } return; }
    var act = t.dataset.act, fin = model.phase === "finished";
    if (act === "back") { KD.goBack("contests.html"); return; }
    if (act === "goto-list" || act === "view") { e.preventDefault(); ui.tab = "cau"; ui.view = t.dataset.view; ui.page = 1; ui.filter = "all"; render(); $("#kd-main").focus(); return; }
    if (act === "clear-filter") { ui.filter = "all"; ui.page = 1; render(); return; }
    if (fin) return; /* trận đóng sổ: không còn đường ghi nào (specs/005 FR-021) */
    if (act === "open") openRound(t.dataset.round, t);
    else if (act === "close") closeMatch(t);
    else if (act === "skip-chp") skipTieBreak(t);
    else if (act === "abandon") abandon(t);
    else if (act === "add") openAdd();
    else if (act === "remove") removeItem(t.dataset.id, t);
    else if (act === "remove-set") removeSet(t.dataset.set, t);
    else if (act === "reserve") reserve(t.dataset.id, t);
    else if (act === "unreserve") unreserve(t.dataset.id, t);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.page) { ui.page = +e.target.dataset.page; render(); }
  });
  document.addEventListener("change", function (e) {
    if (!model) return;
    if (e.target.name === "ml-view") { ui.view = e.target.value; ui.page = 1; ui.filter = "all"; render(); }
    else if (e.target.name === "ml-filter") { ui.filter = e.target.value; ui.page = 1; render(); }
  });

  /* -------------------------------------------------------------- khởi động -- */
  var skip = document.createElement("a");
  skip.className = "kd-skip"; skip.href = "#kd-main"; skip.textContent = VI.a11y.skipToContent;
  document.body.insertBefore(skip, document.body.firstChild);
  document.body.dataset.backHref = "contests.html";

  demo = KD.renderDemoBar({
    states: STATE_IDS.map(function (id) { return { id: id, label: DEF[id].label }; }),
    onChange: function (id) {
      if (!DEF[id]) id = STATE_IDS[0];
      model = build(id);
      ui.page = 1; ui.filter = "all";
      render();
    }
  });
})();
