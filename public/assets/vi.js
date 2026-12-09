/* ============================================================================
   vi.js — chuỗi giao diện DÙNG CHUNG (window.VI)
   ----------------------------------------------------------------------------
   - Chỉ tiếng Việt, chính tả oá/oè/uỷ: xoá, khoá, huỷ, hoà, thoả, tuỳ.
   - Chuỗi dùng ở từ hai trang trở lên đặt ở đây; chuỗi riêng một trang có thể
     để trong trang đó nhưng vẫn gom thành một object hằng ở đầu script.
   - Hàm chèn giá trị: VI.fmt("Còn {n} câu", { n: 3 }) → "Còn 3 câu".
   - Nạp trước app.js: <script src="assets/vi.js"></script>
   ========================================================================== */
window.VI = (function () {
  "use strict";

  var VI = {
    app: {
      name: "KnowledgeDome",
      tagline: "Hệ thống thi đấu Olympia",
    },

    /* Vai dựng sẵn và vai hiển thị trên hub */
    roles: {
      admin: "Quản trị",
      setter: "Người ra đề",
      operator: "Admin vận hành",
      mc: "MC",
      contestant: "Thí sinh",
      viewer: "Khán giả",
      overlay: "Lớp phủ livestream",
      guest: "Chưa đăng nhập"
    },

    /* Điều hướng shell quản trị (KD.NAV đọc từ đây) */
    nav: {
      groupOverview: "Tổng quan",
      sider: "Thanh bên",
      main: "Điều hướng chính",
      reviewBadge: "{n} câu chờ duyệt",
      demoUser: "Tài khoản demo",
      groupQuestions: "Đề thi",
      groupMatches: "Thi đấu",
      groupSystem: "Hệ thống",
      hub: "Trang chủ bản demo",
      dashboard: "Bảng điều khiển",
      bank: "Kho đề",
      questionEdit: "Soạn câu",
      sets: "Bộ đề",
      vcnvSets: "Bộ ô chữ",
      reviewQueue: "Hàng chờ duyệt",
      contests: "Contest và trận",
      contestBuilder: "Cấu hình contest",
      matchLobby: "Phòng chờ trận",
      console: "Bàn điều khiển trận",
      results: "Kết quả và biên bản",
      stats: "Thống kê kho đề",
      users: "Tài khoản và quyền",
      package: "Nhập/xuất gói",
      audit: "Nhật ký thao tác",
      retention: "Hạn lưu trữ",
      outOfV1: "Ngoài v1",
      openMenu: "Mở menu điều hướng",
      collapse: "Thu gọn",
      collapseLabel: "Thu gọn thanh bên",
      expandLabel: "Mở rộng thanh bên",
      closeMenu: "Đóng menu điều hướng",
      back: "Quay lại",
      logout: "Đăng xuất",
      breadcrumb: "Đường dẫn trang"
    },

    /* Bảng điểm dùng chung (KD.scoreboard) */
    scoreboard: {
      label: "Bảng điểm",
      rank: "Hạng {n}",
      points: "{n} điểm"
    },

    /* Nhãn nút dùng chung. Nút xác nhận phía admin PHẢI ghi đúng hành động
       (AGENTS §5) — đừng dùng "Yes"/"OK"; các khoá *Action dưới đây là mẫu. */
    actions: {
      save: "Lưu",
      cancel: "Huỷ",
      close: "Đóng",
      back: "Quay lại",
      retry: "Thử lại",
      search: "Tìm",
      filter: "Lọc",
      clearFilter: "Xoá bộ lọc",
      create: "Tạo mới",
      edit: "Sửa",
      view: "Xem",
      softDelete: "Xoá mềm",
      export: "Xuất",
      import: "Nhập",
      more: "Thêm thao tác",
      submit: "Gửi",
      confirmBack: "Quay lại",       /* nút huỷ trong dialog xác nhận */
      openAnswerAction: "Mở đáp án",
      openTileAction: "Mở ô chữ",
      approveRowAction: "Chấp nhận hàng đã chọn",
      rejectRowAction: "Từ chối",
      approveObstacleAction: "Xác nhận Mở chướng ngại vật",
      adjustScoreAction: "Ghi điều chỉnh điểm",
      skipRoundAction: "Bỏ vòng — hoàn nguyên điểm vòng này",
      skipTieBreakAction: "Bỏ vòng — gỡ kết quả phân định",
      undoLabel: "Gỡ: {label}",
      rerunRoundAction: "Chạy lại vòng — hoàn nguyên điểm vòng này",
      endRoundEarlyAction: "Kết thúc vòng sớm — giữ điểm",
      closeMatchAction: "Chốt trận",
      abandonMatchAction: "Huỷ trận — đóng sổ bỏ dở",
      lockGateAction: "Khoá cổng khán giả",
      unlockGateAction: "Mở cổng khán giả",
      disableSeatAction: "Vô hiệu hoá ghế",
      takeControlAction: "Giành quyền điều khiển",
      startTimer: "Bắt đầu tính giờ",
      showQuestion: "Hiển thị câu",
      nextQuestion: "Câu kế tiếp",
      endTurn: "Kết thúc lượt",
      pause: "Tạm dừng",
      resume: "Tiếp tục",
      applyPreset2026: "Áp dụng luật 2026"
    },

    /* Phán quyết của admin (GR-026) */
    verdict: {
      correct: "Đúng",
      wrong: "Sai",
      void: "Huỷ kết quả",
      pending: "Chưa chấm"
    },

    /* Vòng thi (nhãn hiển thị). Mã vòng dùng trong dữ liệu ở khoá. */
    rounds: {
      "khoi-dong": "Khởi động",
      "khoi-dong-rieng": "Khởi động — lượt riêng",
      "khoi-dong-chung": "Khởi động — lượt chung",
      "vcnv": "Vượt chướng ngại vật",
      "tang-toc": "Tăng tốc",
      "ve-dich": "Về đích",
      "cau-phu": "Câu hỏi phụ"
    },
    roundShort: {
      "khoi-dong": "KĐ",
      "vcnv": "VCNV",
      "tang-toc": "TT",
      "ve-dich": "VĐ",
      "cau-phu": "CHP"
    },

    /* Trạng thái trận (STATE-001, STATE-008) và nhãn đóng sổ */
    matchStatus: {
      LOBBY: "Phòng chờ",
      RUNNING: "Đang thi",
      TIE_BREAK: "Câu hỏi phụ",
      FINISHED: "Đã kết thúc"
    },
    matchClosedReason: {
      "hoan-thanh": "Hoàn thành",
      "bo-do": "Trận bỏ dở"
    },
    matchPurpose: {
      official: "Chính thức",
      practice: "Luyện tập"
    },
    answerMode: {
      stage: "Sân khấu",
      input: "Nhập liệu"
    },

    /* Trạng thái câu hỏi trong kho. Mã DRAFT/ACTIVE của docs không hiện ra giao diện:
       mọi câu DRAFT đều nằm trong hàng chờ duyệt (spec 002 FR-011) ⇒ "Chờ duyệt" */
    questionStatus: {
      DRAFT: "Chờ duyệt",
      ACTIVE: "Đã duyệt",
      DRAFT_hint: "Bản nháp, chưa được duyệt",
      ACTIVE_hint: "Đã duyệt, dùng được cho contest"
    },
    visibility: {
      public: "Công khai",
      private: "Riêng tư",
      derivedHint: "Theo bộ đề chứa câu — đổi ở màn Bộ đề",
      everPublic: "Đã từng công khai"
    },
    used: {
      used: "Đã dùng",
      unused: "Chưa dùng"
    },

    /* Trạng thái câu trong danh sách đã gán (FR-101) */
    assignedQuestion: {
      notDrawn: "Chưa rút",
      drawnHidden: "Đã rút, chưa hiển thị",
      shown: "Đã hiển thị"
    },

    /* Ghế */
    seat: {
      seat: "Ghế",
      active: "Đang thi",
      forfeit: "Ghế bỏ thi",
      disconnected: "Mất kết nối",
      disabled: "Đã vô hiệu hoá",
      eliminated: "Bị loại khỏi vòng",
      turn: "Đang tới lượt",
      holder: "Đang giữ quyền",
      online: "Trực tuyến",
      offline: "Ngoại tuyến",
      empty: "Ghế trống"
    },

    /* Chuông và đồng hồ (màn thí sinh, khán giả) */
    buzzer: {
      label: "Chuông",
      closed: "Chuông chưa mở",
      open: "Bấm chuông",
      pressed: "Đã bấm — chờ phân xử",
      won: "Bạn giữ quyền trả lời",
      lost: "Thí sinh khác giữ quyền",
      locked: "Chuông khoá",
      lockedWrong: "Chuông khoá — đã trả lời sai",
      obstacle: "Mở chướng ngại vật"
    },
    clock: {
      label: "Đồng hồ",
      idle: "Chưa tính giờ",
      paused: "Tạm dừng",
      timeUp: "Hết giờ",
      seconds: "giây"
    },

    /* Vào trận ở máy thí sinh (QĐ-166) */
    match: {
      enter: "Vào trận",
      enterHint: "Bật toàn màn hình, khoá phím Esc và giữ màn hình sáng",
      leftFullscreen: "Màn thi đã rời chế độ toàn màn hình",
      reenterFullscreen: "Vào lại toàn màn hình",
      escClears: "Esc chỉ xoá ô nhập"
    },

    /* Trình soạn đề có định dạng (QĐ-168) */
    rich: {
      bold: "Đậm", italic: "Nghiêng", strike: "Gạch ngang",
      sub: "Chỉ số dưới — H₂O", sup: "Chỉ số trên — x²",
      ul: "Danh sách", ol: "Danh sách đánh số",
      math: "Công thức toán", chem: "Công thức hoá học",
      escape: "Giữ nguyên ký tự — không coi là định dạng",
      preview: "Xem trước", edit: "Soạn", view: "Chế độ xem",
      toolbar: "Định dạng đề", more: "Thêm định dạng",
      cheatsheet: "Cách gõ định dạng", cheatType: "Gõ", cheatGet: "Hiện ra",
      cheat_basic: "Cơ bản", cheat_science: "Toán, lý, hoá", cheat_literal: "Giữ nguyên ký tự đặc biệt"
    },

    /* Điều chỉnh điểm: chỉ màn thí sinh và MC, dưới tên "Hệ thống" — không nêu ai bấm */
    scoreNotice: {
      aria: "Điều chỉnh điểm",
      /* QĐ-186: một mẫu duy nhất — hoàn nguyên cũng chỉ là "được điều chỉnh", không kể thao tác */
      adjust: "Hệ thống: điểm ghế {n} được điều chỉnh {d}",
      revert: "Hệ thống: điểm ghế {n} được điều chỉnh {d}"
    },

    /* Ô VCNV: ba trạng thái (US-012) */
    vcnv: {
      waiting: "Chưa hỏi",
      asking: "Đang hỏi",
      asked: "Không ai giải",   /* chỉ sau khi câu khép; hàng đang hỏi dùng asking */
      open: "Đã mở",
      center: "Ô trung tâm",
      obstacle: "Chướng ngại vật",
      row: "Hàng {n}",
      letters: "{n} chữ cái"
    },

    /* Trạng thái câu (phía public) */
    question: {
      no: "Câu {n}/{total}",
      points: "{n} điểm",
      time: "{n} giây",
      closed: "Câu đã khép",
      answer: "Đáp án",
      waiting: "Chờ câu hỏi"
    },

    /* Thông điệp toast */
    toast: {
      saving: "Đang lưu…",
      saved: "Đã lưu",
      saveFailed: "Lưu không thành công — thử lại",
      loading: "Đang tải…",
      loadFailed: "Không tải được dữ liệu",
      sending: "Đang gửi…",
      sent: "Đã gửi",
      sendFailed: "Gửi không thành công — gửi lại được",
      processing: "Đang xử lý…",
      done: "Đã xong",
      failed: "Không thực hiện được",
      copied: "Đã sao chép",
      scenarioLoaded: "Đã chuyển trạng thái: {label}",
      scenarioFailed: "Không nạp được trạng thái kịch bản {id}"
    },

    /* Trạng thái rỗng và lỗi đọc */
    empty: {
      noData: "Chưa có dữ liệu",
      noResult: "Không có kết quả khớp bộ lọc",
      loadError: "Không tải được dữ liệu. Kiểm tra kết nối rồi thử lại."
    },

    /* Dialog xác nhận */
    confirm: {
      irreversible: "Thao tác này không hoàn tác được.",
      reasonLabel: "Lý do",
      reasonRequired: "Cần nhập lý do",
      unsavedTitle: "Rời trang khi chưa lưu?",
      unsavedBody: "Các thay đổi chưa lưu sẽ mất.",
      unsavedOk: "Rời trang, bỏ thay đổi"
    },

    /* Theme */
    theme: {
      toggle: "Chuyển giao diện sáng/tối",
      light: "Giao diện sáng",
      dark: "Giao diện tối",
      touch: "Chế độ cảm ứng"
    },

    /* Thanh demo — chỉ có trong mockup */
    demo: {
      barLabel: "Thanh demo — không có trong app thật",
      states: "Trạng thái kịch bản",
      collapse: "Thu gọn thanh demo",
      expand: "Mở thanh demo"
    },

    /* Phân trang */
    pager: {
      label: "Phân trang",
      prev: "Trang trước",
      next: "Trang kế",
      page: "Trang {n}",
      total: "{from}-{to} trên {total}",
      perPage: "{n} / trang"
    },

    a11y: {
      skipToContent: "Bỏ qua tới nội dung chính",
      loading: "Đang tải",
      success: "Thành công",
      error: "Lỗi",
      warning: "Cảnh báo",
      info: "Thông tin"
    }
  };

  /* Chèn tham số {key} vào chuỗi */
  VI.fmt = function (str, params) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) {
      return params && params[k] != null ? params[k] : m;
    });
  };

  return VI;
})();
