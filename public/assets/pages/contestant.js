/* ============================================================================
   S-05 Màn thi đấu của thí sinh (specs/008 toàn bộ; specs/006 phần máy thí sinh)
   - Chỉ đọc ảnh chụp public mock/scenario/<id>.js. Phần riêng máy một ghế nằm
     ở mock/contestant-me.js (theo id kịch bản) và CHỈ áp khi ghế đang xem trùng me.seat. KHÔNG nạp
     admin-data.js/ops-data.js: đáp án chỉ hiện khi ảnh chụp câu khép mang nó.
   - Control không bấm được (QĐ-112): mất nghĩa ở pha này ⇒ KHÔNG render; có
     nghĩa nhưng luật cấm ⇒ render disabled KÈM NHÃN (sáu nhãn khác nhau).
   - Chuông và "Mở chướng ngại vật" nổ ở pointerdown chuột trái qua
     KD.bindBuzzer; trạng thái nút đổi ĐỒNG BỘ trong handler, trước mọi việc
     bất đồng bộ (FR-003, tiêu chí độ trễ bấm → vẽ). Outcome báo bằng nhãn trên
     chính nút (QĐ-114), không toast.
   - Phía thí sinh không dialog, không rút lại — trừ chọn hàng ngang ở mode
     nhập liệu (dialog không đóng bằng Esc, xác nhận xong khoá nút, admin bấm
     No thì mở lại).
   - Chữ trên màn KHÔNG nhắc tới admin / ban tổ chức hay thao tác vận hành:
     chờ duyệt ghi trung tính "chờ xác nhận"; điều chỉnh điểm ghi dưới tên
     "Hệ thống" (mock/contestant-me.js KD_CONTESTANT_NOTICES).
   - Mode trả lời là cấu hình CẤP CONTEST; ?mode= và ô chọn trong thanh demo chỉ
     là công cụ demo để xem cả hai nhánh. ?seat= đổi ghế đang xem.
   ========================================================================== */
