/* ============================================================================
   contests.js — S-12 Contest và trận (quản trị)
   Nguồn hành vi: specs/005 — FR-001 (một contest chỉ có MỘT trận chưa
   FINISHED, kể cả trận vừa tạo ở LOBBY), FR-002 (mã phòng 6 số ở cấp contest,
   giữ nguyên xuyên mọi trận), FR-022 (van thoát duy nhất khỏi FINISHED là tạo
   trận mới), FR-023/FR-024 (trận bỏ dở mang lý do); specs/004 FR-001 (contest
   mới chưa cấu hình luật, chưa có trận); docs/permissions.md PERM-029.
   Huỷ trận và mọi thao tác trong trận nằm ở phòng chờ / bàn điều khiển — màn
   này chỉ dẫn tới đó (một việc một chỗ).
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    create: "Tạo contest",
    createTitle: "Tạo contest mới",
    createLabel: "Tên contest",
    created: "Đã tạo contest \"{name}\" — đang mở trang cấu hình…",
    searchPh: "Tìm tên contest hoặc mã phòng",
    stateLabel: "Lọc theo tình trạng contest",
    sAll: "Tất cả",
    sBusy: "Có trận chưa đóng sổ",
    sIdle: "Không có trận chạy",
    mContests: "Contest",
    mRunning: "Trận đang thi",
    mLobby: "Trận ở phòng chờ",
    mFinished: "Trận đã đóng sổ",
    listLabel: "Danh sách contest",
    room: "Mã phòng",
    copyRoom: "Sao chép mã phòng {code}",
    mode: "Chế độ trả lời",
    seats: "Số ghế",
    preset: "Luật",
    presetNone: "Chưa cấu hình luật",
    presetNames: { "O26_DEFAULT@1": "Luật 2026" },
    gate: "Cổng khán giả",
    gateLocked: "Cổng khán giả đang khoá",
    gateOpen: "Cổng khán giả mở",
    staff: "Vận hành",
    staffFmt: "Quản trị: {admins} · MC: {mcs}",
    none: "—",
    builder: "Cấu hình contest",
    viewer: "Mở màn khán giả",
    matches: "Các trận của contest",
    matchesNone: "Contest chưa có trận nào.",
    newMatch: "Tạo trận mới",
    newMatchBlocked: "Đóng sổ trận {n} rồi mới tạo được trận mới",
    newMatchDone: "Đã tạo trận {n} — đang ở phòng chờ",
    cRun: "Trận", cStatus: "Trạng thái", cTime: "Thời gian", cNote: "Ghi chú", cAction: "Thao tác",
    timeFmt: "{start} → {end}",
    notStarted: "Chưa bắt đầu",
    reasonFmt: "Lý do: {r}",
    controller: "Đang điều khiển: {name}",
    toLobby: "Mở phòng chờ",
    toConsole: "Mở bàn điều khiển",
    toResults: "Xem kết quả",
    emptyAll: "Chưa có contest nào.",
    emptyFilter: "Không có contest nào khớp bộ lọc.",
    clearFilter: "Xoá bộ lọc",
    demo: { ok: "Có dữ liệu", loading: "Đang tải", empty: "Chưa có contest", error: "Lỗi đọc" }
  };

  /* Contest đang soạn, chưa có trận — cùng contest với fixture của màn Nhập/xuất gói và builder */
  var EXTRA_CONTESTS = [
    { id: "ct-03", name: "Vòng loại khối 10", roomCode: "617204", mode: "stage", seatCount: 3, preset: "O26_DEFAULT@1",
      matchPurpose: "official", gateLocked: false, createdAt: "2026-12-07T15:30:00+07:00", adminIds: ["u-01"], mcIds: [] }
  ];

  var A = window.KD_ADMIN;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KD.esc;
  var UI = window.KD_UI;
  var BTN = UI.BTN;
  function setUrl(params) {
    try {
      var u = new URL(location.href);
      Object.keys(params).forEach(function (k) { if (params[k] == null) u.searchParams.delete(k); else u.searchParams.set(k, params[k]); });
      history.replaceState(null, "", u.toString());
    } catch (e) { /* file:// */ }
  }
  function userName(id) { var u = A.users.filter(function (x) { return x.id === id; })[0]; return u ? u.displayName : id; }
  var fold = KD.fold;
  function fmt(v) { return v ? KD.fmtTime(v, "dd/MM/yyyy HH:mm") : S.none; }
  /* Cùng ngày thì vế sau chỉ ghi giờ */
  function span(m) {
    if (!m.startedAt) return S.notStarted;
    if (!m.closedAt) return fmt(m.startedAt);
    var same = KD.fmtTime(m.startedAt, "dd/MM/yyyy") === KD.fmtTime(m.closedAt, "dd/MM/yyyy");
    return VI.fmt(S.timeFmt, { start: fmt(m.startedAt), end: same ? KD.fmtTime(m.closedAt, "HH:mm") : fmt(m.closedAt) });
  }
  var emptyBlock = UI.emptyBox;

  var contests = A.contests.concat(EXTRA_CONTESTS).map(function (c) { return Object.assign({}, c); });
  var matches = A.matches.map(function (m) { return Object.assign({}, m); });
  function matchesOf(c) { return matches.filter(function (m) { return m.contestId === c.id; }).sort(function (a, b) { return b.runNo - a.runNo; }); }
  function openMatch(c) { return matchesOf(c).filter(function (m) { return m.status !== "FINISHED"; })[0] || null; } /* FR-001 */

  var st = { view: "ok", text: "", state: "all", sel: KD.param("contest") || null };

  KD.renderShell({ active: "contests", role: "admin", breadcrumb: [{ label: VI.nav.contests }], backHref: "dashboard.html" });
  $("[data-s=create]").textContent = S.create;
  $("#f-text").placeholder = S.searchPh;

  function segmented(el, name, items, value, label) {
    el.innerHTML = UI.segmented(name, items.map(function (it) { return { id: it[0], label: it[1] }; }), value, label);
  }
  function drawFilter() { segmented($("#f-state"), "f-state", [["all", S.sAll], ["busy", S.sBusy], ["idle", S.sIdle]], st.state, S.stateLabel); }
  drawFilter();

  /* Trạng thái trận kèm chữ + icon (AGENTS §5 Tiếp cận); đóng sổ bình thường bỏ đuôi "Hoàn thành", bỏ dở thì ghi rõ */
  function statusTag(m) {
    if (m.status === "LOBBY") return '<span class="ant-tag ant-tag-filled ant-tag-processing">' + KD.icon("pause-circle") + "<span>" + esc(VI.matchStatus.LOBBY) + "</span></span>";
    if (m.status === "RUNNING" || m.status === "TIE_BREAK") {
      var r = m.status === "TIE_BREAK" ? VI.matchStatus.TIE_BREAK : VI.matchStatus.RUNNING + (m.round ? " · " + VI.rounds[m.round] : "");
      return '<span class="ant-tag ant-tag-filled ant-tag-green">' + KD.icon("play-circle") + "<span>" + esc(r) + "</span></span>";
    }
    var bo = m.closedReason === "bo-do";
    return '<span class="ant-tag ant-tag-filled ' + (bo ? "ant-tag-warning" : "ant-tag-default") + '" title="' + esc(VI.matchStatus.FINISHED + " · " + VI.matchClosedReason[m.closedReason]) + '">' + KD.icon(bo ? "stop" : "check-circle") +
      "<span>" + esc(bo ? VI.matchStatus.FINISHED + " · " + VI.matchClosedReason[m.closedReason] : VI.matchStatus.FINISHED) + "</span></span>";
  }
  function matchLink(m) {
    if (m.status === "LOBBY") return '<a class="' + BTN.normal + ' ant-btn-sm" href="match-lobby.html"><span>' + esc(S.toLobby) + "</span></a>";
    if (m.status === "FINISHED") return '<a class="' + BTN.normal + ' ant-btn-sm" href="results.html?match=' + esc(m.id) + '"><span>' + esc(S.toResults) + "</span></a>";
    return '<a class="' + BTN.primary + ' ant-btn-sm" href="console.html"><span>' + esc(S.toConsole) + "</span></a>";
  }
  function contestState(c) {
    var o = openMatch(c);
    if (!o) return '<span class="kd-status" title="' + esc(S.sIdle) + '">' + KD.icon("check", { label: S.sIdle }) + "</span>"; /* bình thường ⇒ chỉ icon có nhãn */
    return o.status === "LOBBY"
      ? '<span class="kd-pill" data-tone="info">' + KD.icon("pause-circle") + esc(VI.matchStatus.LOBBY) + "</span>"
      : '<span class="kd-pill" data-tone="ok">' + KD.icon("play-circle") + esc(VI.matchStatus.RUNNING) + "</span>";
  }

  function filtered() {
    var t = fold(st.text.trim());
    return contests.filter(function (c) {
      var busy = !!openMatch(c);
      if (st.state === "busy" && !busy) return false;
      if (st.state === "idle" && busy) return false;
      return !t || fold(c.name + " " + c.roomCode).indexOf(t) >= 0;
    });
  }
  function current() { return contests.filter(function (c) { return c.id === st.sel; })[0] || null; }

  function renderMetrics() {
    var on = st.view === "ok";
    var cnt = function (f) { return on ? matches.filter(f).length : "—"; };
    $("#ct-metrics").innerHTML = [
      [S.mContests, on ? contests.length : "—"],
      [S.mRunning, cnt(function (m) { return m.status === "RUNNING" || m.status === "TIE_BREAK"; })],
      [S.mLobby, cnt(function (m) { return m.status === "LOBBY"; })],
      [S.mFinished, cnt(function (m) { return m.status === "FINISHED"; })]
    ].map(function (m) { return '<div class="kd-metric"><span class="kd-metric__label">' + esc(m[0]) + '</span><span class="kd-metric__value">' + m[1] + "</span></div>"; }).join("");
  }

  function render() {
    renderMetrics();
    var body = $("#ct-body");
    if (st.view === "loading") {
      body.setAttribute("aria-busy", "true");
      body.innerHTML = '<div class="kd-card"><div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-section"><ul class="ant-skeleton-paragraph"><li></li><li></li><li style="width:61%"></li></ul></div></div></div>' +
        '<div class="kd-card"><div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-section"><h3 class="ant-skeleton-title" style="width:38%"></h3><ul class="ant-skeleton-paragraph"><li></li><li></li><li></li><li style="width:61%"></li></ul></div></div><span class="kd-sr-only">' + esc(VI.a11y.loading) + "</span></div>";
      return;
    }
    body.removeAttribute("aria-busy");
    if (st.view === "error") {
      body.innerHTML = emptyBlock("warning", VI.empty.loadError, '<button type="button" class="' + BTN.normal + '" id="btn-retry"><span>' + esc(VI.actions.retry) + "</span></button>", "err");
      return;
    }
    var all = st.view === "empty" ? [] : filtered();
    if (!all.length) {
      body.innerHTML = st.view === "empty"
        ? emptyBlock("trophy", S.emptyAll, '<button type="button" class="' + BTN.primary + '" data-act="create"><span class="ant-btn-icon">' + KD.icon("plus") + "</span><span>" + esc(S.create) + "</span></button>")
        : emptyBlock("search", S.emptyFilter, '<button type="button" class="' + BTN.normal + '" data-act="clear"><span>' + esc(S.clearFilter) + "</span></button>");
      return;
    }
    if (!all.some(function (c) { return c.id === st.sel; })) st.sel = all[0].id;
    setUrl({ contest: st.sel });
    body.innerHTML = '<ul class="ct-list" aria-label="' + esc(S.listLabel) + '">' + all.map(function (c) {
      return '<li><button type="button" class="ct-item" data-contest="' + c.id + '" aria-current="' + (c.id === st.sel) + '">' +
        '<span class="ct-item__name">' + esc(c.name) + "</span>" +
        '<span class="ct-item__meta"><span class="kd-mono">' + esc(c.roomCode) + "</span>" + contestState(c) + "<span>" + esc(VI.answerMode[c.mode]) + "</span></span></button></li>";
    }).join("") + '</ul><section class="kd-card ct-detail" id="ct-detail" aria-labelledby="ct-detail-h"></section>';
    renderDetail();
  }

  function renderDetail() {
    var c = current(), box = $("#ct-detail");
    if (!c || !box) return;
    var list = matchesOf(c), open = openMatch(c);
    var fact = function (label, v) { return '<div class="ct-fact"><span class="ct-fact__label">' + esc(label) + "</span><span>" + v + "</span></div>"; };
    var staff = VI.fmt(S.staffFmt, { admins: c.adminIds.map(userName).join(", ") || S.none, mcs: c.mcIds.map(userName).join(", ") || S.none });
    var head = '<div class="ct-head"><h2 id="ct-detail-h">' + esc(c.name) + "</h2>" +   /* trạng thái trận đang mở đã ở bảng trận ngay dưới */
      '<div class="ct-head__actions"><a class="' + BTN.normal + '" href="viewer.html?room=' + esc(c.roomCode) + '"><span class="ant-btn-icon">' + KD.icon("desktop") + "</span><span>" + esc(S.viewer) + "</span></a>" +
      '<a class="' + BTN.primary + '" href="contest-builder.html?contest=' + esc(c.id) + '"><span class="ant-btn-icon">' + KD.icon("setting") + "</span><span>" + esc(S.builder) + "</span></a></div></div>";
    var facts = '<div class="ct-facts">' +
      fact(S.room, '<span class="ct-room"><span class="ct-room__code">' + esc(c.roomCode) + '</span><button type="button" class="' + BTN.text + ' ant-btn-icon-only ant-btn-sm" data-copy="' + esc(c.roomCode) + '" aria-label="' + esc(VI.fmt(S.copyRoom, { code: c.roomCode })) + '"><span class="ant-btn-icon">' + KD.icon("profile") + "</span></button></span>") +
      fact(S.mode, esc(VI.answerMode[c.mode])) + fact(S.seats, esc(c.seatCount)) +
      fact(S.preset, c.preset ? esc(S.presetNames[c.preset] || c.preset) : '<span class="kd-status" data-tone="warn">' + KD.icon("warning") + esc(S.presetNone) + "</span>") +
      fact(S.gate, c.gateLocked ? '<span class="kd-status" data-tone="warn">' + KD.icon("lock") + esc(S.gateLocked) + "</span>" : '<span class="kd-status" title="' + esc(S.gateOpen) + '">' + KD.icon("unlock", { label: S.gateOpen }) + "</span>") +
      fact(S.staff, esc(staff)) + "</div>";
    var newBox = open
      ? '<span class="kd-subtle">' + KD.icon("info-circle") + " " + esc(VI.fmt(S.newMatchBlocked, { n: open.runNo })) + "</span>" /* FR-001: chưa tạo được thì không đặt nút khoá */
      : '<button type="button" class="' + BTN.normal + '" data-act="new-match"><span class="ant-btn-icon">' + KD.icon("plus") + "</span><span>" + esc(S.newMatch) + "</span></button>";
    var table = list.length ? '<div class="ant-table-wrapper ant-table-css-var kd-table-cards ct-table"><div class="ant-table ant-table-small ant-table-css-var"><div class="ant-table-container"><div class="ant-table-content"><table style="table-layout:fixed">' +
      '<colgroup><col style="width:64px"><col style="width:190px"><col class="kd-col-optional-md" style="width:180px"><col><col style="width:180px"></colgroup>' +
      '<thead class="ant-table-thead"><tr>' + [[S.cRun], [S.cStatus], [S.cTime, "kd-col-optional-md"], [S.cNote], [S.cAction]].map(function (h) {
        return '<th class="ant-table-cell' + (h[1] ? " " + h[1] : "") + '" scope="col">' + esc(h[0]) + "</th>";
      }).join("") + '</tr></thead><tbody class="ant-table-tbody">' + list.map(function (m) {
        var note = m.closedReason === "bo-do" && m.reason ? VI.fmt(S.reasonFmt, { r: m.reason }) : m.controllerId ? VI.fmt(S.controller, { name: userName(m.controllerId) }) : "";
        return '<tr class="ant-table-row"><td class="ant-table-cell kd-num" data-label="' + esc(S.cRun) + '">' + m.runNo + "</td>" +
          '<td class="ant-table-cell" data-label="' + esc(S.cStatus) + '">' + statusTag(m) + "</td>" +
          '<td class="ant-table-cell kd-col-optional-md kd-num" data-label="' + esc(S.cTime) + '">' + esc(span(m)) + "</td>" +
          '<td class="ant-table-cell" data-label="' + esc(S.cNote) + '">' + (note ? esc(note) : S.none) + "</td>" +
          '<td class="ant-table-cell" data-label="' + esc(S.cAction) + '">' + matchLink(m) + "</td></tr>";
      }).join("") + "</tbody></table></div></div></div></div>"
      : '<p class="kd-subtle">' + esc(S.matchesNone) + "</p>";
    box.innerHTML = head + facts + '<div class="ct-matches-head"><h3>' + esc(S.matches) + '</h3><div class="ct-new">' + newBox + "</div></div>" + table;
  }

  /* ------------------------------------------------------------ hành động -- */
  function createContest(btn) {
    KD.prompt({ title: S.createTitle, label: S.createLabel, okText: S.create, cancelText: VI.actions.cancel }).then(function (name) {
      if (!name) return;
      KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: VI.fmt(S.created, { name: name }) }).then(function (ok) {
        if (ok) setTimeout(function () { location.href = "contest-builder.html?contest=new&name=" + encodeURIComponent(name); }, 700);
      });
    });
  }
  function newMatch(btn) {
    var c = current();
    if (!c || openMatch(c)) return;
    var runNo = matchesOf(c).reduce(function (a, m) { return Math.max(a, m.runNo); }, 0) + 1;
    KD.mockAsync({ btn: btn, loading: VI.toast.processing, success: VI.fmt(S.newMatchDone, { n: runNo }) }).then(function (ok) {
      if (!ok) return;
      matches.push({ id: "m-" + c.id + "-" + runNo, contestId: c.id, runNo: runNo, status: "LOBBY", closedReason: null, startedAt: null, closedAt: null });
      render();
    });
  }
  function copy(code, btn) {
    var done = function () { KD.toast(VI.toast.copied + " " + code, "success"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, function () { KD.toast(VI.toast.failed || VI.toast.saveFailed, "error"); });
    else done();
    btn.focus();
  }

  $("#btn-create").addEventListener("click", function (e) { createContest(e.currentTarget); });
  $("#f-text").addEventListener("input", function (e) { st.text = e.target.value; render(); });
  $("#f-state").addEventListener("change", function (e) {
    st.state = e.target.value;
    $$("#f-state .ant-segmented-item").forEach(function (l) { l.classList.toggle("ant-segmented-item-selected", l.querySelector("input").checked); });
    render();
  });
  $("#ct-body").addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("[data-contest]"))) { st.sel = t.dataset.contest; render(); $('[data-contest="' + st.sel + '"]').focus(); return; }
    if ((t = e.target.closest("[data-copy]"))) { copy(t.dataset.copy, t); return; }
    if ((t = e.target.closest("[data-act]"))) {
      var a = t.dataset.act;
      if (a === "new-match") newMatch(t);
      else if (a === "create") createContest(t);
      else if (a === "clear") { st.text = ""; st.state = "all"; $("#f-text").value = ""; drawFilter(); render(); }
      return;
    }
    if ((t = e.target.closest("#btn-retry"))) KD.mockAsync({ btn: t, loading: VI.toast.loading }).then(function () { setView("ok"); });
  });

  /* ------------------------------------------------------------ demo -- */
  var bar = null;
  function setView(v) {
    st.view = v;
    setUrl({ state: v === "ok" ? null : v });
    if (bar) bar.set(v, true);
    render();
  }
  bar = KD.renderDemoBar({ states: Object.keys(S.demo).map(function (k) { return { id: k, label: S.demo[k] }; }), current: KD.param("state") || "ok", autoload: false, onChange: setView });
  setView(S.demo[KD.param("state")] ? KD.param("state") : "ok");
})();
