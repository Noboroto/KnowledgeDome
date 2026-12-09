/* ============================================================================
   mock/ops-data.js — dữ liệu CHỈ phía admin/MC theo từng trạng thái kịch bản
   (window.KD_OPS["<stateId>"])
   ----------------------------------------------------------------------------
   CHỈ trang của vai giữ PERM-045 (bàn điều khiển, MC) được nạp file này. Trang
   thí sinh, khán giả, overlay TUYỆT ĐỐI KHÔNG nạp — file chứa bài gửi của mọi
   ghế (có cả chuỗi trùng đáp án) và hàng đợi tín hiệu chưa duyệt.

   Mỗi khoá trùng id một file mock/scenario/<id>.js; at trùng KD_SCENARIO.at.
   Câu hỏi + đáp án vẫn tra qua KD_ADMIN.questionById(scenario.question.id);
   câu VCNV tra KD_ADMIN.obstacleSets theo scenario.question.obstacle.

   Dữ liệu gốc khai MỘT lần (nhật ký event điểm, tín hiệu, bài gửi, phiên điều
   khiển, mất kết nối) rồi cắt theo mốc của từng trạng thái — hệ quả của
   "điểm là hàm của event log" (GR-028): scores = reduce(events tới mốc).

   KD_OPS[id] = {
     at, rule,                              // rule: cấu hình luật chụp vào trận lúc start
     control: { holder, since, connected, disconnectedSince, pendingTakeover, takeovers[] },
     seats: [{ no, connection: "truc-tuyen"|"mat-ket-noi"|"bo-thi", offlineSince,
               offlineMs, overThreshold, history[] }],     // GR-036: máy chỉ tô, admin quyết
     queue: { active[], history[] },        // tín hiệu: { id, at (ms), seat, type, target, row,
                                            //   by, outcome: thuc-thi|bi-tu-choi|tro|cho-duyet,
                                            //   decidedAt, verdict, note }
     submissions: null | [{ seat, text, at, tMs, outcome: ghi-nhan|qua-han|bi-tu-choi|bo-qua,
                            recorded, rankTMs }],   // bài gửi của câu đang xét (diff ký tự)
     recommendation: null | { kind, text, seat, rule, basis[] },
     vcnv: null | { setId, asked[], band, eliminated[] },
     closure: null | { closedReason, at, by, reason },
     events: [{ id, at, round, run, kind, deltas, questionId, obstacle, verdict, label, by,
                reason, revertOf }],        // nhật ký event điểm tới mốc — hoàn nguyên = event REVERT
     scores: { 1: 75, 2: 80, … }            // reduce(events); trùng seats[].score của kịch bản
   }
   ========================================================================== */
