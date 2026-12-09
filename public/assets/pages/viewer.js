/* ============================================================================
   S-02 Màn khán giả (specs/009 US-001, US-003, US-005, US-006, US-007;
   specs/001 US-002, US-006) — kèm window.KD_STAGE: bộ dựng HTML của trạng thái
   trận dùng chung cho overlay (S-03) và màn MC (S-04).
   ----------------------------------------------------------------------------
   - Kênh public MỘT CHIỀU: trang không có đường gửi nào lên server. Nút duy
     nhất là Quay lại, đổi theme và Thử lại ở bước vào phòng (FR-002, FR-003).
   - Vào phòng bằng ĐÚNG MỘT URL chứa mã 6 số: không ô nhập mã, không tài khoản,
     không chờ duyệt (QĐ-096, specs/001 FR-005). Thiếu ?room= thì mockup lấy mã
     của trận trong ảnh chụp. Cổng khoá chỉ chặn phiên MỚI; phiên đang xem
     không bị ngắt (specs/001 FR-035, AC-049).
   - Chỉ nạp mock/scenario/*.js — không admin-data, không ops-data. Đáp án chỉ
     hiện khi ảnh chụp mang question.answer, tức sau mốc câu khép và cờ
     revealAnswerAfterJudge bật (GR-037). Không phím tắt, không cờ nào bật
     đáp án phía client.
   - Không hiện ghế mất kết nối, khuyến nghị lượt hay can thiệp của admin
     (FR-065 → FR-071). Khán giả và lớp phủ KHÔNG có toast, popup hay dòng
     diễn biến — chỉ thông báo lỗi (không tìm thấy phòng, mất kết nối).
   - Motion sân khấu là module RIÊNG (stage-motion.js): bộ dựng ở đây chỉ vẽ
     trạng thái; module so ảnh chụp trước/sau ra thay đổi ngữ nghĩa rồi tra bảng
     thay đổi → hiệu ứng. Màn MC không nạp module đó.
   - Banner tạm dừng không có chữ hiển thị (FR-056); dữ liệu bên dưới vẫn vẽ
     (FR-064). Thứ hạng lấy nguyên từ server (scenario.ranking), không tự tính
     (FR-046).
   ========================================================================== */