(function () {
  "use strict";

  var esc = KD.esc;
  var fmt = VI.fmt;

  var S = {
    loading: "Đang tải trạng thái trận…",
    loadError: "Không tải được trạng thái trận.",
    retry: "Thử lại",
    areaStage: "Câu hỏi và vòng thi",
    areaAction: "Thao tác của bạn",
    areaScore: "Bảng điểm",
    room: "Phòng {code}",
    me: "Ghế {n} · {name}",
    myScore: "Điểm của bạn",
    notices: VI.scoreNotice.aria,
    notice: VI.scoreNotice,
    online: "Đã kết nối",
    reconnecting: "Đang kết nối lại",
    scoreTitle: "Bảng điểm",
    you: "Bạn",
    conn: {
      lost: "Mất kết nối — đang kết nối lại… Ghế của bạn vẫn được giữ, đồng hồ vẫn chạy.",
      back: "Đã kết nối lại."
    },
    pause: "Trận đang tạm dừng",
    lobby: {
      title: "Phòng chờ",
      seat: "Bạn thi ở ghế {n} — {name}, {school}.",
      modeStage: "Chế độ sân khấu: ở Khởi động, Về đích và Câu hỏi phụ bạn nói đáp án; Vượt chướng ngại vật và Tăng tốc luôn gõ máy.",
      modeInput: "Chế độ nhập liệu: bạn gõ đáp án ở mọi vòng.",
      keys: "Chuông chỉ bấm bằng chuột · Enter gửi đáp án · Esc xoá ô nhập.",
      entered: "Đã vào trận",
      res: "Máy này không hỗ trợ: {list}",
      resKb: "khoá phím Esc",
      resFs: "toàn màn hình",
      resWake: "giữ màn sáng",
      waiting: "Chờ bắt đầu vòng"
    },
    blocked: {
      forfeit: "Ghế {n} là ghế bỏ thi — không có thao tác nào, điểm luôn 0.",
      disabled: "Ghế {n} đã bị vô hiệu hoá."
    },
    finished: {
      done: "Trận đã hoàn thành — thứ hạng ở bảng điểm",
      abandoned: "Trận bỏ dở — không xếp hạng",
      msg: "Trận đã kết thúc"
    },
    q: {
      waiting: "Chờ câu hỏi",
      letters: "{n} chữ cái",
      star: "Ngôi sao hy vọng",
      closed: "Câu đã khép",
      verdict: "Kết quả: {v}",
      stealVerdict: "Ghế {n} cướp quyền: {v}",
      media: { image: "Hình ảnh", video: "Video", audio: "Âm thanh" }
    },
    clock: {
      idle: "Chưa tính giờ",
      stopped: "Đồng hồ đã dừng",
      timeUp: "Hết giờ",
      steal: "Thời gian cướp quyền"
    },
    verdict: { dung: "Đúng", sai: "Sai", huy: "Huỷ kết quả", "bo-qua": "Bỏ qua — không ai giành quyền" },
    bz: {
      ready: "Bấm chuông",
      sending: "Đã bấm — đang gửi",
      won: "Bạn đã giành quyền trả lời",
      tro: "Có người giành quyền trước bạn",
      pending: "Đang chờ xác nhận",
      wrong: "Khoá — bạn đã trả lời sai câu này",
      usedUp: "Khoá — đã dùng hết quyền bấm",
      notTurn: "Khoá — chưa tới lượt bạn",
      someoneHolds: "Ghế {n} đang giữ quyền.",
      stealHint: "Ghế {n} vừa trả lời sai — bấm chuông để cướp quyền.",
      wonStage: "Bạn giữ quyền — trả lời bằng lời.",
      wonInput: "Bạn giữ quyền — gõ đáp án ở ô trả lời."
    },
    cnv: {
      ready: "Mở chướng ngại vật",
      sending: "Đã bấm — đang gửi",
      pending: "Mở chướng ngại vật — đang chờ xác nhận",
      confirmed: "Đã xác nhận — chờ kết quả",
      rejected: "Không được xác nhận — bạn bấm lại được.",
      otherClaim: "Ghế {n} đang trả lời Chướng ngại vật."
    },
    obstacle: "Chướng ngại vật",
    obstacleHidden: "Chướng ngại vật: chưa lộ",
    eliminated: "Bạn đã bị loại khỏi vòng Vượt chướng ngại vật — điểm hàng ngang giữ nguyên.",
    row: {
      title: "Chọn hàng ngang",
      btn: "Hàng {n} · {l} chữ cái",
      waitBtn: "Hàng {n} — chờ xác nhận",
      wait: "Hàng {n} đang chờ xác nhận",
      used: "Lượt chọn hàng ngang đã dùng — hàng {n} đã được chấp nhận",
      notTurn: "Chưa tới lượt bạn — lượt chọn của ghế {n}",
      rejected: "Hàng {n} không được xác nhận — chọn lại được, bạn không mất lượt.",
      keys: "Phím 1-4 cũng chọn được hàng.",
      stageTurn: "Tới lượt bạn chọn hàng ngang — nói số hàng.",
      stageOther: "Lượt chọn hàng ngang của ghế {n}.",
      dlgTitle: "Chọn hàng ngang số {n}?",
      dlgBody: "Xác nhận xong, nút chọn khoá lại cho tới khi hàng được xác nhận. Nếu không được xác nhận, nút mở lại và bạn không mất lượt.",
      dlgOk: "Chọn hàng {n}",
      dlgCancel: "Chọn lại",
      sent: "Đã gửi hàng {n} — chờ xác nhận"
    },
    vd: {
      mine: "Lượt Về đích của bạn",
      other: "Lượt Về đích của ghế {n}",
      pkg: "Gói câu",
      noPkg: "Chưa chọn gói",
      locked: "Gói đã khoá",
      open: "Đổi được tới khi câu đầu tiên hiển thị.",
      stagePick: "Nói gói câu bạn chọn.",
      pickSent: "Đã gửi gói {p} — bản cuối được tính",
      current: "đang hỏi",
      starBtn: "Đặt Ngôi sao hy vọng cho câu {n} · {p} điểm",
      starUsed: "Ngôi sao hy vọng đã dùng",
      starHint: "Có hiệu lực ngay, không rút lại được.",
      starSent: "Đã đặt Ngôi sao hy vọng cho câu {n}",
      starStage: "Ngôi sao hy vọng: nói trước khi câu hiển thị.",
      mainStage: "Câu của bạn — trả lời bằng lời.",
      mainSteal: "Các ghế khác đang được cướp quyền câu này.",
      watch: "Lượt Về đích của ghế {n}. Chuông cướp quyền mở khi ghế {n} trả lời sai."
    },
    kd: {
      mine: "Lượt riêng của bạn",
      mineStage: "Lượt riêng của bạn — trả lời bằng lời.",
      other: "Lượt riêng của ghế {n} — bạn theo dõi.",
      closed: "Câu đã khép — chờ câu kế."
    },
    tb: {
      group: "Câu hỏi phụ phân định ghế {seats}.",
      notIn: "Bạn không thuộc nhóm phân định — theo dõi.",
      resolved: "Ghế {n} thắng phân định.",
      beforeStart: "Chờ bắt đầu tính giờ để bấm chuông."
    },
    ans: {
      label: "Đáp án",
      placeholder: "Gõ đáp án, Enter để gửi",
      send: "Gửi",
      again: "Sửa và gửi lại được tới hết giờ — bản cuối được tính.",
      againSteal: "Gửi lại được tới khi chấm — bản cuối được tính.",
      empty: "Bản rỗng không được gửi — bản đã ghi nhận giữ nguyên",
      sending: "Đang gửi…",
      sentToast: "Đã gửi: “{text}”",
      receipt: "Đã nhận “{text}” lúc {at}.",
      sameMark: "Trùng bản trước — thời điểm xếp hạng giữ nguyên ({at}).",
      timeUp: "Đã hết giờ — không nhận thêm bản gửi."
    },
    subs: {
      title: "Bài làm các ghế",
      rank: "Hạng {n}",
      time: "{t} giây"
    },
    demo: {
      mode: "Chế độ",
      modeAuto: "Theo contest ({m})",
      seat: "Ghế",
      seatAuto: "Theo kịch bản (ghế {n})",
      bz: "Nhãn chuông",
      bzAuto: "Theo kịch bản",
      rowYes: "Mô phỏng: hàng được xác nhận",
      rowNo: "Mô phỏng: hàng bị từ chối",
      cnvNo: "Mô phỏng: Mở CNV bị từ chối",
      reconnect: "Mô phỏng nối lại",
      unpause: "Mô phỏng: hết tạm dừng",
      hub: "Về hub"
    }
  };

  /* RuleConfig preset O26_DEFAULT@1 (dữ liệu giả): hai mức điểm gói Về đích.
     Không hard-code trong giao diện — gói được sinh từ mảng này (FR-054). */
  var RULE = { veDichLevels: [20, 30], veDichPackSize: 3 };

  var STATES = [
    { id: "lobby", label: "a · Phòng chờ" },
    { id: "kd-rieng-mo", label: "b · KĐ riêng — mở" },
    { id: "kd-rieng-khep", label: "b · KĐ riêng — khép" },
    { id: "kd-chung-mo", label: "c · KĐ chung — mở" },
    { id: "kd-chung-gianh-quyen", label: "c · KĐ chung — giành quyền" },
    { id: "kd-chung-khep", label: "c · KĐ chung — khép" },
    { id: "vcnv-chon-hang", label: "d/e · VCNV — chọn hàng" },
    { id: "vcnv-hang-mo", label: "d/e · VCNV — hàng mở" },
    { id: "vcnv-hang-khep", label: "d/e · VCNV — hàng khép" },
    { id: "vcnv-mo-cnv", label: "d/e · VCNV — trả lời CNV" },
    { id: "tang-toc-mo", label: "f · Tăng tốc — mở" },
    { id: "tang-toc-khep", label: "f · Tăng tốc — khép" },
    { id: "gianh-quyen", label: "f · Tăng tốc — câu 3" },
    { id: "ve-dich-chon-goi", label: "g · VĐ — chọn gói" },
    { id: "ve-dich-mo", label: "g · VĐ — câu mở" },
    { id: "ve-dich-cuop", label: "g · VĐ — cướp 5 giây" },
    { id: "ve-dich-khep", label: "g · VĐ — khép" },
    { id: "cau-phu-mo", label: "h · Câu phụ — mở" },
    { id: "cau-phu-khep", label: "h · Câu phụ — khép" },
    { id: "mat-ket-noi", label: "i · Mất kết nối" },
    { id: "tam-dung", label: "i · Tạm dừng" },
    { id: "ket-qua", label: "Kết quả" },
    { id: "ket-qua-bo-do", label: "Kết quả — bỏ dở" }
  ];

  /* Nhãn chuông theo me.buzzer (schema) + một trạng thái chuyển tiếp cục bộ.
     [data-state, icon, nhãn, disabled]. Sáu khoá theo luật đều khác nhãn. */
  var BZ = {
    "san-sang": ["open", "bell", S.bz.ready, false],
    "dang-gui": ["pressed", "loading", S.bz.sending, true],
    "da-gianh-quyen": ["won", "check-circle", S.bz.won, true],
    "tro": ["lost", "stop", S.bz.tro, true],
    "cho-duyet": ["pressed", "clock-circle", S.bz.pending, true],
    "khoa-da-sai": ["locked", "lock", S.bz.wrong, true],
    "khoa-het-quyen": ["locked", "lock", S.bz.usedUp, true],
    "khoa-chua-toi-luot": ["locked", "lock", S.bz.notTurn, true]
  };
  var CNV = {
    "san-sang": ["open", "unlock", S.cnv.ready, false],
    "dang-gui": ["pressed", "loading", S.cnv.sending, true],
    "cho-duyet": ["pressed", "clock-circle", S.cnv.pending, true],
    "da-xac-nhan": ["won", "check-circle", S.cnv.confirmed, true]
  };
  var VERDICT_TONE = { dung: ["ok", "check-circle"], sai: ["err", "close-circle"], huy: ["warn", "stop"], "bo-qua": ["", "info-circle"] };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var elTop = $("#ct-top"), elConn = $("#ct-conn"), elMain = $("#kd-main");
  var elStage = $("#ct-stage"), elAction = $("#ct-action"), elScore = $("#ct-score"), elPause = $("#ct-pause");
  elStage.setAttribute("aria-label", S.areaStage);
  elAction.setAttribute("aria-label", S.areaAction);
  elScore.setAttribute("aria-label", S.areaScore);
  elPause.setAttribute("role", "img");
  elPause.setAttribute("aria-label", S.pause);
  elPause.innerHTML = KD.icon("pause-circle");

  var sc = null;            /* ảnh chụp đang hiển thị */
  var loadedAt = 0;         /* mốc nạp — đồng hồ dựng từ hạn chót, không đặt lại */
  var gen = 0;              /* thế hệ render — chặn callback trễ của trạng thái cũ */
  var view = null;          /* { seat, mode, priv, seatRow } */
  var ui = null;            /* trạng thái cục bộ của máy trong ảnh chụp hiện tại */
  var timers = [];
  var clockH = null;
  var entered = null;       /* kết quả KD.enterMatch */
  var seatParam = +KD.param("seat") || null;
  var modeParam = KD.param("mode");
  if (modeParam !== "stage" && modeParam !== "input") modeParam = null;

  function resetUi() {
    ui = { buzzer: null, buzzerDemo: "", cnv: null, cnvNote: false, row: { st: "live", n: null },
      pkg: null, star: null, recorded: null, conn: null, unpaused: false, dialog: false };
  }

  function setParam(k, v) {
    try {
      var u = new URL(location.href);
      if (v == null || v === "") u.searchParams.delete(k); else u.searchParams.set(k, v);
      history.replaceState(null, "", u.toString());
    } catch (e) { /* file:// có thể chặn replaceState — không ảnh hưởng demo */ }
  }

  /* ------------------------------------------------------------ dữ liệu -- */
  function seatOf(n) { return (sc.seats || []).filter(function (s) { return s.no === n; })[0] || null; }
  function q() { return sc.question; }
  function round() { return sc.round || {}; }
  function serverNow() { return Date.parse(sc.at) + (Date.now() - loadedAt); }
  function clockNow() {
    var c = sc.clock;
    if (!c) return null;
    var rem = c.running ? c.remainingMs - (Date.now() - loadedAt) : c.remainingMs;
    return { durationMs: c.durationMs, remainingMs: Math.max(0, rem), running: !!c.running && rem > 0 };
  }
  function hasAnswer(question) {
    return !!question && question.phase === "closed" && Object.prototype.hasOwnProperty.call(question, "answer");
  }

  function computeView() {
    var me = (window.KD_CONTESTANT_ME || {})[sc.id] || null;
    var seat = seatParam || (me && me.seat) || round().turnSeat || 1;
    if (!seatOf(seat)) seat = sc.seats[0] ? sc.seats[0].no : 1;
    view = {
      seat: seat,
      seatRow: seatOf(seat),
      mode: modeParam || (sc.match && sc.match.mode) || "stage",
      /* Phần riêng máy chỉ thuộc về đúng ghế me.seat */
      priv: me && me.seat === seat ? me : {}
    };
  }
  function blocked() { var s = view.seatRow; return s && (s.status === "forfeit" || s.status === "disabled"); }
  function paused() { return !!(sc.match && sc.match.paused) && !ui.unpaused; }
  function holderSeat() {
    if (ui.buzzer === "da-gianh-quyen") return view.seat;
    var vd = sc.veDich;
    if (vd && vd.steal && vd.steal.holderSeat) return vd.steal.holderSeat;
    return sc.buzzer ? sc.buzzer.holderSeat : null;
  }

  /* Chuông có NGHĨA ở pha này không (ngoài cửa sổ ⇒ không render — GR-034 C6) */
  function buzzerCtx() {
    var r = round(), qq = q(), b = sc.buzzer, s = view.seat;
    if (!sc.round || !qq || blocked() || sc.match.status === "FINISHED") return null;
    if (r.type === "khoi-dong" && r.phase === "chung" && b && b.state !== "closed" &&
      (qq.phase === "shown" || qq.phase === "open")) return { kind: "chung" };
    var vd = sc.veDich;
    if (r.type === "ve-dich" && vd && vd.steal && vd.steal.open && s !== vd.seat) return { kind: "cuop" };
    var tb = sc.tieBreak;
    if (r.type === "cau-phu" && tb && !tb.resolved && tb.seats.indexOf(s) >= 0 && qq.phase === "open" &&
      b && b.state !== "closed") return { kind: "phu" };
    return null;
  }
  function buzzerKey() {
    if (ui.buzzerDemo) return ui.buzzerDemo;
    if (ui.buzzer) return ui.buzzer;
    if (view.priv.buzzer) return view.priv.buzzer;
    var h = sc.veDich && sc.veDich.steal ? sc.veDich.steal.holderSeat : (sc.buzzer && sc.buzzer.holderSeat);
    return h === view.seat ? "da-gianh-quyen" : "san-sang";
  }

  /* Nút "Mở chướng ngại vật": mất nghĩa khi bị loại hoặc CNV đã lộ (GR-009 C9, C10) */
  function cnvCtx() {
    var r = round(), v = sc.vcnv;
    if (r.type !== "vcnv" || !v || blocked() || sc.match.status !== "RUNNING") return null;
    if (view.seatRow.eliminated || (v.obstacle && v.obstacle.state === "mo")) return null;
    var key = ui.cnv || view.priv.cnv || (v.claim && v.claim.seat === view.seat ? "da-xac-nhan" : "san-sang");
    return key === "an" ? null : { key: key };
  }

  /* Pha chọn hàng ngang: có người tới lượt, chưa câu hàng ngang nào đang hỏi */
  function rowPhase() {
    var r = round(), v = sc.vcnv;
    return r.type === "vcnv" && v && !q() && r.turnSeat != null && !blocked() &&
      !view.seatRow.eliminated && v.obstacle.state !== "mo";
  }
  function rowSelectable() {
    if (!rowPhase() || view.mode !== "input" || round().turnSeat !== view.seat) return null;
    if (ui.row.st !== "live" && ui.row.st !== "reopen") return null;
    return sc.vcnv.rows.filter(function (r) { return r.state === "cho"; }).map(function (r) { return r.no; });
  }

  /* Ô nhập đáp án: null khi không có nghĩa; deadline=false khi mốc đóng là cú chấm của admin */
  function answerCtx() {
    var r = round(), qq = q(), s = view.seat, input = view.mode === "input";
    if (!qq || qq.phase !== "open" || blocked() || sc.match.status === "FINISHED") return null;
    if (r.type === "tang-toc") return { deadline: true, tt: true };
    if (r.type === "vcnv") return qq.obstacle && !view.seatRow.eliminated ? { deadline: true } : null;
    if (!input) return null; /* mode sân khấu: Khởi động, Về đích, Câu hỏi phụ nói đáp án (FR-019) */
    if (r.type === "khoi-dong" && r.phase === "rieng") return r.turnSeat === s ? { deadline: true } : null;
    if (r.type === "khoi-dong" && r.phase === "chung") return holderSeat() === s ? { deadline: true } : null;
    if (r.type === "ve-dich" && sc.veDich) {
      var vd = sc.veDich;
      /* Người cướp: mốc đóng là cú chấm của admin, không phải hết cửa sổ 5 giây (FR-021a) */
      if (vd.steal) return !vd.steal.verdict && holderSeat() === s && s !== vd.seat ? { deadline: false, steal: true } : null;
      return vd.seat === s ? { deadline: true } : null;
    }
    if (r.type === "cau-phu") return holderSeat() === s && sc.tieBreak && !sc.tieBreak.resolved ? { deadline: false } : null;
    return null;
  }

  /* --------------------------------------------------------- mảnh HTML -- */
  function pill(text, tone, icon) {
    return '<span class="kd-pill"' + (tone ? ' data-tone="' + tone + '"' : "") + ">" +
      (icon ? KD.icon(icon) : "") + esc(text) + "</span>";
  }
  function status(text, tone, icon) {
    return '<span class="kd-status"' + (tone ? ' data-tone="' + tone + '"' : "") + ">" +
      (icon ? KD.icon(icon) : "") + "<span>" + esc(text) + "</span></span>";
  }
  function msg(text, icon, tone) {
    return '<div class="ct-msg"' + (tone ? ' data-tone="' + tone + '"' : "") + ">" +
      '<span class="ct-msg__icon">' + KD.icon(icon || "info-circle") + "</span><span>" + esc(text) + "</span></div>";
  }
  function verdictPill(v, tpl, n) {
    var t = VERDICT_TONE[v] || ["", "info-circle"];
    return pill(fmt(tpl, { v: S.verdict[v] || v, n: n }), t[0], t[1]);
  }

  /* ------------------------------------------------------------- render -- */
  function render() {
    gen++;
    timers.forEach(clearTimeout);
    timers = [];
    if (clockH) { clockH.stop(); clockH = null; }
    computeView();
    renderTop();
    renderConn();
    renderScore();
    elStage.innerHTML = "";
    elAction.innerHTML = "";
    if (blocked()) {
      renderStageQuestionless(msg(fmt(view.seatRow.status === "forfeit" ? S.blocked.forfeit : S.blocked.disabled, { n: view.seat }), "stop"));
      elAction.innerHTML = msg(view.seatRow.status === "forfeit" ? KD.t("seat.forfeit") : KD.t("seat.disabled"), "lock");
    } else if (sc.match.status === "FINISHED") {
      renderFinished();
    } else if (!sc.round) {
      renderLobby();
    } else {
      renderStage();
      renderAction();
    }
    renderPause();
    renderDemoExtras();
    elMain.removeAttribute("aria-busy");
  }

  function renderTop() {
    var m = sc.match, s = view.seatRow, r = sc.round;
    var conn = ui.conn || view.priv.connection;
    var lost = conn === "dang-ket-noi-lai";
    var roundLabel = r ? (r.label || VI.rounds[r.type]) : VI.matchStatus[m.status];
    elTop.innerHTML =
      '<span class="ct-top__brand">' + KD.logoMark() + '<span class="ct-top__brand-text">' + esc(VI.app.name) + "</span></span>" +
      '<span class="ct-top__match"><span class="ct-top__name" title="' + esc(m.contestName) + '">' + esc(m.contestName) + "</span>" +
        '<span class="kd-subtle">' + esc(fmt(S.room, { code: m.roomCode })) + "</span></span>" +
      /* Chế độ trả lời không nhắc lại ở đây: phòng chờ đã giải thích, và vùng thao tác tự
         hiện ô gõ hay lời nhắc "trả lời bằng lời" theo chế độ */
      pill(roundLabel, "info") +
      '<span class="kd-spacer"></span>' +
      '<span class="ct-top__me"><span class="kd-mark" data-mark="' + (((view.seat - 1) % 4) + 1) + '" aria-hidden="true"></span>' +
        esc(fmt(S.me, { n: view.seat, name: s ? s.name : "" })) + "</span>" +
      '<span class="kd-subtle ct-top__score-label">' + esc(S.myScore) + "</span>" +
      '<span class="ct-top__score kd-num" data-sign="' + (s && s.score < 0 ? "neg" : "pos") + '">' + KD.fmtScore(s ? s.score : 0) + "</span>" +
      /* đã kết nối là trạng thái bình thường ⇒ chỉ icon; mất kết nối ⇒ icon + chữ */
      (lost ? status(S.reconnecting, "warn", "warning")
        : '<span class="kd-status" data-tone="ok" title="' + esc(S.online) + '">' + KD.icon("check-circle", { label: S.online }) + "</span>") +
      (entered ? "" : '<button type="button" class="ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid ct-top__enter" data-enter><span>' + esc(KD.t("match.enter")) + "</span></button>") +
      KD.theme.button();
    syncThemeButton();
  }
  /* Nút theme vẽ lại cùng thanh trên ⇒ tự điền icon (app.js chỉ đồng bộ lúc đổi theme) */
  function syncThemeButton() {
    var b = elTop.querySelector("[data-kd-theme-toggle]");
    if (!b) return;
    var dark = document.documentElement.dataset.theme === "dark";
    b.setAttribute("aria-pressed", dark ? "true" : "false");
    b.querySelector("[data-kd-theme-icon]").innerHTML = KD.icon(dark ? "moon" : "sun");
  }

  function renderConn() {
    var conn = ui.conn || view.priv.connection;
    if (conn === "dang-ket-noi-lai") {
      elConn.hidden = false;
      elConn.innerHTML = '<div class="kd-banner" role="status">' + KD.icon("warning") + "<span>" + esc(S.conn.lost) + "</span></div>";
    } else if (conn === "da-ket-noi-lai") {
      elConn.hidden = false;
      elConn.innerHTML = '<div class="kd-banner" data-tone="info" role="status">' + KD.icon("check-circle") + "<span>" + esc(S.conn.back) + "</span></div>";
      var g = gen;
      timers.push(setTimeout(function () { if (g !== gen) return; ui.conn = "ok"; elConn.hidden = true; renderTop(); }, 4000));
    } else {
      elConn.hidden = true;
      elConn.innerHTML = "";
    }
  }

  /* Banner tạm dừng: che toàn bộ, không chữ (STATE-040, QĐ-115). Dữ liệu bên dưới vẫn dựng. */
  function renderPause() {
    var on = paused();
    elPause.hidden = !on;
    elMain.inert = on;
    elTop.inert = on;
    elConn.inert = on;
  }

  function renderScore() {
    var seats = sc.seats || [];
    elScore.innerHTML = '<div class="ct-score-head"><h2>' + esc(S.scoreTitle) + "</h2></div>" +
      '<ol id="ct-board"></ol>';
    var board = $("#ct-board");
    var ranked = sc.match.status === "FINISHED" && sc.match.closedReason === "hoan-thanh";
    KD.renderScoreboard(board, seats, { variant: seats.length > 4 ? "compact" : "list", sort: ranked ? "rank" : "seat", label: S.scoreTitle });
    var mine = board.querySelector('[data-seat="' + view.seat + '"]');
    if (mine) {
      /* Thẻ đã có viền riêng ⇒ chỉ thêm huy hiệu icon (không chỉ dựa vào màu), chữ "Bạn" ở aria-label/title */
      mine.classList.add("ct-seat--me");
      mine.querySelector(".kd-seat__no").insertAdjacentHTML("beforeend", '<span class="ct-me-badge" title="' + esc(S.you) + '">' + KD.icon("user", { label: S.you }) + "</span>");
    }
    elScore.insertAdjacentHTML("beforeend", noticesHtml());
  }
  /* Điều chỉnh điểm (chỉnh tay, hoàn nguyên) — kênh có xác thực của thí sinh nhận, kênh public thì không */
  function noticesHtml() {
    var list = (window.KD_CONTESTANT_NOTICES || {})[sc.id] || [];
    if (!list.length) return "";
    return '<ul class="ct-notices" role="status" aria-label="' + esc(S.notices) + '">' + list.map(function (c) {
      var d = c.delta > 0 ? "+" + c.delta : KD.fmtScore(c.delta);
      return "<li>" + KD.icon("info-circle") + "<span>" + esc(fmt(S.notice[c.kind] || S.notice.adjust, { n: c.seat, d: d })) + "</span>" +
        '<time class="kd-subtle" datetime="' + esc(c.at) + '">' + KD.fmtTime(c.at) + "</time></li>";
    }).join("") + "</ul>";
  }

  function renderStageQuestionless(innerHtml) {
    elStage.innerHTML = '<div class="ct-card">' + innerHtml + "</div>";
  }

  /* a — phòng chờ, vào trận (QĐ-166) */
  function renderLobby() {
    var s = view.seatRow;
    /* Chỉ báo tính năng KHÔNG có; đủ cả ba là bình thường ⇒ không dòng nào */
    var miss = !entered ? [] : [entered.keyboardLock ? null : S.lobby.resKb, entered.fullscreen ? null : S.lobby.resFs, entered.wakeLock ? null : S.lobby.resWake]
      .filter(Boolean);
    var res = miss.length ? fmt(S.lobby.res, { list: miss.join(", ") }) : "";
    elStage.innerHTML =
      '<div class="ct-card ct-lobby">' +
        '<h1 class="ct-card__title">' + esc(S.lobby.title) + "</h1>" +
        "<p>" + esc(fmt(S.lobby.seat, { n: view.seat, name: s.name, school: s.school || "" })) + "</p>" +
        '<p class="ct-note">' + esc(view.mode === "input" ? S.lobby.modeInput : S.lobby.modeStage) + "</p>" +
        '<p class="ct-note">' + esc(S.lobby.keys) + "</p>" +
        (entered
          ? status(S.lobby.entered, "ok", "check-circle") + (res ? '<p class="ct-note">' + esc(res) + "</p>" : "")
          : '<button type="button" class="ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid ant-btn-lg ct-enter" data-enter><span>' +
            esc(KD.t("match.enter")) + '</span></button><p class="ct-note">' + esc(KD.t("match.enterHint")) + "</p>") +
      "</div>";
    elAction.innerHTML = msg(S.lobby.waiting, "clock-circle");
  }

  function renderFinished() {
    var m = sc.match, done = m.closedReason === "hoan-thanh";
    /* Bảng xếp hạng nằm ở vùng bảng điểm (sắp theo hạng khi hoàn thành) — không lặp lại ở đây */
    elStage.innerHTML = '<div class="ct-card"><h1 class="ct-card__title">' + esc(done ? S.finished.done : S.finished.abandoned) + "</h1></div>";
    elAction.innerHTML = msg(S.finished.msg, done ? "trophy" : "stop");
  }

  /* --------------------------------------------------------- vùng câu hỏi -- */
  function renderStage() {
    var r = round(), qq = q(), html = "";
    var vd = sc.veDich;

    /* đồng hồ */
    if (sc.clock) {
      html += '<div class="ct-card"><div class="kd-clock" id="ct-clock" role="timer" aria-label="' + esc(KD.t("clock.label")) + '">' +
        '<div class="kd-clock__bar"><span class="kd-clock__fill"></span></div><span class="kd-clock__num" data-clock-text></span>' +
        '<span class="kd-clock__label" id="ct-clock-label"></span></div></div>';
    }

    /* khung câu hỏi */
    html += '<section class="ct-card kd-qframe" aria-live="polite">';
    if (qq) {
      /* Tên vòng đã ở thanh trên ⇒ không lặp trong dòng meta */
      var meta = [];
      if (qq.total) meta.push(esc(fmt(KD.t("question.no"), { n: qq.no, total: qq.total })));
      if (qq.points != null) meta.push(esc(fmt(KD.t("question.points"), { n: qq.points })));
      if (qq.timeSeconds) meta.push(esc(fmt(KD.t("question.time"), { n: qq.timeSeconds })));
      if (qq.letters) meta.push(esc(fmt(S.q.letters, { n: qq.letters })));
      if (vd && vd.star && vd.star.step === vd.step && r.type === "ve-dich") meta.push('<span class="ct-star-badge" title="' + esc(S.q.star) + '">' + KD.icon("star", { label: S.q.star }) + "</span>");
      /* "Câu đã khép" chỉ khi đáp án không hiện — có đáp án thì việc khép đã hiển nhiên */
      html += '<div class="kd-qframe__meta">' + meta.map(function (m) { return "<span>" + m + "</span>"; }).join("") +
        (qq.phase === "closed" && !hasAnswer(qq) ? pill(S.q.closed, "", "lock") : "") + "</div>";
      html += '<div class="kd-qframe__prompt">' + KD.md(qq.prompt) + "</div>";
      if (qq.media) {
        var mi = { image: "eye", video: "video-camera", audio: "audio" }[qq.media.type] || "info-circle";
        html += '<div class="kd-qframe__media ct-media">' + KD.icon(mi) + "<span>" + esc(S.q.media[qq.media.type] || "") + "</span></div>";
      }
      /* Đáp án: CHỈ khi ảnh chụp câu khép mang nó (GR-037) */
      if (hasAnswer(qq)) {
        html += '<div class="kd-qframe__answer"><span class="kd-qframe__answer-label">' + KD.icon("check-circle") + " " + esc(KD.t("question.answer")) +
          '</span><span class="kd-qframe__answer-text">' + esc(qq.answer) + "</span></div>";
      }
      if (qq.phase === "closed") {
        var v = '<div class="ct-line">';
        if (qq.verdict) v += verdictPill(qq.verdict, S.q.verdict);
        if (vd && vd.steal && vd.steal.verdict) v += verdictPill(vd.steal.verdict, S.q.stealVerdict, vd.steal.holderSeat);
        html += v + "</div>";
      }
    } else {
      html += '<p class="kd-qframe__empty">' + esc(S.q.waiting) + "</p>";
    }
    html += "</section>";

    /* bàn cờ VCNV */
    if (sc.vcnv) {
      var ob = sc.vcnv.obstacle || { state: "an" };
      html += '<div class="ct-card"><div id="ct-vcnv"></div><p class="ct-line">' +
        (ob.state === "mo" && ob.text
          ? pill(S.obstacle, "ok", "check-circle") + '<span class="ct-obstacle">' + esc(ob.text) + "</span>"
          : pill(S.obstacleHidden, "", "lock")) + "</p></div>";
    }

    if (sc.submissions && sc.submissions.length) html += submissionsHtml();
    if (vd) html += '<div class="ct-card" id="ct-vd"></div>';
    if (rowPhase()) html += '<div class="ct-card" id="ct-rows"></div>';
    html += '<div id="ct-answer-zone"></div>';
    elStage.innerHTML = html;

    if (sc.vcnv) KD.renderVcnv($("#ct-vcnv"), sc.vcnv, { askingRow: KD.vcnvAskingRow(sc) });
    if (sc.clock) startClock();
    if (vd) renderVeDich();
    if (rowPhase()) renderRowPicker();
    renderAnswerZone();
  }

  function startClock() {
    var c = clockNow(), el = $("#ct-clock");
    clockH = KD.clock(el, c);
    var label;
    if (sc.veDich && sc.veDich.steal && sc.veDich.steal.open) label = S.clock.steal;
    else if (c.running) label = "";   /* thanh và số đang chạy đã nói "đang tính giờ" */
    else if (c.remainingMs <= 0) label = S.clock.timeUp;
    else if (c.remainingMs < c.durationMs) label = S.clock.stopped;
    else label = S.clock.idle;
    $("#ct-clock-label").textContent = label;
    if (c.running) {
      var g = gen;
      timers.push(setTimeout(function () { if (g === gen) $("#ct-clock-label").textContent = S.clock.timeUp; }, c.remainingMs));
    }
  }

  function submissionsHtml() {
    var list = sc.submissions.slice().sort(function (a, b) { return (a.rank || 99) - (b.rank || 99) || a.seat - b.seat; });
    return '<div class="ct-card"><h2 class="ct-card__title">' + esc(S.subs.title) + '</h2><ul class="ct-subs">' +
      list.map(function (s) {
        var extra = [];
        if (s.rank) extra.push(fmt(S.subs.rank, { n: s.rank }));
        if (s.tMs != null) extra.push(fmt(S.subs.time, { t: (s.tMs / 1000).toFixed(2).replace(".", ",") }));
        if (s.points != null) extra.push("+" + s.points);
        var t = VERDICT_TONE[s.verdict] || ["", "info-circle"];
        return '<li><span class="kd-seat__no"><span class="kd-mark" data-mark="' + (((s.seat - 1) % 4) + 1) + '" aria-hidden="true"></span>' +
          esc(KD.t("seat.seat") + " " + s.seat) + "</span>" +
          '<span><span class="ct-subs__text">' + esc(s.text) + "</span>" + (extra.length ? ' <span class="kd-subtle">' + esc(extra.join(" · ")) + "</span>" : "") + "</span>" +
          (s.verdict ? pill(S.verdict[s.verdict], t[0], t[1]) : pill(KD.t("verdict.pending"), "")) + "</li>";
      }).join("") + "</ul></div>";
  }

  /* g — Về đích: gói câu (một đường vào theo mode, last-wins tới mốc khoá) */
  function veDichPackage() { return ui.pkg || (sc.veDich && sc.veDich.package) || null; }
  function packCombos() {
    var L = RULE.veDichLevels.slice().sort(function (a, b) { return a - b; }), out = [];
    (function walk(start, acc) {
      if (acc.length === RULE.veDichPackSize) { out.push(acc.slice()); return; }
      for (var i = start; i < L.length; i++) { acc.push(L[i]); walk(i, acc); acc.pop(); }
    })(0, []);
    return out;
  }
  function renderVeDich() {
    var vd = sc.veDich, box = $("#ct-vd"), isMain = vd.seat === view.seat;
    var pkg = veDichPackage();
    var steps = pkg ? pkg.map(function (p, i) {
      var n = i + 1, st = vd.step == null ? "next" : n < vd.step ? "done" : n === vd.step ? "current" : "next";
      var starHere = (vd.star && vd.star.step === n) || (isMain && ui.star && ui.star.step === n);
      return '<li class="ct-step" data-st="' + st + '"><span>' + esc(fmt(KD.t("question.points"), { n: p })) + "</span>" +
        (starHere ? '<span class="ct-step__star ct-star-badge" title="' + esc(S.q.star) + '">' + KD.icon("star", { label: S.q.star }) + "</span>" : "") +
        (st === "current" ? '<span class="ct-step__tag">' + esc(S.vd.current) + "</span>" : "") + "</li>";
    }).join("") : "";
    var html = '<h2 class="ct-card__title">' + esc(isMain ? S.vd.mine : fmt(S.vd.other, { n: vd.seat })) + "</h2>" +
      '<div class="ct-line"><span class="kd-subtle">' + esc(S.vd.pkg) + "</span>" +
      (pkg ? '<ol class="ct-steps">' + steps + "</ol>" : pill(S.vd.noPkg, "warn", "exclamation-circle")) + "</div>";
    if (vd.packageLocked) {
      /* Gói khoá chỉ là thông tin với người thi chính (giải thích vì sao hết nút chọn gói) */
      if (isMain) html += '<p class="ct-line">' + pill(S.vd.locked, "", "lock") + "</p>";
    } else if (isMain && view.mode === "input") {
      var cur = pkg ? pkg.join("/") : "";
      html += '<div class="ct-picks" role="group" aria-label="' + esc(S.vd.pkg) + '">' + packCombos().map(function (c) {
        var on = c.join("/") === cur;
        return '<button type="button" class="ant-btn ' + (on ? "ant-btn-primary ant-btn-color-primary ant-btn-variant-solid" : "ant-btn-default ant-btn-color-default ant-btn-variant-outlined") +
          '" data-pkg="' + c.join("/") + '" aria-pressed="' + on + '"><span>' + esc(c.join(" · ")) + "</span></button>";
      }).join("") + "</div>" +
        '<p class="ct-note">' + esc(S.vd.open) + "</p>";
    } else if (isMain) {
      html += '<p class="ct-note">' + esc(S.vd.stagePick) + "</p>";
    }
    box.innerHTML = html;
  }
  function pickPackage(btn) {
    var combo = btn.dataset.pkg.split("/").map(Number);
    /* Validate ở giao diện chỉ là UX (server validate lại — FR-059) */
    var ok = combo.length === RULE.veDichPackSize && combo.every(function (p) { return RULE.veDichLevels.indexOf(p) >= 0; });
    if (!ok) return;
    ui.pkg = combo;
    $("#ct-vd").querySelectorAll("[data-pkg]").forEach(function (b) {
      var on = b === btn;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.className = "ant-btn " + (on ? "ant-btn-primary ant-btn-color-primary ant-btn-variant-solid" : "ant-btn-default ant-btn-color-default ant-btn-variant-outlined");
    });
    var steps = $("#ct-vd .ct-steps");
    if (steps) steps.querySelectorAll(".ct-step > span:first-child").forEach(function (s, i) { s.textContent = fmt(KD.t("question.points"), { n: combo[i] }); });
    else renderVeDich();
    KD.mockAsync({ btn: btn.isConnected ? btn : null, delay: 150, success: fmt(S.vd.pickSent, { p: combo.join(" · ") }) });
  }

  /* NSHV — cửa sổ mở tới mốc hiển thị câu; chỉ mode nhập liệu, người thi chính */
  function starCtx() {
    var r = round(), vd = sc.veDich, qq = q();
    if (r.type !== "ve-dich" || !vd || vd.seat !== view.seat || blocked()) return null;
    if (vd.steal && vd.steal.open) return null;
    var windowOpen = !qq || qq.phase === "hidden" || qq.phase === "closed";
    if (!windowOpen) return null;
    var next = !qq || qq.phase === "closed" ? (vd.step || 0) + 1 : vd.step;
    var pkg = veDichPackage();
    if (!next || next > RULE.veDichPackSize) return null;
    return { step: next, points: pkg ? pkg[next - 1] : null, used: !!ui.star || !!view.seatRow.starUsed };
  }

  /* e — chọn hàng ngang: đúng MỘT đường vào mỗi mode, nút BA trạng thái */
  function renderRowPicker() {
    var box = $("#ct-rows"), r = round(), mine = r.turnSeat === view.seat, html = '<h2 class="ct-card__title">' + esc(S.row.title) + "</h2>";
    if (view.mode !== "input") {
      /* Mode sân khấu: máy thí sinh KHÔNG render nút chọn (FR-038) */
      html += msg(mine ? S.row.stageTurn : fmt(S.row.stageOther, { n: r.turnSeat }), mine ? "info-circle" : "clock-circle", mine ? "info" : "");
      box.innerHTML = html;
      return;
    }
    var rows = sc.vcnv.rows.filter(function (x) { return x.state === "cho"; });
    var st = ui.row.st, lockText = null, lockIcon = "lock";
    if (!mine) lockText = fmt(S.row.notTurn, { n: r.turnSeat });
    else if (st === "wait") { lockText = fmt(S.row.wait, { n: ui.row.n }); lockIcon = "clock-circle"; }
    else if (st === "used") lockText = fmt(S.row.used, { n: ui.row.n });
    var disabled = !!lockText;
    html += '<div class="ct-picks" role="group" aria-label="' + esc(S.row.title) + '"' + (disabled ? ' aria-describedby="ct-row-lock"' : "") + ">" +
      rows.map(function (x) {
        var waiting = st === "wait" && ui.row.n === x.no;
        return '<button type="button" class="ant-btn ant-btn-default ant-btn-color-default ' + (waiting ? "ant-btn-variant-dashed" : "ant-btn-variant-outlined") +
          '" data-row="' + x.no + '"' + (disabled ? " disabled" : "") + ">" +
          (waiting ? '<span class="ant-btn-icon">' + KD.icon("clock-circle") + "</span>" : "") +
          "<span>" + esc(waiting ? fmt(S.row.waitBtn, { n: x.no }) : fmt(S.row.btn, { n: x.no, l: x.letters })) + "</span></button>";
      }).join("") + "</div>";
    if (lockText) html += '<p class="ct-lock" id="ct-row-lock">' + status(lockText, st === "wait" ? "warn" : "", lockIcon) + "</p>";
    else html += (st === "reopen" ? '<p class="ct-lock">' + status(fmt(S.row.rejected, { n: ui.row.n }), "warn", "unlock") + "</p>" : "") +
      '<p class="ct-note">' + esc(S.row.keys) + "</p>";
    box.innerHTML = html;
  }
  function pickRow(n) {
    var ok = rowSelectable();
    if (!ok || ok.indexOf(n) < 0 || ui.dialog) return;
    ui.dialog = true;
    var g = gen;
    KD.confirm({
      title: fmt(S.row.dlgTitle, { n: n }), body: S.row.dlgBody,
      okText: fmt(S.row.dlgOk, { n: n }), cancelText: S.row.dlgCancel, escClose: false
    }).then(function (yes) {
      ui.dialog = false;
      if (!yes || g !== gen) return;
      /* Khoá ngay khi xác nhận ⇒ đúng MỘT tín hiệu rời máy (GR-007 C7) */
      ui.row = { st: "wait", n: n };
      renderRowPicker();
      renderDemoExtras();
      KD.mockAsync({ delay: 150, success: fmt(S.row.sent, { n: n }) });
    });
  }

  /* -------------------------------------------------------- ô trả lời -- */
  function renderAnswerZone() {
    var zone = $("#ct-answer-zone");
    if (!zone) return;
    var ctx = answerCtx();
    if (!ctx) { zone.innerHTML = ""; zone.className = ""; return; }
    zone.className = "ct-card";
    zone.innerHTML =
      '<form class="ct-answer" id="ct-form" novalidate>' +
        '<label class="kd-sr-only" for="ct-input">' + esc(S.ans.label) + "</label>" +
        '<span class="ant-input-affix-wrapper ant-input-affix-wrapper-lg ant-input-outlined ant-input-css-var ct-answer__field">' +
          '<input id="ct-input" class="ant-input ant-input-lg" autocomplete="off" spellcheck="false" placeholder="' + esc(S.ans.placeholder) + '" data-esc-clear></span>' +
        '<button type="submit" id="ct-send" class="ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid ant-btn-lg ct-answer__send"><span>' + esc(S.ans.send) + "</span></button>" +
      "</form>" +
      '<p class="ct-receipt" id="ct-receipt" aria-live="polite"></p>';
    paintReceipt();
    var input = $("#ct-input");
    if (ctx.deadline) {
      var c = clockNow();
      if (!c || (!c.running && c.remainingMs <= 0)) cutSend();
      else if (c.running) {
        var g = gen;
        timers.push(setTimeout(function () { if (g === gen) cutSend(); }, c.remainingMs));
      }
    }
    if (!input.disabled && !paused()) input.focus({ preventScroll: true });
  }
  /* Nút gửi tắt ĐÚNG tại hạn chót (QĐ-109) — khoá theo luật, kèm nhãn */
  function cutSend() {
    var input = $("#ct-input"), send = $("#ct-send"), rc = $("#ct-receipt");
    if (!input) return;
    input.disabled = true;
    send.disabled = true;
    rc.insertAdjacentHTML("afterend", '<p class="ct-lock">' + status(S.ans.timeUp, "err", "clock-circle") + "</p>");
  }
  function paintReceipt() {
    var rc = $("#ct-receipt"), rec = ui.recorded;
    if (!rc) return;
    if (!rec) { rc.textContent = ""; return; }
    /* Biên nhận mang luôn lời nhắc gửi lại — chỉ hiện sau lần gửi đầu, khi người thi cần nó */
    rc.innerHTML = KD.icon("check-circle") + " " + esc(fmt(S.ans.receipt, { text: rec.text, at: KD.fmtTime(rec.sentAt) })) +
      (rec.same && rec.tt ? " <strong>" + esc(fmt(S.ans.sameMark, { at: KD.fmtTime(rec.at) })) + "</strong>" : "") +
      " " + esc(rec.steal ? S.ans.againSteal : S.ans.again);
  }
  function submitAnswer(e) {
    e.preventDefault();
    var input = $("#ct-input"), send = $("#ct-send");
    if (!input || input.disabled) return;
    var v = input.value.trim(); /* trim cả hai đầu (AGENTS §6) */
    if (!v) { KD.toast(S.ans.empty, "warning"); return; }
    var ctx = answerCtx() || {};
    var prev = ui.recorded, now = serverNow();
    var same = !!prev && prev.text === v;
    /* Tăng tốc: bản y hệt KHÔNG dời mốc xếp hạng (GR-015 C1) — mô phỏng phản hồi máy chủ */
    var rec = { text: v, sentAt: now, at: same && ctx.tt ? prev.at : now, same: same, tt: !!ctx.tt, steal: !!ctx.steal };
    var g = gen;
    KD.mockAsync({ btn: send, delay: 120, loading: null, success: fmt(S.ans.sentToast, { text: v }) }).then(function (ok) {
      if (!ok || g !== gen) return;
      ui.recorded = rec;
      paintReceipt();
    });
  }

  /* ------------------------------------------------------- vùng thao tác -- */
  function renderAction() {
    var r = round(), html = "", s = view.seat, vd = sc.veDich, tb = sc.tieBreak;
    var bctx = buzzerCtx(), cctx = cnvCtx(), star = starCtx(), quiet = false;

    if (bctx) {
      var sub = [];
      var h = holderSeat();
      /* Lời mời cướp chỉ khi chuông còn bấm được — đã trơ/khoá mà vẫn mời là tự mâu thuẫn */
      if (bctx.kind === "cuop" && buzzerKey() === "san-sang") sub.push(fmt(S.bz.stealHint, { n: vd.seat }));
      if (h && h !== s && buzzerKey() === "san-sang") sub.push(fmt(S.bz.someoneHolds, { n: h }));
      html += '<div class="ct-buzzer-wrap">' +
        '<button type="button" class="kd-buzzer ct-buzzer" id="ct-buzzer"><span class="kd-buzzer__icon"></span><span class="kd-buzzer__text"></span></button>' +
        '<p class="ct-buzzer-sub" id="ct-buzzer-sub">' + esc(sub.join(" ")) + "</p></div>";
    } else if (r.type === "khoi-dong" && r.phase === "chung") {
      html += msg(q() && q().phase === "closed" ? S.kd.closed : KD.t("buzzer.closed"), "clock-circle");
    } else if (r.type === "khoi-dong" && r.phase === "rieng") {
      var mineR = r.turnSeat === s;
      html += q() && q().phase === "closed" ? msg(S.kd.closed, "clock-circle")
        : msg(mineR ? (view.mode === "input" ? S.kd.mine : S.kd.mineStage) : fmt(S.kd.other, { n: r.turnSeat }), mineR ? "right" : "eye", mineR ? "info" : "");
    } else if (r.type === "tang-toc") {
      /* Câu đang mở: ô trả lời đã nằm ngay dưới câu hỏi — vùng thao tác để trống, bảng điểm đẩy lên */
      if (q() && q().phase === "open") quiet = true;
      else html += msg(S.kd.closed, "clock-circle");
    } else if (r.type === "ve-dich" && vd) {
      if (vd.seat === s) html += msg(vd.steal && vd.steal.open ? S.vd.mainSteal : q() && q().phase === "open" && view.mode === "stage" ? S.vd.mainStage : S.vd.mine, "right", "info");
      else html += msg(fmt(S.vd.watch, { n: vd.seat }), "eye");
    } else if (r.type === "cau-phu" && tb) {
      if (tb.resolved) html += msg(fmt(S.tb.resolved, { n: tb.resolved.winnerSeat }), "trophy", "ok");
      else if (tb.seats.indexOf(s) < 0) html += msg(S.tb.notIn, "eye");
      else html += msg(S.tb.beforeStart, "clock-circle");
    } else if (r.type === "vcnv" && view.seatRow.eliminated) {
      html += msg(S.eliminated, "close-circle", "err");
    }

    if (r.type === "cau-phu" && tb && !tb.resolved) {
      html += '<p class="ct-note">' + esc(fmt(S.tb.group, { seats: tb.seats.join(" · ") })) + "</p>";
    }

    if (cctx) {
      html += '<button type="button" class="kd-buzzer ct-cnv" id="ct-cnv"><span class="kd-buzzer__icon"></span><span class="kd-buzzer__text"></span></button>' +
        (ui.cnvNote ? '<p class="ct-lock">' + status(S.cnv.rejected, "warn", "unlock") + "</p>" : "");
      var claim = sc.vcnv.claim;
      if (claim && claim.seat !== s) html += msg(fmt(S.cnv.otherClaim, { n: claim.seat }), "info-circle", "info");
    }

    if (star) {
      if (view.mode === "input") {
        html += '<button type="button" class="ant-btn ant-btn-default ant-btn-color-default ant-btn-variant-outlined ant-btn-lg ct-star" id="ct-star"' +
          (star.used ? " disabled" : "") + '><span class="ant-btn-icon">' + KD.icon(star.used ? "lock" : "star") + "</span><span>" +
          esc(star.used ? S.vd.starUsed : fmt(S.vd.starBtn, { n: star.step, p: star.points == null ? "—" : star.points })) + "</span></button>" +
          (star.used ? "" : '<p class="ct-note">' + esc(S.vd.starHint) + "</p>");
      } else if (!view.seatRow.starUsed) {
        html += '<p class="ct-note">' + esc(S.vd.starStage) + "</p>";
      }
    }

    elAction.innerHTML = html || (quiet ? "" : msg(S.q.waiting, "clock-circle"));

    var bz = $("#ct-buzzer");
    if (bz) { paintButton(bz, BZ, buzzerKey()); KD.bindBuzzer(bz, onBuzzer); }
    var cn = $("#ct-cnv");
    if (cn) { paintButton(cn, CNV, cctx.key); KD.bindBuzzer(cn, onCnv); }
  }

  /* Khoá theo luật / chuông tự khoá khi bấm. Trạng thái "locked" dùng disabled
     thật; các trạng thái báo outcome (đang gửi, giành quyền, trơ, chờ duyệt) dùng
     aria-disabled để giữ màu riêng của từng kết cục — base.css tô mọi :disabled
     giống nhau. KD.bindBuzzer bỏ qua cả hai. */
  function paintButton(btn, map, key) {
    var d = map[key] || map["san-sang"];
    var hard = d[0] === "locked";
    btn.dataset.state = d[0];
    btn.disabled = hard;
    if (d[3] && !hard) btn.setAttribute("aria-disabled", "true"); else btn.removeAttribute("aria-disabled");
    btn.querySelector(".kd-buzzer__icon").innerHTML = KD.icon(d[1], { spin: d[1] === "loading" });
    btn.querySelector(".kd-buzzer__text").textContent = d[2];
  }

  /* Chuông: khoá ĐỒNG BỘ ngay trong pointerdown, TRƯỚC khi tín hiệu rời máy (FR-003) */
  function onBuzzer() {
    var btn = $("#ct-buzzer");
    if (!btn || buzzerKey() !== "san-sang") return;
    ui.buzzerDemo = "";
    ui.buzzer = "dang-gui";
    paintButton(btn, BZ, "dang-gui");
    var sub = $("#ct-buzzer-sub");
    if (sub) sub.textContent = "";
    /* Mô phỏng phân xử của máy chủ theo server timestamp: đã có người giữ ⇒ TRƠ */
    var h = sc.veDich && sc.veDich.steal ? sc.veDich.steal.holderSeat : (sc.buzzer && sc.buzzer.holderSeat);
    var outcome = h && h !== view.seat ? "tro" : "da-gianh-quyen";
    var g = gen;
    timers.push(setTimeout(function () {
      if (g !== gen) return;
      ui.buzzer = outcome;
      var b = $("#ct-buzzer");
      if (b) paintButton(b, BZ, outcome);
      if (outcome === "da-gianh-quyen") {
        var s2 = $("#ct-buzzer-sub");
        if (s2) s2.textContent = view.mode === "input" ? S.bz.wonInput : S.bz.wonStage;
        renderAnswerZone();
      }
      renderDemoExtras();
    }, 160));
  }
  function onCnv() {
    var btn = $("#ct-cnv");
    var c = cnvCtx();
    if (!btn || !c || c.key !== "san-sang") return;
    ui.cnv = "dang-gui";
    ui.cnvNote = false;
    paintButton(btn, CNV, "dang-gui");
    var g = gen;
    timers.push(setTimeout(function () {
      if (g !== gen) return;
      ui.cnv = "cho-duyet";
      var b = $("#ct-cnv");
      if (b) paintButton(b, CNV, "cho-duyet");
      renderDemoExtras();
    }, 160));
  }

  function onStar(btn) {
    var star = starCtx();
    if (!star || star.used || view.mode !== "input") return;
    /* Có hiệu lực NGAY, disabled ngay tại lần đầu (GR-021 C3) */
    ui.star = { step: star.step };
    btn.disabled = true;
    btn.querySelector(".ant-btn-icon").innerHTML = KD.icon("lock");
    btn.querySelector("span:last-child").textContent = S.vd.starUsed;
    KD.mockAsync({ delay: 120, success: fmt(S.vd.starSent, { n: star.step }) });
    if ($("#ct-vd")) renderVeDich();
  }

  /* ---------------------------------------------------- vào trận (QĐ-166) -- */
  function onEnter() {
    /* Gọi trong chính cú bấm: khoá bàn phím → toàn màn hình → giữ màn sáng */
    KD.enterMatch({ target: document.documentElement }).then(function (res) {
      entered = res;
      renderTop();
      if (sc && !sc.round && sc.match.status !== "FINISHED" && !blocked()) renderLobby();
    }).catch(function () {
      KD.toast(KD.t("toast.failed"), "error");
    });
  }

  /* --------------------------------------- công cụ demo trong thanh demo -- */
  var demoBox = document.createElement("div");
  demoBox.className = "ct-demox";
  function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (String(cur) === String(v) ? " selected" : "") + ">" + esc(label) + "</option>"; }
  function renderDemoExtras() {
    if (!sc) return;
    var meAuto = (window.KD_CONTESTANT_ME || {})[sc.id];
    var autoSeat = (meAuto && meAuto.seat) || round().turnSeat || 1;
    var html =
      '<label><span class="ct-demox__lbl">' + esc(S.demo.mode) + '</span><select data-dx="mode" aria-label="' + esc(S.demo.mode) + '">' +
        opt("", fmt(S.demo.modeAuto, { m: VI.answerMode[sc.match.mode] }), modeParam || "") +
        opt("stage", VI.answerMode.stage, modeParam || "") + opt("input", VI.answerMode.input, modeParam || "") + "</select></label>" +
      '<label><span class="ct-demox__lbl">' + esc(S.demo.seat) + '</span><select data-dx="seat" aria-label="' + esc(S.demo.seat) + '">' +
        opt("", fmt(S.demo.seatAuto, { n: autoSeat }), seatParam || "") +
        sc.seats.map(function (s) { return opt(s.no, KD.t("seat.seat") + " " + s.no, seatParam || ""); }).join("") + "</select></label>";
    if (sc.round && buzzerCtx()) {
      html += '<label><span class="ct-demox__lbl">' + esc(S.demo.bz) + '</span><select data-dx="bz" aria-label="' + esc(S.demo.bz) + '">' +
        opt("", S.demo.bzAuto, ui.buzzerDemo) +
        Object.keys(BZ).filter(function (k) { return k !== "dang-gui"; }).map(function (k) { return opt(k, BZ[k][2], ui.buzzerDemo); }).join("") + "</select></label>";
    }
    if (rowPhase() && view.mode === "input" && ui.row.st === "wait") {
      html += '<button type="button" class="kd-demobar__btn ct-demox__act" data-dx="row-yes">' + esc(S.demo.rowYes) + "</button>" +
        '<button type="button" class="kd-demobar__btn ct-demox__act" data-dx="row-no">' + esc(S.demo.rowNo) + "</button>";
    }
    var c = sc.round ? cnvCtx() : null;
    if (c && c.key === "cho-duyet") html += '<button type="button" class="kd-demobar__btn ct-demox__act" data-dx="cnv-no">' + esc(S.demo.cnvNo) + "</button>";
    if ((ui.conn || view.priv.connection) === "dang-ket-noi-lai") html += '<button type="button" class="kd-demobar__btn ct-demox__act" data-dx="reconnect">' + esc(S.demo.reconnect) + "</button>";
    if (paused()) html += '<button type="button" class="kd-demobar__btn ct-demox__act" data-dx="unpause">' + esc(S.demo.unpause) + "</button>";
    html += '<a class="kd-demobar__btn" href="index.html">' + esc(S.demo.hub) + "</a>";
    demoBox.innerHTML = html;
  }
  demoBox.addEventListener("change", function (e) {
    var k = e.target.dataset.dx;
    if (k === "mode") { modeParam = e.target.value || null; setParam("mode", modeParam); resetUi(); render(); }
    else if (k === "seat") { seatParam = +e.target.value || null; setParam("seat", seatParam); resetUi(); render(); }
    else if (k === "bz") {
      ui.buzzerDemo = e.target.value;
      if (!ui.buzzerDemo) ui.buzzer = null;
      var b = $("#ct-buzzer");
      if (b) paintButton(b, BZ, buzzerKey());
    }
  });
  demoBox.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-dx]");
    if (!b) return;
    var k = b.dataset.dx;
    if (k === "row-yes") { ui.row = { st: "used", n: ui.row.n }; renderRowPicker(); }
    else if (k === "row-no") { ui.row = { st: "reopen", n: ui.row.n }; renderRowPicker(); }
    else if (k === "cnv-no") { ui.cnv = "san-sang"; ui.cnvNote = true; renderAction(); }
    else if (k === "reconnect") {
      /* Khôi phục là phép ĐỌC: dựng lại từ hạn chót máy chủ, không đặt lại đồng hồ (FR-072, FR-074) */
      ui.conn = "da-ket-noi-lai";
      render();
      return;
    } else if (k === "unpause") { ui.unpaused = true; render(); return; }
    renderDemoExtras();
  });

  /* ------------------------------------------------------- sự kiện chung -- */
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-enter]")) { onEnter(); return; }
    var pk = e.target.closest("[data-pkg]");
    if (pk && !pk.disabled) { pickPackage(pk); return; }
    var rw = e.target.closest("[data-row]");
    if (rw && !rw.disabled) { pickRow(+rw.dataset.row); return; }
    var st = e.target.closest("#ct-star");
    if (st && !st.disabled) onStar(st);
  });
  document.addEventListener("submit", function (e) {
    if (e.target.id === "ct-form") submitAnswer(e);
  });
  /* Phím 1-8 chọn hàng ngang (FR-008); v1 chỉ 4 hàng ⇒ 5-8 không trỏ vào đâu */
  [1, 2, 3, 4, 5, 6, 7, 8].forEach(function (n) {
    KD.hotkeys.on(String(n), function () {
      var rows = rowSelectable();
      if (!rows || rows.indexOf(n) < 0) return false;
      pickRow(n);
    });
  });

  document.addEventListener("kd:scenario", function (e) {
    sc = e.detail;
    loadedAt = Date.now();
    resetUi();
    render();
  });

  function showLoadError(id) {
    elStage.innerHTML = '<div class="ct-card"><div class="kd-empty" data-tone="err"><span class="kd-empty__icon">' + KD.icon("close-circle") +
      "</span><p>" + esc(S.loadError) + '</p><button type="button" class="ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid" data-retry><span>' +
      esc(S.retry) + "</span></button></div></div>";
    elStage.querySelector("[data-retry]").addEventListener("click", function () { load(id); });
  }
  function load(id) {
    elMain.setAttribute("aria-busy", "true");
    if (!sc) elStage.innerHTML = '<div class="ct-card">' + status(S.loading, "info", "loading") + "</div>";
    return KD.loadScenario(id).catch(function () { elMain.removeAttribute("aria-busy"); showLoadError(id); });
  }

  var bar = KD.renderDemoBar({ states: STATES, onChange: load });
  bar.el.insertBefore(demoBox, bar.el.querySelector(".kd-demobar__toggle"));
})();
