/* ============================================================================
   S-33 Nhập/xuất gói contest + danh sách người tham gia · S-34 Đánh dấu đã
   dùng + bản kê câu đã dùng (specs/003)
   - Tab trên URL: ?tab=xuat|nhap|danh-dau|ban-ke. Tab hiện theo PERMISSION của
     phiên, không theo tên vai (docs/permissions.md §5 điều 1, §6): Người ra đề
     giữ PERM-016 + PERM-017 ⇒ Xuất (phần đề của mình, FR-009) và Nhập (gói phần
     đề, FR-010); không có PERM-011/PERM-020 ⇒ không có Đánh dấu và Danh sách.
   - Gói kèm danh sách người tham gia LUÔN mã hoá, chìa không nằm trong gói;
     cụm mật khẩu khai lại MỖI lần xuất, không ghi nhớ, không gợi ý, không so
     với cụm cũ (FR-020, FR-021, FR-030). Chỉ người đã gán vào contest được
     xuất (FR-026); vai tuỳ biến đi kèm định nghĩa (FR-027).
   - Nhập: đọc được gói? → cụm mật khẩu + toàn vẹn → dựng contest nháp MỚI với
     TOÀN BỘ câu. Sai cụm hoặc gói bị sửa ⇒ từ chối toàn bộ, 0 bản ghi, thử lại
     không giới hạn (FR-006, FR-022, FR-029). Thiếu media không chặn (FR-006b).
     Trùng tên đăng nhập ⇒ hỏi đúng ba lựa chọn, không tự nối (FR-025).
   - Gói 0 câu bị chặn cả hai chiều (FR-031).
   - Đánh dấu đã dùng hàng loạt: một chiều, qua dialog, ghi nhật ký (FR-013→015).
   - Bản kê: xuất (id, thời điểm, trận); nhập = phép hợp, xem trước ba nhóm,
     chỉ nhóm 1 được áp, nhập lại không đổi thêm gì (FR-016→019).
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumb: "Nhập/xuất gói",
    tabs: { export: "Xuất gói", import: "Nhập gói", mark: "Đánh dấu đã dùng", list: "Danh sách câu đã dùng" },
    contest: "Contest",
    /* xuất */
    contentTitle: "Nội dung gói contest",
    cQuestions: "Câu hỏi", cVcnv: "Bộ Vượt chướng ngại vật", cMedia: "Ảnh, video, âm thanh", cRule: "Luật thi",
    kinds: "{kd} Khởi động · {tt} Tăng tốc · {vd} Về đích",
    ruleName: "Luật 2026",
    emptyPkg: "Gói không có câu hỏi nào",
    emptyPkgBody: "Gán ít nhất một câu rồi xuất lại.",
    emptyPkgAction: "Mở trình dựng contest",
    partTitle: "Danh sách người tham gia",
    partInclude: "Kèm danh sách người tham gia",
    partNone: "Contest chưa gán tài khoản nào.",
    customRoleNote: "vai tuỳ biến",
    pwTitle: "Mật khẩu đăng nhập sau khi nhập gói",
    pwNew: "Cấp mật khẩu mới và in phiếu", pwKeep: "Giữ mật khẩu hiện tại",
    pwAdminNote: "Tài khoản quản trị luôn được cấp mật khẩu mới.",
    pass: "Mật khẩu mở gói", pass2: "Nhập lại mật khẩu mở gói",
    passHint: "Danh sách trong gói được khoá bằng mật khẩu này. Gửi riêng cho người nhập gói — hệ thống không lưu lại.",
    passRequired: "Cần mật khẩu mở gói để khoá danh sách", passMismatch: "Hai lần nhập không khớp",
    exportBtn: "Xuất gói contest", exporting: "Đang đóng gói…", exported: "Đã xuất gói contest {name}",
    exportedParts: "Đã xuất gói contest {name} kèm danh sách người tham gia",
    setterTitle: "Gói phần đề của tôi", setterLead: "Gồm mọi câu bạn soạn, kèm media.",
    setterCount: "{n} câu — {kinds}", setterBtn: "Xuất gói phần đề",
    setterImpTitle: "Nhập gói phần đề", setterImpLead: "Câu trong gói được thêm vào kho đề; câu của người soạn khác không đổi.",
    setterImpBtn: "Nhập gói", setterImpDone: "Đã thêm {n} câu vào kho đề", setterImpOpen: "Mở kho đề",
    /* nhập */
    pickTitle: "Nhập gói contest", pickLabel: "File gói (.zip)", pickBtn: "Chọn file gói",
    pickLead: "Mỗi lần nhập tạo một contest nháp mới, không đụng contest đang có.",
    pickEmpty: "Chưa chọn file gói", picked: "Đã chọn: {file}",
    hasParts: "Gói này có danh sách người tham gia — nhập mật khẩu mở gói mà người xuất gói đã gửi cho bạn.",
    importBtn: "Nhập gói", mockHint: "Chỉ có trong mockup: gõ \"sai\" để xem từ chối.", importing: "Đang kiểm tra gói…",
    rejectedTitle: "Không nhập được gói — chưa có gì thay đổi",
    rejWrongPass: "Mật khẩu mở gói không đúng.",
    rejTampered: "File gói đã bị thay đổi sau khi xuất — nhờ người xuất gửi lại file.",
    rejUnreadable: "Không đọc được file gói — kiểm tra đúng file .zip xuất từ KnowledgeDome.",
    rejEmpty: "Gói không có câu hỏi nào.",
    okTitle: "Đã tạo contest nháp mới", okBody: "{name} — {n} câu hỏi, {acc} tài khoản.",
    openBuilder: "Mở contest nháp",
    missingTitle: "{n} câu thiếu file media", missingBody: "Vẫn nhập đủ câu; bổ sung media cho các câu dưới đây sau.",
    missingTag: "Thiếu media",
    accTitle: "Tài khoản đi kèm gói", accUser: "Tên đăng nhập", accName: "Họ tên", accRole: "Vai", accPw: "Mật khẩu",
    pwNewTag: "Mật khẩu mới — xem trên phiếu", pwKeptTag: "Giữ mật khẩu cũ",
    printSlips: "In phiếu tài khoản",
    slipTitle: "Phiếu tài khoản — {contest}", slipUser: "Tên đăng nhập", slipPw: "Mật khẩu tạm", slipRole: "Vai", slipNote: "Đổi mật khẩu sau lần đăng nhập đầu. Giữ phiếu này kín.",
    dupTitle: "Có tên đăng nhập trùng với tài khoản trên hệ thống này",
    dupLead: "Chọn cách xử lý cho từng tài khoản.",
    dupJoin: "Dùng tài khoản đang có", dupSuffix: "Tạo tài khoản mới tên {u}", dupSkip: "Bỏ qua tài khoản này",
    dupNeed: "Chọn cách xử lý cho mọi tài khoản trùng", dupDone: "Hoàn tất nhập",
    /* đánh dấu */
    markTitle: "Danh sách câu đã gán",
    mPrompt: "Câu hỏi", mKind: "Vòng", mUsed: "Trạng thái", used: "Đã dùng", unused: "Chưa dùng",
    selCount: "Đã chọn {n} câu", markBtn: "Đánh dấu đã dùng…", markNone: "Chọn ít nhất một câu chưa dùng",
    markTitleDlg: "Đánh dấu {n} câu đã dùng?", markBody: "{n} câu sẽ không còn được rút trong contest {contest}.\n\nKhông bỏ dấu được sau khi đánh dấu.",
    markOk: "Đánh dấu {n} câu đã dùng", marked: "Đã đánh dấu {n} câu đã dùng",
    selectAll: "Chọn mọi câu chưa dùng trên trang",
    /* bản kê */
    lExpTitle: "Xuất danh sách câu đã dùng",
    lExpCount: "{n} câu đã dùng", lExpBtn: "Xuất danh sách", lExpEmpty: "Contest chưa có câu nào đã dùng.",
    lImpTitle: "Nhập danh sách câu đã dùng vào",
    lFile: "File đã chọn: {file} — {n} câu", lPick: "Chọn file danh sách",
    g1: "Sẽ chuyển sang đã dùng", g2: "Đã ở trạng thái đã dùng", g3: "Không thuộc contest này",
    g2n: "Không đổi gì.", g3n: "Bỏ qua — không đổi gì.",
    gLabel: "Nhóm xem trước", lUsedAt: "Thời điểm dùng", lMatch: "Trận",
    applyBtn: "Đánh dấu theo danh sách…", applyTitle: "Đánh dấu đã dùng theo danh sách cho {contest}?", applyBody: "{n} câu sẽ chuyển sang đã dùng; các câu khác không đổi.\n\nKhông bỏ dấu được sau khi đánh dấu.",
    applyOk: "Đánh dấu {n} câu đã dùng", applied: "Đã đánh dấu {n} câu đã dùng", applyNothing: "Không còn câu nào cần đánh dấu — danh sách này đã được nhập",
    states: {
      idle: "Chưa chọn file", needPass: "Cần mật khẩu mở gói", ok: "Thành công", wrongPass: "Sai mật khẩu mở gói", tampered: "Gói bị sửa",
      unreadable: "Gói hỏng", empty: "Gói rỗng", missing: "Thiếu media", dup: "Trùng tên đăng nhập"
    }
  };

  /* Fixture: câu đã gán theo contest (admin-data chưa có), contest nháp rỗng, media theo vòng */
  var D0 = window.KD_ADMIN;
  function setIds(ids) { var r = []; D0.sets.filter(function (s) { return ids.indexOf(s.id) >= 0; }).forEach(function (s) { r = r.concat(s.questionIds); }); return r; }
  var CONTESTS = D0.contests.map(function (c) { return { id: c.id, name: c.name }; }).concat([{ id: "ct-03", name: "Vòng loại khối 10" }]);
  var ASSIGNED = { "ct-01": setIds(["set-01", "set-02", "set-03"]), "ct-02": setIds(["set-02"]), "ct-03": [] };
  var VCNV_SETS = { "ct-01": 1, "ct-02": 1, "ct-03": 0 };
  /* Cờ đã dùng là thuộc tính của contest: ct-01 theo KD_ADMIN, ct-02 fixture */
  var USED = { "ct-01": {}, "ct-02": { "VD-0003": 1 }, "ct-03": {} };
  D0.questions.forEach(function (q) { if (q.used) USED["ct-01"][q.id] = 1; });
  var USED_AT = { "VD-0003": ["2026-11-15T14:20:00+07:00", "m-04"] };
  /* Người đã gán vào contest (tài khoản HỆ THỐNG không tính là gán vào contest) */
  var PARTICIPANTS = {
    "ct-01": [["admin.tuan3", "Lê Hoàng Phúc", "Quản trị", true], ["admin.phu", "Cao Ngọc Trâm", "Admin phụ tuần 3", false, true], ["mc.thuy", "Đỗ Thanh Thuỷ", "MC"],
      ["ts.an", "Vũ Bình An", "Thí sinh"], ["ts.chi", "Hoàng Mai Chi", "Thí sinh"], ["ts.duc", "Ngô Minh Đức", "Thí sinh"], ["ts.giang", "Bùi Hương Giang", "Thí sinh"]],
    "ct-02": [["mc.thuy", "Đỗ Thanh Thuỷ", "MC"], ["vh.long", "Trịnh Hải Long", "Vận hành (không đổi kết quả)", false, true]],
    "ct-03": []
  };
  /* Kết quả nhập (fixture) */
  var IMPORT_FILE = "olympia-tuan3-thang12.zip";
  var MISSING = ["TT-0003", "TT-0002"];
  var DUPS = ["mc.thuy", "ts.an"];
  /* Bản kê nhập vào ct-01 (từ bản portable) */
  var LIST_FILE = "cau-da-dung-ngoai-tuyen-0612.xlsx";
  var LIST_ITEMS = [
    ["KD-0005", "2026-12-06T09:12:00+07:00", "Bản cài ngoại tuyến · trận 1"], ["KD-0006", "2026-12-06T09:14:30+07:00", "Bản cài ngoại tuyến · trận 1"],
    ["KD-0011", "2026-12-06T09:20:10+07:00", "Bản cài ngoại tuyến · trận 1"], ["KD-0012", "2026-12-06T09:22:40+07:00", "Bản cài ngoại tuyến · trận 1"],
    ["KD-0001", "2026-12-06T09:05:00+07:00", "Bản cài ngoại tuyến · trận 1"], ["TT-0002", "2026-12-06T09:40:00+07:00", "Bản cài ngoại tuyến · trận 1"],
    ["KD-0020", "2026-12-06T09:25:00+07:00", "Bản cài ngoại tuyến · trận 1"], ["VD-0015", "2026-12-06T09:51:00+07:00", "Bản cài ngoại tuyến · trận 1"]
  ];

  /* Renderer dùng chung: assets/admin-ui.js (KD_UI) */
  var esc = KD.esc, D = window.KD_ADMIN;
  var U = window.KD_UI;
  var $ = U.$, BTN = U.BTN, INPUT = U.INPUT, btn = U.btn, tag = U.tag, status = U.status, emptyBox = U.emptyBox, alertBox = U.alertBox, table = U.table, pager = U.pager, segmented = U.segmented, tabs = U.tabs, checkbox = U.checkbox, radio = U.radio, formItem = U.formItem, fieldErr = U.fieldErr, setUrl = U.setUrl;

  /* ---------------- trạng thái ---------------- */
  var role = KD.param("role") === "setter" ? "setter" : "admin";
  /* Túi permission của hai vai seed (docs/permissions.md §6). Mockup không có bảng vai nên
     dựng túi tại đây; mọi cửa bên dưới chỉ hỏi permission, không hỏi tên vai (QĐ-094).
     "contestScope" = có phép cấp ở phạm vi CONTEST — vai Người ra đề chỉ gán ở HỆ THỐNG,
     nên không có contest nào để xuất trọn gói; chỉ xuất được phần đề của mình. */
  var PERMS = {
    admin: ["package.export", "package.import", "participants.export", "participants.import", "question.markUsed.bulk", "results.export", "contestScope"],
    setter: ["package.export", "package.import"]
  }[role];
  function can(p) { return PERMS.indexOf(p) >= 0; }
  var TAB_PERM = { xuat: ["package.export"], nhap: ["package.import"], "danh-dau": ["question.markUsed.bulk"], "ban-ke": ["results.export", "question.markUsed.bulk"] };
  var TABS = ["xuat", "nhap", "danh-dau", "ban-ke"].filter(function (t) { return TAB_PERM[t].some(can); });
  var roleQ = role === "setter" ? "role=setter&" : "";
  var SETTER_IMPORT = { file: "phan-de-nguoi-soan-b.zip", n: 6 };
  var st = {
    tab: TABS.indexOf(KD.param("tab")) >= 0 ? KD.param("tab") : TABS[0],
    contest: "ct-01", parts: false, pw: "new", imp: "chua-chon", dupChoice: {}, page: 1, sel: {}, group: "g1", listApplied: false
  };
  /* tab trên URL không có quyền ⇒ URL theo tab đang hiện */
  if (KD.param("tab") && KD.param("tab") !== st.tab) setUrl("package.html?" + roleQ + "tab=" + st.tab);
  var dirty = false;
  KD.guardLeave({ isDirty: function () { return dirty; }, backHref: role === "setter" ? "dashboard.html?role=setter" : "dashboard.html", onDiscard: function () { dirty = false; } });

  KD.renderShell({ active: "package", role: role, breadcrumb: [{ label: S.crumb }], backHref: role === "setter" ? "dashboard.html?role=setter" : "dashboard.html" });
  var main = $("#kd-main");
  var importBar = null;

  function contestName(id) { return CONTESTS.filter(function (c) { return c.id === id; })[0].name; }
  function contestSelect(id, list) {
    return '<select id="' + id + '" class="' + INPUT + '">' + (list || CONTESTS).map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === st.contest ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("") + "</select>";
  }
  function kindsOf(ids) {
    var k = { KD: 0, TT: 0, VD: 0 };
    ids.forEach(function (id) { var p = id.slice(0, 2); if (k[p] != null) k[p]++; });
    return VI.fmt(S.kinds, { kd: k.KD, tt: k.TT, vd: k.VD });
  }
  function mediaCount(ids) { return ids.filter(function (id) { var q = D.questionById(id); return q && q.media; }).length; }

  /* ======== Xuất (S-33) ======== */
  function renderExport() {
    if (!can("contestScope")) {
      var mine = D.questions.filter(function (q) { return q.authorId === "u-03" && !q.softDeleted; }).map(function (q) { return q.id; });
      return '<section class="kd-card kd-stack pk-narrow"><h2 class="kd-section-title" style="margin:0">' + esc(S.setterTitle) + '</h2><p class="kd-muted">' + esc(S.setterLead) + "</p>" +
        "<strong>" + esc(VI.fmt(S.setterCount, { n: mine.length, kinds: kindsOf(mine) })) + "</strong>" +
        '<div class="kd-row">' + btn(S.setterBtn, { kind: "primary", icon: "export", attrs: ' data-act="export-setter"' }) + "</div></section>";
    }
    var ids = ASSIGNED[st.contest], none = !ids.length;
    var people = PARTICIPANTS[st.contest];
    var content = '<section class="kd-card kd-stack"><h2 class="kd-section-title" style="margin:0">' + esc(S.contentTitle) + "</h2>" +
      formItem("pk-contest", S.contest, contestSelect("pk-contest")) +
            (none ? alertBox("error", S.emptyPkg, esc(S.emptyPkgBody) + " " + '<a href="contest-builder.html">' + esc(S.emptyPkgAction) + "</a>") :
        '<dl class="pk-facts"><dt>' + esc(S.cQuestions) + "</dt><dd>" + ids.length + ' <span class="kd-subtle">(' + esc(kindsOf(ids)) + ")</span></dd>" +
        "<dt>" + esc(S.cVcnv) + "</dt><dd>" + VCNV_SETS[st.contest] + "</dd><dt>" + esc(S.cMedia) + "</dt><dd>" + mediaCount(ids) + "</dd>" +
        "<dt>" + esc(S.cRule) + "</dt><dd>" + esc(S.ruleName) + "</dd></dl>") +
      "</section>";
    var partsBody = "";
    if (st.parts) {
      partsBody = (people.length ? '<ul class="pk-people">' + people.map(function (p) {
        return '<li><span class="kd-mono">' + esc(p[0]) + "</span><span>" + esc(p[1]) + "</span>" + tag(p[2], p[4] ? "purple" : "processing") +
          (p[4] ? '<span class="kd-subtle">' + esc(S.customRoleNote) + "</span>" : "") + "</li>";
      }).join("") + "</ul>" : '<p class="kd-muted">' + esc(S.partNone) + "</p>") +
        '<fieldset class="pk-fieldset"><legend>' + esc(S.pwTitle) + '</legend><div class="ant-radio-group ant-radio-group-outline ant-radio-css-var pk-radios" role="radiogroup" aria-label="' + esc(S.pwTitle) + '">' +
          radio("pk-pw", "new", esc(S.pwNew), st.pw === "new") + radio("pk-pw", "keep", esc(S.pwKeep), st.pw === "keep") + "</div>" +
          '<p class="kd-subtle">' + KD.icon("lock") + " " + esc(S.pwAdminNote) + "</p></fieldset>" +
        '<div class="kd-grid-2">' +
          formItem("pk-pass", S.pass, '<input id="pk-pass" type="password" autocomplete="new-password" class="' + INPUT + '" aria-describedby="pk-pass-err">', { required: true }) +
          formItem("pk-pass2", S.pass2, '<input id="pk-pass2" type="password" autocomplete="new-password" class="' + INPUT + '" aria-describedby="pk-pass2-err">', { required: true }) +
          '<p class="kd-subtle kd-span-2">' + esc(S.passHint) + "</p></div>";
    }
    var parts = '<section class="kd-card kd-stack"><h2 class="kd-section-title" style="margin:0">' + esc(S.partTitle) + "</h2>" +
      checkbox("pk-parts", "1", esc(S.partInclude), st.parts) + partsBody + "</section>";
    return '<div class="pk-grid">' + content + (can("participants.export") ? parts : "") + '</div><div class="kd-row kd-row--end pk-actions">' +
      btn(S.exportBtn, { kind: "primary", icon: "export", attrs: ' data-act="export"' }) + "</div>";
  }
  function doExport(b) {
    var name = contestName(st.contest);
    if (!ASSIGNED[st.contest].length) { KD.toast(S.emptyPkg, "error"); return; }
    if (st.parts) {
      var p1 = $("#pk-pass").value, p2 = $("#pk-pass2").value; /* cụm mật khẩu không trim: là chìa mã hoá */
      fieldErr("pk-pass", p1 ? "" : S.passRequired);
      fieldErr("pk-pass2", p1 && p2 !== p1 ? S.passMismatch : "");
      if (!p1 || p1 !== p2) { (p1 ? $("#pk-pass2") : $("#pk-pass")).focus(); return; }
    }
    KD.mockAsync({ btn: b, loading: S.exporting, success: VI.fmt(st.parts ? S.exportedParts : S.exported, { name: name }) }).then(function (ok) {
      if (!ok) return;
      dirty = false;
      if (st.parts) { $("#pk-pass").value = ""; $("#pk-pass2").value = ""; } /* không giữ cụm sau khi xuất */
    });
  }

  /* ======== Nhập (S-33) ======== */
  function renderImport() {
    if (!can("contestScope")) return renderSetterImport();
    var s = st.imp, body = "";
    var head = '<section class="kd-card kd-stack pk-narrow"><h2 class="kd-section-title" style="margin:0">' + esc(S.pickTitle) + '</h2><p class="kd-muted">' + esc(S.pickLead) + "</p>" +
      formItem("pk-file", S.pickLabel, '<div class="kd-row"><input id="pk-file" type="file" accept=".zip" class="kd-sr-only">' +
        '<label for="pk-file" class="' + BTN.normal + '"><span class="ant-btn-icon">' + KD.icon("folder-open") + "</span><span>" + esc(S.pickBtn) + "</span></label>" +
        '<span class="kd-muted">' + esc(s === "chua-chon" ? S.pickEmpty : VI.fmt(S.picked, { file: IMPORT_FILE })) + "</span></div>");
    if (s === "chua-chon") return head + "</section>";   /* dòng «Chưa chọn file gói» cạnh nút đã nói */
    var passForm = alertBox("info", S.hasParts) +
      formItem("pk-ipass", S.pass, '<input id="pk-ipass" type="password" autocomplete="off" class="' + INPUT + '" aria-describedby="pk-ipass-err">', { required: true, hint: S.mockHint }) +
      '<div class="kd-row">' + btn(S.importBtn, { kind: "primary", icon: "import", attrs: ' data-act="import"' }) + "</div>";
    var rej = { "sai-cum-mat-khau": S.rejWrongPass, "goi-bi-sua": S.rejTampered, "goi-hong": S.rejUnreadable, "goi-rong": S.rejEmpty }[s];
    if (s === "can-mat-khau") body = passForm;
    else if (rej) body = alertBox("error", S.rejectedTitle, esc(rej)) + (s === "goi-hong" || s === "goi-rong" ? "" : passForm);
    else if (s === "trung-ten") body = renderDup();
    else body = renderImported(s === "thieu-media");
    return head + body + "</section>";
  }
  /* Gói phần đề (FR-010): chỉ thêm câu vào kho, không dựng contest và không mang tài khoản */
  function renderSetterImport() {
    var done = st.imp === "thanh-cong";
    return '<section class="kd-card kd-stack pk-narrow"><h2 class="kd-section-title" style="margin:0">' + esc(S.setterImpTitle) + '</h2><p class="kd-muted">' + esc(S.setterImpLead) + "</p>" +
      formItem("pk-file", S.pickLabel, '<div class="kd-row"><input id="pk-file" type="file" accept=".zip" class="kd-sr-only">' +
        '<label for="pk-file" class="' + BTN.normal + '"><span class="ant-btn-icon">' + KD.icon("folder-open") + "</span><span>" + esc(S.pickBtn) + "</span></label>" +
        '<span class="kd-muted">' + esc(st.imp === "chua-chon" ? S.pickEmpty : VI.fmt(S.picked, { file: SETTER_IMPORT.file })) + "</span></div>") +
      (done ? alertBox("success", VI.fmt(S.setterImpDone, { n: SETTER_IMPORT.n }), '<a href="bank.html?role=setter">' + esc(S.setterImpOpen) + "</a>")
        : st.imp !== "chua-chon" ? '<div class="kd-row">' + btn(S.setterImpBtn, { kind: "primary", icon: "import", attrs: ' data-act="import-setter"' }) + "</div>" : "") +
      "</section>";
  }
  function renderDup() {
    return alertBox("warning", S.dupTitle, esc(S.dupLead)) + '<div class="kd-stack">' + DUPS.map(function (u) {
      var c = st.dupChoice[u];
      return '<fieldset class="pk-fieldset" id="pk-dup-' + esc(u) + '"><legend class="kd-mono">' + esc(u) + '</legend><div class="pk-radios" role="radiogroup" aria-label="' + esc(u) + '">' +
        radio("pk-dup-" + u, "join", esc(S.dupJoin), c === "join") + radio("pk-dup-" + u, "suffix", esc(VI.fmt(S.dupSuffix, { u: u + ".2" })), c === "suffix") +
        radio("pk-dup-" + u, "skip", esc(S.dupSkip), c === "skip") + "</div></fieldset>";
    }).join("") + '<p class="ant-form-item-explain-error" id="pk-dup-err" role="alert" hidden>' + esc(S.dupNeed) + "</p>" +
      '<div class="kd-row">' + btn(S.dupDone, { kind: "primary", icon: "import", attrs: ' data-act="dup-done"' }) + "</div></div>";
  }
  function importedAccounts() {
    return PARTICIPANTS["ct-01"].filter(function (p) { return st.dupChoice[p[0]] !== "skip"; }).map(function (p) {
      var name = st.dupChoice[p[0]] === "suffix" ? p[0] + ".2" : p[0];
      var fresh = p[3] || st.pw === "new" || st.dupChoice[p[0]] === "suffix";
      return { u: name, n: p[1], r: p[2], fresh: fresh, joined: st.dupChoice[p[0]] === "join" };
    });
  }
  function renderImported(missing) {
    var ids = ASSIGNED["ct-01"], acc = importedAccounts();
    var draft = contestName("ct-01") + " (nhập " + KD.fmtTime(new Date(), "dd/MM/yyyy HH:mm") + ")";
    var html = alertBox("success", S.okTitle, esc(VI.fmt(S.okBody, { name: draft, n: ids.length, acc: acc.length })) + ' <a href="contest-builder.html">' + esc(S.openBuilder) + "</a>");
    if (missing) {
      html += alertBox("warning", VI.fmt(S.missingTitle, { n: MISSING.length }), esc(S.missingBody)) + '<ul class="pk-missing">' + MISSING.map(function (id) {
        var q = D.questionById(id);
        return "<li>" + esc(KD.mdPlain(q.prompt)) + ' <span class="kd-pill" data-tone="warn">' + KD.icon("warning") + esc(S.missingTag) + "</span></li>";
      }).join("") + "</ul>";
    }
    html += '<h3 class="kd-section-title" style="margin:0">' + esc(S.accTitle) + "</h3>" +
      table([{ label: S.accUser }, { label: S.accName }, { label: S.accRole, w: "28%" }, { label: S.accPw, w: "28%" }], acc.map(function (a) {
        return ['<span class="kd-mono">' + esc(a.u) + "</span>", esc(a.n), esc(a.r), a.fresh ? status("info", "lock", S.pwNewTag) : status("", "unlock", S.pwKeptTag)];
      })) +
      '<div class="kd-row">' + btn(S.printSlips, { icon: "profile", attrs: ' data-act="print-slips"' }) + "</div>" + renderSlips(acc.filter(function (a) { return a.fresh; }));
    return html;
  }
  /* Phiếu tài khoản in được — chỉ hiện khi in */
  function renderSlips(acc) {
    var seed = 7;
    function pw() { seed = (seed * 9301 + 49297) % 233280; return "kd-" + (seed % 9000 + 1000) + "-" + "abcdefghjkmnpqrstuvwxyz"[seed % 23] + "abcdefghjkmnpqrstuvwxyz"[(seed >> 3) % 23]; }
    return '<div class="pk-slips" aria-hidden="true">' + acc.map(function (a) {
      return '<div class="pk-slip"><strong>' + esc(VI.fmt(S.slipTitle, { contest: contestName("ct-01") })) + "</strong>" +
        "<dl><dt>" + esc(S.slipUser) + '</dt><dd class="kd-mono">' + esc(a.u) + "</dd><dt>" + esc(S.slipPw) + '</dt><dd class="kd-mono">' + esc(pw()) + "</dd>" +
        "<dt>" + esc(S.slipRole) + "</dt><dd>" + esc(a.r) + "</dd></dl><small>" + esc(S.slipNote) + "</small></div>";
    }).join("") + "</div>";
  }

  /* ======== Đánh dấu đã dùng (S-34) ======== */
  var PAGE = 10;
  function markContests() { return CONTESTS.filter(function (c) { return ASSIGNED[c.id].length; }); }
  function renderMark() {
    if (!ASSIGNED[st.contest].length) st.contest = "ct-01";
    var ids = ASSIGNED[st.contest], used = USED[st.contest];
    var pages = Math.max(1, Math.ceil(ids.length / PAGE));
    if (st.page > pages) st.page = pages;
    var slice = ids.slice((st.page - 1) * PAGE, st.page * PAGE);
    var n = Object.keys(st.sel).length;
    var rows = slice.map(function (id) {
      var q = D.questionById(id), u = !!used[id];
      return [checkbox("pk-sel", id, '<span class="kd-sr-only">' + esc(KD.mdPlain(q.prompt)) + "</span>", u || !!st.sel[id], u),
        '<span class="kd-ellipsis" style="display:block" title="' + esc(KD.mdPlain(q.prompt)) + '">' + esc(KD.mdPlain(q.prompt)) + "</span>",
        esc(VI.rounds[{ KD: "khoi-dong", TT: "tang-toc", VD: "ve-dich" }[q.kind]]),
        u ? status("info", "check-circle", S.used) : '<span class="kd-status" title="' + esc(S.unused) + '">' + KD.icon("clock-circle", { label: S.unused }) + "</span>"];   /* chưa dùng là mặc định ⇒ chỉ icon có nhãn */
    });
    return '<section class="kd-card"><div class="kd-toolbar">' + formItem("pk-contest", S.contest, contestSelect("pk-contest", markContests())) +
      '<div class="kd-toolbar__actions"><span class="kd-muted" aria-live="polite">' + esc(VI.fmt(S.selCount, { n: n })) + "</span>" +
      btn(S.markBtn, { kind: "primary", icon: "check", attrs: ' data-act="mark"' }) + "</div></div>" +
      table([{ label: S.selectAll, html: btn(S.selectAll, { kind: "text", sm: true, icon: "check", attrs: ' data-act="sel-page"' }), w: "56px" }, { label: S.mPrompt },
        { label: S.mKind, w: "120px", cls: "kd-col-optional-md" }, { label: S.mUsed, w: "130px" }], rows) +
      pager(st.page, PAGE, ids.length) + "</section>";
  }
  function doMark() {
    var ids = Object.keys(st.sel), name = contestName(st.contest);
    if (!ids.length) { KD.toast(S.markNone, "info"); return; }
    KD.confirm({ title: VI.fmt(S.markTitleDlg, { n: ids.length }), body: VI.fmt(S.markBody, { n: ids.length, contest: name }), okText: VI.fmt(S.markOk, { n: ids.length }), danger: true })
      .then(function (ok) {
        if (!ok) return;
        KD.mockAsync({ loading: VI.toast.processing, success: VI.fmt(S.marked, { n: ids.length }) }).then(function (done) {
          if (!done) return;
          ids.forEach(function (id) { USED[st.contest][id] = 1; });
          st.sel = {}; render();
        });
      });
  }

  /* ======== Bản kê (S-34) ======== */
  function listGroups() {
    var assigned = ASSIGNED["ct-01"], used = USED["ct-01"], g = { g1: [], g2: [], g3: [] };
    LIST_ITEMS.forEach(function (it) { g[assigned.indexOf(it[0]) < 0 ? "g3" : used[it[0]] ? "g2" : "g1"].push(it); });
    return g;
  }
  function renderList() {
    if (!ASSIGNED[st.contest].length) st.contest = "ct-01";
    var usedIds = ASSIGNED[st.contest].filter(function (id) { return USED[st.contest][id]; });
    var exp = '<section class="kd-card kd-stack"><h2 class="kd-section-title" style="margin:0">' + esc(S.lExpTitle) + "</h2>" +
      formItem("pk-contest", S.contest, contestSelect("pk-contest", markContests())) +
      (usedIds.length ? "<strong>" + esc(VI.fmt(S.lExpCount, { n: usedIds.length })) + "</strong>" : '<p class="kd-muted">' + esc(S.lExpEmpty) + "</p>") +
      '<div class="kd-row">' + btn(S.lExpBtn, { kind: "primary", icon: "export", attrs: ' data-act="list-export"' }) + "</div></section>";
    var g = listGroups();
    var cur = g[st.group];
    var note = { g2: S.g2n, g3: S.g3n }[st.group];
    var imp = '<section class="kd-card kd-stack"><h2 class="kd-section-title" style="margin:0">' + esc(S.lImpTitle) + " " + esc(contestName("ct-01")) + "</h2>" +
      '<span class="kd-row"><span class="kd-muted">' + KD.icon("folder-open") + " " + esc(VI.fmt(S.lFile, { file: LIST_FILE, n: LIST_ITEMS.length })) + "</span></span>" +
      segmented("pk-group", [{ id: "g1", label: S.g1 + " (" + g.g1.length + ")" }, { id: "g2", label: S.g2 + " (" + g.g2.length + ")" }, { id: "g3", label: S.g3 + " (" + g.g3.length + ")" }], st.group, S.gLabel) +
      (note ? '<p class="kd-subtle">' + esc(note) + "</p>" : "") +
      table([{ label: S.mPrompt }, { label: S.lUsedAt, w: "130px", cls: "kd-col-optional" }, { label: S.lMatch, w: "28%", cls: "kd-col-optional-md" }], cur.map(function (it) {
        /* Câu không có trong kho này (nhóm 3) không tra được đề ⇒ đành hiện mã trong file */
        var q = D.questionById(it[0]);
        return [q ? esc(KD.mdPlain(q.prompt)) : '<span class="kd-subtle">' + esc(it[0]) + "</span>", '<span class="kd-num">' + esc(KD.fmtTime(it[1], "dd/MM/yyyy HH:mm")) + "</span>", esc(it[2])];
      }), emptyBox("check-circle", VI.empty.noData, "")) +
      '<div class="kd-row">' + btn(S.applyBtn, { kind: "primary", icon: "import", attrs: ' data-act="list-apply"' }) + "</div></section>";
    return '<div class="pk-grid">' + (can("results.export") ? exp : "") + (can("question.markUsed.bulk") ? imp : "") + "</div>";
  }
  function doApply() {
    var g1 = listGroups().g1, name = contestName("ct-01");
    if (!g1.length) { KD.toast(S.applyNothing, "info"); return; } /* idempotent: lần nhập sau không đổi gì */
    KD.confirm({ title: VI.fmt(S.applyTitle, { contest: name }), body: VI.fmt(S.applyBody, { n: g1.length }), okText: VI.fmt(S.applyOk, { n: g1.length }), danger: true })
      .then(function (ok) {
        if (!ok) return;
        KD.mockAsync({ loading: VI.toast.processing, success: VI.fmt(S.applied, { n: g1.length }) }).then(function (done) {
          if (!done) return;
          g1.forEach(function (it) { USED["ct-01"][it[0]] = 1; });
          render();
        });
      });
  }

  /* ======== Khung ======== */
  function render() {
    var LABEL = { xuat: S.tabs.export, nhap: S.tabs.import, "danh-dau": S.tabs.mark, "ban-ke": S.tabs.list };
    var t = TABS.length < 2 ? "" : tabs(TABS.map(function (id) { return { id: id, label: LABEL[id] }; }),
      st.tab, function (id) { return "package.html?" + roleQ + "tab=" + id; }, S.crumb);
    var body = st.tab === "nhap" ? renderImport() : st.tab === "danh-dau" ? renderMark() : st.tab === "ban-ke" ? renderList() : renderExport();
    main.innerHTML = t + '<div role="tabpanel">' + body + "</div>";
    if (importBar) importBar.el.hidden = st.tab !== "nhap";
  }

  main.addEventListener("click", function (e) {
    var ta = e.target.closest("a[data-tab]");
    if (ta) {
      e.preventDefault();
      var go = function () { dirty = false; st.tab = ta.dataset.tab; st.page = 1; st.sel = {}; setUrl("package.html?" + roleQ + "tab=" + st.tab); render(); };
      if (!dirty) go(); else KD.confirm({ title: VI.confirm.unsavedTitle, body: VI.confirm.unsavedBody, okText: VI.confirm.unsavedOk, danger: true }).then(function (ok) { if (ok) go(); });
      return;
    }
    var pg = e.target.closest("[data-page]");
    if (pg && !pg.disabled) { st.page = +pg.dataset.page; render(); return; }
    var b = e.target.closest("[data-act]");
    if (!b) return;
    switch (b.dataset.act) {
      case "export": doExport(b); break;
      case "import-setter":
        KD.mockAsync({ btn: b, loading: S.importing, success: VI.fmt(S.setterImpDone, { n: SETTER_IMPORT.n }) }).then(function (ok) { if (ok) { st.imp = "thanh-cong"; render(); } });
        break;
      case "export-setter": KD.mockAsync({ btn: b, loading: S.exporting, success: S.setterBtn + " — " + VI.toast.done }); break;
      case "import": {
        var p = $("#pk-ipass").value;
        fieldErr("pk-ipass", p ? "" : S.passRequired);
        if (!p) { $("#pk-ipass").focus(); return; }
        var wrong = p === "sai";
        KD.mockAsync({ btn: b, loading: S.importing, fail: wrong, error: S.rejectedTitle, success: S.okTitle }).then(function () {
          setImp(wrong ? "sai-cum-mat-khau" : "thanh-cong");
        });
        break;
      }
      case "dup-done": {
        var missing = DUPS.filter(function (u) { return !st.dupChoice[u]; });
        $("#pk-dup-err").hidden = !missing.length;
        if (missing.length) { var r = $("#pk-dup-" + missing[0] + " input"); if (r) r.focus(); return; }
        KD.mockAsync({ btn: b, loading: S.importing, success: S.okTitle }).then(function (ok) { if (ok) setImp("thanh-cong", true); });
        break;
      }
      case "print-slips":
        document.body.classList.add("pk-printing-slips");
        setTimeout(function () { window.print(); document.body.classList.remove("pk-printing-slips"); }, 50);
        break;
      case "mark": doMark(); break;
      case "sel-page":
        ASSIGNED[st.contest].slice((st.page - 1) * PAGE, st.page * PAGE).forEach(function (id) { if (!USED[st.contest][id]) st.sel[id] = 1; });
        render(); break;
      case "list-export": KD.mockAsync({ btn: b, loading: S.exporting, success: S.lExpBtn + " — " + VI.toast.done }); break;
      case "list-apply": doApply(); break;
    }
  });
  main.addEventListener("keydown", function (e) {
    var pg = e.target.closest("a[data-page]");
    if (pg && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pg.click(); }
  });
  main.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "pk-contest") { st.contest = t.value; st.page = 1; st.sel = {}; render(); return; }
    if (t.name === "pk-parts") { st.parts = t.checked; render(); return; }
    if (t.name === "pk-pw") { st.pw = t.value; dirty = true; render(); return; }
    if (t.name === "pk-sel") { if (t.checked) st.sel[t.value] = 1; else delete st.sel[t.value]; render(); return; }
    if (t.name === "pk-group") { st.group = t.value; render(); return; }
    if (t.name && t.name.indexOf("pk-dup-") === 0) { st.dupChoice[t.name.slice(7)] = t.value; render(); return; }
    if (t.id === "pk-file") { if (t.files && t.files.length) setImp("can-mat-khau"); }
  });
  main.addEventListener("input", function (e) {
    if (e.target.id === "pk-pass" || e.target.id === "pk-pass2") { dirty = !!e.target.value; fieldErr(e.target.id, ""); }
    if (e.target.id === "pk-ipass") fieldErr("pk-ipass", "");
  });

  function setImp(id, keepChoices) { st.imp = id; if (!keepChoices) st.dupChoice = {}; if (importBar) importBar.set(id, true); render(); }

  if (can("contestScope")) {   /* thanh demo chỉ mô phỏng các ca của gói contest trọn gói */
    var IS = S.states;
    importBar = KD.renderDemoBar({
      states: [{ id: "chua-chon", label: IS.idle }, { id: "can-mat-khau", label: IS.needPass }, { id: "thanh-cong", label: IS.ok }, { id: "sai-cum-mat-khau", label: IS.wrongPass },
        { id: "goi-bi-sua", label: IS.tampered }, { id: "goi-hong", label: IS.unreadable }, { id: "goi-rong", label: IS.empty }, { id: "thieu-media", label: IS.missing }, { id: "trung-ten", label: IS.dup }],
      current: KD.param("state") || "chua-chon",
      onChange: function (id) { st.imp = id; st.dupChoice = {}; render(); }
    });
  }
  render();
})();
