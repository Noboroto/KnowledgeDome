/* ============================================================================
   KD.rich — hiển thị nội dung có định dạng của đề (QĐ-168). Nạp SAU app.js,
   cùng lib/markdown/kd-markdown-bundle.min.js (marked · DOMPurify · KaTeX).

   Bản tĩnh của module Markdown bên JudgeHub (web/components/ui/Markdown.tsx),
   cùng engine marked + DOMPurify + KaTeX. Stack của app thật là đề xuất ở
   docs/tech-stack.md §3.3; mockup chỉ minh hoạ hành vi, không ràng buộc stack.

   Bật: đậm, nghiêng, gạch, danh sách, xuống dòng, bảng, mã ngắn, chỉ số dưới
   H~2~O, chỉ số trên x^2^, công thức $…$ / $$…$$ (KaTeX, có \ce{} cho hoá học).
   Tắt bằng renderer thoát chữ (giống escapingRenderers của JudgeHub): HTML thô
   hiện nguyên văn; liên kết chỉ còn chữ — bấm được sẽ đưa thí sinh ra khỏi màn
   thi toàn màn hình; ảnh chỉ còn chữ thay thế — media đi qua trường riêng;
   tiêu đề thành đoạn thường — giữ thang chữ của từng họ giao diện.

   Mọi HTML qua DOMPurify trước khi vào DOM. Trang chưa nạp bundle thì rơi về
   chữ thuần có xuống dòng — không bao giờ chèn nguồn chưa lọc.

   API
   - KD.rich.render(src, o)  → chuỗi HTML đã lọc, bọc .kd-rich; o.inline: không
                               bọc đoạn (dùng trong nhãn một dòng)
   - KD.rich.plain(src)      → chữ thuần (tìm kiếm, danh sách, nhật ký)
   - KD.rich.ready()         → đã nạp đủ thư viện chưa
   ========================================================================== */
