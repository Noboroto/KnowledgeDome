/* Trạng thái: Tăng tốc câu 3/4 đang mở (start timer 10:04:35.000, 30 giây theo câu). Phiên
   admin đang giữ quyền điều khiển rớt mạng lúc 10:04:38; một phiên admin khác bấm giành quyền
   lúc 10:04:47 ⇒ prompt duyệt lên màn MC (STATE-039, QĐ-093). Đồng hồ KHÔNG dừng, trận KHÔNG
   tạm dừng; hai kênh public KHÔNG được báo gì — ảnh chụp này y như một câu Tăng tốc bình
   thường. Chi tiết phiên điều khiển ở ops-data.js.
   Điểm như tang-toc-khep. Trước câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "gianh-quyen",
  label: "Tăng tốc — câu 3 đang mở",
  at: "2026-12-08T10:04:50+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "tang-toc", phase: null, label: "Tăng tốc", turnSeat: null },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 145, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 190, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 35, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "TT-0003", no: 3, total: 4,
    prompt: "Video: một thí nghiệm đổi màu dung dịch. Chất chỉ thị được dùng là gì?",
    media: { type: "video", name: "thi-nghiem.mp4" }, points: null, timeSeconds: 30,
    phase: "open"
  },
  submissions: null,
  clock: { durationMs: 30000, remainingMs: 15000, running: true },
  buzzer: null,
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T10:04:35+07:00", text: "Tăng tốc câu 3 — bắt đầu tính giờ 30 giây." }]
};
