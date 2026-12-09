/* ============================================================================
   KD_UI — renderer HTML tĩnh dùng chung cho các màn họ Quản trị (markup antd
   6.7.3 dạng class, không React). Nạp SAU assets/app.js, TRƯỚC script trang.
   Mọi hàm trả về CHUỖI HTML; nội dung chữ được esc() trừ khi ghi rõ "html".

   API
   - $(sel, root) / $$(sel, root)        querySelector / mảng querySelectorAll
   - BTN, INPUT                           chuỗi class nút antd / ô nhập antd
   - btn(label, o)                        o: kind primary|normal|danger|text|link,
                                          sm, icon, iconOnly (label thành aria-label),
                                          href, attrs (chuỗi thuộc tính thô), title,
                                          submit, disabled
   - tag(text, color)                     ant-tag; color: green|warning|red|blue|
                                          processing|purple|gold
   - status(tone, icon, text)             .kd-status — tone ok|err|warn|info
   - metric(label, value)                 một ô của .kd-metric-strip
   - emptyBox(icon, text, actionHtml, tone)  trạng thái rỗng / lỗi (tone "err")
   - alertBox(type, title, descHtml)      ant-alert info|warning|success|error
   - skeleton(lines, o)                   khung chờ; o.title thêm dòng tiêu đề
   - table(cols, rows, o)                 cols: [{label, html?, w?, cls?}] — label là
                                          data-label khi bảng thành thẻ (<600px);
                                          rows: [cellHtml...] hoặc {cells, cls};
                                          o: chuỗi emptyHtml, hoặc {empty, caption,
                                          groups:[{label, span}]} (hàng tiêu đề nhóm)
   - pager(page, size, total)             nút mang data-page; trang tự bắt click
   - segmented(name, items, cur, label)   radio ẩn name=…; items [{id, label}];
                                          tự xuống dòng khi hẹp
   - tabs(items, cur, hrefOf, label, o)   link mang data-tab; o.cls thêm class;
                                          thanh tab cuộn NỘI BỘ, không đẩy cuộn trang
   - checkbox(name, value, labelHtml, checked, disabled, extraAttrs)
   - radio(name, value, labelHtml, checked)
   - formItem(id, label, controlHtml, o)  o: wide, required, hint
   - richEditor(id, value, o)            trình soạn đề có định dạng (QĐ-168), chuyển
                                          tiếp tới KD.richEditor (assets/rich-editor.js);
                                          o: rows, required, describedBy
   - numberBox(id, value, unit, o)        ô số gọn theo giá trị (.kd-num) + đơn vị;
                                          o: disabled, err (bật aria-invalid)
   - fieldErr(id, msg)                    bật/tắt lỗi của ô do formItem dựng
   - setUrl(url)                          history.replaceState, nuốt lỗi file://

   Style co giãn của segmented/tabs nằm ở base.css (mục "antd co giãn").
   ========================================================================== */