(function () {
  "use strict";
  var KD = window.KD;
  var esc = KD.esc;

  /* CSS của KaTeX: chèn một lần, đường dẫn tính theo vị trí của file này */
  (function () {
    var me = document.currentScript && document.currentScript.src;
    if (!me || document.querySelector("link[data-kd-katex]")) return;
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.href = new URL("../lib/markdown/katex-0.19.1.min.css", me).href; l.setAttribute("data-kd-katex", "");
    document.head.appendChild(l);
  })();

  function ready() { return !!(window.marked && window.DOMPurify); }

  /* KaTeX: trust tắt cứng — \href, \url, \includegraphics không chạy (giống
     NOTEBOOK_KATEX_OPTIONS bên JudgeHub, ghim thay vì phó mặc mặc định). */
  function tex(src, display) {
    if (!window.katex) return esc(display ? "$$" + src + "$$" : "$" + src + "$");
    return window.katex.renderToString(src, { displayMode: display, throwOnError: false, trust: false, maxSize: 5, maxExpand: 200, output: "htmlAndMathml" });   /* chặn kích thước tuỳ ý như \rule{300em}{300em} phá khung */
  }

  /* Chỉ số và công thức: tokenizer chạy trước các luật có sẵn, nên dấu _ và *
     trong TeX không thành in nghiêng, và ~2~ không bị đọc là gạch ngang. */
  function inlineRule(name, open, re, render) {
    return {
      name: name, level: "inline",
      start: function (src) { var i = src.indexOf(open); return i < 0 ? undefined : i; },
      tokenizer: function (src) { var m = re.exec(src); if (m) return { type: name, raw: m[0], text: m[1] }; },
      renderer: render
    };
  }
  /* Bản chữ thuần của công thức cho danh sách, tìm kiếm, nhật ký: không còn mã TeX
     (QĐ-168 — chỗ hiện chữ thuần không lộ cú pháp). Chỉ số đổi sang ký tự Unicode khi
     đổi trọn được; lệnh lạ thì bỏ dấu \ và giữ tên. Không nhằm dựng lại công thức. */
  var SUBS = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎", n: "ₙ", x: "ₓ", i: "ᵢ", m: "ₘ", k: "ₖ" };
  var SUPS = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾", n: "ⁿ", x: "ˣ", i: "ⁱ" };
  var CMDS = { times: "×", cdot: "·", div: "÷", pm: "±", le: "≤", leq: "≤", ge: "≥", geq: "≥", neq: "≠", ne: "≠", approx: "≈", to: "→", rightarrow: "→", infty: "∞",
    pi: "π", alpha: "α", beta: "β", gamma: "γ", delta: "δ", Delta: "Δ", lambda: "λ", mu: "μ", omega: "ω", Omega: "Ω", theta: "θ", sigma: "σ", degree: "°", circ: "°" };
  function script(map, txt, mark) {
    var out = "";
    for (var i = 0; i < txt.length; i++) { if (!map[txt[i]]) return mark + (txt.length > 1 ? "(" + txt + ")" : txt); out += map[txt[i]]; }
    return out;
  }
  function texPlain(src) {
    var t = String(src).replace(/\\ce\{((?:[^{}]|\{[^{}]*\})*)\}/g, function (_, c) {
      return c.replace(/([A-Za-z)\]])(\d+)/g, function (_, a, d) { return a + script(SUBS, d, "_"); });
    });
    t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2").replace(/\\sqrt\{([^{}]*)\}/g, "√$1");
    t = t.replace(/([_^])(?:\{([^{}]*)\}|(\w))/g, function (_, k, a, b) { return script(k === "_" ? SUBS : SUPS, a != null ? a : b, k); });
    t = t.replace(/\\([A-Za-z]+)/g, function (_, c) { return CMDS[c] || c; });
    return t.replace(/\\[,;:! ]/g, " ").replace(/[{}]/g, "");
  }

  function extensions(asText) {
    var math = asText ? function (t) { return esc(texPlain(t.text)); } : null;
    return [
      { name: "mathBlock", level: "block",
        start: function (src) { var i = src.indexOf("$$"); return i < 0 ? undefined : i; },
        tokenizer: function (src) { var m = /^\$\$([\s\S]+?)\$\$[^\S\n]*(?:\n|$)/.exec(src); if (m) return { type: "mathBlock", raw: m[0], text: m[1].trim() }; },
        renderer: math || function (t) { return tex(t.text, true) + "\n"; } },
      inlineRule("mathInline", "$", /^\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$(?!\d)/, math || function (t) { return tex(t.text, false); }),
      inlineRule("sub", "~", /^~(?!~)([^~\s](?:[^~\n]*?[^~\s])?)~(?!~)/, function (t) { return asText ? esc(script(SUBS, t.text, "_")) : "<sub>" + esc(t.text) + "</sub>"; }),
      inlineRule("sup", "^", /^\^([^^\s](?:[^^\n]*?[^^\s])?)\^/, function (t) { return asText ? esc(script(SUPS, t.text, "^")) : "<sup>" + esc(t.text) + "</sup>"; })
    ];
  }
  var escaping = {
    html: function (t) { return esc(t.text || t.raw || ""); },
    link: function (t) { return this.parser.parseInline(t.tokens); },
    image: function (t) { return esc(t.text || ""); },
    heading: function (t) { return "<p>" + this.parser.parseInline(t.tokens) + "</p>\n"; }
  };

  var engines = {};
  function engine(asText) {
    var k = asText ? "text" : "html";
    if (engines[k] || !ready()) return engines[k] || null;
    var m = new window.marked.Marked({ gfm: true, breaks: true, async: false });
    m.use({ extensions: extensions(asText), renderer: escaping });
    return (engines[k] = m);
  }

  function sanitize(html) { return window.DOMPurify.sanitize(html, { USE_PROFILES: { html: true, mathMl: true, svg: true } }); }

  function render(src, o) {
    src = src == null ? "" : String(src);
    var inline = o && o.inline;
    var e = engine(false);
    var html = !e ? (inline ? esc(src) : "<p>" + esc(src) + "</p>").replace(/\n/g, "<br>")
      : sanitize(inline ? e.parseInline(src) : e.parse(src));
    return '<div class="kd-rich' + (inline ? " kd-rich--inline" : "") + '">' + html + "</div>";
  }

  function plain(src) {
    src = src == null ? "" : String(src);
    var e = engine(true);
    if (!e) return src.trim();
    var box = document.createElement("div");
    box.innerHTML = sanitize(e.parse(src));
    return box.textContent.replace(/\s+/g, " ").trim();
  }

  KD.rich = { render: render, plain: plain, ready: ready };
})();
