/* ============================================================================
   question-edit.js — S-08 Soạn câu (người ra đề; quản trị sửa được mọi câu)
   Nguồn hành vi: specs/002 US-001 (metadata, thời lượng THEO CÂU, phiên bản
   bất biến mỗi cú Lưu), US-002 (MỘT ô nhập, đáp án luôn là chuỗi, không danh
   sách phương án — QĐ-162), US-003 (câu thực hành chỉ ở kho Về đích), US-007
   (trim), FR-001b (mã duy nhất, tiền tố loại câu), FR-013c/FR-028 (xoá mềm một
   chiều), FR-030 (media lỗi giữa chừng: vẫn lưu, cảnh báo, không tự thử lại);
   PRD-REQ-019 (ngưỡng media đọc từ cấu hình); docs/permissions.md PERM-002/003.
   - Lưu lần đầu ⇒ DRAFT, và mọi câu DRAFT chưa xoá mềm nằm trong hàng chờ
     duyệt (FR-010, FR-011) — không có bước "gửi duyệt" riêng.
   - Hàng ngang VCNV không soạn ở đây: chúng chỉ tồn tại trong một bộ (FR-022).
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumbBank: "Kho đề",
    titleNew: "Soạn câu mới",
    titleEdit: "Câu {id}",
    newTag: "Chưa lưu",
    version: "Bản {n}",
    returned: "Đã trả về",
    kinds: { KD: "Khởi động", TT: "Tăng tốc", VD: "Về đích" },
    lKind: "Kho",
    kindHint: "Hàng ngang VCNV soạn trong",
    kindHintLink: "Bộ VCNV",
    lId: "Mã hiển thị",
    lField: "Lĩnh vực",
    lPrompt: "Đề",
    promptHint: "Câu lựa chọn hoặc sắp xếp: ghi cách trả lời ngay trong đề, ví dụ \"viết thứ tự, cách nhau bởi dấu phẩy\".",
    lAnswer: "Đáp án chuẩn",
    lLetters: "Số chữ đáp án",
    lettersAuto: "Tự đếm từ đáp án",
    lPoints: "Mức điểm",
    pointsHint: "Để trống nếu không khai",
    lTime: "Thời lượng suy nghĩ",
    timeHint: "Để trống thì dùng thời lượng mặc định theo mức điểm",
    lExpl: "Giải thích",
    lNote: "Ghi chú",
    unitSec: "giây",
    unitPts: "điểm",
    media: "Ảnh, video, âm thanh",
    mediaNone: "Chưa có tệp",
    mediaPick: "Chọn tệp…",
    mediaReplace: "Thay tệp…",
    mediaRemove: "Gỡ tệp",
    mediaNew: "Chờ tải lên khi Lưu",
    mediaMissing: "Thiếu tệp — chưa tải lên",
    mediaLimits: "Tối đa: ảnh {image} · video {video} · âm thanh {audio}",
    mediaTooBig: "Tệp {name} ({size}) vượt giới hạn {kind} {limit}.",
    mediaBadType: "Tệp {name} không phải ảnh, video hay âm thanh.",
    mediaKinds: { image: "ảnh", video: "video", audio: "âm thanh" },
    mediaFailWarn: "Đã lưu câu nhưng tệp {name} chưa tải lên được — chọn lại tệp rồi Lưu.",
    hints: "Gợi ý",
    hintsOptional: "Tuỳ chọn",
    hintPh: "Gợi ý {n}",
    hintAdd: "Thêm gợi ý",
    hintRemove: "Xoá gợi ý {n}",
    hintsNone: "Chưa có gợi ý",
    practice: "Câu thực hành",
    practiceSwitch: "Thí sinh thao tác dụng cụ thay vì gõ",
    on: "Bật", off: "Tắt",
    lPs: "Thời lượng thực hành — người thi chính",
    lSps: "Thời lượng thực hành — người cướp quyền",
    lEq: "Ghi chú dụng cụ",
    lAcc: "Tiêu chí đạt",
    practiceWrongKind: "Câu thực hành chỉ hợp lệ ở kho Về đích. Tắt thực hành hoặc chuyển về kho Về đích.",
    versions: "Phiên bản",
    versionsNone: "Chưa có phiên bản — Lưu để tạo bản 1.",
    versionItem: "Bản {n} · {at} · {by}",
    versionView: "Xem",
    versionTitle: "Câu {id} — bản {n}",
    versionMeta: "Lưu lúc {at} bởi {by}",
    close: "Đóng",
    cancel: "Huỷ",
    save: "Lưu",
    softDelete: "Xoá mềm…",
    softDeleteTitle: "Xoá mềm câu {id}?",
    softDeleteBody: "Câu biến khỏi tìm kiếm kho đề, khỏi danh sách chọn của mọi contest và khỏi hàng chờ duyệt.",
    softDeleteSets: "Câu bị gỡ khỏi {n} bộ đề: {names}.",
    softDeleteKeep: "Dấu \"Đã từng công khai\", mọi phiên bản và lịch sử các trận đã chạy giữ nguyên.",
    softDeleteNoRestore: "Không có đường phục hồi câu đã xoá mềm.",
    softDeleteOk: "Xoá mềm câu {id}",
    softDeleted: "Đã xoá mềm câu {id}",
    req: "Cần nhập {label}",
    notNumber: "Nhập số nguyên dương",
    idDigits: "Phần số của mã chỉ gồm chữ số",
    idTaken: "Mã {id} đã có trong kho — chọn mã khác",
    fixErrors: "Chưa lưu — kiểm lại các ô đánh dấu đỏ",
    savedNew: "Đã lưu {id} — câu đang chờ duyệt",
    savedDraft: "Đã lưu bản {n} — câu vẫn chờ duyệt",
    savedActive: "Đã lưu bản {n}",
    bannerReturned: "Admin trả về lúc {at} — {by}",
    bannerReadOnlyStatus: "Chỉ xem — bạn chỉ sửa được câu của mình khi câu còn chờ duyệt.",
    bannerReadOnlyOwner: "Chỉ xem — câu này của {name}.",
    bannerActive: "Mỗi lần Lưu tạo một phiên bản mới; trận đã chạy vẫn giữ bản cũ.",
    answerLogged: "Lần mở câu này đã ghi vào nhật ký thao tác.",
    notFound: "Không tìm thấy câu {id} — có thể đã bị xoá mềm.",
    toBank: "Về kho đề",
    demo: { "new": "Câu mới", "KD-0014": "Câu bị trả về", "KD-0001": "Câu đã duyệt", "VD-0006": "Câu thực hành", "media-limit": "Tệp quá lớn", "media-fail": "Tải tệp lỗi" }
  };

  /* Giả lập cấu hình môi trường của bản cài (PRD-REQ-019, QĐ-159). App thật nhận
     ngưỡng từ máy chủ; thông điệp từ chối luôn đọc từ đây, không viết số vào chuỗi. */
  var MEDIA_LIMITS = { image: 5 * 1048576, video: 200 * 1048576, audio: 20 * 1048576 };

  /* Trường không có trong admin-data cho vài câu mẫu */
  var DETAILS = {
    "KD-0001": { explanation: "Canberra được chọn làm thủ đô năm 1908 để dung hoà Sydney và Melbourne.", note: "Đọc rõ \"nước Úc\".", hints: ["Không phải thành phố đông dân nhất"] },
    "KD-0014": { explanation: "2 là số nguyên tố chẵn duy nhất.", note: "", hints: [] },
    "VD-0006": { explanation: "Khối lượng riêng của nhôm xấp xỉ 2,7 g/cm³.", note: "Chuẩn bị khay hứng nước tràn.", hints: [] }
  };
  var RETURN_NOTES = { "KD-0014": { at: "2026-12-07T16:10:00+07:00", by: "u-01", note: "Chưa khai mức điểm và thời lượng; đề nên nói rõ \"số nguyên dương\"." } };
  var VERSION_OVERRIDES = { "KD-0001": { 1: { prompt: "Thủ đô nước Úc là thành phố nào?", answer: "Canberra", at: "2026-11-20T09:12:00+07:00" } } };

  var A = window.KD_ADMIN;
  var role = KD.param("role") === "setter" ? "setter" : "admin";
  var roleQ = role === "admin" ? "" : "role=" + role;
  var me = A.users.filter(function (u) { return u.roles.indexOf(role) >= 0; })[0];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KD.esc;
  var UI = window.KD_UI;
  var BTN = UI.BTN;
  var ALERT_ICON = { info: "info-circle", warning: "exclamation-circle", error: "close-circle", success: "check-circle" };

  function link(page, params) {
    var q = [params, roleQ].filter(Boolean).join("&");
    return page + (q ? "?" + q : "");
  }
  function setUrl(params) {
    try {
      var u = new URL(location.href);
      Object.keys(params).forEach(function (k) { if (params[k] == null) u.searchParams.delete(k); else u.searchParams.set(k, params[k]); });
      history.replaceState(null, "", u.toString());
    } catch (e) { /* file:// */ }
  }
  function userName(id) { var u = A.users.filter(function (x) { return x.id === id; })[0]; return u ? u.displayName : id; }
  function fmtBytes(n) { return n >= 1048576 ? (Math.round(n / 104857.6) / 10).toString().replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function countLetters(s) { return String(s || "").replace(/[\s\p{P}\p{S}]/gu, "").length; }
  function pad4(n) { n = String(n); while (n.length < 4) n = "0" + n; return n; }
  function nextNum(kind) {
    var max = 0;
    A.questions.forEach(function (q) { if (q.kind === kind) max = Math.max(max, +q.id.split("-")[1]); });
    return pad4(max + 1);
  }
  function alertBox(type, title, desc) { return UI.alertBox(type, title, desc ? esc(desc) : ""); }

  /* ------------------------------------------------------------- shell -- */
  KD.renderShell({ active: "bank", role: role, breadcrumb: [{ label: S.crumbBank, href: link("bank.html") }, { label: VI.nav.questionEdit }], backHref: link("bank.html") });

  /* ---------------------------------------------------------- mô hình -- */
  var model = null, original = null, readOnly = false, dirty = false, failUpload = false, pendingMediaError = null;

  function blank(kind) {
    return { isNew: true, id: null, kind: kind, num: nextNum(kind), field: "", prompt: "", answer: "", letters: "", lettersManual: false,
      points: "", time: "", explanation: "", note: "", hints: [], media: null, isPractical: false,
      practiceSeconds: "", stealPracticeSeconds: "", equipmentNote: "", acceptanceCriteria: "",
      status: null, version: 0, versions: [], visibility: "private", everPublic: false, authorId: me.id, setIds: [] };
  }
  function fromQuestion(q) {
    var d = DETAILS[q.id] || { explanation: "", note: "", hints: [] };
    var m = {
      isNew: false, id: q.id, kind: q.kind, num: q.id.split("-")[1], field: q.field, prompt: q.prompt, answer: q.answer,
      letters: String(countLetters(q.answer)), lettersManual: false,
      points: q.points == null ? "" : String(q.points), time: q.timeSeconds == null ? "" : String(q.timeSeconds),
      explanation: d.explanation, note: d.note, hints: d.hints.slice(),
      media: q.media ? { name: q.media.name, type: q.media.type, size: null, status: "ok" } : null,
      isPractical: !!q.isPractical, practiceSeconds: q.practiceSeconds ? String(q.practiceSeconds) : "", stealPracticeSeconds: q.stealPracticeSeconds ? String(q.stealPracticeSeconds) : "",
      equipmentNote: q.equipmentNote || "", acceptanceCriteria: q.acceptanceCriteria || "",
      status: q.status, version: q.version, visibility: q.visibility, everPublic: q.everPublic, authorId: q.authorId, setIds: q.setIds.slice(), versions: []
    };
    for (var v = 1; v <= q.version; v++) {
      var o = (VERSION_OVERRIDES[q.id] || {})[v] || {};
      m.versions.push({ n: v, at: o.at || (v === q.version ? q.updatedAt : new Date(Date.parse(q.updatedAt) - (q.version - v) * 86400000).toISOString()),
        by: v === 1 ? q.authorId : "u-01", prompt: o.prompt || q.prompt, answer: o.answer || q.answer, points: m.points, time: m.time, field: q.field });
    }
    return m;
  }

  /* ------------------------------------------------------------ dựng form -- */
  function item(cls, id, label, control, o) {
    o = o || {};
    return '<div class="ant-form-item ant-form-css-var ant-form-item-vertical qe-item ' + cls + '"><div class="ant-row ant-form-item-row">' +
      '<div class="ant-col ant-form-item-label"><label for="' + id + '"' + (o.req ? ' class="ant-form-item-required"' : "") + ">" + esc(label) + "</label></div>" +
      '<div class="ant-col ant-form-item-control">' + control +
      '<div class="ant-form-item-explain-error" id="' + id + '-err" role="alert" hidden></div>' +
      (o.extra ? '<div class="ant-form-item-extra" id="' + id + '-extra">' + o.extra + "</div>" : "") + "</div></div></div>";
  }
  function input(id, value, extra) { return '<input id="' + id + '" class="ant-input ant-input-outlined ant-input-css-var" value="' + esc(value) + '"' + (extra || "") + ">"; }
  function textarea(id, value, rows) { return '<textarea id="' + id + '" rows="' + rows + '" class="ant-input ant-input-outlined ant-input-css-var">' + esc(value) + "</textarea>"; }
  function numberInput(id, value, unit) {
    var inp = '<input id="' + id + '" class="ant-input-number-input" inputmode="numeric" value="' + esc(value) + '">';
    if (!unit) return '<div class="ant-input-number ant-input-number-mode-input ant-input-number-css-var ant-input-number-outlined" style="width:100%">' + inp + "</div>";
    return '<div class="ant-space-compact" style="width:100%"><div class="ant-input-number ant-input-number-mode-input ant-input-number-css-var ant-input-number-compact-item ant-input-number-compact-first-item ant-input-number-outlined" style="flex:1">' + inp +
      '</div><div class="ant-space-addon ant-space-addon-compact-item ant-space-addon-compact-last-item ant-space-addon-variant-outlined ant-input-number-addon">' + esc(unit) + "</div></div>";
  }
  function switchBtn(id, on) {
    return '<button type="button" id="' + id + '" role="switch" aria-checked="' + on + '" class="ant-switch' + (on ? " ant-switch-checked" : "") + '"><div class="ant-switch-handle"></div><span class="ant-switch-inner"><span class="ant-switch-inner-checked">' + S.on + '</span><span class="ant-switch-inner-unchecked">' + S.off + "</span></span></button>";
  }

  function renderForm() {
    var m = model;
    var kindOpts = Object.keys(S.kinds).map(function (k) { return '<option value="' + k + '"' + (k === m.kind ? " selected" : "") + ">" + esc(S.kinds[k]) + "</option>"; }).join("");
    var fields = A.questions.map(function (q) { return q.field; }).filter(function (v, i, arr) { return arr.indexOf(v) === i; });
    var main =
      item("qe-s2", "f-kind", S.lKind, '<select id="f-kind" class="ant-input ant-input-outlined ant-input-css-var"' + (m.isNew ? "" : " disabled") + ">" + kindOpts + "</select>",
        { extra: esc(S.kindHint) + ' <a href="' + esc(link("vcnv-sets.html")) + '">' + esc(S.kindHintLink) + "</a>" }) +
      item("qe-s2", "f-num", S.lId, '<div class="ant-space-compact" style="width:100%"><div class="ant-space-addon ant-space-addon-compact-item ant-space-addon-compact-first-item ant-space-addon-variant-outlined" id="f-prefix">' + esc(m.kind) + '-</div>' +
        '<input id="f-num" class="ant-input ant-input-outlined ant-input-css-var ant-input-compact-item ant-input-compact-last-item" inputmode="numeric" value="' + esc(m.num) + '"></div>', { req: true }) +
      item("qe-s2", "f-field", S.lField, input("f-field", m.field, ' list="f-field-list"') + '<datalist id="f-field-list">' + fields.map(function (f) { return '<option value="' + esc(f) + '">'; }).join("") + "</datalist>", { req: true }) +
      item("qe-s6", "f-prompt", S.lPrompt, textarea("f-prompt", m.prompt, 3), { req: true, extra: esc(S.promptHint) }) +
      item("qe-s3", "f-answer", S.lAnswer, input("f-answer", m.answer, ' autocomplete="off"'), { req: true, extra: m.isNew ? "" : esc(S.answerLogged) }) +
      item("qe-s1", "f-letters", S.lLetters, numberInput("f-letters", m.letters), { req: true, extra: '<span id="f-letters-auto">' + (m.lettersManual ? "" : esc(S.lettersAuto)) + "</span>" }) +
      item("qe-s1", "f-points", S.lPoints, numberInput("f-points", m.points, S.unitPts), { extra: esc(S.pointsHint) }) +
      item("qe-s1", "f-time", S.lTime, numberInput("f-time", m.time, S.unitSec), { extra: esc(S.timeHint) }) +
      item("qe-s3", "f-expl", S.lExpl, textarea("f-expl", m.explanation, 2)) +
      item("qe-s3", "f-note", S.lNote, textarea("f-note", m.note, 2));

    var side =
      '<section class="kd-card" aria-labelledby="qe-media-h"><div class="qe-card-title" id="qe-media-h">' + KD.icon("video-camera") + esc(S.media) + '</div><div class="qe-media" id="qe-media"></div>' +
        '<input type="file" id="f-media-file" accept="image/*,video/*,audio/*" hidden></section>' +
      '<section class="kd-card" aria-labelledby="qe-hints-h"><div class="qe-card-title" id="qe-hints-h">' + esc(S.hints) + '<span class="kd-spacer"></span><span class="kd-subtle">' + esc(S.hintsOptional) + "</span></div>" +
        '<ul class="qe-list" id="qe-hints"></ul><button type="button" class="' + BTN.text + ' ant-btn-sm" id="btn-hint-add" style="margin-top:8px"><span class="ant-btn-icon">' + KD.icon("plus") + "</span><span>" + esc(S.hintAdd) + "</span></button></section>" +
      '<section class="kd-card" aria-labelledby="qe-prac-h" id="qe-practice"></section>' +
      '<section class="kd-card" aria-labelledby="qe-ver-h"><div class="qe-card-title" id="qe-ver-h">' + KD.icon("history") + esc(S.versions) + '</div><ul class="qe-list qe-versions" id="qe-versions"></ul></section>';

    $("#qe-form").innerHTML = '<fieldset class="qe-fieldset" id="qe-fs"><section class="kd-card qe-main" aria-label="Nội dung câu">' + main + '</section><aside class="qe-side">' + side + "</aside></fieldset>";
    $$("#qe-form input, #qe-form textarea, #qe-form select").forEach(function (el) {
      var ids = [el.id + "-extra", el.id + "-err"].filter(function (x) { return document.getElementById(x); });
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    });
    renderHints(); renderMedia(); renderPractice(); renderVersions();
    applyReadOnly();
  }
  /* Chỉ khoá ô nhập — nút "Xem" phiên bản vẫn dùng được khi chỉ xem */
  function applyReadOnly() {
    if (!readOnly) return;
    $$("#qe-form input, #qe-form textarea").forEach(function (el) { el.readOnly = true; });
    $$("#qe-form select, #qe-form [role=switch], #qe-form [data-hint-del]").forEach(function (el) { el.disabled = true; });
  }

  function renderHints() {
    var list = model.hints;
    $("#qe-hints").innerHTML = list.length ? list.map(function (h, i) {
      return '<li><input class="ant-input ant-input-outlined ant-input-css-var" data-hint="' + i + '" value="' + esc(h) + '" placeholder="' + esc(VI.fmt(S.hintPh, { n: i + 1 })) + '" aria-label="' + esc(VI.fmt(S.hintPh, { n: i + 1 })) + '">' +
        '<button type="button" class="' + BTN.text + ' ant-btn-icon-only" data-hint-del="' + i + '" aria-label="' + esc(VI.fmt(S.hintRemove, { n: i + 1 })) + '"><span class="ant-btn-icon">' + KD.icon("close") + "</span></button></li>";
    }).join("") : '<li class="kd-subtle">' + esc(S.hintsNone) + "</li>";
    $("#btn-hint-add").hidden = readOnly;
  }

  function renderMedia() {
    var m = model.media;
    var limits = VI.fmt(S.mediaLimits, { image: fmtBytes(MEDIA_LIMITS.image), video: fmtBytes(MEDIA_LIMITS.video), audio: fmtBytes(MEDIA_LIMITS.audio) });
    var icon = m ? (m.type === "video" ? "video-camera" : m.type === "audio" ? "audio" : "desktop") : "inbox";
    var file = m
      ? '<div class="qe-media__file"' + (m.status === "missing" ? ' data-tone="warn"' : "") + ">" + KD.icon(m.status === "missing" ? "warning" : icon) +
        '<span class="kd-ellipsis" style="flex:1">' + esc(m.name) + (m.size ? ' <span class="kd-subtle">· ' + fmtBytes(m.size) + "</span>" : "") + "</span>" +
        (m.status === "new" ? '<span class="kd-pill" data-tone="info">' + esc(S.mediaNew) + "</span>" : "") +
        (m.status === "missing" ? '<span class="kd-pill" data-tone="warn">' + esc(S.mediaMissing) + "</span>" : "") + "</div>"
      : '<div class="kd-subtle">' + esc(S.mediaNone) + "</div>";
    var actions = readOnly ? "" : '<div class="kd-row"><button type="button" class="' + BTN.normal + ' ant-btn-sm" id="btn-media-pick"><span>' + esc(m ? S.mediaReplace : S.mediaPick) + "</span></button>" +
      (m ? '<button type="button" class="' + BTN.text + ' ant-btn-sm" id="btn-media-del"><span>' + esc(S.mediaRemove) + "</span></button>" : "") + "</div>";
    $("#qe-media").innerHTML = file + actions + '<div id="qe-media-err"></div><div class="kd-subtle">' + esc(limits) + "</div>";
    if (pendingMediaError) $("#qe-media-err").innerHTML = alertBox("error", pendingMediaError);
  }

  function renderPractice() {
    var m = model, box = $("#qe-practice");
    var show = m.kind === "VD" || m.isPractical;
    box.hidden = !show;
    if (!show) { box.innerHTML = ""; return; }
    var wrongKind = m.isPractical && m.kind !== "VD";
    box.innerHTML = '<div class="qe-card-title" id="qe-prac-h">' + esc(S.practice) + '<span class="kd-spacer"></span>' + switchBtn("f-prac", m.isPractical) + "</div>" +
      '<p class="kd-subtle" style="margin-bottom:8px">' + esc(S.practiceSwitch) + "</p>" +
      (wrongKind ? alertBox("error", S.practiceWrongKind) : "") +
      (m.isPractical ? '<div class="kd-grid-2">' +
        item("", "f-ps", S.lPs, numberInput("f-ps", m.practiceSeconds, S.unitSec), { req: true }) +
        item("", "f-sps", S.lSps, numberInput("f-sps", m.stealPracticeSeconds, S.unitSec), { req: true }) +
        item("kd-span-2", "f-eq", S.lEq, textarea("f-eq", m.equipmentNote, 2), { req: true }) +
        item("kd-span-2", "f-acc", S.lAcc, textarea("f-acc", m.acceptanceCriteria, 2), { req: true }) /* tiêu chí đạt cùng mức bảo mật với đáp án */ + "</div>" : "");
    applyReadOnly();
  }

  function renderVersions() {
    var v = model.versions.slice().reverse();
    $("#qe-versions").innerHTML = v.length ? v.map(function (x) {
      return '<li><span>' + esc(VI.fmt(S.versionItem, { n: x.n, at: KD.fmtTime(x.at, "dd/MM/yyyy HH:mm"), by: userName(x.by) })) + "</span>" +
        '<button type="button" class="' + BTN.text + ' ant-btn-sm" data-version="' + x.n + '"><span>' + esc(S.versionView) + "</span></button></li>";
    }).join("") : '<li class="kd-subtle">' + esc(S.versionsNone) + "</li>";
  }

  function renderHeader() {
    var m = model;
    $("#qe-title").textContent = m.isNew ? S.titleNew : VI.fmt(S.titleEdit, { id: m.id });
    document.title = $("#qe-title").textContent + " — KnowledgeDome";
    var tags = "";
    if (m.isNew) tags += '<span class="ant-tag ant-tag-filled ant-tag-default">' + KD.icon("edit") + "<span>" + esc(S.newTag) + "</span></span>";
    else {
      /* Đã duyệt: chỉ icon có nhãn; chờ duyệt: icon + chữ */
      tags += m.status === "ACTIVE"
        ? '<span class="kd-status" data-tone="ok" title="' + esc(VI.questionStatus.ACTIVE_hint) + '">' + KD.icon("check-circle", { label: VI.questionStatus.ACTIVE }) + "</span>"
        : '<span class="ant-tag ant-tag-filled ant-tag-default" title="' + esc(VI.questionStatus.DRAFT_hint) + '">' + KD.icon("edit") + "<span>" + esc(VI.questionStatus.DRAFT) + "</span></span>";
      tags += '<span class="kd-pill">' + esc(VI.fmt(S.version, { n: m.version })) + "</span>";
    }
    if (m.visibility === "public") tags += '<span class="kd-pill" data-tone="info" title="' + esc(VI.visibility.derivedHint) + '">' + KD.icon("eye") + esc(VI.visibility.public) + "</span>";
    if (m.everPublic) tags += '<span class="kd-pill" data-tone="warn">' + KD.icon("warning") + esc(VI.visibility.everPublic) + "</span>";
    if (!m.isNew && m.status === "DRAFT" && RETURN_NOTES[m.id]) tags += '<span class="kd-pill" data-tone="warn">' + KD.icon("history") + esc(S.returned) + "</span>";
    $("#qe-tags").innerHTML = tags;

    var acts = '<a class="' + BTN.normal + '" href="' + esc(link("bank.html")) + '" data-leave><span>' + esc(S.cancel) + "</span></a>";
    /* Xoá mềm cần PERM-002; dữ liệu mẫu không có bảng vai → permission nên tạm suy từ tên vai (app thật kiểm permission, QĐ-094) */
    if (role === "admin" && !m.isNew) acts += '<button type="button" class="' + BTN.danger + '" id="btn-soft-delete"><span>' + esc(S.softDelete) + "</span></button>";
    if (!readOnly) acts += '<button type="button" class="' + BTN.primary + '" id="btn-save"><span class="ant-btn-icon">' + KD.icon("check") + "</span><span>" + esc(S.save) + "</span></button>";
    $("#qe-actions").innerHTML = acts;

    var banners = "";
    if (!m.isNew && m.status === "DRAFT" && RETURN_NOTES[m.id]) {
      var rn = RETURN_NOTES[m.id];
      banners += alertBox("warning", VI.fmt(S.bannerReturned, { at: KD.fmtTime(rn.at, "dd/MM/yyyy HH:mm"), by: userName(rn.by) }), rn.note);
    }
    if (readOnly) banners += alertBox("info", m.authorId !== me.id ? VI.fmt(S.bannerReadOnlyOwner, { name: userName(m.authorId) }) : S.bannerReadOnlyStatus);
    else if (!m.isNew && m.status === "ACTIVE") banners += alertBox("info", S.bannerActive);
    $("#qe-banner").innerHTML = banners;
  }

  /* --------------------------------------------------------- nạp trạng thái -- */
  function load(stateId) {
    pendingMediaError = null; failUpload = false; dirty = false;
    var q = /^[A-Z]{2}-\d{4}$/.test(stateId) ? A.questionById(stateId) : null;
    if (q && !q.softDeleted) {
      model = fromQuestion(q);
      setUrl({ id: q.id, state: stateId });
    } else if (q && q.softDeleted) {
      $("#qe-title").textContent = VI.fmt(S.notFound, { id: stateId });
      $("#qe-tags").innerHTML = ""; $("#qe-actions").innerHTML = ""; $("#qe-banner").innerHTML = "";
      $("#qe-form").innerHTML = '<div class="kd-empty" role="status"><span class="kd-empty__icon">' + KD.icon("inbox") + "</span><span>" + esc(VI.fmt(S.notFound, { id: stateId })) +
        '</span><a class="' + BTN.normal + '" href="' + esc(link("bank.html")) + '"><span>' + esc(S.toBank) + "</span></a></div>";
      return;
    } else {
      model = blank("KD");
      if (stateId === "media-fail") {
        model = blank("TT");
        model.field = "Hoá học"; model.prompt = "Video: dung dịch chuyển hồng khi nhỏ thêm chất gì vào nước vôi trong?"; model.answer = "Phenolphtalein";
        model.letters = String(countLetters(model.answer)); model.time = "30";
        model.media = { name: "thi-nghiem-doi-mau.mp4", type: "video", size: 48 * 1048576, status: "new" };
        failUpload = true;
      }
      if (stateId === "media-limit") {
        pendingMediaError = mediaError({ name: "anh-goc-chup-may.png", type: "image/png", size: MEDIA_LIMITS.image + 7 * 1048576 });
      }
      setUrl({ id: null, state: stateId });
    }
    /* PERM-002 (sửa mọi câu) vs PERM-003 (câu DRAFT của mình) — tạm suy từ tên vai như trên */
    readOnly = !model.isNew && !(role === "admin" || (model.authorId === me.id && model.status === "DRAFT"));
    original = JSON.stringify(model);
    renderHeader(); renderForm();
  }

  /* -------------------------------------------------------- tương tác -- */
  function markDirty() { dirty = true; }
  function setSwitch(el, on) { el.setAttribute("aria-checked", on ? "true" : "false"); el.classList.toggle("ant-switch-checked", on); }

  $("#qe-form").addEventListener("input", function (e) {
    var t = e.target;
    markDirty();
    clearErr(t.id);
    if (t.dataset.hint != null) { model.hints[+t.dataset.hint] = t.value; return; }
    if (t.id === "f-answer" && !model.lettersManual) {
      $("#f-letters").value = String(countLetters(t.value.trim()));
    }
    if (t.id === "f-letters") { model.lettersManual = true; $("#f-letters-auto").textContent = ""; }
  });
  $("#qe-form").addEventListener("change", function (e) {
    if (e.target.id !== "f-kind") return;
    syncModelFromInputs();
    model.kind = e.target.value;
    if (model.isNew) { model.num = nextNum(model.kind); $("#f-num").value = model.num; }
    $("#f-prefix").textContent = model.kind + "-";
    renderPractice();
  });
  $("#qe-form").addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("#btn-hint-add"))) {
      syncModelFromInputs(); model.hints.push(""); markDirty(); renderHints();
      var last = $$("#qe-hints [data-hint]").pop(); if (last) last.focus();
      return;
    }
    if ((t = e.target.closest("[data-hint-del]"))) {
      syncModelFromInputs(); model.hints.splice(+t.dataset.hintDel, 1); markDirty(); renderHints(); $("#btn-hint-add").focus(); return;
    }
    if ((t = e.target.closest("#f-prac"))) {
      syncModelFromInputs(); model.isPractical = !model.isPractical; markDirty(); renderPractice(); $("#f-prac").focus(); return;
    }
    if (e.target.closest("#btn-media-pick")) { $("#f-media-file").click(); return; }
    if (e.target.closest("#btn-media-del")) { model.media = null; pendingMediaError = null; failUpload = false; markDirty(); renderMedia(); return; }
    if ((t = e.target.closest("[data-version]"))) { showVersion(+t.dataset.version); }
  });
  function mediaError(file) {
    var type = String(file.type || "").split("/")[0];
    if (!MEDIA_LIMITS[type]) return VI.fmt(S.mediaBadType, { name: file.name });
    if (file.size > MEDIA_LIMITS[type]) {
      return VI.fmt(S.mediaTooBig, { name: file.name, size: fmtBytes(file.size), kind: S.mediaKinds[type], limit: fmtBytes(MEDIA_LIMITS[type]) });
    }
    return null;
  }
  $("#qe-form").addEventListener("change", function (e) {
    if (e.target.id !== "f-media-file" || !e.target.files.length) return;
    var f = e.target.files[0];
    e.target.value = "";
    pendingMediaError = mediaError(f);
    if (!pendingMediaError) { model.media = { name: f.name, type: f.type.split("/")[0], size: f.size, status: "new" }; failUpload = false; markDirty(); }
    renderMedia();
  });

  /* ----------------------------------------------------- phiên bản (chỉ xem) -- */
  function showVersion(n) {
    var v = model.versions.filter(function (x) { return x.n === n; })[0];
    if (!v) return;
    var dlg = document.createElement("dialog");
    dlg.className = "kd-dialog";
    dlg.style.setProperty("--kd-dialog-w", "560px");
    dlg.setAttribute("aria-labelledby", "qe-ver-t");
    var row = function (k, val) { return "<dt>" + esc(k) + "</dt><dd>" + (val === "" || val == null ? "—" : esc(val)) + "</dd>"; };
    dlg.innerHTML = '<div class="ant-modal ant-modal-css-var" role="document"><div class="ant-modal-container">' +
      '<div class="ant-modal-header"><div class="ant-modal-title" id="qe-ver-t">' + esc(VI.fmt(S.versionTitle, { id: model.id, n: n })) + "</div></div>" +
      '<div class="ant-modal-body"><p class="kd-subtle">' + esc(VI.fmt(S.versionMeta, { at: KD.fmtTime(v.at, "dd/MM/yyyy HH:mm"), by: userName(v.by) })) + "</p>" +
      '<dl class="qe-version-body">' + row(S.lPrompt, v.prompt) + row(S.lAnswer, v.answer) + row(S.lField, v.field) + row(S.lPoints, v.points) + row(S.lTime, v.time) + "</dl></div>" +
      '<div class="ant-modal-footer"><button type="button" class="' + BTN.normal + '" data-close><span>' + esc(S.close) + "</span></button></div></div></div>";
    document.body.appendChild(dlg);
    var close = function () { if (dlg.open) dlg.close(); dlg.remove(); };
    dlg.querySelector("[data-close]").addEventListener("click", close);
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    dlg.showModal();
    dlg.querySelector("[data-close]").focus();
  }

  /* ----------------------------------------------------------- lưu -- */
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; } /* trim ở cả UI (FR-021) */
  function syncModelFromInputs() {
    if (!$("#f-prompt")) return;
    model.num = val("f-num"); model.field = val("f-field"); model.prompt = val("f-prompt"); model.answer = val("f-answer");
    model.letters = val("f-letters"); model.points = val("f-points"); model.time = val("f-time");
    model.explanation = val("f-expl"); model.note = val("f-note");
    model.hints = $$("#qe-hints [data-hint]").map(function (el) { return el.value; });
    if ($("#f-ps")) { model.practiceSeconds = val("f-ps"); model.stealPracticeSeconds = val("f-sps"); model.equipmentNote = val("f-eq"); model.acceptanceCriteria = val("f-acc"); }
  }
  function setErr(id, msg) {
    var box = document.getElementById(id + "-err"), el = document.getElementById(id);
    if (box) { box.textContent = msg; box.hidden = false; }
    if (el) {
      el.setAttribute("aria-invalid", "true");
      var wrap = el.closest(".ant-input-number");
      (wrap || el).classList.add(wrap ? "ant-input-number-status-error" : "ant-input-status-error");
    }
  }
  function clearErr(id) {
    var box = document.getElementById(id + "-err"), el = document.getElementById(id);
    if (box) box.hidden = true;
    if (el) {
      el.removeAttribute("aria-invalid");
      el.classList.remove("ant-input-status-error");
      var wrap = el.closest(".ant-input-number"); if (wrap) wrap.classList.remove("ant-input-number-status-error");
    }
  }
  function validate() {
    var errs = [];
    var isPos = function (v) { return /^\d+$/.test(v) && +v > 0; };
    [["f-num", S.lId], ["f-field", S.lField], ["f-prompt", S.lPrompt], ["f-answer", S.lAnswer], ["f-letters", S.lLetters]].forEach(function (p) {
      if (!val(p[0])) errs.push([p[0], VI.fmt(S.req, { label: p[1].toLowerCase() })]);
    });
    var num = val("f-num");
    if (num && !/^\d+$/.test(num)) errs.push(["f-num", S.idDigits]);
    else if (num) {
      var full = model.kind + "-" + pad4(num);
      var taken = A.questions.some(function (q) { return q.id === full && q.id !== model.id; }); /* duy nhất toàn hệ thống, kể cả câu đã xoá mềm */
      if (taken) errs.push(["f-num", VI.fmt(S.idTaken, { id: full })]);
    }
    ["f-letters", "f-points", "f-time"].forEach(function (id) { var v = val(id); if (v && !isPos(v)) errs.push([id, S.notNumber]); });
    if (model.isPractical) {
      if (model.kind !== "VD") errs.push(["f-prac", S.practiceWrongKind]);
      [["f-ps", S.lPs], ["f-sps", S.lSps]].forEach(function (p) { var v = val(p[0]); if (!v) errs.push([p[0], VI.fmt(S.req, { label: p[1].toLowerCase() })]); else if (!isPos(v)) errs.push([p[0], S.notNumber]); });
      [["f-eq", S.lEq], ["f-acc", S.lAcc]].forEach(function (p) { if (!val(p[0])) errs.push([p[0], VI.fmt(S.req, { label: p[1].toLowerCase() })]); });
    }
    return errs;
  }
  function save(btn) {
    $$("#qe-form [aria-invalid]").forEach(function (el) { clearErr(el.id); });
    syncModelFromInputs();
    /* phản ánh bản đã trim lên ô nhập */
    $$("#qe-form input:not([type=file]), #qe-form textarea").forEach(function (el) { el.value = el.value.trim(); });
    var errs = validate();
    if (errs.length) {
      errs.forEach(function (x) { if (x[0] !== "f-prac") setErr(x[0], x[1]); });
      var first = document.getElementById(errs[0][0]); if (first) first.focus();
      KD.toast(errs[0][0] === "f-prac" ? S.practiceWrongKind : S.fixErrors, "error");
      return;
    }
    model.num = pad4(model.num);
    var newId = model.kind + "-" + model.num;
    var n = model.version + 1;
    var msg = model.isNew ? VI.fmt(S.savedNew, { id: newId }) : model.status === "ACTIVE" ? VI.fmt(S.savedActive, { n: n }) : VI.fmt(S.savedDraft, { n: n });
    KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: msg, error: VI.toast.saveFailed }).then(function (ok) {
      if (!ok) return;
      if (model.isNew) { model.isNew = false; model.status = "DRAFT"; model.id = newId; }
      model.id = newId;
      model.version = n;
      model.versions.push({ n: n, at: new Date().toISOString(), by: me.id, prompt: model.prompt, answer: model.answer, points: model.points, time: model.time, field: model.field });
      if (model.media && model.media.status === "new") {
        if (failUpload) {
          model.media.status = "missing";
          model.status = "DRAFT"; /* FR-030 */
          KD.toast(VI.fmt(S.mediaFailWarn, { name: model.media.name }), "warning", { duration: 8000 });
        } else model.media.status = "ok";
      }
      dirty = false;
      original = JSON.stringify(model);
      setUrl({ id: model.id, state: null });
      renderHeader(); renderMedia(); renderVersions(); renderPractice();
    });
  }
  function softDelete(btn) {
    var sets = A.sets.filter(function (s) { return model.setIds.indexOf(s.id) >= 0; });
    var body = S.softDeleteBody + (sets.length ? "\n\n" + VI.fmt(S.softDeleteSets, { n: sets.length, names: sets.map(function (s) { return s.name; }).join(", ") }) : "") +
      "\n\n" + S.softDeleteKeep + "\n\n" + S.softDeleteNoRestore;
    KD.confirm({ title: VI.fmt(S.softDeleteTitle, { id: model.id }), body: body, okText: VI.fmt(S.softDeleteOk, { id: model.id }), danger: true }).then(function (ok) {
      if (!ok) return;
      KD.mockAsync({ btn: btn, loading: VI.toast.processing, success: VI.fmt(S.softDeleted, { id: model.id }) }).then(function (done) {
        if (!done) return;
        dirty = false;
        setTimeout(function () { location.href = link("bank.html"); }, 900);
      });
    });
  }
  $("#qe-actions").addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest("#btn-save"))) save(b);
    else if ((b = e.target.closest("#btn-soft-delete"))) softDelete(b);
  });

  /* ------------------------------------------- chặn rời trang khi chưa lưu -- */
  KD.guardLeave({ isDirty: function () { return dirty; }, backHref: link("bank.html"), onDiscard: function () { dirty = false; } });

  /* ------------------------------------------------------- thanh demo -- */
  var states = Object.keys(S.demo).map(function (k) { return { id: k, label: S.demo[k] }; });
  var idParam = KD.param("id");
  var start = KD.param("state") || idParam || "new";
  if (!states.some(function (s) { return s.id === start; })) states.unshift({ id: start, label: start });
  KD.renderDemoBar({
    states: states, current: start, autoload: false,
    onChange: function (id) {
      if (!dirty) { load(id); return; }
      KD.confirm({ title: VI.confirm.unsavedTitle, body: VI.confirm.unsavedBody, okText: VI.confirm.unsavedOk, danger: true })
        .then(function (ok) { if (ok) { dirty = false; load(id); } });
    }
  });
  load(start);
})();
