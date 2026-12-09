/* ============================================================================
   stage-motion.js — motion sân khấu của màn khán giả (S-02) và lớp phủ (S-03)
   ----------------------------------------------------------------------------
   - Module ĐỘC LẬP với luật và với bộ dựng (AGENTS §6): KD_STAGE vẽ xong trạng
     thái rồi mới gọi KD_STAGE_MOTION.play(root, sc). Module làm hai bước tách
     bạch: (1) diff() so ảnh chụp trước/sau ra danh sách THAY ĐỔI NGỮ NGHĨA
     (điểm đổi, người giữ quyền mới, câu mới, đáp án lộ, hàng ngang mở…), không
     đụng DOM; (2) bảng FX ánh xạ loại thay đổi → hiệu ứng. Sửa luật không đụng
     file này; đổi hiệu ứng chỉ sửa FX hoặc stage-motion.css.
   - Hiệu ứng KHÔNG giữ dữ liệu: DOM đã mang giá trị cuối trước khi hiệu ứng
     chạy; bộ đếm điểm chỉ vẽ tạm các số trung gian rồi trả lại đúng chữ cũ.
   - Cổng duy nhất là KD.motion.enabled() (prefers-reduced-motion, ghi đè bằng
     html[data-motion]). Tắt ⇒ không hiệu ứng nào chạy và gốc không mang lớp
     .st-motion, nên mọi hiệu ứng CSS (nền, nhịp đồng hồ) cũng nằm im.
   - Trạng thái KÉO DÀI (đồng hồ sắp hết giờ, nền sân khấu) ánh xạ thẳng trong
     stage-motion.css theo thuộc tính có sẵn (data-low, data-state).
   - Điểm và bàn cờ chỉ có hiệu ứng khi lần đổi là DIỄN BIẾN THI: sc.scoreCause
     = { kind: "judge", after: <trạng thái liền trước> } và client đang giữ đúng trạng
     thái đó. Thay đổi do can thiệp — bỏ/chạy lại vòng, hoàn nguyên, điều
     chỉnh tay — đổi đột ngột, không hiệu ứng (spec 009 FR-066, QĐ-076). Nguồn
     thay đổi do engine nói ra; module KHÔNG tự suy từ chênh lệch số.
   - Lần nạp đầu (OBS làm mới nguồn, khán giả vào giữa trận) chỉ là mốc gốc: điểm
     và ô chữ hiện ngay, không đếm lại; chỉ câu hỏi bước vào và người giữ quyền
     được rọi.
   - Màn MC không nạp file này (họ Vận hành: motion tối thiểu); màn thí sinh
     cũng không (họ Thi đấu: gần như không motion).
   ========================================================================== */
