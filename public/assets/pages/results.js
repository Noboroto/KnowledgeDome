/* ============================================================================
   S-28 Kết quả sau trận + biên bản · S-29 Xuất kết quả (specs/010)
   - Chọn trận theo LẦN CHẠY (?match=), tab trên URL (?tab=ket-qua|bien-ban|xuat).
   - Trận đã đóng sổ là CHỈ ĐỌC (FR-007): màn không có thao tác chỉnh điểm,
     bỏ vòng, chạy lại, vô hiệu hoá ghế.
   - hoàn thành ⇒ thứ hạng + người thắng; đồng hạng ngoài phân định ⇒ hạng kế
     nhảy qua (FR-004). bỏ dở ⇒ KHÔNG thứ hạng, KHÔNG người thắng, điểm tại mốc
     đóng + nhãn + lý do (FR-005, FR-006).
   - Biên bản: mỗi lần chạy của một vòng là một khối riêng, hai trường tách
     bạch "cách rời" và "lần chạy thứ" (FR-012, FR-013); hoàn nguyên là dòng
     riêng có người bấm và lý do (FR-016); điều chỉnh điểm tay giữ nguyên dù
     vòng bị bỏ (FR-017, FR-018); câu in theo phiên bản đã lên sóng (FR-020).
   - Xuất: biên bản; gói đầy đủ cấp contest (X2, mọi lúc, dấu "trận chưa đóng
     sổ"); gói rút gọn theo trận (X4, chỉ trận đã đóng sổ). Thiếu results.export
     ⇒ MỘT thông điệp duy nhất, không lộ trạng thái trận (FR-041b).
   - Tab Biên bản CỐ Ý cuộn cả trang (ngoại lệ của "vừa một màn"): đó là văn
     bản in được, đọc liền mạch từ đầu tới cuối; cắt trang hay cuộn nội bộ sẽ
     làm bản in mất phần bị giấu.
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumb: "Kết quả và biên bản",
    tabs: { result: "Kết quả", report: "Biên bản", export: "Xuất" },
    states: { normal: "Bình thường", m02Done: "Trận 2 đã chốt", m02Abandoned: "Trận 2 bỏ dở", tie: "Đồng hạng", fail: "Xuất thất bại", noPerm: "Thiếu quyền xuất", error: "Lỗi đọc" },
    runsTitle: "Chọn trận", runPick: "Trận", runNo: "Trận {n}",
    closedLabel: "Tình trạng", closedBy: "Người kết thúc trận", time: "Thời gian", reason: "Lý do", purpose: "Loại trận", mode: "Chế độ trả lời",
    cRank: "Hạng", cSeat: "Ghế", cName: "Thí sinh", cSchool: "Trường", cScore: "Điểm", cScoreAtClose: "Điểm lúc dừng",
    seatN: "Ghế {n}", winner: "Thắng", tieRank: "Đồng hạng {n}", tieBreak: "Phân định bằng Câu hỏi phụ", noRank: "Ghế bỏ thi — không xếp hạng",
    abandonedNote: "Trận bỏ dở: không xếp hạng, không có người thắng.",
    tieDemo: "Dữ liệu minh hoạ đồng hạng: ghế 2 và ghế 3 cùng điểm, hạng kế nhảy qua.",
    notClosed: "Trận chưa kết thúc — chưa có kết quả cuối",
    openConsole: "Mở bàn điều khiển", openLobby: "Mở phòng chờ",
    /* biên bản */
    reportTitle: "Biên bản trận", print: "In biên bản", exportReport: "Xuất biên bản",
    excerpt: "Mockup: mỗi khối chỉ trích vài thao tác.", noExcerpt: "Mockup không trích thao tác của khối này.",
    leaveOpen: "Vòng đang chơi dở lúc dừng trận",
    leaveVia: "Kết thúc vòng", runOf: "Lần chơi thứ",
    leave: { "hoan-thanh": "Hoàn thành", "da-bo": "Đã bỏ", "da-chay-lai": "Đã chơi lại", "ket-thuc-som": "Kết thúc sớm" },
    eTime: "Giờ", eWhat: "Thao tác", eQuestion: "Câu hỏi", eSeat: "Ghế", eDelta: "Điểm", eActor: "Người bấm",
    version: "(bản {n})", rowN: "Hàng ngang {n}", center: "Ô trung tâm", localTime: "(giờ Việt Nam)",
    revert: "Hoàn nguyên", adjustTitle: "Điều chỉnh điểm tay",
    aReason: "Lý do", finalTitle: "Bảng điểm cuối", abandonedLabel: "Trận bỏ dở",
    /* xuất */
    xReportTitle: "Biên bản trận", xFullTitle: "Gói kết quả đầy đủ — cả contest",
    xFullBody: "Mọi trận của contest: toàn bộ thao tác, điểm, thứ hạng.",
    xFullContent: "Có kèm nội dung câu và đáp án.",
    xFullOpen: "chưa kết thúc", xFullBtn: "Xuất gói đầy đủ",
    xShortTitle: "Gói kết quả rút gọn — trận này",
    xShortBody: "Bảng điểm cuối, thứ hạng, người thắng — không có đáp án.",
    xShortAbandoned: "Thứ hạng và người thắng để trống.",
    xShortRejectTitle: "Không xuất được gói rút gọn", xShortReject: "Trận chưa kết thúc nên chưa có thứ hạng.",
    xShortBtn: "Xuất gói rút gọn",
    exporting: "Đang xuất…", exported: "Đã xuất {what}",
    exportFail: "Xuất {what} không thành công. Thử lại.",
    noPerm: "Bạn không có quyền xuất kết quả.",
    whatReport: "biên bản", whatFull: "gói kết quả đầy đủ", whatShort: "gói kết quả rút gọn"
  };

  /* Người đóng sổ của m-01, m-04 — admin-data chưa có trường này */
  var CLOSED_BY = { "m-01": "u-02", "m-04": "u-01" };

  /* Biên bản m-01 / m-04: fixture TRÍCH (giờ UTC+7, ngày lấy theo trận) — m-01 là
     nơi duy nhất minh hoạ đủ bốn giá trị "cách rời". Mỗi dòng:
     [giờ, sự kiện, câu/thành phần VCNV, ghế, điểm, người bấm, lý do, là hoàn nguyên].
     Không dùng lại câu mà trận m-02 cùng contest đã rút (câu đã dùng không trả lại kho). */
  var REPORT = {
    "m-01": {
      blocks: [
        { round: "khoi-dong", run: 1, leave: "hoan-thanh", from: "08:31:00", to: "08:52:40", events: [] },
        { round: "vcnv", run: 1, leave: "da-chay-lai", from: "08:55:00", to: "09:02:15", events: [
          ["08:57:30", "Chấp nhận hàng ngang 1", "vc-01#1", "2", null, "admin.tuan3"],
          ["08:58:12", "Phán quyết Đúng", "vc-01#1", "2", "+10", "admin.tuan3"],
          ["09:02:15", "Hoàn nguyên — chơi lại vòng", "vc-01#1", "2", "−10", "admin.tuan3", "Ảnh chướng ngại vật hiển thị sai thứ tự miếng", true]] },
        { round: "vcnv", run: 2, leave: "hoan-thanh", from: "09:04:00", to: "09:22:30", events: [
          ["09:06:40", "Chấp nhận hàng ngang 2", "vc-01#2", "1", null, "admin.tuan3"],
          ["09:07:20", "Phán quyết Đúng", "vc-01#2", "1", "+10", "admin.tuan3"]] },
        { round: "tang-toc", run: 1, leave: "da-bo", from: "09:25:00", to: "09:31:10", events: [
          ["09:26:30", "Chấm cả bảng câu", "TT-0001", "1 · 2 · 3", "+40 · +30 · +20", "admin.tuan3"],
          ["09:31:10", "Hoàn nguyên cả bảng câu — bỏ vòng", "TT-0001", "1 · 2 · 3", "−40 · −30 · −20", "admin.tuan3", "Video câu 2 không phát được trên màn khán giả", true]] },
        { round: "tang-toc", run: 2, leave: "ket-thuc-som", from: "09:33:00", to: "09:45:20", events: [] },
        { round: "ve-dich", run: 1, leave: "hoan-thanh", from: "09:48:00", to: "10:03:30", events: [
          ["09:50:42", "Phán quyết Sai — mở cửa sổ cướp quyền", "VD-0007", "1", "0", "admin.tuan3"],
          ["09:50:51", "Phán quyết Đúng — cướp quyền, chuyển điểm", "VD-0007", "2 · 1", "+20 · −20", "admin.tuan3"]] }
      ],
      adjust: [
        ["09:28:05", "Điều chỉnh điểm tay", null, "3", "−5", "admin.tuan3", "Phạm quy: nói đáp án khi chưa có quyền — giữ nguyên dù Tăng tốc lần 1 bị bỏ"],
        ["10:04:10", "Điều chỉnh điểm tay", null, "1", "0", "admin.tuan3", "Ghi nhận khiếu nại ở Về đích — giữ nguyên kết quả"]
      ]
    },
    "m-04": {
      blocks: [
        { round: "khoi-dong", run: 1, leave: "hoan-thanh", from: "14:02:00", to: "14:38:30", events: [
          ["14:03:24", "Phán quyết Đúng", "KD-0002", "3", "+10", "admin"]] }
      ],
      adjust: []
    }
  };

  /* m-02 lấy biên bản THẬT từ nhật ký event điểm (mock/ops-data.js, FR-021):
     trạng thái demo chọn mốc chốt trận hoặc mốc huỷ trận của kịch bản. */
  var OPS = window.KD_OPS || null;
  var OPS_STATE = { "m02-chot": "ket-qua", "m02-bo-do": "ket-qua-bo-do" };
  var VERDICT = { dung: "Đúng", sai: "Sai", huy: "Huỷ kết quả" };

  /* Renderer dùng chung: assets/admin-ui.js (KD_UI); helper riêng của trang ở dưới */
  var esc = KD.esc, D = window.KD_ADMIN;
  var U = window.KD_UI;
  var $ = U.$, btn = U.btn, status = U.status, emptyBox = U.emptyBox, alertBox = U.alertBox, table = U.table, tabs = U.tabs;
  function syncUrl() { U.setUrl("results.html?match=" + st.match + "&tab=" + st.tab); }
  function userById(id) { return D.users.filter(function (u) { return u.id === id; })[0]; }
  function contestOf(m) { return D.contests.filter(function (c) { return c.id === m.contestId; })[0]; }
  function fmtDelta(n) { return n > 0 ? "+" + n : KD.fmtScore(n); }

  /* ---------------- trạng thái ---------------- */
  var st = { match: KD.param("match") || "m-01", tab: KD.param("tab") || "ket-qua", demo: "binh-thuong" };
  if (!D.matches.some(function (m) { return m.id === st.match; })) st.match = "m-01";
  if (["ket-qua", "bien-ban", "xuat"].indexOf(st.tab) < 0) st.tab = "ket-qua";

  KD.renderShell({ active: "results", breadcrumb: [{ label: S.crumb, href: "results.html" }, { label: "" }], backHref: "dashboard.html" });
  var main = $("#kd-main");
  main.classList.add("rs-page");

  /* Trận như màn thấy: m-02 ở trạng thái demo m02-* được dựng từ nhật ký event
     của kịch bản (đã đóng sổ); mọi trận khác lấy nguyên KD_ADMIN. */
  function matchById(id) {
    var m = D.matches.filter(function (x) { return x.id === id; })[0];
    if (m.id !== "m-02" || !OPS || !OPS_STATE[st.demo]) return m;
    var o = OPS[OPS_STATE[st.demo]];
    var v = Object.assign({}, m, { status: "FINISHED", closedReason: o.closure.closedReason, closedAt: o.closure.at, reason: o.closure.reason, closedByUser: o.closure.by, ops: o });
    v.final = m.seats.map(function (s) { return { no: s.no, score: o.scores[s.no] }; });
    if (v.closedReason === "hoan-thanh") rankWithTieBreak(v.final, o.events, m.seats);
    return v;
  }
  /* Xếp hạng dùng chung KD.tieBreak.rank với phòng chờ — hai màn không được lệch nhau. */
  function rankWithTieBreak(final, events, seats) {
    var scores = {};
    final.forEach(function (f) { scores[f.no] = f.score; });
    var seatList = final.map(function (f) { var s = (seats || []).filter(function (x) { return x.no === f.no; })[0]; return { no: f.no, forfeit: !!(s && s.forfeit) }; });
    var r = KD.tieBreak.rank(scores, seatList, events);
    final.forEach(function (f) { f.rank = r.ranks[f.no]; f.tieBreak = r.group.indexOf(f.no) >= 0; });
  }
  function isForfeit(m, no) { return m.seats.some(function (s) { return s.no === no && s.forfeit; }); }
  function finalRows(m) {
    var final = m.final.map(function (f) { return { no: f.no, score: f.score, rank: f.rank, tieBreak: f.tieBreak }; });
    if (st.demo === "dong-hang" && m.id === "m-01") {
      final = [{ no: 1, score: 210 }, { no: 2, score: 120 }, { no: 3, score: 120 }, { no: 4, score: 0 }];
      rankWithTieBreak(final, [], m.seats);
    }
    return final.map(function (f) {
      var seat = m.seats.filter(function (s) { return s.no === f.no; })[0];
      var tie = f.rank && final.filter(function (x) { return x.rank === f.rank && !isForfeit(m, x.no); }).length > 1;
      var rank = seat.forfeit ? null : f.rank;
      return { no: f.no, name: seat.name, school: seat.school, forfeit: !!seat.forfeit, score: f.score, rank: rank, tie: rank != null && tie, tieBreak: !!f.tieBreak };
    });
  }
  function scoreTable(m) {
    var done = m.closedReason === "hoan-thanh";
    var rows = finalRows(m);
    if (done) rows.sort(function (a, b) { return (a.rank == null ? 99 : a.rank) - (b.rank == null ? 99 : b.rank) || a.no - b.no; });
    var cols = (done ? [{ label: S.cRank, w: "96px" }] : []).concat([{ label: S.cSeat, w: "72px" }, { label: S.cName }, { label: S.cSchool, cls: "kd-col-optional" }, { label: done ? S.cScore : S.cScoreAtClose, w: "110px" }]);
    return table(cols, rows.map(function (r) {
      var nameHtml = '<span class="rs-name">' + esc(r.name) + "</span>" + (r.forfeit ? ' <span class="kd-pill">' + KD.icon("stop") + esc(VI.seat.forfeit) + "</span>" : "") +
        (done && r.rank === 1 ? ' <span class="kd-pill" data-tone="ok">' + KD.icon("trophy") + esc(S.winner) + "</span>" : "") +
        (done && r.tieBreak ? ' <span class="kd-pill" data-tone="info">' + KD.icon("star") + esc(S.tieBreak) + "</span>" : "");
      var cells = [esc(VI.fmt(S.seatN, { n: r.no })), nameHtml, esc(r.school), '<strong class="kd-num">' + esc(KD.fmtScore(r.score)) + "</strong>"];
      if (done) cells.unshift('<strong class="kd-num">' + (r.rank == null ? '<span title="' + esc(S.noRank) + '" aria-label="' + esc(S.noRank) + '">—</span>' : esc(r.tie ? VI.fmt(S.tieRank, { n: r.rank }) : String(r.rank))) + "</strong>");
      return cells;
    }), { caption: S.finalTitle });
  }
  /* compact: danh sách lần chạy — "Hoàn thành" là trạng thái bình thường ⇒ chỉ icon (nhãn ở
     title/aria-label); "Trận bỏ dở" giữ icon + chữ */
  function closedStatus(m, compact) {
    var done = VI.matchClosedReason["hoan-thanh"];
    if (m.closedReason === "hoan-thanh") {
      return compact ? '<span class="kd-status" data-tone="ok" title="' + esc(done) + '">' + KD.icon("check-circle", { label: done }) + "</span>" : status("ok", "check-circle", done);
    }
    return status("warn", "stop", VI.matchClosedReason["bo-do"]);
  }
  /* Khoảng giờ của trận: cùng ngày thì giờ kết thúc chỉ ghi giờ; qua nửa đêm thì ghi cả ngày (như contests.js) */
  function span(m, endFmt) {
    var same = KD.fmtTime(m.startedAt, "dd/MM/yyyy") === KD.fmtTime(m.closedAt, "dd/MM/yyyy");
    return KD.fmtTime(m.startedAt, "dd/MM/yyyy HH:mm") + " – " + KD.fmtTime(m.closedAt, same ? endFmt : "dd/MM/yyyy " + endFmt);
  }
  function facts(m) {
    var c = contestOf(m), u = userById(CLOSED_BY[m.id]);
    var by = m.closedByUser ? m.closedByUser.name : u ? u.displayName : "—";
    var items = [[S.closedLabel, closedStatus(m)]];
    if (m.closedReason === "bo-do") items.push([S.reason, esc(m.reason)]);
    items.push([S.time, '<span class="kd-num">' + esc(span(m, "HH:mm:ss")) + "</span>"],
      [S.closedBy, esc(by)], [S.mode, esc(VI.answerMode[c.mode])], [S.purpose, esc(VI.matchPurpose[c.matchPurpose])]);
    return '<dl class="rs-facts">' + items.map(function (i) { return "<div" + (i[0] === S.reason ? ' class="rs-facts__wide"' : "") + "><dt>" + esc(i[0]) + "</dt><dd>" + i[1] + "</dd></div>"; }).join("") + "</dl>";
  }
  function notClosed(m) {
    var lobby = m.status === "LOBBY";
    return '<div class="kd-card">' + emptyBox("clock-circle", S.notClosed,
      btn(lobby ? S.openLobby : S.openConsole, { kind: "primary", icon: lobby ? "team" : "desktop", href: lobby ? "match-lobby.html" : "console.html" })) + "</div>";
  }

  /* ======== Tab Kết quả (S-28) ======== */
  function renderResult(m) {
    if (m.status !== "FINISHED") return notClosed(m);
    return '<div class="kd-stack">' +
      (st.demo === "dong-hang" && m.id === "m-01" ? alertBox("warning", S.tieDemo) : "") +
      '<div class="rs-result"><section class="kd-card rs-facts-card">' + facts(m) + "</section>" +
      '<section class="kd-card" aria-label="' + esc(S.finalTitle) + '"><h2 class="kd-section-title">' + esc(S.finalTitle) + "</h2>" + scoreTable(m) +
      (m.closedReason === "bo-do" ? '<p class="kd-muted rs-note">' + KD.icon("info-circle") + " " + esc(S.abandonedNote) + "</p>" : "") + "</section></div></div>";
  }

  /* ======== Tab Biên bản (S-28) ======== */
  /* Câu theo phiên bản đã lên sóng (FR-020); thành phần VCNV tra theo id "vc-xx#n" */
  function qCell(ref) {
    if (!ref) return "—";
    if (ref.indexOf("#") > 0) {
      var part = D.obstaclePartById(ref), k = ref.split("#")[1];
      return '<span class="kd-subtle">' + esc(k === "cnv" ? S.center : VI.fmt(S.rowN, { n: k })) + "</span><br><span>" + KD.md(part ? part.prompt : "", true) + "</span>";
    }
    /* Bản câu chỉ ghi khi câu đã sửa sau lần đầu — bản 1 là mặc định, không cần nói */
    var q = D.questionById(ref);
    return "<span>" + KD.md(q ? q.prompt : "", true) + "</span>" + (q && q.version > 1 ? ' <span class="kd-subtle">' + esc(VI.fmt(S.version, { n: q.version })) + "</span>" : "");
  }
  function deltaText(d) { return Object.keys(d).map(function (k) { return fmtDelta(d[k]); }).join(" · "); }
  /* Chuẩn hoá một dòng biên bản: { at, what, ref, seats, delta, by, reason, revert } */
  function fromFixture(day) {
    return function (e) { return { at: day + "T" + e[0] + "+07:00", what: e[1], ref: e[2], seats: e[3], delta: e[4], by: e[5], reason: e[6], revert: !!e[7] }; };
  }
  function fromOps(e) {
    var seats = e.tieBreak ? e.tieBreak.seats : Object.keys(e.deltas).map(Number);
    var u = userById(e.by);
    var ref = e.questionId || (e.obstacle ? e.obstacle.setId + "#" + (e.obstacle.row === "obstacle" ? "cnv" : e.obstacle.row) : null);
    return { at: e.at, what: e.label + (e.verdict && VERDICT[e.verdict] && e.kind === "JUDGE" ? " — " + VERDICT[e.verdict] : ""), ref: ref,
      seats: seats.join(" · ") || "—", delta: Object.keys(e.deltas).length ? deltaText(e.deltas) : null,
      by: u ? u.username : e.by, reason: e.reason, revert: e.kind === "REVERT" };
  }
  /* Nhóm event của nhật ký thành khối theo (vòng, lần chạy); event không thuộc vòng
     (điều chỉnh tay và hoàn nguyên của nó) tách sang mục riêng (FR-017, FR-018). */
  function opsReport(m) {
    var blocks = [], adjust = [], last = null;
    m.ops.events.forEach(function (e) {
      if (!e.round) { adjust.push(fromOps(e)); return; }
      var key = e.round + "#" + e.run;
      if (!last || last.key !== key) { last = { key: key, round: e.round, run: e.run, leave: "hoan-thanh", from: e.at, to: e.at, events: [] }; blocks.push(last); }
      last.to = e.at; last.events.push(fromOps(e));
    });
    /* Trận huỷ giữa vòng: vòng đang chạy không có cửa ra nào trong bốn giá trị */
    if (m.closedReason === "bo-do" && blocks.length) blocks[blocks.length - 1].leave = null;
    return { blocks: blocks, adjust: adjust, full: true };
  }
  function eventTable(list) {
    var cols = [{ label: S.eTime, w: "92px" }, { label: S.eWhat, w: "24%" }, { label: S.eQuestion }, { label: S.eSeat, w: "84px" }, { label: S.eDelta, w: "130px" }, { label: S.eActor, w: "120px", cls: "kd-col-optional-md" }];
    return table(cols, list.map(function (e) {
      return { cls: e.revert ? "rs-revert" : "", cells: [
        '<span class="kd-num">' + esc(KD.fmtTime(e.at, "HH:mm:ss")) + "</span>",
        /* nội dung dòng hoàn nguyên đã mở đầu bằng «Hoàn nguyên» ⇒ chỉ thêm icon có nhãn để dò bằng mắt */
        (e.revert ? '<span class="kd-status" data-tone="warn">' + KD.icon("history", { label: S.revert }) + "</span> " : "") + esc(e.what) +
          (e.reason ? '<br><span class="kd-subtle">' + esc(S.aReason) + ": " + esc(e.reason) + "</span>" : ""),
        qCell(e.ref), esc(e.seats == null ? "—" : e.seats),
        '<strong class="kd-num">' + esc(e.delta == null ? "—" : e.delta) + "</strong>", esc(e.by)] };
    }));
  }
  function renderReport(m) {
    if (m.status !== "FINISHED") return notClosed(m);
    var c = contestOf(m), day = m.startedAt.slice(0, 10), R;
    if (m.ops) R = opsReport(m);
    else {
      var F = REPORT[m.id] || { blocks: [], adjust: [] }, conv = fromFixture(day);
      R = { full: false, adjust: F.adjust.map(conv), blocks: F.blocks.map(function (b) {
        return { round: b.round, run: b.run, leave: b.leave, from: day + "T" + b.from + "+07:00", to: day + "T" + b.to + "+07:00", events: b.events.map(conv) };
      }) };
    }
    var blocks = R.blocks.map(function (b) {
      var tone = b.leave === "hoan-thanh" ? "ok" : b.leave === "ket-thuc-som" ? "info" : "warn";
      var leaveHtml = b.leave ? status(tone, tone === "ok" ? "check-circle" : tone === "info" ? "pause-circle" : "history", S.leave[b.leave])
        : status("warn", "stop", S.leaveOpen);
      return '<section class="rs-block" aria-label="' + esc(VI.rounds[b.round] + " — " + S.runOf + " " + b.run) + '">' +
        '<header class="rs-block__head"><h3>' + esc(VI.rounds[b.round] || b.round) + "</h3>" +
          '<span class="rs-field"><span class="kd-subtle">' + esc(S.leaveVia) + ":</span> " + leaveHtml + "</span>" +
          '<span class="rs-field"><span class="kd-subtle">' + esc(S.runOf) + ':</span> <strong class="kd-num">' + b.run + "</strong></span>" +
          '<span class="rs-field kd-subtle kd-num">' + esc(KD.fmtTime(b.from, "HH:mm:ss")) + " – " + esc(KD.fmtTime(b.to, "HH:mm:ss")) + "</span></header>" +
        (b.events.length ? eventTable(b.events) : '<p class="kd-subtle">' + esc(S.noExcerpt) + "</p>") + "</section>";
    }).join("");
    var adjust = R.adjust.length ? '<section class="rs-block"><header class="rs-block__head"><h3>' + esc(S.adjustTitle) + "</h3></header>" +
      eventTable(R.adjust) + "</section>" : "";
    return '<article class="kd-card rs-report" aria-labelledby="rs-report-h">' +
      '<div class="kd-row kd-row--between rs-report__head"><div class="kd-stack kd-stack--tight" style="gap:2px"><h2 class="kd-section-title" style="margin:0" id="rs-report-h">' + esc(S.reportTitle) + " — " + esc(c.name) + " · " + esc(VI.fmt(S.runNo, { n: m.runNo })) + "</h2>" +
        '<span class="kd-row">' + closedStatus(m) + '<span class="kd-subtle kd-num">' + esc(span(m, "HH:mm")) + " " + esc(S.localTime) + "</span></span></div>" +
        '<div class="kd-row kd-noprint">' + btn(S.print, { icon: "profile", attrs: ' data-act="print"' }) + (canExport() ? btn(S.exportReport, { kind: "primary", icon: "export", attrs: ' data-act="x-report"' }) : "") + "</div></div>" +
      (m.closedReason === "bo-do" ? alertBox("warning", S.abandonedLabel, esc(S.reason + ": " + m.reason)) : "") +
      (R.full ? "" : '<p class="kd-subtle kd-noprint">' + esc(S.excerpt) + "</p>") + blocks + adjust +
      '<section class="rs-block"><header class="rs-block__head"><h3>' + esc(S.finalTitle) + "</h3></header>" + scoreTable(m) + "</section></article>";
  }

  /* ======== Tab Xuất (S-29) ======== */
  function renderExport(m) {
    var c = contestOf(m), closed = m.status === "FINISHED";
    var runs = D.matches.filter(function (x) { return x.contestId === c.id; }).map(function (x) { return matchById(x.id); });
    if (!canExport()) return '<div class="kd-card">' + emptyBox("lock", S.noPerm, "") + "</div>";
    var full = '<ul class="rs-runs-inline">' + runs.map(function (x) {
      return "<li>" + esc(VI.fmt(S.runNo, { n: x.runNo })) + " · " + (x.status === "FINISHED" ? closedStatus(x, true) : '<span class="kd-pill" data-tone="warn">' + KD.icon("warning") + esc(S.xFullOpen) + "</span>") + "</li>";
    }).join("") + "</ul>";
    return '<div class="kd-stack">' +
      '<div class="rs-export">' +
      '<section class="kd-card kd-stack"><h2 class="kd-section-title" style="margin:0">' + esc(S.xReportTitle) + "</h2>" +   /* «In biên bản» nằm ở tab Biên bản — một việc một chỗ */
        '<div class="kd-row">' + btn(S.exportReport, { kind: "primary", icon: "export", attrs: ' data-act="x-report"' }) + "</div></section>" +
      '<section class="kd-card kd-stack"><h2 class="kd-section-title" style="margin:0">' + esc(S.xFullTitle) + '</h2><p class="kd-muted">' + esc(S.xFullBody) + "</p>" +
        "<strong>" + esc(c.name) + "</strong>" + full +
        '<p class="kd-subtle">' + KD.icon("warning") + " " + esc(S.xFullContent) + "</p>" +
        '<div class="kd-row">' + btn(S.xFullBtn, { kind: "primary", icon: "export", attrs: ' data-act="x-full"' }) + "</div></section>" +
      '<section class="kd-card kd-stack"><h2 class="kd-section-title" style="margin:0">' + esc(S.xShortTitle) + '</h2><p class="kd-muted">' + esc(S.xShortBody) + "</p>" +
        (!closed ? alertBox("error", S.xShortRejectTitle, esc(S.xShortReject)) : "") +
        (closed && m.closedReason === "bo-do" ? alertBox("warning", S.abandonedLabel, esc(S.xShortAbandoned)) : "") +
        '<div class="kd-row">' + btn(S.xShortBtn, { kind: "primary", icon: "export", attrs: ' data-act="x-short"' }) + "</div></section>" +
      "</div></div>";
  }
  /* Thiếu quyền xuất ⇒ ẩn tab Xuất và nút xuất thay vì hiện nút bấm rồi báo lỗi */
  function canExport() { return st.demo !== "khong-quyen"; }
  function doExport(b, what, reject) {
    if (!canExport()) { KD.mockAsync({ btn: b, loading: S.exporting, fail: true, error: S.noPerm }); return; }
    if (reject) { KD.mockAsync({ btn: b, loading: S.exporting, fail: true, error: S.xShortRejectTitle + ": " + S.xShortReject }); return; }
    KD.mockAsync({ btn: b, loading: S.exporting, fail: st.demo === "xuat-that-bai", error: VI.fmt(S.exportFail, { what: what }), success: VI.fmt(S.exported, { what: what }) });
  }

  /* ======== Khung trang ======== */
  function render() {
    /* Thiếu quyền xuất thì tab Xuất không có ⇒ ?tab=xuat rơi về tab mặc định, không hiện nội dung của tab ẩn */
    if (st.tab === "xuat" && !canExport()) { st.tab = "ket-qua"; syncUrl(); }
    var m = matchById(st.match);
    var c = contestOf(m);
    var crumb = document.querySelector(".kd-header__crumb [aria-current]");
    if (crumb) crumb.textContent = c.name + " · " + VI.fmt(S.runNo, { n: m.runNo });
    var runs = '<nav class="kd-card rs-runs kd-noprint" aria-labelledby="rs-runs-h"><h2 class="kd-section-title" id="rs-runs-h">' + esc(S.runsTitle) + "</h2>" +
      D.contests.map(function (ct) {
        return '<div class="rs-runs__group"><span class="kd-subtle">' + esc(ct.name) + "</span><ul>" + D.matches.filter(function (x) { return x.contestId === ct.id; }).map(function (y) {
          var x = matchById(y.id), on = x.id === m.id;
          var stHtml = x.status === "FINISHED" ? closedStatus(x, true) : status(x.status === "RUNNING" ? "info" : "", x.status === "RUNNING" ? "play-circle" : "clock-circle", VI.matchStatus[x.status]);
          return '<li><a href="results.html?match=' + x.id + "&amp;tab=" + st.tab + '" data-match="' + x.id + '" class="rs-run' + (on ? " is-on" : "") + '"' + (on ? ' aria-current="true"' : "") + "><strong>" + esc(VI.fmt(S.runNo, { n: x.runNo })) + "</strong>" + stHtml + "</a></li>";
        }).join("") + "</ul></div>";
      }).join("") + "</nav>";
    var picker = '<label class="rs-pick kd-noprint"><span>' + esc(S.runPick) + '</span><select id="rs-pick" class="ant-input ant-input-outlined ant-input-css-var">' +
      D.contests.map(function (ct) {
        return '<optgroup label="' + esc(ct.name) + '">' + D.matches.filter(function (x) { return x.contestId === ct.id; }).map(function (y) {
          var x = matchById(y.id);
          var stText = x.status === "FINISHED" ? VI.matchClosedReason[x.closedReason] : VI.matchStatus[x.status];
          return '<option value="' + x.id + '"' + (x.id === m.id ? " selected" : "") + ">" + esc(VI.fmt(S.runNo, { n: x.runNo }) + " — " + stText) + "</option>";
        }).join("") + "</optgroup>";
      }).join("") + "</select></label>";
    var tabItems = [{ id: "ket-qua", label: S.tabs.result }, { id: "bien-ban", label: S.tabs.report }].concat(canExport() ? [{ id: "xuat", label: S.tabs.export }] : []);
    var body;
    if (st.demo === "loi") body = '<div class="kd-card">' + emptyBox("close-circle", VI.empty.loadError, btn(VI.actions.retry, { kind: "primary", icon: "history", attrs: ' data-act="retry"' }), "err") + "</div>";
    else body = st.tab === "bien-ban" ? renderReport(m) : st.tab === "xuat" ? renderExport(m) : renderResult(m);
    main.innerHTML = '<div class="rs-layout">' + runs + '<div class="rs-main">' + picker +
      tabs(tabItems, st.tab,
        function (id) { return "results.html?match=" + st.match + "&tab=" + id; }, S.crumb, { cls: "kd-noprint" }) +
      '<div role="tabpanel">' + body + "</div></div></div>";
  }

  main.addEventListener("change", function (e) {
    if (e.target.id === "rs-pick") { st.match = e.target.value; syncUrl(); render(); }
  });
  main.addEventListener("click", function (e) {
    var t = e.target.closest("a[data-tab]");
    if (t) { e.preventDefault(); st.tab = t.dataset.tab; syncUrl(); render(); return; }
    var r = e.target.closest("a[data-match]");
    if (r) { e.preventDefault(); st.match = r.dataset.match; syncUrl(); render(); return; }
    var b = e.target.closest("[data-act]");
    if (!b) return;
    var m = matchById(st.match);
    switch (b.dataset.act) {
      case "print":
        /* In luôn từ tab Biên bản để bản in là biên bản, không phải trang xuất */
        if (st.tab !== "bien-ban") { st.tab = "bien-ban"; syncUrl(); render(); }
        setTimeout(function () { window.print(); }, 50);
        break;
      case "x-report": doExport(b, S.whatReport, false); break;
      case "x-full": doExport(b, S.whatFull, false); break;
      case "x-short": doExport(b, S.whatShort, m.status !== "FINISHED"); break;
      case "retry": KD.mockAsync({ btn: b, loading: VI.toast.loading }).then(function () { st.demo = "binh-thuong"; bar.set("binh-thuong", true); render(); }); break;
    }
  });

  var bar = KD.renderDemoBar({
    states: [{ id: "binh-thuong", label: S.states.normal }].concat(OPS ? [{ id: "m02-chot", label: S.states.m02Done }, { id: "m02-bo-do", label: S.states.m02Abandoned }] : [])
      .concat([{ id: "dong-hang", label: S.states.tie }, { id: "xuat-that-bai", label: S.states.fail },
      { id: "khong-quyen", label: S.states.noPerm }, { id: "loi", label: S.states.error }]),
    onChange: function (id) {
      st.demo = id;
      if (OPS_STATE[id]) { st.match = "m-02"; syncUrl(); }
      else if (id === "dong-hang") { st.match = "m-01"; syncUrl(); }
      render();
    }
  });
})();
