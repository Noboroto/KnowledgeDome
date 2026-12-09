/* ============================================================================
   S-04 Màn MC · S-26 Duyệt giành quyền điều khiển (specs/009 US-004;
   specs/001 US-004 — QĐ-093, STATE-039)
   ----------------------------------------------------------------------------
   - Họ Vận hành trận nhưng CHỈ ĐỌC: câu hỏi + đáp án chữ rất to, tóm tắt điểm,
     khuyến nghị lượt (FR-041), quyền điều khiển, hàng đợi tín hiệu chỉ xem.
     Màn không có nút điều khiển trận nào (FR-036) — MC phán quyết bằng LỜI.
   - Đáp án tới màn này MỌI LÚC vì phiên MC giữ PERM-045 (GR-037 C2), tra qua
     KD_ADMIN; ngữ cảnh mốc (hàng đợi, khuyến nghị, phiên điều khiển) từ KD_OPS.
   - BỀ MẶT GHI DUY NHẤT: prompt duyệt / từ chối cú giành quyền điều khiển khi
     phiên admin đang giữ mất kết nối (FR-037). Prompt không có nút đóng hay bỏ
     qua (FR-039), không đè lên câu hỏi — đồng hồ và vòng vẫn chạy (FR-040).
   - Banner tạm dừng KHÔNG phủ màn này (FR-055a) — chỉ hiện chữ trạng thái.
   - Chủ đề của contest không áp lên màn MC (FR-072b).
   ========================================================================== */
