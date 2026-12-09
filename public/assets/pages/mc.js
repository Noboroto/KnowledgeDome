/* ============================================================================
   S-04 Màn MC · S-26 Duyệt giành quyền điều khiển (specs/009 US-004;
   specs/001 US-004 — QĐ-093, STATE-039)
   ----------------------------------------------------------------------------
   - Họ Vận hành trận nhưng CHỈ ĐỌC: câu hỏi + đáp án chữ rất to, tóm tắt điểm,
     khuyến nghị lượt (FR-041), quyền điều khiển, hàng đợi tín hiệu chỉ xem.
     Màn không có nút điều khiển trận nào (FR-036) — MC phán quyết bằng LỜI.
   - Đáp án tới màn này MỌI LÚC vì phiên MC giữ PERM-045 (GR-037 C2), tra qua
     KD_ADMIN; ngữ cảnh mốc (hàng đợi, khuyến nghị, phiên điều khiển) từ KD_OPS.
   - BỀ MẶT GHI DUY NHẤT: prompt duyệt / từ chối cú giành quyền điều khiển khi
     phiên admin đang giữ mất kết nối (FR-037). Prompt không có nút đóng hay bỏ
     qua (FR-039), không đè lên câu hỏi — đồng hồ và vòng vẫn chạy (FR-040).
   - Banner tạm dừng KHÔNG phủ màn này (FR-055a) — chỉ hiện chữ trạng thái.
   - Chủ đề của contest không áp lên màn MC (FR-072b).
   ========================================================================== */
