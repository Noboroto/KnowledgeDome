/* ============================================================================
   S-36 Hạn lưu trữ + dọn thủ công (specs/011 US-004, US-006; specs/010 FR-052→055)
   - ĐÚNG HAI TRỤC, cả hai ở phạm vi BẢN CÀI, contest không ghi đè (FR-035):
     (1) theo mục đích trận — dữ liệu trận + media người dùng tải lên; ô
         Luyện tập hiện và đặt được ngay từ v1 (FR-029c);
     (2) hạn RIÊNG của nhật ký thao tác (FR-029a).
   - Hạn nhật ký ngắn hơn hạn dài nhất của trục (1) ⇒ CẢNH BÁO nêu cái giá,
     không chặn (FR-029b). Không có biên trên (FR-033). Mỗi lần lưu ghi một
     dòng kể cả khi giá trị không đổi (FR-034). PERM-021 đặt hạn.
   - Dọn: chỉ thủ công ở v1, không job tự động (FR-041e); gác bằng PERM-063,
     tách với PERM-021 (FR-041a, FR-041b); bản kê phạm vi theo CẢ HAI trục
     trước khi bấm (FR-041c); dialog nêu phạm vi, chưa xoá byte nào trước khi
     xác nhận; không đụng hiện vật đã xuất (specs/010 FR-053, FR-054).
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumb: "Hạn lưu trữ",
    states: { due: "Có dữ liệu quá hạn", none: "Không có gì quá hạn", noPurge: "Thiếu quyền dọn", error: "Lỗi đọc" },
    setTitle: "Giữ dữ liệu trong bao lâu",
    axis1: "Trận đấu (kèm ảnh, video, âm thanh)",
    official: "Trận chính thức", practice: "Trận luyện tập",
    axis2: "Nhật ký thao tác",
    audit: "Giữ trong", months: "tháng",
    badNumber: "Nhập số tháng nguyên, lớn hơn 0",
    warnTitle: "Nhật ký bị xoá trước dữ liệu trận",
    warnBody: "Nhật ký giữ {a} tháng, trận giữ tới {m} tháng: sau {a} tháng sẽ không còn biết ai đã thao tác trên các trận còn lưu. Vẫn lưu được.",
    save: "Lưu thời hạn", saved: "Đã lưu hạn lưu trữ",
    purgeTitle: "Dọn dữ liệu quá hạn",
    purgeLead: "Hệ thống không tự xoá — dữ liệu quá hạn chỉ mất khi bạn bấm dọn ở đây.",
    lastPurge: "Lần dọn gần nhất: {at} — {by}",
    scopeTitle: "Sẽ bị xoá nếu dọn bây giờ ({now})",
    sAxis1Off: "Trận chính thức kết thúc trước {cut}", sAxis1Pr: "Trận luyện tập kết thúc trước {cut}", sAxis2: "Nhật ký thao tác trước {cut}",
    cMatch: "Trận", cClosed: "Kết thúc", cEvents: "Số thao tác", cMedia: "Ảnh, video, âm thanh",
    nothing: "Không có", auditRows: "{n} dòng ({from} – {to})",
    keepHint: "Muốn giữ lại thì xuất biên bản hoặc gói kết quả trước khi dọn — file đã xuất không bị xoá.",
    run: "Dọn dữ liệu quá hạn…",
    dlgTitle: "Xoá vĩnh viễn dữ liệu quá hạn?",
    dlgBody: "Các mục dưới đây bị xoá vĩnh viễn, không khôi phục được. File đã xuất không bị xoá.",
    dlgOk: "Xoá vĩnh viễn dữ liệu quá hạn",
    dlgItem: "{name} — {e} thao tác, {m} tệp ảnh/video/âm thanh",
    cancelled: "Chưa xoá gì", purging: "Đang dọn dữ liệu quá hạn…", purged: "Đã dọn dữ liệu quá hạn",
    emptyScope: "Không có dữ liệu nào quá hạn", emptyAction: "Mở nhật ký thao tác",
    noPurgeTitle: "Bạn chưa có quyền dọn dữ liệu — nhờ quản trị hệ thống dọn khi cần."
  };
  var NOW = "2026-12-08T10:15:00+07:00"; /* mốc tính bản kê của mockup */
  /* Fixture bản kê: sau lần dọn 05/12/2026, chỉ còn mục quá hạn từ đó tới nay */
  var DUE_MATCHES = [
    { name: "Olympia mùa 2025 — tuần 2 · trận 1", closedAt: "2025-12-06T10:15:00+07:00", events: 241, media: 12 },
    { name: "Olympia mùa 2025 — tuần 2 · trận 2", closedAt: "2025-12-07T16:40:00+07:00", events: 198, media: 9 }
  ];
  var DUE_AUDIT = { n: 37, from: "2024-12-05T08:10:00+07:00", to: "2024-12-07T21:30:00+07:00" };

  /* Renderer dùng chung: assets/admin-ui.js (KD_UI) */
  var esc = KD.esc, D = window.KD_ADMIN;
  var U = window.KD_UI;
  var $ = U.$, INPUT = U.INPUT, btn = U.btn, emptyBox = U.emptyBox, alertBox = U.alertBox, table = U.table, formItem = U.formItem, fieldErr = U.fieldErr;

  KD.renderShell({ active: "retention", breadcrumb: [{ label: S.crumb }], backHref: "dashboard.html" });
  var main = $("#kd-main");
  var saved = { off: D.retention.matchOfficialMonths, pr: D.retention.matchPracticeMonths, au: D.retention.auditMonths };
  var st = { off: saved.off, pr: saved.pr, au: saved.au, demo: "co-qua-han", purgedDone: false };
  var dirty = false;
  KD.guardLeave({ isDirty: function () { return dirty; }, backHref: "dashboard.html", onDiscard: function () { dirty = false; } });

  function cutOff(months) { var d = new Date(Date.parse(NOW)); d.setUTCMonth(d.getUTCMonth() - months); return KD.fmtTime(d.toISOString(), "dd/MM/yyyy"); }
  function monthsInput(id, value) {
    return '<span class="ant-input-group-wrapper rt-months"><span class="kd-row kd-row--nowrap"><input id="' + id + '" type="number" min="1" step="1" inputmode="numeric" class="' + INPUT + '" value="' + esc(value) +
      '" aria-describedby="' + id + '-err"><span class="kd-muted">' + esc(S.months) + "</span></span></span>";
  }
  function warnHtml() {
    var m = Math.max(st.off, st.pr);
    return st.au < m ? alertBox("warning", S.warnTitle, esc(VI.fmt(S.warnBody, { a: st.au, m: m }))) : "";
  }
  function settingsCard() {
    return '<section class="kd-card kd-stack" aria-labelledby="rt-set-h"><h2 class="kd-section-title" style="margin:0" id="rt-set-h">' + esc(S.setTitle) + "</h2>" +
      '<form id="rt-form" class="ant-form ant-form-vertical ant-form-css-var kd-stack" novalidate>' +
        '<fieldset class="rt-axis"><legend>' + esc(S.axis1) + '</legend><div class="kd-grid-2">' +
          formItem("rt-off", S.official, monthsInput("rt-off", st.off), { required: true }) +
          formItem("rt-pr", S.practice, monthsInput("rt-pr", st.pr), { required: true }) + "</div></fieldset>" +
        '<fieldset class="rt-axis"><legend>' + esc(S.axis2) + "</legend>" +
          formItem("rt-au", S.audit, monthsInput("rt-au", st.au), { required: true }) + "</fieldset>" +
        '<div id="rt-warn" aria-live="polite">' + warnHtml() + "</div>" +
        '<div class="kd-row kd-row--end">' + btn(S.save, { kind: "primary", submit: true, attrs: ' id="rt-save"' }) + "</div>" +
      "</form></section>";
  }
  function purgeCard() {
    var head = '<section class="kd-card kd-stack" aria-labelledby="rt-purge-h"><h2 class="kd-section-title" style="margin:0" id="rt-purge-h">' + esc(S.purgeTitle) + "</h2>" +
      '<p class="kd-muted">' + KD.icon("info-circle") + " " + esc(S.purgeLead) + "</p>" +
      '<p class="kd-subtle">' + esc(VI.fmt(S.lastPurge, { at: KD.fmtTime("2026-12-05T08:00:00+07:00", "dd/MM/yyyy HH:mm"), by: "admin" })) + "</p>";
    if (st.demo === "khong-quyen-don") return head + alertBox("warning", S.noPurgeTitle) + "</section>";
    var none = st.demo === "khong-qua-han" || st.purgedDone;
    if (none) return head + emptyBox("check-circle", S.emptyScope, btn(S.emptyAction, { href: "audit.html" })) + "</section>";
    return head + '<h3 class="rt-scope-title">' + esc(VI.fmt(S.scopeTitle, { now: KD.fmtTime(NOW, "dd/MM/yyyy HH:mm") })) + "</h3>" + scopeHtml() +
      '<p class="kd-subtle">' + KD.icon("safety") + " " + esc(S.keepHint) + "</p>" +
      '<div class="kd-row kd-row--end">' + btn(S.run, { kind: "danger", icon: "clear", attrs: ' data-act="purge"' }) + "</div></section>";
  }
  function scopeHtml() {
    var cutOff1 = cutOff(saved.off), cutPr = cutOff(saved.pr), cutAu = cutOff(saved.au);
    return '<div class="kd-stack">' +
      "<strong>" + esc(VI.fmt(S.sAxis1Off, { cut: cutOff1 })) + "</strong>" +
      table([{ label: S.cMatch }, { label: S.cClosed, w: "140px" }, { label: S.cEvents, w: "100px" }, { label: S.cMedia, w: "110px" }], DUE_MATCHES.map(function (m) {
        return [esc(m.name), '<span class="kd-num">' + esc(KD.fmtTime(m.closedAt, "dd/MM/yyyy HH:mm")) + "</span>", '<span class="kd-num">' + m.events + "</span>", '<span class="kd-num">' + m.media + "</span>"];
      })) +
      '<div class="kd-row kd-row--between"><strong>' + esc(VI.fmt(S.sAxis1Pr, { cut: cutPr })) + '</strong><span class="kd-muted">' + esc(S.nothing) + "</span></div>" +
      '<div class="kd-row kd-row--between"><strong>' + esc(VI.fmt(S.sAxis2, { cut: cutAu })) + '</strong><span class="kd-num">' +
        esc(VI.fmt(S.auditRows, { n: DUE_AUDIT.n, from: KD.fmtTime(DUE_AUDIT.from, "dd/MM/yyyy"), to: KD.fmtTime(DUE_AUDIT.to, "dd/MM/yyyy") })) + "</span></div></div>";
  }
  function render() {
    if (st.demo === "loi") {
      main.innerHTML = '<div class="kd-card">' + emptyBox("close-circle", VI.empty.loadError, btn(VI.actions.retry, { kind: "primary", icon: "history", attrs: ' data-act="retry"' }), "err") + "</div>";
      return;
    }
    main.innerHTML = '<div class="rt-grid">' + settingsCard() + purgeCard() + "</div>";
  }

  function readNumber(id) {
    var raw = $("#" + id).value.trim(), n = Number(raw);
    var ok = raw !== "" && Math.floor(n) === n && n >= 1;
    fieldErr(id, ok ? "" : S.badNumber);
    return ok ? n : null;
  }
  main.addEventListener("input", function (e) {
    var map = { "rt-off": "off", "rt-pr": "pr", "rt-au": "au" }, k = map[e.target.id];
    if (!k) return;
    dirty = true;
    var n = readNumber(e.target.id);
    if (n != null) { st[k] = n; $("#rt-warn").innerHTML = warnHtml(); }
  });
  main.addEventListener("submit", function (e) {
    if (e.target.id !== "rt-form") return;
    e.preventDefault();
    var off = readNumber("rt-off"), pr = readNumber("rt-pr"), au = readNumber("rt-au");
    if (off == null || pr == null || au == null) { var bad = $("#rt-form .ant-input-status-error"); if (bad) bad.focus(); return; }
    KD.mockAsync({ btn: $("#rt-save"), loading: VI.toast.saving, error: VI.toast.saveFailed, success: S.saved }).then(function (ok) {
      if (!ok) return;
      saved = { off: off, pr: pr, au: au }; dirty = false; render();
    });
  });
  main.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "retry") { st.demo = "co-qua-han"; bar.set("co-qua-han", true); KD.mockAsync({ btn: b, loading: VI.toast.loading }).then(render); }
    if (b.dataset.act === "purge") doPurge(b);
  });
  function doPurge(b) {
    var body = document.createElement("div");
    body.innerHTML = "<p>" + esc(S.dlgBody) + "</p>" + '<ul class="rt-dlg-list">' +
      DUE_MATCHES.map(function (m) { return "<li>" + esc(VI.fmt(S.dlgItem, { name: m.name, e: m.events, m: m.media })) + "</li>"; }).join("") +
      "<li>" + esc(VI.fmt(S.sAxis2, { cut: cutOff(saved.au) })) + ": " + esc(VI.fmt(S.auditRows, { n: DUE_AUDIT.n, from: KD.fmtTime(DUE_AUDIT.from, "dd/MM/yyyy"), to: KD.fmtTime(DUE_AUDIT.to, "dd/MM/yyyy") })) + "</li></ul>";
    KD.confirm({ title: S.dlgTitle, body: body, okText: S.dlgOk, danger: true, width: 560 }).then(function (ok) {
      if (!ok) { KD.toast(S.cancelled, "info"); return; }
      KD.mockAsync({ btn: b, loading: S.purging, success: S.purged }).then(function (done) { if (done) { st.purgedDone = true; render(); } });
    });
  }

  var bar = KD.renderDemoBar({
    states: [{ id: "co-qua-han", label: S.states.due }, { id: "khong-qua-han", label: S.states.none }, { id: "khong-quyen-don", label: S.states.noPurge }, { id: "loi", label: S.states.error }],
    onChange: function (id) { st.demo = id; st.purgedDone = false; render(); }
  });
})();
