/* ============================================================================
   S-03 Lớp phủ dựng stream 1920×1080 (specs/009 US-002, US-003; specs/001 FR-035)
   ----------------------------------------------------------------------------
   - Khung cố định 1920×1080, nền TRONG SUỐT (html.kd-overlay), scale bằng
     KD.fitStage. ?bg=checker thêm nền carô để xem thử ngoài phần mềm dựng hình.
   - Nhận ĐÚNG những gì màn khán giả nhận, cùng lúc và cùng điều kiện (FR-016,
     FR-026a): cùng ảnh chụp mock/scenario/*.js, cùng bộ dựng KD_STAGE
     (assets/pages/viewer.js). Không nạp admin-data, không nạp ops-data.
   - KHÔNG bị khoá cổng chặn (QĐ-102): trang không đọc match.gateLocked.
   - KHÔNG phím tắt nào: không phím bật đáp án, Esc/H không rời trang (một cú
     bấm nhầm trong phần mềm dựng hình không được làm đổi khung phát sóng).
   - KHÔNG toast, popup hay dòng diễn biến trên khung phát sóng. Lỗi đường dẫn
     hiện giữa khung (không còn gì khác để phát); mất kết nối chỉ là một chỉ báo
     nhỏ ở góc trên phải, tự biến mất khi nối lại.
   - Motion sân khấu: stage-motion.js (module riêng, tắt theo prefers-reduced-motion).
   - Âm thanh: lớp phủ là nguồn phát mặc định của nhóm khe hướng khán giả
     (FR-074b). Ảnh chụp kịch bản chưa mang sound-cue và contest mẫu chưa gán
     file nào ⇒ im lặng, không báo lỗi (FR-075).
   ========================================================================== */
(function () {
  "use strict";
  if (document.body.dataset.page !== "overlay") return;

  var ST = window.KD_STAGE, esc = ST.esc, fmt = VI.fmt;

  var S = {
    notFound: "Không tìm thấy phòng {code}",
    badLink: "Đường dẫn lớp phủ không hợp lệ",
    checkLink: "Kiểm tra lại đường dẫn lớp phủ trong phần mềm dựng hình.",
    loadError: "Không tải được trạng thái phòng",
    preview: "Xem thử — nền carô là vùng trong suốt",
    reconnect: "Mất kết nối rồi nối lại",
    reconnecting: "Đang kết nối lại"
  };

  var host = document.getElementById("ov-host");
  var frame = document.getElementById("ov-frame");
  var clockH = null, lastScenario = "lobby";

  if (KD.param("bg") === "checker") {
    host.classList.add("kd-checker");
    /* Nút Quay lại chỉ có ở chế độ xem thử — khung phát sóng không mang control nào */
    var back = document.createElement("a");
    back.className = "kd-btn ov-preview-back";
    back.href = "index.html";
    back.innerHTML = KD.icon("arrow-left") + "<span>" + esc(VI.nav.back) + '</span><span class="ov-preview-note">' + esc(S.preview) + "</span>";
    document.body.appendChild(back);
  }
  KD.fitStage(frame);

  function stopClock() { if (clockH) { clockH.stop(); clockH = null; } }

  function renderMessage(title, body) {
    stopClock();
    frame.innerHTML = '<section class="ov-panel ov-center ov-message" role="alert"><span class="ov-message__icon">' + KD.icon("warning") + "</span>" +
      '<h1 class="ov-message__title">' + esc(title) + "</h1>" + (body ? '<p class="ov-message__body">' + esc(body) + "</p>" : "") + "</section>";
  }

  function render(sc) {
    stopClock();
    var finished = sc.match.status === "FINISHED";
    var round = finished ? "" : ST.roundPanelHtml(sc);
    var pills = finished ? "" : ST.statusPills(sc);
    var q = sc.question;

    /* Lower-third: câu hỏi (trái) + khối vòng (phải) cùng đứng trên dải điểm — các
       vùng là ô lưới của khung nên không bao giờ chồng lên nhau */
    var bottom = "";
    if (!finished) {
      bottom = (q ? '<section class="ov-panel kd-qframe ov-q">' + ST.questionHtml(sc) + '<div class="st-status">' + pills + "</div></section>"
           : pills ? '<div class="ov-panel ov-statusbar st-status">' + pills + "</div>" : "") +
        '<ol class="ov-score"></ol>';
    }

    frame.innerHTML =
      '<div class="ov-top"><div class="ov-panel ov-title"><span class="ov-title__contest">' + esc(sc.match.contestName) + "</span>" +
        '<span class="ov-title__round">' + esc(ST.headline(sc)) + "</span></div>" +
        (sc.clock && !finished ? '<div class="ov-panel ov-clock">' + ST.clockHtml() + "</div>" : "") + "</div>" +
      (round ? '<section class="ov-panel ov-side">' + round + "</section>" : "") +
      (finished ? '<section class="ov-panel ov-center">' + ST.resultHtml(sc) + "</section>" : bottom) +
      (sc.match.paused ? ST.pauseHtml() : "");

    clockH = ST.mountClock(frame.querySelector(".st-clock"), sc.clock);
    var score = frame.querySelector(".ov-score");
    if (score) {
      KD.renderScoreboard(score, sc.seats, { variant: "stage", label: ST.S.scoreboard });
      ST.decorateSeats(score, sc.seats);
    }
    ST.mountRound(frame, sc);
    if (window.KD_STAGE_MOTION) KD_STAGE_MOTION.play(frame, sc);
  }

  /* Chỉ báo mất kết nối: chấm nhỏ góc trên phải, nằm NGOÀI luồng lưới của khung nên
     không đẩy đồ hoạ nào. Bộ dựng vẽ lại frame.innerHTML ⇒ chỉ báo gắn vào host. */
  var conn = document.createElement("div");
  conn.className = "ov-conn";
  conn.setAttribute("role", "status");
  conn.hidden = true;
  conn.innerHTML = '<span class="kd-spinner" aria-hidden="true"></span><span>' + esc(S.reconnecting) + "</span>";
  frame.parentElement.appendChild(conn);

  document.addEventListener("kd:scenario", function (e) {
    var sc = e.detail;
    lastScenario = sc.id;
    var room = ST.roomStatus(sc);
    if (room.status === "not-found") { renderMessage(fmt(S.notFound, { code: room.code }), S.checkLink); return; }
    if (room.status === "bad-link") { renderMessage(S.badLink, S.checkLink); return; }
    render(sc);
  });

  function load(id) {
    return KD.loadScenario(id).then(function () { return true; }, function () {
      renderMessage(S.loadError, S.checkLink);
      return false;
    });
  }

  KD.renderDemoBar({
    states: ST.PUBLIC_STATES.concat([{ id: "ket-noi-lai", label: S.reconnect }]),
    onChange: function (id) {
      if (id !== "ket-noi-lai") { load(id); return; }
      /* Mô phỏng: lớp phủ rớt rồi vào lại đúng URL trong lúc cổng khán giả khoá —
         nhận lại ảnh chụp hiện tại qua cùng bộ lọc đáp án (FR-014, FR-015).
         Nối lại xong thì chỉ báo tự tắt — không báo "đã nối lại" lên khung phát sóng. */
      conn.hidden = false;
      setTimeout(function () {
        load(lastScenario).then(function () { conn.hidden = true; });
      }, 2500);
    }
  });
})();
