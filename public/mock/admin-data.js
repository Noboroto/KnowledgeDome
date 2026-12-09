/* ============================================================================
   mock/admin-data.js — dữ liệu giả cho họ Quản trị và Vận hành trận (window.KD_ADMIN)
   ----------------------------------------------------------------------------
   CÓ ĐÁP ÁN. Chỉ trang của vai giữ PERM-045 match.readAnswer (quản trị, bàn
   điều khiển, MC) và trang kho đề được nạp file này. Trang thí sinh, khán giả,
   overlay TUYỆT ĐỐI KHÔNG nạp — dữ liệu của họ đến từ mock/scenario/*.js.

   Từ vựng theo docs: câu DRAFT → ACTIVE (không "approved/pending");
   visibility của câu là DẪN XUẤT = OR trên các bộ đề chứa nó; everPublic một
   chiều. Mốc thời gian lưu ISO (UTC+7), hiển thị qua KD.fmtTime.

   Nối với kịch bản: question.id ở mock/scenario/*.js trùng id ở đây, nên bàn
   điều khiển tra đáp án bằng KD_ADMIN.questionById(id).
   ========================================================================== */
window.KD_ADMIN = (function () {
  "use strict";

  /* ---------- Người dùng: bốn vai dựng sẵn (permissions.md §6) ---------- */
  var users = [
    { id: "u-01", username: "admin", displayName: "Nguyễn Minh Anh", roles: ["admin"], scope: "HỆ THỐNG", active: true, lastLoginAt: "2026-12-08T08:42:00+07:00" },
    { id: "u-02", username: "admin.tuan3", displayName: "Lê Hoàng Phúc", roles: ["admin"], scope: "CONTEST: Đấu trường tri thức tuần 3", active: true, lastLoginAt: "2026-12-08T09:05:00+07:00" },
    { id: "u-03", username: "setter.hoa", displayName: "Trần Thu Hoà", roles: ["setter"], scope: "HỆ THỐNG", active: true, lastLoginAt: "2026-12-07T21:14:00+07:00" },
    { id: "u-04", username: "setter.khoa", displayName: "Phạm Đăng Khoa", roles: ["setter"], scope: "HỆ THỐNG", active: true, lastLoginAt: "2026-12-06T15:30:00+07:00" },
    { id: "u-05", username: "mc.thuy", displayName: "Đỗ Thanh Thuỷ", roles: ["mc"], scope: "CONTEST: Đấu trường tri thức tuần 3", active: true, lastLoginAt: "2026-12-08T09:10:00+07:00" },
    { id: "u-06", username: "ts.an", displayName: "Vũ Bình An", roles: ["contestant"], scope: "CONTEST: Đấu trường tri thức tuần 3", active: true, lastLoginAt: "2026-12-08T09:12:00+07:00" },
    { id: "u-07", username: "ts.chi", displayName: "Hoàng Mai Chi", roles: ["contestant"], scope: "CONTEST: Đấu trường tri thức tuần 3", active: true, lastLoginAt: "2026-12-08T09:12:30+07:00" },
    { id: "u-08", username: "ts.duc", displayName: "Ngô Minh Đức", roles: ["contestant"], scope: "CONTEST: Đấu trường tri thức tuần 3", active: true, lastLoginAt: "2026-12-08T09:13:00+07:00" },
    { id: "u-09", username: "ts.giang", displayName: "Bùi Hương Giang", roles: ["contestant"], scope: "CONTEST: Đấu trường tri thức tuần 3", active: false, lastLoginAt: null },
    /* Thí sinh của ct-02 (trận LOBBY m-03) */
    { id: "u-10", username: "ts.han", displayName: "Lý Gia Hân", roles: ["contestant"], scope: "CONTEST: Giao lưu liên trường", active: true, lastLoginAt: "2026-11-15T13:40:00+07:00" },
    { id: "u-11", username: "ts.bao", displayName: "Đinh Quốc Bảo", roles: ["contestant"], scope: "CONTEST: Giao lưu liên trường", active: true, lastLoginAt: "2026-11-15T13:41:00+07:00" },
    { id: "u-12", username: "ts.linh", displayName: "Mai Khánh Linh", roles: ["contestant"], scope: "CONTEST: Giao lưu liên trường", active: true, lastLoginAt: "2026-11-15T13:42:00+07:00" },
    { id: "u-13", username: "ts.nam", displayName: "Tạ Hữu Nam", roles: ["contestant"], scope: "CONTEST: Giao lưu liên trường", active: true, lastLoginAt: "2026-11-15T13:44:00+07:00" }
  ];

  /* ---------- Câu hỏi (~40). Tiền tố displayId chỉ loại câu ----------
     KD Khởi động · TT Tăng tốc · VD Về đích. KHÔNG có kho Câu hỏi phụ riêng —
     vòng đó rút từ Về đích → Khởi động → VCNV (GR-023). Hàng ngang VCNV nằm
     trong bộ VCNV (obstacleSets), mỗi thành phần có id dạng "vc-02#3" / "vc-02#cnv". Mỗi tuple:
     [số, đề, đáp án, lĩnh vực, trạng thái, mức điểm|null, thời lượng|null, đã dùng, phiên bản, người soạn, gửi duyệt] */
  var raw = {
    KD: [
      [1, "Thủ đô của Úc là thành phố nào?", "Canberra", "Địa lý", "ACTIVE", 10, 3, true, 2, "u-03", true],
      [2, "Nguyên tố hoá học nào có số hiệu nguyên tử 26?", "Sắt", "Hoá học", "ACTIVE", 10, 3, true, 1, "u-03", true],
      [3, "Tác giả của \"Truyện Kiều\" là ai?", "Nguyễn Du", "Văn học", "ACTIVE", 10, 3, true, 1, "u-04", true],
      [4, "Hành tinh nào lớn nhất Hệ Mặt Trời?", "Sao Mộc", "Thiên văn", "ACTIVE", 10, 3, true, 3, "u-03", true],
      [5, "Đơn vị đo cường độ dòng điện trong hệ SI là gì?", "Ampe", "Vật lý", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [6, "Sông dài nhất thế giới theo phần lớn nguồn đo là sông nào?", "Sông Nin", "Địa lý", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [7, "Chiến thắng Điện Biên Phủ diễn ra năm nào?", "1954", "Lịch sử", "ACTIVE", 10, 3, true, 1, "u-04", true],
      [8, "Căn bậc hai của 144 bằng bao nhiêu?", "12", "Toán học", "ACTIVE", 10, 3, true, 1, "u-03", true],
      [9, "Loài động vật nào được mệnh danh là \"chúa sơn lâm\"?", "Hổ", "Sinh học", "ACTIVE", 10, 3, true, 2, "u-03", true],
      [10, "Bản Tuyên ngôn Độc lập của Việt Nam được đọc tại quảng trường nào?", "Quảng trường Ba Đình", "Lịch sử", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [11, "Công thức hoá học của muối ăn là gì?", "NaCl", "Hoá học", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [12, "Ai là người phát minh ra bóng đèn sợi đốt thương mại đầu tiên?", "Thomas Edison", "Lịch sử khoa học", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [13, "Vịnh Hạ Long thuộc tỉnh nào?", "Quảng Ninh", "Địa lý", "DRAFT", 10, 3, false, 1, "u-03", true],
      [14, "Số nguyên tố nhỏ nhất là số nào?", "2", "Toán học", "DRAFT", null, null, false, 1, "u-03", true],
      [15, "Nhạc sĩ sáng tác \"Tiến quân ca\" là ai?", "Văn Cao", "Âm nhạc", "DRAFT", 10, 3, false, 1, "u-04", false],
      [16, "Môn thể thao nào dùng thuật ngữ \"ace\" cho cú giao bóng ăn điểm trực tiếp?", "Quần vợt", "Thể thao", "DRAFT", null, 3, false, 1, "u-04", false],
      [18, "Đỉnh núi cao nhất Việt Nam là đỉnh nào?", "Fansipan", "Địa lý", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [19, "Đơn vị đo điện trở là gì?", "Ôm", "Vật lý", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [20, "Ai là tác giả bài thơ \"Bình Ngô đại cáo\"?", "Nguyễn Trãi", "Văn học", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [21, "Khí nào chiếm tỉ lệ lớn nhất trong không khí?", "Nitơ", "Hoá học", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [22, "7 nhân 8 bằng bao nhiêu?", "56", "Toán học", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [23, "Cơ quan nào bơm máu đi khắp cơ thể?", "Tim", "Sinh học", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [24, "Thủ đô của Nhật Bản là thành phố nào?", "Tokyo", "Địa lý", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [25, "Chiến thắng Bạch Đằng năm 938 gắn với tên tuổi ai?", "Ngô Quyền", "Lịch sử", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [26, "Kí hiệu hoá học của vàng là gì?", "Au", "Hoá học", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [27, "Một năm nhuận có bao nhiêu ngày?", "366", "Toán học", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [28, "Loài chim nào được coi là biểu tượng của hoà bình?", "Bồ câu", "Văn hoá", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [29, "Nước nào có dân số đông nhất châu Phi?", "Nigeria", "Địa lý", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [30, "Tác giả của \"Tắt đèn\" là ai?", "Ngô Tất Tố", "Văn học", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [31, "Hệ Mặt Trời có bao nhiêu hành tinh?", "8", "Thiên văn", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [32, "Quá trình nước chuyển từ thể lỏng sang thể khí gọi là gì?", "Bay hơi", "Vật lý", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [33, "Đồng bằng sông Cửu Long được bồi đắp chủ yếu bởi sông nào?", "Sông Mê Kông", "Địa lý", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [34, "Vua nào ban \"Chiếu dời đô\"?", "Lý Thái Tổ", "Lịch sử", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [35, "Số đo mỗi góc của tam giác đều là bao nhiêu độ?", "60", "Toán học", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [36, "Bộ phận nào của cây hút nước từ đất?", "Rễ", "Sinh học", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [37, "Môn thể thao nào có thuật ngữ \"penalty\"?", "Bóng đá", "Thể thao", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [38, "Nhạc cụ dân tộc nào chỉ có một dây?", "Đàn bầu", "Âm nhạc", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [39, "Kênh đào nào nối Địa Trung Hải với Biển Đỏ?", "Kênh đào Suez", "Địa lý", "ACTIVE", 10, 3, false, 1, "u-04", true],
      [40, "Chất nào làm quỳ tím chuyển sang màu đỏ?", "Axit", "Hoá học", "ACTIVE", 10, 3, false, 1, "u-03", true],
      [41, "Ai là người đầu tiên đặt chân lên Mặt Trăng?", "Neil Armstrong", "Lịch sử khoa học", "ACTIVE", 10, 3, false, 1, "u-04", true]
    ],
    TT: [
      [1, "Sắp xếp các hành tinh theo khoảng cách tới Mặt Trời: Hoả, Kim, Thuỷ, Trái Đất. Hành tinh thứ ba là gì?", "Trái Đất", "Thiên văn", "ACTIVE", null, 20, true, 1, "u-03", true],
      [2, "Hình ảnh: chuỗi số 2, 6, 12, 20, … Số tiếp theo là bao nhiêu?", "30", "Toán học", "ACTIVE", null, 20, false, 1, "u-04", true],
      [3, "Video: một thí nghiệm đổi màu dung dịch. Chất chỉ thị được dùng là gì?", "Phenolphtalein", "Hoá học", "ACTIVE", null, 30, false, 2, "u-03", true],
      [4, "Ghép chữ cái đầu của bốn tỉnh trong hình để được tên một loài hoa.", "Sen", "Tổng hợp", "ACTIVE", null, 30, false, 1, "u-04", true],
      [5, "Dữ kiện: thành phố này có cầu Rồng và cầu Sông Hàn. Đó là thành phố nào?", "Đà Nẵng", "Địa lý", "ACTIVE", null, 40, false, 1, "u-03", true],
      [6, "Đoạn nhạc trong video là chương mở đầu của bản giao hưởng nào?", "Giao hưởng số 5 của Beethoven", "Âm nhạc", "DRAFT", null, 40, false, 1, "u-04", true]
    ],
    VD: [
      [1, "Vận tốc ánh sáng trong chân không xấp xỉ bao nhiêu km/s?", "300 000 km/s", "Vật lý", "ACTIVE", 20, 15, true, 1, "u-03", true],
      [2, "Ai là tác giả của định luật vạn vật hấp dẫn?", "Isaac Newton", "Vật lý", "ACTIVE", 20, 15, false, 1, "u-04", true],
      [3, "Đại dương nào có diện tích lớn nhất?", "Thái Bình Dương", "Địa lý", "ACTIVE", 20, 15, false, 1, "u-03", true],
      [4, "Nêu tên enzyme xúc tác phân giải tinh bột $\\ce{(C6H10O5)_n}$ trong **nước bọt**.", "Amylase", "Sinh học", "ACTIVE", 30, 20, false, 1, "u-04", true],
      [5, "Năm nào Việt Nam gia nhập Tổ chức Thương mại Thế giới?", "2007", "Lịch sử", "ACTIVE", 30, 20, false, 2, "u-03", true],
      [6, "Thực hành: dùng cân và ống đong, xác định khối lượng riêng của mẫu vật.", "Khoảng 2,7 g/cm³ (nhôm)", "Vật lý", "ACTIVE", 30, 20, false, 1, "u-04", true, { isPractical: true, practiceSeconds: 60, stealPracticeSeconds: 30, equipmentNote: "Cân điện tử, ống đong 100 ml, mẫu nhôm", acceptanceCriteria: "Sai số ≤ 0,2 g/cm³" }],
      [7, "Tổng các góc trong của một ngũ giác lồi bằng bao nhiêu độ?", "540", "Toán học", "ACTIVE", 20, 15, false, 1, "u-03", true],
      [8, "Tác phẩm \"Số đỏ\" là của nhà văn nào?", "Vũ Trọng Phụng", "Văn học", "ACTIVE", 20, 15, false, 1, "u-04", true],
      [9, "Kim loại nào dẫn điện **tốt nhất** ở nhiệt độ phòng?", "Bạc", "Hoá học", "DRAFT", 20, null, false, 1, "u-03", true],
      [10, "Thực hành: gấp giấy tạo một hình lập phương không dùng keo.", "Hình lập phương đứng vững, đủ 6 mặt", "Tổng hợp", "DRAFT", 30, 20, false, 1, "u-04", false, { isPractical: true, practiceSeconds: 90, stealPracticeSeconds: 45, equipmentNote: "6 tờ giấy A5", acceptanceCriteria: "Đủ 6 mặt, tự đứng" }],
      [11, "Phương trình $x^2 = 49$ có nghiệm **dương** là bao nhiêu?", "7", "Toán học", "ACTIVE", 20, 15, false, 1, "u-03", true],
      [12, "Quốc gia nào có nhiều múi giờ nhất tính cả lãnh thổ hải ngoại?", "Pháp", "Địa lý", "ACTIVE", 20, 15, false, 1, "u-04", true],
      [13, "Số Pi làm tròn tới hai chữ số thập phân là bao nhiêu?", "3,14", "Toán học", "ACTIVE", 20, 15, false, 1, "u-03", true],
      [14, "Ai là vị vua cuối cùng của triều Nguyễn?", "Bảo Đại", "Lịch sử", "ACTIVE", 20, 15, false, 1, "u-04", true],
      [15, "Hiện tượng ánh sáng bị đổi hướng khi qua mặt phân cách hai môi trường gọi là gì?", "Khúc xạ", "Vật lý", "ACTIVE", 20, 15, false, 1, "u-03", true],
      [16, "Tên khoa học của loài người hiện đại là gì?", "Homo sapiens", "Sinh học", "ACTIVE", 20, 15, false, 1, "u-04", true],
      [17, "Ai vẽ bức \"Mona Lisa\"?", "Leonardo da Vinci", "Mỹ thuật", "ACTIVE", 20, 15, false, 1, "u-03", true],
      [18, "Định luật bảo toàn khối lượng gắn với nhà hoá học nào?", "Lavoisier", "Hoá học", "ACTIVE", 30, 20, false, 1, "u-04", true],
      [19, "Nêu tên bào quan là nơi diễn ra quang hợp.", "Lục lạp", "Sinh học", "ACTIVE", 30, 20, false, 1, "u-03", true],
      [20, "Hiệp định Paris về chấm dứt chiến tranh ở Việt Nam được ký năm nào?", "1973", "Lịch sử", "ACTIVE", 30, 20, false, 1, "u-04", true],
      [21, "Đạo hàm của $\\sin x$ là gì?", "cos x", "Toán học", "ACTIVE", 30, 20, false, 1, "u-03", true],
      [22, "Dãy núi nào dài nhất thế giới trên đất liền?", "Dãy Andes", "Địa lý", "ACTIVE", 30, 20, false, 1, "u-04", true],
      [23, "Đơn vị của công suất trong hệ SI là gì?", "Oát", "Vật lý", "ACTIVE", 30, 20, false, 1, "u-03", true],
      [24, "Tác phẩm \"Chí Phèo\" là của nhà văn nào?", "Nam Cao", "Văn học", "ACTIVE", 30, 20, false, 1, "u-04", true],
      [25, "Nguyên tố nào chiếm khối lượng lớn nhất trong vỏ Trái Đất, và cũng có mặt trong $\\ce{H2O}$ lẫn $\\ce{CO2}$?", "Oxi", "Hoá học", "ACTIVE", 30, 20, false, 1, "u-03", true],
      [26, "Tổng số đo các góc ngoài của một đa giác lồi bằng bao nhiêu độ?", "360", "Toán học", "ACTIVE", 30, 20, false, 1, "u-04", true],
      [27, "Tế bào nhân thực có bào quan nào là nơi tổng hợp ATP chính?", "Ti thể", "Sinh học", "DRAFT", 20, 15, false, 1, "u-04", true]
    ]
  };

  var questions = [];
  Object.keys(raw).forEach(function (prefix) {
    raw[prefix].forEach(function (r) {
      var n = String(r[0]); while (n.length < 4) n = "0" + n;
      var q = {
        id: prefix + "-" + n,             /* displayId, mang tiền tố loại câu */
        uid: "q_" + prefix.toLowerCase() + r[0], /* định danh nội bộ ổn định */
        kind: prefix,
        prompt: r[1],
        answer: r[2],                      /* đáp án chuẩn luôn là chuỗi */
        field: r[3],
        status: r[4],                      /* DRAFT | ACTIVE */
        points: r[5],                      /* tuỳ chọn — null là không khai */
        timeSeconds: r[6],                 /* tuỳ chọn, theo TỪNG câu */
        used: r[7],                        /* usedInContest trong contest đang xét */
        version: r[8],
        authorId: r[9],
        softDeleted: false,
        media: null,
        updatedAt: "2026-12-0" + (1 + (r[0] % 7)) + "T1" + (r[0] % 10) + ":2" + (r[0] % 6) + ":00+07:00"
      };
      if (r[11]) Object.assign(q, r[11]);
      questions.push(q);
    });
  });
  /* Câu đã hiển thị ở trận m-01 và m-02 của ct-01 ⇒ usedInContest = true. Đúng tập câu xuất hiện
     trong nhật ký trận (ops-data.js) và kịch bản (mock/scenario) — mọi trang đọc chung cờ này,
     nên bể rút đề và kiểm đủ câu không coi một câu đã hiện là còn rút được. */
  ["KD-0001", "KD-0002", "KD-0003", "KD-0004", "KD-0005", "KD-0006", "KD-0007", "KD-0008", "KD-0009", "KD-0010", "KD-0011", "KD-0012",
   "TT-0001", "TT-0002", "TT-0003", "TT-0004", "TT-0005",
   "VD-0001", "VD-0002", "VD-0003", "VD-0004", "VD-0005", "VD-0006", "VD-0007", "VD-0008"].forEach(function (id) {
    questions.forEach(function (q) { if (q.id === id) q.used = true; });
  });
  /* Một vài câu có media để thử ngưỡng env và hiển thị */
  questions.filter(function (q) { return q.id === "TT-0002" || q.id === "TT-0003"; }).forEach(function (q) {
    q.media = q.id === "TT-0002" ? { type: "image", name: "chuoi-so.png" } : { type: "video", name: "thi-nghiem.mp4" };
  });
  questions.push({ id: "KD-0017", uid: "q_kd17", kind: "KD", prompt: "Câu đã xoá mềm — ẩn khỏi tìm kiếm.", answer: "—", field: "Tổng hợp", status: "ACTIVE", points: 10, timeSeconds: 3, used: false, version: 1, authorId: "u-03", softDeleted: true, media: null, updatedAt: "2026-11-28T10:00:00+07:00" });

  /* ---------- Bộ đề: visibility của BỘ do người tạo đặt; của CÂU là dẫn xuất ---------- */
  var sets = [
    { id: "set-01", name: "Khởi động — tuần 3", public: false, questionIds: ["KD-0001", "KD-0002", "KD-0003", "KD-0004", "KD-0005", "KD-0006", "KD-0007", "KD-0008", "KD-0009", "KD-0010", "KD-0011", "KD-0012"], ownerId: "u-03" },
    { id: "set-02", name: "Về đích — gói 20/30", public: false, questionIds: ["VD-0001", "VD-0002", "VD-0003", "VD-0004", "VD-0005", "VD-0006", "VD-0007", "VD-0008"], ownerId: "u-04" },
    { id: "set-03", name: "Tăng tốc — hình ảnh và video", public: false, questionIds: ["TT-0001", "TT-0002", "TT-0003", "TT-0004", "TT-0005"], ownerId: "u-03" },
    { id: "set-04", name: "Bộ ôn tập mở", public: true, questionIds: ["KD-0004", "KD-0008", "VD-0013"], ownerId: "u-04" }
  ];
  /* everPublic: câu từng thuộc một bộ public — một chiều, gỡ khỏi bộ không xoá cờ */
  var everPublicIds = { "KD-0004": 1, "KD-0008": 1, "VD-0013": 1, "KD-0002": 1 };
  questions.forEach(function (q) {
    q.setIds = sets.filter(function (s) { return s.questionIds.indexOf(q.id) >= 0; }).map(function (s) { return s.id; });
    q.visibility = sets.some(function (s) { return s.public && s.questionIds.indexOf(q.id) >= 0; }) ? "public" : "private";
    q.everPublic = !!everPublicIds[q.id];
  });

  /* ---------- Bộ VCNV: 1 chướng ngại vật + 4 hàng ngang + 1 ô trung tâm ---------- */
  var obstacleSets = [
    { id: "vc-01", name: "Bộ ô chữ — Năng lượng", keyword: "MẶT TRỜI", image: "nang-luong.jpg", authorId: "u-03",
      rows: [
        { no: 1, prompt: "Dạng năng lượng do chuyển động của vật sinh ra?", answer: "ĐỘNG NĂNG", letters: 8, used: true },
        { no: 2, prompt: "Thiết bị biến đổi quang năng thành điện năng?", answer: "PIN", letters: 3, used: true },
        { no: 3, prompt: "Quá trình cây xanh tạo chất hữu cơ nhờ ánh sáng?", answer: "QUANG HỢP", letters: 8, used: false },
        { no: 4, prompt: "Ngôi sao gần Trái Đất nhất sau Mặt Trời?", answer: "CẬN TINH", letters: 7, used: false }
      ],
      center: { prompt: "Gợi ý cuối: nguồn của hầu hết năng lượng trên Trái Đất.", answer: "MẶT TRỜI", used: false } },
    { id: "vc-02", name: "Bộ ô chữ — Lịch sử Thăng Long", keyword: "VĂN MIẾU", image: "thang-long.jpg", authorId: "u-04",
      rows: [
        { no: 1, prompt: "Triều đại dời đô ra Thăng Long?", answer: "LÝ", letters: 2, used: false },
        { no: 2, prompt: "Hồ gắn với truyền thuyết trả gươm?", answer: "HOÀN KIẾM", letters: 8, used: true },
        { no: 3, prompt: "Bia đá khắc tên người đỗ đạt gọi là bia gì?", answer: "TIẾN SĨ", letters: 6, used: true },
        { no: 4, prompt: "Trường đại học đầu tiên của Việt Nam?", answer: "QUỐC TỬ GIÁM", letters: 10, used: true }
      ],
      center: { prompt: "Gợi ý cuối: công trình thờ Khổng Tử, xây năm 1070.", answer: "VĂN MIẾU", used: false } },
    { id: "vc-03", name: "Bộ ô chữ — Đại dương", keyword: "SAN HÔ", image: "dai-duong.jpg", authorId: "u-03",
      rows: [
        { no: 1, prompt: "Loài cá lớn nhất thế giới?", answer: "CÁ MẬP VOI", letters: 8, used: false },
        { no: 2, prompt: "Hiện tượng nước biển dâng lên, rút xuống theo chu kỳ?", answer: "THUỶ TRIỀU", letters: 9, used: false },
        { no: 3, prompt: "Quần đảo xa bờ thuộc tỉnh Khánh Hoà?", answer: "TRƯỜNG SA", letters: 8, used: false },
        { no: 4, prompt: "Động vật thân mềm có tám xúc tu?", answer: "BẠCH TUỘC", letters: 8, used: false }
      ],
      center: { prompt: "Gợi ý cuối: rạn của loài này bị đe doạ bởi hiện tượng tẩy trắng.", answer: "SAN HÔ", used: false } }
  ];
  /* Bộ nguyên vẹn khi và chỉ khi cả 6 thành phần chưa dùng */
  obstacleSets.forEach(function (s) {
    s.rows.forEach(function (r) { r.id = s.id + "#" + r.no; });
    s.center.id = s.id + "#cnv";
    s.intact = !s.rows.some(function (r) { return r.used; }) && !s.center.used;
  });

  /* ---------- Contest và trận ---------- */
  var contests = [
    { id: "ct-01", name: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", mode: "stage", seatCount: 4, preset: "O26_DEFAULT@1",
      matchPurpose: "official", gateLocked: false, createdAt: "2026-11-20T09:00:00+07:00", adminIds: ["u-01", "u-02"], mcIds: ["u-05"] },
    { id: "ct-02", name: "Giao lưu liên trường — nhập liệu", roomCode: "905172", mode: "input", seatCount: 4, preset: "O26_DEFAULT@1",
      matchPurpose: "official", gateLocked: true, createdAt: "2026-11-02T14:00:00+07:00", adminIds: ["u-01"], mcIds: [] }
  ];
  var seatsCt1 = [
    { no: 1, userId: "u-06", name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội" },
    { no: 2, userId: "u-07", name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM" },
    { no: 3, userId: "u-08", name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá" },
    { no: 4, userId: "u-09", name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", forfeit: true }
  ];
  var matches = [
    { id: "m-01", contestId: "ct-01", runNo: 1, status: "FINISHED", closedReason: "hoan-thanh", revealAnswerAfterJudge: true,
      startedAt: "2026-12-01T08:30:00+07:00", closedAt: "2026-12-01T10:05:00+07:00", seats: seatsCt1,
      final: [{ no: 1, score: 210, rank: 1 }, { no: 2, score: 185, rank: 2 }, { no: 3, score: -15, rank: 3 }, { no: 4, score: 0, rank: null }] },
    { id: "m-02", contestId: "ct-01", runNo: 2, status: "RUNNING", closedReason: null, revealAnswerAfterJudge: true,
      startedAt: "2026-12-08T09:15:00+07:00", closedAt: null, seats: seatsCt1, round: "khoi-dong", controllerId: "u-02" },

    { id: "m-04", contestId: "ct-02", runNo: 1, status: "FINISHED", closedReason: "bo-do", revealAnswerAfterJudge: false,
      reason: "Mất điện toàn trường lúc 14:40, không thể tiếp tục.",
      startedAt: "2026-11-15T14:00:00+07:00", closedAt: "2026-11-15T14:52:00+07:00",
      seats: [
        { no: 1, name: "Lý Gia Hân", school: "THPT Nguyễn Huệ" }, { no: 2, name: "Đinh Quốc Bảo", school: "THPT Trần Phú" },
        { no: 3, name: "Mai Khánh Linh", school: "THPT Lê Quý Đôn" }, { no: 4, name: "Tạ Hữu Nam", school: "THPT Hùng Vương" }],
      final: [{ no: 1, score: 40 }, { no: 2, score: 25 }, { no: 3, score: 60 }, { no: 4, score: -5 }] },
    /* Một contest chỉ có MỘT trận chưa FINISHED (spec 005 FR-001): ct-01 đang có m-02, nên trận LOBBY thuộc ct-02 */
    { id: "m-03", contestId: "ct-02", runNo: 2, status: "LOBBY", closedReason: null, revealAnswerAfterJudge: true,
      startedAt: null, closedAt: null,
      seats: [
        { no: 1, userId: "u-10", name: "Lý Gia Hân", school: "THPT Nguyễn Huệ" }, { no: 2, userId: "u-11", name: "Đinh Quốc Bảo", school: "THPT Trần Phú" },
        { no: 3, userId: "u-12", name: "Mai Khánh Linh", school: "THPT Lê Quý Đôn" }, { no: 4, userId: "u-13", name: "Tạ Hữu Nam", school: "THPT Hùng Vương" }] }
  ];

  /* ---------- Nhật ký thao tác (append-only, mẫu) ----------
     Event trong trận vào bằng THAM CHIẾU tới MatchEvent (QĐ-132), không chép. */
  var audit = [
    { at: "2026-12-08T09:05:12+07:00", actor: "admin.tuan3", action: "auth.login", target: "—", ip: "192.168.1.20", outcome: "ok" },
    { at: "2026-12-08T09:07:40+07:00", actor: "setter.hoa", action: "auth.loginFailed", target: "—", ip: "192.168.1.31", outcome: "denied" },
    { at: "2026-12-08T09:15:02+07:00", actor: "admin.tuan3", action: "match.start", target: "m-02", ip: "192.168.1.20", outcome: "ok", matchEventRef: "ev-0001" },
    { at: "2026-12-08T09:16:30+07:00", actor: "mc.thuy", action: "match.readAnswer", target: "KD-0001", ip: "192.168.1.22", outcome: "ok" },
    { at: "2026-12-08T09:17:05+07:00", actor: "ts.chi", action: "match.readAnswer", target: "KD-0009", ip: "192.168.1.41", outcome: "denied" },
    { at: "2026-12-08T09:18:11+07:00", actor: "admin.tuan3", action: "match.judge", target: "m-02 · KD-0007", ip: "192.168.1.20", outcome: "ok", matchEventRef: "ev-0014" },
    { at: "2026-12-08T09:20:44+07:00", actor: "admin.tuan3", action: "viewer.kick", target: "Một khán giả", ip: "192.168.1.20", outcome: "ok" },
    { at: "2026-12-07T16:02:00+07:00", actor: "admin", action: "question.activate", target: "KD-0012", ip: "192.168.1.10", outcome: "ok" },
    /* Xem đáp án trong KHO (PERM-007) — tách với xem đáp án trong trận (PERM-045): mỗi yêu cầu một dòng, kể cả bị từ chối */
    { at: "2026-12-07T15:52:00+07:00", actor: "setter.khoa", action: "question.readAnswer", target: "VD-0005", ip: "192.168.1.32", outcome: "ok" },
    { at: "2026-12-07T15:58:20+07:00", actor: "ts.an", action: "question.readAnswer", target: "VD-0010", ip: "192.168.1.40", outcome: "denied" },
    { at: "2026-12-07T15:58:24+07:00", actor: "ts.an", action: "question.readAnswer", target: "VD-0011", ip: "192.168.1.40", outcome: "denied" },
    { at: "2026-12-07T15:40:00+07:00", actor: "setter.khoa", action: "question.update", target: "VD-0005 (bản 2)", ip: "192.168.1.32", outcome: "ok" },
    { at: "2026-12-06T10:12:00+07:00", actor: "admin", action: "package.export", target: "ct-01", ip: "192.168.1.10", outcome: "ok" },
    { at: "2026-12-05T08:00:00+07:00", actor: "admin", action: "retention.purge", target: "trận chính thức kết thúc trước 05/12/2025", ip: "192.168.1.10", outcome: "ok" }
  ];

  function questionById(id) { return questions.filter(function (q) { return q.id === id; })[0] || null; }
  /* Thành phần bộ VCNV theo id "vc-02#3" / "vc-02#cnv" — dạng tham chiếu của mock/ops-data.js */
  function obstaclePartById(id) {
    var k = String(id || "").split("#"), set = obstacleSets.filter(function (s) { return s.id === k[0]; })[0];
    if (!set) return null;
    return k[1] === "cnv" ? set.center : set.rows.filter(function (r) { return String(r.no) === k[1]; })[0] || null;
  }

  return {
    users: users,
    questions: questions,
    sets: sets,
    obstacleSets: obstacleSets,
    contests: contests,
    matches: matches,
    audit: audit,
    questionById: questionById,
    obstaclePartById: obstaclePartById,
    retention: { matchOfficialMonths: 12, matchPracticeMonths: 3, auditMonths: 24 } /* NFR-34, NFR-11b */
  };
})();
