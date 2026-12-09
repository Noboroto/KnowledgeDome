/* ============================================================================
   Ngoài v1 — kho phạm vi hoãn và non-goal, tách khỏi luồng chính của mockup.
   Nguồn: docs/roadmap-post-v1.md §8 (v1.5 · v2 · chưa gắn mốc), docs/PRD.md
   §NON-GOAL, AGENTS.md §2 (schema chuẩn bị đủ từ v1).
   - Mọi khối mang nhãn "Ngoài v1" kèm mốc; KHÔNG có đường dẫn nào trong nội
     dung trang trỏ vào màn của luồng chính — trang chỉ để đọc.
   - Tab nằm trên URL (?tab=), tối đa 5 tab.
   ========================================================================== */
(function () {
  "use strict";

  var S = {
    crumbHub: "Hub mockup", crumb: "Ngoài v1",
    title: "Hạng mục ngoài v1",
    tabsLabel: "Nhóm hạng mục",
    tabs: { v15: "v1.5", v2: "v2", later: "Chưa gắn mốc", no: "Không làm", ready: "v1 đã chuẩn bị" },
    pill: { v15: "Ngoài v1 · v1.5", v2: "Ngoài v1 · v2", later: "Ngoài v1 · chưa gắn mốc", no: "Không làm", ready: "Có trong v1 — chưa bật" },
    lead2: {
      v15: "Luyện tập và luật cho nhiều ghế.",
      v2: "Thi đội.",
      later: "Đã ghi nhận nhưng chưa xếp vào phiên bản nào.",
      no: "Hệ thống không làm những việc này.",
      ready: "Dữ liệu và giao diện đã sẵn từ v1, chỉ chưa bật."
    },
    now: "v1 hiện tại", open: "Còn mở",
    cItem: "Hạng mục"
  };

  /* refs: căn cứ trong docs/ — chỉ để người bảo trì tra, KHÔNG hiển thị (mã tài liệu
     không lên giao diện). Không màn nào ở đây chạy được; trang không có đường dẫn vào
     luồng chính — mockup cố ý không dựng các hạng mục này. */
  var ITEMS = {
    v15: [
      { t: "Trận luyện tập", d: "Trận luyện tập chỉ dùng câu đã từng ra ở trận thật. Chạy lại nhanh, giữ ghế và mã phòng.",
        now: "Mọi trận là chính thức; dữ liệu đã có chỗ cho trận luyện tập.", refs: "PRD-REQ-099 · QĐ-040 · JOURNEY-008" },
      { t: "Bộ đề công khai và liên kết chia sẻ", d: "Câu đưa vào bộ đề công khai bị đánh dấu vĩnh viễn; có giao diện luyện tập một mình.",
        now: "Chưa có bộ đề công khai; dữ liệu đã có chỗ cho dấu này.", refs: "PRD-REQ-100 · QĐ-063 · QĐ-071" },
      { t: "Vai người phụ trách luyện tập", d: "Như quản trị trong trận luyện tập; gán theo từng contest.",
        now: "Bốn vai dựng sẵn: Quản trị, Người soạn đề, MC, Thí sinh.", refs: "ACTOR-007 · QĐ-065" },
      { t: "Hạn lưu trữ trận luyện tập có hiệu lực", d: "Hạn riêng áp lên dữ liệu trận luyện tập.",
        now: "Ô hạn luyện tập đã đặt được ở màn Hạn lưu trữ, nhưng chưa có trận luyện tập nào để áp.", refs: "QĐ-091 · specs/011 FR-029c" },
      { t: "Luật cho 1-12 thí sinh", d: "Thang điểm Tăng tốc và các luật phụ thuộc số ghế, cho số ghế khác 4.",
        now: "Luật cho tối đa 4 ghế; ghế trống thành ghế bỏ thi; trên 4 ghế không bắt đầu được trận.", refs: "PRD-REQ-101 · QĐ-007 · QĐ-105 · QUESTION-009",
        open: "Thang điểm cho số ghế khác 4 chưa có nguồn" },
      { t: "Tự động dọn dữ liệu quá hạn", d: "Hệ thống tự dọn theo lịch.",
        now: "Chỉ dọn thủ công ở màn Hạn lưu trữ, có bản kê và hộp xác nhận.", refs: "PRD-REQ-080 · QĐ-150 · specs/011 FR-041e" }
    ],
    v2: [
      { t: "Thi đội — điểm về đội", d: "Mỗi người bấm chuông riêng, điểm cộng cho đội.",
        now: "Chỉ thi cá nhân; mỗi ghế tính điểm riêng.", refs: "PRD-REQ-102 · EPIC-014 · NON-GOAL-013" },
      { t: "Luật thi đội cho Ngôi sao hy vọng và Câu hỏi phụ", d: "Ai trong đội đặt Ngôi sao hy vọng và khoá lúc nào; ai chọn người thi Câu hỏi phụ.",
        now: "Luật thi cá nhân mùa 2026.", refs: "PRD-REQ-103 · QUESTION-010 · QUESTION-011", open: "Hai câu hỏi luật này chưa có lời đáp" }
    ],
    later: [
      { t: "Phát lại một trận", d: "Xem lại diễn biến trận theo thời gian.", now: "Biên bản trận đọc được và in được ở màn Kết quả.", refs: "roadmap-post-v1 §8.3" },
      { t: "So sánh và quay về bản cũ của câu hỏi", d: "So sánh các phiên bản của một câu và quay về bản cũ.", now: "Sửa câu đã duyệt tạo phiên bản mới.", refs: "PRD-REQ-115 · EPIC-002" },
      { t: "Đưa hẳn thí sinh ra khỏi trận", d: "Rời hẳn một ghế khỏi trận đang chạy.", now: "Vô hiệu hoá / kích hoạt lại ghế.", refs: "NON-GOAL-009 · QĐ-047 · TERM-032" },
      { t: "5-8 hàng ngang và đổi thứ tự vòng", d: "Vượt chướng ngại vật nhiều hơn 4 hàng; lặp, đổi, bớt vòng.", now: "Cố định 4 hàng ngang và bốn vòng theo thứ tự chuẩn; dữ liệu đã nhận 5-8 hàng.", refs: "QĐ-068 · QĐ-069 · NON-GOAL-011" },
      { t: "Phân định hoà ở vị trí khác vị trí nhất", d: "Phân định hoà cho cả các vị trí sau vị trí nhất.", now: "Chỉ phân định vị trí nhất; hoà ở vị trí khác ghi đồng hạng.", refs: "QĐ-085 · NON-GOAL-017" },
      { t: "Bốn chỉ số thành công còn hoãn", d: "Cần người ngoài đội hoặc thời gian sau khi ra mắt mới đo được.", now: "Bảy chỉ số đã chốt.", refs: "QĐ-092" },
      { t: "Tự đồng bộ kết quả từ bản portable về bản trung tâm", d: "Đưa kết quả về bản trung tâm không cần người làm.", now: "Xuất gói ở bản portable rồi nhập ở bản trung tâm; chỉ dấu đã dùng nhập ngược được (bản kê).", refs: "QĐ-084 · PRD-REQ-095" }
    ],
    no: [
      ["NON-GOAL-001", "Máy tự chấm Đúng/Sai — kể cả câu gõ máy", "QĐ-010"],
      ["NON-GOAL-002", "Nhận dạng giọng nói để tự chấm", "product-discovery §3"],
      ["NON-GOAL-003", "Truyền video — chỉ gửi dữ liệu cho phần mềm phát sóng", "product-discovery §3"],
      ["NON-GOAL-004", "Giải đấu nhiều trận, bảng xếp hạng theo mùa", "product-discovery §3"],
      ["NON-GOAL-005", "Đa ngôn ngữ — chỉ tiếng Việt", "product-discovery §3"],
      ["NON-GOAL-006", "Nhiều tổ chức trên một bản cài", "product-discovery §3"],
      ["NON-GOAL-007", "Chặn sao chép đề", "product-discovery §3"],
      ["NON-GOAL-008", "Tự chuyển định dạng media", "product-discovery §3"],
      ["NON-GOAL-010", "Tự xử lý ghế mất kết nối — hệ thống chỉ báo, quản trị quyết", "QĐ-045"],
      ["NON-GOAL-014", "Bỏ qua tín hiệu của thí sinh — mọi tín hiệu tới hệ thống đều được xử lý", "QĐ-020"],
      ["NON-GOAL-015", "Đóng băng đồng hồ", "QĐ-030"],
      ["NON-GOAL-016", "Sửa trận đã đóng sổ", "QĐ-037"],
      ["NON-GOAL-018", "Tuỳ chọn hiển thị biệt danh", "QĐ-090"],
      ["NON-GOAL-019", "Trình hướng dẫn cài đặt lần đầu trên trình duyệt — dùng dòng lệnh", "QĐ-087"],
      ["NON-GOAL-020", "Lời nhắc bản quyền khi tải âm thanh lên", "QĐ-144"]
    ],
    ready: [
      { t: "Đội thi", d: "Dữ liệu đội và liên kết ghế với đội.", refs: "AGENTS.md §2 · PRD-REQ-102 · Team, seat.teamId" },
      { t: "Điểm theo đơn vị", d: "Mọi cấu hình luật tính theo đơn vị điểm (người hoặc đội), không theo người.", refs: "TERM-003 · TERM-009 · scoringUnit, RuleConfig" },
      { t: "Mục đích trận", d: "Phân biệt trận chính thức / luyện tập; hạn lưu trữ theo mục đích trận.", refs: "QĐ-091 · matchPurpose" },
      { t: "Dấu câu từng công khai", d: "Chặn câu đã từng công khai khỏi trận chính thức.", refs: "QĐ-063 · QĐ-071 · visibility, everPublic" },
      { t: "Dữ liệu và giao diện cho 1-12 ghế", d: "Bảng điểm, lưới ghế co giãn tới 12 ghế; luật dừng ở 4.", refs: "QĐ-007 · QĐ-105" }
    ]
  };

  var TAB_IDS = ["v15", "v2", "later", "no", "ready"];
  var PILL_COLOR = { v15: "purple", v2: "blue", later: "gold", no: "red", ready: "green" };
  var PAGE_SIZE = 10;

  /* Renderer dùng chung: assets/admin-ui.js (KD_UI) */
  var esc = KD.esc, D = window.KD_ADMIN;
  var U = window.KD_UI;
  var $ = U.$, tag = U.tag, status = U.status, table = U.table, pager = U.pager, tabs = U.tabs, setUrl = U.setUrl;

  var st = { tab: TAB_IDS.indexOf(KD.param("tab")) >= 0 ? KD.param("tab") : "v15", page: 1 };

  KD.renderShell({ active: null, breadcrumb: [{ label: S.crumbHub, href: "index.html" }, { label: S.crumb }], backHref: "index.html" });
  var main = $("#kd-main");

  function hrefOf(id) { return "out-of-v1.html?tab=" + id; }
  function pill(id) { return tag(S.pill[id], PILL_COLOR[id]); }

  function card(id, it) {
    return '<article class="kd-card ov-card" aria-label="' + esc(S.pill[id] + " — " + it.t) + '">' +
      '<div class="ov-card__head">' + pill(id) + "<h3>" + esc(it.t) + "</h3></div>" +
      "<p>" + esc(it.d) + "</p>" +
      (it.now || it.open ? '<dl class="ov-facts">' +
        (it.now ? "<dt>" + esc(S.now) + "</dt><dd>" + esc(it.now) + "</dd>" : "") +
        (it.open ? "<dt>" + esc(S.open) + "</dt><dd>" + status("warn", "exclamation-circle", it.open) + "</dd>" : "") +
      "</dl>" : "") + "</article>";
  }

  function nonGoals() {
    var all = ITEMS.no, pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
    if (st.page > pages) st.page = pages;
    var rows = all.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE).map(function (r) {
      return [esc(r[1])];
    });
    return table([{ label: S.cItem }], rows) + pager(st.page, PAGE_SIZE, all.length);
  }

  function render() {
    var id = st.tab;
    var body = id === "no" ? nonGoals() : '<div class="ov-grid">' + ITEMS[id].map(function (it) { return card(id, it); }).join("") + "</div>";
    main.innerHTML =
      '<div class="kd-row kd-row--between ov-top"><h1 class="ov-title">' + esc(S.title) + "</h1>" + tag(S.crumb, "red") + "</div>" +
      tabs(TAB_IDS.map(function (t) { return { id: t, label: S.tabs[t] }; }), id, hrefOf, S.tabsLabel) +
      '<section class="ov-panel" aria-label="' + esc(S.tabs[id]) + '"><p class="kd-subtle ov-lead">' + esc(S.lead2[id]) + "</p>" + body + "</section>";
  }

  main.addEventListener("click", function (e) {
    var ta = e.target.closest("a[data-tab]");
    if (ta) { e.preventDefault(); st.tab = ta.dataset.tab; st.page = 1; setUrl(hrefOf(st.tab)); render(); var f = $('a[data-tab="' + st.tab + '"]'); if (f) f.focus(); return; }
    var pg = e.target.closest("[data-page]");
    if (pg && !pg.disabled) { st.page = +pg.dataset.page; render(); }
  });
  main.addEventListener("keydown", function (e) {
    var pg = e.target.closest("a[data-page]");
    if (pg && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pg.click(); }
  });

  render();
})();