(function () {
  "use strict";
  var esc = KD.esc;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var BTN = {
    primary: "ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid",
    normal: "ant-btn ant-btn-default ant-btn-color-default ant-btn-variant-outlined",
    danger: "ant-btn ant-btn-default ant-btn-dangerous ant-btn-color-dangerous ant-btn-variant-outlined",
    text: "ant-btn ant-btn-text ant-btn-color-default ant-btn-variant-text",
    link: "ant-btn ant-btn-link ant-btn-color-link ant-btn-variant-link"
  };
  var INPUT = "ant-input ant-input-outlined ant-input-css-var";

  function btn(label, o) {
    o = o || {};
    var cls = BTN[o.kind || "normal"] + (o.sm ? " ant-btn-sm" : "") + (o.iconOnly ? " ant-btn-icon-only" : "");
    var inner = (o.icon ? '<span class="ant-btn-icon">' + KD.icon(o.icon) + "</span>" : "") + (o.iconOnly ? "" : "<span>" + esc(label) + "</span>");
    var a = (o.attrs || "") + (o.iconOnly ? ' aria-label="' + esc(label) + '"' : "") + (o.title ? ' title="' + esc(o.title) + '"' : "");
    if (o.href) return '<a class="' + cls + '" href="' + esc(o.href) + '"' + a + ">" + inner + "</a>";
    return '<button type="' + (o.submit ? "submit" : "button") + '" class="' + cls + '"' + a + (o.disabled ? " disabled" : "") + ">" + inner + "</button>";
  }
  function tag(text, color) { return '<span class="ant-tag ant-tag-filled' + (color ? " ant-tag-" + color : "") + '">' + esc(text) + "</span>"; }
  function status(tone, icon, text) { return '<span class="kd-status" data-tone="' + tone + '">' + KD.icon(icon) + "<span>" + esc(text) + "</span></span>"; }
  function metric(label, value) { return '<span class="kd-metric"><span class="kd-metric__label">' + esc(label) + '</span><span class="kd-metric__value">' + esc(value) + "</span></span>"; }
  function emptyBox(icon, text, action, tone) {
    return '<div class="kd-empty"' + (tone ? ' data-tone="' + tone + '"' : "") + ' role="' + (tone === "err" ? "alert" : "status") + '"><span class="kd-empty__icon">' + KD.icon(icon) + "</span><p>" + esc(text) + "</p>" + (action || "") + "</div>";
  }
  function alertBox(type, title, desc) {
    var ic = { warning: "exclamation-circle", info: "info-circle", success: "check-circle", error: "close-circle" }[type];
    return '<div data-show="true" class="ant-alert ant-alert-' + type + ' ant-alert-outlined' + (desc ? " ant-alert-with-description" : "") + '" role="' + (type === "error" ? "alert" : "status") + '"><span class="ant-alert-icon">' + KD.icon(ic) +
      '</span><div class="ant-alert-section"><div class="ant-alert-title">' + esc(title) + "</div>" + (desc ? '<div class="ant-alert-description">' + desc + "</div>" : "") + "</div></div>";
  }
  function skeleton(lines, o) {
    o = o || {};
    var s = "";
    for (var i = 0; i < lines; i++) s += '<li style="width:' + (96 - (i % 3) * 14) + '%"></li>';
    return '<div class="ant-skeleton ant-skeleton-active ant-skeleton-css-var" aria-hidden="true"><div class="ant-skeleton-section">' +
      (o.title ? '<h3 class="ant-skeleton-title" style="width:40%"></h3>' : "") + '<ul class="ant-skeleton-paragraph">' + s + "</ul></div></div>";
  }
  function table(cols, rows, o) {
    o = typeof o === "string" ? { empty: o } : (o || {});
    var groups = o.groups ? '<tr>' + o.groups.map(function (g) {
      return '<th class="ant-table-cell kd-ui-group" scope="colgroup"' + (g.span > 1 ? ' colspan="' + g.span + '"' : "") + ">" + (g.html || esc(g.label || "")) + "</th>";
    }).join("") + "</tr>" : "";
    var head = cols.map(function (c) { return '<th class="ant-table-cell' + (c.cls ? " " + c.cls : "") + '" scope="col">' + (c.html || esc(c.label)) + "</th>"; }).join("");
    var colg = cols.map(function (c) { return "<col" + (c.cls ? ' class="' + c.cls + '"' : "") + (c.w ? ' style="width:' + c.w + '"' : "") + ">"; }).join("");
    var body = rows.length ? rows.map(function (r) {
      var cells = r.cells || r;
      return '<tr class="ant-table-row' + (r.cls ? " " + r.cls : "") + '">' + cells.map(function (cell, i) {
        return '<td class="ant-table-cell' + (cols[i].cls ? " " + cols[i].cls : "") + '" data-label="' + esc(cols[i].label) + '">' + cell + "</td>";
      }).join("") + "</tr>";
    }).join("") : '<tr class="ant-table-placeholder"><td class="ant-table-cell" colspan="' + cols.length + '">' + (o.empty || "") + "</td></tr>";
    return '<div class="ant-table-css-var ant-table-wrapper kd-table-cards"><div class="ant-spin-container"><div class="ant-table ant-table-small ant-table-css-var"><div class="ant-table-container"><div class="ant-table-content"><table style="table-layout:fixed"' +
      (o.caption ? ' aria-label="' + esc(o.caption) + '"' : "") + "><colgroup>" + colg + '</colgroup><thead class="ant-table-thead">' + groups + "<tr>" + head + '</tr></thead><tbody class="ant-table-tbody">' + body + "</tbody></table></div></div></div></div></div>";
  }
  function pager(page, size, total) {
    var pages = Math.max(1, Math.ceil(total / size)), p = "";
    p += '<li class="ant-pagination-prev' + (page === 1 ? " ant-pagination-disabled" : "") + '"><button class="ant-pagination-item-link" type="button" data-page="' + (page - 1) + '" aria-label="' + esc(VI.pager.prev) + '"' + (page === 1 ? " disabled" : "") + ">" + KD.icon("left") + "</button></li>";
    for (var i = 1; i <= pages; i++) p += '<li class="ant-pagination-item' + (i === page ? " ant-pagination-item-active" : "") + '"><a role="button" tabindex="0" data-page="' + i + '" aria-label="' + esc(VI.fmt(VI.pager.page, { n: i })) + '"' + (i === page ? ' aria-current="page"' : "") + ">" + i + "</a></li>";
    p += '<li class="ant-pagination-next' + (page === pages ? " ant-pagination-disabled" : "") + '"><button class="ant-pagination-item-link" type="button" data-page="' + (page + 1) + '" aria-label="' + esc(VI.pager.next) + '"' + (page === pages ? " disabled" : "") + ">" + KD.icon("right") + "</button></li>";
    var from = total ? (page - 1) * size + 1 : 0, to = Math.min(total, page * size);
    return '<div class="kd-row kd-row--between" style="margin-top:12px"><span class="kd-subtle" aria-live="polite">' + esc(VI.fmt(VI.pager.total, { from: from, to: to, total: total })) +
      '</span><ul class="ant-pagination ant-pagination-small" aria-label="' + esc(VI.pager.label) + '">' + p + "</ul></div>";
  }
  function segmented(name, items, cur, label) {
    return '<div class="ant-segmented kd-ui-seg" role="radiogroup" aria-label="' + esc(label) + '"><div class="ant-segmented-group">' + items.map(function (it) {
      var on = it.id === cur;
      return '<label class="ant-segmented-item' + (on ? " ant-segmented-item-selected" : "") + '"><input class="ant-segmented-item-input" type="radio" name="' + name + '" value="' + esc(it.id) + '"' + (on ? " checked" : "") + '><div class="ant-segmented-item-label">' + esc(it.label) + "</div></label>";
    }).join("") + "</div></div>";
  }
  function tabs(items, cur, hrefOf, label, o) {
    o = o || {};
    return '<div class="ant-tabs ant-tabs-top ant-tabs-css-var kd-ui-tabs' + (o.cls ? " " + o.cls : "") + '"><div role="tablist" class="ant-tabs-nav" aria-label="' + esc(label) + '"><div class="ant-tabs-nav-wrap"><div class="ant-tabs-nav-list">' + items.map(function (t) {
      var on = t.id === cur;
      return '<div class="ant-tabs-tab' + (on ? " ant-tabs-tab-active" : "") + '"><a role="tab" class="ant-tabs-tab-btn" href="' + esc(hrefOf(t.id)) + '" aria-selected="' + on + '" data-tab="' + t.id + '">' + esc(t.label) + "</a></div>";
    }).join("") + "</div></div></div></div>";
  }
  function checkbox(name, value, label, checked, disabled, extra) {
    return '<label class="ant-checkbox-wrapper ant-checkbox-css-var' + (checked ? " ant-checkbox-wrapper-checked" : "") + (disabled ? " ant-checkbox-wrapper-disabled" : "") + '"' + (extra || "") + '><span class="ant-checkbox' + (checked ? " ant-checkbox-checked" : "") + (disabled ? " ant-checkbox-disabled" : "") +
      '"><input type="checkbox" class="ant-checkbox-input" name="' + name + '" value="' + esc(value) + '"' + (checked ? " checked" : "") + (disabled ? " disabled" : "") + "></span><span>" + label + "</span></label>";
  }
  function radio(name, value, label, checked) {
    return '<label class="ant-radio-wrapper ant-radio-css-var' + (checked ? " ant-radio-wrapper-checked" : "") + '"><span class="ant-radio' + (checked ? " ant-radio-checked" : "") + '"><input class="ant-radio-input" type="radio" name="' + name + '" value="' + esc(value) + '"' + (checked ? " checked" : "") + '></span><span class="ant-radio-label">' + label + "</span></label>";
  }
  function formItem(id, label, control, o) {
    o = o || {};
    return '<div class="ant-form-item ant-form-css-var ant-form-item-vertical' + (o.wide ? " kd-span-2" : "") + '" style="margin:0"><div class="ant-row ant-form-item-row">' +
      '<div class="ant-col ant-form-item-label"><label' + (id ? ' for="' + id + '"' : "") + (o.required ? ' class="ant-form-item-required"' : "") + ">" + esc(label) + "</label></div>" +
      '<div class="ant-col ant-form-item-control">' + control + (id ? '<div class="ant-form-item-explain-error" id="' + id + '-err" role="alert" hidden></div>' : "") +
      (o.hint ? '<div class="ant-form-item-extra kd-subtle">' + esc(o.hint) + "</div>" : "") + "</div></div></div>";
  }
  function numberBox(id, value, unit, o) {
    o = o || {};
    var cls = "ant-input-number ant-input-number-mode-input ant-input-number-css-var ant-input-number-outlined" +
      (o.disabled ? " ant-input-number-disabled" : "") + (o.err ? " ant-input-number-status-error" : "");
    var inp = '<input id="' + id + '" class="ant-input-number-input" inputmode="numeric" value="' + esc(value) + '"' + (o.disabled ? " disabled" : "") +
      (o.err ? ' aria-invalid="true" aria-describedby="' + id + '-err"' : "") + ">";
    if (!unit) return '<div class="kd-num ' + cls + '">' + inp + "</div>";
    return '<div class="ant-space-compact kd-num"><div class="' + cls + ' ant-input-number-compact-item ant-input-number-compact-first-item">' + inp +
      '</div><div class="ant-space-addon ant-space-addon-compact-item ant-space-addon-compact-last-item ant-space-addon-variant-outlined ant-input-number-addon">' + esc(unit) + "</div></div>";
  }
  /* Trình soạn đề có định dạng sống ở assets/rich-editor.js (KD.richEditor);
     ở đây chỉ chuyển tiếp để trang gọi qua một API quản trị duy nhất. */
  function richEditor(id, value, o) { return KD.richEditor ? KD.richEditor.html(id, value, o) : '<textarea id="' + id + '" class="' + INPUT + '" rows="' + ((o && o.rows) || 3) + '">' + esc(value || "") + "</textarea>"; }

  function fieldErr(id, msg) {
    var inp = $("#" + id), err = $("#" + id + "-err");
    if (err) { err.textContent = msg || ""; err.hidden = !msg; }
    if (!inp) return;
    inp.classList.toggle("ant-input-status-error", !!msg);
    if (msg) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid");
  }
  function setUrl(url) { try { history.replaceState(null, "", url); } catch (e) { /* file:// có thể chặn replaceState — trạng thái trong trang vẫn đúng */ } }

  window.KD_UI = {
    $: $, $$: $$, BTN: BTN, INPUT: INPUT, btn: btn, tag: tag, status: status, metric: metric, emptyBox: emptyBox, alertBox: alertBox,
    skeleton: skeleton, table: table, pager: pager, segmented: segmented, tabs: tabs, checkbox: checkbox, radio: radio,
    formItem: formItem, richEditor: richEditor, numberBox: numberBox, fieldErr: fieldErr, setUrl: setUrl
  };
})();
