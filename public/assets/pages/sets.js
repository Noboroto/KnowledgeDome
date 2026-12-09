/* ============================================================================
   sets.js — S-09 Bộ đề (người ra đề và quản trị)
   Nguồn hành vi: specs/002 US-005 — FR-014 (bộ đề là entity riêng, quan hệ
   nhiều-nhiều, bộ tự mang public/private), FR-015/FR-015b (visibility của CÂU
   là dẫn xuất, KHÔNG có đường đặt trực tiếp), FR-016 (everPublic một chiều,
   vĩnh viễn); docs/permissions.md PERM-009 (tạo, sửa bộ), PERM-010 (đặt public).
   Màn này không hiện đáp án — PERM-006 đọc câu không kèm đáp án.
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    create: "Tạo bộ đề",
    createTitle: "Tạo bộ đề mới",
    createLabel: "Tên bộ đề",
    created: "Đã tạo bộ \"{name}\"",
    rename: "Đổi tên…",
    renameLabelA11y: "Đổi tên bộ đề",
    renameTitle: "Đổi tên bộ đề",
    renameOk: "Lưu tên mới",
    renamed: "Đã đổi tên bộ",
    searchPh: "Tìm theo tên bộ đề",
    visLabel: "Lọc theo chế độ của bộ",
    visAll: "Tất cả",
    publicSet: "Bộ công khai",
    privateSet: "Bộ riêng tư",
    count: "{n} câu",
    owner: "{name}",
    publicLabel: "Bộ đề công khai",
    on: "Bật", off: "Tắt",
    publicTitle: "Đặt bộ \"{name}\" thành công khai?",
    publicBody: "Mọi câu trong bộ chuyển sang hiển thị Công khai.",
    publicNew: "{n} câu sẽ mang dấu \"Đã từng công khai\" lần đầu.",
    publicNone: "Mọi câu trong bộ đã mang dấu \"Đã từng công khai\" từ trước.",
    oneWay: "Dấu này không gỡ được — kể cả khi đặt bộ về riêng tư, gỡ câu khỏi bộ hay xoá câu. Câu mang dấu bị chặn khi đưa vào contest chính thức, trừ khi ép thêm.",
    publicOk: "Đặt bộ đề công khai",
    publicDone: "Bộ đã công khai — {n} câu mới mang dấu \"Đã từng công khai\"",
    privateDone: "Bộ đã về riêng tư. Dấu \"Đã từng công khai\" của các câu giữ nguyên.",
    add: "Thêm câu…",
    addTitle: "Thêm câu vào \"{name}\"",
    addOk: "Thêm vào bộ",
    addSearch: "Tìm theo đề",
    addKind: "Vòng",
    addKindAll: "Mọi vòng",
    addInSet: "Đã trong bộ",
    addNone: "Chưa chọn câu nào",
    addEmpty: "Không còn câu nào khớp",
    addPublicTitle: "Thêm {n} câu vào bộ công khai?",
    addPublicBody: "{k} câu sẽ mang dấu \"Đã từng công khai\" lần đầu.",
    addPublicOk: "Thêm và gắn dấu Đã từng công khai",
    added: "Đã thêm {n} câu vào bộ",
    remove: "Gỡ khỏi bộ",
    removeLabel: "Gỡ khỏi bộ: {q}",
    removed: "Đã gỡ câu khỏi bộ",
    removedPublic: "Đã gỡ câu — dấu \"Đã từng công khai\" giữ nguyên",
    cPrompt: "Đề", cStatus: "Trạng thái", cVis: "Hiển thị", cOther: "Thuộc bộ khác", cActions: "Thao tác",
    otherNone: "—",
    edit: "Mở câu",
    emptySet: "Bộ chưa có câu nào.",
    emptyAll: "Chưa có bộ đề nào.",
    emptyFilter: "Không có bộ đề nào khớp bộ lọc.",
    clearFilter: "Xoá bộ lọc",
    listLabel: "Danh sách bộ đề",
    kinds: { KD: "Khởi động", TT: "Tăng tốc", VD: "Về đích" },
    demo: { ok: "Có dữ liệu", loading: "Đang tải", empty: "Chưa có bộ", error: "Lỗi đọc" }
  };

  var A = window.KD_ADMIN;
  var role = KD.param("role") === "setter" ? "setter" : "admin";
  var roleQ = role === "admin" ? "" : "role=" + role;
  var me = A.users.filter(function (u) { return u.roles.indexOf(role) >= 0; })[0];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KD.esc;
  var UI = window.KD_UI;
  var BTN = UI.BTN;
  var PAGE_SIZE = 10;

  function link(page, params) { var q = [params, roleQ].filter(Boolean).join("&"); return page + (q ? "?" + q : ""); }
  function setUrl(params) {
    try {
      var u = new URL(location.href);
      Object.keys(params).forEach(function (k) { if (params[k] == null) u.searchParams.delete(k); else u.searchParams.set(k, params[k]); });
      history.replaceState(null, "", u.toString());
    } catch (e) { /* file:// */ }
  }
  function userName(id) { var u = A.users.filter(function (x) { return x.id === id; })[0]; return u ? u.displayName : id; }
  var fold = KD.fold;

  /* Bản sao cục bộ — admin-data là chỉ đọc */
  var sets = A.sets.map(function (s) { return { id: s.id, name: s.name, public: s.public, ownerId: s.ownerId, questionIds: s.questionIds.slice() }; });
  var questions = A.questions.filter(function (q) { return !q.softDeleted; });
  var everPublic = {};
  questions.forEach(function (q) { if (q.everPublic) everPublic[q.id] = true; });
  var byId = {};
  questions.forEach(function (q) { byId[q.id] = q; });

  /* FR-015: dẫn xuất, tính lại mỗi lần render — không lưu cờ riêng */
  function isPublicQ(id) { return sets.some(function (s) { return s.public && s.questionIds.indexOf(id) >= 0; }); }

  var st = { view: "ok", text: "", vis: "all", sel: KD.param("set") || null, page: 1 };

  KD.renderShell({ active: "sets", role: role, breadcrumb: [{ label: VI.nav.sets }], backHref: link("dashboard.html") });
  $("[data-s=create]").textContent = S.create;
  $("#f-text").placeholder = S.searchPh;

  function segmented(el, name, items, value, label) {
    el.innerHTML = UI.segmented(name, items.map(function (it) { return { id: it[0], label: it[1] }; }), value, label);
  }
  segmented($("#f-vis"), "f-vis", [["all", S.visAll], ["public", S.publicSet], ["private", S.privateSet]], "all", S.visLabel);

  var emptyBlock = UI.emptyBox;
  function setPill(s) {
    return s.public
      ? '<span class="kd-pill" data-tone="info">' + KD.icon("eye") + esc(S.publicSet) + "</span>"
      : '<span class="kd-status" title="' + esc(S.privateSet) + '">' + KD.icon("lock", { label: S.privateSet }) + "</span>"; /* riêng tư là mặc định ⇒ chỉ icon có nhãn */
  }
  function statusTag(q) {
    /* Đã duyệt: chỉ icon có nhãn; chờ duyệt: icon + chữ */
    return q.status === "ACTIVE"
      ? '<span class="kd-status" data-tone="ok" title="' + esc(VI.questionStatus.ACTIVE_hint) + '">' + KD.icon("check-circle", { label: VI.questionStatus.ACTIVE }) + "</span>"
      : '<span class="ant-tag ant-tag-filled ant-tag-default" title="' + esc(VI.questionStatus.DRAFT_hint) + '">' + KD.icon("edit") + "<span>" + esc(VI.questionStatus.DRAFT) + "</span></span>";
  }
  function visTags(id) {
    var h = isPublicQ(id)
      ? '<span class="kd-pill" data-tone="info" title="' + esc(VI.visibility.derivedHint) + '">' + KD.icon("eye") + esc(VI.visibility.public) + "</span>"
      : '<span class="kd-status" title="' + esc(VI.visibility.private + " — " + VI.visibility.derivedHint) + '">' + KD.icon("lock", { label: VI.visibility.private }) + "</span>"; /* riêng tư là bình thường ⇒ chỉ icon có nhãn */
    /* câu đang công khai thì hiển nhiên đã từng công khai — chỉ nêu dấu một chiều khi câu đã về riêng tư */
    if (everPublic[id] && !isPublicQ(id)) h += '<span class="kd-pill" data-tone="warn">' + KD.icon("warning") + esc(VI.visibility.everPublic) + "</span>";
    return h;
  }

  function filtered() {
    var t = fold(st.text.trim());
    return sets.filter(function (s) {
      if (st.vis === "public" && !s.public) return false;
      if (st.vis === "private" && s.public) return false;
      return !t || fold(s.name).indexOf(t) >= 0;
    });
  }
  function current() { return sets.filter(function (s) { return s.id === st.sel; })[0] || null; }

  function render() {
    var body = $("#sets-body");
    if (st.view === "loading") {
      body.setAttribute("aria-busy", "true");
      body.innerHTML = '<div class="kd-card"><div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-section"><ul class="ant-skeleton-paragraph"><li></li><li></li><li></li><li style="width:61%"></li></ul></div></div></div>' +
        '<div class="kd-card"><div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-section"><h3 class="ant-skeleton-title" style="width:38%"></h3><ul class="ant-skeleton-paragraph"><li></li><li></li><li></li><li></li><li style="width:61%"></li></ul></div></div><span class="kd-sr-only">' + esc(VI.a11y.loading) + "</span></div>";
      return;
    }
    body.removeAttribute("aria-busy");
    if (st.view === "error") {
      body.innerHTML = emptyBlock("warning", VI.empty.loadError, '<button type="button" class="' + BTN.normal + '" id="btn-retry"><span>' + esc(VI.actions.retry) + "</span></button>", "err");
      return;
    }
    var all = st.view === "empty" ? [] : filtered();
    if (!all.length) {
      body.innerHTML = st.view === "empty" || !sets.length
        ? emptyBlock("inbox", S.emptyAll, '<button type="button" class="' + BTN.primary + '" data-act="create"><span class="ant-btn-icon">' + KD.icon("plus") + "</span><span>" + esc(S.create) + "</span></button>")
        : emptyBlock("search", S.emptyFilter, '<button type="button" class="' + BTN.normal + '" data-act="clear"><span>' + esc(S.clearFilter) + "</span></button>");
      return;
    }
    if (!all.some(function (s) { return s.id === st.sel; })) { st.sel = all[0].id; st.page = 1; }
    setUrl({ set: st.sel });
    var list = '<ul class="sets-list" aria-label="' + esc(S.listLabel) + '">' + all.map(function (s) {
      return '<li><button type="button" class="sets-item" data-set="' + s.id + '" aria-current="' + (s.id === st.sel) + '">' +
        '<span class="sets-item__name">' + esc(s.name) + "</span>" +
        '<span class="sets-item__meta">' + setPill(s) + "<span>" + esc(VI.fmt(S.count, { n: s.questionIds.length })) + "</span><span>" + esc(userName(s.ownerId)) + "</span></span></button></li>";
    }).join("") + "</ul>";
    body.innerHTML = list + '<section class="kd-card sets-detail" id="sets-detail" aria-labelledby="sets-detail-h"></section>';
    renderDetail();
  }

  function renderDetail() {
    var s = current(), box = $("#sets-detail");
    if (!s || !box) return;
    var ids = s.questionIds.filter(function (id) { return byId[id]; });
    var pages = Math.max(1, Math.ceil(ids.length / PAGE_SIZE));
    st.page = Math.min(st.page, pages);
    var slice = ids.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);
    var head = '<div class="sets-head"><h2 id="sets-detail-h">' + esc(s.name) + "</h2>" +   /* công tắc «Bộ đề công khai» bên phải đã nói chế độ của bộ */
      '<span class="kd-subtle">' + esc(VI.fmt(S.owner, { name: userName(s.ownerId) })) + " · " + esc(VI.fmt(S.count, { n: ids.length })) + "</span>" +
      '<div class="sets-head__actions">' +
      '<span class="sets-public"><span id="sw-public-l">' + esc(S.publicLabel) + '</span><button type="button" id="sw-public" role="switch" aria-labelledby="sw-public-l" aria-checked="' + s.public + '" class="ant-switch' + (s.public ? " ant-switch-checked" : "") +
        '"><div class="ant-switch-handle"></div><span class="ant-switch-inner"><span class="ant-switch-inner-checked">' + S.on + '</span><span class="ant-switch-inner-unchecked">' + S.off + "</span></span></button></span>" +
      '<button type="button" class="' + BTN.normal + '" data-act="rename" aria-label="' + esc(S.renameLabelA11y) + '"><span class="ant-btn-icon">' + KD.icon("edit") + "</span><span>" + esc(S.rename) + "</span></button>" +
      '<button type="button" class="' + BTN.normal + '" data-act="add"><span class="ant-btn-icon">' + KD.icon("plus") + "</span><span>" + esc(S.add) + "</span></button></div></div>";
    var table;
    if (!ids.length) {
      table = emptyBlock("inbox", S.emptySet, '<button type="button" class="' + BTN.primary + '" data-act="add"><span class="ant-btn-icon">' + KD.icon("plus") + "</span><span>" + esc(S.add) + "</span></button>");
    } else {
      var rows = slice.map(function (id) {
        var q = byId[id];
        var others = sets.filter(function (o) { return o.id !== s.id && o.questionIds.indexOf(id) >= 0; }).map(function (o) { return o.name; });
        return '<tr class="ant-table-row">' +
          '<td class="ant-table-cell sets-cell-prompt" data-label="' + esc(S.cPrompt) + '"><span class="kd-ellipsis sets-prompt" title="' + esc(KD.mdPlain(q.prompt)) + '">' + esc(KD.mdPlain(q.prompt)) + '</span><span class="kd-subtle">' + esc(S.kinds[q.kind]) + "</span></td>" +
          '<td class="ant-table-cell" data-label="' + esc(S.cStatus) + '">' + statusTag(q) + "</td>" +
          '<td class="ant-table-cell" data-label="' + esc(S.cVis) + '"><div class="sets-tags">' + visTags(id) + "</div></td>" +
          '<td class="ant-table-cell kd-col-optional-md" data-label="' + esc(S.cOther) + '">' + (others.length ? esc(others.join(", ")) : S.otherNone) + "</td>" +
          '<td class="ant-table-cell" data-label="' + esc(S.cActions) + '"><div class="kd-row kd-row--nowrap">' +
            '<a class="' + BTN.normal + ' ant-btn-sm" href="' + esc(link("question-edit.html", "id=" + id)) + '"><span>' + esc(S.edit) + "</span></a>" +
            '<button type="button" class="' + BTN.text + ' ant-btn-sm" data-remove="' + id + '" aria-label="' + esc(VI.fmt(S.removeLabel, { q: KD.mdPlain(q.prompt) })) + '"><span>' + esc(S.remove) + "</span></button></div></td></tr>";
      }).join("");
      table = '<div class="ant-table-wrapper ant-table-css-var kd-table-cards sets-table"><div class="ant-table ant-table-small ant-table-css-var"><div class="ant-table-container"><div class="ant-table-content"><table style="table-layout:fixed">' +
        '<colgroup><col><col style="width:96px"><col style="width:170px"><col class="kd-col-optional-md" style="width:150px"><col style="width:170px"></colgroup>' +
        '<thead class="ant-table-thead"><tr>' + [S.cPrompt, S.cStatus, S.cVis, [S.cOther, "kd-col-optional-md"], S.cActions].map(function (c) {
          var lab = typeof c === "string" ? c : c[0], cls = typeof c === "string" ? "" : " " + c[1];
          return '<th class="ant-table-cell' + cls + '" scope="col">' + esc(lab) + "</th>";
        }).join("") + '</tr></thead><tbody class="ant-table-tbody">' + rows + "</tbody></table></div></div></div></div>" +
        UI.pager(st.page, PAGE_SIZE, ids.length);
    }
    box.innerHTML = head + table;
  }

  /* ------------------------------------------------------------ hành động -- */
  function togglePublic(btn) {
    var s = current();
    if (!s) return;
    if (s.public) {
      s.public = false;
      KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: S.privateDone }).then(function () { render(); });
      return;
    }
    var fresh = s.questionIds.filter(function (id) { return byId[id] && !everPublic[id]; });
    var body = S.publicBody + "\n\n" + (fresh.length ? VI.fmt(S.publicNew, { n: fresh.length }) : S.publicNone) + "\n\n" + S.oneWay;
    KD.confirm({ title: VI.fmt(S.publicTitle, { name: s.name }), body: body, okText: S.publicOk }).then(function (ok) {
      if (!ok) return;
      KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: VI.fmt(S.publicDone, { n: fresh.length }) }).then(function (done) {
        if (!done) return;
        s.public = true;
        fresh.forEach(function (id) { everPublic[id] = true; }); /* FR-016: bật một lần, không bao giờ tắt */
        render();
      });
    });
  }

  function openPicker() {
    var s = current();
    if (!s) return;
    var wrap = document.createElement("div");
    var kindOpts = '<option value="">' + esc(S.addKindAll) + "</option>" + Object.keys(S.kinds).map(function (k) { return '<option value="' + k + '">' + esc(S.kinds[k]) + "</option>"; }).join("");
    wrap.innerHTML = '<div class="sets-picker__bar"><input type="search" class="ant-input ant-input-outlined ant-input-css-var" data-pk-text aria-label="' + esc(S.addSearch) + '" placeholder="' + esc(S.addSearch) + '">' +
      '<select class="ant-input ant-input-outlined ant-input-css-var" data-pk-kind aria-label="' + esc(S.addKind) + '">' + kindOpts + "</select></div>" +
      '<ul class="sets-picker__list" data-pk-list></ul><p class="kd-subtle" data-pk-count aria-live="polite"></p>';
    var picked = {};
    function draw() {
      var t = fold($("[data-pk-text]", wrap).value.trim()), k = $("[data-pk-kind]", wrap).value;
      var items = questions.filter(function (q) {
        return (!k || q.kind === k) && (!t || fold(q.id + " " + KD.mdPlain(q.prompt)).indexOf(t) >= 0);
      });
      $("[data-pk-list]", wrap).innerHTML = items.length ? items.map(function (q) {
        var inSet = s.questionIds.indexOf(q.id) >= 0, on = inSet || !!picked[q.id];
        return "<li>" + '<label class="ant-checkbox-wrapper ant-checkbox-css-var"><span class="ant-checkbox' + (on ? " ant-checkbox-checked" : "") + '"><input type="checkbox" class="ant-checkbox-input" data-pk="' + q.id + '"' + (on ? " checked" : "") + (inSet ? " disabled" : "") + "></span>" +
          '<span>' + esc(KD.mdPlain(q.prompt)) + ' <span class="kd-subtle">· ' + esc(S.kinds[q.kind]) + "</span></span></label>" +
          '<span class="sets-tags">' + (inSet ? '<span class="kd-pill">' + esc(S.addInSet) + "</span>" : "") + (everPublic[q.id] ? '<span class="kd-pill" data-tone="warn">' + KD.icon("warning") + esc(VI.visibility.everPublic) + "</span>" : "") + "</span></li>";
      }).join("") : '<li class="kd-subtle">' + esc(S.addEmpty) + "</li>";
      var n = Object.keys(picked).length;
      $("[data-pk-count]", wrap).textContent = n ? VI.fmt(S.count, { n: n }) : S.addNone;
    }
    wrap.addEventListener("input", draw);
    wrap.addEventListener("change", function (e) {
      var cb = e.target.closest("[data-pk]");
      if (!cb) { draw(); return; }
      if (cb.checked) picked[cb.dataset.pk] = true; else delete picked[cb.dataset.pk];
      cb.parentNode.classList.toggle("ant-checkbox-checked", cb.checked);
      var n = Object.keys(picked).length;
      $("[data-pk-count]", wrap).textContent = n ? VI.fmt(S.count, { n: n }) : S.addNone;
    });
    draw();
    KD.confirm({ title: VI.fmt(S.addTitle, { name: s.name }), body: wrap, okText: S.addOk, cancelText: VI.actions.cancel, width: 640 }).then(function (ok) {
      if (!ok) return;
      var ids = Object.keys(picked);
      if (!ids.length) { KD.toast(S.addNone, "warning"); return; }
      var fresh = s.public ? ids.filter(function (id) { return !everPublic[id]; }) : [];
      var go = function () {
        KD.mockAsync({ loading: VI.toast.saving, success: VI.fmt(S.added, { n: ids.length }) }).then(function (done) {
          if (!done) return;
          ids.forEach(function (id) { if (s.questionIds.indexOf(id) < 0) s.questionIds.push(id); });
          if (s.public) ids.forEach(function (id) { everPublic[id] = true; });
          render();
        });
      };
      if (!fresh.length) { go(); return; }
      KD.confirm({ title: VI.fmt(S.addPublicTitle, { n: ids.length }), body: VI.fmt(S.addPublicBody, { k: fresh.length }) + "\n\n" + S.oneWay, okText: S.addPublicOk })
        .then(function (ok2) { if (ok2) go(); });
    });
  }

  function removeQ(id, btn) {
    var s = current();
    if (!s) return;
    /* Hoàn tác được (thêm lại vào bộ) ⇒ chạy ngay, không dialog (AGENTS §5 Luồng UX 5) */
    KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: everPublic[id] ? S.removedPublic : S.removed }).then(function (ok) {
      if (!ok) return;
      s.questionIds = s.questionIds.filter(function (x) { return x !== id; });
      render();
    });
  }

  function createSet(btn) {
    KD.prompt({ title: S.createTitle, label: S.createLabel, okText: S.create, cancelText: VI.actions.cancel }).then(function (name) {
      if (!name) return;
      KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: VI.fmt(S.created, { name: name }) }).then(function (ok) {
        if (!ok) return;
        var id = "set-" + String(sets.length + 1).padStart(2, "0") + "-" + Date.now().toString(36);
        sets.unshift({ id: id, name: name, public: false, ownerId: me.id, questionIds: [] });
        st.view = "ok"; st.sel = id; st.page = 1; st.text = ""; st.vis = "all";
        $("#f-text").value = "";
        segmented($("#f-vis"), "f-vis", [["all", S.visAll], ["public", S.publicSet], ["private", S.privateSet]], "all", S.visLabel);
        if (bar) bar.set("ok", true);
        render();
      });
    });
  }
  function renameSet(btn) {
    var s = current();
    if (!s) return;
    KD.prompt({ title: S.renameTitle, label: S.createLabel, value: s.name, okText: S.renameOk, cancelText: VI.actions.cancel }).then(function (name) {
      if (!name || name === s.name) return;
      KD.mockAsync({ btn: btn, loading: VI.toast.saving, success: S.renamed }).then(function (ok) { if (ok) { s.name = name; render(); } });
    });
  }

  /* ------------------------------------------------------------ sự kiện -- */
  $("#btn-create").addEventListener("click", function (e) { createSet(e.currentTarget); });
  $("#f-text").addEventListener("input", function (e) { st.text = e.target.value; render(); });
  $("#f-vis").addEventListener("change", function (e) {
    st.vis = e.target.value;
    $$("#f-vis .ant-segmented-item").forEach(function (l) { l.classList.toggle("ant-segmented-item-selected", l.querySelector("input").checked); });
    render();
  });
  $("#sets-body").addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("[data-set]"))) { st.sel = t.dataset.set; st.page = 1; render(); $('[data-set="' + st.sel + '"]').focus(); return; }
    if ((t = e.target.closest("#sw-public"))) { togglePublic(t); return; }
    if ((t = e.target.closest("[data-remove]"))) { removeQ(t.dataset.remove, t); return; }
    if ((t = e.target.closest("[data-page]"))) {
      var p = +t.dataset.page; if (p >= 1) { st.page = p; renderDetail(); } return;
    }
    if ((t = e.target.closest("[data-act]"))) {
      var act = t.dataset.act;
      if (act === "add") openPicker();
      else if (act === "rename") renameSet(t);
      else if (act === "create") createSet(t);
      else if (act === "clear") {
        st.text = ""; st.vis = "all"; $("#f-text").value = "";
        segmented($("#f-vis"), "f-vis", [["all", S.visAll], ["public", S.publicSet], ["private", S.privateSet]], "all", S.visLabel);
        render();
      }
      return;
    }
    if (e.target.closest("#btn-retry")) {
      KD.mockAsync({ btn: e.target.closest("#btn-retry"), loading: VI.toast.loading, success: null }).then(function () { setView("ok"); });
    }
  });
  $("#sets-body").addEventListener("keydown", function (e) {
    var a = e.target.closest("a[data-page]");
    if (a && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); a.click(); }
  });

  /* ------------------------------------------------------------ demo -- */
  var bar = null;
  function setView(v) {
    st.view = v;
    setUrl({ state: v === "ok" ? null : v });
    if (bar) bar.set(v, true);
    render();
  }
  bar = KD.renderDemoBar({
    states: Object.keys(S.demo).map(function (k) { return { id: k, label: S.demo[k] }; }),
    current: KD.param("state") || "ok",
    autoload: false,
    onChange: setView
  });
  setView(S.demo[KD.param("state")] ? KD.param("state") : "ok");
})();