window.KD_STAGE_MOTION = (function () {
  "use strict";

  var prevByRoot = new WeakMap();   /* gốc → ảnh chụp rút gọn lần trước */
  var roots = [];                   /* để bật/tắt lớp .st-motion khi hệ điều hành đổi tuỳ chọn */
  var COUNT_MS = 900;               /* thời lượng đếm điểm */

  /* ---------------------------------------------------- 1. ảnh chụp rút gọn -- */
  function qKey(q) {
    if (!q) return null;
    return q.id || (q.obstacle ? "vc|" + q.obstacle.setId + "|" + q.obstacle.row : "q|" + q.no);
  }
  function snap(sc) {
    var q = sc.question, v = sc.vcnv, out = {
      id: sc.id, match: sc.match.id, scores: {}, holders: {}, rowsOpen: {},
      q: qKey(q),
      answer: q && q.phase === "closed" && q.answer != null ? qKey(q) + "|" + q.answer : null,
      obstacle: v && v.obstacle && v.obstacle.state === "mo" ? "mo" : null,
      subs: sc.submissions && sc.submissions.length ? (qKey(q) || sc.id) + "|" + sc.submissions.length : null,
      /* trận bỏ dở là thao tác đóng sổ, không phải công bố kết quả ⇒ không hiệu ứng */
      result: sc.match.status === "FINISHED" && sc.match.closedReason === "hoan-thanh" ? sc.match.id : null,
      judgedAfter: sc.scoreCause && sc.scoreCause.kind === "judge" ? sc.scoreCause.after : null
    };
    (sc.seats || []).forEach(function (s) {
      if (s.status === "forfeit" || s.status === "disabled") return;
      out.scores[s.no] = s.score || 0;
      if (s.holder) out.holders[s.no] = true;
    });
    if (v) v.rows.forEach(function (r) { if (r.state === "mo") out.rowsOpen[r.no] = true; });
    return out;
  }

  /* ------------------------------------------- 2. thay đổi ngữ nghĩa (diff) -- */
  function diff(prev, cur) {
    var ev = [];
    var first = !prev || prev.match !== cur.match;
    if (first) prev = { scores: cur.scores, holders: {}, rowsOpen: cur.rowsOpen, obstacle: cur.obstacle, answer: cur.answer, subs: cur.subs, result: cur.result };
    /* Tín hiệu nguồn nói về MỘT bước: phán quyết đưa trạng thái `after` tới trạng thái này.
       Client đang giữ trạng thái khác (lỡ khung, nối lại, nhảy cóc) ⇒ chênh lệch có thể gộp
       cả can thiệp ⇒ đổi đột ngột (spec 009 FR-066). */
    var judged = !first && cur.judgedAfter != null && cur.judgedAfter === prev.id;
    if (cur.q && cur.q !== prev.q) ev.push({ type: "question" });
    if (cur.answer && cur.answer !== prev.answer) ev.push({ type: "answer" });
    if (judged) {
      Object.keys(cur.rowsOpen).forEach(function (no) { if (!prev.rowsOpen[no]) ev.push({ type: "row-open", row: +no }); });
      if (cur.obstacle && !prev.obstacle) ev.push({ type: "obstacle-open" });
    }
    if (cur.subs && cur.subs !== prev.subs) ev.push({ type: "list", sel: ".st-subs" });
    if (cur.result && cur.result !== prev.result) ev.push({ type: "list", sel: ".st-result__list" });
    if (judged) Object.keys(cur.scores).forEach(function (no) {
      var from = prev.scores[no] || 0, to = cur.scores[no];
      if (from !== to) ev.push({ type: "score", seat: +no, from: from, to: to });
    });
    Object.keys(cur.holders).forEach(function (no) { if (!prev.holders[no]) ev.push({ type: "holder", seat: +no }); });
    return ev;
  }

  /* ------------------------------------------------- 3. bảng thay đổi → FX -- */
  function one(root, sel) { return root.querySelector(sel); }
  /* Gắn lớp hiệu ứng CSS một lần; gỡ khi animation của chính lớp đó kết thúc */
  function flash(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth; /* khởi động lại animation nếu lớp đang còn */
    el.classList.add(cls);
    el.addEventListener("animationend", function done(e) {
      if (e.target !== el) return;
      el.classList.remove(cls);
      el.removeEventListener("animationend", done);
    });
  }
  function rise(el, i, dist) {
    return KD.animate(el, [{ opacity: 0, transform: "translateY(" + (dist || 14) + "px) scale(0.98)" }, { opacity: 1, transform: "none" }],
      { duration: 380, delay: (i || 0) * 140, fill: "backwards" });
  }
  function signed(n) { return n > 0 ? "+" + n : KD.fmtScore(n); }

  function countUp(el, from, to) {
    var final = el.textContent, start = 0;
    var token = (el._stCount = (el._stCount || 0) + 1);
    function frame(t) {
      if (!start) start = t;
      if (!el.isConnected || el._stCount !== token) return;
      var k = Math.min(1, (t - start) / COUNT_MS), e = 1 - Math.pow(1 - k, 3);
      if (k >= 1) { el.textContent = final; return; }
      el.textContent = KD.fmtScore(Math.round(from + (to - from) * e));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var FX = {
    /* Câu mới: lời câu hỏi và khung media bước lên */
    question: function (root) {
      var items = root.querySelectorAll(".kd-qframe .kd-qframe__prompt, .kd-qframe .st-media");
      Array.prototype.forEach.call(items, function (el, i) { rise(el, i, 18); });
      flash(one(root, ".kd-qframe"), "st-fx-enter");
    },
    /* Đáp án được công bố: nảy nhẹ + quầng sáng */
    answer: function (root) {
      var box = one(root, ".kd-qframe [data-reveal]");
      if (!box) return;
      KD.animate(box, [{ opacity: 0, transform: "scale(0.92)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 200, fill: "backwards" });
      flash(box, "st-fx-glow");
    },
    "obstacle-open": function (root) {
      var box = one(root, ".st-vcnv-wrap [data-reveal]");
      if (!box) return;
      rise(box, 0);
      flash(box, "st-fx-glow");
    },
    /* Hàng ngang mở: từng ô chữ lật xuống theo nhịp */
    "row-open": function (root, ev) {
      var row = Array.prototype.filter.call(root.querySelectorAll(".kd-vcnv__row"), function (r) {
        var no = r.querySelector(".kd-vcnv__no");
        return no && +no.textContent === ev.row;
      })[0];
      if (!row) return;
      Array.prototype.forEach.call(row.querySelectorAll(".kd-vcnv__cell"), function (c, i) {
        KD.animate(c, [{ transform: "perspective(240px) rotateX(-90deg)", opacity: 0.2 }, { transform: "none", opacity: 1 }],
          { duration: 360, delay: i * 70, fill: "backwards" });
      });
    },
    /* Danh sách lộ ra (bài làm, thứ hạng chung cuộc): từng dòng nối nhau */
    list: function (root, ev) {
      var list = one(root, ev.sel);
      if (list) Array.prototype.forEach.call(list.children, function (li, i) { rise(li, i); });
    },
    /* Điểm đổi: đếm từ điểm cũ tới điểm mới + quầng sáng + nhãn chênh lệch bay lên */
    score: function (root, ev) {
      var card = one(root, '.kd-seat[data-seat="' + ev.seat + '"]');
      var num = card && card.querySelector(".kd-seat__score");
      if (!num) return;
      countUp(num, ev.from, ev.to);
      num.dataset.fxDir = ev.to > ev.from ? "up" : "down";
      flash(num, "st-fx-score");
      var chip = document.createElement("span");
      chip.className = "st-fx-delta";
      chip.dataset.dir = num.dataset.fxDir;
      chip.setAttribute("aria-hidden", "true");
      chip.textContent = signed(ev.to - ev.from);
      card.appendChild(chip);
      chip.addEventListener("animationend", function () { chip.remove(); });
    },
    /* Người vừa giành quyền: thẻ ghế được rọi vài nhịp rồi giữ viền sáng tĩnh */
    holder: function (root, ev) {
      flash(one(root, '.kd-seat[data-seat="' + ev.seat + '"]'), "st-fx-spot");
    }
  };

  /* ------------------------------------------------------------------ chạy -- */
  function sync(root) { root.classList.toggle("st-motion", KD.motion.enabled()); }
  if (window.matchMedia) {
    var mq = matchMedia("(prefers-reduced-motion: reduce)");
    var onChange = function () { roots.forEach(sync); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
  }

  function play(root, sc) {
    if (!root || !sc) return;
    if (roots.indexOf(root) < 0) roots.push(root);
    sync(root);
    var cur = snap(sc), events = diff(prevByRoot.get(root), cur);
    prevByRoot.set(root, cur);
    if (!KD.motion.enabled()) return;
    events.forEach(function (ev) { if (FX[ev.type]) FX[ev.type](root, ev); });
  }

  /* Rời sân khấu (màn vào phòng, lỗi nạp): lần vào lại là mốc gốc mới */
  function reset(root) { prevByRoot.delete(root); }

  return { play: play, diff: diff, reset: reset, FX: FX };
})();