window.KD_STAGE = (function () {
  "use strict";

  var esc = KD.esc, fmt = VI.fmt;

  var S = {
    seatN: "Ghế {n}",
    rowQuestion: "Hàng ngang {n} · {letters} chữ cái",
    centerQuestion: "Ô trung tâm",
    stepOf: "Bước {n}/{total}",
    verdict: { dung: VI.verdict.correct, sai: VI.verdict.wrong, huy: VI.verdict.void, "bo-qua": "Bỏ qua — không ai trả lời" },
    verdictOf: "Ghế {n}: {v}",
    buzzerOpen: "Chuông đang mở",
    buzzerHolder: "Ghế {n} giành quyền trả lời",
    stealOpen: "Đang mở quyền cướp",
    stealHolder: "Ghế {n} giành quyền cướp",
    stealResult: "Ghế {n} cướp quyền: {v}",
    claim: "Ghế {n} trả lời Chướng ngại vật",
    obstacle: "Chướng ngại vật",
    obstacleHidden: "Chướng ngại vật: chưa lộ",
    pkg: "Gói câu hỏi của ghế {n}",
    stepN: "Bước {n}",
    stepNow: "Đang hỏi",
    stepDone: "Đã hỏi",
    star: "Ngôi sao hy vọng",
    subs: "Bài làm",
    subsRanked: "Bài làm theo thứ hạng tốc độ",
    secs: "{s} giây",
    plus: "+{n}",
    rankN: "Hạng {n}",
    coRankN: "Đồng hạng {n}",
    tieBreak: "Phân định giữa {seats}",
    tieWon: "Ghế {n} thắng phân định ({m})",
    tieMethod: { answer: "trả lời đúng", "random-draw": "bốc thăm" },
    resultTitle: "Kết quả chung cuộc",
    tieBreakResolved: "Phân định bằng Câu hỏi phụ",
    abandonedTitle: "Trận bỏ dở — không xếp hạng",
    scoreAria: "{n} điểm",
    pauseAria: "Trận đang tạm dừng",
    /* Đồng hồ đang chạy không cần chữ — thanh và số đang chạy đã nói điều đó */
    clock: { idle: VI.clock.idle, timeUp: VI.clock.timeUp, stopped: "Đồng hồ đã dừng" },
    media: { image: "Hình ảnh", video: "Video", audio: "Âm thanh" },
    room: "Phòng {code}",
    scoreboard: "Bảng điểm"
  };

  /* 23 trạng thái kịch bản của trận m-02, theo đúng mạch thời gian ở _schema.js §5.
     pub: nhãn trên thanh demo của khán giả / lớp phủ khi nhãn gốc nói về chuyện vận hành
     mà kênh public không thấy (PUBLIC_STATES bên dưới). */
  var STATES = [
    { id: "lobby", label: "Phòng chờ" },
    { id: "kd-rieng-mo", label: "KĐ riêng · câu mở" },
    { id: "kd-rieng-khep", label: "KĐ riêng · câu khép" },
    { id: "kd-chung-mo", label: "KĐ chung · MC đọc" },
    { id: "kd-chung-gianh-quyen", label: "KĐ chung · giành quyền" },
    { id: "kd-chung-khep", label: "KĐ chung · câu khép" },
    { id: "vcnv-chon-hang", label: "VCNV · chọn hàng" },
    { id: "vcnv-hang-mo", label: "VCNV · hàng mở" },
    { id: "vcnv-hang-khep", label: "VCNV · hàng khép" },
    { id: "vcnv-mo-cnv", label: "VCNV · trả lời CNV" },
    { id: "tam-dung", label: "Tạm dừng" },
    { id: "tang-toc-mo", label: "Tăng tốc · câu mở" },
    { id: "tang-toc-khep", label: "Tăng tốc · câu khép" },
    { id: "ket-qua-bo-do", label: "Trận bỏ dở" },
    { id: "gianh-quyen", label: "Giành quyền điều khiển", pub: "Tăng tốc · câu 3" },
    { id: "mat-ket-noi", label: "Ghế mất kết nối", pub: "Về đích · lượt ghế 2" },
    { id: "ve-dich-chon-goi", label: "Về đích · chọn gói" },
    { id: "ve-dich-mo", label: "Về đích · câu mở" },
    { id: "ve-dich-cuop", label: "Về đích · cướp quyền" },
    { id: "ve-dich-khep", label: "Về đích · câu khép" },
    { id: "cau-phu-mo", label: "Câu hỏi phụ · mở" },
    { id: "cau-phu-khep", label: "Câu hỏi phụ · khép" },
    { id: "ket-qua", label: "Kết quả" }
  ];

  var PUBLIC_STATES = STATES.map(function (s) { return { id: s.id, label: s.pub || s.label }; });

  var VERDICT_LOOK = {
    dung: ["check-circle", "ok"], sai: ["close-circle", "err"],
    huy: ["stop", null], "bo-qua": ["clock-circle", null]
  };

  function seat(sc, no) { return (sc.seats || []).filter(function (s) { return s.no === no; })[0] || null; }
  function seatNo(n) { return fmt(S.seatN, { n: n }); }
  function mark(no) { return '<span class="kd-mark" data-mark="' + (((no - 1) % 4) + 1) + '" aria-hidden="true"></span>'; }
  function pill(text, icon, tone) {
    return '<span class="kd-pill"' + (tone ? ' data-tone="' + tone + '"' : "") + ">" + (icon ? KD.icon(icon) : "") + esc(text) + "</span>";
  }
  function scoreSpan(cls, n) {
    return '<span class="' + cls + ' kd-num" data-sign="' + (n < 0 ? "neg" : "pos") + '" aria-label="' + esc(fmt(S.scoreAria, { n: KD.fmtScore(n) })) + '">' + KD.fmtScore(n) + "</span>";
  }

  function headline(sc) {
    if (sc.round) return sc.round.label;
    var m = sc.match;
    if (m.status === "FINISHED") return VI.matchClosedReason[m.closedReason] || VI.matchStatus.FINISHED;
    return VI.matchStatus[m.status] || m.status;
  }

  /* Tên vòng KHÔNG lặp ở đây: thanh trên (khán giả, MC) và khung tiêu đề (lớp phủ) đã ghi */
  function metaParts(sc) {
    var q = sc.question, out = [];
    if (!q) return out;
    if (q.obstacle) out.push(q.obstacle.row === "center" ? S.centerQuestion : fmt(S.rowQuestion, { n: q.obstacle.row, letters: q.letters }));
    else if (sc.veDich && sc.veDich.step) out.push(fmt(S.stepOf, { n: q.no, total: q.total }));
    else out.push(fmt(VI.question.no, { n: q.no, total: q.total }));
    if (q.points != null) out.push(fmt(VI.question.points, { n: q.points }));
    if (q.timeSeconds != null) out.push(fmt(VI.question.time, { n: q.timeSeconds }));
    return out;
  }

  function mediaHtml(m) {
    var ic = { image: "eye", video: "video-camera", audio: "audio" }[m.type] || "eye";
    return '<div class="kd-qframe__media st-media">' + KD.icon(ic) + "<span>" + esc(S.media[m.type] || m.type) + "</span></div>";
  }

  /* attrs: chuỗi thuộc tính thêm, ví dụ " data-private" (MC) hoặc " data-reveal" (public); icon: tên icon trước nhãn */
  function answerBox(label, text, attrs, icon) {
    return '<div class="kd-qframe__answer"' + (attrs || "") + '><span class="kd-qframe__answer-label">' + (icon ? KD.icon(icon) : "") + esc(label) +
      '</span><span class="kd-qframe__answer-text">' + esc(text) + "</span></div>";
  }

  /* Đáp án public: CHỈ khi ảnh chụp đã mang nó (server đẩy tại mốc câu khép) */
  function publicAnswer(q) {
    return q.phase === "closed" && q.answer != null ? answerBox(VI.question.answer, q.answer, " data-reveal") : "";
  }

  /* Nội dung bên trong một .kd-qframe. opts.answerHtml thay khối đáp án (màn MC). */
  function questionHtml(sc, opts) {
    var q = sc.question;
    var parts = metaParts(sc);
    var meta = parts.length ? '<div class="kd-qframe__meta">' + parts.map(function (p) { return "<span>" + esc(p) + "</span>"; }).join("") + "</div>" : "";
    if (!q) return meta + '<p class="kd-qframe__empty st-empty">' + esc(VI.question.waiting) + "</p>";
    return meta + '<div class="kd-qframe__prompt">' + KD.md(q.prompt) + "</div>" +
      (q.media ? mediaHtml(q.media) : "") +
      (opts && opts.answerHtml != null ? opts.answerHtml : publicAnswer(q));
  }

  /* Người được chấm chính của câu (để ghi "Ghế n: Sai"); null nếu ảnh chụp không cho biết */
  function judgedSeat(sc) {
    if (sc.veDich) return sc.veDich.seat;
    if (sc.buzzer && sc.buzzer.holderSeat) return sc.buzzer.holderSeat;
    return sc.round && sc.round.turnSeat || null;
  }

  function verdictPill(v, no) {
    var look = VERDICT_LOOK[v] || ["info-circle", null];
    var text = no && v !== "bo-qua" ? fmt(S.verdictOf, { n: no, v: S.verdict[v] }) : S.verdict[v];
    return pill(text, look[0], look[1]);
  }

  /* Trạng thái công khai của câu — luôn icon + chữ. Không lặp điều đã thấy ở chỗ khác:
     lượt và người giữ quyền đã có cờ trên thẻ ghế; "câu đã khép" hiển nhiên khi đáp án
     đã hiện; quãng MC đọc câu đã nằm ở nhãn đồng hồ "Chưa tính giờ". */
  function statusPills(sc) {
    var out = [], q = sc.question, b = sc.buzzer, vd = sc.veDich, v = sc.vcnv;
    var holderCard = b && b.holderSeat && seat(sc, b.holderSeat);
    if (b && b.state === "open") out.push(pill(S.buzzerOpen, "bell", "info"));
    if (b && b.holderSeat && !(vd && vd.steal) && !(holderCard && holderCard.holder)) out.push(pill(fmt(S.buzzerHolder, { n: b.holderSeat }), "bell", "ok"));
    if (q && q.phase === "closed") {
      if (q.answer == null) out.push(pill(VI.question.closed, "check", null));
      if (q.verdict) out.push(verdictPill(q.verdict, judgedSeat(sc)));
    }
    if (vd && vd.steal) {
      var st = vd.steal;
      if (st.verdict) out.push(pill(fmt(S.stealResult, { n: st.holderSeat, v: S.verdict[st.verdict] }), "bell", (VERDICT_LOOK[st.verdict] || [])[1]));
      else if (st.holderSeat) out.push(pill(fmt(S.stealHolder, { n: st.holderSeat }), "bell", "ok"));
      else if (st.open) out.push(pill(S.stealOpen, "bell", "warn"));
    }
    if (v && v.claim) out.push(pill(fmt(S.claim, { n: v.claim.seat }), "bell", "ok"));
    return out.join("");
  }

  /* ---------- khối theo vòng: bàn cờ VCNV, gói Về đích, Câu hỏi phụ, bài làm ---------- */
  function obstacleHtml(v) {
    var o = v.obstacle || {};
    if (o.state === "mo" && o.text) return answerBox(S.obstacle, o.text, " data-reveal");
    return '<p class="st-obstacle">' + KD.icon("lock") + esc(S.obstacleHidden) + "</p>";
  }

  function packageHtml(sc) {
    var vd = sc.veDich;
    if (!vd || !vd.package) return "";
    var steps = vd.package.map(function (pts, i) {
      var n = i + 1;
      var state = vd.step === n ? "current" : vd.step && n < vd.step ? "done" : "";
      var star = vd.star && vd.star.step === n;
      return '<li class="st-step"' + (state ? ' data-state="' + state + '"' : "") + (state === "current" ? ' aria-current="step"' : "") + ">" +
        '<span class="st-step__no">' + esc(fmt(S.stepN, { n: n })) + "</span>" +
        '<span class="st-step__pts kd-num">' + pts + "</span>" +
        (state ? '<span class="st-step__tag">' + esc(state === "current" ? S.stepNow : S.stepDone) + "</span>" : "") +
        (star ? starBadge("st-step__star") : "") + "</li>";
    }).join("");
    /* Gói đã khoá hay chưa là chi tiết vận hành — khán giả, lớp phủ và MC chỉ cần gói và bước đang hỏi */
    return '<div class="st-pkg"><div class="st-pkg__head"><span>' + esc(fmt(S.pkg, { n: vd.seat })) + "</span>" +
      '</div><ol class="st-steps">' + steps + "</ol></div>";
  }

  function tieBreakHtml(sc) {
    var tb = sc.tieBreak;
    if (!tb) return "";
    var who = tb.seats.map(seatNo).join(" · ");
    return '<div class="st-tie"><span class="st-h">' + esc(fmt(S.tieBreak, { seats: who })) + "</span>" +
      (tb.resolved ? pill(fmt(S.tieWon, { n: tb.resolved.winnerSeat, m: S.tieMethod[tb.resolved.method] || tb.resolved.method }), "trophy", "ok") : "") + "</div>";
  }

  function subsHtml(sc) {
    var subs = (sc.submissions || []).slice();
    if (!subs.length) return "";
    var ranked = subs.some(function (s) { return s.rank != null; });
    subs.sort(function (a, b) { return ranked ? (a.rank || 99) - (b.rank || 99) : a.seat - b.seat; });
    var key = "subs|" + (sc.question ? sc.question.id || JSON.stringify(sc.question.obstacle) : sc.id);
    return '<div class="st-subs-wrap"><span class="st-h">' + esc(ranked ? S.subsRanked : S.subs) + "</span>" +
      '<ol class="st-subs" data-stagger="' + esc(key) + '">' + subs.map(function (s) {
        var st = seat(sc, s.seat);
        var meta = [];
        if (s.tMs != null) meta.push('<span class="kd-num">' + esc(fmt(S.secs, { s: (s.tMs / 1000).toFixed(2).replace(".", ",") })) + "</span>");
        if (s.verdict) meta.push(verdictPill(s.verdict, null));
        if (s.points != null) meta.push('<span class="st-sub__pts kd-num">' + esc(fmt(S.plus, { n: s.points })) + "</span>");
        /* .st-sub__in: lớp trong để bố cục thẻ đổi theo bề rộng CHÍNH thẻ (container query) */
        return '<li class="st-sub"><div class="st-sub__in"><span class="st-sub__rank">' + (s.rank ? esc(fmt(S.rankN, { n: s.rank })) : "") + "</span>" +
          '<span class="st-sub__seat">' + mark(s.seat) + esc(seatNo(s.seat) + (st ? " · " + st.name : "")) + "</span>" +
          '<span class="st-sub__text">' + esc(s.text) + '</span><span class="st-sub__meta">' + meta.join("") + "</span></div></li>";
      }).join("") + "</ol></div>";
  }

  /* opts.obstacle === false: bỏ dòng Chướng ngại vật public (màn MC tự hiện đáp án riêng) */
  function roundPanelHtml(sc, opts) {
    var parts = [];
    if (sc.vcnv) parts.push('<div class="st-vcnv-wrap"><div data-st-vcnv></div>' + (opts && opts.obstacle === false ? "" : obstacleHtml(sc.vcnv)) + "</div>");
    if (sc.veDich) parts.push(packageHtml(sc));
    if (sc.tieBreak) parts.push(tieBreakHtml(sc));
    if (sc.submissions && sc.submissions.length) parts.push(subsHtml(sc));
    return parts.join("");
  }
  function mountRound(root, sc) {
    var el = root.querySelector("[data-st-vcnv]");
    if (el && sc.vcnv) KD.renderVcnv(el, sc.vcnv, { askingRow: KD.vcnvAskingRow(sc) });
  }

  /* Trận đã đóng sổ: hoàn thành ⇒ thứ hạng server tính; bỏ dở ⇒ không xếp hạng (GR-022 C5) */
  function resultHtml(sc) {
    var ranking = sc.ranking;
    if (sc.match.closedReason !== "hoan-thanh" || !ranking) {
      return '<div class="st-result"><h2 class="st-result__title">' + esc(S.abandonedTitle) + "</h2>" +
        '<ol class="st-result__list">' +
        (sc.seats || []).map(function (s) { return resultRow(s, s.score, null, false); }).join("") + "</ol></div>";
    }
    var count = {};
    ranking.forEach(function (r) { count[r.rank] = (count[r.rank] || 0) + 1; });
    return '<div class="st-result"><h2 class="st-result__title">' + esc(S.resultTitle) + "</h2>" +
      '<ol class="st-result__list" data-stagger="result|' + esc(sc.match.id) + '">' + ranking.map(function (r) {
        return resultRow(seat(sc, r.no) || { no: r.no }, r.score, fmt(count[r.rank] > 1 ? S.coRankN : S.rankN, { n: r.rank }), r.tieBreakResolved, r.rank);
      }).join("") + "</ol></div>";
  }
  function resultRow(s, score, rankText, tieResolved, rank) {
    var flags = [];
    if (s.status === "forfeit") flags.push(pill(VI.seat.forfeit, "stop", null));
    if (tieResolved) flags.push(pill(S.tieBreakResolved, "trophy", "accent"));
    return '<li class="st-result__row"' + (rank ? ' data-rank="' + rank + '"' : "") + ">" +
      '<span class="st-result__rank">' + (rankText ? esc(rankText) : mark(s.no) + esc(seatNo(s.no))) + "</span>" +
      '<span class="st-result__who"><span class="st-result__name">' + (rankText ? mark(s.no) + esc(seatNo(s.no)) + " · " : "") + esc(s.name || "") + "</span>" +
      (s.school ? '<span class="st-result__school">' + esc(s.school) + "</span>" : "") + "</span>" +
      scoreSpan("st-result__score", score) +
      (flags.length ? '<span class="st-result__flags">' + flags.join("") + "</span>" : "") + "</li>";
  }

  /* Banner tạm dừng: KHÔNG có ký tự hiển thị nào (FR-056); nhãn chỉ cho trình đọc màn hình */
  function pauseHtml() {
    return '<div class="st-pause" role="status" aria-label="' + esc(S.pauseAria) + '"><span class="st-pause__icon">' + KD.icon("pause-circle") + "</span></div>";
  }

  /* Ngôi sao hy vọng: chỉ huy hiệu ngôi sao — tên ở aria-label/title, không thêm chữ */
  function starBadge(cls) {
    return '<span class="st-star' + (cls ? " " + cls : "") + '" title="' + esc(S.star) + '">' + KD.icon("star", { label: S.star }) + "</span>";
  }
  /* Cờ Ngôi sao hy vọng trên thẻ ghế (renderScoreboard chưa có cờ này) */
  function decorateSeats(el, seats) {
    (seats || []).forEach(function (s) {
      if (!s.starUsed) return;
      var flag = el.querySelector('[data-seat="' + s.no + '"] .kd-seat__flag');
      if (flag) flag.insertAdjacentHTML("beforeend", starBadge(""));
    });
  }

  function clockHtml() {
    return '<div class="kd-clock st-clock"><div class="kd-clock__bar"><span class="kd-clock__fill"></span></div>' +
      '<span class="kd-clock__num" data-clock-text></span><span class="kd-clock__label"></span></div>';
  }
  /* Gắn đồng hồ theo server time; trả handle để trang dừng trước khi vẽ lại.
     Đang chạy ⇒ không nhãn; chạm hạn chót thì nhãn đổi thành "Hết giờ". */
  function mountClock(el, spec) {
    if (!el || !spec) return null;
    var lab = el.querySelector(".kd-clock__label");
    lab.textContent = spec.running ? "" : spec.remainingMs <= 0 ? S.clock.timeUp
      : spec.remainingMs >= spec.durationMs ? S.clock.idle : S.clock.stopped;
    var h = KD.clock(el, spec);
    var t = spec.running ? setTimeout(function () { lab.textContent = S.clock.timeUp; }, Math.max(0, spec.remainingMs)) : 0;
    return { set: h.set, stop: function () { clearTimeout(t); h.stop(); } };
  }

  /* Mã phòng trong URL đối chiếu với trận "server" trả về. Thiếu ?room= ⇒
     mockup dùng mã của trận (đường dẫn hub không mang mã). */
  function setParam(name, value) {
    try {
      var u = new URL(location.href);
      u.searchParams.set(name, value);
      history.replaceState(null, "", u.toString());
    } catch (e) { /* file:// có thể chặn replaceState — không ảnh hưởng demo */ }
  }
  function roomStatus(sc) {
    var raw = KD.param("room");
    if (raw == null) { setParam("room", sc.match.roomCode); return { code: sc.match.roomCode, status: "ok" }; }
    var code = raw.trim();
    if (!/^\d{6}$/.test(code)) return { code: code, status: "bad-link" };
    return { code: code, status: code === sc.match.roomCode ? "ok" : "not-found" };
  }

  return {
    S: S, STATES: STATES, PUBLIC_STATES: PUBLIC_STATES,
    esc: esc, pill: pill, mark: mark, seat: seat, headline: headline,
    answerBox: answerBox, questionHtml: questionHtml, statusPills: statusPills, verdictPill: verdictPill,
    roundPanelHtml: roundPanelHtml, mountRound: mountRound,
    resultHtml: resultHtml, pauseHtml: pauseHtml, decorateSeats: decorateSeats, starBadge: starBadge,
    clockHtml: clockHtml, mountClock: mountClock,
    setParam: setParam, roomStatus: roomStatus
  };
})();

