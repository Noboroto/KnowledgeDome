/* ============================================================================
   vcnv-sets.js — S-10 Bộ VCNV (người ra đề; quản trị)
   Nguồn hành vi: specs/002 US-008 — FR-022 (đơn vị soạn là MỘT BỘ: 1 Chướng
   ngại vật + 4 hàng ngang + 1 câu ô trung tâm, không lưu hàng ngang rời),
   FR-023 (số hàng 1-4 cố định, không hoán đổi), FR-024/FR-025 (khả dụng khi
   và chỉ khi cả sáu thành phần chưa dùng — đếm BỘ nguyên vẹn, không đếm câu
   rời), FR-027 (Chướng ngại vật mang đúng MỘT gợi ý — QĐ-153), FR-029 (xoá
   mềm thành phần làm bộ vỡ, cảnh báo nêu rõ bộ nào); PRD-REQ-019 (ngưỡng ảnh
   đọc từ cấu hình); GR-011/TERM-056 (gợi ý cuối đặt ở ô trung tâm, +10).
   `rowCount` khoá cứng 4 ở v1 (QĐ-068) — trình soạn không có nút thêm hàng.
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    create: "Tạo bộ VCNV",
    searchPh: "Tìm tên bộ hoặc từ khoá",
    stateLabel: "Lọc theo tình trạng bộ",
    all: "Tất cả",
    intact: "Nguyên vẹn",
    broken: "Vỡ",
    mTotal: "Tổng bộ",
    mIntact: "Bộ nguyên vẹn",
    mBroken: "Bộ vỡ",
    usedScope: "\"Đã dùng\" tính theo contest {name}",
    listLabel: "Danh sách bộ VCNV",
    partCnv: "CNV",
    partRow: "H{n}",
    partCenter: "Ô TT",
    partCnvFull: "Chướng ngại vật",
    partCenterFull: "Ô trung tâm",
    partState: { fresh: "chưa dùng", used: "đã dùng", deleted: "đã xoá mềm" },
    reasonUsed: "{parts} đã dùng",
    reasonDeleted: "{parts} đã xoá mềm",
    reasonIncomplete: "Chưa đủ sáu thành phần",
    intactHint: "Nguyên vẹn — dùng được cho vòng VCNV",
    brokenNote: "Bộ vỡ — không dùng được cho vòng VCNV.",
    newTitle: "Bộ VCNV mới",
    lName: "Tên bộ",
    cnv: "Chướng ngại vật",
    cnvHint: "Ảnh chia 5 miếng: 4 góc ứng với hàng ngang 1-4, miếng giữa ứng với ô trung tâm.",
    lKeyword: "Từ khoá",
    lLetters: "Số chữ",
    lettersAuto: "Tự đếm",
    lImage: "Hình ảnh 5 miếng ghép",
    imageNone: "Chưa có ảnh",
    imagePick: "Chọn ảnh…",
    imageReplace: "Thay ảnh…",
    imageNew: "Chờ tải lên khi Lưu",
    imageTooBig: "Ảnh {name} ({size}) vượt giới hạn {limit}.",
    imageBadType: "Tệp {name} không phải ảnh.",
    imageLimit: "Ảnh tối đa {limit}",
    row: "Hàng ngang {n}",
    rowHint: "Miếng ghép góc {corner}",
    lPrompt: "Đề",
    lAnswer: "Đáp án",
    center: "Ô trung tâm — gợi ý cuối",
    rowsTitle: "Hàng ngang và ô trung tâm", cPart: "Thành phần", centerShort: "Ô trung tâm",
    centerHint: "Gợi ý cuối, hỏi sau cả 4 hàng ngang",
    pill: { fresh: "Chưa dùng", used: "Đã dùng", deleted: "Đã xoá mềm" },
    readOnly: "Chỉ xem — bộ này của {name}.",
    softDelete: "Xoá mềm…",
    softDeleteLabel: "Xoá mềm {part}",
    sdTitle: "Xoá mềm {part} của \"{set}\"?",
    sdBody: "Bộ \"{set}\" sẽ VỠ và không dùng được cho vòng VCNV nữa, dù năm thành phần còn lại chưa dùng.",
    sdKeep: "Lịch sử các trận đã chạy và mọi phiên bản đã lưu giữ nguyên. Không có đường phục hồi thành phần đã xoá mềm.",
    sdOk: "Xoá mềm — bộ \"{set}\" vỡ",
    sdDone: "Đã xoá mềm {part} — bộ \"{set}\" đã vỡ",
    save: "Lưu bộ",
    cancel: "Huỷ thay đổi",
    req: "Cần nhập {label}",
    notNumber: "Nhập số nguyên dương",
    fixErrors: "Chưa lưu — bộ VCNV phải đủ sáu thành phần",
    savedNew: "Đã tạo bộ \"{name}\" — đủ sáu thành phần",
    saved: "Đã lưu bộ \"{name}\"",
    discarded: "Đã bỏ thay đổi",
    emptyAll: "Chưa có bộ VCNV nào.",
    emptyFilter: "Không có bộ nào khớp bộ lọc.",
    clearFilter: "Xoá bộ lọc",
    demo: { ok: "Có dữ liệu", "new": "Bộ mới thiếu thành phần", loading: "Đang tải", empty: "Chưa có bộ", error: "Lỗi đọc" }
  };

  /* Giả lập cấu hình môi trường của bản cài (PRD-REQ-019). Thông điệp từ chối đọc ngưỡng từ đây. */
  var MEDIA_LIMITS = { image: 5 * 1048576, video: 200 * 1048576, audio: 20 * 1048576 };

  var A = window.KD_ADMIN;
  var role = KD.param("role") === "setter" ? "setter" : "admin";
  var roleQ = role === "admin" ? "" : "role=" + role;
  var me = A.users.filter(function (u) { return u.roles.indexOf(role) >= 0; })[0];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KD.esc;
  var UI = window.KD_UI;
  var BTN = UI.BTN;
  var BTN_DANGER_TEXT = "ant-btn ant-btn-text ant-btn-dangerous ant-btn-color-dangerous ant-btn-variant-text";

  function link(page, params) { var q = [params, roleQ].filter(Boolean).join("&"); return page + (q ? "?" + q : ""); }
  function setUrl(params) {
    try {
      var u = new URL(location.href);
      Object.keys(params).forEach(function (k) { if (params[k] == null) u.searchParams.delete(k); else u.searchParams.set(k, params[k]); });
      history.replaceState(null, "", u.toString());
    } catch (e) { /* file:// */ }
  }
  function userName(id) { var u = A.users.filter(function (x) { return x.id === id; })[0]; return u ? u.displayName : id; }
  var fold = KD.fold;
  function countLetters(s) { return String(s || "").replace(/[\s\p{P}\p{S}]/gu, "").length; }
  function fmtBytes(n) { return n >= 1048576 ? (Math.round(n / 104857.6) / 10).toString().replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  /* Mỗi bản nháp mang một khoá; readForm chỉ đọc form khi form đang vẽ ĐÚNG bản nháp đó */
  var draftSeq = 0;
  function own(d) { d._k = ++draftSeq; return d; }

  /* Bản sao cục bộ — admin-data chỉ đọc. Mỗi thành phần: state fresh | used | deleted */
  function partState(p) { return p.deleted ? "deleted" : p.used ? "used" : "fresh"; }
  var sets = A.obstacleSets.map(function (s) {
    return { id: s.id, name: s.name, authorId: s.authorId,
      cnv: { keyword: s.keyword, letters: countLetters(s.keyword), image: { name: s.image, status: "ok" }, used: false, deleted: false },
      rows: s.rows.map(function (r) { return { no: r.no, prompt: r.prompt, answer: r.answer, letters: r.letters, used: r.used, deleted: false }; }),
      center: { prompt: s.center.prompt.replace(/^Gợi ý cuối:\s*/, ""), answer: s.center.answer, used: s.center.used, deleted: false } };
  });
  /* [khoá, tên viết tắt cho chip chật chỗ, thành phần, tên đầy đủ cho title/trình đọc màn hình] */
  function parts(s) {
    return [["cnv", S.partCnv, s.cnv, S.partCnvFull]].concat(s.rows.map(function (r) { return ["row" + r.no, VI.fmt(S.partRow, { n: r.no }), r, VI.fmt(S.row, { n: r.no })]; }),
      [["center", S.partCenter, s.center, S.partCenterFull]]);
  }
  function isIntact(s) { return parts(s).every(function (p) { return partState(p[2]) === "fresh"; }); }
  function reason(s, full) {
    var name = function (p) { return full ? p[3] : p[1]; };
    var used = parts(s).filter(function (p) { return partState(p[2]) === "used"; }).map(name);
    var del = parts(s).filter(function (p) { return partState(p[2]) === "deleted"; }).map(name);
    return [used.length ? VI.fmt(S.reasonUsed, { parts: used.join(", ") }) : "", del.length ? VI.fmt(S.reasonDeleted, { parts: del.join(", ") }) : ""].filter(Boolean).join(" · ");
  }
  function blankSet() {
    return { id: null, name: "", authorId: me.id, isNew: true,
      cnv: { keyword: "", letters: "", image: null, used: false, deleted: false },
      rows: [1, 2, 3, 4].map(function (n) { return { no: n, prompt: "", answer: "", letters: "", used: false, deleted: false }; }),
      center: { prompt: "", answer: "", used: false, deleted: false } };
  }

  var st = { view: "ok", text: "", state: "all", sel: KD.param("set") || null };
  var draft = null, dirty = false, imageError = null;

  KD.renderShell({ active: "vcnvSets", role: role, breadcrumb: [{ label: VI.nav.vcnvSets }], backHref: link("dashboard.html") });
  $("[data-s=create]").textContent = S.create;
  $("#f-text").placeholder = S.searchPh;

  function segmented(el, name, items, value, label) {
    el.innerHTML = UI.segmented(name, items.map(function (it) { return { id: it[0], label: it[1] }; }), value, label);
  }
  function drawStateFilter() { segmented($("#f-state"), "f-state", [["all", S.all], ["intact", S.intact], ["broken", S.broken]], st.state, S.stateLabel); }
  drawStateFilter();

  var emptyBlock = UI.emptyBox;
  function statusPill(s) {
    if (s.isNew) return '<span class="kd-pill">' + KD.icon("edit") + esc(S.reasonIncomplete) + "</span>";
    /* Nguyên vẹn là trạng thái bình thường ⇒ chỉ icon có nhãn; vỡ ⇒ icon + chữ */
    return isIntact(s)
      ? '<span class="kd-status" data-tone="ok" title="' + esc(S.intactHint) + '">' + KD.icon("check-circle", { label: S.intactHint }) + "</span>"
      : '<span class="kd-pill" data-tone="err">' + KD.icon("close-circle") + esc(S.broken) + "</span>";
  }
  function partChips(s) {
    return '<span class="vc-parts">' + parts(s).map(function (p) {
      var ps = partState(p[2]);
      return '<span class="vc-part" data-state="' + ps + '" title="' + esc(p[3] + " — " + S.partState[ps]) + '">' + (ps === "fresh" ? KD.icon("check") : ps === "used" ? KD.icon("history") : KD.icon("close")) +
        '<span aria-hidden="true">' + esc(p[1]) + '</span><span class="kd-sr-only">' + esc(p[3] + " — " + S.partState[ps]) + "</span></span>";
    }).join("") + "</span>";
  }

  function filtered() {
    var t = fold(st.text.trim());
    return sets.filter(function (s) {
      if (st.state === "intact" && !isIntact(s)) return false;
      if (st.state === "broken" && isIntact(s)) return false;
      return !t || fold(s.name + " " + s.cnv.keyword).indexOf(t) >= 0;
    });
  }
  function current() { return sets.filter(function (s) { return s.id === st.sel; })[0] || null; }
  function canEdit(s) { return role === "admin" || s.authorId === me.id; }

  function renderMetrics() {
    var list = st.view === "ok" || st.view === "new" ? sets : [];
    var n = list.filter(isIntact).length;
    $("#vc-metrics").innerHTML = [[S.mTotal, list.length], [S.mIntact, n], [S.mBroken, list.length - n]].map(function (m) {
      return '<div class="kd-metric"><span class="kd-metric__label">' + esc(m[0]) + '</span><span class="kd-metric__value">' + m[1] + "</span></div>";
    }).join("") + '<span class="kd-subtle">' + esc(VI.fmt(S.usedScope, { name: A.contests[0].name })) + "</span>";
  }

  function render() {
    readForm(); /* giữ chữ đang gõ khi danh sách vẽ lại */
    renderMetrics();
    var body = $("#vc-body");
    if (st.view === "loading") {
      body.setAttribute("aria-busy", "true");
      body.innerHTML = '<div class="kd-card"><div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-section"><ul class="ant-skeleton-paragraph"><li></li><li></li><li style="width:61%"></li></ul></div></div></div>' +
        '<div class="kd-card"><div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-section"><h3 class="ant-skeleton-title" style="width:38%"></h3><ul class="ant-skeleton-paragraph"><li></li><li></li><li></li><li></li><li style="width:61%"></li></ul></div></div><span class="kd-sr-only">' + esc(VI.a11y.loading) + "</span></div>";
      return;
    }
    body.removeAttribute("aria-busy");
    if (st.view === "error") {
      body.innerHTML = emptyBlock("warning", VI.empty.loadError, '<button type="button" class="' + BTN.normal + '" id="btn-retry"><span>' + esc(VI.actions.retry) + "</span></button>", "err");
      return;
    }
    if (st.view === "empty") {
      body.innerHTML = emptyBlock("inbox", S.emptyAll, '<button type="button" class="' + BTN.primary + '" data-act="create"><span class="ant-btn-icon">' + KD.icon("plus") + "</span><span>" + esc(S.create) + "</span></button>");
      return;
    }
    var all = filtered();
    if (draft && draft.isNew) all = [draft].concat(all);
    if (!all.length) {
      body.innerHTML = emptyBlock("search", S.emptyFilter, '<button type="button" class="' + BTN.normal + '" data-act="clear"><span>' + esc(S.clearFilter) + "</span></button>");
      return;
    }
    var keep = draft && (draft.isNew || dirty); /* bộ đang sửa dở không bị bộ lọc đẩy ra khỏi trình soạn */
    if (!keep && !all.some(function (s) { return s.id === st.sel; })) { st.sel = all[0].id; draft = null; }
    if (!draft || (!keep && draft.id !== st.sel)) draft = own(clone(current()));
    setUrl({ set: draft.isNew ? null : st.sel });
    body.innerHTML = '<ul class="vc-list" aria-label="' + esc(S.listLabel) + '">' + all.map(function (s) {
      var on = s.isNew ? draft === s : s.id === st.sel && !(draft && draft.isNew);
      return '<li><button type="button" class="vc-item" data-set="' + (s.id || "") + '" aria-current="' + on + '">' +
        '<span class="vc-item__name">' + esc(s.name || S.newTitle) + "</span>" +
        '<span class="kd-row">' + statusPill(s) + '<span class="kd-subtle">' + esc(userName(s.authorId)) + "</span></span>" +
        (s.isNew ? "" : partChips(s)) +
        (!s.isNew && !isIntact(s) ? '<span class="vc-item__reason">' + esc(reason(s)) + "</span>" : "") + "</button></li>";
    }).join("") + '</ul><section class="kd-card vc-editor" id="vc-editor" aria-labelledby="vc-editor-h"></section>';
    renderEditor();
  }

  /* ------------------------------------------------------------- trình soạn -- */
  function fi(cls, id, label, control, req, extra) {
    return '<div class="ant-form-item ant-form-css-var ant-form-item-vertical ' + cls + '"><div class="ant-row ant-form-item-row"><div class="ant-col ant-form-item-label"><label for="' + id + '"' + (req ? ' class="ant-form-item-required"' : "") + ">" + esc(label) + "</label></div>" +
      '<div class="ant-col ant-form-item-control">' + control + '<div class="ant-form-item-explain-error" id="' + id + '-err" role="alert" hidden></div>' + (extra ? '<div class="ant-form-item-extra">' + extra + "</div>" : "") + "</div></div></div>";
  }
  function inp(id, v, attrs) { return '<input id="' + id + '" class="ant-input ant-input-outlined ant-input-css-var" value="' + esc(v) + '"' + (attrs || "") + ">"; }
  function partPill(p) {
    var ps = partState(p);
    return '<span class="kd-pill"' + (ps === "used" ? ' data-tone="warn"' : ps === "deleted" ? ' data-tone="err"' : "") + ">" + KD.icon(ps === "fresh" ? "check" : ps === "used" ? "history" : "close") + esc(S.pill[ps]) + "</span>";
  }
  function sdBtn(key, label, ro) {
    if (role !== "admin" || draft.isNew || ro) return "";
    return '<button type="button" class="' + BTN_DANGER_TEXT + ' ant-btn-sm" data-sd="' + key + '" aria-label="' + esc(VI.fmt(S.softDeleteLabel, { part: label })) + '"><span>' + esc(S.softDelete) + "</span></button>";
  }

  function renderEditor() {
    var d = draft, box = $("#vc-editor");
    if (!box || !d) return;
    var ro = !canEdit(d);
    var img = d.cnv.image;
    var imgHtml = '<div class="vc-file">' + (img ? KD.icon(img.status === "new" ? "import" : "desktop") + '<span class="kd-ellipsis">' + esc(img.name) + (img.size ? ' <span class="kd-subtle">· ' + fmtBytes(img.size) + "</span>" : "") + "</span>" +
      (img.status === "new" ? '<span class="kd-pill" data-tone="info">' + esc(S.imageNew) + "</span>" : "") : '<span class="kd-subtle">' + esc(S.imageNone) + "</span>") +
      (ro || d.cnv.deleted ? "" : '<button type="button" class="' + BTN.normal + ' ant-btn-sm" id="btn-img"><span>' + esc(img ? S.imageReplace : S.imagePick) + '</span></button><input type="file" id="f-img" accept="image/*" hidden>') + "</div>" +
      (imageError ? '<div class="ant-form-item-explain-error" role="alert">' + esc(imageError) + "</div>" : "") +
      '<div class="kd-subtle">' + esc(VI.fmt(S.imageLimit, { limit: fmtBytes(MEDIA_LIMITS.image) })) + "</div>";

    var head = '<div class="vc-head"><h2 id="vc-editor-h">' + esc(d.name || S.newTitle) + "</h2>" + statusPill(d) +
      '<div class="vc-head__actions">' + (ro ? "" : '<button type="button" class="' + BTN.normal + '" data-act="discard"><span>' + esc(S.cancel) + '</span></button><button type="button" class="' + BTN.primary + '" data-act="save"><span class="ant-btn-icon">' + KD.icon("check") + "</span><span>" + esc(S.save) + "</span></button>") + "</div></div>";
    var note = d.isNew || isIntact(d) ? "" : '<div class="ant-alert ant-alert-error ant-alert-outlined" role="status" data-show="true"><span class="ant-alert-icon">' + KD.icon("close-circle") +
      '</span><div class="ant-alert-section"><div class="ant-alert-title">' + esc(S.brokenNote) + '</div><div class="ant-alert-description">' + esc(reason(d, true)) + "</div></div></div>";
    if (ro) note += '<div class="ant-alert ant-alert-info ant-alert-outlined" role="status" data-show="true"><span class="ant-alert-icon">' + KD.icon("info-circle") + '</span><div class="ant-alert-section"><div class="ant-alert-title">' + esc(VI.fmt(S.readOnly, { name: userName(d.authorId) })) + "</div></div></div>";

    var name = '<div class="vc-fields"><div class="vc-full">' + fi("", "f-name", S.lName, inp("f-name", d.name), true) + "</div></div>";
    var cnv = '<section class="vc-block" data-state="' + partState(d.cnv) + '" aria-label="' + esc(S.cnv) + '"><div class="vc-block__head">' + esc(S.cnv) + partPill(d.cnv) + '<span class="vc-block__actions">' + sdBtn("cnv", S.cnv, ro) + "</span></div>" +
      '<p class="kd-subtle">' + esc(S.cnvHint) + "</p>" +
      '<div class="vc-fields vc-fields--cnv">' + fi("", "f-kw", S.lKeyword, inp("f-kw", d.cnv.keyword, ' autocomplete="off" data-letters="f-kw-n"'), true) +
      fi("", "f-kw-n", S.lLetters, inp("f-kw-n", d.cnv.letters, ' inputmode="numeric" title="' + esc(S.lettersAuto) + '"'), true) +
      fi("", "f-img-x", S.lImage, imgHtml, true) + "</div></section>";
    /* Bốn hàng ngang + ô trung tâm xếp thành lưới: tiêu đề cột ghi một lần, mỗi thành phần một dòng */
    function cell(id, label, control) {
      return '<div class="vc-cell">' + control + '<div class="ant-form-item-explain-error" id="' + id + '-err" role="alert" hidden></div></div>';
    }
    function lineHtml(pi, key, lab, p, hint, promptId, answerId, lettersId) {
      return '<div class="vc-line" role="group" data-pi="' + pi + '" data-state="' + partState(p) + '" aria-label="' + esc(lab) + '">' +
        '<div class="vc-line__name" title="' + esc(hint) + '"><strong>' + esc(lab) + "</strong>" + partPill(p) + "</div>" +
        cell(promptId, S.lPrompt, inp(promptId, p.prompt, ' aria-label="' + esc(S.lPrompt + " — " + lab) + '" required')) +
        cell(answerId, S.lAnswer, inp(answerId, p.answer, ' autocomplete="off" aria-label="' + esc(S.lAnswer + " — " + lab) + '" required' + (lettersId ? ' data-letters="' + lettersId + '"' : ""))) +
        (lettersId ? cell(lettersId, S.lLetters, inp(lettersId, p.letters, ' inputmode="numeric" aria-label="' + esc(S.lLetters + " — " + lab) + '" required')) : '<div class="vc-cell kd-subtle" aria-hidden="true">—</div>') +
        '<div class="vc-line__act">' + sdBtn(key, lab, ro) + "</div></div>";
    }
    var rows = '<section class="vc-block" aria-label="' + esc(S.rowsTitle) + '"><div class="vc-matrix">' +
      '<div class="vc-line vc-line--head" aria-hidden="true"><span>' + esc(S.cPart) + '</span><span class="ant-form-item-required">' + esc(S.lPrompt) + '</span><span class="ant-form-item-required">' + esc(S.lAnswer) + '</span><span class="ant-form-item-required">' + esc(S.lLetters) + "</span><span></span></div>" +
      d.rows.map(function (r, i) {
        var k = "r" + r.no, lab = VI.fmt(S.row, { n: r.no });
        return lineHtml(i + 1, "row" + r.no, lab, r, VI.fmt(S.rowHint, { corner: r.no }), "f-" + k + "-p", "f-" + k + "-a", "f-" + k + "-n");
      }).join("") +
      lineHtml(5, "center", S.centerShort, d.center, S.centerHint, "f-c-p", "f-c-a", null) +
      "</div></section>";
    var center = "";
    box.innerHTML = head + note + name + cnv + rows + center;
    box.dataset.k = d._k;
    if (ro) $$("#vc-editor input:not([type=file])").forEach(function (el) { el.readOnly = true; });
    [d.cnv].concat(d.rows, [d.center]).forEach(function (p, i) {
      if (!p.deleted) return;
      var sec = i === 0 ? $("#vc-editor .vc-block") : $('#vc-editor [data-pi="' + i + '"]');
      if (sec) $$("input", sec).forEach(function (el) { el.readOnly = true; });
    });
  }

  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; } /* trim ở UI (FR-021) */
  function readForm() {
    var box = $("#vc-editor");
    if (!draft || !box || +box.dataset.k !== draft._k) return;
    draft.name = val("f-name");
    draft.cnv.keyword = val("f-kw"); draft.cnv.letters = val("f-kw-n");
    draft.rows.forEach(function (r) { r.prompt = val("f-r" + r.no + "-p"); r.answer = val("f-r" + r.no + "-a"); r.letters = val("f-r" + r.no + "-n"); });
    draft.center.prompt = val("f-c-p"); draft.center.answer = val("f-c-a");
  }
  function setErr(id, msg) {
    var b = document.getElementById(id + "-err"), el = document.getElementById(id);
    if (b) { b.textContent = msg; b.hidden = false; }
    if (el) { el.classList.add("ant-input-status-error"); el.setAttribute("aria-invalid", "true"); }
  }
  function clearErrs() {
    $$("#vc-editor .ant-form-item-explain-error[id]").forEach(function (b) { b.hidden = true; });
    $$("#vc-editor [aria-invalid]").forEach(function (el) { el.classList.remove("ant-input-status-error"); el.removeAttribute("aria-invalid"); });
  }
  function validate() {
    var errs = [], d = draft;
    var need = [["f-name", S.lName]].concat([["f-kw", S.lKeyword], ["f-kw-n", S.lLetters]]);
    d.rows.forEach(function (r) { var l = VI.fmt(S.row, { n: r.no }).toLowerCase(); need.push(["f-r" + r.no + "-p", S.lPrompt + " " + l], ["f-r" + r.no + "-a", S.lAnswer + " " + l], ["f-r" + r.no + "-n", S.lLetters + " " + l]); });
    need.push(["f-c-p", S.lPrompt + " " + S.center.toLowerCase()], ["f-c-a", S.lAnswer + " " + S.center.toLowerCase()]);
    need.forEach(function (p) { if (!val(p[0])) errs.push([p[0], VI.fmt(S.req, { label: p[1].toLowerCase() })]); });
    ["f-kw-n", "f-r1-n", "f-r2-n", "f-r3-n", "f-r4-n"].forEach(function (id) { var v = val(id); if (v && !(/^\d+$/.test(v) && +v > 0)) errs.push([id, S.notNumber]); });
    if (!d.cnv.image) errs.push(["f-img-x", VI.fmt(S.req, { label: S.lImage.toLowerCase() })]);
    return errs;
  }
  function save(btn) {
    clearErrs();
    readForm();
    $$("#vc-editor input:not([type=file])").forEach(function (el) { el.value = el.value.trim(); });
    var errs = validate();
    if (errs.length) {
      errs.forEach(function (e) { setErr(e[0], e[1]); });
      var f = document.getElementById(errs[0][0]); if (f && f.focus) f.focus();
      KD.toast(S.fixErrors, "error");
      return;
    }
    var isNew = !!draft.isNew;
    KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: VI.fmt(isNew ? S.savedNew : S.saved, { name: draft.name }), error: VI.toast.saveFailed }).then(function (ok) {
      if (!ok) return;
      if (draft.cnv.image && draft.cnv.image.status === "new") draft.cnv.image.status = "ok";
      if (isNew) {
        delete draft.isNew;
        draft.id = "vc-" + Date.now().toString(36);
        sets.unshift(clone(draft));
      } else {
        sets = sets.map(function (s) { return s.id === draft.id ? clone(draft) : s; });
      }
      st.sel = draft.id; dirty = false; draft = null; imageError = null;
      if (bar) bar.set("ok", true);
      st.view = "ok";
      render();
    });
  }
  function softDelete(key, btn) {
    var d = draft;
    var p = key === "cnv" ? d.cnv : key === "center" ? d.center : d.rows[+key.slice(3) - 1];
    var label = key === "cnv" ? S.cnv : key === "center" ? S.center : VI.fmt(S.row, { n: key.slice(3) });
    KD.confirm({ title: VI.fmt(S.sdTitle, { part: label.toLowerCase(), set: d.name }), body: VI.fmt(S.sdBody, { set: d.name }) + "\n\n" + S.sdKeep,
      okText: VI.fmt(S.sdOk, { set: d.name }), danger: true }).then(function (ok) {
      if (!ok) return;
      KD.mockAsync({ btn: btn, loading: VI.toast.processing, success: VI.fmt(S.sdDone, { part: label.toLowerCase(), set: d.name }) }).then(function (done) {
        if (!done) return;
        var s = current();
        var target = key === "cnv" ? s.cnv : key === "center" ? s.center : s.rows[+key.slice(3) - 1];
        target.deleted = true; p.deleted = true;
        render();
      });
    });
  }

  /* --------------------------------------------- chặn rời khi chưa lưu -- */
  KD.guardLeave({ isDirty: function () { return dirty; }, backHref: link("dashboard.html"), onDiscard: function () { dirty = false; } });
  /* Đổi bộ / tạo bộ / đổi trạng thái demo vẫn ở trong trang nên hỏi riêng */
  function guard(go) {
    if (!dirty) { go(); return; }
    KD.confirm({ title: VI.confirm.unsavedTitle, body: VI.confirm.unsavedBody, okText: VI.confirm.unsavedOk, danger: true })
      .then(function (ok) { if (ok) { dirty = false; go(); } });
  }

  /* ------------------------------------------------------------ sự kiện -- */
  function startNew(prefill) {
    guard(function () {
      draft = own(blankSet());
      if (prefill) {
        draft.name = "Bộ VCNV — Khoa học Trái Đất";
        draft.cnv.keyword = "NÚI LỬA"; draft.cnv.letters = String(countLetters("NÚI LỬA"));
        draft.rows[0].prompt = "Lớp vỏ cứng ngoài cùng của Trái Đất?"; draft.rows[0].answer = "THẠCH QUYỂN"; draft.rows[0].letters = "10";
        draft.rows[1].prompt = "Đá nóng chảy phun lên mặt đất gọi là gì?"; draft.rows[1].answer = "DUNG NHAM"; draft.rows[1].letters = "8";
      }
      dirty = !!prefill; imageError = null;
      render();
      var f = $("#f-name"); if (f) f.focus();
    });
  }
  $("#btn-create").addEventListener("click", function () { if (st.view !== "ok" && st.view !== "new") { st.view = "ok"; if (bar) bar.set("ok", true); } startNew(false); });
  $("#f-text").addEventListener("input", function (e) { st.text = e.target.value; render(); });
  $("#f-state").addEventListener("change", function (e) {
    st.state = e.target.value;
    $$("#f-state .ant-segmented-item").forEach(function (l) { l.classList.toggle("ant-segmented-item-selected", l.querySelector("input").checked); });
    render();
  });
  $("#vc-body").addEventListener("input", function (e) {
    var t = e.target;
    if (!t.closest("#vc-editor")) return;
    dirty = true;
    if (t.dataset.letters) { var n = document.getElementById(t.dataset.letters); if (n && !n.dataset.manual) n.value = String(countLetters(t.value.trim())); }
    if (/-n$/.test(t.id)) t.dataset.manual = "1";
    if (t.id === "f-name") { var h = $("#vc-editor-h"); if (h) h.textContent = t.value.trim() || S.newTitle; }
  });
  $("#vc-body").addEventListener("change", function (e) {
    if (e.target.id !== "f-img" || !e.target.files.length) return;
    var f = e.target.files[0];
    e.target.value = "";
    readForm();
    imageError = !/^image\//.test(f.type) ? VI.fmt(S.imageBadType, { name: f.name })
      : f.size > MEDIA_LIMITS.image ? VI.fmt(S.imageTooBig, { name: f.name, size: fmtBytes(f.size), limit: fmtBytes(MEDIA_LIMITS.image) }) : null;
    if (!imageError) { draft.cnv.image = { name: f.name, size: f.size, status: "new" }; dirty = true; }
    renderEditor();
  });
  $("#vc-body").addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("[data-set]"))) {
      var id = t.dataset.set;
      if (!id) return;
      guard(function () { st.sel = id; draft = null; imageError = null; render(); var b = $('[data-set="' + id + '"]'); if (b) b.focus(); });
      return;
    }
    if (e.target.closest("#btn-img")) { $("#f-img").click(); return; }
    if ((t = e.target.closest("[data-sd]"))) { softDelete(t.dataset.sd, t); return; }
    if ((t = e.target.closest("[data-act]"))) {
      var act = t.dataset.act;
      if (act === "save") save(t);
      else if (act === "discard") {
        if (!dirty && !(draft && draft.isNew)) return;
        dirty = false; draft = null; imageError = null; render(); KD.toast(S.discarded, "info");
      } else if (act === "create") { st.view = "ok"; if (bar) bar.set("ok", true); startNew(false); }
      else if (act === "clear") { st.text = ""; st.state = "all"; $("#f-text").value = ""; drawStateFilter(); render(); }
      return;
    }
    if ((t = e.target.closest("#btn-retry"))) {
      KD.mockAsync({ btn: t, loading: VI.toast.loading }).then(function () { setView("ok"); });
    }
  });

  /* ------------------------------------------------------------ demo -- */
  var bar = null;
  function setView(v) {
    var go = function () {
      st.view = v; draft = null; dirty = false; imageError = null;
      setUrl({ state: v === "ok" ? null : v });
      if (bar) bar.set(v, true);
      if (v === "new") { st.view = "ok"; startNew(true); setUrl({ state: "new" }); return; }
      render();
    };
    guard(go);
  }
  bar = KD.renderDemoBar({
    states: Object.keys(S.demo).map(function (k) { return { id: k, label: S.demo[k] }; }),
    current: KD.param("state") || "ok",
    autoload: false,
    onChange: setView
  });
  setView(S.demo[KD.param("state")] ? KD.param("state") : "ok");
})();
