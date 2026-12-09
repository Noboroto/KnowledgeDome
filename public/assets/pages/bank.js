/* ============================================================================
   bank.js — S-07 Kho đề (người ra đề, quản trị)
   Nguồn hành vi: specs/002 US-004 (DRAFT/ACTIVE, xoá mềm ẩn khỏi tìm kiếm),
   US-005 (visibility dẫn xuất, everPublic một chiều), US-006 (tìm toàn văn,
   lọc, sắp xếp); docs/permissions.md PERM-006/007/008.
   - Bảng KHÔNG mang cột đáp án: PERM-006 đọc câu không kèm đáp án. Đáp án chỉ
     hiện khi bấm "Xem đáp án" từng câu (PERM-007, mỗi lần xem vào nhật ký).
   - Tìm toàn văn trên đề, mã, lĩnh vực — không trên đáp án, để việc đọc đáp
     án luôn đi qua đúng một cửa có ghi nhật ký.
   - Cờ "đã dùng" có phạm vi (câu, contest) — TERM-048 — nên luôn đọc theo
     contest đang chọn ở bộ lọc.
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumb: "Kho đề",
    newQuestion: "Soạn câu",
    searchPh: "Tìm trong đề, mã, lĩnh vực",
    all: "Tất cả",
    ownerAll: "Mọi người soạn",
    ownerMine: "Câu của tôi",
    statusLabel: "Lọc theo trạng thái duyệt",
    ownerLabel: "Lọc theo người soạn",
    kinds: { KD: "Khởi động", TT: "Tăng tốc", VD: "Về đích" },
    fKind: "Vòng",
    fField: "Lĩnh vực",
    fPoints: "Mức điểm",
    fPointsNone: "Không khai",
    fUsedIn: "Đã dùng ở",
    fUsed: "Đã dùng",
    fVis: "Hiển thị",
    fVisPublic: "Đang công khai",
    fVisEver: "Đã từng công khai",
    fSort: "Sắp xếp",
    sorts: [["id-asc", "Mã tăng dần"], ["id-desc", "Mã giảm dần"], ["updated", "Cập nhật mới nhất"], ["points", "Mức điểm cao trước"], ["time", "Thời lượng ngắn trước"]],
    clear: "Xoá bộ lọc",
    filtersToggle: "Lọc và sắp xếp",
    filtersOn: "{n} đang bật",
    mUsed: "Đã dùng",
    mEver: "Đã từng công khai",
    cPrompt: "Đề", cField: "Lĩnh vực", cMeta: "Điểm · thời lượng", cStatus: "Trạng thái", cUpdated: "Cập nhật", cActions: "Thao tác",
    pointsUnset: "Không khai điểm",
    timeUnset: "Thời lượng mặc định",
    version: "bản {n}",
    media: "Có ảnh, video hoặc âm thanh",
    practical: "Thực hành",
    showAnswer: "Xem đáp án: {q}",
    hideAnswer: "Ẩn đáp án: {q}",
    answerLabel: "Đáp án",
    answerLogged: "Đã hiện đáp án — lần xem này được ghi vào nhật ký",
    open: "Mở",
    edit: "Sửa",
    emptyBank: "Kho đề chưa có câu nào.",
    emptyBankCta: "Soạn câu đầu tiên",
    loaded: "Đã tải lại kho đề",
    demo: { ok: "Có dữ liệu", loading: "Đang tải", empty: "Kho trống", error: "Lỗi đọc" }
  };

  var A = window.KD_ADMIN;
  var role = KD.param("role") === "setter" ? "setter" : "admin";
  var roleQ = role === "admin" ? "" : "role=" + role;
  var me = A.users.filter(function (u) { return u.roles.indexOf(role) >= 0; })[0];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = KD.esc;
  var UI = window.KD_UI;
  var BTN_DEFAULT = UI.BTN.normal;
  var BTN_TEXT = UI.BTN.text;

  function link(page, params) {
    var q = [params, roleQ].filter(Boolean).join("&");
    return page + (q ? "?" + q : "");
  }
  function setUrlParam(name, value) {
    try { var u = new URL(location.href); u.searchParams.set(name, value); history.replaceState(null, "", u.toString()); } catch (e) { /* file:// */ }
  }
  /* Tìm không dấu: người dùng hay gõ "thu do" cho "Thủ đô" */
  var fold = KD.fold;

  /* -------------------------------------------------------------- shell -- */
  KD.renderShell({ active: "bank", role: role, breadcrumb: [{ label: S.crumb }], backHref: link("dashboard.html") });
  document.querySelectorAll("[data-icon]").forEach(function (el) { el.innerHTML = KD.icon(el.dataset.icon); });
  document.querySelectorAll("[data-s]").forEach(function (el) { el.textContent = S[el.dataset.s]; });
  $("#btn-new").href = link("question-edit.html");
  $("#f-text").placeholder = S.searchPh;
  $("#f-text-btn").setAttribute("aria-label", VI.actions.search);

  var questions = A.questions.filter(function (q) { return !q.softDeleted; }); /* FR-013c */
  var st = {
    view: "ok", page: 1, size: 10, text: "", status: "all", owner: "all",
    kind: "all", field: "all", points: "all", usedIn: A.contests[0].id, used: "all", vis: "all", sort: "id-asc",
    revealed: {}
  };

  function usedIn(q) { return st.usedIn === "ct-01" && q.used; } /* admin-data: cờ used đo cho ct-01 */
  /* PERM-002 (sửa mọi câu) vs PERM-003 (sửa câu DRAFT của mình). Dữ liệu mẫu không có bảng
     vai → permission nên mockup tạm suy từ tên vai; app thật kiểm permission (QĐ-094). */
  function canEdit(q) { return role === "admin" || (q.authorId === me.id && q.status === "DRAFT"); }

  /* ------------------------------------------------------- segmented -- */
  function segmented(el, name, items, value, label) {
    el.innerHTML = UI.segmented(name, items.map(function (it) { return { id: it[0], label: it[1] }; }), value, label);
  }
  function syncSegmented(el) {
    el.querySelectorAll(".ant-segmented-item").forEach(function (l) { l.classList.toggle("ant-segmented-item-selected", l.querySelector("input").checked); });
  }
  var STATUS_ITEMS = [["all", S.all], ["ACTIVE", VI.questionStatus.ACTIVE], ["DRAFT", VI.questionStatus.DRAFT]];
  segmented($("#f-status"), "f-status", STATUS_ITEMS, "all", S.statusLabel);
  if (role === "setter") {
    $("#f-owner").hidden = false;
    segmented($("#f-owner"), "f-owner", [["all", S.ownerAll], ["mine", S.ownerMine]], "all", S.ownerLabel);
  }

  /* --------------------------------------------------------- bộ lọc -- */
  function uniq(arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }); }
  function selectHtml(id, label, opts, value) {
    return '<label class="bank-filter"><span class="kd-subtle">' + esc(label) + '</span><select id="' + id + '" class="ant-input ant-input-outlined ant-input-css-var">' +
      opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === value ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></label>";
  }
  function renderFilters() {
    var fields = uniq(questions.map(function (q) { return q.field; })).sort(function (a, b) { return a.localeCompare(b, "vi"); });
    var points = uniq(questions.map(function (q) { return q.points; }).filter(function (p) { return p != null; })).sort(function (a, b) { return a - b; });
    $("#bank-filters").innerHTML =
      selectHtml("f-kind", S.fKind, [["all", S.all]].concat(Object.keys(S.kinds).map(function (k) { return [k, S.kinds[k]]; })), st.kind) +
      selectHtml("f-field", S.fField, [["all", S.all]].concat(fields.map(function (f) { return [f, f]; })), st.field) +
      selectHtml("f-points", S.fPoints, [["all", S.all]].concat(points.map(function (p) { return [String(p), VI.fmt(VI.question.points, { n: p })]; }), [["none", S.fPointsNone]]), st.points) +
      selectHtml("f-usedin", S.fUsedIn, A.contests.map(function (c) { return [c.id, c.name]; }), st.usedIn) +
      selectHtml("f-used", S.fUsed, [["all", S.all], ["used", VI.used.used], ["unused", VI.used.unused]], st.used) +
      selectHtml("f-vis", S.fVis, [["all", S.all], ["public", S.fVisPublic], ["ever", S.fVisEver]], st.vis) +
      selectHtml("f-sort", S.fSort, S.sorts, st.sort) +
      '<button type="button" class="' + BTN_TEXT + '" id="f-clear"><span>' + esc(S.clear) + "</span></button>";
  }
  /* Điện thoại: bộ lọc gói trong <details> để bảng câu lên ngay dưới ô tìm; từ 600px luôn mở (ô tóm tắt ẩn bằng CSS) */
  var filtersBox = $("#bank-filters-box"), wide = window.matchMedia("(width >= 600px)");
  function syncFiltersOpen() { if (wide.matches) filtersBox.open = true; }
  if (wide.addEventListener) wide.addEventListener("change", syncFiltersOpen);
  function renderFilterCount() {
    var n = ["kind", "field", "points", "used", "vis"].filter(function (k) { return st[k] !== "all"; }).length;
    $("#bank-filters-sum").innerHTML = esc(S.filtersToggle) + (n ? ' <span class="kd-pill" data-tone="info">' + esc(VI.fmt(S.filtersOn, { n: n })) + "</span>" : "");
  }
  var FILTER_KEYS = { "f-kind": "kind", "f-field": "field", "f-points": "points", "f-usedin": "usedIn", "f-used": "used", "f-vis": "vis", "f-sort": "sort" };
  $("#bank-filters").addEventListener("change", function (e) {
    var key = FILTER_KEYS[e.target.id];
    if (!key) return;
    st[key] = e.target.value; st.page = 1;
    renderFilterCount(); renderMetrics(); renderBody();
  });
  $("#bank-filters").addEventListener("click", function (e) { if (e.target.closest("#f-clear")) clearFilters(); });
  function clearFilters() {
    st.text = ""; st.status = "all"; st.owner = "all"; st.kind = "all"; st.field = "all"; st.points = "all"; st.used = "all"; st.vis = "all"; st.page = 1;
    $("#f-text").value = "";
    segmented($("#f-status"), "f-status", STATUS_ITEMS, "all", S.statusLabel);
    if (role === "setter") segmented($("#f-owner"), "f-owner", [["all", S.ownerAll], ["mine", S.ownerMine]], "all", S.ownerLabel);
    renderFilters(); renderFilterCount(); renderBody();
  }
  $("#f-status").addEventListener("change", function (e) { st.status = e.target.value; st.page = 1; syncSegmented(this); renderBody(); });
  $("#f-owner").addEventListener("change", function (e) { st.owner = e.target.value; st.page = 1; syncSegmented(this); renderBody(); });
  $("#f-text").addEventListener("input", function () { st.text = fold(this.value.trim()); st.page = 1; renderBody(); });
  $("#f-text-btn").addEventListener("click", function () { $("#f-text").focus(); });

  /* -------------------------------------------------------- chỉ số -- */
  function renderMetrics() {
    var m = [
      [VI.questionStatus.ACTIVE, questions.filter(function (q) { return q.status === "ACTIVE"; }).length],
      [VI.questionStatus.DRAFT, questions.filter(function (q) { return q.status === "DRAFT"; }).length],
      [S.mUsed, questions.filter(usedIn).length],
      [S.mEver, questions.filter(function (q) { return q.everPublic; }).length]
    ];
    $("#bank-metrics").innerHTML = m.map(function (x) {
      return '<span class="kd-metric"><span class="kd-metric__label">' + esc(x[0]) + '</span><span class="kd-metric__value">' + (st.view === "ok" ? x[1] : "—") + "</span></span>";
    }).join("");
  }

  /* ---------------------------------------------------------- bảng -- */
  function filtered() {
    var list = questions.filter(function (q) {
      if (st.status !== "all" && q.status !== st.status) return false;
      if (st.owner === "mine" && q.authorId !== me.id) return false;
      if (st.kind !== "all" && q.kind !== st.kind) return false;
      if (st.field !== "all" && q.field !== st.field) return false;
      if (st.points === "none" && q.points != null) return false;
      if (st.points !== "all" && st.points !== "none" && String(q.points) !== st.points) return false;
      if (st.used === "used" && !usedIn(q)) return false;
      if (st.used === "unused" && usedIn(q)) return false;
      if (st.vis === "public" && q.visibility !== "public") return false;
      if (st.vis === "ever" && !q.everPublic) return false;
      if (st.text && fold(q.id + " " + KD.mdPlain(q.prompt) + " " + q.field).indexOf(st.text) < 0) return false;
      return true;
    });
    var cmp = {
      "id-asc": function (a, b) { return a.id.localeCompare(b.id); },
      "id-desc": function (a, b) { return b.id.localeCompare(a.id); },
      "updated": function (a, b) { return Date.parse(b.updatedAt) - Date.parse(a.updatedAt); },
      "points": function (a, b) { return (b.points || -1) - (a.points || -1) || a.id.localeCompare(b.id); },
      "time": function (a, b) { return (a.timeSeconds || 9999) - (b.timeSeconds || 9999) || a.id.localeCompare(b.id); }
    }[st.sort];
    return list.sort(cmp);
  }
  function statusTags(q) {
    /* Đã duyệt là trạng thái bình thường ⇒ chỉ icon (có nhãn); chờ duyệt cần chú ý ⇒ icon + chữ */
    var t = q.status === "ACTIVE"
      ? '<span class="kd-status" data-tone="ok" title="' + esc(VI.questionStatus.ACTIVE) + '">' + KD.icon("check-circle", { label: VI.questionStatus.ACTIVE }) + "</span>"
      : '<span class="ant-tag ant-tag-filled ant-tag-default" title="' + esc(VI.questionStatus.DRAFT_hint) + '">' + KD.icon("edit") + "<span>" + esc(VI.questionStatus.DRAFT) + "</span></span>";
    if (usedIn(q)) t += '<span class="kd-pill">' + KD.icon("history") + esc(VI.used.used) + "</span>";
    if (q.visibility === "public") t += '<span class="kd-pill" data-tone="info">' + KD.icon("eye") + esc(VI.visibility.public) + "</span>";
    /* đang công khai thì hiển nhiên đã từng công khai — chỉ nêu cờ một chiều khi câu đã rút về riêng tư */
    else if (q.everPublic) t += '<span class="kd-pill" data-tone="warn" title="' + esc(VI.visibility.derivedHint) + '">' + KD.icon("warning") + esc(VI.visibility.everPublic) + "</span>";
    return '<div class="bank-tags">' + t + "</div>";
  }
  function metaCell(q) {
    var p = q.points != null ? VI.fmt(VI.question.points, { n: q.points }) : '<span class="kd-muted" title="' + esc(S.pointsUnset) + '">—</span>';
    var tm = q.timeSeconds != null ? VI.fmt(VI.question.time, { n: q.timeSeconds }) : '<span class="kd-muted">' + esc(S.timeUnset) + "</span>";
    return p + " · " + tm;
  }
  function row(q) {
    var rev = st.revealed[q.id];
    var promptExtra = (q.media ? " " + KD.icon(q.media.type === "video" ? "video-camera" : q.media.type === "audio" ? "audio" : "desktop", { label: S.media }) : "") +
      (q.isPractical ? ' <span class="kd-pill" data-tone="info">' + esc(S.practical) + "</span>" : "");
    var answer = rev ? '<div class="bank-answer" role="status"><span>' + esc(S.answerLabel) + "</span><strong>" + esc(q.answer) + "</strong></div>" : "";
    var editLabel = canEdit(q) ? S.edit : S.open;
    var plain = KD.mdPlain(q.prompt), short = plain.length > 40 ? plain.slice(0, 39) + "…" : plain;
    var revLabel = VI.fmt(rev ? S.hideAnswer : S.showAnswer, { q: short });
    /* Mã hiển thị do người soạn tự đặt và là khoá sắp xếp của kho (specs/002) ⇒ giữ ở dòng phụ, chữ thường, không đứng đầu dòng */
    return '<tr class="ant-table-row">' +
      '<td class="ant-table-cell bank-cell-prompt" data-label="' + esc(S.cPrompt) + '"><span class="bank-prompt" title="' + esc(plain) + '">' + esc(plain) + "</span>" + promptExtra +
        '<span class="kd-subtle bank-sub">' + esc(S.kinds[q.kind]) + " · " + esc(q.id) + "</span>" + answer + "</td>" +
      '<td class="ant-table-cell kd-col-optional-md" data-label="' + esc(S.cField) + '">' + esc(q.field) + "</td>" +
      '<td class="ant-table-cell kd-num" data-label="' + esc(S.cMeta) + '">' + metaCell(q) + "</td>" +
      '<td class="ant-table-cell" data-label="' + esc(S.cStatus) + '">' + statusTags(q) + "</td>" +
      '<td class="ant-table-cell kd-col-optional-md kd-num" data-label="' + esc(S.cUpdated) + '">' + KD.fmtTime(q.updatedAt, "dd/MM/yyyy") + '<br><span class="kd-subtle">' + VI.fmt(S.version, { n: q.version }) + "</span></td>" +
      '<td class="ant-table-cell" data-label="' + esc(S.cActions) + '"><div class="bank-actions">' +
        '<button type="button" class="' + BTN_TEXT + ' ant-btn-icon-only" data-reveal="' + esc(q.id) + '" aria-pressed="' + (rev ? "true" : "false") + '" aria-label="' +
          esc(revLabel) + '" title="' + esc(revLabel) + '"><span class="ant-btn-icon">' + KD.icon(rev ? "close" : "eye") + "</span></button>" +
        '<a class="' + BTN_DEFAULT + ' ant-btn-sm" href="' + esc(link("question-edit.html", "id=" + q.id)) + '"><span>' + esc(editLabel) + "</span></a>" +
      "</div></td></tr>";
  }
  var COLS = '<colgroup><col><col class="kd-col-optional-md" style="width:120px"><col style="width:150px"><col style="width:230px"><col class="kd-col-optional-md" style="width:110px"><col style="width:112px"></colgroup>';
  var HEAD = '<thead class="ant-table-thead"><tr>' + [[S.cPrompt], [S.cField, "kd-col-optional-md"], [S.cMeta], [S.cStatus], [S.cUpdated, "kd-col-optional-md"], [S.cActions]].map(function (c) {
    return '<th class="ant-table-cell' + (c[1] ? " " + c[1] : "") + '" scope="col">' + esc(c[0]) + "</th>";
  }).join("") + "</tr></thead>";
  function tableShell(bodyHtml) {
    return '<div class="ant-table-wrapper ant-table-css-var kd-table-cards bank-table"><div class="ant-table ant-table-small ant-table-css-var"><div class="ant-table-container"><div class="ant-table-content">' +
      '<table style="table-layout:fixed">' + COLS + HEAD + '<tbody class="ant-table-tbody">' + bodyHtml + "</tbody></table></div></div></div></div>";
  }
  var emptyBlock = UI.emptyBox;
  function renderBody() {
    var body = $("#bank-body");
    if (st.view === "loading") {
      body.setAttribute("aria-busy", "true");
      body.innerHTML = tableShell('<tr><td colspan="6" class="ant-table-cell"><div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-section"><h3 class="ant-skeleton-title" style="width:38%"></h3><ul class="ant-skeleton-paragraph"><li></li><li></li><li></li><li></li><li style="width:61%"></li></ul></div></div><span class="kd-sr-only">' + esc(VI.a11y.loading) + "</span></td></tr>");
      return;
    }
    body.removeAttribute("aria-busy");
    if (st.view === "error") {
      body.innerHTML = emptyBlock("warning", VI.empty.loadError, '<button type="button" class="' + BTN_DEFAULT + '" id="btn-retry"><span>' + esc(VI.actions.retry) + "</span></button>", "err");
      return;
    }
    if (st.view === "empty") {
      body.innerHTML = emptyBlock("inbox", S.emptyBank, '<a class="ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid" href="' + esc(link("question-edit.html")) + '"><span>' + esc(S.emptyBankCta) + "</span></a>");
      return;
    }
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / st.size));
    st.page = Math.min(st.page, pages);
    var from = (st.page - 1) * st.size;
    var rows = list.slice(from, from + st.size);
    var tbody = rows.length ? rows.map(row).join("")
      : '<tr><td colspan="6" class="ant-table-cell">' + emptyBlock("inbox", VI.empty.noResult, '<button type="button" class="' + BTN_DEFAULT + '" data-clear><span>' + esc(S.clear) + "</span></button>") + "</td></tr>";
    body.innerHTML = tableShell(tbody) + UI.pager(st.page, st.size, list.length);
  }

  $("#bank-body").addEventListener("click", function (e) {
    var pg = e.target.closest("[data-page]");
    if (pg && !pg.disabled) { st.page = +pg.dataset.page; renderBody(); return; }
    if (e.target.closest("[data-clear]")) { clearFilters(); return; }
    if (e.target.closest("#btn-retry")) {
      var b = e.target.closest("#btn-retry");
      KD.mockAsync({ btn: b, loading: VI.toast.loading, success: S.loaded }).then(function (ok) { if (ok) setView("ok"); });
      return;
    }
    var rv = e.target.closest("[data-reveal]");
    if (!rv) return;
    var id = rv.dataset.reveal;
    if (st.revealed[id]) { delete st.revealed[id]; renderBody(); return; }
    /* Đáp án kéo từ hệ thống theo yêu cầu, có ghi nhật ký (PERM-007) */
    KD.mockAsync({ btn: rv, success: S.answerLogged }).then(function (ok) {
      if (!ok) return;
      st.revealed[id] = true; renderBody();
      var again = document.querySelector('[data-reveal="' + id + '"]');
      if (again) again.focus();
    });
  });
  $("#bank-body").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.page) { st.page = +e.target.dataset.page; renderBody(); }
  });

  /* ---------------------------------------------------- trạng thái demo -- */
  function setView(v) {
    st.view = v;
    setUrlParam("state", v);
    if (bar) bar.set(v, true);
    renderMetrics(); renderBody();
  }
  renderFilters(); renderFilterCount(); syncFiltersOpen();
  var bar = KD.renderDemoBar({
    states: Object.keys(S.demo).map(function (k) { return { id: k, label: S.demo[k] }; }),
    onChange: setView
  });
})();