/* ------------------------------------------------------------ trang S-02 -- */
(function () {
  "use strict";
  if (document.body.dataset.page !== "viewer") return;

  var ST = window.KD_STAGE, esc = ST.esc, fmt = VI.fmt;

  var S = {
    entering: "Đang vào phòng…",
    loadError: "Không tải được trạng thái phòng. Kiểm tra kết nối rồi thử lại.",
    questionArea: "Câu hỏi",
    roundArea: "Vòng thi",
    entry: {
      "not-found": ["Không tìm thấy phòng {code}", "Đường dẫn có thể sai mã hoặc trận chưa mở. Mở lại đúng đường dẫn bạn được gửi.", "search"],
      "bad-link": ["Đường dẫn phòng không hợp lệ", "Đường dẫn phải chứa mã phòng gồm 6 chữ số. Mở lại đúng đường dẫn bạn được gửi.", "warning"],
      "gate": ["Phòng tạm ngừng nhận người xem mới", "Thử lại sau ít phút.", "lock"],
      "kicked": ["Phiên xem đã bị ngắt", "", "stop"]
    },
    retry: VI.actions.retry,
    reenter: "Thử vào lại",
    retryFail: {
      "not-found": "Vẫn không tìm thấy phòng {code}",
      "bad-link": "Đường dẫn vẫn không hợp lệ",
      "gate": "Phòng vẫn đang khoá lượt vào mới"
    },
    demo: { wrongCode: "Vào · sai mã", gate: "Vào · cổng khoá", kicked: "Bị ngắt phiên" },
    demoWrongCode: "000000"   /* mã sai minh hoạ cho trạng thái demo */
  };

  /* Trạng thái demo của bước vào phòng — không phải file kịch bản */
  var ENTRY = { "vao-sai-ma": "not-found", "vao-cong-khoa": "gate", "bi-ngat": "kicked" };

  var app = document.getElementById("vw-app");
  var entered = false, clockH = null, lastScenario = "lobby", entryCode = "";

  function topbar(sc) {
    var m = sc && sc.match;
    return '<header class="vw-top">' +
      '<button type="button" class="kd-btn kd-btn--ghost kd-btn--icon" data-back aria-label="' + esc(VI.nav.back) + '" title="' + esc(VI.nav.back) + ' (Esc)">' + KD.icon("arrow-left") + "</button>" +
      '<div class="vw-top__title"><span class="vw-top__contest">' + esc(m ? m.contestName : VI.app.name) + "</span>" +
      /* Dòng dưới tên giải là vòng, hoặc trạng thái trận khi chưa có vòng ⇒ không thêm pill trạng thái */
      (m ? '<span class="vw-top__round">' + esc(ST.headline(sc)) + "</span>" : "") + "</div>" +
      (m ? '<span class="vw-top__room">' + esc(fmt(ST.S.room, { code: m.roomCode })) + "</span>" : "") +
      KD.theme.button() + "</header>";
  }

  function stopClock() { if (clockH) { clockH.stop(); clockH = null; } }

  function renderLoading() {
    stopClock();
    app.innerHTML = '<div class="vw-shell">' + topbar(null) + '<main class="vw-entry"><p class="vw-entry__loading" role="status">' +
      '<span class="kd-spinner" aria-hidden="true"></span>' + esc(S.entering) + "</p></main></div>";
  }

  function renderEntry(kind, code) {
    if (window.KD_STAGE_MOTION) KD_STAGE_MOTION.reset(app);
    stopClock();
    entryCode = code || "";
    var t = S.entry[kind];
    var btnText = kind === "kicked" ? S.reenter : S.retry;
    app.innerHTML = '<div class="vw-shell">' + topbar(null) + '<main class="vw-entry">' +
      '<section class="vw-entry__card kd-stage-panel" role="alert" aria-labelledby="vw-entry-t">' +
      '<span class="vw-entry__icon">' + KD.icon(t[2]) + "</span>" +
      '<h1 id="vw-entry-t" class="vw-entry__title">' + esc(fmt(t[0], { code: code || "" })) + "</h1>" +
      (t[1] ? '<p class="vw-entry__body">' + esc(t[1]) + "</p>" : "") +
      '<button type="button" class="kd-btn kd-btn--primary vw-entry__btn" data-retry="' + kind + '">' + esc(btnText) + "</button>" +
      "</section></main></div>";
  }

  function renderLoadError(id) {
    if (window.KD_STAGE_MOTION) KD_STAGE_MOTION.reset(app);
    stopClock();
    app.innerHTML = '<div class="vw-shell">' + topbar(null) + '<main class="vw-entry">' +
      '<section class="vw-entry__card kd-stage-panel" role="alert"><span class="vw-entry__icon">' + KD.icon("warning") + "</span>" +
      '<p class="vw-entry__body">' + esc(S.loadError) + "</p>" +
      '<button type="button" class="kd-btn kd-btn--primary vw-entry__btn" data-reload="' + esc(id) + '">' + esc(S.retry) + "</button></section></main></div>";
  }

  function renderStage(sc) {
    stopClock();
    var finished = sc.match.status === "FINISHED";
    var round = finished ? "" : ST.roundPanelHtml(sc);
    var main = finished
      ? '<section class="vw-q kd-stage-panel" aria-live="polite">' + ST.resultHtml(sc) + "</section>"
      : '<section class="vw-q kd-stage-panel kd-qframe" aria-live="polite" aria-label="' + esc(S.questionArea) + '">' +
          ST.questionHtml(sc) + '<div class="st-status">' + ST.statusPills(sc) + "</div></section>";
    app.innerHTML = '<div class="vw-shell">' + topbar(sc) +
      '<main class="vw-main"' + (round ? " data-has-round" : "") + (finished ? " data-finished" : "") + ">" + main +
      (round ? '<section class="vw-round kd-stage-panel" aria-label="' + esc(S.roundArea) + '">' + round + "</section>" : "") +
      (finished ? "" : '<aside class="vw-side">' +
        (sc.clock ? '<div class="kd-stage-panel vw-clock">' + ST.clockHtml() + "</div>" : "") +
        '<ol class="vw-score"></ol></aside>') +
      "</main>" + (sc.match.paused ? ST.pauseHtml() : "") + "</div>";

    clockH = ST.mountClock(app.querySelector(".st-clock"), sc.clock);
    var score = app.querySelector(".vw-score");
    if (score) {
      KD.renderScoreboard(score, sc.seats, { variant: "stage", label: ST.S.scoreboard });
      ST.decorateSeats(score, sc.seats);
    }
    ST.mountRound(app, sc);
    if (window.KD_STAGE_MOTION) KD_STAGE_MOTION.play(app, sc);
  }

  document.addEventListener("kd:scenario", function (e) {
    var sc = e.detail;
    lastScenario = sc.id;
    var room = ST.roomStatus(sc);
    if (room.status !== "ok") { entered = false; renderEntry(room.status, room.code); return; }
    /* Cổng khoá chặn lượt vào MỚI; người đã vào vẫn nhận cập nhật (specs/001 AC-049) */
    if (!entered && sc.match.gateLocked) { renderEntry("gate", room.code); return; }
    entered = true;
    renderStage(sc);
  });

  function load(id) {
    if (!entered) renderLoading();
    KD.loadScenario(id).catch(function () { renderLoadError(id); });
  }

  app.addEventListener("click", function (e) {
    if (e.target.closest("[data-back]")) { KD.goBack(); return; }
    var rl = e.target.closest("[data-reload]");
    if (rl) { load(rl.dataset.reload); return; }
    var rt = e.target.closest("[data-retry]");
    if (!rt) return;
    var kind = rt.dataset.retry;
    /* Không toast "đang thử": nút tự quay spinner; chỉ lỗi mới báo */
    KD.mockAsync({
      btn: rt,
      /* Mockup: sai mã / cổng khoá vẫn bị từ chối; bị ngắt thì vào lại được */
      fail: kind !== "kicked",
      error: fmt(S.retryFail[kind] || VI.toast.failed, { code: entryCode })
    }).then(function (ok) { if (ok) { entered = false; load(lastScenario); } });
  });

  KD.renderDemoBar({
    states: ST.PUBLIC_STATES.concat([
      { id: "vao-sai-ma", label: S.demo.wrongCode },
      { id: "vao-cong-khoa", label: S.demo.gate },
      { id: "bi-ngat", label: S.demo.kicked }
    ]),
    onChange: function (id) {
      if (ENTRY[id]) {
        entered = false;
        ST.setParam("state", id);
        renderEntry(ENTRY[id], ENTRY[id] === "not-found" ? S.demoWrongCode : KD.param("room"));
        return;
      }
      load(id);
    }
  });
})();