(function () {
  "use strict";

  var ST = window.KD_STAGE, A = window.KD_ADMIN, OPS = window.KD_OPS;
  var esc = KD.esc, fmt = VI.fmt;

  var S = {
    title: "Màn MC",
    readOnly: "Chỉ đọc",
    paused: "Đang tạm dừng",
    ansPrivate: "Đáp án — chỉ MC và admin thấy",
    ansPublished: "Đáp án — đã công bố",
    ansNotPublished: "Đáp án — chưa công bố",
    cnvPrivate: "Chướng ngại vật — chỉ MC và admin thấy",
    cnvPublished: "Chướng ngại vật — đã công bố",
    noAnswer: "Không tra được đáp án của câu này trong kho đề",
    auditNote: "Lần xem đáp án này được ghi vào nhật ký thao tác",
    closure: "Lý do đóng sổ: {r}",
    coord: "Điều phối",
    control: "Quyền điều khiển",
    holder: "Đang giữ: {name}",
    online: "Đang kết nối",
    offlineSince: "Mất kết nối từ {t}",
    noHolder: "Chưa phiên admin nào giữ quyền",
    takeoverHist: "Cú giành gần nhất: {name} lúc {t} — {s}",
    takeoverStatus: { "da-duyet": "MC đã duyệt", "tu-choi": "MC đã từ chối", "cho-mc-duyet": "Chờ MC duyệt" },
    rec: "Khuyến nghị lượt",
    recNone: "Không có khuyến nghị ở mốc này.",
    recBasis: "Căn cứ: {list}",
    recBasisItem: "ghế {seat} {score} điểm",
    score: "Bảng điểm",
    queue: "Hàng đợi tín hiệu",
    queuePending: "{n} chờ admin duyệt",
    queueActive: "Đang hoạt động ({n})",
    queueHistory: "Lịch sử ({n})",
    queueEmpty: "Không có tín hiệu đang hoạt động.",
    historyEmpty: "Chưa có tín hiệu nào.",
    queueRecent: "{shown}/{n} tín hiệu gần nhất",
    queueAll: "Xem toàn bộ ({n})",
    queueAllAria: "Xem toàn bộ {n} tín hiệu trong ngăn bên phải",
    drawerTitle: "Hàng đợi tín hiệu — toàn bộ",
    drawerClose: "Đóng",
    sigType: { chuong: "Chuông", "chon-hang": "Chọn hàng ngang", "mo-cnv": "Mở chướng ngại vật", cuop: "Cướp quyền" },
    sigOutcome: {
      "thuc-thi": ["Thực thi", "check-circle", "ok"], "bi-tu-choi": ["Bị từ chối", "close-circle", "err"],
      "tro": ["Trơ — có người giành trước", "stop", null], "cho-duyet": ["Chờ admin duyệt", "clock-circle", "warn"]
    },
    sigRow: "hàng {n}",
    sigByAdmin: "admin chọn theo lời thí sinh",
    opsMissing: "Không tải được dữ liệu điều phối.",
    /* Prompt giành quyền — STATE-039 */
    tkTag: "Cần MC quyết",
    tkTitle: "Duyệt cú giành quyền điều khiển?",
    tkWho: "{by} xin nhận quyền điều khiển trận lúc {t}.",
    tkWhy: "Phiên đang giữ quyền — {holder} — mất kết nối từ {since}.",
    tkApproveEffect: "Duyệt: quyền chuyển sang {by} ngay.",
    tkRejectEffect: "Từ chối: quyền ở nguyên {holder}; {by} xin lại được nếu phiên kia vẫn mất kết nối.",
    tkApprove: "Duyệt — chuyển quyền cho {by}",
    tkReject: "Từ chối — giữ quyền ở {holder}",
    tkSending: "Đang gửi quyết định…",
    tkApproved: "Đã duyệt — quyền điều khiển chuyển cho {by}",
    tkRejected: "Đã từ chối — quyền điều khiển giữ ở {holder}",
    tkAlready: "Cú giành này đã có quyết định — lần bấm sau bị bỏ qua"
  };

  var mcUser = A.users.filter(function (u) { return u.roles.indexOf("mc") >= 0; })[0];
  var bar = document.getElementById("mc-bar");
  var main = document.getElementById("mc-main");
  var clockH = null;
  var decision = null;   /* quyết định của MC cho cú giành ở ảnh chụp đang xem */

  function userName(u) { return u ? u.name : ""; }

  /* ---------- đáp án: tra kho đề (PERM-045) ---------- */
  function lookupAnswer(q) {
    if (q.obstacle) {
      var part = A.obstaclePartById(q.obstacle.setId + "#" + (q.obstacle.row === "center" ? "cnv" : q.obstacle.row));
      return part ? part.answer : null;
    }
    var x = q.id ? A.questionById(q.id) : null;
    return x ? x.answer : null;
  }
  function answerHtml(sc) {
    var q = sc.question;
    var ans = lookupAnswer(q);
    if (ans == null) return '<p class="kd-status" data-tone="err">' + KD.icon("warning") + esc(S.noAnswer) + "</p>";
    if (q.phase !== "closed") return ST.answerBox(S.ansPrivate, ans, " data-private");
    /* Câu khép: ảnh chụp public mang đáp án ⇔ đã công bố (cờ bật, không Huỷ kết quả, không đóng tay) */
    return q.answer != null ? ST.answerBox(S.ansPublished, ans) : ST.answerBox(S.ansNotPublished, ans, " data-private");
  }
  function obstacleAnswerHtml(sc, ops) {
    if (!sc.vcnv) return "";
    var setId = (sc.question && sc.question.obstacle && sc.question.obstacle.setId) || (ops && ops.vcnv && ops.vcnv.setId);
    var set = A.obstacleSets.filter(function (s) { return s.id === setId; })[0];
    if (!set) return "";
    var open = sc.vcnv.obstacle && sc.vcnv.obstacle.state === "mo";
    return ST.answerBox(open ? S.cnvPublished : S.cnvPrivate, set.keyword, open ? "" : " data-private");
  }

  /* ---------- các khối bên phải ---------- */
  function controlHtml(ops) {
    var c = ops.control;
    var holder = c.holder, connected = c.connected, since = c.disconnectedSince;
    if (decision && decision.kind === "approve") { holder = decision.by; connected = true; since = null; }
    if (!holder) return '<p class="kd-muted">' + esc(S.noHolder) + "</p>";
    /* bình thường ⇒ chỉ icon (chữ ở aria-label/title); mất kết nối ⇒ icon + chữ */
    var status = connected
      ? '<span class="kd-status" data-tone="ok" title="' + esc(S.online) + '">' + KD.icon("check-circle", { label: S.online }) + "</span>"
      : '<span class="kd-status" data-tone="warn">' + KD.icon("warning") + esc(fmt(S.offlineSince, { t: KD.fmtTime(since) })) + "</span>";
    var last = c.takeovers[c.takeovers.length - 1];
    var lastStatus = last && (decision && last.status === "cho-mc-duyet" ? (decision.kind === "approve" ? "da-duyet" : "tu-choi") : last.status);
    /* icon "đang kết nối" đứng cùng dòng với tên; mất kết nối thì xuống dòng riêng cho dễ thấy */
    var head = connected
      ? '<span class="kd-row kd-row--nowrap"><span class="mc-strong">' + esc(fmt(S.holder, { name: userName(holder) })) + "</span>" + status + "</span>"
      : '<span class="mc-strong">' + esc(fmt(S.holder, { name: userName(holder) })) + "</span>" + status;
    return '<div class="kd-stack kd-stack--tight">' + head +
      (last ? '<span class="kd-subtle">' + esc(fmt(S.takeoverHist, { name: userName(last.by), t: KD.fmtTime(last.at), s: S.takeoverStatus[lastStatus] || lastStatus })) + "</span>" : "") +
      "</div>";
  }

  function recHtml(ops) {
    var r = ops.recommendation;
    if (!r) return '<p class="kd-muted">' + esc(S.recNone) + "</p>";
    var basis = r.basis ? r.basis.map(function (b) {
      return fmt(S.recBasisItem, { seat: b.seat, score: KD.fmtScore(b.score) }) + (b.note ? " (" + b.note + ")" : "");
    }).join(" · ") : "";
    /* r.rule (mã GR-*, QĐ-*) là căn cứ đặc tả — không hiện trên giao diện */
    return '<p class="mc-rec__text">' + esc(r.text) + "</p>" +
      (basis ? '<p class="kd-subtle">' + esc(fmt(S.recBasis, { list: basis })) + "</p>" : "");
  }

  function signalHtml(sig) {
    var o = S.sigOutcome[sig.outcome] || [sig.outcome, "info-circle", null];
    var target = sig.target + (sig.row ? " · " + fmt(S.sigRow, { n: sig.row }) : "") + (sig.by === "admin" ? " · " + S.sigByAdmin : "");
    return "<li" + (sig.outcome === "cho-duyet" ? " data-pending" : "") + '><span class="kd-queue__time">' + KD.fmtTime(sig.at, "HH:mm:ss.SSS") + "</span>" +
      '<span class="kd-ellipsis">' + ST.mark(sig.seat) + " " + esc(fmt(ST.S.seatN, { n: sig.seat }) + " · " + (S.sigType[sig.type] || sig.type)) +
      '<br><span class="kd-subtle">' + esc(target) + "</span></span>" +
      (sig.outcome === "thuc-thi"
        ? '<span class="kd-status" data-tone="ok" title="' + esc(o[0]) + '">' + KD.icon(o[1], { label: o[0] }) + "</span>"
        : '<span class="kd-status"' + (o[2] ? ' data-tone="' + o[2] + '"' : "") + ">" + KD.icon(o[1]) + esc(o[0]) + "</span>") +
      (sig.verdict ? '<span class="kd-queue__actions">' + ST.verdictPill(sig.verdict, null) + "</span>" : "") + "</li>";
  }
  /* Màn MC đọc từ xa: khối hàng đợi chỉ giữ vài tín hiệu mới nhất (đang hoạt động đứng
     trước), phần còn lại xem trong ngăn kéo — nội dung chính không phải cuộn */
  var QUEUE_SHOWN = 3;
  function recentSignals(ops) {
    return ops.queue.active.slice().reverse().concat(ops.queue.history.slice().reverse()).slice(0, QUEUE_SHOWN);
  }
  function queueTotal(ops) { return ops.queue.active.length + ops.queue.history.length; }
  function queueBriefHtml(ops) {
    var list = recentSignals(ops), n = queueTotal(ops);
    if (!list.length) return '<p class="kd-muted">' + esc(S.historyEmpty) + "</p>";
    return '<p class="kd-subtle">' + esc(fmt(S.queueRecent, { shown: list.length, n: n })) + "</p>" +
      '<ul class="kd-queue">' + list.map(signalHtml).join("") + "</ul>";
  }
  function queueHtml(ops) {
    var active = ops.queue.active.slice().reverse(), history = ops.queue.history.slice().reverse();
    return '<h3 class="mc-subhead">' + esc(fmt(S.queueActive, { n: active.length })) + "</h3>" +
      (active.length ? '<ul class="kd-queue">' + active.map(signalHtml).join("") + "</ul>" : '<p class="kd-muted">' + esc(S.queueEmpty) + "</p>") +
      '<h3 class="mc-subhead">' + esc(fmt(S.queueHistory, { n: history.length })) + "</h3>" +
      (history.length ? '<ul class="kd-queue">' + history.map(signalHtml).join("") + "</ul>" : '<p class="kd-muted">' + esc(S.historyEmpty) + "</p>");
  }

  /* Bảng điểm MC: cờ mất kết nối lấy từ KD_OPS (dữ liệu vận hành, không có trên kênh public) */
  function seatsForMc(sc, ops) {
    return sc.seats.map(function (s) {
      var o = ops && ops.seats.filter(function (x) { return x.no === s.no; })[0];
      return o && o.connection === "mat-ket-noi" && s.status === "active" ? Object.assign({}, s, { status: "disconnected" }) : s;
    });
  }

  /* ---------- prompt giành quyền (STATE-039) ---------- */
  /* Bố cục ngang gọn (chữ trái, hai nút phải) đặt TRÊN khối câu hỏi: thấy ngay không cuộn */
  function takeoverHtml(ops) {
    var tk = ops.control.pendingTakeover;
    if (!tk || decision) return "";
    var p = { by: userName(tk.by), holder: userName(ops.control.holder), t: KD.fmtTime(tk.at), since: KD.fmtTime(ops.control.disconnectedSince) };
    return '<section class="kd-panel mc-takeover" data-attention role="alertdialog" aria-labelledby="mc-tk-t" aria-describedby="mc-tk-b">' +
      '<div class="kd-panel__body mc-takeover__body"><div class="mc-takeover__main">' +
        '<div class="mc-takeover__head"><span class="ant-tag ant-tag-filled ant-tag-warning">' + KD.icon("exclamation-circle") + "<span>" + esc(S.tkTag) + "</span></span>" +
        '<h2 class="mc-takeover__title" id="mc-tk-t" tabindex="-1">' + esc(S.tkTitle) + "</h2></div>" +
        '<div id="mc-tk-b" class="mc-takeover__text">' +
          "<p>" + esc(fmt(S.tkWho, p)) + " " + esc(fmt(S.tkWhy, p)) + "</p>" +
          "<p>" + esc(fmt(S.tkApproveEffect, p)) + "</p><p>" + esc(fmt(S.tkRejectEffect, p)) + "</p></div></div>" +
        '<div class="mc-takeover__actions">' +
          '<button type="button" class="ant-btn ant-btn-default ant-btn-color-default ant-btn-variant-outlined ant-btn-lg" data-decide="reject"><span class="ant-btn-icon">' + KD.icon("close") + "</span><span>" + esc(fmt(S.tkReject, p)) + "</span></button>" +
          '<button type="button" class="ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid ant-btn-lg" data-decide="approve"><span class="ant-btn-icon">' + KD.icon("check") + "</span><span>" + esc(fmt(S.tkApprove, p)) + "</span></button>" +
        "</div></div></section>";
  }

  /* ---------- dựng màn ---------- */
  function renderBar(sc) {
    var m = sc.match;
    bar.innerHTML =
      '<button type="button" class="ant-btn ant-btn-text ant-btn-color-default ant-btn-variant-text ant-btn-icon-only" data-back aria-label="' + esc(VI.nav.back) + '" title="' + esc(VI.nav.back) + ' (Esc)"><span class="ant-btn-icon">' + KD.icon("arrow-left") + "</span></button>" +
      '<span class="kd-opsbar__title">' + esc(S.title) + "</span>" +
      '<span class="mc-bar__ctx kd-ellipsis">' + esc(m.contestName + " · " + ST.headline(sc)) + "</span>" +
      '<span class="ant-tag ant-tag-filled ant-tag-default">' + KD.icon("eye") + "<span>" + esc(S.readOnly) + "</span></span>" +
      '<span class="ant-tag ant-tag-filled ant-tag-processing"><span>' + esc(VI.matchStatus[m.status] || m.status) + "</span></span>" +
      (m.paused ? '<span class="ant-tag ant-tag-filled ant-tag-warning">' + KD.icon("pause-circle") + "<span>" + esc(S.paused) + "</span></span>" : "") +
      '<span class="kd-spacer"></span>' + KD.theme.button() +
      '<span class="mc-bar__user"><span class="ant-tag ant-tag-filled ant-tag-processing">' + esc(VI.roles.mc) + "</span>" +
      '<span class="kd-ellipsis">' + esc(mcUser ? mcUser.displayName : "") + "</span></span>";
  }

  function render(sc) {
    if (clockH) { clockH.stop(); clockH = null; }
    var ops = OPS && OPS[sc.id];
    renderBar(sc);
    var finished = sc.match.status === "FINISHED";

    var left;
    if (finished) {
      var reason = ops && ops.closure && ops.closure.reason;
      left = ST.resultHtml(sc) + (reason ? '<p class="kd-muted">' + esc(fmt(S.closure, { r: reason })) + "</p>" : "");
    } else {
      /* Đáp án câu và ô chữ Chướng ngại vật đứng cạnh nhau; trạng thái và đồng hồ chung một hàng */
      var answers = (sc.question ? answerHtml(sc) : "") + obstacleAnswerHtml(sc, ops);
      left = '<div class="kd-qframe mc-qframe">' + ST.questionHtml(sc, { answerHtml: answers ? '<div class="mc-answers">' + answers + "</div>" : "" }) + "</div>" +
        '<div class="mc-qstatus"><div class="st-status">' + ST.statusPills(sc) + "</div>" + (sc.clock ? ST.clockHtml() : "") + "</div>" +
        '<div class="mc-round">' + ST.roundPanelHtml(sc, { obstacle: false }) + "</div>";
    }
    var audit = !finished && (sc.question || sc.vcnv)
      ? '<span class="kd-spacer"></span><span class="mc-audit" title="' + esc(S.auditNote) + '">' + KD.icon("safety", { label: S.auditNote }) + "</span>" : "";
    var total = ops ? queueTotal(ops) : 0;

    main.innerHTML = '<div class="mc-grid"><div class="mc-left">' +
        (ops ? takeoverHtml(ops) : "") +
        '<section class="kd-panel mc-q" aria-label="' + esc(ST.headline(sc)) + '"><div class="kd-panel__head">' + esc(ST.headline(sc)) + audit + "</div>" +
          '<div class="kd-panel__body">' + left + "</div></section></div>" +
        '<aside class="mc-side">' +
          (ops
            ? '<section class="kd-panel"><div class="kd-panel__head">' + KD.icon("user") + esc(S.coord) + '</div><div class="kd-panel__body mc-coord">' +
                '<div><h3 class="mc-subhead">' + esc(S.control) + '</h3><div id="mc-control">' + controlHtml(ops) + "</div></div>" +
                '<div><h3 class="mc-subhead">' + esc(S.rec) + "</h3>" + recHtml(ops) + "</div></div></section>"
            : '<p class="kd-status" data-tone="err">' + KD.icon("warning") + esc(S.opsMissing) + "</p>") +
          '<section class="kd-panel"><div class="kd-panel__head">' + KD.icon("trophy") + esc(S.score) + '</div><div class="kd-panel__body"><ol id="mc-score"></ol></div></section>' +
          (ops ? '<section class="kd-panel mc-queue"><div class="kd-panel__head">' + KD.icon("history") + esc(S.queue) + '<span class="kd-spacer"></span>' +
            (pendingCount(ops) ? '<span class="ant-tag ant-tag-filled ant-tag-warning">' + esc(fmt(S.queuePending, { n: pendingCount(ops) })) + "</span>" : "") +
            (total > QUEUE_SHOWN ? '<button type="button" class="ant-btn ant-btn-link ant-btn-color-link ant-btn-variant-link ant-btn-sm" data-queue-all aria-haspopup="dialog" aria-label="' +
              esc(fmt(S.queueAllAria, { n: total })) + '"><span>' + esc(fmt(S.queueAll, { n: total })) + "</span></button>" : "") +
            '</div><div class="kd-panel__body">' + queueBriefHtml(ops) + "</div></section>" : "") +
        "</aside></div>";

    clockH = ST.mountClock(main.querySelector(".st-clock"), sc.clock);
    var seats = seatsForMc(sc, ops);
    var score = document.getElementById("mc-score");
    KD.renderScoreboard(score, seats, { variant: "compact", label: S.score });
    ST.decorateSeats(score, seats);
    ST.mountRound(main, sc);
  }
  function pendingCount(ops) { return ops.queue.active.filter(function (s) { return s.outcome === "cho-duyet"; }).length; }

  /* ---------- quyết định của MC: bề mặt ghi duy nhất ---------- */
  function decide(btn, kind) {
    var ops = OPS[KD.scenario.id];
    var tk = ops.control.pendingTakeover;
    var p = { by: userName(tk.by), holder: userName(ops.control.holder) };
    KD.mockAsync({
      btn: btn, loading: S.tkSending,
      success: fmt(kind === "approve" ? S.tkApproved : S.tkRejected, p),
      /* Quyết định đầu tiên tới server thắng; lần bấm sau bị từ chối (specs/001 AC-060) */
      fail: function () { return !!decision; },
      error: S.tkAlready
    }).then(function (ok) {
      if (!ok) return;
      decision = { kind: kind, by: tk.by };
      var panel = main.querySelector(".mc-takeover");
      if (panel) panel.remove();
      var ctl = document.getElementById("mc-control");
      if (ctl) ctl.innerHTML = controlHtml(ops);
    });
  }

  /* ---------- ngăn kéo hàng đợi đầy đủ: <dialog> gốc — Esc và nút Đóng đều đóng ---------- */
  var drawer = null;
  function drawerBody() {
    var ops = OPS && KD.scenario && OPS[KD.scenario.id];
    return ops ? queueHtml(ops) : '<p class="kd-status" data-tone="err">' + KD.icon("warning") + esc(S.opsMissing) + "</p>";
  }
  function openDrawer() {
    if (!drawer) {
      drawer = document.createElement("dialog");
      drawer.className = "mc-drawer";
      drawer.setAttribute("aria-labelledby", "mc-drawer-t");
      drawer.innerHTML = '<div class="mc-drawer__head"><h2 id="mc-drawer-t" class="mc-drawer__title">' + esc(S.drawerTitle) + "</h2>" +
        '<button type="button" class="ant-btn ant-btn-default ant-btn-color-default ant-btn-variant-outlined" data-drawer-close><span class="ant-btn-icon">' +
        KD.icon("close") + "</span><span>" + esc(S.drawerClose) + '</span></button></div><div class="mc-drawer__body"></div>';
      drawer.addEventListener("click", function (e) {
        /* bấm ra vùng nền tối (chính phần tử dialog) cũng đóng */
        if (e.target === drawer || e.target.closest("[data-drawer-close]")) drawer.close();
      });
      document.body.appendChild(drawer);
    }
    drawer.querySelector(".mc-drawer__body").innerHTML = drawerBody();
    if (!drawer.open) drawer.showModal();
    drawer.querySelector("[data-drawer-close]").focus();
  }

  document.addEventListener("kd:scenario", function (e) {
    decision = null;
    render(e.detail);
    if (drawer && drawer.open) drawer.querySelector(".mc-drawer__body").innerHTML = drawerBody();
    var tkTitle = document.getElementById("mc-tk-t");
    if (tkTitle) tkTitle.focus();   /* focus vào tiêu đề prompt, KHÔNG vào nút quyết định */
  });

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-back]")) { KD.goBack(); return; }
    if (e.target.closest("[data-queue-all]")) { openDrawer(); return; }
    var d = e.target.closest("[data-decide]");
    if (d) decide(d, d.dataset.decide);
  });

  KD.renderDemoBar({ states: ST.STATES });
})();