(function () {
  "use strict";

  var ST = window.KD_STAGE, A = window.KD_ADMIN, OPS = window.KD_OPS;
  var esc = KD.esc, fmt = VI.fmt;

  var S = {
    title: "Màn MC",
    readOnly: "Chỉ đọc",
    paused: "Đang tạm dừng",
    /* Trước mốc câu khép (tuyệt đối không đọc) và sau mốc mà không công bố là HAI nhãn khác nhau */
    ansPrivate: "Đáp án — chỉ bạn thấy",
    ansPublished: "Đáp án — đã công bố",
    ansNotPublished: "Đáp án — không công bố",
    cnvPrivate: "Chướng ngại vật — chỉ bạn thấy",
    cnvPublished: "Chướng ngại vật — đã công bố",
    noAnswer: "Không tra được đáp án của câu này trong kho đề",
    auditNote: "Lần xem đáp án này được ghi vào nhật ký thao tác",
    closure: "Lý do đóng sổ: {r}",
    coord: "Điều phối",
    control: "Quyền điều khiển",
    holder: "Đang giữ: {name}",
    online: "Đang kết nối",
    offlineSince: "Mất kết nối từ {t}",
    noHolder: "Chưa phiên admin nào giữ quyền",
    takeoverHist: "Lần giành quyền gần nhất: {name} lúc {t} — {s}",
    takeoverStatus: { "da-duyet": "MC đã duyệt", "tu-choi": "MC đã từ chối", "cho-mc-duyet": "Chờ MC duyệt" },
    rec: "Khuyến nghị lượt",
    recNone: "Không có khuyến nghị ở mốc này.",
    recBasis: "Căn cứ: {list}",
    recBasisItem: "ghế {seat} {score} điểm",
    score: "Bảng điểm",
    notice: VI.scoreNotice,
    noticeAria: VI.scoreNotice.aria,
    queue: "Hàng đợi",
    queuePending: "{n} chờ ban tổ chức duyệt",
    queueActive: "Đang hoạt động ({n})",
    queueHistory: "Lịch sử ({n})",
    queueEmpty: "Hàng đợi đang trống.",
    historyEmpty: "Chưa có lượt bấm nào.",
    queueAll: "Xem toàn bộ ({n})",
    queueAllAria: "Xem toàn bộ {n} lượt bấm trong ngăn bên phải",
    drawerTitle: "Hàng đợi — toàn bộ",
    first: "Bấm đầu tiên · {t}",
    later: "Thứ {n} · chậm hơn {gap}",
    gapS: "{s} giây",
    gapM: "{m} phút {s} giây",
    drawerClose: "Đóng",
    sigType: { chuong: "Chuông", "chon-hang": "Chọn hàng ngang", "mo-cnv": "Mở chướng ngại vật", cuop: "Cướp quyền" },
    sigOutcome: {
      "thuc-thi": ["Thực thi", "check-circle", "ok"], "bi-tu-choi": ["Bị từ chối", "close-circle", "err"],
      "tro": ["Không tính — đã có người giành trước", "stop", null], "cho-duyet": ["Chờ ban tổ chức duyệt", "clock-circle", "warn"]
    },
    sigRow: "hàng {n}",
    sigByAdmin: "ban tổ chức chọn theo lời thí sinh",
    opsMissing: "Không tải được dữ liệu điều phối.",
    /* Prompt giành quyền — STATE-039 */
    tkTag: "Cần MC quyết",
    tkTitle: "Duyệt yêu cầu giành quyền điều khiển?",
    tkWho: "{by} xin nhận quyền điều khiển trận lúc {t}.",
    tkWhy: "Phiên đang giữ quyền — {holder} — mất kết nối từ {since}.",
    tkApproveEffect: "Duyệt: quyền chuyển sang {by} ngay.",
    tkRejectEffect: "Từ chối: quyền ở nguyên {holder}; {by} xin lại được nếu phiên kia vẫn mất kết nối.",
    tkApprove: "Duyệt — chuyển quyền cho {by}",
    tkReject: "Từ chối — giữ quyền ở {holder}",
    tkSending: "Đang gửi quyết định…",
    tkApproved: "Đã duyệt — quyền điều khiển chuyển cho {by}",
    tkRejected: "Đã từ chối — quyền điều khiển giữ ở {holder}",
    tkAlready: "Yêu cầu này đã có quyết định — lần bấm sau không có tác dụng"
  };

  var mcUser = A.users.filter(function (u) { return u.roles.indexOf("mc") >= 0; })[0];
  var bar = document.getElementById("mc-bar");
  var main = document.getElementById("mc-main");
  var clockH = null;
  var decision = null;   /* quyết định của MC cho cú giành ở ảnh chụp đang xem */

  function userName(u) { return u ? u.name : ""; }

  /* ---------- đáp án: tra kho đề (PERM-045) ---------- */
  function lookupAnswer(q) {
    if (q.obstacle) {
      var part = A.obstaclePartById(q.obstacle.setId + "#" + (q.obstacle.row === "center" ? "cnv" : q.obstacle.row));
      return part ? part.answer : null;
    }
    var x = q.id ? A.questionById(q.id) : null;
    return x ? x.answer : null;
  }
  function answerHtml(sc) {
    var q = sc.question;
    var ans = lookupAnswer(q);
    if (ans == null) return '<p class="kd-status" data-tone="err">' + KD.icon("warning") + esc(S.noAnswer) + "</p>";
    if (q.phase !== "closed") return ST.answerBox(S.ansPrivate, ans, " data-private", "lock");
    /* Câu khép: ảnh chụp public mang đáp án ⇔ đã công bố (cờ bật, không Huỷ kết quả, không đóng tay) */
    return q.answer != null ? ST.answerBox(S.ansPublished, ans, "", "eye") : ST.answerBox(S.ansNotPublished, ans, " data-private", "stop");
  }
  function obstacleAnswerHtml(sc, ops) {
    if (!sc.vcnv) return "";
    var setId = (sc.question && sc.question.obstacle && sc.question.obstacle.setId) || (ops && ops.vcnv && ops.vcnv.setId);
    var set = A.obstacleSets.filter(function (s) { return s.id === setId; })[0];
    if (!set) return "";
    var open = sc.vcnv.obstacle && sc.vcnv.obstacle.state === "mo";
    return ST.answerBox(open ? S.cnvPublished : S.cnvPrivate, set.keyword, open ? "" : " data-private", open ? "eye" : "lock");
  }
  /* Màn có THẬT SỰ trả đáp án ra không — quyết định icon "lần xem được ghi nhật ký" */
  function answerShown(sc, ops) {
    if (sc.match.status === "FINISHED") return false;
    if (sc.question && lookupAnswer(sc.question) != null) return true;
    return obstacleAnswerHtml(sc, ops) !== "";
  }

  /* Điều chỉnh điểm (chỉnh tay, hoàn nguyên) xảy ra từ ảnh chụp liền trước tới mốc này —
     đọc từ nhật ký event điểm, không nhân bản số liệu */
  var CORRECTION = { SCORE_ADJUST: "adjust", REVERT: "revert" };
  function correctionsAt(id) {
    var cur = OPS && OPS[id];
    if (!cur) return [];
    var t = Date.parse(cur.at), prevT = -Infinity;
    Object.keys(OPS).forEach(function (k) { var x = Date.parse(OPS[k].at); if (x < t && x > prevT) prevT = x; });
    var out = [];
    cur.events.forEach(function (e) {
      var at = Date.parse(e.at);
      if (!CORRECTION[e.kind] || at <= prevT || at > t) return;
      Object.keys(e.deltas).forEach(function (no) { out.push({ at: e.at, seat: +no, delta: e.deltas[no], kind: CORRECTION[e.kind] }); });
    });
    return out;
  }
  function noticesHtml(list) {
    if (!list.length) return "";
    return '<ul class="mc-notices" aria-label="' + esc(S.noticeAria) + '">' + list.map(function (c) {
      var d = c.delta > 0 ? "+" + c.delta : KD.fmtScore(c.delta);
      return "<li>" + KD.icon("info-circle") + "<span>" + esc(fmt(S.notice[c.kind], { n: c.seat, d: d })) + "</span>" +
        '<time class="kd-subtle" datetime="' + esc(c.at) + '">' + KD.fmtTime(c.at) + "</time></li>";
    }).join("") + "</ul>";
  }

  /* ---------- các khối bên phải ---------- */
  function controlHtml(ops) {
    var c = ops.control;
    var holder = c.holder, connected = c.connected, since = c.disconnectedSince;
    if (decision && decision.kind === "approve") { holder = decision.by; connected = true; since = null; }
    if (!holder) return '<p class="kd-muted">' + esc(S.noHolder) + "</p>";
    /* bình thường ⇒ chỉ icon (chữ ở aria-label/title); mất kết nối ⇒ icon + chữ */
    var status = connected
      ? '<span class="kd-status" data-tone="ok" title="' + esc(S.online) + '">' + KD.icon("check-circle", { label: S.online }) + "</span>"
      : '<span class="kd-status" data-tone="warn">' + KD.icon("warning") + esc(fmt(S.offlineSince, { t: KD.fmtTime(since) })) + "</span>";
    var last = c.takeovers[c.takeovers.length - 1];
    var lastStatus = last && (decision && last.status === "cho-mc-duyet" ? (decision.kind === "approve" ? "da-duyet" : "tu-choi") : last.status);
    /* icon "đang kết nối" đứng cùng dòng với tên; mất kết nối thì xuống dòng riêng cho dễ thấy */
    var head = connected
      ? '<span class="kd-row kd-row--nowrap"><span class="mc-strong">' + esc(fmt(S.holder, { name: userName(holder) })) + "</span>" + status + "</span>"
      : '<span class="mc-strong">' + esc(fmt(S.holder, { name: userName(holder) })) + "</span>" + status;
    return '<div class="kd-stack kd-stack--tight">' + head +
      (last ? '<span class="kd-subtle">' + esc(fmt(S.takeoverHist, { name: userName(last.by), t: KD.fmtTime(last.at), s: S.takeoverStatus[lastStatus] || lastStatus })) + "</span>" : "") +
      "</div>";
  }

  function recHtml(ops) {
    var r = ops.recommendation;
    if (!r) return '<p class="kd-muted">' + esc(S.recNone) + "</p>";
    var basis = r.basis ? r.basis.map(function (b) {
      return fmt(S.recBasisItem, { seat: b.seat, score: KD.fmtScore(b.score) }) + (b.note ? " (" + b.note + ")" : "");
    }).join(" · ") : "";
    /* r.rule (mã GR-*, QĐ-*) là căn cứ đặc tả — không hiện trên giao diện */
    return '<p class="mc-rec__text">' + esc(r.text) + "</p>" +
      (basis ? '<p class="kd-subtle">' + esc(fmt(S.recBasis, { list: basis })) + "</p>" : "");
  }

  /* Thứ tự bấm của cú đua tốc độ (chuông, cướp quyền) trong cùng một câu: người đầu hiện giờ,
     người sau hiện chênh lệch so với người đầu — không hiện mốc mili-giây thô.
     Cùng cách tính với bàn điều khiển (console.js sigOrder). */
  var RACE = { chuong: true, cuop: true };
  function sigOrder(sig, ops) {
    var t = KD.fmtTime(sig.at, "HH:mm:ss");
    if (!RACE[sig.type]) return t;
    var group = ops.queue.history.filter(function (x) { return x.target === sig.target && x.type === sig.type; })
      .sort(function (a, b) { return Date.parse(a.at) - Date.parse(b.at); });
    var i = group.map(function (x) { return x.id; }).indexOf(sig.id);
    if (group.length < 2 || i < 0) return t;
    if (i === 0) return fmt(S.first, { t: t });
    var s = (Date.parse(sig.at) - Date.parse(group[0].at)) / 1000;
    var gap = s < 60 ? fmt(S.gapS, { s: s.toFixed(s < 10 ? 2 : 1).replace(".", ",") }) : fmt(S.gapM, { m: Math.floor(s / 60), s: Math.round(s % 60) });
    return fmt(S.later, { n: i + 1, gap: gap });
  }
  /* Đích ghi bằng mã câu (VD-0004) thì đọc ra tên câu theo nhãn event điểm; mã không hiện */
  function sigTarget(sig, ops) {
    if (!/^[A-Za-z]{2,}-\d+$/.test(sig.target)) return sig.target;
    var sc = KD.scenario;
    if (sc && sc.question && sc.question.id === sig.target) return "";
    var e = ops.events.filter(function (x) { return x.questionId === sig.target && x.label; })[0];
    return e ? e.label.replace(/ — .*$/, "").replace(/ \(.*$/, "").replace(/ · ghế \d+.*$/, "") : "";
  }
  function signalHtml(sig, ops) {
    var o = S.sigOutcome[sig.outcome] || [sig.outcome, "info-circle", null];
    var where = sigTarget(sig, ops);
    var line = [sigOrder(sig, ops)].concat(where ? [where] : [], sig.row ? [fmt(S.sigRow, { n: sig.row })] : [], sig.by === "admin" ? [S.sigByAdmin] : []).join(" · ");
    var ok = sig.outcome === "thuc-thi";
    return "<li" + (sig.outcome === "cho-duyet" ? " data-pending" : "") + (sig.outcome === "tro" ? " data-muted" : "") + ">" + ST.mark(sig.seat) +
      '<span class="mc-sig"><strong>' + esc(fmt(ST.S.seatN, { n: sig.seat }) + " · " + (S.sigType[sig.type] || sig.type)) + "</strong>" +
      '<span class="kd-queue__time">' + esc(line) + "</span></span>" +
      (ok ? '<span class="kd-status" data-tone="ok" title="' + esc(o[0]) + '">' + KD.icon(o[1], { label: o[0] }) + "</span>"
        : '<span class="mc-sig__state"><span class="kd-status"' + (o[2] ? ' data-tone="' + o[2] + '"' : "") + ">" + KD.icon(o[1]) + esc(o[0]) + "</span></span>") +
      (sig.verdict ? '<span class="kd-queue__actions">' + ST.verdictPill(sig.verdict, null) + "</span>" : "") + "</li>";
  }
  /* Màn MC đọc từ xa: khối hàng đợi chỉ giữ vài tín hiệu mới nhất (đang hoạt động đứng
     trước), phần còn lại xem trong ngăn kéo — nội dung chính không phải cuộn */
  var QUEUE_SHOWN = 3;
  /* history đã gồm cả tín hiệu đang hoạt động (mock/ops-data.js queueAt) ⇒ tổng là history,
     và danh sách gần nhất phải lọc trùng theo id */
  function recentSignals(ops) {
    var seen = {};
    return ops.queue.active.slice().reverse().concat(ops.queue.history.slice().reverse())
      .filter(function (s) { if (seen[s.id]) return false; seen[s.id] = 1; return true; }).slice(0, QUEUE_SHOWN);
  }
  function queueTotal(ops) { return ops.queue.history.length; }
  function sigList(list, ops) { return '<ul class="kd-queue">' + list.map(function (s) { return signalHtml(s, ops); }).join("") + "</ul>"; }
  function queueBriefHtml(ops) {
    var list = recentSignals(ops);
    if (!list.length) return '<p class="kd-muted">' + esc(S.historyEmpty) + "</p>";
    return sigList(list, ops);
  }
  function queueHtml(ops) {
    var active = ops.queue.active.slice().reverse(), history = ops.queue.history.slice().reverse();
    return '<h3 class="mc-subhead">' + esc(fmt(S.queueActive, { n: active.length })) + "</h3>" +
      (active.length ? sigList(active, ops) : '<p class="kd-muted">' + esc(S.queueEmpty) + "</p>") +
      '<h3 class="mc-subhead">' + esc(fmt(S.queueHistory, { n: history.length })) + "</h3>" +
      (history.length ? sigList(history, ops) : '<p class="kd-muted">' + esc(S.historyEmpty) + "</p>");
  }

  /* Bảng điểm MC: cờ mất kết nối lấy từ KD_OPS (dữ liệu vận hành, không có trên kênh public) */
  function seatsForMc(sc, ops) {
    return sc.seats.map(function (s) {
      var o = ops && ops.seats.filter(function (x) { return x.no === s.no; })[0];
      return o && o.connection === "mat-ket-noi" && s.status === "active" ? Object.assign({}, s, { status: "disconnected" }) : s;
    });
  }

  /* ---------- prompt giành quyền (STATE-039) ---------- */
  /* Bố cục ngang gọn (chữ trái, hai nút phải) đặt TRÊN khối câu hỏi: thấy ngay không cuộn */
  function takeoverHtml(ops) {
    var tk = ops.control.pendingTakeover;
    if (!tk || decision) return "";
    var p = { by: userName(tk.by), holder: userName(ops.control.holder), t: KD.fmtTime(tk.at), since: KD.fmtTime(ops.control.disconnectedSince) };
    return '<section class="kd-panel mc-takeover" data-attention role="alertdialog" aria-labelledby="mc-tk-t" aria-describedby="mc-tk-b">' +
      '<div class="kd-panel__body mc-takeover__body"><div class="mc-takeover__main">' +
        '<div class="mc-takeover__head"><span class="ant-tag ant-tag-filled ant-tag-warning">' + KD.icon("exclamation-circle") + "<span>" + esc(S.tkTag) + "</span></span>" +
        '<h2 class="mc-takeover__title" id="mc-tk-t" tabindex="-1">' + esc(S.tkTitle) + "</h2></div>" +
        '<div id="mc-tk-b" class="mc-takeover__text">' +
          "<p>" + esc(fmt(S.tkWho, p)) + " " + esc(fmt(S.tkWhy, p)) + "</p>" +
          "<p>" + esc(fmt(S.tkApproveEffect, p)) + "</p><p>" + esc(fmt(S.tkRejectEffect, p)) + "</p></div></div>" +
        '<div class="mc-takeover__actions">' +
          '<button type="button" class="ant-btn ant-btn-default ant-btn-color-default ant-btn-variant-outlined ant-btn-lg" data-decide="reject"><span class="ant-btn-icon">' + KD.icon("close") + "</span><span>" + esc(fmt(S.tkReject, p)) + "</span></button>" +
          '<button type="button" class="ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid ant-btn-lg" data-decide="approve"><span class="ant-btn-icon">' + KD.icon("check") + "</span><span>" + esc(fmt(S.tkApprove, p)) + "</span></button>" +
        "</div></div></section>";
  }

  /* ---------- dựng màn ---------- */
  function renderBar(sc, shown) {
    var m = sc.match;
    bar.innerHTML =
      '<button type="button" class="ant-btn ant-btn-text ant-btn-color-default ant-btn-variant-text ant-btn-icon-only" data-back aria-label="' + esc(VI.nav.back) + '" title="' + esc(VI.nav.back) + ' (Esc)"><span class="ant-btn-icon">' + KD.icon("arrow-left") + "</span></button>" +
      '<span class="kd-opsbar__title">' + esc(S.title) + "</span>" +
      '<span class="mc-bar__ctx kd-ellipsis">' + esc(m.contestName + " · " + ST.headline(sc)) + "</span>" +
      '<span class="ant-tag ant-tag-filled ant-tag-default">' + KD.icon("eye") + "<span>" + esc(S.readOnly) + "</span></span>" +
      '<span class="ant-tag ant-tag-filled ant-tag-processing"><span>' + esc(VI.matchStatus[m.status] || m.status) + "</span></span>" +
      (m.paused ? '<span class="ant-tag ant-tag-filled ant-tag-warning">' + KD.icon("pause-circle") + "<span>" + esc(S.paused) + "</span></span>" : "") +
      (shown ? '<span class="mc-audit" title="' + esc(S.auditNote) + '">' + KD.icon("safety", { label: S.auditNote }) + "</span>" : "") +
      '<span class="kd-spacer"></span>' + KD.theme.button() +
      '<span class="mc-bar__user"><span class="ant-tag ant-tag-filled ant-tag-processing">' + esc(VI.roles.mc) + "</span>" +
      '<span class="kd-ellipsis">' + esc(mcUser ? mcUser.displayName : "") + "</span></span>";
  }

  function render(sc) {
    if (clockH) { clockH.stop(); clockH = null; }
    var ops = OPS && OPS[sc.id];
    renderBar(sc, answerShown(sc, ops));
    var finished = sc.match.status === "FINISHED";

    var left;
    if (finished) {
      var reason = ops && ops.closure && ops.closure.reason;
      left = ST.resultHtml(sc) + (reason ? '<p class="kd-muted">' + esc(fmt(S.closure, { r: reason })) + "</p>" : "");
    } else {
      /* Đáp án câu và ô chữ Chướng ngại vật đứng cạnh nhau; trạng thái và đồng hồ chung một hàng */
      var answers = (sc.question ? answerHtml(sc) : "") + obstacleAnswerHtml(sc, ops);
      left = '<div class="kd-qframe mc-qframe">' + ST.questionHtml(sc, { answerHtml: answers ? '<div class="mc-answers">' + answers + "</div>" : "" }) + "</div>" +
        '<div class="mc-qstatus"><div class="st-status">' + ST.statusPills(sc) + "</div>" + (sc.clock ? ST.clockHtml() : "") + "</div>" +
        '<div class="mc-round">' + ST.roundPanelHtml(sc, { obstacle: false }) + "</div>";
    }
    var total = ops ? queueTotal(ops) : 0;

    main.innerHTML = '<div class="mc-grid"><div class="mc-left">' +
        (ops ? takeoverHtml(ops) : "") +
        /* tên vòng đã ở thanh trên và dòng meta của câu ⇒ khối câu hỏi không cần đầu panel */
        '<section class="kd-panel mc-q" aria-label="' + esc(ST.headline(sc)) + '">' +
          '<div class="kd-panel__body">' + left + "</div></section></div>" +
        /* MC cần điểm trước, rồi khuyến nghị lượt để nói, rồi phiên điều khiển; hàng đợi chỉ để tham khảo */
        '<aside class="mc-side">' +
          '<section class="kd-panel mc-score"><div class="kd-panel__head">' + KD.icon("trophy") + esc(S.score) + '</div><div class="kd-panel__body"><ol id="mc-score"></ol>' + noticesHtml(correctionsAt(sc.id)) + "</div></section>" +
          (ops
            ? '<section class="kd-panel mc-coord-panel"><div class="kd-panel__head">' + KD.icon("user") + esc(S.coord) + '</div><div class="kd-panel__body mc-coord">' +
                '<div><h3 class="mc-subhead">' + esc(S.rec) + "</h3>" + recHtml(ops) + "</div>" +
                '<div><h3 class="mc-subhead">' + esc(S.control) + '</h3><div id="mc-control">' + controlHtml(ops) + "</div></div></div></section>"
            : '<p class="kd-status" data-tone="err">' + KD.icon("warning") + esc(S.opsMissing) + "</p>") +
          (ops ? '<section class="kd-panel mc-queue"><div class="kd-panel__head">' + KD.icon("history") + esc(S.queue) + '<span class="kd-spacer"></span>' +
            (pendingCount(ops) ? '<span class="ant-tag ant-tag-filled ant-tag-warning">' + esc(fmt(S.queuePending, { n: pendingCount(ops) })) + "</span>" : "") +
            (total > QUEUE_SHOWN ? '<button type="button" class="ant-btn ant-btn-link ant-btn-color-link ant-btn-variant-link ant-btn-sm" data-queue-all aria-haspopup="dialog" aria-label="' +
              esc(fmt(S.queueAllAria, { n: total })) + '"><span>' + esc(fmt(S.queueAll, { n: total })) + "</span></button>" : "") +
            '</div><div class="kd-panel__body">' + queueBriefHtml(ops) + "</div></section>" : "") +
        "</aside></div>";

    clockH = ST.mountClock(main.querySelector(".st-clock"), sc.clock);
    var seats = seatsForMc(sc, ops);
    var score = document.getElementById("mc-score");
    KD.renderScoreboard(score, seats, { variant: "compact", label: S.score });
    ST.decorateSeats(score, seats);
    ST.mountRound(main, sc);
  }
  function pendingCount(ops) { return ops.queue.active.filter(function (s) { return s.outcome === "cho-duyet"; }).length; }

  /* ---------- quyết định của MC: bề mặt ghi duy nhất ---------- */
  function decide(btn, kind) {
    var ops = OPS[KD.scenario.id];
    var tk = ops.control.pendingTakeover;
    var p = { by: userName(tk.by), holder: userName(ops.control.holder) };
    KD.mockAsync({
      btn: btn, loading: S.tkSending,
      success: fmt(kind === "approve" ? S.tkApproved : S.tkRejected, p),
      /* Quyết định đầu tiên tới server thắng; lần bấm sau bị từ chối (specs/001 AC-060) */
      fail: function () { return !!decision; },
      error: S.tkAlready
    }).then(function (ok) {
      if (!ok) return;
      decision = { kind: kind, by: tk.by };
      var panel = main.querySelector(".mc-takeover");
      if (panel) panel.remove();
      var ctl = document.getElementById("mc-control");
      if (ctl) ctl.innerHTML = controlHtml(ops);
    });
  }

  /* ---------- ngăn kéo hàng đợi đầy đủ: <dialog> gốc — Esc và nút Đóng đều đóng ---------- */
  var drawer = null;
  function drawerBody() {
    var ops = OPS && KD.scenario && OPS[KD.scenario.id];
    return ops ? queueHtml(ops) : '<p class="kd-status" data-tone="err">' + KD.icon("warning") + esc(S.opsMissing) + "</p>";
  }
  function openDrawer() {
    if (!drawer) {
      drawer = document.createElement("dialog");
      drawer.className = "mc-drawer";
      drawer.setAttribute("aria-labelledby", "mc-drawer-t");
      drawer.innerHTML = '<div class="mc-drawer__head"><h2 id="mc-drawer-t" class="mc-drawer__title">' + esc(S.drawerTitle) + "</h2>" +
        '<button type="button" class="ant-btn ant-btn-default ant-btn-color-default ant-btn-variant-outlined" data-drawer-close><span class="ant-btn-icon">' +
        KD.icon("close") + "</span><span>" + esc(S.drawerClose) + '</span></button></div><div class="mc-drawer__body"></div>';
      drawer.addEventListener("click", function (e) {
        /* bấm ra vùng nền tối (chính phần tử dialog) cũng đóng */
        if (e.target === drawer || e.target.closest("[data-drawer-close]")) drawer.close();
      });
      document.body.appendChild(drawer);
    }
    drawer.querySelector(".mc-drawer__body").innerHTML = drawerBody();
    if (!drawer.open) drawer.showModal();
    drawer.querySelector("[data-drawer-close]").focus();
  }

  document.addEventListener("kd:scenario", function (e) {
    decision = null;
    render(e.detail);
    if (drawer && drawer.open) drawer.querySelector(".mc-drawer__body").innerHTML = drawerBody();
    var tkTitle = document.getElementById("mc-tk-t");
    if (tkTitle) tkTitle.focus();   /* focus vào tiêu đề prompt, KHÔNG vào nút quyết định */
  });

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-back]")) { KD.goBack(); return; }
    if (e.target.closest("[data-queue-all]")) { openDrawer(); return; }
    var d = e.target.closest("[data-decide]");
    if (d) decide(d, d.dataset.decide);
  });

  KD.renderDemoBar({ states: ST.STATES });
})();
