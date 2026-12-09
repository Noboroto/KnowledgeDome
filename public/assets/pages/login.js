/* ============================================================================
   S-01 Đăng nhập (specs/001 US-001, FR-001, FR-004)
   - Bốn vai có tài khoản: Quản trị, Người ra đề, MC, Thí sinh. Khán giả và
     overlay KHÔNG đăng nhập — họ vào bằng đường dẫn phòng.
   - Đăng nhập sai không khoá tài khoản ở tầng nghiệp vụ (AC-005); thông điệp
     lỗi không nói trường nào sai.
   - Nút "Đăng nhập" chỉ hiện spinner khi đang xử lý, KHÔNG disable (AGENTS §5).
   - Không có trình hướng dẫn cài đặt lần đầu trên trình duyệt (QĐ-087,
     specs/012 FR-012) ⇒ trang không có đường "tạo tài khoản admin đầu tiên".
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    title: "Đăng nhập",
    lead: "Khán giả không cần đăng nhập — mở thẳng đường dẫn phòng.",
    username: "Tên đăng nhập",
    password: "Mật khẩu",
    submit: "Đăng nhập",
    usernameRequired: "Nhập tên đăng nhập",
    passwordRequired: "Nhập mật khẩu",
    loggingIn: "Đang đăng nhập…",
    checking: "Đang kiểm tra thông tin đăng nhập…",
    failTitle: "Đăng nhập không thành công",
    failBody: "Tên đăng nhập hoặc mật khẩu không đúng. Kiểm tra lại rồi thử lại.",
    failToast: "Đăng nhập không thành công",
    successToast: "Đăng nhập thành công — {name}",
    backToHub: "Về hub mockup",
    demoTitle: "Chỉ có trong mockup — tài khoản demo",
    demoHint: "Mật khẩu bất kỳ khác rỗng. Gõ mật khẩu \"sai\" để xem lỗi xác thực.",
    states: { idle: "Bình thường", processing: "Đang xử lý", error: "Lỗi xác thực" }
  };

  /* Tài khoản demo cục bộ: trang đăng nhập không nạp admin-data.js */
  var DEMO = [
    { username: "admin", name: "Nguyễn Minh Anh", role: "admin", to: "dashboard.html" },
    { username: "setter.hoa", name: "Trần Thu Hoà", role: "setter", to: "dashboard.html?role=setter" },
    { username: "mc.thuy", name: "Đỗ Thanh Thuỷ", role: "mc", to: "mc.html" },
    { username: "ts.an", name: "Vũ Bình An", role: "contestant", to: "contestant.html" }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var esc = KD.esc;

  function field(id, label, type, autocomplete) {
    return '<div class="ant-form-item ant-form-css-var ant-form-item-vertical" id="' + id + '-item"><div class="ant-row ant-form-item-row">' +
      '<div class="ant-col ant-form-item-label"><label for="' + id + '" class="ant-form-item-required">' + esc(label) + "</label></div>" +
      '<div class="ant-col ant-form-item-control"><input id="' + id + '" type="' + type + '" autocomplete="' + autocomplete + '" class="ant-input ant-input-outlined ant-input-css-var" aria-describedby="' + id + '-err">' +
      '<div class="ant-form-item-explain-error" id="' + id + '-err" role="alert" hidden></div></div></div></div>';
  }

  $("#lg-top").innerHTML =
    '<a class="ant-btn ant-btn-text ant-btn-color-default ant-btn-variant-text ant-btn-icon-only" href="index.html" aria-label="' + esc(S.backToHub) + '" title="' + esc(S.backToHub) + ' (Esc)"><span class="ant-btn-icon">' + KD.icon("arrow-left") + "</span></a>" +
    '<span class="lg-brand">' + KD.logoMark() + esc(VI.app.name) + "</span>" +
    '<span class="kd-spacer"></span>' + KD.theme.button();

  $("#kd-main").innerHTML =
    '<section class="kd-card lg-card" aria-labelledby="lg-title">' +
      '<div class="kd-stack kd-stack--tight"><h1 id="lg-title">' + esc(S.title) + '</h1><p class="kd-muted">' + esc(S.lead) + "</p></div>" +
      '<div id="lg-alert" hidden></div>' +
      '<form id="lg-form" class="ant-form ant-form-vertical ant-form-css-var" novalidate>' +
        field("lg-user", S.username, "text", "username") +
        field("lg-pass", S.password, "password", "current-password") +
        '<button type="submit" class="ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid lg-submit" id="lg-submit"><span>' + esc(S.submit) + "</span></button>" +
        '<p class="lg-status" id="lg-status" role="status" aria-live="polite"></p>' +
      "</form>" +
    "</section>" +
    '<aside class="lg-demo" aria-label="' + esc(S.demoTitle) + '"><strong>' + esc(S.demoTitle) + "</strong><ul>" +
      DEMO.map(function (d) { return '<li><code class="kd-mono">' + esc(d.username) + "</code> — " + esc(VI.roles[d.role]) + "</li>"; }).join("") +
    "</ul><span>" + esc(S.demoHint) + "</span></aside>";

  var form = $("#lg-form"), user = $("#lg-user"), pass = $("#lg-pass"), submit = $("#lg-submit");

  function setFieldError(input, msg) {
    var err = $("#" + input.id + "-err");
    err.textContent = msg || "";
    err.hidden = !msg;
    input.classList.toggle("ant-input-status-error", !!msg);
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
  }
  function showAuthError(on) {
    var box = $("#lg-alert");
    box.hidden = !on;
    box.innerHTML = on
      ? '<div data-show="true" class="ant-alert ant-alert-error ant-alert-outlined ant-alert-with-description" role="alert"><span class="ant-alert-icon">' + KD.icon("close-circle") +
        '</span><div class="ant-alert-section"><div class="ant-alert-title">' + esc(S.failTitle) + '</div><div class="ant-alert-description">' + esc(S.failBody) + "</div></div></div>"
      : "";
  }
  /* Trạng thái "đang xử lý" tĩnh cho thanh demo — cùng dáng với KD.mockAsync:
     spinner trong nút, nút vẫn bấm được. Spinner mang data-kd-spin — đúng dấu mà
     KD.mockAsync dùng — để bấm "Đăng nhập" lúc này KHÔNG chèn thêm spinner thứ hai;
     mockAsync xong sẽ gỡ chính spinner này. */
  function setBusy(on) {
    submit.classList.toggle("ant-btn-loading", on);
    submit.setAttribute("aria-busy", on ? "true" : "false");
    var sp = submit.querySelector("[data-kd-spin]");
    if (on && !sp) submit.insertAdjacentHTML("afterbegin", '<span class="ant-btn-icon ant-btn-loading-icon" data-kd-spin>' + KD.icon("loading", { spin: true }) + "</span>");
    if (!on && sp) sp.remove();
    $("#lg-status").textContent = on ? S.checking : "";
  }

  function validate() {
    var u = user.value.trim(); /* trim input text ở cả hai đầu (AGENTS §6) */
    user.value = u;
    setFieldError(user, u ? "" : S.usernameRequired);
    setFieldError(pass, pass.value ? "" : S.passwordRequired);
    if (!u) { user.focus(); return null; }
    if (!pass.value) { pass.focus(); return null; }
    return { username: u, password: pass.value };
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var cred = validate();
    if (!cred) return;
    showAuthError(false);
    var acc = DEMO.filter(function (d) { return d.username === cred.username; })[0];
    var ok = !!acc && cred.password !== "sai";
    $("#lg-status").textContent = "";
    KD.mockAsync({ btn: submit, loading: S.loggingIn, error: S.failToast, fail: !ok, success: ok ? VI.fmt(S.successToast, { name: acc.name }) : null })
      .then(function (passed) {
        submit.setAttribute("aria-busy", "false");
        if (!passed) { showAuthError(true); setFieldError(pass, " "); pass.select(); return; }
        setTimeout(function () { location.href = acc.to; }, 500);
      });
  });
  [user, pass].forEach(function (inp) { inp.addEventListener("input", function () { setFieldError(inp, ""); }); });

  function applyState(id) {
    setBusy(false); showAuthError(false); setFieldError(user, ""); setFieldError(pass, "");
    if (id === "dang-xu-ly") { user.value = "admin"; pass.value = "••••••••"; setBusy(true); }
    if (id === "loi-xac-thuc") { user.value = "admin"; pass.value = ""; showAuthError(true); setFieldError(pass, " "); }
  }
  KD.renderDemoBar({
    states: [{ id: "binh-thuong", label: S.states.idle }, { id: "dang-xu-ly", label: S.states.processing }, { id: "loi-xac-thuc", label: S.states.error }],
    onChange: applyState
  });
  user.focus();
})();
