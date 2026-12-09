/* ============================================================================
   S-06 Bảng điều khiển — bố cục Z/F theo vai (AGENTS §5 Bố cục theo viewport)
   - ?role=admin  (mặc định): điều khiển trận đang chạy + hàng chờ duyệt đề
     DRAFT → ACTIVE lên trước; kết quả gần đây ở dải dưới.
   - ?role=setter: câu hỏi của mình + trạng thái duyệt; ghi chú trả về
     (specs/002 FR-013: câu giữ DRAFT, vẫn ở hàng chờ, ghi chú tới setter).
   - Dashboard chỉ TRỎ ĐƯỜNG: duyệt câu làm ở review-queue, điều khiển trận ở
     console — "một việc một chỗ" (AGENTS §5 Luồng UX 2).
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumb: "Bảng điều khiển",
    states: { data: "Có dữ liệu", empty: "Rỗng", loading: "Đang tải", error: "Lỗi đọc" },
    admin: {
      mRunning: "Đang thi", mLobby: "Phòng chờ", mReview: "Chờ duyệt", mActive: "Câu đã duyệt", mContests: "Contest",
      runningTitle: "Trận đang chạy",
      runNo: "Lần chạy {n}", round: "Vòng hiện tại", room: "Mã phòng", mode: "Chế độ trả lời", controller: "Người đang điều khiển",
      startedAt: "Bắt đầu", openConsole: "Mở bàn điều khiển", openMc: "Màn MC",
      lobbyTitle: "Phòng chờ", openLobby: "Mở phòng chờ",
      noRunning: "Không có trận nào đang chạy", noRunningAction: "Mở danh sách contest",
      reviewTitle: "Hàng chờ duyệt đề",
      openReview: "Mở hàng chờ duyệt", reviewEmpty: "Không có câu nào chờ duyệt", reviewEmptyAction: "Mở kho đề",
      recentTitle: "Kết quả gần đây", recentEmpty: "Chưa có trận nào đóng sổ", allResults: "Xem mọi kết quả",
      winner: "Thắng: {name} — {score} điểm", noRank: "Không xếp hạng, không người thắng",
      seeResult: "Xem kết quả"
    },
    setter: {
      mMine: "Câu của tôi", mWaiting: "Chờ duyệt", mReturned: "Có ghi chú trả về", mActive: "Đã duyệt",
      tableTitle: "Câu hỏi của tôi", filterLabel: "Lọc theo trạng thái duyệt",
      fAll: "Tất cả", fWaiting: "Chờ duyệt", fActive: "Đã duyệt",
      cId: "Mã", cPrompt: "Đề", cStatus: "Trạng thái", cUpdated: "Cập nhật",
      waiting: "Chờ duyệt", returned: "Trả về — xem ghi chú", approved: "Đã duyệt",
      create: "Soạn câu mới", openBank: "Mở kho đề",
      todoTitle: "Cần bạn xử lý", todoLead: "Sửa theo ghi chú rồi lưu.",
      returnedBy: "Trả về bởi {name} · {at}", fix: "Sửa câu này",
      todoEmpty: "Không có ghi chú trả về nào", emptyMine: "Bạn chưa soạn câu nào", noMatch: "Không có câu nào ở trạng thái này"
    },
    loadingText: "Đang tải bảng điều khiển…"
  };

  /* Ghi chú trả về: fixture cục bộ — admin-data chưa có trường ghi chú duyệt */
  var RETURN_NOTES = [
    { questionId: "KD-0014", by: "u-01", at: "2026-12-07T16:05:00+07:00",
      note: "Thiếu mức điểm và thời lượng; đề nên ghi rõ \"theo Dương lịch\" để tránh hai đáp án." }
  ];
  var SETTER_ID = "u-03";

  /* Renderer dùng chung: assets/admin-ui.js (KD_UI); helper riêng của trang ở dưới */
  var esc = KD.esc, D = window.KD_ADMIN;
  var U = window.KD_UI;
  var $ = U.$, btn = U.btn, tag = U.tag, status = U.status, metric = U.metric, emptyBox = U.emptyBox, skeleton = U.skeleton, table = U.table, pager = U.pager, segmented = U.segmented;
  function panel(title, body, extra, id) {
    return '<section class="kd-panel"' + (id ? ' id="' + id + '"' : "") + ' aria-labelledby="' + (id || "") + '-h"><div class="kd-panel__head"><h2 class="kd-section-title" style="margin:0" id="' + (id || "") + '-h">' + esc(title) + "</h2>" + (extra || "") + '</div><div class="kd-panel__body">' + body + "</div></section>";
  }
  function userName(id) { var u = D.users.filter(function (x) { return x.id === id; })[0]; return u ? u.displayName : "—"; }
  function contestOf(id) { return D.contests.filter(function (c) { return c.id === id; })[0]; }
  function ellipsis(t, n) { return t.length > n ? t.slice(0, n - 1) + "…" : t; }
  /* Trạng thái bình thường: chỉ icon màu, nhãn nằm ở title + aria-label (không chỉ bằng màu) */
  function okIcon(tone, icon, label) { return '<span class="kd-status" data-tone="' + tone + '" title="' + esc(label) + '">' + KD.icon(icon, { label: label }) + "</span>"; }

  /* ---------------- dựng ---------------- */
  var role = KD.param("role") === "setter" ? "setter" : "admin";
  KD.renderShell({ active: "dashboard", role: role, breadcrumb: [{ label: S.crumb }], backHref: "index.html" });
  var main = $("#kd-main");

  function liveQuestions() { return D.questions.filter(function (q) { return !q.softDeleted; }); }

  /* ======== Quản trị ======== */
  function renderAdmin(state) {
    var A = S.admin;
    var running = state === "rong" ? [] : D.matches.filter(function (m) { return m.status === "RUNNING"; });
    var lobby = state === "rong" ? [] : D.matches.filter(function (m) { return m.status === "LOBBY"; });
    var queue = state === "rong" ? [] : liveQuestions().filter(function (q) { return q.status === "DRAFT"; });
    var closed = state === "rong" ? [] : D.matches.filter(function (m) { return m.status === "FINISHED"; })
      .sort(function (a, b) { return a.closedAt < b.closedAt ? 1 : -1; });

    var strip = '<div class="kd-metric-strip" role="group" aria-label="Chỉ số tổng quan">' +
      metric(A.mRunning, running.length) + metric(A.mLobby, lobby.length) + metric(A.mReview, queue.length) +
      metric(A.mActive, state === "rong" ? 0 : liveQuestions().filter(function (q) { return q.status === "ACTIVE"; }).length) +
      metric(A.mContests, state === "rong" ? 0 : D.contests.length) + "</div>";

    /* Ô trái trên (điểm nhìn đầu tiên theo Z/F): trận đang chạy */
    var runHtml = running.length ? running.map(function (m) {
      var c = contestOf(m.contestId);
      return '<div class="kd-stack kd-stack--tight"><div class="kd-row"><strong>' + esc(c.name) + "</strong>" + tag(VI.fmt(A.runNo, { n: m.runNo }), "default") +
        okIcon("ok", "play-circle", VI.matchStatus.RUNNING) + "</div>" +
        '<dl class="db-facts">' +
          "<dt>" + esc(A.round) + "</dt><dd>" + esc(VI.rounds[m.round] || "—") + "</dd>" +
          "<dt>" + esc(A.room) + '</dt><dd class="kd-mono">' + esc(c.roomCode) + "</dd>" +
          "<dt>" + esc(A.mode) + "</dt><dd>" + esc(VI.answerMode[c.mode]) + "</dd>" +
          "<dt>" + esc(A.controller) + "</dt><dd>" + esc(userName(m.controllerId)) + "</dd>" +
          "<dt>" + esc(A.startedAt) + '</dt><dd class="kd-num">' + esc(KD.fmtTime(m.startedAt, "dd/MM/yyyy HH:mm")) + "</dd>" +
        "</dl>" +
        '<div class="kd-row">' + btn(A.openConsole, { kind: "primary", icon: "desktop", href: "console.html" }) + btn(A.openMc, { icon: "video-camera", href: "mc.html" }) + "</div></div>";
    }).join('<hr class="db-sep">') : emptyBox("play-circle", A.noRunning, btn(A.noRunningAction, { kind: "primary", href: "contests.html" }));
    if (lobby.length) {
      runHtml += '<hr class="db-sep"><div class="kd-stack kd-stack--tight"><span class="kd-subtle">' + esc(A.lobbyTitle) + "</span>" + lobby.map(function (m) {
        return '<div class="kd-row kd-row--between"><span>' + esc(contestOf(m.contestId).name) + " · " + esc(VI.fmt(A.runNo, { n: m.runNo })) + " " + okIcon("info", "clock-circle", VI.matchStatus.LOBBY) +
          "</span>" + btn(A.openLobby, { sm: true, href: "match-lobby.html" }) + "</div>";
      }).join("") + "</div>";
    }

    /* Ô phải trên: hàng chờ duyệt — chỉ liệt kê, không duyệt tại đây */
    var reviewHtml = queue.length ? '<ul class="db-list">' + queue.map(function (q) {
      return '<li><span class="kd-mono">' + esc(q.id) + '</span><span class="kd-ellipsis" title="' + esc(q.prompt) + '">' + esc(q.prompt) + "</span>" +
        '<span class="kd-subtle">' + esc(userName(q.authorId)) + " · " + esc(KD.fmtTime(q.updatedAt, "dd/MM HH:mm")) + "</span></li>";
    }).join("") + "</ul>" : emptyBox("check-circle", A.reviewEmpty, btn(A.reviewEmptyAction, { href: "bank.html" }));
    var reviewExtra = btn(A.openReview, { sm: true, kind: queue.length ? "primary" : "normal", icon: "inbox", href: "review-queue.html" });

    /* Dải dưới: kết quả gần đây */
    var recentHtml = closed.length ? '<ul class="db-list">' + closed.map(function (m) {
      var c = contestOf(m.contestId), line;
      if (m.closedReason === "hoan-thanh") {
        var w = m.final.filter(function (f) { return f.rank === 1; })[0], seat = m.seats.filter(function (s) { return s.no === w.no; })[0];
        line = okIcon("ok", "check-circle", VI.matchClosedReason["hoan-thanh"]) + "<span>" + esc(VI.fmt(A.winner, { name: seat.name, score: KD.fmtScore(w.score) })) + "</span>";
      } else {
        line = status("warn", "stop", VI.matchClosedReason["bo-do"]) + '<span class="kd-muted">' + esc(A.noRank) + "</span>";
      }
      return "<li><strong>" + esc(c.name) + " · " + esc(VI.fmt(A.runNo, { n: m.runNo })) + '</strong><span class="kd-row">' + line + "</span>" +
        '<span class="kd-row"><span class="kd-subtle kd-num">' + esc(KD.fmtTime(m.closedAt, "dd/MM/yyyy HH:mm")) + "</span>" +
        btn(A.seeResult, { sm: true, href: "results.html?match=" + m.id }) + "</span></li>";
    }).join("") + "</ul>" : emptyBox("trophy", A.recentEmpty, btn(A.noRunningAction, { href: "contests.html" }));

    main.innerHTML = strip +
      '<div class="db-grid">' +
        panel(A.runningTitle, runHtml, "", "db-run") +
        panel(A.reviewTitle + (queue.length ? " (" + queue.length + ")" : ""), reviewHtml, reviewExtra, "db-review") +
        '<div class="kd-span-2">' + panel(A.recentTitle, recentHtml, btn(A.allResults, { sm: true, href: "results.html" }), "db-recent") + "</div>" +
      "</div>";
  }

  /* ======== Người ra đề ======== */
  var setterState = { filter: "all", page: 1 };
  var PAGE = 8;
  function reviewOf(q) {
    var note = RETURN_NOTES.filter(function (n) { return n.questionId === q.id; })[0];
    if (q.status === "ACTIVE") return { key: "active", html: okIcon("ok", "check-circle", S.setter.approved) };
    if (note) return { key: "returned", html: status("warn", "exclamation-circle", S.setter.returned) };
    /* spec 002 FR-010/FR-011: câu vào DRAFT ngay lần lưu đầu và mọi câu DRAFT nằm trong hàng chờ — không có bước "gửi duyệt" */
    return { key: "waiting", html: status("info", "clock-circle", S.setter.waiting) };
  }
  function renderSetter(state) {
    var T = S.setter;
    var mine = state === "rong" ? [] : liveQuestions().filter(function (q) { return q.authorId === SETTER_ID; })
      .sort(function (a, b) { return a.updatedAt < b.updatedAt ? 1 : -1; });
    var counts = { waiting: 0, returned: 0, active: 0 };
    mine.forEach(function (q) { counts[reviewOf(q).key]++; });
    var filtered = mine.filter(function (q) {
      var k = reviewOf(q).key;
      return setterState.filter === "all" || k === setterState.filter || (setterState.filter === "waiting" && k === "returned");
    });
    var pages = Math.max(1, Math.ceil(filtered.length / PAGE));
    if (setterState.page > pages) setterState.page = pages;
    var slice = filtered.slice((setterState.page - 1) * PAGE, setterState.page * PAGE);
    /* Một cột trạng thái: "Đã duyệt / Chờ duyệt / Trả về" đã bao trọn trạng thái câu */
    var cols = [{ label: T.cId, w: "96px" }, { label: T.cPrompt }, { label: T.cStatus, w: "190px" }, { label: T.cUpdated, w: "120px", cls: "kd-col-optional" }];
    var rows = slice.map(function (q) {
      return ['<a class="kd-mono" href="question-edit.html?role=setter&amp;id=' + esc(q.id) + '">' + esc(q.id) + "</a>",
        '<span class="kd-ellipsis" style="display:block" title="' + esc(q.prompt) + '">' + esc(q.prompt) + "</span>",
        reviewOf(q).html,
        '<span class="kd-num">' + esc(KD.fmtTime(q.updatedAt, "dd/MM HH:mm")) + "</span>"];
    });
    var emptyHtml = mine.length ? emptyBox("filter", T.noMatch, btn(VI.actions.clearFilter, { attrs: ' data-clear-filter' }))
      : emptyBox("edit", T.emptyMine, btn(T.create, { kind: "primary", icon: "plus", href: "question-edit.html?role=setter" }));

    var notes = state === "rong" ? [] : RETURN_NOTES;
    var todoHtml = notes.length ? '<p class="kd-subtle">' + esc(T.todoLead) + '</p><ul class="db-list">' + notes.map(function (n) {
      var q = D.questionById(n.questionId);
      return '<li><span class="kd-row"><span class="kd-mono">' + esc(q.id) + "</span>" + status("warn", "exclamation-circle", T.returned) + "</span>" +
        '<span class="kd-ellipsis" title="' + esc(q.prompt) + '">' + esc(q.prompt) + "</span>" +
        '<blockquote class="db-note">' + esc(n.note) + "</blockquote>" +
        '<span class="kd-row kd-row--between"><span class="kd-subtle">' + esc(VI.fmt(T.returnedBy, { name: userName(n.by), at: KD.fmtTime(n.at, "dd/MM/yyyy HH:mm") })) + "</span>" +
        btn(T.fix, { sm: true, kind: "primary", icon: "edit", href: "question-edit.html?role=setter&id=" + q.id }) + "</span></li>";
    }).join("") + "</ul>" : emptyBox("check-circle", T.todoEmpty, btn(T.openBank, { href: "bank.html?role=setter" }));

    main.innerHTML =
      '<div class="kd-metric-strip" role="group" aria-label="Chỉ số câu hỏi của tôi">' + metric(T.mMine, mine.length) +
        metric(T.mWaiting, counts.waiting + counts.returned) + metric(T.mReturned, counts.returned) + metric(T.mActive, counts.active) + "</div>" +
      '<div class="db-grid db-grid--setter">' +
        panel(T.tableTitle,
          '<div class="kd-toolbar">' + segmented("db-filter", [{ id: "all", label: T.fAll }, { id: "waiting", label: T.fWaiting }, { id: "active", label: T.fActive }], setterState.filter, T.filterLabel) +
            '<div class="kd-toolbar__actions">' + btn(T.create, { kind: "primary", icon: "plus", href: "question-edit.html?role=setter" }) + "</div></div>" +
          table(cols, rows, emptyHtml) + (filtered.length ? pager(setterState.page, PAGE, filtered.length) : ""), "", "db-mine") +
        panel(T.todoTitle + (notes.length ? " (" + notes.length + ")" : ""), todoHtml, "", "db-todo") +
      "</div>";
  }

  main.addEventListener("change", function (e) {
    if (e.target.name === "db-filter") { setterState.filter = e.target.value; setterState.page = 1; render(current); }
  });
  main.addEventListener("click", function (e) {
    var pg = e.target.closest("[data-page]");
    if (pg && !pg.disabled) { setterState.page = +pg.dataset.page; render(current); return; }
    if (e.target.closest("[data-clear-filter]")) { setterState.filter = "all"; setterState.page = 1; render(current); return; }
    if (e.target.closest("[data-retry]")) { render("dang-tai"); setTimeout(function () { bar.set("co-du-lieu"); }, 700); }
  });
  main.addEventListener("keydown", function (e) {
    var pg = e.target.closest("a[data-page]");
    if (pg && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pg.click(); }
  });

  var current = "co-du-lieu";
  function render(state) {
    current = state;
    main.setAttribute("aria-busy", state === "dang-tai" ? "true" : "false");
    if (state === "dang-tai") {
      main.innerHTML = '<p class="kd-sr-only" role="status">' + esc(S.loadingText) + '</p><div class="db-grid"><div class="kd-card">' + skeleton(4, { title: true }) + '</div><div class="kd-card">' + skeleton(5) + "</div></div>";
      return;
    }
    if (state === "loi") {
      main.innerHTML = '<div class="kd-card">' + emptyBox("close-circle", VI.empty.loadError, btn(VI.actions.retry, { kind: "primary", icon: "history", attrs: " data-retry" }), "err") + "</div>";
      return;
    }
    if (role === "setter") renderSetter(state); else renderAdmin(state);
  }

  var bar = KD.renderDemoBar({
    states: [{ id: "co-du-lieu", label: S.states.data }, { id: "rong", label: S.states.empty }, { id: "dang-tai", label: S.states.loading }, { id: "loi", label: S.states.error }],
    onChange: render
  });
})();
