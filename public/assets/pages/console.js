/* ============================================================================
   console.js — S-19 → S-27, S-32 bàn điều khiển trận của admin (họ Vận hành)
   ----------------------------------------------------------------------------
   Trang của vai giữ PERM-045: nạp mock/admin-data.js (đáp án) và
   mock/ops-data.js (hàng đợi, bài gửi, phiên điều khiển, nhật ký event điểm).
   Ảnh chụp public của từng mốc nạp qua KD.loadScenario (thanh demo, ?state=).

   Nguyên tắc dựng (AGENTS §3, §5; spec 007):
   - Máy độc quyền SỰ KIỆN, người độc quyền PHÁN QUYẾT: không đường nào tự
     chấm Đúng/Sai từ so khớp — màn chấm chỉ TÔ ký tự khác.
   - Nút phán quyết không disable để chống gửi lại; chỉ khoá theo TRẠNG THÁI
     (đã chấm, chưa tới giờ chấm của câu gõ máy, chưa giữ quyền điều khiển) và
     nút khoá vẫn nhận click để giải thích lý do bằng toast.
   - Điểm là hàm của event log: thao tác cục bộ chỉ đổi bảng điểm khi sinh event
     điểm (điều chỉnh điểm, hoàn nguyên vòng). Phán quyết cục bộ KHÔNG tự cộng
     trừ ở mockup vì mức phạt/thang Tăng tốc không có trong cấu hình luật mẫu.
   - Mọi chuỗi giao diện riêng của trang nằm trong S; chuỗi dùng chung lấy VI.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var KD = window.KD, VI = window.VI;
  var ADMIN = window.KD_ADMIN || null, OPS = window.KD_OPS || {};
  var esc = KD.esc, fmt = VI.fmt;

  /* ------------------------------------------------------------ chuỗi -- */
  var S = {
    pageTitle: "Bàn điều khiển trận",
    backAria: "Về phòng chờ trận",
    roomCode: "Mã phòng",
    modeLabel: "Chế độ {m}",
    sessionBtn: "Phiên điều khiển",
    gateLocked: "Cổng khán giả đang khoá",
    gateOpen: "Cổng khán giả đang mở",
    gateLockedDone: "Đã khoá cổng — khán giả mới không vào được",
    gateOpenDone: "Đã mở cổng khán giả",
    gateLocking: "Đang khoá cổng khán giả…",
    gateOpening: "Đang mở cổng khán giả…",
    touchToggle: VI.theme.touch,

    loading: "Đang tải trạng thái trận…",
    loadErrorTitle: "Không tải được trạng thái trận",
    loadErrorBody: "Kiểm tra kết nối mạng rồi thử lại. Thao tác chưa gửi không bị mất.",

    /* phiên điều khiển (QĐ-093) */
    lockNotHolder: "Phiên này chưa giữ quyền điều khiển — chỉ xem được",
    lockPendingMc: "Đang chờ MC duyệt yêu cầu giành quyền — chưa thao tác được",
    lockClosed: "Trận đã đóng sổ — không thao tác được nữa",
    lockClosedScore: "Trận đã đóng sổ — không điều chỉnh điểm được nữa",
    lockClosedSeat: "Trận đã đóng sổ — không đổi trạng thái ghế được nữa",
    alertPending: "Đang chờ MC {mc} duyệt yêu cầu giành quyền điều khiển của bạn (gửi lúc {at}).",
    alertPendingLink: "Xem màn MC",
    alertHolderDown: "Phiên điều khiển của {holder} mất kết nối từ {since}.",
    alertVacant: "Chưa ai giữ quyền điều khiển trận này.",
    alertNotHolder: "Đang xem ở chế độ chỉ đọc — {holder} giữ quyền điều khiển.",
    takeAction: "Nhận quyền điều khiển",
    takeoverTitle: "Giành quyền điều khiển",
    takeoverBody: "Yêu cầu chờ MC {mc} duyệt trên màn MC. Khi được duyệt, quyền điều khiển chuyển sang bạn và phiên của {holder} chỉ còn xem.",
    takeoverSending: "Đang gửi yêu cầu giành quyền…",
    takeoverSent: "Đã gửi — chờ MC duyệt",
    takeVacantSending: "Đang nhận quyền điều khiển…",
    takeVacantDone: "Bạn đang giữ quyền điều khiển",
    drawerTitle: "Phiên điều khiển",
    drawerClose: "Đóng ngăn phiên điều khiển",
    dHolder: "Đang giữ quyền",
    dSince: "Giữ từ",
    dConn: "Kết nối",
    dConnOk: "Trực tuyến",
    dConnDown: "Mất kết nối từ {t}",
    dMc: "MC duyệt giành quyền",
    dHistory: "Lịch sử giành quyền",
    dNoHistory: "Chưa có lần giành quyền nào trong trận.",
    dTakeover: "{by} xin lúc {at} — {status}",
    tkPending: "chờ MC duyệt",
    tkApproved: "MC {mc} duyệt lúc {t}",
    none: "Không có",

    /* thanh việc cần người */
    alertClosed: "Trận đã đóng sổ — {reason} lúc {at}, người chốt {by}.",
    alertClosedReason: "Lý do: {r}",
    alertClosedLink: "Xem kết quả",
    alertPaused: "Đang tạm dừng — banner hiện trên màn thí sinh, khán giả và lớp phủ.",
    alertSeatOver: "Ghế {n} — {name} mất kết nối {dur}, quá {grace} giây. Chọn Giữ hoặc Gia hạn.",

    /* đồng hồ */
    clockHead: "Đồng hồ",
    clockQ: "Câu {n}/{t} · {s} giây",
    clockIdle: "Chưa tính giờ",
    clockStopped: "Đã dừng",
    clockTimeUp: "Hết giờ",
    clockNone: "Không có đồng hồ đang dùng",
    clockStealLabel: "Cửa sổ cướp quyền {s} giây",
    clockActLabel: "Cửa sổ trả lời mới — ghế {n}",

    /* phán quyết */
    verdictHead: "Phán quyết",
    vNone: "Không có câu đang chấm.",
    vNoHolder: "Chưa có thí sinh giành quyền trả lời — chuông đang chờ.",
    vClosedMatch: "Trận đã đóng sổ.",
    vRoundExit: "Vòng đã dừng — không còn câu để chấm.",
    vMain: "Lượt riêng — ghế {n}",
    vBuzz: "Giành quyền — ghế {n}",
    vAct: "Kích hoạt tay — ghế {n}",
    vTie: "Câu hỏi phụ — ghế {n}",
    vVdMain: "Người thi chính — ghế {n}",
    vVdStar: "có Ngôi sao hy vọng",
    vSteal: "Cướp quyền — ghế {n}",
    vCnv: "Chướng ngại vật — ghế {n} · {band} điểm",
    vJudged: "Đã chấm: {v}",
    vLockJudged: "Đã chấm — muốn sửa thì dùng Chỉnh điểm",
    vLockSteal: "Cửa sổ cướp quyền đang mở — chờ chuông",
    vSending: "Đang ghi phán quyết…",
    vDone: "Đã ghi phán quyết: {v}",
    vActHint: "Còn ghế bấm chuông sau — chọn ghế để kích hoạt ở hàng đợi.",
    vBatch: "{label} — chấm cả bảng",
    vBatchMarked: "Đã đánh dấu {n}/{t}",
    vBatchClosed: "Đã chốt câu",
    vOpenGrading: "Mở màn chấm",
    vCloseBatch: "Chốt câu",
    vStealOpen: "Cửa sổ cướp quyền {s} giây đang mở — chờ chuông.",
    vStealEnd: "Hết {s} giây, không ai cướp quyền — câu khép",
    vNoBuzzEnd: "Hết giờ, không ai giành quyền — câu khép",
    batchTitle: "Chốt câu — ghi phán quyết cả bảng",
    batchOk: "Chốt câu — ghi phán quyết cả bảng",
    batchBody: "Phán quyết của mọi ghế được ghi một lần; sau đó muốn sửa thì dùng Chỉnh điểm.",
    batchUnmarked: "Chưa đánh dấu — mặc định Sai: {names}",
    batchDone: "Đã chốt câu",
    batchSending: "Đang chốt câu…",
    lockTyped: "Chấm được từ {t} (hết giờ + {p} giây)",
    lockTypedIdle: "Câu chưa tính giờ — chưa chấm được",
    lockBatchClosed: "Câu đã chốt — muốn sửa thì dùng Chỉnh điểm",

    /* điều khiển */
    ctrlHead: "Điều khiển",
    gQuestion: "Câu hỏi",
    gRound: "Vòng {label}",
    gRoundDanger: "Hoàn nguyên vòng — không hoàn tác được",
    gMatch: "Trận",
    toLobby: "Phòng chờ trận",
    startSending: "Đang bắt đầu tính giờ…",
    startDone: "Đã bắt đầu tính giờ",
    startPaused: "Banner tạm dừng đang bật — tắt banner trước khi bắt đầu tính giờ",
    startNotShown: "Câu chưa hiển thị",
    openAnsTitle: "Mở đáp án",
    openAnsBody: "Đáp án «{a}» hiện lên màn thí sinh, khán giả và overlay. Không thu hồi được.",
    openAnsEarly: "Câu CHƯA khép — thí sinh còn đang trả lời; công bố lúc này lộ đáp án trước phán quyết.",
    openAnsSteal: "Cửa sổ cướp quyền chưa đóng — công bố lúc này thì không ai còn cướp quyền được.",
    openAnsDone: "Đã công bố đáp án",
    openAnsAlready: "Đáp án đã công bố rồi",
    nextSending: "Đang rút câu kế tiếp…",
    nextDone: "Đã rút câu {n}/{t} — chưa hiển thị",
    nextLast: "Đã hết câu của lượt/vòng này — chọn lượt hoặc vòng kế ở phòng chờ trận",
    nextNotClosed: "Câu hiện tại chưa khép — chấm hoặc khép câu trước",
    showDrawn: "Hiển thị câu {n}",
    demoEnd: "Mockup dừng ở mốc này — mạch kế tiếp xem trên thanh demo",
    closeNoAct: "Khép câu — không kích hoạt",
    closeNoActBody: "Câu khép với phán quyết Huỷ kết quả. Đáp án KHÔNG tự công bố — mở tay bằng nút Mở đáp án nếu cần.",
    closeNoActDone: "Đã khép câu",
    pauseOn: "Bật banner tạm dừng",
    pauseOff: "Tắt banner tạm dừng",
    pauseOnDone: "Đã bật banner tạm dừng trên mọi màn",
    pauseOffDone: "Đã tắt banner tạm dừng",
    pauseClockRunning: "Đang có đồng hồ chạy — không bật banner tạm dừng được",
    pauseSending: "Đang cập nhật banner…",

    /* vòng */
    roundSkipTitle: "Bỏ vòng {label}",
    roundRerunTitle: "Chạy lại vòng {label}",
    roundEndTitle: "Kết thúc sớm vòng {label}",
    roundRevertPts: "Điểm của vòng được hoàn nguyên: {list}.",
    roundRevertTie: "Kết quả phân định «ghế {n} thắng» bị gỡ — nhóm hoà (ghế {seats}) trở lại chưa phân định.",
    roundSkipTail: "Vòng ghi «đã bỏ» trong biên bản. Câu đã dùng KHÔNG trả lại kho.",
    roundRerunTail: "Vòng chạy lại từ đầu bằng câu còn lại. Câu đã dùng KHÔNG trả lại kho.",
    roundEndBody: "Vòng dừng tại câu hiện tại, mọi điểm đã ghi giữ nguyên. Câu chưa dùng không bị rút.",
    roundNoEvents: "Vòng chưa có điểm nào — không có gì để hoàn nguyên.",
    roundReason: "Lý do (ghi vào biên bản)",
    roundSending: "Đang ghi…",
    roundSkipDone: "Đã bỏ vòng — kết quả vòng này đã hoàn nguyên",
    roundRerunDone: "Đã hoàn nguyên — vòng sẵn sàng chạy lại",
    roundEndDone: "Đã kết thúc vòng sớm — giữ điểm",
    exitSkip: "Vòng {label} đã bỏ — kết quả vòng đã hoàn nguyên.",
    exitRerun: "Vòng {label} đã hoàn nguyên — chờ chạy lại.",
    exitEnd: "Vòng {label} đã kết thúc sớm — điểm giữ nguyên.",
    exitNext: "Chọn vòng kế ở phòng chờ trận",

    /* sân khấu */
    stageHead: "Sân khấu",
    viewQ: "Câu hỏi",
    viewGrade: "Màn chấm",
    viewHist: "Lịch sử điểm",
    viewAria: "Chế độ xem vùng sân khấu",
    recLink: "Mở phòng chờ trận",
    idleTitle: "Chưa có vòng nào đang chạy",
    closedTitle: "Trận đã đóng sổ — {reason}",
    phase: { hidden: "Đã rút, chưa hiển thị", shown: "Đã hiển thị — chưa tính giờ", open: "Đang mở", closed: "Đã khép" },
    ansPrivate: "Đáp án — thí sinh và khán giả chưa thấy",
    ansPublic: "Đáp án — đã công bố",
    ansMissing: "Không tra được đáp án trong kho",
    /* hai dòng dưới theo cờ revealAnswerAfterJudge của trận (QĐ-062, QĐ-080) */
    pubManual: "Chưa công bố — chỉ công bố khi bấm Mở đáp án",
    pubVoid: "Câu khép với Huỷ kết quả — đáp án không tự công bố",
    pubSteal: "Câu chưa khép — cửa sổ cướp quyền đang mở",
    pubPendingAct: "Đang chờ kích hoạt tay — chưa công bố",
    media: { image: "Ảnh", video: "Video", audio: "Âm thanh" },
    mediaNote: "{type}: {name}",
    drawnBox: "Câu {n}/{t} đã rút — chưa hiển thị",

    /* VCNV */
    vcBoard: "Ô chữ — {name}",
    vcBand: "Điểm Chướng ngại vật",
    vcRow: "Hàng {n}",
    vcCenter: "Ô trung tâm",
    vcSetTo: { cho: "Chờ", "da-hoi": "Đã hỏi", mo: "Mở ô chữ" },
    vcStateAria: "Đặt {row} sang {s}",
    vcCellTitle: "Đổi trạng thái {row}",
    vcCellOk: { cho: "Đặt {row} về Chờ", "da-hoi": "Đặt {row} sang Đã hỏi" },
    vcCellBody: "{row}: {from} → {to}. Điểm Chướng ngại vật: {b1} → {b2}.",
    vcCellBodyOpen: "Chữ của {row} («{a}») hiện lên mọi màn. Điểm Chướng ngại vật: {b1} → {b2}.",
    vcCellLive: "Lệch luật: {row} là câu đang hỏi — đổi trạng thái lúc này khác với diễn tiến câu.",
    vcCellDevTitle: "Cảnh báo lệch luật · {t}",
    vcCellSame: "{row} đã ở trạng thái {s}",
    vcCellDone: "Đã đặt {row} sang {s}",
    vcPick: "Chọn hàng {n} cho ghế {s}",
    vcPickLockQ: "Đang có câu hàng ngang — chưa chọn hàng mới được",
    vcPickLockPending: "Đang có yêu cầu chọn hàng chờ duyệt ở hàng đợi",
    vcPickLockMode: "Chế độ nhập liệu: thí sinh tự chọn hàng trên máy",
    vcPickLockTurn: "Chưa có ghế tới lượt chọn hàng",
    vcPickDone: "Đã ghi chọn hàng {n} — duyệt ở hàng đợi",
    vcHint: "Đưa ra gợi ý cuối",
    vcHintTitle: "Đưa ra gợi ý cuối",
    vcHintBody: "Gợi ý «{h}» hiện lên mọi màn. Điểm Chướng ngại vật hạ còn {b} và không tăng lại.",
    vcHintDone: "Đã đưa gợi ý cuối",
    vcHintAlready: "Gợi ý cuối đã đưa ra",
    vcHintShown: "Gợi ý cuối: {h}",
    vcPublish: "Công bố Chướng ngại vật",
    vcPublishTitle: "Công bố Chướng ngại vật",
    vcPublishBody: "Chữ Chướng ngại vật «{k}» hiện lên mọi màn. Không ai còn giành được điểm Chướng ngại vật.",
    vcPublishDone: "Đã công bố Chướng ngại vật",
    vcPublishAlready: "Chướng ngại vật đã công bố",
    vcKeyword: "Chướng ngại vật: {k}",
    vcKeyHidden: "chưa công bố",
    vcKeyShown: "đã công bố",
    vcStartRow: "Bắt đầu tính giờ hàng {n}",
    vcRowShown: "{row} đã chọn — câu hàng ngang đã hiển thị, chờ bắt đầu tính giờ.",

    /* Về đích */
    vdTitle: "Về đích — lượt ghế {n}",
    vdLocked: "Gói đã khoá",
    vdStep: "Bước {n} · {p} điểm",
    vdStepDone: "đã thi",
    vdStepNow: "đang thi",
    vdStepNext: "chưa thi",
    vdStarSet: "Có Ngôi sao hy vọng",
    vdToggle: "Đổi bước {n} sang {p} điểm",
    vdToggleLock: "Gói khoá tại mốc hiển thị câu đầu tiên của gói",
    vdToggleDone: "Đã đổi bước {n} sang {p} điểm",
    vdStar: "Đặt Ngôi sao hy vọng",
    vdStarTitle: "Đặt Ngôi sao hy vọng",
    vdStarBody: "Ngôi sao chỉ dùng một lần trong lượt Về đích của ghế {n}. Chọn bước chưa hiển thị:",
    vdStarOk: "Đặt Ngôi sao hy vọng",
    vdStarLock: "Ngôi sao hy vọng đã dùng trong lượt này",
    vdStarNoStep: "Không còn bước nào chưa hiển thị",
    vdStarDone: "Đã đặt Ngôi sao hy vọng cho bước {n}",
    vdLockPkg: "Hiển thị câu 1 — khoá gói",
    vdLockTitle: "Hiển thị câu đầu tiên của gói",
    vdLockBody: "Gói {pkg} khoá tại mốc này và không đổi được nữa.",
    vdLockDone: "Đã khoá gói",
    vdStealOpen: "Cửa sổ cướp quyền đang mở",
    vdStealHolder: "Ghế {n} giành quyền cướp",
    vdStealClosed: "Cửa sổ cướp quyền đã đóng",
    vdStealNone: "không ai cướp",

    /* Câu hỏi phụ */
    tbTitle: "Câu hỏi phụ — nhóm hoà",
    tbSeats: "Nhóm đang phân định: {list}.",
    tbResolved: "Ghế {n} thắng phân định ({m}).",
    tbMethod: { answer: "trả lời đúng", "random-draw": "bốc thăm" },

    /* màn chấm */
    gNoTyped: "Không có câu gõ máy đang chấm",
    gNoTypedBody: "Màn chấm chỉ dùng cho bài gõ máy (Vượt chướng ngại vật, Tăng tốc).",
    gSpoken: "Chế độ sân khấu: thí sinh nói đáp án — chấm ở khung Phán quyết theo lời MC.",
    gBack: "Về câu hỏi",
    gAnswer: "Đáp án chuẩn",
    gStrip: "Bỏ qua dấu khi tô",
    gNoAnswer: "Không có đáp án",
    gNoAnswerNote: "Chốt câu ⇒ mặc định Sai",
    gLate: "Quá hạn +{s}",
    gSentAt: "gửi sau {s}",
    gRankAt: "xếp hạng theo lần gửi đầu ({s})",
    gHistory: "Lịch sử bài gửi ({n})",
    gOutcome: { "ghi-nhan": "Ghi nhận", "qua-han": "Quá hạn", "bi-tu-choi": "Bị từ chối — gửi quá muộn", "bo-qua": "Bản rỗng — bỏ qua" },
    gMarkAria: "{v} cho ghế {n}",
    gUnmarked: "Chưa đánh dấu",
    gRankTitle: "Thứ hạng tốc độ (các ghế đang chấm Đúng)",
    gRankNone: "Chưa ghế nào được đánh dấu Đúng.",
    gNoSubRank: "không có bài",
    gReorder: "Đổi thứ tự",
    gReorderTitle: "Đổi thứ tự xếp hạng Tăng tốc",
    gReorderBody: "Chọn hạng cho từng ghế đang chấm Đúng. Hai ghế cùng hạng nhận cùng mức điểm.",
    gReorderOk: "Lưu thứ tự",
    gReorderReason: "Lý do đổi thứ tự (ghi vào nhật ký)",
    gReorderPos: "Hạng {n}",
    gReordered: "Thứ tự đã đổi tay — {reason}",
    gReorderDone: "Đã lưu thứ tự mới",
    gEliminated: "Bị loại khỏi vòng — không chấm",
    gJudgedFrom: "Phán quyết đã ghi vào lịch sử điểm",
    gDiffLegend: "Chữ tô vàng là chữ khác đáp án · ‸ là chỗ thiếu chữ",
    sec: "{s} giây",

    /* lịch sử điểm (nhật ký event điểm) */
    hEmpty: "Chưa có thay đổi điểm nào trong trận",
    hColAt: "Giờ",
    hColRound: "Vòng",
    hColWhat: "Nội dung",
    hColDelta: "Thay đổi",
    hColBy: "Người ghi",
    hOutside: "Ngoài vòng",
    hRun: "chạy lại — lần {n}",
    hReverted: "Đã hoàn nguyên",
    hUndone: "Đã gỡ",
    hRevertOf: "đảo ngược dòng lúc {t}",
    hNoDelta: "Không đổi điểm",
    hTie: "Phân định: ghế {n} thắng",
    hRevertLabel: "Hoàn nguyên: {label}",

    /* hàng đợi */
    queueHead: "Hàng đợi",
    qActive: "Đang hoạt động",
    qHistory: "Lịch sử",
    qAria: "Chế độ xem hàng đợi",
    qEmpty: "Hàng đợi đang trống",
    qHistEmpty: "Chưa có lượt bấm nào trong trận",
    qType: { chuong: "Chuông", "chon-hang": "Chọn hàng ngang", "mo-cnv": "Mở chướng ngại vật", cuop: "Cướp quyền" },
    qOutcome: { "thuc-thi": "Thực thi", "bi-tu-choi": "Bị từ chối", tro: "Không tính — đã có người giành trước", "cho-duyet": "Chờ duyệt" },
    qRow: "hàng {n}",
    qPickTarget: "Lượt chọn hàng ngang",
    qFirst: "Bấm đầu tiên · {t}",
    qLater: "Thứ {n} · chậm hơn {gap}",
    qGapS: "{s} giây",
    qGapM: "{m} phút {s} giây",
    qPendingBadge: "{n} chờ duyệt",
    qByAdmin: "bấm thay theo lời thí sinh",
    qFifo: "Duyệt theo thứ tự bấm — xử lý yêu cầu đứng trước",
    qReject: "Từ chối",
    qRejectSending: "Đang từ chối…",
    qRejectDone: "Đã từ chối — ghế {n} bấm lại được, không mất lượt",
    qApproveRowTitle: "Chấp nhận hàng ngang {r} của ghế {n}",
    qApproveRowBody: "Hàng {r} ({l} chữ cái) chuyển sang Đã hỏi và câu hàng ngang hiển thị lên mọi màn. Không hoàn tác được.",
    qApproveCnvTitle: "Xác nhận ghế {n} mở Chướng ngại vật",
    qApproveCnvBody: "Ghế {n} bấm lúc {at}. Xác nhận lúc này thì Chướng ngại vật được {band} điểm (đã hỏi {k} hàng); ghế {n} trả lời ngay.",
    qApproveDone: "Đã chấp nhận yêu cầu của ghế {n}",
    qApproveSending: "Đang ghi…",
    qVerdict: "Phán quyết: {v}",
    actTitle: "Kích hoạt tay sau Huỷ kết quả",
    actRec: "Khuyến nghị",
    actVoided: "ghế vừa bị Huỷ kết quả",
    actBtn: "Kích hoạt ghế {n}",
    actUsed: "Đã dùng lượt kích hoạt tay của câu này",
    actNone: "Không còn ghế nào để kích hoạt — khép câu.",
    actDlgTitle: "Kích hoạt ghế {n}",
    actDlgBodyWin: "Ghế {n} nhận quyền trả lời; cửa sổ {s} giây mới tính từ lúc này.",
    actDlgBodyNow: "Ghế {n} nhận quyền trả lời ngay, không có cửa sổ thời gian mới.",
    actDlgBodyCnv: "Xác nhận yêu cầu Mở chướng ngại vật của ghế {n}; ghế {n} trả lời ngay.",
    actDevTitle: "Lệch thứ tự hàng đợi",
    actDevBody: "Ghế {skip} (bấm lúc {at}) bấm trước ghế {n}. Kích hoạt ghế {n} sẽ bỏ qua ghế {skip}.",
    actDevOrder: "Thứ tự gốc: {list}",
    actDevOk: "Kích hoạt ghế {n} — bỏ qua thứ tự",
    actDone: "Đã kích hoạt ghế {n}",
    actSending: "Đang kích hoạt…",

    /* ghế */
    scoreHead: "Bảng điểm và ghế",
    sOnline: "Trực tuyến",
    sOffline: "{d}",
    sOfflineTitle: "Thời gian mất kết nối",
    sOver: "Quá {g} giây",
    sKept: "Đã giữ ghế — chờ kết nối lại",
    sKeep: "Giữ",
    sExtend: "Gia hạn",
    sKeepAria: "Giữ ghế {n}",
    sExtendAria: "Gia hạn ghế {n} thêm {g} giây",
    sKeepDone: "Đã giữ ghế {n}",
    sExtendDone: "Đã gia hạn ghế {n} thêm {g} giây",
    sAdjust: "Chỉnh điểm",
    sAdjustAria: "Chỉnh điểm ghế {n}",
    sDisable: "Vô hiệu hoá ghế",
    sEnable: "Kích hoạt lại ghế",
    sDisableAria: "Vô hiệu hoá ghế {n}",
    sEnableAria: "Kích hoạt lại ghế {n}",
    sDisableTitle: "Vô hiệu hoá ghế {n}",
    sDisableBody: "Ghế {n} — {name} không còn nhận chuông, không nhận bài và bị bỏ qua khi khuyến nghị lượt. Điểm giữ nguyên; kích hoạt lại được.",
    sEnableTitle: "Kích hoạt lại ghế {n}",
    sEnableOk: "Kích hoạt lại ghế",
    sEnableBody: "Ghế {n} — {name} nhận chuông và bài gửi trở lại từ câu kế tiếp.",
    sDisableDone: "Đã vô hiệu hoá ghế {n}",
    sEnableDone: "Đã kích hoạt lại ghế {n}",
    adjTitle: "Điều chỉnh điểm ghế {n}",
    adjBody: "Ghế {n} — {name} đang có {s} điểm. Lần chỉnh này hiện riêng trong lịch sử điểm, không xoá được — muốn sửa thì chỉnh thêm lần nữa.",
    adjAmount: "Số điểm cộng (âm để trừ)",
    adjPreview: "Sau điều chỉnh: {s} điểm",
    adjInvalid: "Nhập số nguyên khác 0",
    adjReason: "Lý do điều chỉnh",
    adjLabel: "Chỉnh điểm tay ghế {n}",
    judgeLabel: "{r} · {q} · ghế {n} · {v}",
    judgeBatchLabel: "{r} · {q}",
    adjDone: "Đã ghi điều chỉnh {d} cho ghế {n}",
    adjSending: "Đang ghi điều chỉnh…",

    /* ba tầng dialog (spec 007 FR-061a) */
    tierNormal: "Xác nhận · phím Y / N",
    tierScore: "Chỉnh điểm · cần ghi lý do · phím Y / N",
    tierDestructive: "Không hoàn tác được · cần ghi lý do",

    pagerFirst: "Đang ở trang đầu",
    pagerLast: "Đang ở trang cuối",

    /* dưới 1024px: ba vùng phụ xếp thành tab; đồng hồ, phán quyết, hàng đợi luôn hiện */
    panesAria: "Vùng hiển thị",
    panes: { stage: "Sân khấu", ctrl: "Điều khiển", score: "Bảng điểm" },

    states: {
      "lobby": "Phòng chờ",
      "kd-rieng-mo": "KĐ riêng — mở",
      "kd-rieng-khep": "KĐ riêng — khép",
      "kd-chung-mo": "KĐ chung — đã hiển thị",
      "kd-chung-gianh-quyen": "KĐ chung — giành quyền",
      "kd-chung-khep": "KĐ chung — khép",
      "vcnv-chon-hang": "VCNV — chọn hàng",
      "vcnv-hang-mo": "VCNV — hàng mở",
      "vcnv-hang-khep": "VCNV — hàng khép",
      "vcnv-mo-cnv": "VCNV — Mở CNV",
      "tam-dung": "Tạm dừng",
      "tang-toc-mo": "TT — mở",
      "tang-toc-khep": "TT — khép",
      "gianh-quyen": "Điều khiển — chờ MC duyệt",
      "dk-mat-ket-noi": "Điều khiển — phiên rớt mạng",
      "dk-trong": "Điều khiển — phiên trống",
      "mat-ket-noi": "Ghế mất kết nối",
      "ve-dich-chon-goi": "VĐ — chọn gói",
      "ve-dich-mo": "VĐ — mở",
      "ve-dich-cuop": "VĐ — cướp quyền",
      "ve-dich-khep": "VĐ — khép",
      "cau-phu-mo": "Câu phụ — mở",
      "cau-phu-khep": "Câu phụ — khép",
      "ket-qua-bo-do": "Đóng sổ bỏ dở",
      "ket-qua": "Đóng sổ hoàn thành",
      "loi-tai": "Lỗi tải"
    }
  };

  var VLABEL = { dung: VI.verdict.correct, sai: VI.verdict.wrong, huy: VI.verdict.void, "bo-qua": "Bỏ qua" };
  var VICON = { dung: "check", sai: "close", huy: "stop" };
  var VCLS = { dung: "kd-verdict__ok", sai: "kd-verdict__err", huy: "" };
  var MARK_CLS = { dung: "cs-mark-ok", sai: "cs-mark-err", huy: "cs-mark-void" };
  var OPT2 = ["dung", "sai"], OPT3 = ["dung", "sai", "huy"];
  var VC_LABEL = { cho: VI.vcnv.waiting, "da-hoi": VI.vcnv.asked, mo: VI.vcnv.open };
  /* Hàng đang hỏi: cùng quy tắc với màn public (KD.vcnvAskingRow) nhưng theo mốc câu cục bộ —
     admin khép câu thì hàng thôi «Đang hỏi» ngay, không chờ ảnh chụp mới. Hàng này mang
     trạng thái «da-hoi» nhưng chưa phải «Không ai giải». */
  function askingRow() { return qPhase() !== "closed" ? KD.vcnvAskingRow(SC) : null; }
  function vcStateLabel(row, st) { return st !== "mo" && row !== "center" && row === askingRow() ? VI.vcnv.asking : VC_LABEL[st]; }
  /* Biến thể dựng từ ảnh chụp gianh-quyen: kho kịch bản chỉ có mốc "đã gửi, chờ MC duyệt" */
  var VARIANTS = { "dk-mat-ket-noi": "gianh-quyen", "dk-trong": "gianh-quyen" };
  var STATE_ORDER = ["lobby", "kd-rieng-mo", "kd-rieng-khep", "kd-chung-mo", "kd-chung-gianh-quyen", "kd-chung-khep",
    "vcnv-chon-hang", "vcnv-hang-mo", "vcnv-hang-khep", "vcnv-mo-cnv", "tam-dung", "tang-toc-mo", "tang-toc-khep",
    "gianh-quyen", "dk-mat-ket-noi", "dk-trong", "mat-ket-noi", "ve-dich-chon-goi", "ve-dich-mo", "ve-dich-cuop",
    "ve-dich-khep", "cau-phu-mo", "cau-phu-khep", "ket-qua-bo-do", "ket-qua", "loi-tai"];
  var VIEWS = ["cau-hoi", "cham", "lich-su"];

  /* ------------------------------------------------------------ trạng thái -- */
  var SC = null;          /* ảnh chụp public của mốc */
  var O = null;           /* dữ liệu vận hành cùng mốc */
  var stateId = null;     /* id trên thanh demo (có thể là biến thể) */
  var lastGood = null;
  var loadedAt = 0, serverAt = 0, loadSeq = 0;
  var L = null;           /* thay đổi cục bộ kể từ lúc nạp mốc — reset mỗi lần đổi trạng thái */
  var PANES = ["stage", "ctrl", "score"];
  var UI = { view: VIEWS.indexOf(KD.param("view")) >= 0 ? KD.param("view") : "cau-hoi", pane: PANES.indexOf(KD.param("pane")) >= 0 ? KD.param("pane") : "stage",
    qview: "active", histPage: 1, evPage: 1, strip: false, drawer: false };
  var clk = null, clkKey = "";
  var demo = null;

  function $(sel) { return doc.querySelector(sel); }
  function serverNow() { return serverAt + (Date.now() - loadedAt); }
  function iso(ms) { return new Date(ms).toISOString(); }
  function hms(v) { return KD.fmtTime(v, "HH:mm:ss"); }
  function secs(ms) { return fmt(S.sec, { s: (ms / 1000).toFixed(2).replace(".", ",") }); }
  function dur(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  function signed(n) { return n > 0 ? "+" + n : KD.fmtScore(n); }
  function userName(u) {
    if (!u) return S.none;
    if (typeof u === "string") {
      var f = ADMIN && ADMIN.users ? ADMIN.users.filter(function (x) { return x.id === u; })[0] : null;
      return f ? f.displayName : u;
    }
    return u.name || u.displayName || u.username || u.id;
  }
  function seatRec(no) { return SC ? SC.seats.filter(function (s) { return s.no === no; })[0] : null; }
  function seatName(no) { var s = seatRec(no); return s ? s.name : ""; }
  function seatLabel(no) { var n = seatName(no); return VI.seat.seat + " " + no + (n ? " — " + n : ""); }
  function conn(no) { return O ? O.seats.filter(function (s) { return s.no === no; })[0] : null; }
  function matchRec() { return ADMIN && SC ? ADMIN.matches.filter(function (m) { return m.id === SC.match.id; })[0] : null; }
  function revealFlag() { var m = matchRec(); return m ? m.revealAnswerAfterJudge !== false : true; }
  function isClosedMatch() { return SC && SC.match.status === "FINISHED"; }
  function rule() { return O.rule; }
  function later(fn, ms) { var id = setTimeout(fn, Math.max(0, ms)); L.timers.push(id); return id; }

  /* --------------------------------------------------------- dựng nút -- */
  var BTN = {
    primary: "ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid",
    default: "ant-btn ant-btn-default ant-btn-color-default ant-btn-variant-outlined",
    danger: "ant-btn ant-btn-default ant-btn-dangerous ant-btn-color-dangerous ant-btn-variant-outlined",
    text: "ant-btn ant-btn-text ant-btn-color-default ant-btn-variant-text"
  };
  /* B({ act, label, icon, kind, sm, block, cls, lock, write, closedOk, pressed, aria, data, id }) */
  function B(o) {
    var cls = BTN[o.kind || "default"];
    if (o.sm) cls += " ant-btn-sm";
    if (o.block) cls += " ant-btn-block";
    if (!o.label) cls += " ant-btn-icon-only";
    if (o.cls) cls += " " + o.cls;
    var lock = o.lock || (o.write === false ? null : writeLock(o.closedOk, o.closedMsg));
    var data = o.data || {};
    var attrs = Object.keys(data).map(function (k) { return " data-" + k + '="' + esc(data[k]) + '"'; }).join("");
    return '<button type="button" class="' + cls + '"' + (o.id ? ' id="' + o.id + '"' : "") +
      (o.act ? ' data-act="' + o.act + '"' : "") + attrs +
      (lock ? ' aria-disabled="true" data-reason="' + esc(lock) + '"' : "") +
      (o.pressed != null ? ' aria-pressed="' + (o.pressed ? "true" : "false") + '"' : "") +
      (o.aria ? ' aria-label="' + esc(o.aria) + '"' : "") + (o.title ? ' title="' + esc(o.title) + '"' : "") + ">" +
      (o.icon ? '<span class="ant-btn-icon">' + KD.icon(o.icon) + "</span>" : "") +
      (o.label ? "<span>" + esc(o.label) + "</span>" : "") + "</button>";
  }
  function pill(text, tone, icon) {
    return '<span class="kd-pill"' + (tone ? ' data-tone="' + tone + '"' : "") + ">" + (icon ? KD.icon(icon) : "") + esc(text) + "</span>";
  }
  function status(text, tone, icon) {
    return '<span class="kd-status"' + (tone ? ' data-tone="' + tone + '"' : "") + ">" + (icon ? KD.icon(icon) : "") + esc(text) + "</span>";
  }
  /* Trạng thái BÌNH THƯỜNG chỉ hiện icon màu; chữ nằm ở aria-label + title. Trạng thái
     bất thường vẫn dùng status() — icon + chữ (AGENTS §5: không chỉ bằng màu). */
  function okIcon(text, tone, icon) {
    return '<span class="kd-status"' + (tone ? ' data-tone="' + tone + '"' : "") + ' title="' + esc(text) + '">' + KD.icon(icon, { label: text }) + "</span>";
  }
  function seg(name, items, cur, aria) {
    return '<div class="ant-segmented" role="radiogroup" aria-label="' + esc(aria) + '"><div class="ant-segmented-group">' +
      items.map(function (it) {
        var on = it.id === cur;
        return '<label class="ant-segmented-item' + (on ? " ant-segmented-item-selected" : "") + '">' +
          '<input class="ant-segmented-item-input" type="radio" name="' + name + '" value="' + esc(it.id) + '"' + (on ? " checked" : "") + ">" +
          '<div class="ant-segmented-item-label" title="' + esc(it.label) + '">' + esc(it.label) + "</div></label>";
      }).join("") + "</div></div>";
  }
  function pager(id, page, total, per) {
    var pages = Math.max(1, Math.ceil(total / per));
    return '<div class="cs-pager"><span>' + esc(fmt(VI.pager.total, { from: total ? (page - 1) * per + 1 : 0, to: Math.min(total, page * per), total: total })) + "</span><div>" +
      B({ act: "page", data: { pager: id, dir: -1 }, icon: "left", aria: VI.pager.prev, sm: true, write: false, lock: page <= 1 ? S.pagerFirst : null }) +
      B({ act: "page", data: { pager: id, dir: 1 }, icon: "right", aria: VI.pager.next, sm: true, write: false, lock: page >= pages ? S.pagerLast : null }) +
      "</div></div>";
  }
  function reasonLine(text, icon) {
    return text ? '<p class="cs-reason">' + KD.icon(icon || "info-circle") + "<span>" + esc(text) + "</span></p>" : "";
  }

  /* ----------------------------------------------------- phiên điều khiển -- */
  function isHolder() { var c = L.ctl; return !!(c.holder && c.me && c.holder.id === c.me.id && c.connected); }
  /* Lý do khoá nút ghi theo phiên và trạng thái trận; null = ghi được */
  function writeLock(closedOk, closedMsg) {
    if (!isHolder()) return L.ctl.pending ? S.lockPendingMc : S.lockNotHolder;
    if (!closedOk && isClosedMatch()) return closedMsg || S.lockClosed;
    return null;
  }
  function buildCtl() {
    var c = O.control, mc = ADMIN ? ADMIN.users.filter(function (u) { return u.id === "u-05"; })[0] : null;
    var mcName = c.pendingTakeover && c.pendingTakeover.approver ? c.pendingTakeover.approver.name : (mc ? mc.displayName : "MC");
    var x = { holder: c.holder, since: c.since, connected: c.connected, disconnectedSince: c.disconnectedSince,
      pending: c.pendingTakeover, takeovers: c.takeovers.slice(), mcName: mcName, me: null };
    if (stateId === "dk-mat-ket-noi") { x.me = c.pendingTakeover ? c.pendingTakeover.by : null; x.pending = null; x.takeovers = []; }
    else if (stateId === "dk-trong") { x.me = c.pendingTakeover ? c.pendingTakeover.by : null; x.holder = null; x.pending = null; x.takeovers = []; x.connected = false; x.disconnectedSince = null; }
    else x.me = c.pendingTakeover ? c.pendingTakeover.by : c.holder;
    return x;
  }

  /* --------------------------------------------------------- dữ liệu suy ra -- */
  function q() { return SC && !L.roundExit ? SC.question : null; }
  function rtype() { return SC && SC.round && !L.roundExit ? SC.round.type : null; }
  function qPhase() {
    var qq = q();
    if (!qq) return null;
    if (L.qClosed) return "closed";
    if (L.timerStarted && qq.phase === "shown") return "open";
    return qq.phase;
  }
  function answerOf(qq) {
    if (!qq || !ADMIN) return null;
    if (qq.id) { var a = ADMIN.questionById(qq.id); return a ? a.answer : null; }
    if (qq.obstacle) {
      var p = ADMIN.obstaclePartById(qq.obstacle.setId + "#" + (qq.obstacle.row === "center" ? "cnv" : qq.obstacle.row));
      return p ? p.answer : null;
    }
    return null;
  }
  function vcSet() {
    var id = (O.vcnv && O.vcnv.setId) || (SC.question && SC.question.obstacle && SC.question.obstacle.setId) || "vc-02";
    return ADMIN ? ADMIN.obstacleSets.filter(function (s) { return s.id === id; })[0] : null;
  }
  function band() {
    if (L.hint) return rule().obstacleBandAfterHint;
    var n = Object.keys(L.cells).filter(function (k) { return L.cells[k] !== "cho"; }).length;
    var b = rule().obstacleBand;
    return n <= 1 ? b[0] : b[Math.min(n, b.length) - 1];
  }
  function bandIf(row, st) {
    if (L.hint) return rule().obstacleBandAfterHint;
    var n = 0;
    Object.keys(L.cells).forEach(function (k) { var s = String(k) === String(row) ? st : L.cells[k]; if (s !== "cho") n++; });
    var b = rule().obstacleBand;
    return n <= 1 ? b[0] : b[Math.min(n, b.length) - 1];
  }
  function claimNow() { return L.claim; }
  function published() {
    if (L.published != null) return L.published;
    var qq = q();
    return !!(qq && qq.phase === "closed" && qq.answer && qq.verdict !== "huy");
  }
  function allEvents() { return O.events.concat(L.events); }
  /* Điểm là hàm của nhật ký event điểm (GR-028): O.events là TOÀN BỘ nhật ký của trận tới mốc
     (mock/ops-data.js cắt theo mốc), L.events là các event cục bộ (chỉnh điểm, hoàn nguyên). */
  function eventScores() {
    var d = {};
    allEvents().forEach(function (e) { Object.keys(e.deltas).forEach(function (no) { d[no] = (d[no] || 0) + e.deltas[no]; }); });
    return d;
  }
  function seatsView() {
    var d = eventScores();
    return SC.seats.map(function (s) {
      var c = conn(s.no);
      var st = s.status === "forfeit" ? "forfeit" : L.disabled[s.no] ? "disabled"
        : c && c.connection === "mat-ket-noi" ? "disconnected" : "active";
      return { no: s.no, name: s.name, school: s.school, score: d[s.no] || 0, status: st,
        turn: !!s.turn && !L.roundExit, holder: L.holderOv !== undefined ? L.holderOv === s.no : !!s.holder,
        eliminated: !!L.eliminated[s.no], rank: s.rank };
    });
  }
  function activeSeatNos() {
    return SC.seats.filter(function (s) { return s.status !== "forfeit" && !L.disabled[s.no]; }).map(function (s) { return s.no; });
  }
  function offlineMs(no) { var c = conn(no); return c && c.offlineSince ? serverNow() - Date.parse(c.offlineSince) : 0; }
  function isOver(no) {
    var c = conn(no);
    if (!c || c.connection !== "mat-ket-noi" || L.seatKeep[no]) return false;
    return offlineMs(no) > rule().disconnectGraceMs + (L.seatExtend[no] || 0);
  }

  /* hàng đợi: ảnh chụp + quyết định cục bộ */
  function sigView(s) { var o = L.qd[s.id]; return o ? Object.assign({}, s, o) : s; }
  function activeSignals() {
    return O.queue.active.concat(L.newSignals).map(sigView).filter(function (s) { return s.outcome !== "bi-tu-choi"; })
      .sort(function (a, b) { return Date.parse(a.at) - Date.parse(b.at); });
  }
  function historySignals() {
    var ids = {};
    var list = O.queue.history.concat(L.newSignals).filter(function (s) { if (ids[s.id]) return false; ids[s.id] = 1; return true; });
    return list.map(sigView).sort(function (a, b) { return Date.parse(b.at) - Date.parse(a.at); });
  }
  function pendingSignals() { return activeSignals().filter(function (s) { return s.outcome === "cho-duyet"; }); }

  /* --------------------------------------------- mục tiêu phán quyết -- */
  function firstExecSeat(target) {
    var s = O.queue.history.filter(function (x) { return x.target === target && x.outcome === "thuc-thi"; })[0];
    return s ? s.seat : null;
  }
  function verdictOf(t) { return L.verdicts[t.key] || t.sv || null; }
  function starOnStep() {
    var vd = SC.veDich;
    if (!vd) return false;
    var star = L.star || vd.star;
    return !!(star && star.step === vd.step);
  }
  function targets() {
    var r = SC.round, qq = q(), out = [];
    if (!r || L.roundExit || isClosedMatch() || L.drawn) return out;
    var t = r.type;
    if (t === "vcnv") {
      var cl = claimNow();
      if (cl) out.push({ key: "cnv:" + cl.seq, seat: cl.seat, title: fmt(S.vCnv, { n: cl.seat, band: cl.band }), opts: OPT3, sv: cl.sv || null, kind: "cnv" });
      return out;
    }
    if (t === "tang-toc" || !qq || qPhase() === "hidden") return out;
    if (t === "khoi-dong" && r.phase === "rieng") {
      out.push({ key: "main", seat: r.turnSeat, title: fmt(S.vMain, { n: r.turnSeat }), opts: OPT2, sv: qq.phase === "closed" ? qq.verdict : null, kind: "single" });
    } else if (t === "khoi-dong" || t === "cau-phu") {
      var h = SC.buzzer && SC.buzzer.holderSeat;
      if (h == null && qq.phase === "closed") h = firstExecSeat(qq.id);
      if (h != null) out.push({ key: "main", seat: h, title: fmt(t === "cau-phu" ? S.vTie : S.vBuzz, { n: h }), opts: t === "cau-phu" ? OPT2 : OPT3, sv: qq.phase === "closed" ? qq.verdict : null, kind: "buzz" });
      if (L.activated) out.push({ key: "act", seat: L.holderOv, title: fmt(S.vAct, { n: L.holderOv }), opts: t === "cau-phu" ? OPT2 : OPT3, kind: "buzz" });
    } else if (t === "ve-dich") {
      var vd = SC.veDich, star = starOnStep();
      var main = { key: "main", seat: vd.seat, title: fmt(S.vVdMain, { n: vd.seat }) + (star ? " · " + S.vVdStar : ""), opts: star ? OPT3 : OPT2,
        sv: vd.steal ? "sai" : qq.phase === "closed" ? qq.verdict : null, kind: "vd-main" };
      out.push(main);
      if (verdictOf(main) === "sai") {
        var sh = L.steal ? L.steal.holder : vd.steal ? vd.steal.holderSeat : null;
        if (sh != null) out.push({ key: "steal", seat: sh, title: fmt(S.vSteal, { n: sh }), opts: OPT3, sv: vd.steal ? vd.steal.verdict : null, kind: "steal" });
        if (L.activated) out.push({ key: "act", seat: L.holderOv, title: fmt(S.vAct, { n: L.holderOv }), opts: OPT3, kind: "steal" });
      }
    }
    return out;
  }

  /* bài gõ máy: VCNV hàng ngang, Tăng tốc */
  function batch() {
    var qq = q(), t = rtype();
    if (!qq || L.drawn || !(t === "tang-toc" || (t === "vcnv" && qq.obstacle && typeof qq.obstacle.row === "number"))) return null;
    var label = t === "vcnv" ? fmt(S.vcRow, { n: qq.obstacle.row }) : fmt(VI.question.no, { n: qq.no, total: qq.total });
    var seats = activeSeatNos().filter(function (no) { return !(t === "vcnv" && L.eliminated[no]); });
    var judged = qq.phase === "closed" ? judgedFromEvents(qq, t) : null;
    return { t: t, label: label, answer: answerOf(qq), seats: seats, closed: L.batchClosed || qq.phase === "closed", judged: judged };
  }
  function judgedFromEvents(qq, t) {
    var m = {};
    O.events.forEach(function (e) {
      if (t === "vcnv" && e.obstacle && e.obstacle.row === qq.obstacle.row && e.kind === "JUDGE") {
        Object.keys(e.deltas).forEach(function (no) { m[no] = { v: e.verdict, d: e.deltas[no] }; });
      }
      if (t === "tang-toc" && e.kind === "JUDGE_BOARD" && e.questionId === qq.id) {
        Object.keys(e.deltas).forEach(function (no) { m[no] = { v: e.deltas[no] > 0 ? "dung" : "sai", d: e.deltas[no] }; });
      }
    });
    return m;
  }
  function marksOf(b) {
    if (L.batchClosed || !b.judged) return L.marks;
    var m = {};
    Object.keys(b.judged).forEach(function (no) { m[no] = { v: b.judged[no].v, idx: -1 }; });
    return m;
  }
  /* QĐ-109: nút chấm bài gõ máy mở từ hạn chót + padding (Khởi động: tại hạn chót) */
  function typedWindow() {
    var c = SC.clock;
    if (!c) return null;
    var pad = rtype() === "khoi-dong" ? 0 : rule().latePaddingMs;
    if (!c.running && c.remainingMs >= c.durationMs) return { deadline: null, unlock: null };
    var deadline = c.running ? serverAt + c.remainingMs : serverAt - pad - 1;
    return { deadline: deadline, unlock: deadline + pad };
  }
  function typedLock() {
    var w = typedWindow();
    if (!w) return null;
    if (w.unlock == null) return S.lockTypedIdle;
    if (serverNow() < w.unlock) return fmt(S.lockTyped, { t: hms(w.unlock), p: rule().latePaddingMs / 1000 });
    return null;
  }

  /* --------------------------------------------- dialog ba tầng -- */
  /* normal: Esc + bấm nền = Quay lại, phím Y/N, không lý do (trừ khi o.reason).
     score: lý do bắt buộc, Esc đóng không lưu, bấm nền không đóng, phím Y/N.
     destructive: lý do bắt buộc, không Esc, không bấm nền, không phím tắt. */
  var TIER_TAG = { normal: [S.tierNormal, "info-circle"], score: [S.tierScore, "edit"], destructive: [S.tierDestructive, "warning"] };
  function openDialog(tier, o) {
    var withReason = tier !== "normal" || !!o.reason;
    var opts = { title: o.title, body: o.body, okText: o.okText, danger: !!o.danger, width: o.width };
    if (withReason) {
      opts.label = o.reason && o.reason.label || VI.confirm.reasonLabel;
      opts.placeholder = o.reason && o.reason.placeholder;
      opts.required = true;
      opts.multiline = tier === "destructive";
    }
    if (tier === "destructive") opts.escClose = false;
    var p = withReason ? KD.prompt(opts) : KD.confirm(opts);
    var all = doc.querySelectorAll("dialog.kd-dialog");
    var dlg = all[all.length - 1];
    if (dlg) decorateDialog(dlg, tier, o);
    return p;
  }
  function decorateDialog(dlg, tier, o) {
    dlg.dataset.tier = tier;
    var body = dlg.querySelector(".ant-modal-body") || dlg.querySelector(".kd-dialog__body");
    if (body) {
      var tag = doc.createElement("div");
      tag.className = "cs-tier";
      tag.innerHTML = KD.icon(TIER_TAG[tier][1]) + "<span>" + esc(TIER_TAG[tier][0]) + "</span>";
      body.insertBefore(tag, body.firstChild);
    }
    var ok = dlg.querySelector("[data-kd-ok]"), cancel = dlg.querySelector("[data-kd-cancel]");
    if (tier === "normal") dlg.addEventListener("click", function (e) { if (e.target === dlg) cancel.click(); });
    if (tier !== "destructive") {
      dlg.addEventListener("keydown", function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey || KD.isTyping(e.target)) return;
        var k = e.key.toLowerCase();
        if (k === "y") { e.preventDefault(); ok.click(); }
        else if (k === "n") { e.preventDefault(); cancel.click(); }
      });
    }
    if (o.validate) {
      /* capture: chặn trước handler OK của KD.prompt khi trường phụ chưa hợp lệ */
      dlg.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("[data-kd-ok]") && !o.validate(dlg)) { e.stopPropagation(); e.preventDefault(); }
      }, true);
    }
  }
  function nodeOf(html) { var d = doc.createElement("div"); d.innerHTML = html; return d; }
  function paras(list) { return list.filter(Boolean).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); }

  /* ======================================================== RENDER ======= */
  var NARROW = window.matchMedia ? window.matchMedia("(width < 1024px)") : null;
  function narrow() { return !!(NARROW && NARROW.matches); }
  if (NARROW && NARROW.addEventListener) NARROW.addEventListener("change", function () { render(); });
  function render() {
    if (!SC) return;
    renderBar();
    renderAlerts();
    renderClock();
    renderVerdict();
    renderCtrl();
    renderStage();
    renderQueue();
    renderScore();
    renderPanes();
    if (UI.drawer) renderDrawer();
  }

  /* Tab vùng phụ chỉ hiện dưới 1024px (console.css); trên đó ba vùng cùng hiện, tab ẩn */
  function renderPanes() {
    var el = $("#cs-panes");
    el.setAttribute("aria-label", S.panesAria);
    $("#kd-main").dataset.pane = UI.pane;
    el.innerHTML = PANES.map(function (p) {
      var on = p === UI.pane;
      return '<button type="button" role="tab" class="cs-pane-tab" data-act="pane" data-pane="' + p + '" aria-controls="cs-' + p + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '">' + esc(S.panes[p]) + "</button>";
    }).join("");
  }
  function setPane(p) {
    UI.pane = PANES.indexOf(p) >= 0 ? p : "stage";
    try { var u = new URL(location.href); u.searchParams.set("pane", UI.pane); history.replaceState(null, "", u.toString()); } catch (e) { /* bỏ qua */ }
    renderPanes();
    var t = doc.querySelector('.cs-pane-tab[data-pane="' + UI.pane + '"]'); if (t) t.focus();
  }

  function renderBar() {
    var m = SC.match;
    var st = m.status === "FINISHED" ? fmt("{s} — {r}", { s: VI.matchStatus.FINISHED, r: VI.matchClosedReason[m.closedReason] || "" }) : VI.matchStatus[m.status];
    var tone = m.status === "FINISHED" ? (m.closedReason === "bo-do" ? "err" : "ok") : m.status === "RUNNING" || m.status === "TIE_BREAK" ? "info" : null;
    var round = SC.round && !L.roundExit ? pill(SC.round.label, "accent", "play-circle") : "";
    $("#cs-bar-dyn").innerHTML =
      '<a class="' + BTN.text + ' ant-btn-icon-only" href="match-lobby.html" aria-label="' + esc(S.backAria) + '" title="' + esc(S.backAria) + '"><span class="ant-btn-icon">' + KD.icon("arrow-left") + "</span></a>" +
      '<div class="cs-bar__title"><strong class="kd-opsbar__title">' + esc(m.contestName) + "</strong>" +
      '<span class="cs-bar__sub">' + esc(S.pageTitle + " · " + fmt(S.modeLabel, { m: String(VI.answerMode[m.mode] || "").toLowerCase() })) + "</span></div>" +
      '<span class="cs-bar__sub">' + esc(S.roomCode) + ' <span class="kd-opsbar__code">' + esc(m.roomCode) + "</span></span>" +
      (m.status === "RUNNING" ? okIcon(st, tone, "play-circle") : pill(st, tone, m.status === "FINISHED" ? "lock" : "info-circle")) + round +
      '<div class="cs-bar__actions">' +
      B({ act: "drawer", icon: "user", label: S.sessionBtn, write: false, pressed: UI.drawer, data: {} }) +
      B({ act: "gate", id: "gate", icon: L.gate ? "lock" : "unlock", label: L.gate ? S.gateLocked : S.gateOpen, pressed: L.gate, closedOk: true,
        title: L.gate ? VI.actions.unlockGateAction : VI.actions.lockGateAction }) +
      "</div>";
  }

  function renderAlerts() {
    var out = [], c = L.ctl;
    if (isClosedMatch() && O.closure) {
      var cl = O.closure;
      out.push(banner("info", "lock", fmt(S.alertClosed, { reason: VI.matchClosedReason[cl.closedReason], at: hms(cl.at), by: userName(cl.by) }) +
        (cl.reason ? " " + fmt(S.alertClosedReason, { r: cl.reason }) : ""), '<a class="' + BTN.default + ' ant-btn-sm" href="results.html"><span>' + esc(S.alertClosedLink) + "</span></a>"));
    }
    if (c.pending) {
      out.push(banner("warn", "clock-circle", fmt(S.alertPending, { mc: c.mcName, at: hms(c.pending.at), holder: userName(c.holder), since: hms(c.disconnectedSince) }),
        '<a class="' + BTN.default + ' ant-btn-sm" href="mc.html?state=gianh-quyen"><span>' + esc(S.alertPendingLink) + "</span></a>"));
    } else if (!c.holder) {
      out.push(banner("warn", "warning", S.alertVacant, B({ act: "take-vacant", kind: "primary", sm: true, label: S.takeAction, write: false })));
    } else if (!c.connected && !isHolder()) {
      out.push(banner("err", "warning", fmt(S.alertHolderDown, { holder: userName(c.holder), since: hms(c.disconnectedSince) }),
        B({ act: "takeover", kind: "primary", sm: true, label: VI.actions.takeControlAction, write: false })));
    } else if (!isHolder()) {
      out.push(banner("info", "eye", fmt(S.alertNotHolder, { holder: userName(c.holder) }), ""));
    }
    if (L.paused) out.push(banner("warn", "pause-circle", S.alertPaused, B({ act: "pause", sm: true, label: S.pauseOff })));
    SC.seats.forEach(function (s) {
      if (!isOver(s.no)) return;
      out.push(banner("warn", "warning", fmt(S.alertSeatOver, { n: s.no, name: s.name, dur: dur(offlineMs(s.no)), grace: rule().disconnectGraceMs / 1000 }),
        seatDecisionBtns(s.no)));
    });
    $("#cs-alerts").innerHTML = out.join("");
  }
  function banner(tone, icon, text, extra) {
    return '<div class="kd-banner" data-tone="' + tone + '">' + KD.icon(icon) + "<span>" + esc(text) + "</span>" + (extra || "") + "</div>";
  }
  function seatDecisionBtns(no) {
    var g = rule().disconnectGraceMs / 1000;
    return B({ act: "seat-keep", data: { seat: no }, sm: true, label: S.sKeep, aria: fmt(S.sKeepAria, { n: no }), closedMsg: S.lockClosedSeat }) +
      B({ act: "seat-extend", data: { seat: no }, sm: true, label: S.sExtend, aria: fmt(S.sExtendAria, { n: no, g: g }), closedMsg: S.lockClosedSeat });
  }

  /* ---------------------------------------------------------- đồng hồ -- */
  function baseClock() {
    if (!SC.clock || L.roundExit || isClosedMatch() || L.drawn) return null;
    var c = SC.clock;
    return { key: "sc:" + loadSeq, label: null, s: { durationMs: c.durationMs, remainingMs: c.running ? Math.max(0, c.remainingMs - (Date.now() - loadedAt)) : c.remainingMs, running: c.running } };
  }
  function renderClock() {
    var el = $("#cs-clock"), spec = L.clock || baseClock(), qq = q();
    var head = S.clockHead;
    if (spec && spec.label) head += " — " + spec.label;
    else if (qq && qq.timeSeconds) head += " — " + fmt(S.clockQ, { n: qq.no, t: qq.total, s: qq.timeSeconds });
    $("#cs-clock-head").innerHTML = KD.icon("clock-circle") + "<span>" + esc(head) + "</span>";
    var key = spec ? spec.key : "none:" + loadSeq;
    if (key !== clkKey) {
      clkKey = key;
      if (!spec) {
        if (clk) clk.stop();
        el.dataset.state = "idle";
        el.style.setProperty("--kd-clock-frac", "0");
        el.querySelector("[data-clock-text]").textContent = "—";
      } else if (!clk) clk = KD.clock(el, spec.s);
      else clk.set(spec.s);
    }
    var lab;
    if (!spec) lab = S.clockNone;
    else {
      var stt = el.dataset.state;
      /* đồng hồ đang chạy tự nói lên điều đó — chỉ ghi chữ khi đứng yên */
      lab = stt === "running" ? "" : stt === "het-gio" ? S.clockTimeUp : stt === "idle" ? S.clockIdle : S.clockStopped;
    }
    $("#cs-clock-label").textContent = lab;
  }
  function clockRunning() { var el = $("#cs-clock"); return el.dataset.state === "running"; }
  function setClock(label, ms) {
    L.clock = { key: "local:" + (++L.seq), label: label, s: { durationMs: ms, remainingMs: ms, running: true } };
  }

  /* ---------------------------------------------------------- phán quyết -- */
  function renderVerdict() {
    var el = $("#cs-verdict"), ts = targets(), b = batch(), body = [];
    var head = '<div class="kd-panel__head">' + KD.icon("safety") + "<span>" + esc(S.verdictHead) + "</span></div>";
    if (isClosedMatch()) body.push(reasonLine(S.vClosedMatch, "lock"));
    else if (L.roundExit) body.push(reasonLine(S.vRoundExit));
    ts.forEach(function (t) { body.push(targetBlock(t)); });
    if (b) body.push(batchBlock(b, narrow()));
    if (!ts.length && !b && !isClosedMatch() && !L.roundExit) {
      var r = rtype(), qq = q();
      body.push(reasonLine(qq && (r === "khoi-dong" || r === "cau-phu") && SC.round.phase !== "rieng" ? S.vNoHolder : S.vNone));
    }
    if (L.steal && L.steal.open && !L.steal.holder) body.push(reasonLine(fmt(S.vStealOpen, { s: rule().stealWindowMs / 1000 }), "clock-circle"));
    else if (SC.veDich && SC.veDich.steal && SC.veDich.steal.open && !L.verdicts.steal && SC.veDich.steal.holderSeat == null) body.push(reasonLine(fmt(S.vStealOpen, { s: rule().stealWindowMs / 1000 }), "clock-circle"));
    if (activationCandidates().length) body.push(reasonLine(S.vActHint, "right"));
    el.innerHTML = head + '<div class="kd-panel__body"><div class="kd-stack">' + body.join("") + "</div></div>";
  }
  function targetBlock(t) {
    var v = verdictOf(t), lock = null;
    var head = '<div class="cs-vstatus"><strong>' + esc(t.title) + "</strong>" +
      '<span class="cs-bar__sub">' + esc(seatName(t.seat)) + "</span>" +
      (v ? pill(fmt(S.vJudged, { v: VLABEL[v] }), v === "dung" ? "ok" : v === "sai" ? "err" : null, VICON[v]) : "") + "</div>";
    /* Đã chấm thì ba nút chỉ còn là nút khoá — gọn lại thành nhãn kết quả để phần đang chờ chấm lên cao */
    if (v) return '<div class="cs-vbody" data-judged title="' + esc(S.vLockJudged) + '">' + head + "</div>";
    if (L.qClosed && t.kind !== "cnv") lock = S.vLockJudged;
    return '<div class="cs-vbody">' + head + '<div class="kd-verdict">' + t.opts.map(function (o) {
        return B({ act: "verdict", data: { key: t.key, v: o, seat: t.seat }, icon: VICON[o], label: VLABEL[o], cls: VCLS[o], lock: lock || null, pressed: v ? v === o : null,
          kind: "default" });
      }).join("") + "</div></div>";
  }
  /* inline: dưới 1024px bảng chấm (nút Đúng/Sai từng ghế) nằm ngay trong khối Phán quyết ở cột trái
     cố định — nút phán quyết không bao giờ nằm sau tab (AGENTS §5 Responsive) */
  function batchBlock(b, inline) {
    var marks = marksOf(b), n = b.seats.filter(function (no) { return marks[no]; }).length;
    var lock = b.closed ? S.lockBatchClosed : typedLock();
    var status = b.closed ? pill(S.vBatchClosed, "ok", "check-circle") : pill(fmt(S.vBatchMarked, { n: n, t: b.seats.length }), n < b.seats.length ? "warn" : "info");
    return '<div class="cs-vbody">' + (inline ? gradingView() + '<div class="cs-vstatus">' + status + "</div>"
        : '<div class="cs-vstatus"><strong>' + esc(fmt(S.vBatch, { label: b.label })) + "</strong>" + status + "</div>") +
      '<div class="cs-btns">' + (inline ? "" : B({ act: "goto-view", data: { view: "cham" }, icon: "file-search", label: S.vOpenGrading, write: false })) +
      B({ act: "close-batch", kind: "primary", icon: "check", label: S.vCloseBatch, lock: lock }) + "</div>" +
      (!b.closed && lock ? reasonLine(lock, "lock") : "") + "</div>";
  }

  /* ---------------------------------------------------------- điều khiển -- */
  function renderCtrl() {
    var el = $("#cs-ctrl"), qq = q(), ph = qPhase(), g1 = [], g2 = [], g3 = [];
    if (L.drawn) {
      g1.push(B({ act: "show-drawn", kind: "primary", icon: "eye", label: fmt(S.showDrawn, { n: L.drawn.no }) }));
    } else if (qq) {
      if (ph === "shown") g1.push(B({ act: "start-timer", kind: "primary", icon: "play-circle", label: VI.actions.startTimer }));
      if (!published()) g1.push(B({ act: "open-answer", icon: "eye", label: VI.actions.openAnswerAction }));
      if (L.voided != null && !L.qClosed && rtype() !== "vcnv") g1.push(B({ act: "close-no-act", icon: "stop", label: S.closeNoAct }));
      if ((ph === "closed" || (batch() && batch().closed)) && rtype() !== "vcnv") g1.push(B({ act: "next-q", icon: "right", label: VI.actions.nextQuestion }));
    }
    if (L.rowQ && !L.rowQ.started) g1.push(B({ act: "demo-next", data: { state: "vcnv-hang-mo" }, kind: "primary", icon: "play-circle", label: fmt(S.vcStartRow, { n: L.rowQ.row }) }));
    var g4 = [];
    if (SC.round && !L.roundExit && !isClosedMatch()) {
      g2.push(B({ act: "round-end", icon: "check-circle", label: VI.actions.endRoundEarlyAction }));
      /* hai nút hoàn nguyên tách thành nhóm riêng ở cuối, xa các nút dùng thường xuyên */
      g4.push(B({ act: "round-skip", kind: "danger", icon: "stop", label: VI.actions.skipRoundAction }));
      g4.push(B({ act: "round-rerun", kind: "danger", icon: "history", label: VI.actions.rerunRoundAction }));
    }
    g3.push(B({ act: "pause", icon: "pause-circle", label: L.paused ? S.pauseOff : S.pauseOn, pressed: L.paused }));
    g3.push('<a class="' + BTN.default + '" href="match-lobby.html"><span class="ant-btn-icon">' + KD.icon("appstore") + "</span><span>" + esc(S.toLobby) + "</span></a>");
    var html = "";
    if (g1.length) html += '<div class="cs-col"><span class="cs-group-title">' + esc(S.gQuestion) + "</span>" + g1.join("") + "</div>";
    if (g2.length) html += '<div class="cs-col"><span class="cs-group-title">' + esc(fmt(S.gRound, { label: SC.round.label })) + "</span>" + g2.join("") + "</div>";
    html += '<div class="cs-col"><span class="cs-group-title">' + esc(S.gMatch) + "</span>" + g3.join("") + "</div>";
    if (g4.length) html += '<div class="cs-col cs-col--danger"><span class="cs-group-title">' + esc(S.gRoundDanger) + "</span>" + g4.join("") + "</div>";
    el.innerHTML = '<div class="kd-panel__head">' + KD.icon("setting") + "<span>" + esc(S.ctrlHead) + '</span></div><div class="kd-panel__body">' + html + "</div>";
  }

  /* ---------------------------------------------------------- sân khấu -- */
  function renderStage() {
    var el = $("#cs-stage"), nar = narrow();
    /* dưới 1024px bảng chấm đã nằm ở cột trái (khối Phán quyết) ⇒ vùng sân khấu không lặp lại nó */
    var view = nar && UI.view === "cham" ? "cau-hoi" : UI.view;
    var views = [{ id: "cau-hoi", label: S.viewQ }].concat(nar ? [] : [{ id: "cham", label: S.viewGrade }], [{ id: "lich-su", label: S.viewHist }]);
    var head = '<div class="kd-panel__head cs-stage-head">' + KD.icon("desktop") + "<span>" + esc(S.stageHead) + "</span>" +
      seg("cs-view", views, view, S.viewAria) + "</div>";
    var body = view === "cham" ? gradingView() : view === "lich-su" ? historyView() : questionView();
    el.innerHTML = head + '<div class="kd-panel__body"><div class="cs-stack">' + body + "</div></div>";
    var vc = el.querySelector("#cs-vcnv");
    if (vc) KD.renderVcnv(vc, vcBoard(), { askingRow: askingRow() });
  }

  function recStrip() {
    var r = O.recommendation;
    if (!r || L.roundExit || isClosedMatch()) return "";
    var basis = r.basis ? r.basis.map(function (b) { return VI.seat.seat + " " + b.seat + ": " + KD.fmtScore(b.score) + (b.note ? " (" + b.note + ")" : ""); }).join(" · ") : "";
    var link = r.kind === "vong" || r.kind === "chot-tran"
      ? '<a class="' + BTN.default + ' ant-btn-sm" href="match-lobby.html?state=' + esc(SC.id) + '"><span>' + esc(S.recLink) + "</span></a>" : "";
    /* r.rule (mã GR-*, QĐ-*) là căn cứ cho người viết đặc tả — không hiện trên giao diện */
    return '<div class="cs-rec" role="note">' + KD.icon("info-circle") + "<span>" + esc(r.text) + "</span>" +
      (basis ? '<span class="cs-rec__rule">' + esc(basis) + "</span>" : "") + (link ? '<span class="cs-rec__act">' + link + "</span>" : "") + "</div>";
  }

  function questionView() {
    if (isClosedMatch()) {
      var cl = O.closure || {};
      return '<div class="kd-empty">' + '<span class="kd-empty__icon">' + KD.icon("lock") + "</span><strong>" +
        esc(fmt(S.closedTitle, { reason: VI.matchClosedReason[SC.match.closedReason] || "" })) + "</strong>" +
        (cl.reason ? "<p>" + esc(cl.reason) + "</p>" : "") +
        '<a class="' + BTN.primary + '" href="results.html"><span>' + esc(S.alertClosedLink) + "</span></a></div>";
    }
    var parts = [recStrip()];
    if (L.roundExit) {
      var x = L.roundExit;
      var msg = x.kind === "skip" ? fmt(S.exitSkip, { label: x.label }) : x.kind === "rerun" ? fmt(S.exitRerun, { label: x.label, run: x.run }) : fmt(S.exitEnd, { label: x.label });
      parts.push('<div class="kd-empty"><span class="kd-empty__icon">' + KD.icon(x.kind === "end" ? "check-circle" : "history") + "</span><strong>" + esc(msg) + "</strong>" +
        '<a class="' + BTN.primary + '" href="match-lobby.html"><span>' + esc(S.exitNext) + "</span></a></div>");
      return parts.join("");
    }
    if (!SC.round) {
      parts.push('<div class="kd-empty"><span class="kd-empty__icon">' + KD.icon("appstore") + "</span><strong>" + esc(S.idleTitle) + "</strong>" +
        '<a class="' + BTN.primary + '" href="match-lobby.html?state=' + esc(SC.id) + '"><span>' + esc(S.recLink) + "</span></a></div>");
      return parts.join("");
    }
    var t = rtype();
    if (t === "vcnv") parts.push(vcnvBox());
    if (t === "ve-dich") parts.push(vdBox());
    if (t === "cau-phu" && SC.tieBreak) parts.push(tieBox());
    if (L.drawn) parts.push('<div class="cs-box"><div class="cs-box__title">' + KD.icon("inbox") + esc(fmt(S.drawnBox, { n: L.drawn.no, t: L.drawn.total })) + "</div></div>");
    else if (L.rowQ) parts.push(qFrame(L.rowQ.q, "shown"));
    else if (q()) parts.push(qFrame(q(), qPhase()));
    return parts.join("");
  }

  function qFrame(qq, ph) {
    var ans = answerOf(qq), pub = qq === q() ? published() : false;
    var meta = ["<span>" + esc(fmt(VI.question.no, { n: qq.no, total: qq.total })) + "</span>"];
    if (qq.points) meta.push("<span>" + esc(fmt(VI.question.points, { n: qq.points })) + "</span>");
    if (qq.timeSeconds) meta.push("<span>" + esc(fmt(VI.question.time, { n: qq.timeSeconds })) + "</span>");
    meta.push(pill(S.phase[ph] || ph, ph === "open" ? "info" : ph === "closed" ? "ok" : "warn", ph === "closed" ? "check-circle" : ph === "open" ? "play-circle" : "eye"));
    var media = qq.media ? '<div class="cs-media">' + KD.icon(qq.media.type === "video" ? "video-camera" : qq.media.type === "audio" ? "audio" : "file-search") +
      "<span>" + esc(fmt(S.mediaNote, { type: S.media[qq.media.type] || qq.media.type, name: qq.media.name })) + "</span></div>" : "";
    var pubLine = "";   /* đã công bố: nhãn khung đáp án đã nói, không lặp */
    if (pub) { /* không thêm dòng */ }
    else if (activationCandidates().length && rtype() !== "vcnv") pubLine = status(S.pubPendingAct, "warn", "clock-circle");
    else if ((L.steal && L.steal.open) || (SC.veDich && SC.veDich.steal && SC.veDich.steal.open && !L.qClosed)) pubLine = status(S.pubSteal, "warn", "clock-circle");
    else if (ph === "closed") pubLine = status(S.pubVoid, "warn", "warning");
    /* tự công bố khi câu khép là mặc định — chỉ nói ra khi trận tắt cờ này */
    else if (!revealFlag()) pubLine = status(S.pubManual, "info", "info-circle");
    return '<article class="kd-qframe cs-q"><div class="kd-qframe__meta">' + meta.join("") + "</div>" +
      '<div class="kd-qframe__prompt">' + KD.md(qq.prompt) + "</div>" + media +
      '<div class="kd-qframe__answer"' + (pub ? "" : " data-private") + '><span class="kd-qframe__answer-label">' + KD.icon(pub ? "check-circle" : "lock") + " " +
      esc(pub ? S.ansPublic : S.ansPrivate) + '</span><span class="kd-qframe__answer-text">' + esc(ans || S.ansMissing) + "</span></div>" +
      (pubLine ? '<div class="cs-pub">' + pubLine + "</div>" : "") + "</article>";
  }

  function vcBoard() {
    var set = vcSet(), rows = SC.vcnv ? SC.vcnv.rows : [];
    return {
      rows: rows.map(function (r) {
        var st = L.cells[r.no], part = set ? set.rows.filter(function (x) { return x.no === r.no; })[0] : null;
        return { no: r.no, letters: r.letters, state: st, text: st === "mo" ? (r.text || (part && part.answer)) : null };
      }),
      center: { state: L.center }
    };
  }
  function vcnvBox() {
    var set = vcSet(), b = band(), mode = SC.match.mode, turn = SC.round.turnSeat;
    var liveRow = q() && q().obstacle && qPhase() !== "closed" ? q().obstacle.row : L.rowQ ? L.rowQ.row : null;
    var rows = (SC.vcnv ? SC.vcnv.rows : []).map(function (r) {
      var part = set ? set.rows.filter(function (x) { return x.no === r.no; })[0] : null;
      return cellRow(r.no, fmt(S.vcRow, { n: r.no }), part ? part.answer : "", L.cells[r.no], ["cho", "da-hoi", "mo"], liveRow === r.no);
    });
    rows.push(cellRow("center", S.vcCenter, set ? set.center.prompt : "", L.center, ["cho", "mo"], false));
    var picks = [];
    if (SC.vcnv) SC.vcnv.rows.forEach(function (r) {
      if (L.cells[r.no] !== "cho") return;
      var lock = mode !== "stage" ? S.vcPickLockMode : (q() && qPhase() !== "closed") || L.rowQ ? S.vcPickLockQ
        : pendingSignals().some(function (s) { return s.type === "chon-hang"; }) ? S.vcPickLockPending : turn == null ? S.vcPickLockTurn : null;
      picks.push(B({ act: "pick-row", data: { row: r.no }, icon: "right", label: fmt(S.vcPick, { n: r.no, s: turn || "—" }), lock: lock }));
    });
    var kw = set ? set.keyword : "";
    return '<section class="cs-box" aria-label="' + esc(VI.vcnv.obstacle) + '"><div class="cs-box__title">' + KD.icon("appstore") +
      esc(fmt(S.vcBoard, { name: set ? set.name : "" })) +
      '<span class="cs-band">' + esc(S.vcBand) + " <strong>" + b + "</strong></span></div>" +
      '<div class="cs-board"><div id="cs-vcnv"></div><ol class="cs-cells">' + rows.join("") + "</ol>" +
      (L.hint && set ? reasonLine(fmt(S.vcHintShown, { h: set.center.prompt }), "bell") : "") +
      '<p class="cs-note">' + KD.icon(L.obstaclePublished ? "unlock" : "lock") + " " + esc(fmt(S.vcKeyword, { k: kw })) + " — " +
      esc(L.obstaclePublished ? S.vcKeyShown : S.vcKeyHidden) + "</p>" +
      '<div class="cs-btns">' + picks.join("") +
      B({ act: "vc-hint", icon: "bell", label: S.vcHint, lock: L.hint ? S.vcHintAlready : null }) +
      B({ act: "vc-publish", icon: "unlock", label: S.vcPublish, lock: L.obstaclePublished ? S.vcPublishAlready : null }) +
      "</div>" +
      (L.rowQ ? reasonLine(fmt(S.vcRowShown, { row: fmt(S.vcRow, { n: L.rowQ.row }) }), "info-circle") : "") +
      "</div></section>";
  }
  function cellRow(row, name, ans, cur, opts, live) {
    return '<li data-row="' + row + '"><span class="cs-cells__name">' + esc(name) + '<span class="cs-cells__ans">' + esc(ans) + "</span></span>" +
      /* chữ trạng thái đã nằm trên nút đang bấm (aria-pressed) ⇒ ở đây chỉ còn icon */
      (row === askingRow() && cur !== "mo" ? okIcon(VI.vcnv.asking, "info", "play-circle")
        : okIcon(VC_LABEL[cur], cur === "mo" ? "ok" : cur === "da-hoi" ? "info" : null, cur === "mo" ? "check-circle" : cur === "da-hoi" ? "stop" : "clock-circle")) +
      '<span class="cs-cells__set">' + opts.map(function (s) {
        return B({ act: "cell", data: { row: row, state: s, live: live ? 1 : 0 }, sm: true, label: S.vcSetTo[s], pressed: s === cur,
          aria: fmt(S.vcStateAria, { row: name, s: S.vcSetTo[s] }) });
      }).join("") + "</span></li>";
  }

  function vdBox() {
    var vd = SC.veDich, pkg = L.pkg, locked = L.pkgLocked, star = L.star || vd.star;
    var seatUsed = !!(seatRec(vd.seat) && seatRec(vd.seat).starUsed) && !L.star;
    var steps = pkg.map(function (p, i) {
      var n = i + 1, stt = vd.step == null ? S.vdStepNext : n < vd.step ? S.vdStepDone : n === vd.step ? S.vdStepNow : S.vdStepNext;
      var tone = vd.step === n ? "info" : vd.step != null && n < vd.step ? "ok" : null;
      /* bước có Ngôi sao chỉ hiện icon sao; tên đầy đủ nằm ở nhãn cho trình đọc màn hình */
      if (!(star && star.step === n)) return pill(fmt(S.vdStep, { n: n, p: p }) + " · " + stt, tone, null);
      return '<span class="kd-pill"' + (tone ? ' data-tone="' + tone + '"' : "") + ' title="' + esc(S.vdStarSet) + '">' + KD.icon("star", { label: S.vdStarSet }) +
        esc(fmt(S.vdStep, { n: n, p: p }) + " · " + stt) + "</span>";
    }).join("");
    var toggles = !locked ? pkg.map(function (p, i) {
      var to = p === 20 ? 30 : 20;
      return B({ act: "pkg-step", data: { step: i + 1 }, sm: true, label: fmt(S.vdToggle, { n: i + 1, p: to }) });
    }).join("") : "";
    var free = pkg.map(function (p, i) { return i + 1; }).filter(function (n) { return vd.step == null || n > vd.step; });
    var starLock = star || seatUsed ? S.vdStarLock : !free.length ? S.vdStarNoStep : null;
    var stealLine = "";
    var st = L.steal || (vd.steal ? { open: vd.steal.open, holder: vd.steal.holderSeat } : null);
    if (st) stealLine = reasonLine(st.open ? (st.holder ? S.vdStealOpen + " · " + fmt(S.vdStealHolder, { n: st.holder }) : S.vdStealOpen)
      : S.vdStealClosed + (st.holder ? " · " + fmt(S.vdStealHolder, { n: st.holder }) : " · " + S.vdStealNone), "clock-circle");
    return '<section class="cs-box"><div class="cs-box__title">' + KD.icon("trophy") + esc(fmt(S.vdTitle, { n: vd.seat })) +
      (locked ? okIcon(S.vdLocked, null, "lock") : "") + "</div>" +
      '<div class="cs-marks">' + steps + "</div>" +
      (toggles ? '<div class="cs-marks">' + toggles + "</div>" : "") +
      '<div class="cs-btns">' + B({ act: "vd-star", icon: "star", label: S.vdStar, lock: starLock }) +
      (!locked ? B({ act: "vd-lock", kind: "primary", icon: "lock", label: S.vdLockPkg }) : "") + "</div>" + stealLine + "</section>";
  }
  function tieBox() {
    var tb = SC.tieBreak;
    var list = tb.seats.map(function (n) { return seatLabel(n); }).join(" · ");
    return '<section class="cs-box"><div class="cs-box__title">' + KD.icon("team") + esc(S.tbTitle) + "</div>" +
      '<p class="cs-note">' + esc(fmt(S.tbSeats, { list: list })) + "</p>" +
      (tb.resolved ? reasonLine(fmt(S.tbResolved, { n: tb.resolved.winnerSeat, m: S.tbMethod[tb.resolved.method] || tb.resolved.method }), "trophy") : "") + "</section>";
  }

  /* ---------------------------------------------------------- màn chấm -- */
  function norm(c) {
    c = c.toLowerCase();
    if (/\s/.test(c)) return " ";
    if (UI.strip) c = c.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
    return c;
  }
  /* Tô ký tự khác bằng khoảng cách Levenshtein + dò ngược. CHỈ để hiển thị:
     không đường nào dùng kết quả này để chấm (AGENTS §3 Mô hình ADVISORY). */
  function diffHtml(text, answer) {
    var a = Array.from(String(text || "").trim()), b = Array.from(String(answer || "").trim());
    var na = a.map(norm), nb = b.map(norm), n = a.length, m = b.length, i, j;
    var d = [];
    for (i = 0; i <= n; i++) { d[i] = [i]; }
    for (j = 1; j <= m; j++) d[0][j] = j;
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (na[i - 1] === nb[j - 1] ? 0 : 1));
    }
    var out = [];
    i = n; j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && na[i - 1] === nb[j - 1] && d[i][j] === d[i - 1][j - 1]) { out.unshift(esc(a[i - 1])); i--; j--; }
      else if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + 1) { out.unshift('<mark class="cs-diff">' + esc(a[i - 1]) + "</mark>"); i--; j--; }
      else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { out.unshift('<mark class="cs-diff">' + esc(a[i - 1]) + "</mark>"); i--; }
      else { out.unshift('<span class="cs-miss" aria-hidden="true">‸</span>'); j--; }
    }
    return out.join("");
  }
  function gradingView() {
    var b = batch();
    if (!b) {
      var t = rtype(), spoken = q() && (t === "khoi-dong" || t === "ve-dich" || t === "cau-phu") && SC.match.mode === "stage";
      return '<div class="kd-empty"><span class="kd-empty__icon">' + KD.icon("file-search") + "</span><strong>" + esc(S.gNoTyped) + "</strong>" +
        "<p>" + esc(spoken ? S.gSpoken : S.gNoTypedBody) + "</p>" +
        (spoken ? '<p class="cs-ans-list"><span>' + esc(S.gAnswer) + ":</span> <strong>" + esc(answerOf(q()) || S.ansMissing) + "</strong></p>" : "") +
        B({ act: "goto-view", data: { view: "cau-hoi" }, kind: "primary", label: S.gBack, write: false }) + "</div>";
    }
    var subs = O.submissions || [], marks = marksOf(b), lock = b.closed ? S.lockBatchClosed : typedLock();
    var durMs = SC.clock ? SC.clock.durationMs : 0;
    var head = '<div class="cs-box"><div class="cs-box__title">' + esc(fmt(S.vBatch, { label: b.label })) +
      (b.closed ? pill(S.vBatchClosed, "ok", "check-circle") : "") + "</div>" +
      '<div class="cs-ans-list"><span>' + esc(S.gAnswer) + ':</span> <strong class="kd-num">' + esc(b.answer || S.ansMissing) + "</strong>" +
      '<button type="button" class="ant-switch' + (UI.strip ? " ant-switch-checked" : "") + '" role="switch" aria-checked="' + UI.strip + '" data-act="strip" id="cs-strip"><div class="ant-switch-handle"></div><span class="ant-switch-inner"><span class="ant-switch-inner-checked">' +
      KD.icon("check") + '</span><span class="ant-switch-inner-unchecked"></span></span></button><label for="cs-strip" class="cs-switch">' + esc(S.gStrip) + "</label></div>" +
      '<p class="cs-note">' + esc(S.gDiffLegend) + "</p>" +
      (!b.closed && lock ? reasonLine(lock, "lock") : "") + (b.judged && !L.batchClosed ? reasonLine(S.gJudgedFrom, "history") : "") + "</div>";
    var cards = b.seats.map(function (no) {
      var mine = subs.filter(function (s) { return s.seat === no; });
      var rec = mine.filter(function (s) { return s.recorded; })[0];
      var late = mine.filter(function (s) { return s.outcome === "qua-han"; });
      var mk = marks[no];
      var parts = [];
      if (rec) parts.push(subBox(no, rec, subs.indexOf(rec), false, OPT2, mk, lock, b));
      late.forEach(function (s) { parts.push(subBox(no, s, subs.indexOf(s), true, rec ? OPT2 : OPT3, mk, lock, b, durMs)); });
      if (!rec && !late.length) {
        parts.push('<div class="cs-sub"><span class="cs-sub__text">' + esc(S.gNoAnswer) + '</span><span class="cs-sub__meta">' + esc(S.gNoAnswerNote) + "</span>" +
          '<span class="cs-sub__act">' + markBtns(no, -2, OPT2, mk, lock) + "</span></div>");
      }
      var hist = mine.length ? '<details class="cs-hist"><summary>' + esc(fmt(S.gHistory, { n: mine.length })) + "</summary><ol>" +
        mine.map(function (s) {
          return "<li" + (s.outcome !== "ghi-nhan" ? " data-late" : "") + '><span class="kd-num">' + esc(secs(s.tMs)) + "</span> · «" + esc(s.text) + "» · " + esc(S.gOutcome[s.outcome]) + "</li>";
        }).join("") + "</ol></details>" : "";
      var jd = b.judged && b.judged[no] && !L.batchClosed ? pill(signed(b.judged[no].d), b.judged[no].d > 0 ? "ok" : null) : "";
      return '<section class="cs-gcard" aria-label="' + esc(seatLabel(no)) + '"><div class="cs-gcard__head"><span class="kd-mark" data-mark="' + (((no - 1) % 4) + 1) + '" aria-hidden="true"></span>' +
        esc(seatLabel(no)) + jd + (mk ? "" : pill(S.gUnmarked, "warn")) + "</div>" +
        parts.join("") + hist + "</section>";
    });
    var elim = SC.seats.filter(function (s) { return b.t === "vcnv" && L.eliminated[s.no] && s.status !== "forfeit"; }).map(function (s) {
      return '<section class="cs-gcard"><div class="cs-gcard__head">' + esc(seatLabel(s.no)) + "</div>" + reasonLine(S.gEliminated, "close") + "</section>";
    });
    var rank = "";
    if (b.t === "tang-toc") {
      var ok = ttOrder(b, marks);
      rank = '<div class="cs-box"><div class="cs-box__title">' + KD.icon("bar-chart") + esc(S.gRankTitle) + "</div>" +
        (ok.length ? '<ol class="cs-dlg-list">' + ok.map(function (r) { return "<li>" + esc(seatLabel(r.no)) + " · " + esc(isFinite(r.t) ? secs(r.t) : S.gNoSubRank) + "</li>"; }).join("") + "</ol>" +
          (ttOverride() ? reasonLine(fmt(S.gReordered, { reason: ttOverride().reason }), "edit") : "") +
          (ok.length > 1 && !b.closed ? '<div class="cs-btns">' + B({ act: "tt-reorder", icon: "edit", label: S.gReorder }) + "</div>" : "")
          : '<p class="cs-note">' + esc(S.gRankNone) + "</p>") + "</div>";
    }
    return head + '<div class="cs-ggrid">' + cards.concat(elim).join("") + "</div>" + rank;
  }
  /* Thứ tự Tăng tốc (GR-015): bài Đúng xếp theo mốc xếp hạng của bài cuối — gửi lại y hệt giữ mốc
     cũ (rankTMs). Cùng mốc ⇒ cùng bậc (GR-014: 40 · 40 · 20). Ghế chấm Đúng mà không có bài
     đứng cuối. Admin đổi được thứ tự kèm lý do; khi đó hạng tay thay mốc. Màn chấm và cú chốt
     câu dùng chung. */
  function ttOverride() { var qq = q(); return qq && L.ttOverride && L.ttOverride.q === qq.id ? L.ttOverride : null; }
  function ttOrder(b, marks) {
    var subs = O.submissions || [], ov = ttOverride();
    return b.seats.filter(function (no) { return marks[no] && marks[no].v === "dung"; }).map(function (no) {
      var mk = marks[no], s = mk.idx >= 0 ? subs[mk.idx] : mk.idx === -2 ? null : subs.filter(function (x) { return x.seat === no && x.recorded; })[0];
      var t = s ? (s.rankTMs != null ? s.rankTMs : s.tMs) : Infinity;
      return { no: no, t: t, key: ov && ov.pos[no] != null ? ov.pos[no] : (ov ? 99 : t) };
    }).sort(function (x, y) { return x.key - y.key || x.no - y.no; });
  }
  function ttReorder() {
    var b = batch(), order = ttOrder(b, marksOf(b)), pick = {};
    order.forEach(function (r, i) { pick[r.no] = i + 1; });
    var opts = function (cur) { return order.map(function (r, i) { return '<option value="' + (i + 1) + '"' + (cur === i + 1 ? " selected" : "") + ">" + esc(fmt(S.gReorderPos, { n: i + 1 })) + "</option>"; }).join(""); };
    var node = nodeOf(paras([S.gReorderBody]) + '<div class="kd-stack kd-stack--tight">' + order.map(function (r) {
      return '<label class="kd-row kd-row--between"><span>' + esc(seatLabel(r.no)) + " · " + esc(isFinite(r.t) ? secs(r.t) : S.gNoSubRank) + "</span>" +
        '<select class="ant-select" data-seat="' + r.no + '">' + opts(pick[r.no]) + "</select></label>";
    }).join("") + "</div>");
    node.addEventListener("change", function (e) { if (e.target.dataset.seat) pick[+e.target.dataset.seat] = +e.target.value; });
    openDialog("score", { title: S.gReorderTitle, okText: S.gReorderOk, body: node, reason: { label: S.gReorderReason } }).then(function (reason) {
      if (reason == null) return;
      L.ttOverride = { q: q().id, pos: pick, reason: reason };
      KD.toast(S.gReorderDone, "success");
      render();
    });
  }
  function ttDeltas(order) {
    var scale = rule().tangTocScale, d = {};
    order.forEach(function (r, i) {
      var tier = order.findIndex(function (x) { return x.key === r.key; });
      d[r.no] = scale[tier] || 0;
    });
    return d;
  }
  function subBox(no, s, idx, late, opts, mk, lock, b, durMs) {
    var meta = [esc(fmt(S.gSentAt, { s: secs(s.tMs) }))];
    if (late) meta.unshift(pill(fmt(S.gLate, { s: secs(s.tMs - durMs), p: rule().latePaddingMs / 1000 }), "err", "warning"));
    /* gửi lại y hệt thì thứ hạng giữ mốc lần gửi đầu — chỉ nói ra khi hai mốc khác nhau */
    if (!late && b.t === "tang-toc" && s.rankTMs != null && s.rankTMs !== s.tMs) meta.push(esc(fmt(S.gRankAt, { s: secs(s.rankTMs) })));
    return '<div class="cs-sub"' + (late ? " data-late" : "") + '><span class="cs-sub__text">' + diffHtml(s.text, b.answer) + "</span>" +
      '<span class="cs-sub__meta">' + meta.join(" · ") + "</span>" +
      '<span class="cs-sub__act">' + markBtns(no, late ? idx : -1, opts, mk, lock) + "</span></div>";
  }
  function markBtns(no, idx, opts, mk, lock) {
    return opts.map(function (v) {
      var on = !!(mk && mk.v === v && mk.idx === idx);
      return B({ act: "mark", data: { seat: no, v: v, idx: idx }, sm: true, icon: VICON[v], label: VLABEL[v], cls: MARK_CLS[v], pressed: on, lock: lock,
        aria: fmt(S.gMarkAria, { v: VLABEL[v], n: no }) });
    }).join("");
  }

  /* --------------------------------------------- lịch sử event điểm -- */
  function historyView() {
    var evs = allEvents().slice().reverse(), per = 10;
    if (!evs.length) return '<div class="kd-empty"><span class="kd-empty__icon">' + KD.icon("history") + "</span><strong>" + esc(S.hEmpty) + "</strong>" +
      B({ act: "goto-view", data: { view: "cau-hoi" }, kind: "primary", label: S.gBack, write: false }) + "</div>";
    var pages = Math.ceil(evs.length / per);
    if (UI.evPage > pages) UI.evPage = pages;
    var reverted = {}, byId = {};
    evs.forEach(function (e) { byId[e.id] = e; if (e.kind === "REVERT" && e.revertOf) reverted[e.revertOf] = true; });
    var rows = evs.slice((UI.evPage - 1) * per, UI.evPage * per).map(function (e) {
      var deltas = Object.keys(e.deltas);
      var dl = deltas.length ? deltas.map(function (no) { var v = e.deltas[no]; return pill(VI.seat.seat + " " + no + " " + signed(v), v > 0 ? "ok" : v < 0 ? "err" : null); }).join("")
        : pill(e.tieBreak ? fmt(S.hTie, { n: e.tieBreak.winnerSeat }) : S.hNoDelta, e.tieBreak ? "accent" : null);
      var sub = [];
      if (e.reason) sub.push(e.reason);
      var orig = e.revertOf ? byId[e.revertOf] : null;
      if (orig) sub.push(fmt(S.hRevertOf, { t: hms(orig.at) }));
      /* Dòng hoàn nguyên đọc theo nhãn của dòng gốc — mã event không hiện trên giao diện */
      var label = orig ? fmt(orig.tieBreak ? VI.actions.undoLabel : S.hRevertLabel, { label: orig.label }) : e.label;
      /* Phân định không có điểm để đảo ⇒ nhãn «đã gỡ»; cùng kiểu đánh dấu với dòng đã hoàn nguyên */
      var mark = reverted[e.id] ? " " + pill(e.tieBreak ? S.hUndone : S.hReverted, "warn", "history") : "";
      return "<tr" + (e.kind === "REVERT" ? ' class="cs-revert"' : "") + ">" +
        '<td data-label="' + esc(S.hColAt) + '"><span class="kd-num">' + esc(hms(e.at)) + "</span></td>" +
        '<td data-label="' + esc(S.hColRound) + '">' + esc(e.round ? VI.rounds[e.round] || e.round : S.hOutside) + (e.run > 1 ? '<span class="cs-ev-sub">' + esc(fmt(S.hRun, { n: e.run })) + "</span>" : "") + "</td>" +
        '<td data-label="' + esc(S.hColWhat) + '">' + (e.kind === "REVERT" ? KD.icon("history") + " " : "") + esc(label) +
        mark + (sub.length ? '<span class="cs-ev-sub">' + esc(sub.join(" · ")) + "</span>" : "") + "</td>" +
        '<td data-label="' + esc(S.hColDelta) + '"><span class="cs-deltas">' + dl + "</span></td>" +
        '<td data-label="' + esc(S.hColBy) + '">' + esc(userName(e.by)) + "</td></tr>";
    }).join("");
    return '<table class="cs-evtable" aria-label="' + esc(S.viewHist) + '"><thead><tr><th scope="col">' + esc(S.hColAt) + '</th><th scope="col">' + esc(S.hColRound) + '</th><th scope="col">' + esc(S.hColWhat) +
      '</th><th scope="col">' + esc(S.hColDelta) + '</th><th scope="col">' + esc(S.hColBy) + "</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      pager("ev", UI.evPage, evs.length, per);
  }

  /* ---------------------------------------------------------- hàng đợi -- */
  /* Kích hoạt tay mở sau Huỷ kết quả; ở VCNV gắn với tín hiệu Mở CNV, không với câu hàng ngang */
  function actOpen() { return L.voided != null && (rtype() === "vcnv" || !L.qClosed); }
  function activationCandidates() {
    if (!actOpen() || L.activated) return [];
    var t = rtype(), qq = q(), list = [];
    if (t === "vcnv") {
      list = pendingSignals().filter(function (s) { return s.type === "mo-cnv"; }).map(function (s) { return { seat: s.seat, at: s.at, id: s.id }; });
    } else if (qq) {
      list = activeSignals().filter(function (s) { return s.outcome === "tro" && s.target === qq.id && !L.processed[s.id]; })
        .map(function (s) { return { seat: s.seat, at: s.at, id: s.id }; });
      if (list.every(function (c) { return c.seat !== L.voided; })) list.push({ seat: L.voided, at: null, id: "", voided: true });
    }
    return list.filter(function (c) { return !L.disabled[c.seat] && !L.eliminated[c.seat] && seatRec(c.seat) && seatRec(c.seat).status !== "forfeit"; });
  }
  function renderQueue() {
    var el = $("#cs-queue"), act = activeSignals(), pend = pendingSignals();
    el.toggleAttribute("data-attention", pend.length > 0 || activationCandidates().length > 0);
    var head = '<div class="kd-panel__head">' + KD.icon("bell") + "<span>" + esc(S.queueHead) + "</span>" +
      (pend.length ? pill(fmt(S.qPendingBadge, { n: pend.length }), "warn", "exclamation-circle") : "") + "</div>";
    var body = [seg("cs-qview", [{ id: "active", label: S.qActive }, { id: "history", label: S.qHistory }], UI.qview, S.qAria)];
    var cands = activationCandidates();
    if (actOpen() && (cands.length || L.activated)) body.push(activationBox(cands));
    if (UI.qview === "history") {
      var hist = historySignals(), per = 8, pages = Math.max(1, Math.ceil(hist.length / per));
      if (UI.histPage > pages) UI.histPage = pages;
      body.push(hist.length ? '<ol class="kd-queue">' + hist.slice((UI.histPage - 1) * per, UI.histPage * per).map(function (s) { return sigItem(s, false); }).join("") + "</ol>" + pager("hist", UI.histPage, hist.length, per)
        : '<div class="kd-empty"><span class="kd-empty__icon">' + KD.icon("inbox") + "</span><strong>" + esc(S.qHistEmpty) + "</strong>" +
          B({ act: "goto-qview", data: { qview: "active" }, label: S.qActive, write: false }) + "</div>");
    } else {
      var firstPending = pend[0] ? pend[0].id : null;
      body.push(act.length ? '<ol class="kd-queue">' + act.map(function (s) { return sigItem(s, true, firstPending); }).join("") + "</ol>"
        : '<div class="kd-empty"><span class="kd-empty__icon">' + KD.icon("inbox") + "</span><strong>" + esc(S.qEmpty) + "</strong>" +
          B({ act: "goto-qview", data: { qview: "history" }, label: S.qHistory, write: false }) + "</div>");
    }
    el.innerHTML = head + '<div class="kd-panel__body cs-queue-body">' + body.join("") + "</div>";
  }
  function sigItem(s, actionable, firstPending) {
    var tone = s.outcome === "thuc-thi" ? "ok" : s.outcome === "bi-tu-choi" ? "err" : s.outcome === "cho-duyet" ? "warn" : null;
    var ic = s.outcome === "thuc-thi" ? "check-circle" : s.outcome === "bi-tu-choi" ? "close-circle" : s.outcome === "cho-duyet" ? "clock-circle" : "stop";
    var what = S.qType[s.type] + (s.row ? " " + fmt(S.qRow, { n: s.row }) : "") + (s.by === "admin" ? " (" + S.qByAdmin + ")" : "");
    var actions = "";
    if (actionable && s.outcome === "cho-duyet") {
      var fifo = s.id !== firstPending ? S.qFifo : null;
      actions = '<div class="kd-queue__actions">' +
        B({ act: "q-reject", data: { id: s.id }, sm: true, icon: "close", label: S.qReject, lock: fifo }) +
        B({ act: "q-approve", data: { id: s.id }, sm: true, kind: "primary", icon: "check", lock: fifo,
          label: s.type === "chon-hang" ? VI.actions.approveRowAction : VI.actions.approveObstacleAction }) + "</div>";
    }
    var note = [];
    if (s.verdict) note.push(fmt(S.qVerdict, { v: VLABEL[s.verdict] }));
    if (s.note) note.push(s.note);
    /* đang hoạt động thì đích luôn là câu đang xét ⇒ không lặp; lịch sử thì ghi câu cho dễ đối chiếu */
    var where = actionable ? "" : sigTarget(s);
    return "<li" + (s.outcome === "cho-duyet" ? " data-pending" : "") + (s.outcome === "tro" ? " data-muted" : "") + ">" +
      '<span class="kd-mark" data-mark="' + (((s.seat - 1) % 4) + 1) + '" aria-hidden="true"></span>' +
      '<span class="cs-qtext"><strong>' + esc(VI.seat.seat + " " + s.seat + " · " + what) + '</strong><span class="kd-queue__time">' + esc(sigOrder(s) + (where ? " · " + where : "")) + "</span></span>" +
      (s.outcome === "thuc-thi" || (actions && s.outcome === "cho-duyet") ? okIcon(S.qOutcome[s.outcome], tone, ic) : '<span class="cs-qstate">' + status(S.qOutcome[s.outcome] || s.outcome, tone, ic) + "</span>") +
      (note.length ? '<span class="cs-qnote">' + esc(note.join(" · ")) + "</span>" : "") + actions + "</li>";
  }
  /* Thứ tự bấm của các cú đua tốc độ (chuông, cướp quyền) trong cùng một câu: người đầu
     hiện giờ bấm, người sau hiện chênh lệch so với người đầu — admin cần biết ai trước và
     trước bao lâu, không cần mốc mili-giây thô. Tín hiệu chặn (chọn hàng, mở CNV) chỉ hiện giờ. */
  var RACE = { chuong: true, cuop: true };
  function sigOrder(s) {
    if (!RACE[s.type]) return hms(s.at);
    var group = O.queue.history.filter(function (x) { return x.target === s.target && x.type === s.type; })
      .sort(function (a, b) { return Date.parse(a.at) - Date.parse(b.at); });
    var i = group.map(function (x) { return x.id; }).indexOf(s.id);
    if (group.length < 2 || i < 0) return hms(s.at);
    if (i === 0) return fmt(S.qFirst, { t: hms(s.at) });
    return fmt(S.qLater, { n: i + 1, gap: gapText(Date.parse(s.at) - Date.parse(group[0].at)) });
  }
  function gapText(ms) {
    var s = ms / 1000;
    if (s < 60) return fmt(S.qGapS, { s: s.toFixed(s < 10 ? 2 : 1).replace(".", ",") });
    return fmt(S.qGapM, { m: Math.floor(s / 60), s: Math.round(s % 60) });
  }
  /* Đích ghi bằng mã câu (KD-0010) thì đọc ra tên câu theo nhãn event điểm; mã không hiện */
  function sigTarget(s) {
    if (!/^[A-Za-z]{2,}-\d+$/.test(s.target)) return s.target;
    var qq = q();
    if (qq && qq.id === s.target) return fmt(VI.question.no, { n: qq.no, total: qq.total });
    var e = allEvents().filter(function (x) { return x.questionId === s.target && x.label; })[0];
    return e ? e.label.replace(/ — .*$/, "").replace(/ \(.*$/, "").replace(/ · ghế \d+.*$/, "") : "";
  }
  function sigById(id) { return id ? O.queue.history.filter(function (x) { return x.id === id; })[0] : null; }
  function activationBox(cands) {
    if (L.activated) return '<div class="cs-box cs-activate"><div class="cs-box__title">' + KD.icon("info-circle") + esc(S.actTitle) + "</div>" + reasonLine(S.actUsed) + "</div>";
    var rec = cands.filter(function (c) { return !c.voided; })[0] || cands[0];
    return '<div class="cs-box cs-activate" role="group" aria-label="' + esc(S.actTitle) + '"><div class="cs-box__title">' + KD.icon("exclamation-circle") + esc(S.actTitle) + "</div>" +
      "<ol>" + cands.map(function (c) {
        var sg = sigById(c.id);
        return "<li><span>" + esc(seatLabel(c.seat)) + (sg ? " · " + esc(sigOrder(sg)) : "") +
          (c.voided ? " · " + esc(S.actVoided) : "") + (c === rec ? " " + pill(S.actRec, "info", "check") : "") + "</span>" +
          B({ act: "activate", data: { seat: c.seat, id: c.id }, sm: true, kind: c === rec ? "primary" : "default", label: fmt(S.actBtn, { n: c.seat }) }) + "</li>";
      }).join("") + "</ol></div>";
  }

  /* ---------------------------------------------------------- bảng điểm -- */
  function renderScore() {
    var el = $("#cs-score");
    el.innerHTML = '<div class="kd-panel__head">' + KD.icon("team") + "<span>" + esc(S.scoreHead) + "</span></div>" +
      '<div class="kd-panel__body cs-score-body"><ol class="kd-scoreboard" id="cs-board"></ol></div>';
    var list = $("#cs-board");
    KD.renderScoreboard(list, seatsView(), { variant: "compact" });
    list.querySelectorAll(".kd-seat").forEach(function (li) {
      var no = +li.dataset.seat, s = seatRec(no), c = conn(no);
      if (isOver(no)) li.setAttribute("data-over", "");
      if (!s) return;
      if (s.status === "forfeit") return;   /* thẻ ghế đã có nhãn «Ghế bỏ thi»; ghế này không có thao tác */
      var off = c && c.connection === "mat-ket-noi";
      /* thẻ ghế đã có cờ «Mất kết nối» ⇒ ở đây chỉ còn thời lượng; nút Giữ / Gia hạn nằm ở dải cảnh báo đầu trang */
      var st = off ? status(fmt(S.sOffline, { d: dur(offlineMs(no)) }), "warn", "clock-circle").replace('class="kd-status"', 'class="kd-status" title="' + esc(S.sOfflineTitle) + '" data-offline="' + no + '"')
        : okIcon(S.sOnline, "ok", "check-circle");
      var extra = "";
      if (off && isOver(no)) extra = pill(fmt(S.sOver, { g: rule().disconnectGraceMs / 1000 }), "warn", "exclamation-circle");
      else if (off && L.seatKeep[no]) extra = pill(S.sKept, "info");
      var dis = !!L.disabled[no];
      li.insertAdjacentHTML("beforeend", '<div class="cs-seatops">' + st + extra + '<span class="cs-seatops__btns">' +
        B({ act: "adjust", data: { seat: no }, sm: true, icon: "edit", label: S.sAdjust, aria: fmt(S.sAdjustAria, { n: no }), closedMsg: S.lockClosedScore }) +
        B({ act: "seat-toggle", data: { seat: no }, sm: true, kind: dis ? "default" : "danger", icon: dis ? "check-circle" : "block",
          label: dis ? S.sEnable : S.sDisable, aria: fmt(dis ? S.sEnableAria : S.sDisableAria, { n: no }), closedMsg: S.lockClosedSeat }) + "</span></div>");
    });
  }

  /* ---------------------------------------------------------- ngăn kéo -- */
  function renderDrawer() {
    var el = $("#cs-drawer"), c = L.ctl;
    var hist = c.takeovers.length ? '<ol class="cs-dlg-list">' + c.takeovers.map(function (k) {
      return "<li>" + esc(fmt(S.dTakeover, { by: userName(k.by), at: hms(k.at), status: k.status === "cho-mc-duyet" ? S.tkPending : fmt(S.tkApproved, { mc: userName(k.approver), t: hms(k.decidedAt) }) })) + "</li>";
    }).join("") + "</ol>" : '<p class="cs-note">' + esc(S.dNoHistory) + "</p>";
    el.innerHTML = '<div class="cs-drawer__head"><h2 id="cs-drawer-title">' + esc(S.drawerTitle) + "</h2>" +
      B({ act: "drawer-close", icon: "close", aria: S.drawerClose, kind: "text", write: false }) + "</div>" +
      '<dl class="cs-facts"><dt>' + esc(S.dHolder) + "</dt><dd>" + esc(userName(c.holder)) + "</dd>" +
      "<dt>" + esc(S.dSince) + "</dt><dd>" + esc(c.holder && c.since ? hms(c.since) : "—") + "</dd>" +
      "<dt>" + esc(S.dConn) + "</dt><dd>" + (c.holder ? (c.connected ? okIcon(S.dConnOk, "ok", "check-circle") : status(fmt(S.dConnDown, { t: hms(c.disconnectedSince) }), "err", "warning")) : "—") + "</dd>" +
      "<dt>" + esc(S.dMc) + "</dt><dd>" + esc(c.mcName) + "</dd></dl>" +
      '<div class="cs-group-title">' + esc(S.dHistory) + "</div>" + hist;
  }
  function setDrawer(open) {
    UI.drawer = open;
    var el = $("#cs-drawer");
    el.hidden = !open;
    if (open) { renderDrawer(); var b = el.querySelector("[data-act=drawer-close]"); if (b) b.focus(); }
    renderBar();
    if (!open) { var t = doc.querySelector("[data-act=drawer]"); if (t) t.focus(); }
  }

  /* =========================================================== HÀNH ĐỘNG == */
  function runAsync(btn, loading, success, fn) {
    return KD.mockAsync({ btn: btn, loading: loading, success: success }).then(function (ok) { if (ok && fn) { fn(); render(); } return ok; });
  }
  function closeQuestion(autoPublish) {
    L.qClosed = true;
    if (autoPublish && revealFlag() && L.published == null) L.published = true;
  }

  var ACT = {
    "drawer": function () { setDrawer(!UI.drawer); },
    "drawer-close": function () { setDrawer(false); },
    "goto-view": function (b, d) { setView(d.view); },
    "pane": function (b, d) { setPane(d.pane); },
    "goto-qview": function (b, d) { UI.qview = d.qview; renderQueue(); },
    "strip": function () { UI.strip = !UI.strip; renderStage(); renderVerdict(); var s = $("#cs-strip"); if (s) s.focus(); },
    "page": function (b, d) {
      if (d.pager === "ev") UI.evPage += +d.dir; else UI.histPage += +d.dir;
      if (d.pager === "ev") renderStage(); else renderQueue();
    },
    "retry": function () { if (demo) demo.set(lastGood || "lobby"); },

    "gate": function (b) {
      var to = !L.gate;
      runAsync(b, to ? S.gateLocking : S.gateOpening, to ? S.gateLockedDone : S.gateOpenDone, function () { L.gate = to; })
        .then(function () { var g = $("#gate"); if (g) g.focus(); });
    },
    "pause": function (b) {
      if (!L.paused && clockRunning()) { KD.toast(S.pauseClockRunning, "warning"); return; }
      var to = !L.paused;
      runAsync(b, S.pauseSending, to ? S.pauseOnDone : S.pauseOffDone, function () { L.paused = to; });
    },
    "takeover": function (b) {
      var c = L.ctl;
      openDialog("normal", { title: S.takeoverTitle, okText: VI.actions.takeControlAction,
        body: fmt(S.takeoverBody, { holder: userName(c.holder), since: hms(c.disconnectedSince), mc: c.mcName }) }).then(function (ok) {
        if (!ok) return;
        runAsync(b, S.takeoverSending, S.takeoverSent, function () {
          var k = { id: "tk-local", by: c.me, at: iso(serverNow()), approver: { name: c.mcName }, status: "cho-mc-duyet", decidedAt: null };
          c.pending = k; c.takeovers.push(k);
        });
      });
    },
    "take-vacant": function (b) {
      runAsync(b, S.takeVacantSending, S.takeVacantDone, function () {
        var c = L.ctl;
        c.holder = c.me; c.since = iso(serverNow()); c.connected = true; c.disconnectedSince = null;
      });
    },

    "start-timer": function (b) {
      if (L.paused) { KD.toast(S.startPaused, "warning"); return; }
      if (qPhase() !== "shown") { KD.toast(S.startNotShown, "warning"); return; }
      var qq = q();
      runAsync(b, S.startSending, S.startDone, function () {
        L.timerStarted = true;
        setClock(null, qq.timeSeconds * 1000);
        later(function () {
          if (L.qClosed || L.verdicts.main || (SC.buzzer && SC.buzzer.holderSeat)) return;
          closeQuestion(true);
          KD.toast(S.vNoBuzzEnd, "info");
          render();
        }, qq.timeSeconds * 1000);
      });
    },
    "open-answer": function (b) {
      if (published()) { KD.toast(S.openAnsAlready, "info"); return; }
      var qq = q(), ans = answerOf(qq) || S.ansMissing;
      var stealOpen = (L.steal && L.steal.open) || (SC.veDich && SC.veDich.steal && SC.veDich.steal.open && !L.qClosed);
      var body = paras([fmt(S.openAnsBody, { a: ans }), qPhase() !== "closed" ? S.openAnsEarly : null, stealOpen ? S.openAnsSteal : null]);
      openDialog("normal", { title: S.openAnsTitle, okText: VI.actions.openAnswerAction, body: nodeOf(body) }).then(function (ok) {
        if (ok) runAsync(b, VI.toast.processing, S.openAnsDone, function () { L.published = true; });
      });
    },
    "next-q": function (b) {
      var qq = q();
      if (qPhase() !== "closed" && !(batch() && batch().closed)) { KD.toast(S.nextNotClosed, "warning"); return; }
      if (qq.no >= qq.total) { KD.toast(S.nextLast, "info"); return; }
      runAsync(b, S.nextSending, fmt(S.nextDone, { n: qq.no + 1, t: qq.total }), function () { L.drawn = { no: qq.no + 1, total: qq.total }; L.clock = null; });
    },
    "show-drawn": function () { KD.toast(S.demoEnd, "info"); },
    "demo-next": function (b, d) { runAsync(b, S.startSending, S.startDone, null).then(function (ok) { if (ok && demo) demo.set(d.state); }); },
    "close-no-act": function (b) {
      openDialog("normal", { title: S.closeNoAct, okText: S.closeNoAct, body: S.closeNoActBody }).then(function (ok) {
        if (ok) runAsync(b, VI.toast.processing, S.closeNoActDone, function () { closeQuestion(false); });
      });
    },

    "verdict": function (b, d) { doVerdict(b, d.key, d.v, +d.seat); },
    "mark": function (b, d) {
      var no = +d.seat, idx = +d.idx, cur = L.marks[no];
      if (cur && cur.v === d.v && cur.idx === idx) delete L.marks[no];
      else L.marks[no] = { v: d.v, idx: idx };
      renderStage(); renderVerdict();
      var again = doc.querySelector('[data-act="mark"][data-seat="' + no + '"][data-v="' + d.v + '"][data-idx="' + idx + '"]');
      if (again) again.focus();
    },
    "tt-reorder": function () { ttReorder(); },
    "close-batch": function (b) {
      var bb = batch(), marks = L.marks;
      var unmarked = bb.seats.filter(function (no) { return !marks[no]; });
      var list = '<ul class="cs-dlg-list">' + bb.seats.map(function (no) {
        return "<li>" + esc(seatLabel(no)) + ": <strong>" + esc(VLABEL[marks[no] ? marks[no].v : "sai"]) + "</strong>" + (marks[no] ? "" : " (" + esc(VI.verdict.pending) + ")") + "</li>";
      }).join("") + "</ul>";
      var body = paras([S.batchBody, unmarked.length ? fmt(S.batchUnmarked, { names: unmarked.map(seatLabel).join(", ") }) : null]) + list;
      openDialog("normal", { title: S.batchTitle + " · " + bb.label, okText: S.batchOk, body: nodeOf(body) }).then(function (ok) {
        if (!ok) return;
        runAsync(b, S.batchSending, S.batchDone, function () {
          unmarked.forEach(function (no) { L.marks[no] = { v: "sai", idx: -1 }; });
          /* Tăng tốc: cả bảng của câu là MỘT event (AGENTS §3) — xếp bài Đúng theo mốc bài cuối */
          var d = {};
          if (bb.t === "vcnv") bb.seats.forEach(function (no) { if (L.marks[no].v === "dung") d[no] = rule().vcnvRowCorrect; });
          else d = ttDeltas(ttOrder(bb, L.marks));
          var ov = bb.t === "tang-toc" ? ttOverride() : null;
          pushJudge(d, null, fmt(S.judgeBatchLabel, { r: SC.round.label, q: bb.label }), bb.t === "vcnv" ? { obstacle: { row: q().obstacle.row } } : ov ? { reason: ov.reason } : null);
          L.batchClosed = true;
          closeQuestion(true);
          if (bb.t === "vcnv" && bb.seats.some(function (no) { return L.marks[no].v === "dung"; })) L.cells[q().obstacle.row] = "mo";
        });
      });
    },

    "q-reject": function (b, d) {
      var s = activeSignals().filter(function (x) { return x.id === d.id; })[0];
      if (!s) return;
      runAsync(b, S.qRejectSending, fmt(S.qRejectDone, { n: s.seat }), function () { L.qd[s.id] = { outcome: "bi-tu-choi", decidedAt: iso(serverNow()) }; });
    },
    "q-approve": function (b, d) {
      var s = activeSignals().filter(function (x) { return x.id === d.id; })[0];
      if (!s) return;
      approveSignal(b, s, false);
    },
    "activate": function (b, d) { activate(b, +d.seat, d.id); },

    "pick-row": function (b, d) {
      var row = +d.row, seat = SC.round.turnSeat;
      runAsync(b, VI.toast.sending, fmt(S.vcPickDone, { n: row }), function () {
        L.newSignals.push({ id: "sg-l" + (++L.seq), at: iso(serverNow()), seat: seat, type: "chon-hang", target: S.qPickTarget, row: row, by: "admin", outcome: "cho-duyet", decidedAt: null, verdict: null, note: null });
      });
    },
    "cell": function (b, d) { setCell(b, d.row === "center" ? "center" : +d.row, d.state, d.live === "1"); },
    "vc-hint": function (b) {
      var set = vcSet();
      openDialog("normal", { title: S.vcHintTitle, okText: S.vcHint, body: fmt(S.vcHintBody, { h: set ? set.center.prompt : "", b: rule().obstacleBandAfterHint }) }).then(function (ok) {
        if (ok) runAsync(b, VI.toast.processing, S.vcHintDone, function () { L.hint = true; });
      });
    },
    "vc-publish": function (b) {
      var set = vcSet();
      openDialog("normal", { title: S.vcPublishTitle, okText: S.vcPublish, body: fmt(S.vcPublishBody, { k: set ? set.keyword : "" }) }).then(function (ok) {
        if (ok) runAsync(b, VI.toast.processing, S.vcPublishDone, function () { L.obstaclePublished = true; });
      });
    },

    "pkg-step": function (b, d) {
      if (L.pkgLocked) { KD.toast(S.vdToggleLock, "warning"); return; }
      var i = +d.step - 1, to = L.pkg[i] === 20 ? 30 : 20;
      runAsync(b, VI.toast.saving, fmt(S.vdToggleDone, { n: i + 1, p: to }), function () { L.pkg[i] = to; });
    },
    "vd-star": function (b) {
      var vd = SC.veDich;
      var free = L.pkg.map(function (p, i) { return i + 1; }).filter(function (n) { return vd.step == null || n > vd.step; });
      var node = nodeOf("<p>" + esc(fmt(S.vdStarBody, { n: vd.seat })) + '</p><div class="cs-dlg-field" role="radiogroup" aria-label="' + esc(S.vdStarTitle) + '">' +
        free.map(function (n, k) {
          return '<label class="cs-switch"><input type="radio" name="cs-star" value="' + n + '"' + (k === 0 ? " checked" : "") + "> " + esc(fmt(S.vdStep, { n: n, p: L.pkg[n - 1] })) + "</label>";
        }).join("") + "</div>");
      openDialog("normal", { title: S.vdStarTitle, okText: S.vdStarOk, body: node }).then(function (ok) {
        if (!ok) return;
        var pick = node.querySelector("input[name=cs-star]:checked");
        var step = pick && +pick.value ? +pick.value : free[0];
        runAsync(b, VI.toast.saving, fmt(S.vdStarDone, { n: step }), function () { L.star = { step: step }; });
      });
    },
    "vd-lock": function (b) {
      openDialog("normal", { title: S.vdLockTitle, okText: S.vdLockPkg, body: fmt(S.vdLockBody, { pkg: L.pkg.join(" · ") }) }).then(function (ok) {
        if (ok) runAsync(b, VI.toast.processing, S.vdLockDone, function () { L.pkgLocked = true; L.drawn = { no: 1, total: L.pkg.length }; L.clock = null; });
      });
    },

    "adjust": function (b, d) { adjustScore(b, +d.seat); },
    "seat-toggle": function (b, d) {
      var no = +d.seat, dis = !!L.disabled[no], name = seatName(no);
      openDialog("normal", { title: fmt(dis ? S.sEnableTitle : S.sDisableTitle, { n: no }), okText: dis ? S.sEnableOk : VI.actions.disableSeatAction,
        danger: !dis, body: fmt(dis ? S.sEnableBody : S.sDisableBody, { n: no, name: name }), reason: { label: VI.confirm.reasonLabel } }).then(function (reason) {
        if (reason == null) return;
        runAsync(b, VI.toast.saving, fmt(dis ? S.sEnableDone : S.sDisableDone, { n: no }), function () { if (dis) delete L.disabled[no]; else L.disabled[no] = true; });
      });
    },
    "seat-keep": function (b, d) {
      var no = +d.seat;
      runAsync(b, VI.toast.saving, fmt(S.sKeepDone, { n: no }), function () { L.seatKeep[no] = true; });
    },
    "seat-extend": function (b, d) {
      var no = +d.seat, g = rule().disconnectGraceMs;
      runAsync(b, VI.toast.saving, fmt(S.sExtendDone, { n: no, g: g / 1000 }), function () {
        /* gia hạn tính từ lúc bấm: ngưỡng mới = thời gian đã mất kết nối + một ngưỡng nữa */
        L.seatExtend[no] = Math.max(0, offlineMs(no) - g) + g;
      });
    },
    "round-skip": function (b) { roundExit(b, "skip"); },
    "round-rerun": function (b) { roundExit(b, "rerun"); },
    "round-end": function (b) { roundExit(b, "end"); }
  };

  /* Bấm lại trong lúc đang gửi: server nhận BẢN CUỐI (AGENTS §5); đã ghi rồi thì
     phán quyết là một event — sửa sai chỉ bằng điều chỉnh điểm. */
  function doVerdict(b, key, v, seat) {
    var t = rtype(), my = (L.vreq[key] = (L.vreq[key] || 0) + 1);
    KD.mockAsync({ btn: b, loading: S.vSending }).then(function (ok) {
      if (!ok || my !== L.vreq[key]) return;
      if (L.verdicts[key]) { render(); return; }
      KD.toast(fmt(S.vDone, { v: VLABEL[v] }), "success");
      L.verdicts[key] = v;
      pushJudge(judgeDeltas(key, v, seat), v, fmt(S.judgeLabel, { r: SC.round.label, q: q() ? fmt(VI.question.no, { n: q().no, total: q().total }) : "", n: seat, v: VLABEL[v] }));
      if (key.indexOf("cnv:") === 0) {
        L.holderOv = null;
        if (v === "dung") { L.obstaclePublished = true; L.claim.sv = "dung"; }
        else if (v === "sai") { L.eliminated[seat] = true; L.claim = null; }
        else { L.claim = null; L.voided = seat; }
      } else if (t === "ve-dich" && key === "main") {
        if (v === "dung") closeQuestion(true);
        else if (v === "sai") openStealWindow();
        else closeQuestion(false);
      } else if (v === "huy") {
        L.voided = seat; L.holderOv = null;
        if (key === "act" || !activationCandidates().length) closeQuestion(false);
      } else closeQuestion(true);
      render();
    });
  }
  /* Phán quyết của admin ⇒ MỘT event điểm (GR-028); điểm trên bảng là reduce của nhật ký
     nên chấm xong bảng đổi ngay, và bỏ vòng hoàn nguyên đúng những gì đã cộng. */
  function judgeDeltas(key, v, seat) {
    var R = rule(), t = rtype(), qq = q(), d = {};
    if (v === "huy") return d;
    if (key.indexOf("cnv:") === 0) { if (v === "dung") { var cl = claimNow(); d[seat] = cl ? cl.band : 0; } return d; }
    if (t === "khoi-dong") {
      if (v === "dung") d[seat] = R.kdCorrect;
      else if (SC.round.phase !== "rieng") d[seat] = R.kdBuzzWrong;
      return d;
    }
    if (t === "ve-dich") {
      var p = qq ? qq.points : 0, star = starOnStep(), owner = SC.veDich.seat;
      if (key === "main") { if (v === "dung") d[seat] = star ? p * R.vdStarFactor : p; else if (star) d[seat] = -p; }
      else if (v === "dung") { d[seat] = p; if (!star) d[owner] = -p; }
      else d[seat] = -Math.floor(p * R.vdStealWrongRatio);   /* GR-020: làm tròn xuống theo độ lớn (25 ⇒ −12) */
    }
    return d;
  }
  function pushJudge(deltas, verdict, label, extra) {
    L.events.push(Object.assign({ id: "ev-l" + (++L.seq), at: iso(serverNow()), round: rtype() === "khoi-dong" ? (SC.round.phase === "rieng" ? "khoi-dong-rieng" : "khoi-dong-chung") : rtype(),
      run: SC.round.run || 1, kind: "JUDGE", deltas: deltas, questionId: q() ? q().id : null, verdict: verdict, label: label, by: L.ctl.me, reason: null, revertOf: null }, extra || {}));
  }
  function openStealWindow() {
    var w = rule().stealWindowMs;
    L.steal = { open: true, holder: null };
    setClock(fmt(S.clockStealLabel, { s: w / 1000 }), w);
    later(function () {
      if (!L.steal || L.steal.holder) return;
      L.steal.open = false;
      closeQuestion(true);
      KD.toast(fmt(S.vStealEnd, { s: w / 1000 }), "info");
      render();
    }, w);
  }
  function approveSignal(b, s, viaActivation) {
    var title, body, okText;
    if (s.type === "chon-hang") {
      var r = SC.vcnv ? SC.vcnv.rows.filter(function (x) { return x.no === s.row; })[0] : null;
      title = fmt(S.qApproveRowTitle, { r: s.row, n: s.seat });
      body = fmt(S.qApproveRowBody, { r: s.row, l: r ? r.letters : "?" });
      okText = VI.actions.approveRowAction;
    } else {
      var k = Object.keys(L.cells).filter(function (x) { return L.cells[x] !== "cho"; }).length;
      title = fmt(S.qApproveCnvTitle, { n: s.seat });
      body = viaActivation ? fmt(S.actDlgBodyCnv, { n: s.seat }) : fmt(S.qApproveCnvBody, { n: s.seat, at: hms(s.at), band: band(), k: k });
      okText = VI.actions.approveObstacleAction;
    }
    return openDialog("normal", { title: title, okText: okText, body: body }).then(function (ok) {
      if (!ok) return false;
      return runAsync(b, S.qApproveSending, fmt(S.qApproveDone, { n: s.seat }), function () {
        L.qd[s.id] = { outcome: "thuc-thi", decidedAt: iso(serverNow()) };
        if (s.type === "chon-hang") {
          L.cells[s.row] = "da-hoi";
          var set = vcSet(), part = set ? set.rows.filter(function (x) { return x.no === s.row; })[0] : null;
          if (part) L.rowQ = { row: s.row, q: { id: null, obstacle: { setId: set.id, row: s.row }, no: s.row, total: set.rows.length, prompt: part.prompt, media: null } };
        } else {
          L.claim = { seat: s.seat, band: band(), seq: ++L.seq, sv: null };
          L.holderOv = s.seat;
          L.voided = null;
        }
      });
    });
  }
  function activate(b, seat, id) {
    var cands = activationCandidates(), rec = cands.filter(function (c) { return !c.voided; })[0] || cands[0];
    var cand = cands.filter(function (c) { return c.seat === seat; })[0];
    if (!cand) return;
    if (rtype() === "vcnv") {
      var sig = activeSignals().filter(function (x) { return x.id === id; })[0];
      var go = function () { if (sig) approveSignal(b, sig, true); };
      if (rec && rec.seat !== seat) devWarn(seat, rec, cands).then(function (ok) { if (ok) go(); });
      else go();
      return;
    }
    var t = rtype(), qq = q();
    var win = t === "khoi-dong" || t === "cau-phu";
    var doIt = function () {
      runAsync(b, S.actSending, fmt(S.actDone, { n: seat }), function () {
        L.activated = true; L.holderOv = seat;
        if (id) L.processed[id] = true;
        if (win && qq.timeSeconds) setClock(fmt(S.clockActLabel, { n: seat }), qq.timeSeconds * 1000);
      });
    };
    if (rec && rec.seat !== seat) devWarn(seat, rec, cands).then(function (ok) { if (ok) doIt(); });
    else openDialog("normal", { title: fmt(S.actDlgTitle, { n: seat }), okText: fmt(S.actBtn, { n: seat }),
      body: win ? fmt(S.actDlgBodyWin, { n: seat, s: qq.timeSeconds }) : fmt(S.actDlgBodyNow, { n: seat }) }).then(function (ok) { if (ok) doIt(); });
  }
  /* Lệch khuyến nghị ⇒ dialog cảnh báo tầng thường, nêu ghế bị bỏ qua và thứ tự gốc */
  function devWarn(seat, rec, cands) {
    var order = cands.map(function (c, i) { var sg = sigById(c.id); return (i + 1) + ". " + seatLabel(c.seat) + (sg ? " (" + sigOrder(sg) + ")" : ""); }).join("; ");
    return openDialog("normal", { title: S.actDevTitle, okText: fmt(S.actDevOk, { n: seat }),
      body: nodeOf(paras([fmt(S.actDevBody, { skip: rec.seat, at: rec.at ? hms(rec.at) : "—", n: seat }), fmt(S.actDevOrder, { list: order })])) });
  }
  function setCell(b, row, st, live) {
    var cur = row === "center" ? L.center : L.cells[row];
    var name = row === "center" ? S.vcCenter : fmt(S.vcRow, { n: row });
    if (cur === st) { KD.toast(fmt(S.vcCellSame, { row: name, s: vcStateLabel(row, cur) }), "info"); return; }
    var b1 = band(), b2 = row === "center" ? b1 : bandIf(row, st);
    var set = vcSet(), part = set ? (row === "center" ? set.center : set.rows.filter(function (x) { return x.no === row; })[0]) : null;
    var main = st === "mo" && row !== "center" ? fmt(S.vcCellBodyOpen, { row: name, a: part ? part.answer : "", b1: b1, b2: b2 })
      : fmt(S.vcCellBody, { row: name, from: vcStateLabel(row, cur), to: VC_LABEL[st], b1: b1, b2: b2 });
    openDialog("normal", { title: live ? fmt(S.vcCellDevTitle, { t: fmt(S.vcCellTitle, { row: name }) }) : fmt(S.vcCellTitle, { row: name }),
      okText: st === "mo" ? VI.actions.openTileAction : fmt(S.vcCellOk[st], { row: name }),
      body: nodeOf(paras([live ? fmt(S.vcCellLive, { row: name }) : null, main])) }).then(function (ok) {
      if (!ok) return;
      runAsync(b, VI.toast.saving, fmt(S.vcCellDone, { row: name, s: VC_LABEL[st] }), function () {
        if (row === "center") L.center = st; else L.cells[row] = st;
      });
    });
  }
  function adjustScore(b, no) {
    var sv = seatsView().filter(function (s) { return s.no === no; })[0];
    var node = nodeOf("<p>" + esc(fmt(S.adjBody, { n: no, name: sv.name, s: KD.fmtScore(sv.score) })) + "</p>" +
      '<label class="cs-dlg-field"><span>' + esc(S.adjAmount) + ' <span aria-hidden="true" class="kd-dialog__error">*</span></span>' +
      '<input type="number" step="1" inputmode="numeric" class="ant-input ant-input-outlined ant-input-css-var" data-cs-amount>' +
      '<span class="cs-note" data-cs-preview aria-live="polite"></span>' +
      '<span class="kd-dialog__error" data-cs-err role="alert" hidden>' + esc(S.adjInvalid) + "</span></label>");
    var inp = node.querySelector("[data-cs-amount]"), prev = node.querySelector("[data-cs-preview]"), err = node.querySelector("[data-cs-err]");
    function val() { var t = inp.value.trim(); return /^-?\d+$/.test(t) ? parseInt(t, 10) : NaN; }
    inp.addEventListener("input", function () {
      var v = val();
      prev.textContent = isNaN(v) || v === 0 ? "" : fmt(S.adjPreview, { s: KD.fmtScore(sv.score + v) });
      if (!isNaN(v) && v !== 0) { err.hidden = true; inp.classList.remove("ant-input-status-error"); inp.removeAttribute("aria-invalid"); }
    });
    openDialog("score", { title: fmt(S.adjTitle, { n: no }), okText: VI.actions.adjustScoreAction, body: node, reason: { label: S.adjReason },
      validate: function () {
        var v = val();
        if (isNaN(v) || v === 0) { err.hidden = false; inp.classList.add("ant-input-status-error"); inp.setAttribute("aria-invalid", "true"); inp.focus(); return false; }
        return true;
      } }).then(function (reason) {
      if (reason == null) return;
      var amount = val();
      KD.mockAsync({ btn: b, loading: S.adjSending, success: fmt(S.adjDone, { d: signed(amount), n: no }) }).then(function (ok) {
        if (!ok) return;
        var d = {}; d[no] = amount;
        L.events.push({ id: "ev-l" + (++L.seq), at: iso(serverNow()), round: null, run: null, kind: "SCORE_ADJUST", deltas: d,
          label: fmt(S.adjLabel, { n: no }), by: L.ctl.me, reason: reason, revertOf: null });
        render();
      });
    });
  }
  /* Hoàn nguyên = event REVERT đảo dấu từng event điểm của vòng (GR-028), không xoá dòng nào.
     Kết quả phân định của Câu hỏi phụ không có điểm nhưng bỏ vòng là cửa hoàn nguyên DUY NHẤT
     của nó (QĐ-083) ⇒ cũng nhận một event REVERT, deltas rỗng. */
  function roundKeys() {
    var r = SC.round;
    return r.type === "khoi-dong" ? ["khoi-dong-rieng", "khoi-dong-chung"] : [r.type];
  }
  function roundEvents() {
    var keys = roundKeys(), evs = allEvents(), done = {};
    evs.forEach(function (e) { if (e.kind === "REVERT" && e.revertOf) done[e.revertOf] = true; });
    return evs.filter(function (e) { return e.kind !== "REVERT" && e.round && keys.indexOf(e.round) >= 0 && !done[e.id] && (Object.keys(e.deltas).length || e.tieBreak); });
  }
  function roundExit(b, kind) {
    var label = SC.round.label, evs = kind === "end" ? [] : roundEvents();
    var sum = {}, ties = evs.filter(function (e) { return e.tieBreak; });
    evs.forEach(function (e) { Object.keys(e.deltas).forEach(function (no) { sum[no] = (sum[no] || 0) - e.deltas[no]; }); });
    var list = Object.keys(sum).map(function (no) { return VI.seat.seat + " " + no + " " + signed(sum[no]); }).join(", ");
    var run = (evs.reduce(function (m, e) { return Math.max(m, e.run || 1); }, 1)) + 1;
    var body = kind === "end" ? S.roundEndBody
      : evs.length ? nodeOf(paras([list ? fmt(S.roundRevertPts, { list: list }) : null].concat(ties.map(function (e) {
        return fmt(S.roundRevertTie, { n: e.tieBreak.winnerSeat, seats: e.tieBreak.seats.join(", ") });
      }), [kind === "skip" ? S.roundSkipTail : fmt(S.roundRerunTail, { run: run })]))) : S.roundNoEvents;
    var title = fmt(kind === "skip" ? S.roundSkipTitle : kind === "rerun" ? S.roundRerunTitle : S.roundEndTitle, { label: label });
    var okText = kind === "skip" ? (SC.round.type === "cau-phu" ? VI.actions.skipTieBreakAction : VI.actions.skipRoundAction) : kind === "rerun" ? VI.actions.rerunRoundAction : VI.actions.endRoundEarlyAction;
    openDialog("destructive", { title: title, okText: okText, danger: kind !== "end", body: body, reason: { label: S.roundReason } }).then(function (reason) {
      if (reason == null) return;
      KD.mockAsync({ btn: b, loading: S.roundSending, success: kind === "skip" ? S.roundSkipDone : kind === "rerun" ? S.roundRerunDone : S.roundEndDone }).then(function (ok) {
        if (!ok) return;
        var at = iso(serverNow());
        evs.forEach(function (e) {
          var d = {};
          Object.keys(e.deltas).forEach(function (no) { d[no] = -e.deltas[no]; });
          L.events.push({ id: "ev-l" + (++L.seq), at: at, round: e.round, run: e.run, kind: "REVERT", deltas: d,
            label: fmt(e.tieBreak ? VI.actions.undoLabel : S.hRevertLabel, { label: e.label }), by: L.ctl.me, reason: reason, revertOf: e.id });
        });
        L.roundExit = { kind: kind, label: label, run: run };
        L.clock = null;
        render();
      });
    });
  }

  /* ======================================================= NẠP TRẠNG THÁI == */
  function resetLocal() {
    if (L) L.timers.forEach(clearTimeout);
    var vc = SC.vcnv, cells = {};
    if (vc) vc.rows.forEach(function (r) { cells[r.no] = r.state; });
    var elim = {};
    SC.seats.forEach(function (s) { if (s.eliminated) elim[s.no] = true; });
    if (O.vcnv) O.vcnv.eliminated.forEach(function (n) { elim[n] = true; });
    var disabled = {};
    SC.seats.forEach(function (s) { if (s.status === "disabled") disabled[s.no] = true; });
    L = {
      seq: 0, timers: [], ctl: null,
      verdicts: {}, vreq: {}, marks: {}, batchClosed: false, qClosed: false, timerStarted: false, clock: null,
      voided: null, activated: false, processed: {}, holderOv: undefined, steal: null,
      claim: vc && vc.claim ? { seat: vc.claim.seat, band: O.vcnv ? O.vcnv.band : null, seq: 0, sv: null } : null,
      cells: cells, center: vc ? vc.center.state : "cho", hint: false, obstaclePublished: !!(vc && vc.obstacle && vc.obstacle.state === "mo"),
      eliminated: elim, rowQ: null, drawn: null,
      qd: {}, newSignals: [], disabled: disabled, seatKeep: {}, seatExtend: {}, events: [], roundExit: null,
      gate: !!SC.match.gateLocked, paused: !!SC.match.paused, published: null,
      pkg: SC.veDich && SC.veDich.package ? SC.veDich.package.slice() : [], pkgLocked: !!(SC.veDich && SC.veDich.packageLocked), star: null
    };
    L.ctl = buildCtl();
  }
  function scheduleUnlock() {
    var w = typedWindow(), b = batch();
    if (!w || w.unlock == null || !b || b.closed) return;
    var wait = w.unlock - serverNow();
    if (wait > 0) later(function () { render(); }, wait + 30);
    if (w.deadline != null && w.deadline - serverNow() > 0) later(function () { renderClock(); }, w.deadline - serverNow() + 30);
  }
  function onScenario(sc, id) {
    SC = sc; O = OPS[sc.id] || null;
    if (!O) { showError(); return; }
    stateId = id; lastGood = id; loadSeq++;
    loadedAt = Date.now(); serverAt = Date.parse(sc.at);
    UI.histPage = 1; UI.evPage = 1;
    resetLocal();
    $("#kd-main").hidden = false;
    var er = $("#cs-error"); if (er) er.remove();
    if (id !== sc.id) {
      try { var u = new URL(location.href); u.searchParams.set("state", id); history.replaceState(null, "", u.toString()); } catch (e) { /* file:// có thể chặn */ }
    }
    render();
    scheduleUnlock();
  }
  function showLoading() {
    ["#cs-verdict", "#cs-ctrl", "#cs-stage", "#cs-queue", "#cs-score"].forEach(function (s) {
      $(s).innerHTML = '<div class="cs-loading" role="status">' + KD.icon("loading", { spin: true }) + "<span>" + esc(S.loading) + "</span></div>";
    });
  }
  function showError() {
    SC = null;
    $("#cs-bar-dyn").innerHTML = '<strong class="kd-opsbar__title">' + esc(S.pageTitle) + "</strong>";
    $("#cs-alerts").innerHTML = "";
    $("#kd-main").hidden = true;
    var er = $("#cs-error");
    if (!er) { er = doc.createElement("div"); er.id = "cs-error"; $(".cs-page").appendChild(er); }
    er.innerHTML = '<div class="kd-empty" data-tone="err" role="alert"><span class="kd-empty__icon">' + KD.icon("close-circle") + "</span><strong>" +
      esc(S.loadErrorTitle) + "</strong><p>" + esc(S.loadErrorBody) + "</p>" +
      B({ act: "retry", kind: "primary", icon: "history", label: VI.actions.retry, write: false }) + "</div>";
  }
  function load(id) {
    if (id === "loi-tai") { showError(); return; }
    showLoading();
    var base = VARIANTS[id] || id;
    return KD.loadScenario(base).then(function (sc) { onScenario(sc, id); }, function () { showError(); });
  }
  function setView(v) {
    UI.view = VIEWS.indexOf(v) >= 0 ? v : "cau-hoi";
    try { var u = new URL(location.href); u.searchParams.set("view", UI.view); history.replaceState(null, "", u.toString()); } catch (e) { /* bỏ qua */ }
    renderStage();
    if (narrow() && UI.pane !== "stage") setPane("stage");   /* dưới 1024px: đổi chế độ xem sân khấu thì đưa tab Sân khấu lên */
  }

  /* ========================================================= KHỞI ĐỘNG == */
  $("#cs-bar-tail").innerHTML =
    '<button type="button" class="' + BTN.text + ' ant-btn-icon-only" data-kd-touch-toggle aria-label="' + esc(S.touchToggle) + '" title="' + esc(S.touchToggle) + '"><span class="ant-btn-icon">' + KD.icon("desktop") + "</span></button>" +
    KD.theme.button();

  doc.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-act]");
    if (!b || !b.closest(".cs-page, .cs-drawer")) return;
    if (b.getAttribute("aria-disabled") === "true") { KD.toast(b.dataset.reason, "warning"); return; }
    var fn = ACT[b.dataset.act];
    if (fn && (SC || b.dataset.act === "retry")) fn(b, b.dataset);
  });
  doc.addEventListener("change", function (e) {
    var t = e.target;
    if (!SC) return;
    if (t.name === "cs-view") setView(t.value);
    else if (t.name === "cs-qview") { UI.qview = t.value; renderQueue(); var r = doc.querySelector('input[name="cs-qview"]:checked'); if (r) r.focus(); }
  });
  /* Tab vùng phụ: mũi tên trái/phải chuyển tab (mẫu tablist) */
  $("#cs-panes").addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    var i = PANES.indexOf(UI.pane) + (e.key === "ArrowRight" ? 1 : -1);
    setPane(PANES[(i + PANES.length) % PANES.length]);
  });
  /* Esc đóng ngăn phiên trước; không mở ngăn thì Esc = back mặc định */
  KD.hotkeys.on("Escape", function () { if (UI.drawer) { setDrawer(false); return; } return false; });

  /* Đồng hồ mất kết nối của ghế đếm theo server time; đổi trạng thái quá ngưỡng thì vẽ lại */
  var overSig = "";
  setInterval(function () {
    if (!SC || !O) return;
    doc.querySelectorAll("[data-offline]").forEach(function (el) {
      var no = +el.dataset.offline;
      el.lastChild.textContent = fmt(S.sOffline, { d: dur(offlineMs(no)) });
    });
    var sig = SC.seats.map(function (s) { return isOver(s.no) ? 1 : 0; }).join("");
    if (sig !== overSig) { overSig = sig; renderAlerts(); renderScore(); }
    if (clk) renderClockLabelOnly();
  }, 1000);
  function renderClockLabelOnly() {
    var el = $("#cs-clock"), lab = $("#cs-clock-label");
    if (!lab || !L) return;
    var st = el.dataset.state, txt = lab.textContent;
    if (st === "het-gio" && txt.indexOf(S.clockTimeUp) !== 0) renderClock();
  }

  showLoading();
  var states = STATE_ORDER.map(function (id) { return { id: id, label: S.states[id] }; });
  demo = KD.renderDemoBar({ states: states, onChange: load });

  KD.onReady(function () {
    if (location.hash === "#gate") {
      var tries = 0;
      (function focusGate() {
        var g = $("#gate");
        if (!g) { if (++tries < 40) setTimeout(focusGate, 100); return; }
        g.focus(); g.classList.add("cs-flash");
        setTimeout(function () { var x = $("#gate"); if (x) x.classList.remove("cs-flash"); }, 2400);
      })();
    }
  });

  /* chiều cao thật của thanh trên (xuống dòng ở máy tính bảng) — mốc dính của đồng hồ */
  (function () {
    var bar = document.querySelector(".kd-opsbar"), root = document.documentElement;
    if (!bar || !window.ResizeObserver) return;
    var ro = new ResizeObserver(function () {
      var clock = document.querySelector(".cs-console > .kd-area-clock");
      root.style.setProperty("--cs-opsbar-h", bar.offsetHeight + "px");
      root.style.setProperty("--cs-clock-h", (clock ? clock.offsetHeight : 0) + "px");
    });
    ro.observe(bar);
    var clock = document.querySelector(".cs-console > .kd-area-clock"); if (clock) ro.observe(clock);
  })();
})();
