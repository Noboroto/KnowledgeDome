/* ============================================================================
   S-30 Thống kê kho đề (specs/010 US-005, FR-046 → FR-051)
   - Số liệu là đại lượng DẪN XUẤT từ nhật ký sự kiện của mọi trận đã đóng sổ,
     cả hai nhãn hoàn thành và bỏ dở (FR-046, FR-046d).
   - Ba nhóm trường: số lần hiển thị · lần dùng gần nhất (thời điểm + trận) ·
     Đúng / Sai / Huỷ kết quả trên tổng lượt (FR-046a). KHÔNG có thời gian trả
     lời (FR-046c).
   - Hai bộ số theo matchPurpose, không bao giờ cộng vào nhau; bộ Luyện tập
     PHẢI hiện ở v1 với giá trị rỗng (FR-046b, FR-046e).
   - Trận chạy trên bản portable không đóng góp số liệu — chỉ cờ đã dùng qua
     bản kê (FR-050). Màn không phải đường đọc đáp án (FR-051).
   - Mockup chỉ hiện câu kho đề (KD/TT/VD); hàng ngang VCNV nằm ở bộ VCNV.
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumb: "Thống kê kho đề",
    states: { data: "Có dữ liệu", loading: "Đang tải", empty: "Rỗng", error: "Lỗi đọc" },
    mUsed: "Câu đã dùng", mShown: "Lượt hiện ở trận chính thức", mMatches: "Trận đã kết thúc được tính",
    official: "Chính thức", practice: "Luyện tập",
    searchPh: "Tìm theo nội dung câu", searchLabel: "Tìm câu",
    scope: "Phạm vi câu", fUsed: "Đã dùng", fAll: "Mọi câu đã duyệt",
    sortLabel: "Sắp xếp", sortShown: "Hiện nhiều nhất", sortLast: "Dùng gần nhất", sortId: "Theo vòng",
    cRound: "Vòng", cPrompt: "Câu hỏi", cState: "Trạng thái",
    shown: "Số lần hiện", last: "Lần gần nhất", verdicts: "Đúng · Sai · Huỷ",
    shownN: "{n} lần", none: "Chưa có", verdictAria: "Đúng {c}, Sai {w}, Huỷ kết quả {v} — tổng {t} lượt",
    runLabel: "{contest} · trận {n}",
    pending: "Đã hiện ở trận chưa kết thúc — số liệu được tính khi trận kết thúc", pendingShort: "Chờ hết trận",
    used: "Đã dùng", unused: "Chưa dùng",
    emptyUsed: "Chưa có câu nào được dùng ở trận đã kết thúc", emptyAction: "Mở kho đề",
    noMatch: "Không có câu khớp bộ lọc",
    loading: "Đang tính số liệu…"
  };

  /* Số liệu bộ Chính thức — fixture dẫn xuất từ biên bản của hai trận đã đóng sổ:
     m-01 (hoàn thành, cùng biên bản trích ở results.js) và m-04 (bỏ dở). Câu chỉ
     hiển thị ở trận CHƯA đóng sổ (m-02) mang cờ đã dùng nhưng chưa có số liệu. */
  var OFFICIAL = {
    "TT-0001": { shown: 1, last: ["2026-12-01T09:26:30+07:00", "m-01"], c: 3, w: 0, v: 0 },
    "VD-0007": { shown: 1, last: ["2026-12-01T09:50:42+07:00", "m-01"], c: 1, w: 1, v: 0 },
    "KD-0002": { shown: 1, last: ["2026-11-15T14:03:24+07:00", "m-04"], c: 1, w: 0, v: 0 }
  };

  /* Renderer dùng chung: assets/admin-ui.js (KD_UI); helper riêng của trang ở dưới */
  var esc = KD.esc, D = window.KD_ADMIN;
  var U = window.KD_UI;
  var $ = U.$, btn = U.btn, metric = U.metric, emptyBox = U.emptyBox, skeleton = U.skeleton, table = U.table, pager = U.pager, segmented = U.segmented;
  function matchLabel(id) {
    var m = D.matches.filter(function (x) { return x.id === id; })[0];
    var c = D.contests.filter(function (x) { return x.id === m.contestId; })[0];
    return VI.fmt(S.runLabel, { contest: c.name, n: m.runNo });
  }

  /* ---------------- dựng ---------------- */
  KD.renderShell({ active: "stats", breadcrumb: [{ label: S.crumb }], backHref: "dashboard.html" });
  var main = $("#kd-main");
  var st = { q: "", scope: "used", sort: "shown", page: 1, demo: "co-du-lieu" };
  var PAGE = 10;

  /* Một bộ số = ba ô (hiển thị · gần nhất · Đúng/Sai/Huỷ trên tổng); bộ rỗng vẫn đủ ba ô */
  /* Bộ chưa có số liệu (gồm cả bộ Luyện tập ở v1) vẫn đủ ba ô, ghi "—" thay vì hàng số 0 */
  var DASH = '<span class="kd-subtle" title="' + esc(S.none) + '" aria-label="' + esc(S.none) + '">—</span>';
  function verdictCell(s) {
    var t = s.c + s.w + s.v;
    function n(tone, icon, v) { return '<span class="kd-status" data-tone="' + tone + '">' + KD.icon(icon) + '<span class="kd-num">' + v + "</span></span>"; }
    return '<span class="stx-verdicts" role="img" aria-label="' + esc(VI.fmt(S.verdictAria, { c: s.c, w: s.w, v: s.v, t: t })) + '" title="' + esc(VI.fmt(S.verdictAria, { c: s.c, w: s.w, v: s.v, t: t })) + '">' +
      n("ok", "check-circle", s.c) + n("err", "close-circle", s.w) + n("", "stop", s.v) + "</span>";
  }
  function setCells(s) {
    if (!s || !s.shown) return [DASH, DASH, DASH];
    var last = '<span class="stx-last"><span class="kd-num">' + esc(KD.fmtTime(s.last[0], "dd/MM/yyyy HH:mm")) + '</span><a href="results.html?match=' + s.last[1] + '&amp;tab=bien-ban" class="stx-ellipsis" title="' + esc(matchLabel(s.last[1])) + '">' + esc(matchLabel(s.last[1])) + "</a></span>";
    return ['<span class="kd-num">' + esc(VI.fmt(S.shownN, { n: s.shown })) + "</span>", last, verdictCell(s)];
  }
  var ROUND_OF = { KD: "khoi-dong", TT: "tang-toc", VD: "ve-dich" };

  function rowsData() {
    if (st.demo === "rong") return [];
    var q = KD.fold(st.q.trim());
    var list = D.questions.filter(function (x) { return !x.softDeleted && x.status === "ACTIVE"; })
      .filter(function (x) { return st.scope === "all" || x.used; })
      .filter(function (x) { return !q || KD.fold(KD.mdPlain(x.prompt)).indexOf(q) >= 0; });
    list.sort(function (a, b) {
      var A = OFFICIAL[a.id], B = OFFICIAL[b.id];
      if (st.sort === "shown") return ((B && B.shown) || 0) - ((A && A.shown) || 0) || (a.id < b.id ? -1 : 1);
      if (st.sort === "last") return ((B && B.last[0]) || "").localeCompare((A && A.last[0]) || "") || (a.id < b.id ? -1 : 1);
      return a.id < b.id ? -1 : 1;
    });
    return list;
  }

  function render() {
    main.setAttribute("aria-busy", st.demo === "dang-tai" ? "true" : "false");
    if (st.demo === "loi") {
      main.innerHTML = '<div class="kd-card">' + emptyBox("close-circle", VI.empty.loadError, btn(VI.actions.retry, { kind: "primary", icon: "history", attrs: ' data-act="retry"' }), "err") + "</div>";
      return;
    }
    var usedCount = st.demo === "rong" ? 0 : D.questions.filter(function (x) { return x.used && !x.softDeleted; }).length;
    var shownTotal = 0;
    if (st.demo !== "rong") Object.keys(OFFICIAL).forEach(function (k) { shownTotal += OFFICIAL[k].shown; });
    var closedN = st.demo === "rong" ? 0 : D.matches.filter(function (m) { return m.status === "FINISHED"; }).length;
    var strip = '<div class="kd-metric-strip" role="group" aria-label="' + esc(S.crumb) + '">' + metric(S.mUsed, usedCount) + metric(S.mShown, shownTotal) + metric(S.mMatches, closedN) + "</div>";
    var toolbar = '<div class="kd-toolbar" role="toolbar" aria-label="' + esc(S.scope) + '">' +
      '<input type="search" id="stx-q" class="ant-input ant-input-outlined ant-input-css-var stx-search" placeholder="' + esc(S.searchPh) + '" aria-label="' + esc(S.searchLabel) + '" value="' + esc(st.q) + '">' +
      segmented("stx-scope", [{ id: "used", label: S.fUsed }, { id: "all", label: S.fAll }], st.scope, S.scope) +
      '<label class="kd-row kd-row--nowrap stx-sort"><span class="kd-subtle">' + esc(S.sortLabel) + '</span><select id="stx-sort" class="ant-input ant-input-outlined ant-input-css-var">' +
        [["shown", S.sortShown], ["last", S.sortLast], ["id", S.sortId]].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === st.sort ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") +
      "</select></label></div>";
    function setCols(set, w) {
      return [{ label: set + " — " + S.shown, html: esc(S.shown), w: "8%" }, { label: set + " — " + S.last, html: esc(S.last), w: w },
        { label: set + " — " + S.verdicts, html: esc(S.verdicts), w: "11%" }];
    }
    var cols = [{ label: S.cRound, w: "9%" }, { label: S.cPrompt }, { label: S.cState, w: "11%" }].concat(setCols(S.official, "16%"), setCols(S.practice, "9%"));
    var groups = [{ label: "", span: 3 },
      { html: '<span class="kd-status" data-tone="info">' + KD.icon("trophy") + "<span>" + esc(S.official) + "</span></span>", span: 3 },
      { html: '<span class="kd-status">' + KD.icon("history") + "<span>" + esc(S.practice) + "</span></span>", span: 3 }];
    var body;
    if (st.demo === "dang-tai") {
      body = '<p class="kd-sr-only" role="status">' + esc(S.loading) + '</p><div class="kd-card">' + skeleton(8) + "</div>";
    } else {
      var list = rowsData();
      var pages = Math.max(1, Math.ceil(list.length / PAGE));
      if (st.page > pages) st.page = pages;
      var rows = list.slice((st.page - 1) * PAGE, st.page * PAGE).map(function (x) {
        var pend = x.used && !OFFICIAL[x.id];
        /* Đã dùng là trạng thái bình thường ⇒ chỉ icon (nhãn ở title/aria-label); chờ trận kết thúc ⇒ icon + chữ */
        var stateTag = pend ? '<span class="kd-pill" data-tone="warn" title="' + esc(S.pending) + '">' + KD.icon("clock-circle") + esc(S.pendingShort) + "</span>"
          : x.used ? '<span class="kd-status" data-tone="ok" title="' + esc(S.used) + '">' + KD.icon("check-circle", { label: S.used }) + "</span>" : '<span class="kd-subtle">' + esc(S.unused) + "</span>";
        return [esc(VI.rounds[ROUND_OF[x.kind]] || ""), '<span class="stx-ellipsis" title="' + esc(KD.mdPlain(x.prompt)) + '">' + esc(KD.mdPlain(x.prompt)) + "</span>", stateTag]
          .concat(setCells(OFFICIAL[x.id]), setCells(null));
      });
      var emptyHtml = st.q ? emptyBox("filter", S.noMatch, btn(VI.actions.clearFilter, { attrs: ' data-act="clear"' }))
        : emptyBox("bar-chart", S.emptyUsed, btn(S.emptyAction, { kind: "primary", href: "bank.html" }));
      body = table(cols, rows, { empty: emptyHtml, groups: groups, caption: S.crumb }) + (list.length ? pager(st.page, PAGE, list.length) : "");
    }
    main.innerHTML = strip + toolbar + body;
  }

  main.addEventListener("input", function (e) {
    if (e.target.id !== "stx-q") return;
    st.q = e.target.value.trim(); st.page = 1;
    var pos = e.target.selectionStart; render(); var q = $("#stx-q"); q.focus(); q.setSelectionRange(pos, pos);
  });
  main.addEventListener("change", function (e) {
    if (e.target.name === "stx-scope") { st.scope = e.target.value; st.page = 1; render(); }
    if (e.target.id === "stx-sort") { st.sort = e.target.value; st.page = 1; render(); }
  });
  main.addEventListener("click", function (e) {
    var pg = e.target.closest("[data-page]");
    if (pg && !pg.disabled) { st.page = +pg.dataset.page; render(); return; }
    var b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "clear") { st.q = ""; st.page = 1; render(); }
    if (b.dataset.act === "retry") KD.mockAsync({ btn: b, loading: VI.toast.loading }).then(function () { st.demo = "co-du-lieu"; bar.set("co-du-lieu", true); render(); });
  });
  main.addEventListener("keydown", function (e) {
    var pg = e.target.closest("a[data-page]");
    if (pg && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pg.click(); }
  });

  var bar = KD.renderDemoBar({
    states: [{ id: "co-du-lieu", label: S.states.data }, { id: "dang-tai", label: S.states.loading }, { id: "rong", label: S.states.empty }, { id: "loi", label: S.states.error }],
    onChange: function (id) { st.demo = id; render(); }
  });
})();
