/* ============================================================================
   KD.richEditor — trình soạn đề có định dạng (QĐ-168). Nạp SAU rich-text.js,
   TRƯỚC admin-ui.js.

   Bản tĩnh của bộ soạn Markdown bên JudgeHub:
   - lệnh định dạng  ← web/lib/markdown/markdown-commands.ts (logic chép nguyên:
                       bấm lần hai là gỡ, cắt khoảng trắng của vùng chọn, không
                       ăn dấu _ dính trong chữ, danh sách số tự đánh lại)
   - gắn vào textarea ← web/lib/markdown/textarea-text-adapter.ts
   - thanh công cụ    ← web/components/ui/MarkdownToolbar.tsx (một hàng, nút
                       không đủ chỗ dồn vào menu "…", không xuống dòng)
   - khung soạn       ← web/components/ui/MarkdownField.tsx (rộng: soạn cạnh xem
                       trước; hẹp: công tắc Soạn | Xem trước, đo theo khung)
   - bảng cú pháp     ← web/components/ui/MarkdownCheatsheet.tsx (cột kết quả dựng
                       qua bộ hiển thị thật, không viết tay)
   Bỏ những lệnh đề thi không dùng (liên kết, tiêu đề, khối mã, trích dẫn, spoiler);
   thêm chỉ số dưới/trên, công thức toán và hoá.

   API
   - KD.richEditor.html(id, value, o)  → chuỗi HTML; o: rows, required, describedBy, attrs (thuộc tính thêm cho textarea)
   - KD.richEditor.apply(id, text, sel) → { text, selection } (thuần, để kiểm thử)
   Sự kiện gắn một lần cho cả trang (uỷ quyền trên document).
   ========================================================================== */
