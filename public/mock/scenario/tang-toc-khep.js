/* Trạng thái: hết giờ + padding, admin chấm cả bảng và chốt câu ⇒ CÂU KHÉP, MỘT event điểm
   cho toàn bảng (GR-013). Xếp theo mốc server của bản cuối hợp lệ (GR-015): ghế 1 @7340 ms,
   ghế 2 @11800 ms (bản cuối đổi nội dung nên mốc cập nhật), ghế 3 @12950 ms — cả ba đúng
   ⇒ +40 · +30 · +20. Admin đã bấm hiển thị bài làm theo thứ hạng tốc độ.
   Điểm: 105 · 160 · 15 · 0 → 145 · 190 · 35 · 0. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "tang-toc-khep",
  label: "Tăng tốc — câu khép",
  at: "2026-12-08T10:01:45+07:00",
  scoreCause: { kind: "judge", after: "tang-toc-mo" },   // phán quyết đưa "tang-toc-mo" tới đây ⇒ điểm/bàn cờ được hiệu ứng (FR-066 chỉ cấm khi can thiệp)
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "tang-toc", phase: null, label: "Tăng tốc", turnSeat: null },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 145, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 190, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 35, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "TT-0002", no: 2, total: 4,
    prompt: "Hình ảnh: chuỗi số 2, 6, 12, 20, … Số tiếp theo là bao nhiêu?",
    media: { type: "image", name: "chuoi-so.png" }, points: null, timeSeconds: 20,
    phase: "closed",
    answer: "30",
    verdict: null
  },
  submissions: [
    { seat: 1, text: "30", verdict: "dung", tMs: 7340, rank: 1, points: 40 },
    { seat: 2, text: "30", verdict: "dung", tMs: 11800, rank: 2, points: 30 },
    { seat: 3, text: "30", verdict: "dung", tMs: 12950, rank: 3, points: 20 }
  ],
  clock: { durationMs: 20000, remainingMs: 0, running: false },
  buzzer: null,
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T10:01:40+07:00", text: "Tăng tốc câu 2: ghế 1 +40 · ghế 2 +30 · ghế 3 +20." }]
};