window.KD_OPS = (function () {
  "use strict";

  var DAY = "2026-12-08T";
  function T(hms) { return DAY + hms + "+07:00"; }
  function ms(iso) { return Date.parse(iso); }

  /* Cấu hình luật của trận (preset O26_DEFAULT@1) — trang đọc từ đây, không hard-code */
  var RULE = {
    disconnectGraceMs: 120000,             /* GR-036 */
    latePaddingMs: 5000,                   /* QĐ-109 */
    stealWindowMs: 5000,                   /* GR-020 */
    obstacleBand: [60, 50, 40, 30],        /* GR-009: theo số hàng KHÔNG còn "chờ" */
    obstacleBandAfterHint: 20,             /* GR-011, QĐ-163 */
    kdCorrect: 10, kdBuzzWrong: -5,        /* GR-001, GR-004 */
    vcnvRowCorrect: 10,                    /* GR-008 */
    tangTocScale: [40, 30, 20, 10],        /* GR-015: theo thứ tự mốc bài cuối của các bài Đúng */
    vdStarFactor: 2, vdStealWrongRatio: 0.5 /* GR-020, GR-021 */
  };

  var USERS = {
    "u-01": { id: "u-01", username: "admin", name: "Nguyễn Minh Anh" },
    "u-02": { id: "u-02", username: "admin.tuan3", name: "Lê Hoàng Phúc" },
    "u-05": { id: "u-05", username: "mc.thuy", name: "Đỗ Thanh Thuỷ" }
  };
  var SEAT_NOS = [1, 2, 3, 4];
  var FORFEIT = { 4: true };

  /* ---------- Phiên giữ quyền điều khiển (QĐ-093, STATE-039) ---------- */
  var HOLDERS = [
    { userId: "u-02", from: T("09:10:00"), to: T("10:05:12") },
    { userId: "u-01", from: T("10:05:12"), to: null }
  ];
  var DROPS = [{ userId: "u-02", from: T("10:04:38"), to: T("10:06:00") }];
  var TAKEOVERS = [
    { id: "tk-01", by: "u-01", at: T("10:04:47.300"), mc: "u-05", decidedAt: T("10:05:12"), decision: "da-duyet" }
  ];

  /* ---------- Ghế mất kết nối (GR-036) ---------- */
  var DISCONNECTS = [
    { seat: 3, from: T("09:13:50"), to: T("09:14:45") },
    { seat: 3, from: T("10:09:20"), to: T("10:11:50") }
  ];

  /* ---------- Mốc tính giờ của các câu gõ máy (bài gửi xét theo hạn chót) ---------- */
  var QTIMES = {
    "vc-02#2": { timer: T("09:45:50"), durationMs: 15000 },
    "vc-02#4": { timer: T("09:47:10"), durationMs: 15000 },
    "vc-02#3": { timer: T("09:48:45"), durationMs: 15000 },
    "TT-0005": { timer: T("09:59:25"), durationMs: 40000 },
    "TT-0002": { timer: T("10:01:00"), durationMs: 20000 },
    "TT-0003": { timer: T("10:04:35"), durationMs: 30000 },
    "TT-0004": { timer: T("10:06:30"), durationMs: 30000 }
  };

  /* ---------- Bài gửi (append-only; VCNV và Tăng tốc luôn gõ máy) ----------
     [câu, ghế, mốc server] — mốc có mili-giây; outcome tính theo hạn chót */
  var SUBS = [
    ["vc-02#2", 2, "09:45:55.120", "HOAN KIEM"],
    ["vc-02#2", 1, "09:45:57.300", "HOÀN KIẾM"],
    ["vc-02#2", 2, "09:46:01.040", "HOÀN KIẾM"],
    ["vc-02#2", 3, "09:46:03.880", "HOÀN KIẾN"],
    ["vc-02#4", 2, "09:47:18.900", "QUỐC TỬ GIÁM"],
    ["vc-02#4", 1, "09:47:21.500", "QUỐC TỬ GIAM"],
    ["vc-02#3", 2, "09:48:50.004", "BIA ĐÁ"],
    ["vc-02#3", 1, "09:48:53.120", "TIẾN SỸ"],
    ["vc-02#3", 3, "09:48:56.300", "TIẾN SĨ"],
    ["vc-02#3", 2, "09:48:58.900", "TRẠNG NGUYÊN"],
    ["vc-02#3", 1, "09:49:01.700", "TIẾN SĨ"],        /* quá hạn, trong padding ⇒ giữ, tô đỏ */
    ["vc-02#3", 2, "09:49:06.200", "TIẾN SĨ"],        /* sau hạn chót + padding ⇒ server từ chối */
    ["TT-0005", 2, "09:59:36.420", "Đà Nẵng"],
    ["TT-0005", 1, "09:59:41.880", "Đà Nẵng"],
    ["TT-0005", 3, "09:59:50.000", "Huế"],
    ["TT-0002", 1, "10:01:04.100", "20"],
    ["TT-0002", 2, "10:01:05.200", "32"],
    ["TT-0002", 1, "10:01:07.340", "30"],
    ["TT-0002", 1, "10:01:09.800", "30 "],            /* y hệt sau trim ⇒ mốc xếp hạng giữ 7340 (GR-015) */
    ["TT-0002", 2, "10:01:11.800", "30"],             /* nội dung đổi ⇒ mốc xếp hạng 11800 */
    ["TT-0002", 3, "10:01:12.950", "30"],
    ["TT-0002", 2, "10:01:20.180", "31"],             /* quá hạn, trong padding */
    ["TT-0002", 2, "10:01:25.600", "30"],             /* sau padding ⇒ từ chối */
    ["TT-0003", 2, "10:04:41.900", "Quỳ tím"],
    ["TT-0003", 1, "10:04:44.210", "Phenolphtalein"],
    ["TT-0003", 3, "10:04:58.300", "Phenol"],
    ["TT-0004", 2, "10:06:39.100", "Sen"],
    ["TT-0004", 1, "10:06:44.700", "Sen"],
    ["TT-0004", 3, "10:06:52.000", "Lan"]
  ].map(function (r) { return { key: r[0], seat: r[1], at: T(r[2]), text: r[3] }; });

  /* ---------- Tín hiệu (GR-032): không drop, lịch sử không xoá ----------
     decidedAt: mốc admin Yes/No ở hàng đợi CHẶN (VCNV); trước mốc đó outcome = cho-duyet.
     doneAt: mốc tín hiệu rời hàng đợi đang hoạt động (đích đóng hoặc đã phán quyết). */
  var SIGNALS = [
    ["sg-001", "09:33:27.310", 1, "chuong", "Lượt chung câu 1", "thuc-thi", null, "09:33:30", "dung"],
    ["sg-002", "09:34:07.880", 3, "chuong", "Lượt chung câu 2", "thuc-thi", null, "09:34:10", "sai"],
    ["sg-003", "09:35:22.145", 2, "chuong", "Lượt chung câu 4", "thuc-thi", null, "09:35:25", "dung"],
    ["sg-004", "09:36:02.600", 1, "chuong", "Lượt chung câu 5", "thuc-thi", null, "09:36:05", "dung"],
    ["sg-005", "09:36:42.020", 3, "chuong", "Lượt chung câu 6", "thuc-thi", null, "09:36:45", "sai"],
    ["sg-006", "09:38:20.412", 3, "chuong", "KD-0010", "thuc-thi", null, "09:38:25", "sai"],
    ["sg-007", "09:38:20.655", 1, "chuong", "KD-0010", "tro", null, "09:38:25", null],
    ["sg-008", "09:39:02.330", 2, "chuong", "Lượt chung câu 8", "thuc-thi", null, "09:39:05", "dung"],
    ["sg-009", "09:39:42.115", 1, "chuong", "Lượt chung câu 9", "thuc-thi", null, "09:39:45", "sai"],
    ["sg-010", "09:40:21.540", 2, "chuong", "Lượt chung câu 10", "thuc-thi", null, "09:40:25", "huy"],
    ["sg-011", "09:40:21.987", 3, "chuong", "Lượt chung câu 10", "tro", null, "09:40:25", null,
      { note: "Có thể kích hoạt tay sau Huỷ kết quả — admin không kích hoạt, câu khép." }],
    ["sg-012", "09:41:02.760", 3, "chuong", "Lượt chung câu 11", "thuc-thi", null, "09:41:05", "dung"],
    ["sg-013", "09:41:42.904", 1, "chuong", "Lượt chung câu 12", "thuc-thi", null, "09:41:45", "dung"],
    ["sg-014", "09:45:40.120", 1, "chon-hang", "Lượt chọn hàng ngang 1", "thuc-thi", "09:45:42", "09:45:42", null,
      { row: 2, by: "admin" }],
    ["sg-015", "09:47:00.480", 2, "chon-hang", "Lượt chọn hàng ngang 2", "thuc-thi", "09:47:02", "09:47:02", null,
      { row: 4, by: "admin" }],
    ["sg-016", "09:47:16.230", 2, "mo-cnv", "Vượt chướng ngại vật", "bi-tu-choi", "09:47:19", "09:47:19", null,
      { note: "Ghế 2 báo bấm nhầm — không mất lượt, nút mở lại." }],
    ["sg-017", "09:48:30.540", 3, "chon-hang", "Lượt chọn hàng ngang 3", "thuc-thi", "09:48:33", "09:48:33", null,
      { row: 3, by: "admin" }],
    ["sg-018", "09:48:49.870", 1, "mo-cnv", "Vượt chướng ngại vật", "thuc-thi", "09:49:30", "09:49:45", "sai",
      { note: "Xác nhận khi đã hỏi 3 hàng: Chướng ngại vật 40 điểm. Trả lời sai thì bị loại khỏi vòng, không trừ điểm." }],
    ["sg-019", "09:50:05.318", 2, "mo-cnv", "Vượt chướng ngại vật", "thuc-thi", "09:50:08", "09:50:20", "dung",
      { note: "Xác nhận khi đã hỏi 3 hàng: Chướng ngại vật 40 điểm." }],
    ["sg-020", "10:12:41.380", 3, "cuop", "VD-0002", "thuc-thi", null, "10:12:55", "sai"],
    ["sg-021", "10:12:42.010", 1, "cuop", "VD-0002", "tro", null, "10:12:55", null],
    ["sg-022", "10:16:36.204", 3, "cuop", "VD-0004", "thuc-thi", null, "10:16:50", "sai"],
    ["sg-023", "10:16:36.950", 2, "cuop", "VD-0004", "tro", null, "10:16:50", null],
    ["sg-024", "10:19:21.700", 2, "cuop", "Về đích ghế 3 bước 1", "thuc-thi", null, "10:19:35", "sai"],
    ["sg-025", "10:32:09.500", 2, "chuong", "VD-0007", "thuc-thi", null, "10:32:15", "sai"],
    ["sg-026", "10:33:11.200", 1, "chuong", "VD-0008", "thuc-thi", null, "10:33:16", "dung"],
    ["sg-027", "10:33:11.350", 2, "chuong", "VD-0008", "tro", null, "10:33:16", null]
  ].map(function (r) {
    var x = r[9] || {};
    return {
      id: r[0], at: T(r[1]), seat: r[2], type: r[3], target: r[4], outcome: r[5],
      decidedAt: r[6] ? T(r[6]) : null, doneAt: T(r[7]), verdict: r[8],
      row: x.row || null, by: x.by || "thi-sinh", note: x.note || null
    };
  });

  /* ---------- Nhật ký event điểm (append-only, GR-028) ----------
     Chỉ liệt kê event có tác động điểm hoặc thứ hạng; id cách quãng vì các
     event khác của trận (hiển thị câu, start timer, rút đề) không chép ở đây.
     [id, mốc, vòng, loại, { ghế: delta }, câu, phán quyết, nhãn, phụ]
     Câu null = câu chưa có trong mock/admin-data.js (kho mẫu thiếu câu). */
  var R1 = "khoi-dong-rieng", R2 = "khoi-dong-chung", R3 = "vcnv", R4 = "tang-toc", R5 = "ve-dich", R6 = "cau-phu";
  var EVENTS = [
    ["ev-0005", "09:16:35", R1, "JUDGE", { 1: 10 }, "KD-0001", "dung", "Lượt riêng ghế 1 · câu 1"],
    ["ev-0008", "09:17:12", R1, "JUDGE", { 1: 10 }, "KD-0002", "dung", "Lượt riêng ghế 1 · câu 2"],
    ["ev-0011", "09:17:45", R1, "JUDGE", { 1: 0 }, "KD-0003", "sai", "Lượt riêng ghế 1 · câu 3"],
    ["ev-0014", "09:18:11", R1, "JUDGE", { 1: 10 }, "KD-0007", "dung", "Lượt riêng ghế 1 · câu 4"],
    ["ev-0017", "09:18:44", R1, "JUDGE", { 1: 10 }, "KD-0004", "dung", "Lượt riêng ghế 1 · câu 5"],
    ["ev-0020", "09:19:20", R1, "JUDGE", { 1: 0 }, "KD-0008", "sai", "Lượt riêng ghế 1 · câu 6"],
    ["ev-0024", "09:22:40", R1, "JUDGE", { 2: 10 }, "KD-0005", "dung", "Lượt riêng ghế 2 · câu 1"],
    ["ev-0027", "09:23:20", R1, "JUDGE", { 2: 10 }, "KD-0006", "dung", "Lượt riêng ghế 2 · câu 2"],
    ["ev-0030", "09:24:12", R1, "JUDGE", { 2: 10 }, "KD-0009", "dung", "Lượt riêng ghế 2 · câu 3"],
    ["ev-0033", "09:24:50", R1, "JUDGE", { 2: 0 }, "KD-0011", "sai", "Lượt riêng ghế 2 · câu 4"],
    ["ev-0036", "09:25:25", R1, "JUDGE", { 2: 10 }, "KD-0012", "dung", "Lượt riêng ghế 2 · câu 5"],
    ["ev-0039", "09:26:00", R1, "JUDGE", { 2: 0 }, null, "sai", "Lượt riêng ghế 2 · câu 6"],
    ["ev-0043", "09:27:40", R1, "JUDGE", { 3: 0 }, null, "sai", "Lượt riêng ghế 3 · câu 1"],
    ["ev-0046", "09:28:15", R1, "JUDGE", { 3: 10 }, null, "dung", "Lượt riêng ghế 3 · câu 2"],
    ["ev-0049", "09:28:50", R1, "JUDGE", { 3: 0 }, null, "sai", "Lượt riêng ghế 3 · câu 3"],
    ["ev-0052", "09:29:25", R1, "JUDGE", { 3: 0 }, null, "sai", "Lượt riêng ghế 3 · câu 4"],
    ["ev-0055", "09:30:00", R1, "JUDGE", { 3: 0 }, null, "sai", "Lượt riêng ghế 3 · câu 5"],
    ["ev-0058", "09:30:35", R1, "JUDGE", { 3: 0 }, null, "sai", "Lượt riêng ghế 3 · câu 6"],
    ["ev-0063", "09:33:30", R2, "JUDGE", { 1: 10 }, null, "dung", "Lượt chung câu 1 · ghế 1"],
    ["ev-0067", "09:34:10", R2, "JUDGE", { 3: -5 }, null, "sai", "Lượt chung câu 2 · ghế 3"],
    ["ev-0074", "09:35:25", R2, "JUDGE", { 2: 10 }, null, "dung", "Lượt chung câu 4 · ghế 2"],
    ["ev-0078", "09:36:05", R2, "JUDGE", { 1: 10 }, null, "dung", "Lượt chung câu 5 · ghế 1"],
    ["ev-0082", "09:36:45", R2, "JUDGE", { 3: -5 }, null, "sai", "Lượt chung câu 6 · ghế 3"],
    ["ev-0086", "09:38:25", R2, "JUDGE", { 3: -5 }, "KD-0010", "sai", "Lượt chung câu 7 · ghế 3"],
    ["ev-0090", "09:39:05", R2, "JUDGE", { 2: 10 }, null, "dung", "Lượt chung câu 8 · ghế 2"],
    ["ev-0094", "09:39:45", R2, "JUDGE", { 1: -5 }, null, "sai", "Lượt chung câu 9 · ghế 1"],
    ["ev-0098", "09:40:25", R2, "JUDGE", { 2: 0 }, null, "huy", "Lượt chung câu 10 · ghế 2"],
    ["ev-0102", "09:41:05", R2, "JUDGE", { 3: 10 }, null, "dung", "Lượt chung câu 11 · ghế 3"],
    ["ev-0106", "09:41:45", R2, "JUDGE", { 1: 10 }, null, "dung", "Lượt chung câu 12 · ghế 1"],
    ["ev-0108", "09:42:30", null, "SCORE_ADJUST", { 3: 5 }, null, null, "Chỉnh điểm tay ghế 3",
      { reason: "Cộng bù câu 6 lượt chung theo đề nghị của MC." }],
    ["ev-0109", "09:43:05", null, "REVERT", { 3: -5 }, null, null, "Hoàn nguyên chỉnh điểm tay ghế 3",
      { reason: "MC rút lại đề nghị sau khi xem lịch sử chuông.", revertOf: "ev-0108" }],
    ["ev-0118", "09:46:20", R3, "JUDGE", { 1: 10 }, "vc-02#2", "dung", "Hàng ngang 2 · ghế 1"],
    ["ev-0119", "09:46:20", R3, "JUDGE", { 2: 10 }, "vc-02#2", "dung", "Hàng ngang 2 · ghế 2"],
    ["ev-0120", "09:46:20", R3, "JUDGE", { 3: 0 }, "vc-02#2", "sai", "Hàng ngang 2 · ghế 3"],
    ["ev-0127", "09:47:40", R3, "JUDGE", { 1: 0 }, "vc-02#4", "sai", "Hàng ngang 4 · ghế 1"],
    ["ev-0128", "09:47:40", R3, "JUDGE", { 2: 10 }, "vc-02#4", "dung", "Hàng ngang 4 · ghế 2"],
    ["ev-0129", "09:47:40", R3, "JUDGE", { 3: 0 }, "vc-02#4", "sai", "Hàng ngang 4 · ghế 3 (không gửi bài)"],
    ["ev-0138", "09:49:12", R3, "JUDGE", { 1: 0 }, "vc-02#3", "sai", "Hàng ngang 3 · ghế 1"],
    ["ev-0139", "09:49:12", R3, "JUDGE", { 2: 0 }, "vc-02#3", "sai", "Hàng ngang 3 · ghế 2"],
    ["ev-0140", "09:49:12", R3, "JUDGE", { 3: 10 }, "vc-02#3", "dung", "Hàng ngang 3 · ghế 3"],
    ["ev-0143", "09:49:45", R3, "JUDGE", { 1: 0 }, "vc-02#cnv", "sai", "Chướng ngại vật · ghế 1 — bị loại khỏi vòng"],
    ["ev-0150", "09:50:20", R3, "JUDGE", { 2: 40 }, "vc-02#cnv", "dung", "Chướng ngại vật · ghế 2 — 40 điểm"],
    ["ev-0160", "10:00:20", R4, "JUDGE_BOARD", { 1: 30, 2: 40, 3: 0 }, "TT-0005", null, "Tăng tốc câu 1 — cả bảng"],
    ["ev-0164", "10:01:40", R4, "JUDGE_BOARD", { 1: 40, 2: 30, 3: 20 }, "TT-0002", null, "Tăng tốc câu 2 — cả bảng"],
    ["ev-0168", "10:05:30", R4, "JUDGE_BOARD", { 1: 40, 2: 0, 3: 0 }, "TT-0003", null, "Tăng tốc câu 3 — cả bảng"],
    ["ev-0172", "10:07:20", R4, "JUDGE_BOARD", { 1: 30, 2: 40, 3: 0 }, "TT-0004", null, "Tăng tốc câu 4 — cả bảng"],
    ["ev-0178", "10:11:35", R5, "JUDGE", { 2: 20 }, "VD-0001", "dung", "Về đích ghế 2 · bước 1 (20 điểm)"],
    ["ev-0181", "10:12:40", R5, "JUDGE", { 2: 0 }, "VD-0002", "sai", "Về đích ghế 2 · bước 2 (20 điểm) — mở quyền cướp"],
    ["ev-0182", "10:12:55", R5, "JUDGE", { 3: -10 }, "VD-0002", "sai", "Cướp quyền · ghế 3 sai, −½ giá trị"],
    ["ev-0185", "10:13:50", R5, "JUDGE", { 2: 0 }, null, "sai", "Về đích ghế 2 · bước 3 (30 điểm) — không ai cướp"],
    ["ev-0190", "10:15:30", R5, "JUDGE", { 1: 20 }, "VD-0003", "dung", "Về đích ghế 1 · bước 1 (20 điểm)"],
    ["ev-0194", "10:16:35", R5, "JUDGE", { 1: -30 }, "VD-0004", "sai", "Về đích ghế 1 · bước 2 (30 điểm, có Ngôi sao hy vọng) — mở quyền cướp"],
    ["ev-0195", "10:16:50", R5, "JUDGE", { 3: -15 }, "VD-0004", "sai", "Cướp quyền · ghế 3 sai, −½ giá trị"],
    ["ev-0198", "10:17:40", R5, "JUDGE", { 1: 30 }, "VD-0005", "dung", "Về đích ghế 1 · bước 3 (30 điểm)"],
    ["ev-0203", "10:19:20", R5, "JUDGE", { 3: -30 }, null, "sai", "Về đích ghế 3 · bước 1 (30 điểm, có Ngôi sao hy vọng) — mở quyền cướp"],
    ["ev-0204", "10:19:35", R5, "JUDGE", { 2: -15 }, null, "sai", "Cướp quyền · ghế 2 sai, −½ giá trị"],
    ["ev-0207", "10:20:30", R5, "JUDGE", { 3: 0 }, "VD-0006", "sai", "Về đích ghế 3 · bước 2 (30 điểm, thực hành) — không đạt, không ai cướp"],
    ["ev-0210", "10:21:30", R5, "JUDGE", { 3: 0 }, null, "sai", "Về đích ghế 3 · bước 3 (30 điểm) — không ai cướp"],
    ["ev-0221", "10:33:16", R6, "TIE_BREAK_RESOLVED", {}, "VD-0008", "dung", "Câu hỏi phụ — ghế 1 thắng, giành vị trí Nhất",
      { tieBreak: { seats: [1, 2], winnerSeat: 1, method: "answer" } }]
  ].map(function (r) {
    var x = r[8] || {};
    var key = r[5];
    var vc = key && key.indexOf("vc-") === 0 ? key.split("#") : null;
    return {
      id: r[0], at: T(r[1]), round: r[2], run: r[2] ? 1 : null, kind: r[3], deltas: r[4],
      questionId: vc ? null : key,
      obstacle: vc ? { setId: vc[0], row: vc[1] === "cnv" ? "obstacle" : Number(vc[1]) } : null,
      verdict: r[6], label: r[7], by: holderAt(ms(T(r[1]))).userId,
      reason: x.reason || null, revertOf: x.revertOf || null, tieBreak: x.tieBreak || null
    };
  });

  /* ---------- Từng trạng thái: mốc ảnh chụp, câu đang xét, khuyến nghị ---------- */
  var STATES = {
    "lobby": { at: T("09:14:30"),
      rec: { kind: "vong", text: "Mở Khởi động — lượt riêng, bắt đầu từ ghế 1. Ghế 4 bỏ thi: bỏ qua lượt bằng tay.", seat: 1, rule: "GR-001 · GR-036 C5b · thứ tự vòng do admin quyết (GR-030 C4)" } },
    "kd-rieng-mo": { at: T("09:24:08.900"),
      rec: { kind: "cau", text: "Chấm câu 3 của ghế 2 bất cứ lúc nào — đồng hồ không khoá nút chấm.", seat: 2, rule: "GR-001, GR-002" } },
    "kd-rieng-khep": { at: T("09:24:13"),
      rec: { kind: "cau", text: "Câu kế tiếp: câu 4/6 của ghế 2; hết lượt ghế 2 thì sang ghế 3.", seat: 2, rule: "GR-001" } },
    "kd-chung-mo": { at: T("09:38:19"),
      rec: { kind: "cau", text: "Bấm bắt đầu tính giờ khi MC đọc xong câu — thí sinh có 3 giây để bấm chuông.", seat: null, rule: "GR-003, GR-033" } },
    "kd-chung-gianh-quyen": { at: T("09:38:21.612"),
      rec: { kind: "cau", text: "Chấm ghế 3: Đúng +10 điểm, Sai −5 điểm, Huỷ kết quả không đổi điểm.", seat: 3, rule: "GR-004" } },
    "kd-chung-khep": { at: T("09:38:26"),
      rec: { kind: "cau", text: "Câu kế tiếp: câu 8/12 lượt chung.", seat: null, rule: "GR-004 C6" } },
    "vcnv-chon-hang": { at: T("09:48:31"),
      rec: { kind: "luot", text: "Tới lượt ghế 3 chọn hàng ngang — ghế 1 và 2 đã chọn.", seat: 3, rule: "GR-007" },
      vcnv: { asked: [2, 4], eliminated: [] } },
    "vcnv-hang-mo": { at: T("09:48:51.400"), q: "vc-02#3",
      rec: { kind: "cau", text: "Chấm được sau khi hết giờ 5 giây. Ghế 1 đã bấm Mở chướng ngại vật — đang chờ duyệt.", seat: null, rule: "GR-008, QĐ-109" },
      vcnv: { asked: [2, 4, 3], eliminated: [] } },
    "vcnv-hang-khep": { at: T("09:49:14"), q: "vc-02#3",
      rec: { kind: "tin-hieu", text: "Duyệt yêu cầu Mở chướng ngại vật của ghế 1 — xác nhận lúc này thì Chướng ngại vật được 40 điểm (đã hỏi 3 hàng).", seat: 1, rule: "GR-009 C7" },
      vcnv: { asked: [2, 4, 3], eliminated: [] } },
    "vcnv-mo-cnv": { at: T("09:50:10"),
      rec: { kind: "cau", text: "Chấm Chướng ngại vật của ghế 2: Đúng +40 điểm; Sai thì bị loại khỏi vòng; Huỷ kết quả thì nút Mở chướng ngại vật mở lại.", seat: 2, rule: "GR-009, GR-010" },
      vcnv: { asked: [2, 4, 3], eliminated: [1] } },
    "tam-dung": { at: T("09:57:10"),
      rec: { kind: "vong", text: "Vòng kế theo thứ tự luật: Tăng tốc. Tắt banner tạm dừng trước khi mở vòng.", seat: null, rule: "GR-030 C4, QĐ-050" } },
    "tang-toc-mo": { at: T("10:01:11.600"), q: "TT-0002",
      rec: { kind: "cau", text: "Chấm và chốt câu được từ 10:01:25 (hết giờ + 5 giây).", seat: null, rule: "GR-015, QĐ-109" } },
    "tang-toc-khep": { at: T("10:01:45"), q: "TT-0002",
      rec: { kind: "cau", text: "Câu kế tiếp: câu 3/4 Tăng tốc.", seat: null, rule: "GR-013" } },
    "ket-qua-bo-do": { at: T("10:03:40"), rec: null,
      closure: { closedReason: "bo-do", at: T("10:03:40"), by: "u-02", reason: "Mất điện hội trường lúc 10:03, không thể tiếp tục." } },
    "gianh-quyen": { at: T("10:04:50"), q: "TT-0003",
      rec: { kind: "cau", text: "Câu 3/4 đang chạy — chấm được từ 10:05:10 (hết giờ + 5 giây).", seat: null, rule: "GR-015" } },
    "mat-ket-noi": { at: T("10:11:24"),
      rec: { kind: "ghe", text: "Máy không tự loại ghế 3 — vòng vẫn chạy tiếp trong lúc chờ.", seat: 3, rule: "GR-036 C2, C3" } },
    "ve-dich-chon-goi": { at: T("10:14:40"),
      rec: { kind: "luot", text: "Lượt kế: ghế 1 — điểm cao nhất trong các ghế chưa thi.", seat: 1, rule: "GR-016",
        basis: [{ seat: 1, score: 215 }, { seat: 3, score: 25 }, { seat: 4, score: 0, note: "bỏ thi — bỏ qua bằng tay" }] } },
    "ve-dich-mo": { at: T("10:16:18"),
      rec: { kind: "cau", text: "Câu có Ngôi sao hy vọng: Đúng +60 điểm; Sai −30 điểm và mở 5 giây cho ghế khác cướp quyền.", seat: 1, rule: "GR-021" } },
    "ve-dich-cuop": { at: T("10:16:37.200"),
      rec: { kind: "cau", text: "Chấm ghế 3 (người cướp quyền): Đúng thì ghế 3 +30 điểm, ghế 1 không bị trừ thêm; Sai thì ghế 3 −15 điểm.", seat: 3, rule: "GR-020 C5, GR-021 C5" } },
    "ve-dich-khep": { at: T("10:16:52"),
      rec: { kind: "cau", text: "Câu kế tiếp: bước 3/3 của ghế 1 (30 điểm).", seat: 1, rule: "GR-018" } },
    "cau-phu-mo": { at: T("10:33:09"),
      rec: { kind: "cau", text: "Chờ chuông trong 15 giây — chỉ ghế 1 và 2 (đang hoà điểm) được bấm.", seat: null, rule: "GR-023, GR-024" } },
    "cau-phu-khep": { at: T("10:33:18"),
      rec: { kind: "chot-tran", text: "Về phòng chờ trận và bấm Chốt trận lần hai để đóng sổ.", seat: null, rule: "GR-022 C7" } },
    "ket-qua": { at: T("10:41:00"), rec: null,
      closure: { closedReason: "hoan-thanh", at: T("10:40:30"), by: "u-01", reason: null } }
  };

  /* ---------- Dựng ảnh chụp ops theo mốc ---------- */
  function holderAt(t) {
    return HOLDERS.filter(function (h) { return ms(h.from) <= t && (!h.to || ms(h.to) > t); })[0];
  }

  function controlAt(t) {
    var h = holderAt(t);
    var drop = DROPS.filter(function (d) {
      return d.userId === h.userId && ms(d.from) <= t && (!d.to || ms(d.to) > t);
    })[0];
    var takeovers = TAKEOVERS.filter(function (k) { return ms(k.at) <= t; }).map(function (k) {
      var decided = k.decidedAt && ms(k.decidedAt) <= t;
      return { id: k.id, by: USERS[k.by], at: k.at, approver: USERS[k.mc],
        status: decided ? k.decision : "cho-mc-duyet", decidedAt: decided ? k.decidedAt : null };
    });
    return {
      holder: USERS[h.userId], since: h.from, connected: !drop, disconnectedSince: drop ? drop.from : null,
      pendingTakeover: takeovers.filter(function (k) { return k.status === "cho-mc-duyet"; })[0] || null,
      takeovers: takeovers
    };
  }

  function seatsAt(t) {
    return SEAT_NOS.map(function (no) {
      if (FORFEIT[no]) return { no: no, connection: "bo-thi", offlineSince: null, offlineMs: 0, overThreshold: false, history: [] };
      var periods = DISCONNECTS.filter(function (d) { return d.seat === no && ms(d.from) <= t; });
      var open = periods.filter(function (d) { return !d.to || ms(d.to) > t; })[0];
      var offlineMs = open ? t - ms(open.from) : 0;
      return {
        no: no, connection: open ? "mat-ket-noi" : "truc-tuyen",
        offlineSince: open ? open.from : null, offlineMs: offlineMs,
        overThreshold: offlineMs > RULE.disconnectGraceMs,   /* biên đóng: đúng 120 000 ms vẫn trong ngưỡng */
        history: periods.map(function (d) { return { from: d.from, to: d.to && ms(d.to) <= t ? d.to : null }; })
      };
    });
  }

  function signalView(s, t) {
    var pending = !!s.decidedAt && ms(s.decidedAt) > t;
    var done = ms(s.doneAt) <= t;
    return {
      id: s.id, at: s.at, seat: s.seat, type: s.type, target: s.target, row: s.row, by: s.by,
      outcome: pending ? "cho-duyet" : s.outcome,
      decidedAt: pending ? null : s.decidedAt,
      verdict: done ? s.verdict : null,
      note: pending ? null : s.note
    };
  }

  function queueAt(t) {
    var seen = SIGNALS.filter(function (s) { return ms(s.at) <= t; });
    return {
      active: seen.filter(function (s) { return ms(s.doneAt) > t; }).map(function (s) { return signalView(s, t); }),
      history: seen.map(function (s) { return signalView(s, t); })
    };
  }

  /* GR-006/015/035: bản tới đúng hạn chót được ghi nhận (biên đóng); quá hạn trong padding
     giữ và tô đỏ; sau padding server từ chối; bản rỗng bỏ qua. Mốc xếp hạng = lần ĐẦU
     khai nội dung đó (y hệt sau trim thì không cập nhật). */
  function submissionsAt(key, t) {
    var q = key && QTIMES[key];
    if (!q) return null;
    var start = ms(q.timer), deadline = start + q.durationMs, hardEnd = deadline + RULE.latePaddingMs;
    var firstSeen = {}, recordedBySeat = {};
    return SUBS.filter(function (s) { return s.key === key && ms(s.at) <= t; }).map(function (s) {
      var at = ms(s.at), text = s.text.trim();
      var o = { seat: s.seat, text: s.text, at: s.at, tMs: at - start, outcome: null, recorded: false, rankTMs: null };
      if (!text) o.outcome = "bo-qua";
      else if (at <= deadline) o.outcome = "ghi-nhan";
      else if (at <= hardEnd) o.outcome = "qua-han";
      else o.outcome = "bi-tu-choi";
      if (o.outcome === "ghi-nhan") {
        var seen = firstSeen[s.seat] || (firstSeen[s.seat] = {});
        if (seen[text] == null) seen[text] = o.tMs;
        o.rankTMs = seen[text];
        if (recordedBySeat[s.seat]) recordedBySeat[s.seat].recorded = false;
        o.recorded = true;
        recordedBySeat[s.seat] = o;
      }
      return o;
    });
  }

  function eventsAt(t) {
    return EVENTS.filter(function (e) { return ms(e.at) <= t; });
  }

  function reduceScores(events) {
    var s = {};
    SEAT_NOS.forEach(function (no) { s[no] = 0; });
    events.forEach(function (e) {
      Object.keys(e.deltas).forEach(function (no) { s[no] += e.deltas[no]; });
    });
    return s;
  }

  function vcnvAt(v) {
    if (!v) return null;
    var n = v.asked.length;
    return { setId: "vc-02", asked: v.asked, eliminated: v.eliminated,
      band: n === 0 ? RULE.obstacleBand[0] : RULE.obstacleBand[n - 1] };
  }

  var out = {};
  Object.keys(STATES).forEach(function (id) {
    var st = STATES[id], t = ms(st.at), events = eventsAt(t);
    out[id] = {
      at: st.at,
      rule: RULE,
      control: controlAt(t),
      seats: seatsAt(t),
      queue: queueAt(t),
      submissions: submissionsAt(st.q, t),
      recommendation: st.rec,
      vcnv: vcnvAt(st.vcnv),
      closure: st.closure ? { closedReason: st.closure.closedReason, at: st.closure.at, by: USERS[st.closure.by], reason: st.closure.reason } : null,
      events: events,
      scores: reduceScores(events)
    };
  });
  return out;
})();