(function () {
  "use strict";
  var KD = window.KD, VI = window.VI, esc = KD.esc;
  var doc = document;

  /* ---------------------------------------------- lệnh định dạng (thuần) -- */
  var GLUED = /[\p{L}\p{N}_]/u;

  /* Thêm so với bản JudgeHub: hai lệnh dấu đơn (~ chỉ số dưới, $ công thức) trùng
     ký tự với dấu đôi (~~ gạch, $$ công thức khối). Dấu nằm trong một chuỗi cùng
     ký tự dài hơn thì không phải cặp của lệnh này — không gỡ nửa dấu. */
  var COLLIDE = /^[~$]+$/;   /* họ dấu có cả bản đơn lẫn bản đôi: ~ ~~, $ $$ */
  function detectWrapped(text, start, end, left, right) {
    var sel = text.slice(start, end);
    var lc = left.charAt(left.length - 1), rc = right.charAt(0), cl = COLLIDE.test(left);
    if (sel.length >= left.length + right.length && sel.indexOf(left) === 0 && sel.slice(-right.length) === right &&
        (!cl || sel.charAt(left.length) !== lc && sel.charAt(sel.length - right.length - 1) !== rc &&
        text.charAt(start - 1) !== left.charAt(0) && text.charAt(end) !== right.charAt(right.length - 1)))
      return { ls: start, le: start + left.length, rs: end - right.length, re: end };
    var ol = start - left.length, or = end + right.length;
    /* dính chữ chỉ chặn với dấu nhấn * _ (luật nhấn giữa từ); chỉ số và công thức
       vốn đứng sát chữ: H~2~O, x^2^ */
    var intraword = /[*_]/.test(left);
    var glued = function (c) { return intraword && c !== undefined && GLUED.test(c); };
    if (text.slice(ol, start) === left && text.slice(end, or) === right &&
        !glued(ol > 0 ? text[ol - 1] : undefined) && !glued(or < text.length ? text[or] : undefined) &&
        (!cl || text.charAt(ol - 1) !== left.charAt(0) && text.charAt(or) !== right.charAt(right.length - 1)))
      return { ls: ol, le: start, rs: end, re: or };
    return null;
  }

  function wrapInline(text, s, left, right) {
    if (s.start === s.end) {
      var c = s.start + left.length;
      return { text: text.slice(0, s.start) + left + right + text.slice(s.start), selection: { start: c, end: c } };
    }
    var raw = text.slice(s.start, s.end);
    var a = s.start + (raw.length - raw.replace(/^\s+/, "").length);
    var b = s.end - (raw.length - raw.replace(/\s+$/, "").length);
    if (a > b) { a = s.start; b = s.end; }
    var w = detectWrapped(text, a, b, left, right);
    if (w) return { text: text.slice(0, w.ls) + text.slice(w.le, w.rs) + text.slice(w.re), selection: { start: w.ls, end: w.ls + (w.rs - w.le) } };
    /* Dấu họ ~ / $ sát một dấu cùng ký tự (chỉ số trong chữ gạch, gạch quanh chỉ số,
       $ trong $$) sẽ thành ~~~ hoặc $$$ — Markdown đọc sai (~~~ mở khối code). Không bọc. */
    if (COLLIDE.test(left) && (text.charAt(a - 1) === left.charAt(0) || text.charAt(b) === right.charAt(0)))
      return { text: text, selection: { start: s.start, end: s.end } };
    var cs = a + left.length;
    return { text: text.slice(0, a) + left + text.slice(a, b) + right + text.slice(b), selection: { start: cs, end: cs + (b - a) } };
  }

  function lineRange(text, s) {
    var end = s.end;
    if (end > s.start && text[end - 1] === "\n") end -= 1;
    var bs = text.lastIndexOf("\n", s.start - 1) + 1;
    var nl = text.indexOf("\n", end);
    return { bs: bs, be: nl === -1 ? text.length : nl };
  }

  function perLine(text, s, transform) {
    var r = lineRange(text, s), lines = text.slice(r.bs, r.be).split("\n");
    var ms = s.start - r.bs, me = Math.min(s.end, r.be) - r.bs, off = 0, noff = 0, ns = 0, ne = 0, out = [];
    lines.forEach(function (line) {
      var t = transform(line);
      var map = function (pos) {
        var body = Math.max(0, pos - off - t.oldLen);
        return noff + t.newLen + Math.min(body, Math.max(0, t.out.length - t.newLen));
      };
      if (ms >= off && ms <= off + line.length) ns = map(ms);
      if (me >= off && me <= off + line.length) ne = map(me);
      out.push(t.out); off += line.length + 1; noff += t.out.length + 1;
    });
    return { text: text.slice(0, r.bs) + out.join("\n") + text.slice(r.be), selection: { start: r.bs + ns, end: r.bs + ne } };
  }

  function prefixLines(text, s, prefix) {
    var r = lineRange(text, s);
    var all = text.slice(r.bs, r.be).split("\n").every(function (l) { return l.indexOf(prefix) === 0; });
    return perLine(text, s, function (line) {
      if (all) return { out: line.slice(prefix.length), oldLen: prefix.length, newLen: 0 };
      if (line.indexOf(prefix) === 0) return { out: line, oldLen: prefix.length, newLen: prefix.length };
      return { out: prefix + line, oldLen: 0, newLen: prefix.length };
    });
  }

  function orderedList(text, s) {
    var r = lineRange(text, s);
    var all = text.slice(r.bs, r.be).split("\n").every(function (l, i) { return l.indexOf((i + 1) + ". ") === 0; });
    var n = 1;
    return perLine(text, s, function (line) {
      var m = /^\d+\.\s/.exec(line), old = m ? m[0].length : 0;
      if (all) return { out: line.slice(old), oldLen: old, newLen: 0 };
      var mk = n++ + ". ";
      return { out: mk + line.slice(old), oldLen: old, newLen: mk.length };
    });
  }

  /* $ có trong tập vì đề có công thức: thiếu nó thì "5$ và 7$" bị ăn thành công thức */
  function escapeSel(text, s) {
    var out = text.slice(s.start, s.end).replace(/[\\`*_{}[\]()#+\-.!|~^$]/g, "\\$&");
    return { text: text.slice(0, s.start) + out + text.slice(s.end), selection: { start: s.start, end: s.start + out.length } };
  }

  /* [id, nhãn hiện, khoá VI.rich, cách áp, nhóm] — id ổn định, dùng làm khoá */
  var CMDS = [
    ["bold", "B", "bold", function (t, s) { return wrapInline(t, s, "**", "**"); }, 1],
    ["italic", "I", "italic", function (t, s) { return wrapInline(t, s, "_", "_"); }, 1],
    ["strike", "S", "strike", function (t, s) { return wrapInline(t, s, "~~", "~~"); }, 1],
    ["sub", "x₂", "sub", function (t, s) { return wrapInline(t, s, "~", "~"); }, 2],
    ["sup", "x²", "sup", function (t, s) { return wrapInline(t, s, "^", "^"); }, 2],
    ["math", "∑", "math", function (t, s) { return wrapInline(t, s, "$", "$"); }, 2],
    ["chem", "⚗", "chem", function (t, s) { return wrapInline(t, s, "$\\ce{", "}$"); }, 2],
    ["ul", "•", "ul", function (t, s) { return prefixLines(t, s, "- "); }, 3],
    ["ol", "1.", "ol", orderedList, 3],
    ["escape", "\\", "escape", escapeSel, 4]
  ];
  function apply(id, text, sel) {
    var c = CMDS.filter(function (x) { return x[0] === id; })[0];
    return c ? c[3](text, sel) : { text: text, selection: sel };
  }

  /* ---------------------------------------------------------- giao diện -- */
  var BTN_TEXT = "ant-btn ant-btn-text ant-btn-color-default ant-btn-variant-text ant-btn-sm";
  function richHtml(v) { return KD.rich ? KD.rich.render(v || "") : esc(v || ""); }

  function html(id, value, o) {
    o = o || {};
    var prev = 0;
    var bar = CMDS.map(function (c) {
      var gap = prev && c[4] !== prev ? " kd-rte__gap" : ""; prev = c[4];
      return '<button type="button" class="' + BTN_TEXT + " kd-rte__cmd kd-rte__cmd--" + c[0] + gap + '" data-rte-cmd="' + c[0] + '" aria-label="' + esc(VI.rich[c[2]]) + '" title="' + esc(VI.rich[c[2]]) + '">' + esc(c[1]) + "</button>";
    }).join("");
    return '<div class="kd-rte" data-rte-root="' + id + '">' +
      '<div class="kd-rte__views" role="radiogroup" aria-label="' + esc(VI.rich.view) + '">' +
        '<button type="button" class="' + BTN_TEXT + '" role="radio" aria-checked="true" data-rte-view="edit">' + esc(VI.rich.edit) + "</button>" +
        '<button type="button" class="' + BTN_TEXT + '" role="radio" aria-checked="false" data-rte-view="preview">' + esc(VI.rich.preview) + "</button></div>" +
      '<div class="kd-rte__pane kd-rte__pane--edit">' +
        '<div class="kd-rte__bar" role="toolbar" aria-label="' + esc(VI.rich.toolbar) + '"><div class="kd-rte__row">' + bar + "</div>" +
          '<div class="kd-rte__more" hidden><button type="button" class="' + BTN_TEXT + '" data-rte-more aria-haspopup="menu" aria-expanded="false" aria-label="' + esc(VI.rich.more) + '" title="' + esc(VI.rich.more) + '">…</button><div class="kd-rte__menu" role="menu" data-kd-popup hidden></div></div>' +
          '<button type="button" class="' + BTN_TEXT + ' kd-rte__help" data-rte-help aria-label="' + esc(VI.rich.cheatsheet) + '" title="' + esc(VI.rich.cheatsheet) + '">?</button></div>' +
        '<textarea id="' + id + '" class="ant-input ant-input-outlined ant-input-css-var" rows="' + (o.rows || 3) + '" data-rte' + (o.required ? " required" : "") +
          (o.describedBy ? ' aria-describedby="' + o.describedBy + '"' : "") + (o.attrs ? " " + o.attrs : "") + ">" + esc(value || "") + "</textarea></div>" +
      '<div class="kd-rte__pane kd-rte__pane--preview" aria-live="polite"><span class="kd-rte__label">' + esc(VI.rich.preview) + '</span><div data-rte-preview>' + richHtml(value) + "</div></div></div>";
  }

  function rootOf(el) { return el.closest("[data-rte-root]"); }
  function preview(root) { var ta = root.querySelector("textarea[data-rte]"); root.querySelector("[data-rte-preview]").innerHTML = richHtml(ta.value); }

  function run(root, id) {
    var ta = root.querySelector("textarea[data-rte]");
    if (ta.readOnly || ta.disabled) return;   /* màn chỉ xem: thanh công cụ không được sửa đề */
    var r = apply(id, ta.value, { start: ta.selectionStart, end: ta.selectionEnd });
    ta.value = r.text;
    ta.focus();
    ta.setSelectionRange(r.selection.start, r.selection.end);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }

  /* Một hàng, không xuống dòng: nút nào không vừa thì ẩn tại chỗ (giữ bề rộng để
     đo lại) và hiện trong menu "…" — như countFittingEntries bên JudgeHub. */
  function fit(root) {
    var bar = root.querySelector(".kd-rte__bar"), row = bar.querySelector(".kd-rte__row");
    var more = bar.querySelector(".kd-rte__more"), help = bar.querySelector(".kd-rte__help");
    var btns = Array.prototype.slice.call(row.children);
    btns.forEach(function (b) { b.style.visibility = ""; b.removeAttribute("tabindex"); });
    var avail = bar.clientWidth - help.offsetWidth - 12;
    var total = btns.reduce(function (s, b) { return s + b.offsetWidth + 2; }, 0);
    var hidden = [];
    if (total > avail) {
      var room = avail - 32, used = 0;
      btns.forEach(function (b) { used += b.offsetWidth + 2; if (used > room) hidden.push(b); });
    }
    hidden.forEach(function (b) { b.style.visibility = "hidden"; b.setAttribute("tabindex", "-1"); });
    more.hidden = !hidden.length;
    more.querySelector(".kd-rte__menu").innerHTML = hidden.map(function (b) {
      return '<button type="button" role="menuitem" class="' + BTN_TEXT + '" data-rte-cmd="' + b.getAttribute("data-rte-cmd") + '">' + b.innerHTML + " " + esc(b.getAttribute("aria-label")) + "</button>";
    }).join("");
  }

  /* Khung hẹp (đo trên chính khung, không theo viewport): soạn và xem trước luân phiên */
  var NARROW_PX = 560;
  function layout(root) {
    var narrow = root.clientWidth < NARROW_PX;
    root.classList.toggle("is-narrow", narrow);
    if (!narrow) setView(root, "edit");
    fit(root);
  }
  function setView(root, v) {
    root.setAttribute("data-view", v);
    root.querySelectorAll("[data-rte-view]").forEach(function (b) { b.setAttribute("aria-checked", String(b.getAttribute("data-rte-view") === v)); });
  }

  var ro = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { layout(e.target); }); }) : null;
  function watch() {
    doc.querySelectorAll("[data-rte-root]:not([data-rte-on])").forEach(function (root) {
      root.setAttribute("data-rte-on", "");
      if (ro) ro.observe(root); else layout(root);
    });
  }
  new MutationObserver(watch).observe(doc.documentElement, { childList: true, subtree: true });

  /* Bảng cú pháp: cột phải dựng bằng KD.rich — bảng chỉ sai khi chính bộ hiển thị sai */
  var CHEAT = [
    ["basic", ["**chữ đậm**", "_chữ nghiêng_", "~~chữ gạch~~", "- mục một\n- mục hai", "1. bước một\n2. bước hai", "| Cột A | Cột B |\n| --- | --- |\n| 1 | 2 |"]],
    ["science", ["H~2~O", "x^2^ + y^2^", "$\\frac{a}{b} + \\sqrt{x}$", "$$\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}$$", "$\\ce{2H2 + O2 -> 2H2O}$"]],
    ["literal", ["\\*", "\\$5 và \\$7"]]
  ];
  function cheatsheet() {
    var d = doc.createElement("dialog");
    d.className = "kd-dialog kd-rte-cheat";
    d.setAttribute("aria-labelledby", "kd-rte-cheat-t");
    d.innerHTML = '<div class="kd-dialog__head"><h2 id="kd-rte-cheat-t">' + esc(VI.rich.cheatsheet) + '</h2><button type="button" class="' + BTN_TEXT + '" data-close aria-label="' + esc(VI.actions.close || "Đóng") + '">✕</button></div>' +
      CHEAT.map(function (g) {
        return "<section><h3>" + esc(VI.rich["cheat_" + g[0]]) + '</h3><div class="kd-rte-cheat__grid"><span>' + esc(VI.rich.cheatType) + "</span><span>" + esc(VI.rich.cheatGet) + "</span>" +
          g[1].map(function (src) { return "<pre>" + esc(src) + "</pre><div>" + richHtml(src) + "</div>"; }).join("") + "</div></section>";
      }).join("");
    doc.body.appendChild(d);
    d.addEventListener("close", function () { d.remove(); });
    d.querySelector("[data-close]").addEventListener("click", function () { d.close(); });
    d.showModal();
  }

  doc.addEventListener("input", function (e) { var r = e.target.matches && e.target.matches("textarea[data-rte]") && rootOf(e.target); if (r) preview(r); });
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-rte-cmd],[data-rte-more],[data-rte-help],[data-rte-view]");
    var root = t && rootOf(t);
    doc.querySelectorAll(".kd-rte__menu:not([hidden])").forEach(function (m) { if (!t || !m.contains(t) && m.previousElementSibling !== t) { m.hidden = true; m.previousElementSibling.setAttribute("aria-expanded", "false"); } });
    if (!root) return;
    if (t.hasAttribute("data-rte-cmd")) {
      var menu = t.closest(".kd-rte__menu");
      if (menu) { menu.hidden = true; menu.previousElementSibling.setAttribute("aria-expanded", "false"); }
      run(root, t.getAttribute("data-rte-cmd"));
    }
    else if (t.hasAttribute("data-rte-more")) { var m = t.nextElementSibling; m.hidden = !m.hidden; t.setAttribute("aria-expanded", String(!m.hidden)); }
    else if (t.hasAttribute("data-rte-help")) cheatsheet();
    else if (t.hasAttribute("data-rte-view")) { setView(root, t.getAttribute("data-rte-view")); if (root.getAttribute("data-view") === "preview") preview(root); }
  });

  /* Đưa ô soạn ra trước (khung hẹp đang ở Xem trước) — gọi trước khi focus ô lỗi */
  function reveal(id) { var ta = doc.getElementById(id), root = ta && rootOf(ta); if (root) setView(root, "edit"); }
  /* Màn chỉ xem: khoá nút định dạng; xem trước và bảng cú pháp vẫn dùng được */
  function lock(id) {
    var ta = doc.getElementById(id), root = ta && rootOf(ta);
    if (root) root.querySelectorAll("[data-rte-cmd],[data-rte-more]").forEach(function (b) { b.disabled = true; });
  }

  KD.richEditor = { html: html, apply: apply, reveal: reveal, lock: lock };
})();
