/* ============================================================================
   S-35 Nhật ký thao tác (specs/011 US-001 → US-003; AGENTS §4 "Nhật ký thao tác")
   - MỘT bảng chung, chỉ thêm; năm trường người thực hiện · hành động · đối
     tượng · thời điểm · địa chỉ nguồn, cộng kết quả. Màn CHỈ ĐỌC (FR-022).
   - Event trong trận vào bằng THAM CHIẾU tới MatchEvent, không chép nội dung
     (QĐ-132). Nguồn đã bị dọn ⇒ vẫn đủ năm trường, đường đi tiếp vô hiệu, nhãn
     "Nguồn đã hết hạn" — khác ca "trận không có sự kiện nào" (FR-007b).
   - Khán giả VÀO phòng không ghi (QĐ-134); khán giả BỊ ĐUỔI thì ghi (FR-008).
   - Mỗi yêu cầu xem đáp án một dòng mang kết quả Đã trả / Bị từ chối (QĐ-133).
   - Hai cửa đọc tách bạch: PERM-015 phạm vi bản cài, PERM-062 phạm vi một
     contest — dòng thuộc contest khi ĐỐI TƯỢNG thuộc contest; đăng nhập, kho
     đề, tài khoản không bao giờ thuộc contest (FR-018, FR-018a, FR-018b).
   - Lọc bốn trục kết hợp được; thứ tự thời gian; khoảng ngược ⇒ từ chối, không
     tự đổi chỗ; vượt biên (mặc định 24 tháng, cấu hình bản cài, chung hai cửa)
     ⇒ từ chối nêu biên; phân trang, không cắt (FR-020 → FR-028c).
   - Mở màn và mỗi lần tra đều ghi một dòng (FR-025).
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumb: "Nhật ký thao tác",
    states: { data: "Có dữ liệu", empty: "Không dòng nào khớp", noPerm: "Không có quyền xem toàn hệ thống", error: "Lỗi đọc" },
    door: "Phạm vi xem", doorInstall: "Toàn hệ thống", doorContest: "Theo contest",
    contest: "Contest",
    fActor: "Người thực hiện", fAction: "Hành động", fObject: "Đối tượng", fFrom: "Từ", fTo: "Đến", anyAction: "Mọi hành động",
    actorPh: "Tên đăng nhập", objectPh: "Tên trận, contest, câu hỏi…",
    filters: "Bộ lọc",
    query: "Tìm", querying: "Đang tìm trong nhật ký…", queried: "Tìm thấy {n} dòng",
    bound: "Tìm tối đa trong {n} tháng.",
    errReversed: "Ngày kết thúc sớm hơn ngày bắt đầu — sửa lại rồi tìm.",
    errBound: "Khoảng thời gian dài hơn {n} tháng — thu hẹp lại rồi tìm.",
    errMissing: "Cần chọn đủ ngày bắt đầu và ngày kết thúc.",
    rejected: "Không tìm được",
    cTime: "Thời điểm", cActor: "Người thực hiện", cAction: "Hành động", cObject: "Đối tượng", cOutcome: "Kết quả", cIp: "Máy (IP)", cRef: "Chi tiết trận",
    ok: "Thành công", served: "Đã trả", denied: "Bị từ chối", failed: "Thất bại",
    openRef: "Xem biên bản", expired: "Đã dọn", expiredTip: "Dữ liệu trận đã được dọn theo hạn lưu trữ",
    noEvents: "Trận chưa có thao tác nào",
    probe: "{n} lần bị từ chối liên tiếp",
    emptyText: "Không dòng nào khớp bộ lọc trong khoảng thời gian này.",
    noPermTitle: "Bạn chưa có quyền xem nhật ký toàn hệ thống",
    noPermBody: "Bạn vẫn có thể xem nhật ký của contest mình được giao.",
    switchContest: "Xem theo contest",
    allSystem: "Toàn hệ thống", oneViewer: "Một khán giả", runLabel: "{contest} · trận {n}", qLabel: "Câu “{text}”"
  };
  var BOUND_MONTHS = 24; /* fixture cấu hình bản cài — không phải hằng số của sản phẩm */
  var ACTIONS = {
    "auth.login": "Đăng nhập", "auth.loginFailed": "Đăng nhập sai", "auth.logout": "Đăng xuất",
    "question.create": "Tạo câu hỏi", "question.update": "Sửa câu hỏi", "question.activate": "Duyệt câu", "question.reject": "Trả câu về chờ duyệt",
    "question.readAnswer": "Xem đáp án trong kho",
    "contest.update": "Sửa cấu hình contest", "match.create": "Tạo trận", "match.start": "Bắt đầu trận", "match.judge": "Chấm câu trả lời",
    "match.finalize": "Chốt trận", "match.cancel": "Huỷ trận (bỏ dở)", "match.readAnswer": "Xem đáp án trong trận", "viewer.kick": "Đưa khán giả ra khỏi phòng",
    "package.export": "Xuất gói contest", "participants.export": "Xuất danh sách người tham gia", "report.export": "Xuất biên bản",
    "results.export": "Xuất gói kết quả đầy đủ", "results.exportShort": "Xuất gói kết quả rút gọn",
    "user.create": "Tạo tài khoản", "role.update": "Sửa quyền của vai",
    "retention.update": "Đổi hạn lưu trữ", "retention.purge": "Dọn dữ liệu quá hạn", "audit.open": "Mở nhật ký thao tác", "audit.query": "Tìm trong nhật ký thao tác"
  };
  /* Dòng bổ sung (fixture) — cùng quy ước với KD_ADMIN.audit; ct: contest của ĐỐI TƯỢNG */
  var EXTRA = [
    { at: "2025-11-20T15:02:11+07:00", actor: "admin", action: "match.judge", target: "Olympia mùa 2025 — tuần 1 · trận 1", ip: "192.168.1.10", outcome: "ok", matchEventRef: "ev-0042", expired: true, ct: "ct-old" },
    { at: "2025-11-20T15:40:00+07:00", actor: "admin", action: "match.finalize", target: "Olympia mùa 2025 — tuần 1 · trận 1", ip: "192.168.1.10", outcome: "ok", matchEventRef: "ev-0188", expired: true, ct: "ct-old" },
    { at: "2026-11-15T14:52:00+07:00", actor: "admin", action: "match.cancel", target: "m-04", ip: "192.168.1.10", outcome: "ok", matchEventRef: "ev-0061" },
    { at: "2026-12-01T08:30:05+07:00", actor: "admin.tuan3", action: "match.start", target: "m-01", ip: "192.168.1.20", outcome: "ok", matchEventRef: "ev-0001" },
    { at: "2026-12-01T10:05:00+07:00", actor: "admin.tuan3", action: "match.finalize", target: "m-01", ip: "192.168.1.20", outcome: "ok", matchEventRef: "ev-0233" },
    { at: "2026-12-01T10:20:40+07:00", actor: "admin", action: "report.export", target: "m-01", ip: "192.168.1.10", outcome: "ok" },
    { at: "2026-12-01T10:22:10+07:00", actor: "admin", action: "results.export", target: "ct-01", ip: "192.168.1.10", outcome: "failed" },
    { at: "2026-12-01T10:22:55+07:00", actor: "admin", action: "results.export", target: "ct-01", ip: "192.168.1.10", outcome: "ok" },
    { at: "2026-12-03T11:00:00+07:00", actor: "admin", action: "user.create", target: "vh.long", ip: "192.168.1.10", outcome: "ok" },
    { at: "2026-12-03T11:04:30+07:00", actor: "admin", action: "role.update", target: "Vận hành (không đổi kết quả)", ip: "192.168.1.10", outcome: "ok" },
    { at: "2026-12-04T14:00:00+07:00", actor: "admin", action: "retention.update", target: "Hạn nhật ký thao tác: 24 → 24 tháng", ip: "192.168.1.10", outcome: "ok" },
    { at: "2026-12-06T10:12:04+07:00", actor: "admin", action: "participants.export", target: "ct-01", ip: "192.168.1.10", outcome: "ok" },
    { at: "2026-12-07T16:05:00+07:00", actor: "admin", action: "question.reject", target: "KD-0014", ip: "192.168.1.10", outcome: "ok" },
    { at: "2026-12-07T22:10:00+07:00", actor: "setter.hoa", action: "auth.logout", target: "—", ip: "192.168.1.31", outcome: "ok" },
    { at: "2026-12-08T08:50:00+07:00", actor: "admin.tuan3", action: "contest.update", target: "ct-01", ip: "192.168.1.20", outcome: "ok" },
    { at: "2026-12-08T09:01:00+07:00", actor: "admin.phu", action: "auth.login", target: "—", ip: "192.168.1.23", outcome: "ok" },
    { at: "2026-12-08T09:30:00+07:00", actor: "admin", action: "match.create", target: "m-03", ip: "192.168.1.10", outcome: "ok", noEvents: true },
    { at: "2026-12-08T09:17:20+07:00", actor: "ts.chi", action: "match.readAnswer", target: "KD-0009", ip: "192.168.1.41", outcome: "denied" },
    { at: "2026-12-08T09:17:41+07:00", actor: "ts.chi", action: "match.readAnswer", target: "KD-0009", ip: "192.168.1.41", outcome: "denied" },
    { at: "2026-12-08T09:18:30+07:00", actor: "mc.thuy", action: "match.readAnswer", target: "KD-0007", ip: "192.168.1.22", outcome: "ok" },
    { at: "2026-12-08T09:18:31+07:00", actor: "mc.thuy", action: "match.readAnswer", target: "KD-0007", ip: "192.168.1.22", outcome: "ok" },
    { at: "2026-12-08T10:00:30+07:00", actor: "admin", action: "results.exportShort", target: "m-02", ip: "192.168.1.10", outcome: "denied" }
  ];
  var OLD_CONTEST = { id: "ct-old", name: "Olympia mùa 2025" };

  /* Renderer dùng chung: assets/admin-ui.js (KD_UI) */
  var esc = KD.esc, D = window.KD_ADMIN;
  var U = window.KD_UI;
  var $ = U.$, INPUT = U.INPUT, btn = U.btn, status = U.status, emptyBox = U.emptyBox, alertBox = U.alertBox, table = U.table, pager = U.pager, segmented = U.segmented, formItem = U.formItem, setUrl = U.setUrl;

  /* ---------------- dữ liệu: gắn contest theo ĐỐI TƯỢNG (FR-018b) ---------------- */
  function matchOf(id) { return D.matches.filter(function (m) { return m.id === id; })[0]; }
  function contestName(id) { if (id === OLD_CONTEST.id) return OLD_CONTEST.name; var c = D.contests.filter(function (x) { return x.id === id; })[0]; return c ? c.name : id; }
  var NO_CONTEST = /^(auth|question|user|role|retention|audit)\./;
  function contestOfRow(r) {
    if (r.ct) return r.ct;
    if (NO_CONTEST.test(r.action)) return null;
    var mId = (r.target.match(/m-\d+/) || [])[0];
    if (mId) return matchOf(mId).contestId;
    if (/^ct-\d+$/.test(r.target)) return r.target;
    /* xem đáp án, đuổi khán giả: đối tượng nằm trong trận đang chạy lúc đó */
    if (r.action === "match.readAnswer" || r.action === "viewer.kick") {
      var m = D.matches.filter(function (x) { return x.startedAt && x.startedAt <= r.at && (!x.closedAt || x.closedAt >= r.at); })[0];
      return m ? m.contestId : null;
    }
    return null;
  }
  var ROWS = D.audit.concat(EXTRA).map(function (r) {
    return Object.assign({}, r, { contestId: contestOfRow(r) });
  });

  /* ---------------- trạng thái ---------------- */
  var st = {
    door: KD.param("pham-vi") === "contest" ? "contest" : "ban-cai",
    contest: KD.param("contest") || "ct-01",
    actor: "", action: "", object: "", from: "2025-11-01T00:00", to: "2026-12-08T23:59",
    page: 1, demo: "co-du-lieu", error: "", result: null, filtersOpen: true
  };
  /* Điện thoại: bộ lọc gập lại để bảng kết quả lên trước; từ 600px luôn mở */
  var PHONE = window.matchMedia ? window.matchMedia("(width < 600px)") : null;
  st.filtersOpen = !(PHONE && PHONE.matches);
  var PAGE = 10;
  KD.renderShell({ active: "audit", breadcrumb: [{ label: S.crumb }], backHref: "dashboard.html" });
  var main = $("#kd-main");

  function nowIso() { return new Date().toISOString(); }
  function logSelf(action, target) { ROWS.push({ at: nowIso(), actor: "admin", action: action, target: target, ip: "192.168.1.10", outcome: "ok", contestId: null }); }
  /* Mở màn ghi một dòng (FR-025) */
  logSelf("audit.open", st.door === "contest" ? contestName(st.contest) : S.allSystem);

  function parseLocal(v) { return v ? Date.parse(v + ":00+07:00") : NaN; }
  function addMonths(t, n) { var d = new Date(t); d.setUTCMonth(d.getUTCMonth() + n); return d.getTime(); }
  function validate() {
    var a = parseLocal(st.from), b = parseLocal(st.to);
    if (isNaN(a) || isNaN(b)) return S.errMissing;
    if (b < a) return S.errReversed;
    if (b > addMonths(a, BOUND_MONTHS)) return VI.fmt(S.errBound, { n: BOUND_MONTHS });
    return "";
  }
  function runQuery() {
    var a = parseLocal(st.from), b = parseLocal(st.to);
    var actor = st.actor.toLowerCase(), obj = st.object.toLowerCase();
    if (st.demo === "rong") return [];
    return ROWS.filter(function (r) {
      var t = Date.parse(r.at);
      if (t < a || t > b + 59999) return false;
      if (st.door === "contest" && r.contestId !== st.contest) return false;
      if (actor && r.actor.toLowerCase().indexOf(actor) < 0) return false;
      if (st.action && r.action !== st.action) return false;
      if (obj && objLabel(r).toLowerCase().indexOf(obj) < 0 && r.target.toLowerCase().indexOf(obj) < 0 && contestName(r.contestId || "").toLowerCase().indexOf(obj) < 0) return false;
      return true;
    }).sort(function (x, y) { return x.at < y.at ? -1 : x.at > y.at ? 1 : 0; });
  }

  /* Hai lối xem đáp án: trong kho (PERM-007) và trong trận (PERM-045) — mỗi yêu cầu một dòng có kết quả (QĐ-133) */
  function isReadAnswer(a) { return a === "match.readAnswer" || a === "question.readAnswer"; }
  /* Kết quả bình thường chỉ icon (nhãn ở title/aria-label); bất thường icon + chữ */
  function okIcon(icon, label) { return '<span class="kd-status" data-tone="ok" title="' + esc(label) + '">' + KD.icon(icon, { label: label }) + "</span>"; }
  function outcomeHtml(r) {
    if (isReadAnswer(r.action)) return r.outcome === "ok" ? okIcon("eye", S.served) : status("err", "stop", S.denied);
    if (r.action === "auth.loginFailed" || r.outcome === "failed") return status("err", "close-circle", S.failed);
    return r.outcome === "denied" ? status("err", "stop", S.denied) : okIcon("check-circle", S.ok);
  }
  /* Đối tượng ghi bằng lời: trận ⇒ tên contest + số trận; mã câu ⇒ đầu đề câu; phiên
     khán giả ⇒ "Một khán giả" (kênh public không có định danh). Mã gốc vẫn ở r.target. */
  function shortText(t) { return t.length > 48 ? t.slice(0, 47) + "…" : t; }
  function objLabel(r) {
    var mId = (r.target.match(/^m-\d+/) || [])[0];
    if (/^ct-\d+$/.test(r.target)) return contestName(r.target);
    if (/^phiên khán giả/.test(r.target)) return S.oneViewer;
    var text = r.target.replace(/^m-\d+/, function (id) { var m = matchOf(id); return VI.fmt(S.runLabel, { contest: contestName(m.contestId), n: m.runNo }); });
    text = text.replace(/\b(KD|TT|VD)-\d{4}\b/g, function (id) { var q = D.questionById(id); return q ? VI.fmt(S.qLabel, { text: shortText(KD.mdPlain(q.prompt)) }) : id; });
    return text.replace(/\bofficial\b/, VI.matchPurpose.official.toLowerCase()).replace(/\bpractice\b/, VI.matchPurpose.practice.toLowerCase());
  }
  function objectHtml(r) {
    var mId = (r.target.match(/^m-\d+/) || [])[0];
    var label = objLabel(r);
    return '<span class="kd-stack kd-stack--tight au-obj" style="gap:0" title="' + esc(label) + '"><span>' + esc(label) + "</span>" +
      (r.contestId && !/^ct-/.test(r.target) && !mId && label.indexOf(contestName(r.contestId)) < 0 ? '<span class="kd-subtle">' + esc(contestName(r.contestId)) + "</span>" : "") + "</span>";
  }
  function refHtml(r) {
    if (r.noEvents) return '<span class="kd-subtle">' + esc(S.noEvents) + "</span>";
    if (!r.matchEventRef) return '<span class="kd-subtle">—</span>';
    if (r.expired) {
      return '<span class="kd-pill au-expired" data-tone="warn" title="' + esc(S.expiredTip) + '">' + KD.icon("clock-circle") + esc(S.expired) + "</span>";
    }
    var mId = (r.target.match(/m-\d+/) || [])[0];
    var href = "results.html?match=" + mId + "&tab=bien-ban" + (mId === "m-02" ? "&state=m02-chot" : "");
    return btn(S.openRef, { sm: true, kind: "text", icon: "profile", href: href });
  }
  /* Chuỗi bị từ chối liên tiếp của cùng người trên cùng đối tượng — dấu hiệu dò đề */
  function probeCount(list, i) {
    var r = list[i];
    if (!isReadAnswer(r.action) || r.outcome !== "denied") return 0;
    var n = 0;
    list.forEach(function (x) { if (x.action === r.action && x.outcome === "denied" && x.actor === r.actor && x.target === r.target) n++; });
    return n;
  }

  function filters() {
    var actOpts = '<option value="">' + esc(S.anyAction) + "</option>" + Object.keys(ACTIONS).map(function (k) {
      return '<option value="' + k + '"' + (k === st.action ? " selected" : "") + ">" + esc(ACTIONS[k]) + "</option>";
    }).join("");
    /* Hai cửa đọc: PERM-015 toàn bản cài, PERM-062 một contest (QĐ-135) — mã chỉ ở title */
    var door = '<div class="kd-row au-door" title="' + esc(st.door === "contest" ? "PERM-062" : "PERM-015") + '">' + segmented("au-door", [{ id: "ban-cai", label: S.doorInstall }, { id: "contest", label: S.doorContest }], st.door, S.door) +
      (st.door === "contest" ? '<select id="au-contest" class="' + INPUT + ' au-contest" aria-label="' + esc(S.contest) + '">' + D.contests.map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === st.contest ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("") + "</select>" : "") + "</div>";
    return door + '<details class="au-more"' + (st.filtersOpen ? " open" : "") + '><summary class="' + U.BTN.normal + '">' + KD.icon("filter") + "<span>" + esc(S.filters) + "</span></summary>" +
      '<form id="au-form" class="ant-form ant-form-vertical ant-form-css-var au-filters" novalidate>' +
      formItem("au-actor", S.fActor, '<input id="au-actor" class="' + INPUT + '" placeholder="' + esc(S.actorPh) + '" value="' + esc(st.actor) + '">') +
      formItem("au-action", S.fAction, '<select id="au-action" class="' + INPUT + '">' + actOpts + "</select>") +
      formItem("au-object", S.fObject, '<input id="au-object" class="' + INPUT + '" placeholder="' + esc(S.objectPh) + '" value="' + esc(st.object) + '">') +
      formItem("au-from", S.fFrom, '<input id="au-from" type="datetime-local" class="' + INPUT + '" value="' + esc(st.from) + '">') +
      formItem("au-to", S.fTo, '<input id="au-to" type="datetime-local" class="' + INPUT + '" value="' + esc(st.to) + '">') +
      '<div class="au-filters__actions">' + btn(S.query, { kind: "primary", icon: "search", submit: true, attrs: ' id="au-run"' }) + btn(VI.actions.clearFilter, { attrs: ' data-act="clear"' }) + "</div>" +
      "</form>" + '<p class="kd-subtle">' + KD.icon("info-circle") + " " + esc(VI.fmt(S.bound, { n: BOUND_MONTHS })) + "</p></details>";
  }

  function render() {
    main.setAttribute("aria-busy", "false");
    if (st.demo === "loi") {
      main.innerHTML = '<div class="kd-card">' + emptyBox("close-circle", VI.empty.loadError, btn(VI.actions.retry, { kind: "primary", icon: "history", attrs: ' data-act="retry"' }), "err") + "</div>";
      return;
    }
    var head = '<section class="kd-card au-head">' + filters() + "</section>";
    if (st.demo === "khong-quyen" && st.door === "ban-cai") {
      main.innerHTML = head + '<section class="kd-card">' + alertBox("warning", S.noPermTitle, esc(S.noPermBody)) +
        '<div class="kd-row" style="margin-top:12px">' + btn(S.switchContest, { attrs: ' data-act="to-contest"' }) + "</div></section>";
      return;
    }
    var body;
    if (st.error) body = alertBox("error", S.rejected, esc(st.error));
    else {
      var list = st.result || [];
      var pages = Math.max(1, Math.ceil(list.length / PAGE));
      if (st.page > pages) st.page = pages;
      var from = (st.page - 1) * PAGE;
      var cols = [{ label: S.cTime, w: "168px" }, { label: S.cActor, w: "120px" }, { label: S.cAction, w: "19%" }, { label: S.cObject }, { label: S.cOutcome, w: "150px" },
        { label: S.cIp, w: "110px", cls: "kd-col-optional-md" }, { label: S.cRef, w: "140px" }];
      var rows = list.slice(from, from + PAGE).map(function (r, i) {
        var probe = probeCount(list, from + i);
        return [ '<span class="kd-num au-nowrap">' + esc(KD.fmtTime(r.at, "dd/MM/yyyy HH:mm:ss")) + "</span>", '<span class="kd-mono">' + esc(r.actor) + "</span>",
          /* mã hành động ở title — giữ mỗi dòng nhật ký một hàng để trang vừa một màn */
          '<span class="au-act" title="' + esc(r.action) + '">' + esc(ACTIONS[r.action] || r.action) + "</span>", objectHtml(r),
          outcomeHtml(r) + (probe > 1 ? '<br><span class="kd-status" data-tone="warn">' + KD.icon("warning") + "<span>" + esc(VI.fmt(S.probe, { n: probe })) + "</span></span>" : ""),
          '<span class="kd-subtle kd-num">' + esc(r.ip) + "</span>", refHtml(r)];
      });
      body = table(cols, rows, emptyBox("file-search", S.emptyText, btn(VI.actions.clearFilter, { attrs: ' data-act="clear"' }))) + (list.length ? pager(st.page, PAGE, list.length) : "");
    }
    main.innerHTML = head + '<section class="kd-card">' + body + "</section>";
  }

  function readForm() {
    st.actor = $("#au-actor").value.trim(); st.object = $("#au-object").value.trim();
    st.action = $("#au-action").value; st.from = $("#au-from").value; st.to = $("#au-to").value;
  }
  function doQuery(b, silent) {
    readForm();
    st.error = validate();
    if (st.error) { st.result = null; render(); KD.toast(S.rejected, "error"); return; } /* từ chối: không chạy truy vấn, không ghi dòng tra */
    main.setAttribute("aria-busy", "true");
    KD.mockAsync({ btn: b, loading: silent ? null : S.querying }).then(function () {
      logSelf("audit.query", (st.door === "contest" ? contestName(st.contest) : S.allSystem) + " · " + st.from.replace("T", " ") + " → " + st.to.replace("T", " "));
      st.result = runQuery(); st.page = 1; render();
      if (!silent) KD.toast(VI.fmt(S.queried, { n: st.result.length }), "success");
    });
  }

  main.addEventListener("toggle", function (e) { if (e.target.classList && e.target.classList.contains("au-more")) st.filtersOpen = e.target.open; }, true);
  if (PHONE && PHONE.addEventListener) PHONE.addEventListener("change", function () { if (!PHONE.matches) { st.filtersOpen = true; var d = $(".au-more"); if (d) d.open = true; } });
  main.addEventListener("submit", function (e) { if (e.target.id === "au-form") { e.preventDefault(); doQuery($("#au-run")); } });
  main.addEventListener("change", function (e) {
    if (e.target.name === "au-door") { readForm(); st.door = e.target.value; setUrl("audit.html?pham-vi=" + (st.door === "contest" ? "contest&contest=" + st.contest : "ban-cai")); doQuery(null, true); }
    if (e.target.id === "au-contest") { readForm(); st.contest = e.target.value; setUrl("audit.html?pham-vi=contest&contest=" + st.contest); doQuery(null, true); }
  });
  main.addEventListener("click", function (e) {
    var pg = e.target.closest("[data-page]");
    if (pg && !pg.disabled) { st.page = +pg.dataset.page; render(); return; }
    var b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "clear") { st.actor = st.object = st.action = ""; st.from = "2025-11-01T00:00"; st.to = "2026-12-08T23:59"; st.error = ""; render(); doQuery(null, true); }
    if (b.dataset.act === "to-contest") { st.door = "contest"; setUrl("audit.html?pham-vi=contest&contest=" + st.contest); render(); doQuery(null, true); }
    if (b.dataset.act === "retry") { st.demo = "co-du-lieu"; bar.set("co-du-lieu", true); render(); doQuery(b); }
  });
  main.addEventListener("keydown", function (e) {
    var pg = e.target.closest("a[data-page]");
    if (pg && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pg.click(); }
  });

  var bar = KD.renderDemoBar({
    states: [{ id: "co-du-lieu", label: S.states.data }, { id: "rong", label: S.states.empty }, { id: "khong-quyen", label: S.states.noPerm }, { id: "loi", label: S.states.error }],
    onChange: function (id) {
      st.demo = id; st.error = "";
      if (id === "loi" || (id === "khong-quyen" && st.door === "ban-cai")) { render(); return; }
      render(); doQuery(null, true);
    }
  });
})();
