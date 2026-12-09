/* ============================================================================
   review-queue.js — S-11 Hàng chờ duyệt (chỉ quản trị)
   Nguồn hành vi: specs/002 US-004 — FR-010/FR-011 (hàng chờ = MỌI câu DRAFT
   chưa xoá mềm; đúng hai thao tác: Duyệt ⇒ ACTIVE và rời hàng chờ; Trả về kèm
   ghi chú ⇒ vẫn DRAFT, vẫn trong hàng chờ, nội dung không đổi), FR-012 (chỉ
   vai admin), FR-013b (hai phiên gần đồng thời: quyết định tới trước thắng,
   tới sau bị từ chối và vẫn ghi nhật ký), FR-030 (câu thiếu media đi qua cửa
   duyệt như mọi câu); docs/permissions.md PERM-004/005/007.
   Không có đường đưa câu ACTIVE ngược về DRAFT (FR-011) — màn này không tạo ra.
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    mQueue: "Câu chờ duyệt",
    mReturned: "Đã trả về, chưa sửa lại",
    mOldest: "Chờ lâu nhất",
    listLabel: "Câu chờ duyệt, cũ nhất trước",
    returnedPill: "Đã trả về",
    noMediaPill: "Thiếu tệp",
    practicePill: "Thực hành",
    kinds: { KD: "Khởi động", TT: "Tăng tốc", VD: "Về đích" },
    by: "{name} · bản {v} · {at}",
    field: "Lĩnh vực",
    answer: "Đáp án chuẩn",
    letters: "Số chữ đáp án",
    points: "Mức điểm",
    time: "Thời lượng",
    notDeclared: "Không khai",
    timeDefault: "Không khai — dùng mặc định",
    pointsUnit: "{n} điểm",
    timeUnit: "{n} giây",
    media: "Ảnh, video, âm thanh",
    mediaNone: "Không có",
    mediaMissing: "Tệp {name} chưa tải lên được",
    practice: "Câu thực hành",
    practiceTimes: "Người thi chính {a} giây · người cướp quyền {b} giây",
    equipment: "Dụng cụ",
    acceptance: "Tiêu chí đạt",
    showAnswer: "Xem đáp án",
    hideAnswer: "Ẩn đáp án",
    answerHidden: "Đáp án đang ẩn — mỗi lần xem được ghi vào nhật ký.",
    answerLogged: "Đã ghi lần xem đáp án {id} vào nhật ký thao tác",
    notes: "Ghi chú trả về trước đây",
    noteItem: "{at} — {by}",
    openEditor: "Mở trình soạn",
    reject: "Trả về kèm ghi chú…",
    rejectTitle: "Trả câu {id} về người soạn?",
    rejectBody: "Câu vẫn chờ duyệt, nội dung không đổi; người soạn thấy ghi chú khi mở câu.",
    rejectLabel: "Ghi chú lý do",
    rejectPh: "Ví dụ: đề chưa nói rõ đơn vị của đáp án.",
    rejectOk: "Trả về kèm ghi chú",
    rejected: "Đã trả {id} về người soạn",
    approve: "Duyệt câu",
    approveTitle: "Duyệt câu {id}?",
    approveBody: "Câu rời hàng chờ và dùng được cho contest.",
    approveOneWay: "Không thể đưa câu đã duyệt về lại chờ duyệt.",
    approveMedia: "Lưu ý: câu đang thiếu tệp ảnh, video hoặc âm thanh.",
    approveOk: "Duyệt câu {id}",
    approved: "Đã duyệt {id}",
    conflict: "Không thực hiện được: {name} đã trả {id} về lúc {at}, trước quyết định của bạn.",
    emptyQueue: "Không còn câu nào chờ duyệt.",
    toBank: "Mở kho đề",
    denied: "Bạn không có quyền duyệt câu — câu bạn lưu sẽ tự chờ quản trị duyệt.",
    demo: { ok: "Có câu chờ", conflict: "Xung đột hai phiên", loading: "Đang tải", empty: "Hàng chờ trống", error: "Lỗi đọc" }
  };

  /* Ghi chú trả về và câu thiếu media — admin-data không mang các trường này */
  var RETURN_NOTES = {
    "KD-0014": [{ at: "2026-12-07T16:10:00+07:00", by: "u-01", note: "Chưa khai mức điểm và thời lượng; đề nên nói rõ \"số nguyên dương\"." }]
  };
  var MISSING_MEDIA = { "TT-0006": "giao-huong-so-5.mp4" };

  var A = window.KD_ADMIN;
  var role = KD.param("role") === "setter" ? "setter" : "admin";
  var roleQ = role === "admin" ? "" : "role=" + role;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = KD.esc;
  var UI = window.KD_UI;
  var BTN = UI.BTN;
  function link(page, params) { var q = [params, roleQ].filter(Boolean).join("&"); return page + (q ? "?" + q : ""); }
  function setUrl(params) {
    try {
      var u = new URL(location.href);
      Object.keys(params).forEach(function (k) { if (params[k] == null) u.searchParams.delete(k); else u.searchParams.set(k, params[k]); });
      history.replaceState(null, "", u.toString());
    } catch (e) { /* file:// */ }
  }
  function userName(id) { var u = A.users.filter(function (x) { return x.id === id; })[0]; return u ? u.displayName : id; }
  function countLetters(s) { return String(s || "").replace(/[\s\p{P}\p{S}]/gu, "").length; }
  function fmt(v) { return KD.fmtTime(v, "dd/MM/yyyy HH:mm"); }
  var emptyBlock = UI.emptyBox;

  KD.renderShell({ active: "reviewQueue", role: role, breadcrumb: [{ label: VI.nav.reviewQueue }], backHref: link("dashboard.html") });

  /* FR-011: hàng chờ = mọi câu DRAFT chưa xoá mềm, cũ nhất trước */
  var queue = A.questions.filter(function (q) { return q.status === "DRAFT" && !q.softDeleted; })
    .map(function (q) { return { q: q, notes: (RETURN_NOTES[q.id] || []).slice() }; })
    .sort(function (a, b) { return Date.parse(a.q.updatedAt) - Date.parse(b.q.updatedAt); });
  var st = { view: "ok", sel: KD.param("id") || null, revealed: {}, conflictUsed: false };

  function current() { return queue.filter(function (x) { return x.q.id === st.sel; })[0] || null; }

  function renderMetrics() {
    var on = role === "admin" && (st.view === "ok" || st.view === "conflict");
    var list = on ? queue : [];
    $("#rq-metrics").innerHTML = [
      [S.mQueue, on ? list.length : "—"],
      [S.mReturned, on ? list.filter(function (x) { return x.notes.length; }).length : "—"],
      [S.mOldest, on && list.length ? fmt(list[0].q.updatedAt) : "—"]
    ].map(function (m) { return '<div class="kd-metric"><span class="kd-metric__label">' + esc(m[0]) + '</span><span class="kd-metric__value">' + esc(m[1]) + "</span></div>"; }).join("");
  }

  function render() {
    renderMetrics();
    var body = $("#rq-body");
    if (role !== "admin") {
      body.innerHTML = emptyBlock("lock", S.denied, '<a class="' + BTN.normal + '" href="' + esc(link("bank.html")) + '"><span>' + esc(S.toBank) + "</span></a>");
      return;
    }
    if (st.view === "loading") {
      body.setAttribute("aria-busy", "true");
      body.innerHTML = '<div class="kd-card"><div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-section"><ul class="ant-skeleton-paragraph"><li></li><li></li><li></li><li style="width:61%"></li></ul></div></div></div>' +
        '<div class="kd-card"><div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-section"><h3 class="ant-skeleton-title" style="width:38%"></h3><ul class="ant-skeleton-paragraph"><li></li><li></li><li></li><li></li><li style="width:61%"></li></ul></div></div><span class="kd-sr-only">' + esc(VI.a11y.loading) + "</span></div>";
      return;
    }
    body.removeAttribute("aria-busy");
    if (st.view === "error") {
      body.innerHTML = emptyBlock("warning", VI.empty.loadError, '<button type="button" class="' + BTN.normal + '" id="btn-retry"><span>' + esc(VI.actions.retry) + "</span></button>", "err");
      return;
    }
    if (st.view === "empty" || !queue.length) {
      body.innerHTML = emptyBlock("check-circle", S.emptyQueue, '<a class="' + BTN.normal + '" href="' + esc(link("bank.html")) + '"><span>' + esc(S.toBank) + "</span></a>");
      setUrl({ id: null });
      return;
    }
    if (!current()) st.sel = queue[0].q.id;
    setUrl({ id: st.sel });
    body.innerHTML = '<ul class="rq-list" aria-label="' + esc(S.listLabel) + '">' + queue.map(function (x) {
      var q = x.q;
      return '<li><button type="button" class="rq-item" data-id="' + q.id + '" aria-current="' + (q.id === st.sel) + '">' +
        '<span class="rq-item__top"><span class="kd-mono">' + esc(q.id) + '</span><span class="kd-subtle">' + esc(S.kinds[q.kind]) + "</span>" +
        (x.notes.length ? '<span class="kd-pill" data-tone="warn">' + KD.icon("history") + esc(S.returnedPill) + "</span>" : "") +
        (MISSING_MEDIA[q.id] ? '<span class="kd-pill" data-tone="warn">' + KD.icon("warning") + esc(S.noMediaPill) + "</span>" : "") + "</span>" +
        '<span class="rq-item__prompt">' + esc(q.prompt) + "</span>" +
        '<span class="rq-item__meta">' + esc(VI.fmt(S.by, { name: userName(q.authorId), v: q.version, at: fmt(q.updatedAt) })) + "</span></button></li>";
    }).join("") + '</ul><section class="kd-card rq-detail" id="rq-detail" aria-labelledby="rq-detail-h"></section>';
    renderDetail();
  }

  function renderDetail() {
    var x = current(), box = $("#rq-detail");
    if (!x || !box) return;
    var q = x.q, shown = !!st.revealed[q.id];
    var row = function (k, v) { return "<dt>" + esc(k) + "</dt><dd>" + v + "</dd>"; };
    var answer = '<div class="rq-answer">' + (shown ? "<strong>" + esc(q.answer) + "</strong>" : '<span class="kd-subtle">' + esc(S.answerHidden) + "</span>") +
      '<button type="button" class="' + BTN.text + ' ant-btn-sm" data-act="reveal" aria-pressed="' + shown + '"><span class="ant-btn-icon">' + KD.icon("eye") + "</span><span>" + esc(shown ? S.hideAnswer : S.showAnswer) + "</span></button></div>";
    var dl = row(S.field, esc(q.field)) + row(S.answer, answer) +
      row(S.letters, shown ? esc(countLetters(q.answer)) : "—") +
      row(S.points, q.points == null ? esc(S.notDeclared) : esc(VI.fmt(S.pointsUnit, { n: q.points }))) +
      row(S.time, q.timeSeconds == null ? esc(S.timeDefault) : esc(VI.fmt(S.timeUnit, { n: q.timeSeconds }))) +
      row(S.media, q.media ? esc(q.media.name) : MISSING_MEDIA[q.id] ? '<span class="kd-status" data-tone="warn">' + KD.icon("warning") + esc(VI.fmt(S.mediaMissing, { name: MISSING_MEDIA[q.id] })) + "</span>" : esc(S.mediaNone));
    if (q.isPractical) {
      dl += row(S.practice, esc(VI.fmt(S.practiceTimes, { a: q.practiceSeconds, b: q.stealPracticeSeconds }))) + row(S.equipment, esc(q.equipmentNote)) +
        row(S.acceptance, shown ? esc(q.acceptanceCriteria) : '<span class="kd-subtle">' + esc(S.answerHidden) + "</span>"); /* tiêu chí đạt cùng mức bảo mật với đáp án */
    }
    var notes = x.notes.length ? '<section aria-labelledby="rq-notes-h"><h3 class="kd-section-title" id="rq-notes-h" style="font-size:var(--kd-fs-md)">' + esc(S.notes) + '</h3><ul class="rq-notes">' + x.notes.map(function (n) {
      return '<li><div class="kd-subtle">' + esc(VI.fmt(S.noteItem, { at: fmt(n.at), by: userName(n.by) })) + "</div><div>" + esc(n.note) + "</div></li>";
    }).join("") + "</ul></section>" : "";
    box.innerHTML = '<div class="rq-head"><h2 id="rq-detail-h">' + esc(q.id) + '</h2><span class="ant-tag ant-tag-filled ant-tag-default" title="' + esc(VI.questionStatus.DRAFT_hint) + '">' + KD.icon("edit") + "<span>" + esc(VI.questionStatus.DRAFT) + "</span></span>" +
      (q.isPractical ? '<span class="kd-pill" data-tone="accent">' + esc(S.practicePill) + "</span>" : "") +
      '<span class="kd-subtle">' + esc(S.kinds[q.kind]) + " · " + esc(VI.fmt(S.by, { name: userName(q.authorId), v: q.version, at: fmt(q.updatedAt) })) + "</span>" +
      '<div class="rq-head__actions"><a class="' + BTN.text + '" href="' + esc(link("question-edit.html", "id=" + q.id)) + '"><span>' + esc(S.openEditor) + "</span></a>" +
      '<button type="button" class="' + BTN.normal + '" data-act="reject"><span>' + esc(S.reject) + "</span></button>" +
      '<button type="button" class="' + BTN.primary + '" data-act="approve"><span class="ant-btn-icon">' + KD.icon("check") + "</span><span>" + esc(S.approve) + "</span></button></div></div>" +
      '<p class="rq-prompt">' + esc(q.prompt) + "</p>" +
      '<dl class="rq-dl">' + dl + "</dl>" + notes;
  }

  /* ------------------------------------------------------------ hành động -- */
  /* Xung đột hai phiên (FR-013b): ở trạng thái demo "conflict", quyết định đầu
     tiên của phiên này tới SAU phiên của admin.tuan3 và bị từ chối. */
  function rejectedByOtherSession(x) {
    if (st.view !== "conflict" || st.conflictUsed) return false;
    st.conflictUsed = true;
    var other = A.users.filter(function (u) { return u.username === "admin.tuan3"; })[0] || A.users[1];
    var at = new Date().toISOString();
    x.notes.push({ at: at, by: other.id, note: "Đáp án cần nêu rõ cách viết chấp nhận được." });
    KD.toast(VI.fmt(S.conflict, { name: other.displayName, id: x.q.id, at: fmt(at) }), "error", { duration: 8000 });
    render();
    return true;
  }
  function reveal(btn) {
    var q = current().q;
    if (st.revealed[q.id]) { delete st.revealed[q.id]; renderDetail(); return; }
    KD.mockAsync({ btn: btn, loading: VI.toast.loading, success: VI.fmt(S.answerLogged, { id: q.id }) }).then(function (ok) {
      if (ok) { st.revealed[q.id] = true; renderDetail(); }
    });
  }
  function reject(btn) {
    var x = current();
    KD.prompt({ title: VI.fmt(S.rejectTitle, { id: x.q.id }), body: S.rejectBody, label: S.rejectLabel, placeholder: S.rejectPh, multiline: true, required: true, okText: S.rejectOk }).then(function (note) {
      if (note == null) return;
      KD.mockAsync({ btn: btn, loading: VI.toast.processing }).then(function () {
        if (rejectedByOtherSession(x)) return;
        x.notes.push({ at: new Date().toISOString(), by: A.users.filter(function (u) { return u.roles.indexOf("admin") >= 0; })[0].id, note: note });
        KD.toast(VI.fmt(S.rejected, { id: x.q.id }), "success");
        render();
      });
    });
  }
  function approve(btn) {
    var x = current();
    var body = S.approveBody + (MISSING_MEDIA[x.q.id] ? "\n\n" + S.approveMedia : "") + "\n\n" + S.approveOneWay;
    KD.confirm({ title: VI.fmt(S.approveTitle, { id: x.q.id }), body: body, okText: VI.fmt(S.approveOk, { id: x.q.id }) }).then(function (ok) {
      if (!ok) return;
      KD.mockAsync({ btn: btn, loading: VI.toast.processing }).then(function () {
        if (rejectedByOtherSession(x)) return;
        var i = queue.indexOf(x);
        queue.splice(i, 1);
        st.sel = queue.length ? queue[Math.min(i, queue.length - 1)].q.id : null; /* chuyển sang câu kế để duyệt liền mạch */
        KD.toast(VI.fmt(S.approved, { id: x.q.id }), "success");
        render();
        var next = st.sel && $('[data-id="' + st.sel + '"]'); if (next) next.focus();
      });
    });
  }

  $("#rq-body").addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("[data-id]"))) { st.sel = t.dataset.id; render(); $('[data-id="' + st.sel + '"]').focus(); return; }
    if ((t = e.target.closest("[data-act]"))) {
      if (t.dataset.act === "reveal") reveal(t);
      else if (t.dataset.act === "reject") reject(t);
      else if (t.dataset.act === "approve") approve(t);
      return;
    }
    if ((t = e.target.closest("#btn-retry"))) KD.mockAsync({ btn: t, loading: VI.toast.loading }).then(function () { setView("ok"); });
  });

  /* ------------------------------------------------------------ demo -- */
  var bar = null;
  function setView(v) {
    st.view = v; st.conflictUsed = false;
    setUrl({ state: v === "ok" ? null : v });
    if (bar) bar.set(v, true);
    render();
  }
  if (role === "admin") {
    bar = KD.renderDemoBar({ states: Object.keys(S.demo).map(function (k) { return { id: k, label: S.demo[k] }; }), current: KD.param("state") || "ok", autoload: false, onChange: setView });
  }
  setView(S.demo[KD.param("state")] ? KD.param("state") : "ok");
})();
