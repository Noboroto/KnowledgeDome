/* ============================================================================
   S-31 Tài khoản và quyền (specs/001 US-003, US-005; docs/permissions.md)
   - Mỗi tài khoản ĐÚNG MỘT vai, gán được ở NHIỀU phạm vi (FR-010, FR-012);
     mỗi phép gán mang một phạm vi HỆ THỐNG hoặc đúng một CONTEST (FR-028).
   - Permission chỉ tới người dùng QUA VAI (FR-027) ⇒ màn này không có đường
     cấp permission thẳng cho tài khoản.
   - Bảy thao tác phá huỷ là bảy permission đứng riêng (FR-024) ⇒ hiển thị
     thành khối riêng, tích từng mục.
   - FR-030/FR-032: trận chưa đóng sổ khoá thu hồi phép gán, vô hiệu hoá tài
     khoản, gỡ permission của tập được bảo vệ (phiên giữ quyền, admin có thể
     giành, MC). Thao tác bị khoá hiện dạng KHÔNG DÙNG ĐƯỢC kèm lý do.
     FR-030b: tài khoản thí sinh vẫn thu hồi/vô hiệu hoá được.
   - Cấp thêm quyền luôn đi được và có hiệu lực ngay (FR-031).
   - Vai dựng sẵn không sửa; muốn bộ quyền khác thì tạo vai tuỳ biến (PERM-013).
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumb: "Tài khoản và quyền",
    tabs: { accounts: "Tài khoản", roles: "Vai và quyền" },
    states: { data: "Có dữ liệu", empty: "Rỗng", error: "Lỗi đọc" },
    searchPh: "Tìm theo tên đăng nhập hoặc họ tên", searchLabel: "Tìm tài khoản",
    roleFilter: "Lọc theo vai", all: "Tất cả", custom: "Tuỳ biến",
    create: "Tạo tài khoản",
    cAccount: "Tài khoản", cRole: "Vai", cScopes: "Phạm vi", cStatus: "Trạng thái", cLogin: "Đăng nhập cuối", cActions: "Thao tác",
    active: "Đang hoạt động", inactive: "Đã vô hiệu hoá", never: "Chưa đăng nhập",
    system: "Toàn hệ thống", contestScope: "{name}",
    assign: "Gán phạm vi…", disable: "Vô hiệu hoá…", enable: "Kích hoạt lại",
    revokeAria: "Thu hồi phạm vi {scope}",
    locked: "Đang trong trận: {match} chưa kết thúc", lockedShort: "Đang trong trận",
    lockedTip: "Chưa đổi được tới khi trận kết thúc",
    assignTitle: "Gán phạm vi cho {user}",
    assignBody: "Có hiệu lực ngay, kể cả khi trận đang chạy.",
    assignLabel: "Phạm vi", assignOk: "Gán phạm vi", assignNone: "Vai {role} không còn phạm vi nào để gán thêm.",
    assigned: "Đã gán phạm vi",
    revokeTitle: "Thu hồi phạm vi {scope}?",
    revokeBody: "{user} mất mọi quyền của vai {role} ở phạm vi này ngay lập tức, kể cả phiên đang mở.",
    revokeContestantBody: "Trận đang chạy vẫn tiếp tục, điểm của ghế không đổi. Muốn dừng ghế thì vô hiệu hoá ghế ở bàn điều khiển.",
    revokeOk: "Thu hồi phạm vi", revoked: "Đã thu hồi phạm vi",
    disableTitle: "Vô hiệu hoá tài khoản {user}?",
    disableBody: "Tài khoản không đăng nhập được nữa và mọi phiên đang mở bị cắt. Kích hoạt lại được sau.",
    disableOk: "Vô hiệu hoá tài khoản", disabled: "Đã vô hiệu hoá tài khoản", enabled: "Đã kích hoạt lại tài khoản",
    emptyAccounts: "Chưa có tài khoản nào ngoài tài khoản quản trị đầu tiên", noMatch: "Không có tài khoản khớp bộ lọc",
    /* form tạo tài khoản */
    formTitle: "Tạo tài khoản", fUser: "Tên đăng nhập", fName: "Họ tên", fRole: "Vai", fScope: "Phạm vi", fPass: "Mật khẩu ban đầu",
    fUserHint: "Chữ thường, số, dấu chấm. Không đổi được sau khi tạo.", fPassHint: "Người dùng đổi sau lần đăng nhập đầu.",
    required: "Trường bắt buộc", dupUser: "Tên đăng nhập đã tồn tại", badUser: "Chỉ dùng chữ thường không dấu, số và dấu chấm",
    creating: "Đang tạo tài khoản…", created: "Đã tạo tài khoản {user}",
    /* vai */
    rolesTitle: "Vai", seed: "Dựng sẵn", customTag: "Tuỳ biến", createRole: "Tạo vai tuỳ biến…",
    roleScopes: "Gán được ở", members: "{n} tài khoản", seedNote: "Vai dựng sẵn — không sửa được",
    rename: "Đổi tên…", renameTitle: "Đổi tên vai", renameOk: "Đổi tên vai", renameLabel: "Tên vai",
    renamed: "Đã đổi tên vai",
    newRoleTitle: "Tạo vai tuỳ biến", newRoleBody: "Vai mới chưa có quyền nào — tích quyền sau khi tạo.", newRoleOk: "Tạo vai", newRoleLabel: "Tên vai", newRoleCreated: "Đã tạo vai {name}",
    dangerTitle: "Thao tác thay đổi kết quả trận — cấp riêng từng mục",
    restTitle: "Quyền khác", segLabel: "Nhóm quyền",
    segSys: "Toàn hệ thống", segPrep: "Chuẩn bị contest", segRun: "Điều hành trận", segSeat: "Thí sinh và người xem",
    scopeSys: "Toàn hệ thống", scopeCt: "Từng contest",
    lockedPermAlert: "Chưa gỡ được {n} quyền khi {match} chưa kết thúc. Cấp thêm vẫn được.",
    wrongScopeAll: "Vai này chỉ dùng trong contest — không tích được quyền hệ thống.",
    wrongScope: "Không thuộc phạm vi gán của vai này",
    lockedPerm: "Chưa gỡ được khi {match} chưa kết thúc",
    saveBag: "Lưu quyền", bagSaved: "Đã lưu — áp ngay cho {n} tài khoản mang vai",
    mcRule: "Quyền \"{mc}\" không đi chung với quyền thao tác trận: {list}",
    count: "{on}/{total} mục", dirtyBag: "Quyền có thay đổi chưa lưu"
  };

  /* Catalog permission — docs/permissions.md (mã, khoá, mô tả ngắn, phạm vi, thay đổi kết quả trận) */
  var PERMS = [
    ["001", "question.create", "Soạn câu hỏi mới", "sys"], ["002", "question.edit.own", "Sửa câu của mình khi còn chờ duyệt", "sys"],
    ["003", "question.edit.any", "Sửa câu của người khác", "sys"], ["004", "question.approve", "Duyệt câu hỏi", "sys"],
    ["005", "question.reject", "Trả câu về chờ duyệt kèm ghi chú", "sys"], ["006", "question.read", "Xem câu hỏi, không kèm đáp án", "sys"],
    ["007", "question.readAnswer", "Xem đáp án trong kho", "sys"], ["008", "question.search", "Tìm kiếm, lọc, sắp xếp kho đề", "sys"],
    ["009", "questionSet.manage", "Tạo và sửa bộ đề", "sys"], ["010", "questionSet.publish", "Đặt bộ đề thành công khai", "sys"],
    ["011", "question.markUsed.bulk", "Đánh dấu đã dùng hàng loạt", "sys"], ["012", "user.manage", "Tạo, sửa, vô hiệu hoá tài khoản", "sys"],
    ["013", "role.manage", "Định nghĩa vai tuỳ biến", "sys"], ["014", "role.assign.system", "Gán vai ở phạm vi hệ thống", "sys"],
    ["015", "audit.read", "Xem nhật ký toàn hệ thống", "sys"], ["016", "package.export", "Xuất gói contest", "sys"],
    ["017", "package.import", "Nhập gói contest", "sys"], ["018", "participants.export", "Xuất danh sách người tham gia", "sys"],
    ["019", "participants.import", "Nhập danh sách người tham gia", "sys"], ["020", "results.export", "Xuất biên bản, kết quả, bản kê", "sys"],
    ["021", "retention.manage", "Đặt hạn lưu trữ", "sys"], ["063", "retention.purge", "Dọn dữ liệu quá hạn", "sys"],
    ["022", "contest.create", "Tạo contest", "ct"], ["023", "contest.edit", "Cấu hình luật, chế độ trả lời, âm thanh", "ct"],
    ["024", "contest.assignSeat", "Gán ghế và vị trí", "ct"], ["025", "role.assign.contest", "Gán vai vận hành trong contest", "ct"],
    ["026", "contest.questionList.edit", "Chọn và sửa danh sách câu đã gán", "ct", 1], ["027", "contest.everPublic.override", "Cho câu từng công khai vào trận chính thức", "ct", 1],
    ["028", "preflight.run", "Kiểm đủ câu", "ct"], ["029", "match.create", "Tạo trận mới", "ct"], ["030", "match.start", "Bắt đầu trận", "ct"],
    ["031", "round.open", "Mở vòng", "ct"], ["032", "round.end", "Kết thúc vòng theo cửa thường", "ct"],
    ["033", "round.skip", "Bỏ vòng", "ct", 1], ["034", "round.rerun", "Chạy lại vòng", "ct", 1], ["035", "round.emergencyEnd", "Kết thúc vòng khẩn cấp", "ct", 1],
    ["036", "match.finalize", "Chốt trận", "ct"], ["037", "match.cancel", "Huỷ trận (bỏ dở)", "ct", 1],
    ["038", "question.display", "Hiển thị câu hỏi", "ct"], ["039", "timer.start", "Bắt đầu tính giờ", "ct"], ["040", "practice.start", "Bắt đầu pha thực hành", "ct"],
    ["041", "judge", "Phán quyết Đúng / Sai / Huỷ kết quả", "ct"], ["042", "signal.approve", "Duyệt yêu cầu của thí sinh ở Vượt chướng ngại vật", "ct"],
    ["043", "score.adjust", "Điều chỉnh điểm thủ công", "ct", 1], ["044", "answer.reveal", "Mở/đóng đáp án cho mọi vai đang xem", "ct"],
    ["045", "match.readAnswer", "Nhận đáp án câu đang chạy trên màn mình", "ct"], ["046", "crossword.setState", "Đặt trạng thái ô chữ", "ct"],
    ["047", "overlay.announce", "Mở/đóng lớp công bố kết quả", "ct"], ["048", "overlay.pause", "Mở/đóng banner tạm dừng", "ct"],
    ["049", "viewer.gate.lock", "Khoá cổng khán giả", "ct"], ["050", "seat.disable", "Vô hiệu hoá / kích hoạt lại ghế", "ct"],
    ["051", "seat.disconnect.judge", "Phán quyết ghế mất kết nối", "ct"], ["052", "match.control.transfer", "Chuyển quyền điều khiển", "ct"],
    ["053", "match.control.seize", "Giành quyền điều khiển", "ct"], ["054", "match.control.seize.approve", "Duyệt cú giành quyền điều khiển", "ct"],
    ["055", "seat.buzz", "Bấm chuông", "ct"], ["056", "seat.openObstacle", "Bấm Mở chướng ngại vật", "ct"], ["057", "seat.submitAnswer", "Gửi đáp án", "ct"],
    ["058", "seat.pickRow", "Chọn hàng ngang (chế độ nhập liệu)", "ct"], ["059", "seat.pickPackage", "Chọn gói câu (chế độ nhập liệu)", "ct"],
    ["060", "seat.setHopeStar", "Đặt Ngôi sao hy vọng (chế độ nhập liệu)", "ct"], ["061", "scoreboard.read", "Xem bảng điểm mọi ghế", "ct"],
    ["062", "audit.readContest", "Xem nhật ký của contest", "ct"]
  ].map(function (p) { return { code: p[0], key: p[1], label: p[2], scope: p[3], danger: !!p[4] }; });
  function permByCode(c) { return PERMS.filter(function (p) { return p.code === c; })[0]; }
  /* Permission GHI của trận — PERM-054 không được chung túi với nhóm này (QĐ-093) */
  var MATCH_WRITE = ["029", "030", "031", "032", "033", "034", "035", "036", "037", "038", "039", "040", "041", "042", "043", "044", "046", "047", "048", "049", "050", "051", "052", "053", "055", "056", "057", "058", "059", "060"];

  function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(("00" + i).slice(-3)); return r; }
  var ROLES = [
    { id: "admin", name: VI.roles.admin, seed: true, scopes: ["sys", "ct"], bag: range(1, 53).concat(["062", "063"]) },
    { id: "setter", name: VI.roles.setter, seed: true, scopes: ["sys"], bag: ["001", "002", "006", "007", "008", "009", "010", "016", "017"] },
    { id: "mc", name: VI.roles.mc, seed: true, scopes: ["ct"], bag: ["045", "054", "061"] },
    { id: "contestant", name: VI.roles.contestant, seed: true, scopes: ["ct"], bag: range(55, 61) },
    /* Fixture vai tuỳ biến: "cấp một tài khoản chạy trận mà không cho xoá vòng" (permissions.md §6) */
    { id: "custom-1", name: "Vận hành (không đổi kết quả)", seed: false, scopes: ["ct"],
      bag: ["023", "024", "028", "029", "030", "031", "032", "036", "038", "039", "040", "041", "042", "044", "045", "046", "047", "048", "049", "050", "051", "052", "053"] },
    { id: "custom-2", name: "Admin phụ tuần 3", seed: false, scopes: ["ct"],
      bag: ["038", "039", "041", "042", "045", "050", "051", "052", "053", "061"] }
  ];

  /* Tài khoản: KD_ADMIN.users + phép gán theo phạm vi (fixture cục bộ: admin-data chỉ có chuỗi scope) */
  var D = window.KD_ADMIN;
  var ACCOUNTS = D.users.map(function (u) {
    var sc = u.scope === "HỆ THỐNG" ? ["sys"] : /Giao lưu/.test(u.scope) ? ["ct-02"] : ["ct-01"];
    if (u.id === "u-05") sc = ["ct-01", "ct-02"];
    return { id: u.id, username: u.username, name: u.displayName, role: u.roles[0], scopes: sc, active: u.active, lastLoginAt: u.lastLoginAt };
  }).concat([
    { id: "u-90", username: "vh.long", name: "Trịnh Hải Long", role: "custom-1", scopes: ["ct-02"], active: true, lastLoginAt: "2026-11-15T13:40:00+07:00" },
    { id: "u-91", username: "admin.phu", name: "Cao Ngọc Trâm", role: "custom-2", scopes: ["ct-01"], active: true, lastLoginAt: "2026-12-08T09:01:00+07:00" }
  ]);

  /* Renderer dùng chung: assets/admin-ui.js (KD_UI); helper riêng của trang ở dưới */
  var esc = KD.esc;
  var U = window.KD_UI;
  var $ = U.$, INPUT = U.INPUT, btn = U.btn, tag = U.tag, status = U.status, emptyBox = U.emptyBox, alertBox = U.alertBox, table = U.table, pager = U.pager, segmented = U.segmented, tabs = U.tabs, checkbox = U.checkbox, formItem = U.formItem, fieldErr = U.fieldErr;
  function syncUrl(params) {
    U.setUrl("users.html?" + Object.keys(params).filter(function (k) { return params[k]; }).map(function (k) { return k + "=" + encodeURIComponent(params[k]); }).join("&"));
  }

  /* ---------------- miền: khoá theo FR-030 / FR-032 ---------------- */
  function contestName(id) { var c = D.contests.filter(function (x) { return x.id === id; })[0]; return c ? c.name : id; }
  function scopeLabel(sc) { return sc === "sys" ? S.system : VI.fmt(S.contestScope, { name: contestName(sc) }); }
  function roleById(id) { return ROLES.filter(function (r) { return r.id === id; })[0]; }
  var OPEN_MATCHES = D.matches.filter(function (m) { return m.status !== "FINISHED"; }); /* LOBBY vẫn khoá */
  function matchLabel(m) { return contestName(m.contestId) + " · trận " + m.runNo; }
  /* Tập được bảo vệ: phiên giữ quyền + tài khoản có thể giành (giữ PERM-053) + MC (giữ PERM-054) */
  function isProtectedRole(role) { var r = roleById(role); return !!r && (r.bag.indexOf("053") >= 0 || r.bag.indexOf("054") >= 0); }
  /* Trận chưa đóng sổ khoá một phép gán: HỆ THỐNG khoá theo MỌI trận, CONTEST theo trận của contest đó */
  function lockFor(acc, sc) {
    if (!isProtectedRole(acc.role) || !acc.active) return null;
    var m = OPEN_MATCHES.filter(function (x) { return sc === "sys" || x.contestId === sc; })[0];
    return m || null;
  }
  function accountLock(acc) {
    for (var i = 0; i < acc.scopes.length; i++) { var m = lockFor(acc, acc.scopes[i]); if (m) return m; }
    return null;
  }
  function roleLock(role) {
    var accs = ACCOUNTS.filter(function (a) { return a.role === role.id; });
    for (var i = 0; i < accs.length; i++) { var m = accountLock(accs[i]); if (m) return m; }
    return null;
  }

  /* ---------------- dựng ---------------- */
  KD.renderShell({ active: "users", breadcrumb: [{ label: S.crumb }], backHref: "dashboard.html" });
  var main = $("#kd-main");
  var st = {
    tab: KD.param("tab") === "vai" ? "vai" : "tai-khoan",
    role: KD.param("vai") || "custom-1",
    q: "", filter: "all", page: 1, creating: false, demo: "co-du-lieu",
    seg: "ct-run", bagDraft: null
  };
  if (!roleById(st.role)) st.role = "custom-1";
  var PAGE = 10;
  var formDirty = false;
  function isDirty() { return formDirty || !!st.bagDraft; }
  KD.guardLeave({ isDirty: isDirty, backHref: "dashboard.html", onDiscard: function () { formDirty = false; st.bagDraft = null; } });
  function guard(fn) {
    if (!isDirty()) { fn(); return; }
    KD.confirm({ title: VI.confirm.unsavedTitle, body: VI.confirm.unsavedBody, okText: VI.confirm.unsavedOk, danger: true })
      .then(function (ok) { if (ok) { formDirty = false; st.bagDraft = null; st.creating = false; fn(); } });
  }

  function render() {
    if (st.demo === "loi") {
      main.innerHTML = tabs([{ id: "tai-khoan", label: S.tabs.accounts }, { id: "vai", label: S.tabs.roles }], st.tab, function (id) { return "users.html?tab=" + id; }, S.crumb) +
        '<div class="kd-card">' + emptyBox("close-circle", VI.empty.loadError, btn(VI.actions.retry, { kind: "primary", icon: "history", attrs: " data-act=\"retry\"" }), "err") + "</div>";
      return;
    }
    main.innerHTML = tabs([{ id: "tai-khoan", label: S.tabs.accounts }, { id: "vai", label: S.tabs.roles }], st.tab, function (id) { return "users.html?tab=" + id; }, S.crumb) +
      '<div role="tabpanel">' + (st.tab === "vai" ? renderRoles() : renderAccounts()) + "</div>";
  }

  /* ======== Tab Tài khoản ======== */
  function visibleAccounts() {
    var list = st.demo === "rong" ? ACCOUNTS.filter(function (a) { return a.id === "u-01"; }) : ACCOUNTS;
    var q = st.q.toLowerCase();
    return list.filter(function (a) {
      var r = roleById(a.role);
      var okRole = st.filter === "all" || (st.filter === "custom" ? !r.seed : a.role === st.filter);
      var okQ = !q || a.username.toLowerCase().indexOf(q) >= 0 || a.name.toLowerCase().indexOf(q) >= 0;
      return okRole && okQ;
    });
  }
  function renderAccounts() {
    var list = visibleAccounts();
    var pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.page > pages) st.page = pages;
    var slice = list.slice((st.page - 1) * PAGE, st.page * PAGE);
    var cols = [{ label: S.cAccount }, { label: S.cRole, w: "11%" }, { label: S.cScopes, w: "22%" }, { label: S.cStatus, w: "11%" },
      { label: S.cLogin, w: "12%", cls: "kd-col-optional-md" }, { label: S.cActions, w: "25%" }];
    var rows = slice.map(function (a) {
      var r = roleById(a.role);
      var scopes = a.scopes.map(function (sc) {
        var lk = lockFor(a, sc);
        /* Tài khoản đã vô hiệu hoá: không có gì để thu hồi ⇒ không hiện nút. Phép gán bị
           khoá vì trận chưa kết thúc vẫn hiện nút khoá kèm lý do (FR-030). */
        return '<span class="us-scope" title="' + esc(scopeLabel(sc)) + '">' + tag(scopeLabel(sc), sc === "sys" ? "blue" : "") +
          (a.active ? btn(VI.fmt(S.revokeAria, { scope: scopeLabel(sc) }), { kind: "text", sm: true, iconOnly: true, icon: lk ? "lock" : "close", disabled: !!lk,
            title: lk ? S.lockedTip : VI.fmt(S.revokeAria, { scope: scopeLabel(sc) }), attrs: ' data-act="revoke" data-id="' + a.id + '" data-scope="' + sc + '"' }) : "") + "</span>";
      }).join("");
      var lock = accountLock(a);
        /* Trạng thái bình thường chỉ icon (nhãn ở title/aria-label); bất thường icon + chữ */
      var stHtml = (a.active ? '<span class="kd-status" data-tone="ok" title="' + esc(S.active) + '">' + KD.icon("check-circle", { label: S.active }) + "</span>" : status("err", "stop", S.inactive)) +
        (lock ? '<span class="kd-subtle us-lock" title="' + esc(VI.fmt(S.locked, { match: matchLabel(lock) })) + '">' + KD.icon("lock") + "<span>" + esc(S.lockedShort) + '</span><span class="kd-sr-only">' + esc(": " + matchLabel(lock)) + "</span></span>" : "");
      var actions = btn(S.assign, { sm: true, icon: "plus", attrs: ' data-act="assign" data-id="' + a.id + '"' }) +
        (a.active
          ? btn(S.disable, { sm: true, kind: "danger", disabled: !!lock, title: lock ? S.lockedTip : "", attrs: ' data-act="disable" data-id="' + a.id + '"' })
          : btn(S.enable, { sm: true, icon: "unlock", attrs: ' data-act="enable" data-id="' + a.id + '"' }));
      return ['<span class="kd-stack kd-stack--tight us-acct" style="gap:0"><strong class="kd-mono">' + esc(a.username) + '</strong><span class="kd-muted">' + esc(a.name) + "</span></span>",
        '<span class="kd-stack kd-stack--tight us-rolecell" style="gap:0">' + tag(r.name, r.seed ? "processing" : "purple") + (r.seed ? "" : '<span class="kd-subtle">' + esc(S.customTag) + "</span>") + "</span>",
        '<span class="us-scopes">' + scopes + "</span>", '<span class="us-status">' + stHtml + "</span>",
        '<span class="kd-num us-when">' + esc(a.lastLoginAt ? KD.fmtTime(a.lastLoginAt, "dd/MM/yyyy HH:mm") : S.never) + "</span>",
        '<span class="us-actions">' + actions + "</span>"];
    });
    var emptyHtml = st.q || st.filter !== "all" ? emptyBox("filter", S.noMatch, btn(VI.actions.clearFilter, { attrs: ' data-act="clear"' }))
      : emptyBox("team", S.emptyAccounts, btn(S.create, { kind: "primary", icon: "plus", attrs: ' data-act="create"' }));
    var filterItems = [{ id: "all", label: S.all }, { id: "admin", label: VI.roles.admin }, { id: "setter", label: VI.roles.setter },
      { id: "mc", label: VI.roles.mc }, { id: "contestant", label: VI.roles.contestant }, { id: "custom", label: S.custom }];
    return (st.creating ? renderCreateForm() : "") +
      '<div class="kd-toolbar" role="toolbar" aria-label="' + esc(S.roleFilter) + '">' +
        '<input type="search" id="us-q" class="ant-input ant-input-outlined ant-input-css-var us-search" placeholder="' + esc(S.searchPh) + '" aria-label="' + esc(S.searchLabel) + '" value="' + esc(st.q) + '">' +
        segmented("us-filter", filterItems, st.filter, S.roleFilter) +
        '<div class="kd-toolbar__actions">' + btn(S.create, { kind: "primary", icon: "plus", attrs: ' data-act="create"' }) + "</div></div>" +
      table(cols, rows, emptyHtml) + (list.length ? pager(st.page, PAGE, list.length) : "");
  }

  function scopeOptions(roleId, exclude) {
    var r = roleById(roleId), opts = [];
    if (r.scopes.indexOf("sys") >= 0) opts.push({ id: "sys", label: S.system });
    if (r.scopes.indexOf("ct") >= 0) D.contests.forEach(function (c) { opts.push({ id: c.id, label: VI.fmt(S.contestScope, { name: c.name }) }); });
    return opts.filter(function (o) { return (exclude || []).indexOf(o.id) < 0; });
  }
  function renderCreateForm() {
    var roleOpts = ROLES.map(function (r) { return '<option value="' + r.id + '">' + esc(r.name) + (r.seed ? "" : " (" + esc(S.customTag) + ")") + "</option>"; }).join("");
    var scOpts = scopeOptions("admin").map(function (o) { return '<option value="' + o.id + '">' + esc(o.label) + "</option>"; }).join("");
    return '<section class="kd-card us-create" aria-labelledby="us-create-h"><h2 class="kd-section-title" id="us-create-h">' + esc(S.formTitle) + "</h2>" +
      '<form id="us-form" class="ant-form ant-form-vertical ant-form-css-var kd-grid-2" novalidate>' +
        formItem("us-f-user", S.fUser, '<input id="us-f-user" class="' + INPUT + ' kd-mono" autocomplete="off" aria-describedby="us-f-user-err">', { hint: S.fUserHint, required: true }) +
        formItem("us-f-name", S.fName, '<input id="us-f-name" class="' + INPUT + '" autocomplete="off" aria-describedby="us-f-name-err">', { required: true }) +
        formItem("us-f-role", S.fRole, '<select id="us-f-role" class="' + INPUT + '">' + roleOpts + "</select>", { required: true }) +
        formItem("us-f-scope", S.fScope, '<select id="us-f-scope" class="' + INPUT + '">' + scOpts + "</select>", { required: true }) +
        formItem("us-f-pass", S.fPass, '<input id="us-f-pass" type="password" class="' + INPUT + '" autocomplete="new-password" aria-describedby="us-f-pass-err">', { hint: S.fPassHint, required: true }) +
        '<div class="kd-row kd-row--end kd-span-2">' + btn(VI.actions.cancel, { attrs: ' data-act="cancel-create"' }) + btn(S.create, { kind: "primary", submit: true, attrs: ' id="us-f-submit"' }) + "</div>" +
      "</form></section>";
  }
  function submitCreate() {
    var u = $("#us-f-user").value.trim().toLowerCase(), n = $("#us-f-name").value.trim(), p = $("#us-f-pass").value;
    $("#us-f-user").value = u; $("#us-f-name").value = n;
    var eU = !u ? S.required : !/^[a-z0-9.]+$/.test(u) ? S.badUser : ACCOUNTS.some(function (a) { return a.username === u; }) ? S.dupUser : "";
    fieldErr("us-f-user", eU); fieldErr("us-f-name", n ? "" : S.required); fieldErr("us-f-pass", p ? "" : S.required);
    if (eU || !n || !p) { var bad = $("#us-form .ant-input-status-error"); if (bad) bad.focus(); return; }
    var role = $("#us-f-role").value, scope = $("#us-f-scope").value;
    KD.mockAsync({ btn: $("#us-f-submit"), loading: S.creating, success: VI.fmt(S.created, { user: u }) }).then(function (ok) {
      if (!ok) return;
      ACCOUNTS.unshift({ id: "u-n" + ACCOUNTS.length, username: u, name: n, role: role, scopes: [scope], active: true, lastLoginAt: null });
      formDirty = false; st.creating = false; st.page = 1; render();
    });
  }

  /* ======== Tab Vai ======== */
  /* Nhóm còn lại tách theo việc để mỗi nhóm vừa một màn: HỆ THỐNG, và CONTEST chia ba */
  var REST_GROUPS = [
    { id: "sys", label: S.segSys, has: function (p) { return p.scope === "sys"; } },
    { id: "ct-prep", label: S.segPrep, has: function (p) { return p.scope === "ct" && +p.code <= 30; } },
    { id: "ct-run", label: S.segRun, has: function (p) { return p.scope === "ct" && +p.code >= 31 && +p.code <= 54; } },
    { id: "ct-seat", label: S.segSeat, has: function (p) { return p.scope === "ct" && +p.code >= 55; } }
  ];
  function renderRoles() {
    var role = roleById(st.role);
    var group = REST_GROUPS.filter(function (g) { return g.id === st.seg; })[0] || REST_GROUPS[2];
    function scopesText(r) { return r.scopes.map(function (x) { return x === "sys" ? S.scopeSys : S.scopeCt; }).join(" · "); }
    var list = '<ul class="us-roles" role="list" aria-label="' + esc(S.rolesTitle) + '">' + ROLES.map(function (r) {
      var on = r.id === role.id;
      return '<li><a href="users.html?tab=vai&amp;vai=' + r.id + '" data-role="' + r.id + '" data-inpage class="us-role' + (on ? " is-on" : "") + '"' + (on ? ' aria-current="true"' : "") + ">" +
        "<strong>" + esc(r.name) + "</strong>" + tag(r.seed ? S.seed : S.customTag, r.seed ? "" : "purple") + "</a></li>";
    }).join("") + "</ul>";

    var bag = st.bagDraft || role.bag;
    var lock = role.seed ? null : roleLock(role);
    /* Đếm trên CẢ túi, không chỉ nhóm đang xem */
    var lockedCount = lock ? bag.filter(function (c) { return role.bag.indexOf(c) >= 0; }).length : 0;
    function permRow(p) {
      var has = bag.indexOf(p.code) >= 0;
      var wrongScope = role.scopes.indexOf(p.scope) < 0;
      var lockedOff = has && !!lock && role.bag.indexOf(p.code) >= 0; /* gỡ bị khoá; cấp thêm vẫn đi */
      var disabled = role.seed || wrongScope || lockedOff;
      var why = role.seed ? "" : wrongScope ? S.wrongScope : lockedOff ? VI.fmt(S.lockedPerm, { match: matchLabel(lock) }) : "";
      /* Mã PERM-* chỉ ở title — giao diện ghi tên quyền bằng lời */
      return '<li class="us-perm' + (p.danger ? " is-danger" : "") + '" title="' + esc("PERM-" + p.code + " · " + p.key + (why ? " — " + why : "")) + '">' +
        checkbox("perm", p.code, (lockedOff ? KD.icon("lock") + " " : "") + esc(p.label), has, disabled) + "</li>";
    }
    var danger = PERMS.filter(function (p) { return p.danger; });
    var rest = PERMS.filter(function (p) { return !p.danger && group.has(p); });
    var dangerHtml = danger.map(permRow).join(""), restHtml = rest.map(permRow).join("");
    var onDanger = danger.filter(function (p) { return bag.indexOf(p.code) >= 0; }).length;
    var onRest = rest.filter(function (p) { return bag.indexOf(p.code) >= 0; }).length;
    var n = ACCOUNTS.filter(function (a) { return a.role === role.id; }).length;
    var head = '<div class="kd-row kd-row--between"><div class="kd-stack kd-stack--tight" style="gap:2px"><h2 class="kd-section-title" style="margin:0">' + esc(role.name) + "</h2>" +
      '<span class="kd-subtle">' + esc(S.roleScopes + ": " + scopesText(role) + " · " + VI.fmt(S.members, { n: n }) + (role.seed ? " · " + S.seedNote : "")) + "</span></div>" +
      '<div class="kd-row">' + (role.seed ? "" : btn(S.rename, { sm: true, icon: "edit", attrs: ' data-act="rename"' }) + btn(S.saveBag, { sm: true, kind: "primary", attrs: ' data-act="save-bag" id="us-save-bag"' })) + "</div></div>";
    var notes = (st.bagDraft ? alertBox("warning", S.dirtyBag) : "") +
      (lockedCount ? alertBox("info", VI.fmt(S.lockedPermAlert, { n: lockedCount, match: matchLabel(lock) })) : "") + '<div id="us-bag-err"></div>';
    var wrongAll = !role.seed && group.id === "sys" && role.scopes.indexOf("sys") < 0 ? '<p class="kd-subtle us-note">' + esc(S.wrongScopeAll) + "</p>" : "";
    var detail = '<section class="kd-card kd-stack" aria-label="' + esc(role.name) + '">' + head + notes +
      '<fieldset class="us-group us-group--danger"><legend>' + KD.icon("warning") + " " + esc(S.dangerTitle) + ' <span class="kd-subtle">' + esc(VI.fmt(S.count, { on: onDanger, total: danger.length })) + "</span></legend>" +
        '<ul class="us-perms">' + dangerHtml + "</ul></fieldset>" +
      '<fieldset class="us-group"><legend>' + esc(S.restTitle) + ' <span class="kd-subtle">' + esc(VI.fmt(S.count, { on: onRest, total: rest.length })) + "</span></legend>" +
        segmented("us-seg", REST_GROUPS.map(function (g) { return { id: g.id, label: g.label }; }), group.id, S.segLabel) + wrongAll +
        '<ul class="us-perms">' + restHtml + "</ul></fieldset></section>";
    return '<div class="kd-row kd-row--between us-roles-bar">' + list + btn(S.createRole, { sm: true, icon: "plus", attrs: ' data-act="new-role"' }) + "</div>" + detail;
  }
  function saveBag() {
    var role = roleById(st.role), bag = st.bagDraft || role.bag;
    if (bag.indexOf("054") >= 0) {
      var clash = bag.filter(function (c) { return MATCH_WRITE.indexOf(c) >= 0; });
      if (clash.length) {
        var msg = VI.fmt(S.mcRule, { mc: permByCode("054").label, list: clash.map(function (c) { return permByCode(c).label; }).join(", ") });
        $("#us-bag-err").innerHTML = alertBox("error", msg);
        KD.toast(VI.toast.saveFailed, "error");
        return;
      }
    }
    var n = ACCOUNTS.filter(function (a) { return a.role === role.id; }).length;
    KD.mockAsync({ btn: $("#us-save-bag"), loading: VI.toast.saving, success: VI.fmt(S.bagSaved, { n: n }) }).then(function (ok) {
      if (!ok) return;
      role.bag = bag.slice(); st.bagDraft = null; render();
    });
  }

  /* ---------------- sự kiện ---------------- */
  main.addEventListener("click", function (e) {
    var tabA = e.target.closest("a[data-tab]");
    if (tabA) {
      e.preventDefault();
      guard(function () { st.tab = tabA.dataset.tab; syncUrl({ tab: st.tab, vai: st.tab === "vai" ? st.role : "" }); render(); });
      return;
    }
    var roleA = e.target.closest("a[data-role]");
    if (roleA) {
      e.preventDefault();
      guard(function () { st.role = roleA.dataset.role; st.bagDraft = null; syncUrl({ tab: "vai", vai: st.role }); render(); });
      return;
    }
    var pg = e.target.closest("[data-page]");
    if (pg && !pg.disabled) { st.page = +pg.dataset.page; render(); return; }
    var b = e.target.closest("[data-act]");
    if (!b || b.disabled) return;
    var acc = b.dataset.id ? ACCOUNTS.filter(function (a) { return a.id === b.dataset.id; })[0] : null;
    switch (b.dataset.act) {
      case "retry": st.demo = "co-du-lieu"; bar.set("co-du-lieu", true); KD.mockAsync({ btn: b, loading: VI.toast.loading }).then(render); break;
      case "clear": st.q = ""; st.filter = "all"; st.page = 1; render(); break;
      case "create": st.creating = true; render(); $("#us-f-user").focus(); break;
      case "cancel-create": guard(function () { st.creating = false; render(); }); break;
      case "assign": doAssign(acc); break;
      case "revoke": doRevoke(acc, b.dataset.scope); break;
      case "disable": doDisable(acc); break;
      case "enable":
        KD.mockAsync({ btn: b, loading: VI.toast.processing, success: S.enabled }).then(function (ok) { if (ok) { acc.active = true; render(); } });
        break;
      case "rename": doRename(); break;
      case "new-role": doNewRole(); break;
      case "save-bag": saveBag(); break;
    }
  });
  main.addEventListener("keydown", function (e) {
    var pg = e.target.closest("a[data-page]");
    if (pg && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pg.click(); }
  });
  main.addEventListener("input", function (e) {
    if (e.target.id === "us-q") { st.q = e.target.value.trim(); st.page = 1; var pos = e.target.selectionStart; render(); var q = $("#us-q"); q.focus(); q.setSelectionRange(pos, pos); return; }
    if (e.target.closest("#us-form")) formDirty = true;
  });
  main.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "us-filter") { st.filter = t.value; st.page = 1; render(); return; }
    if (t.name === "us-seg") { st.seg = t.value; render(); return; }
    if (t.id === "us-f-role") {
      formDirty = true;
      $("#us-f-scope").innerHTML = scopeOptions(t.value).map(function (o) { return '<option value="' + o.id + '">' + esc(o.label) + "</option>"; }).join("");
      return;
    }
    if (t.closest("#us-form")) { formDirty = true; return; }
    if (t.name === "perm") {
      var role = roleById(st.role), bag = (st.bagDraft || role.bag).slice();
      if (t.checked) bag.push(t.value); else bag = bag.filter(function (c) { return c !== t.value; });
      st.bagDraft = bag; render();
    }
  });
  main.addEventListener("submit", function (e) { if (e.target.id === "us-form") { e.preventDefault(); submitCreate(); } });

  function doAssign(acc) {
    var r = roleById(acc.role), opts = scopeOptions(acc.role, acc.scopes);
    if (!opts.length) { KD.toast(VI.fmt(S.assignNone, { role: r.name }), "info"); return; }
    var body = document.createElement("div");
    body.innerHTML = "<p>" + esc(VI.fmt(S.assignBody, { role: r.name })) + '</p><label class="kd-stack kd-stack--tight"><span>' + esc(S.assignLabel) + '</span><select class="' + INPUT + '" data-assign>' +
      opts.map(function (o) { return '<option value="' + o.id + '">' + esc(o.label) + "</option>"; }).join("") + "</select></label>";
    KD.confirm({ title: VI.fmt(S.assignTitle, { user: acc.username }), body: body, okText: S.assignOk }).then(function (ok) {
      if (!ok) return;
      var sc = body.querySelector("[data-assign]").value;
      KD.mockAsync({ loading: VI.toast.processing, success: S.assigned }).then(function (done) { if (done) { acc.scopes.push(sc); render(); } });
    });
  }
  function doRevoke(acc, sc) {
    if (lockFor(acc, sc)) return; /* nút đã disable; chặn cả đường bấm lạc */
    var r = roleById(acc.role);
    var body = VI.fmt(S.revokeBody, { user: acc.username, role: r.name, scope: scopeLabel(sc) }) + (acc.role === "contestant" && OPEN_MATCHES.length ? "\n\n" + S.revokeContestantBody : "");
    KD.confirm({ title: VI.fmt(S.revokeTitle, { scope: scopeLabel(sc) }), body: body, okText: S.revokeOk, danger: true }).then(function (ok) {
      if (!ok) return;
      KD.mockAsync({ loading: VI.toast.processing, success: S.revoked }).then(function (done) {
        if (done) { acc.scopes = acc.scopes.filter(function (s) { return s !== sc; }); render(); }
      });
    });
  }
  function doDisable(acc) {
    if (accountLock(acc)) return;
    var body = S.disableBody + (acc.role === "contestant" && OPEN_MATCHES.length ? "\n\n" + S.revokeContestantBody : "");
    KD.confirm({ title: VI.fmt(S.disableTitle, { user: acc.username }), body: body, okText: S.disableOk, danger: true }).then(function (ok) {
      if (!ok) return;
      KD.mockAsync({ loading: VI.toast.processing, success: S.disabled }).then(function (done) { if (done) { acc.active = false; render(); } });
    });
  }
  function doRename() {
    var role = roleById(st.role);
    KD.prompt({ title: S.renameTitle, label: S.renameLabel, okText: S.renameOk, value: role.name }).then(function (name) {
      if (!name) return;
      KD.mockAsync({ loading: VI.toast.saving, success: S.renamed }).then(function (ok) { if (ok) { role.name = name; render(); } });
    });
  }
  function doNewRole() {
    guard(function () {
      KD.prompt({ title: S.newRoleTitle, body: S.newRoleBody, label: S.newRoleLabel, okText: S.newRoleOk }).then(function (name) {
        if (!name) return;
        KD.mockAsync({ loading: VI.toast.saving, success: VI.fmt(S.newRoleCreated, { name: name }) }).then(function (ok) {
          if (!ok) return;
          var id = "custom-" + (ROLES.length + 1);
          ROLES.push({ id: id, name: name, seed: false, scopes: ["ct"], bag: [] });
          st.role = id; st.tab = "vai"; syncUrl({ tab: "vai", vai: id }); render();
        });
      });
    });
  }

  var bar = KD.renderDemoBar({
    states: [{ id: "co-du-lieu", label: S.states.data }, { id: "rong", label: S.states.empty }, { id: "loi", label: S.states.error }],
    onChange: function (id) { st.demo = id; st.page = 1; render(); }
  });
})();
