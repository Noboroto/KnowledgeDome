/* Trạng thái: ghế 1 bấm chuông 10:33:11.200 ⇒ giành quyền, đồng hồ 15 giây DỪNG NGAY (còn
   8,8 s — GR-023); ghế 2 bấm sau ⇒ trơ. Admin chấm Đúng ⇒ CÂU KHÉP, ghế 1 thắng phân định:
   sinh TIE_BREAK_RESOLVED method "answer" — event thứ hạng, KHÔNG đổi điểm (GR-023 C1,
   GR-028). Ảnh chụp đúng mốc chấm; ngay sau đó trận về LOBBY chờ Chốt trận lần hai.
   Schema: _schema.js */
window.KD_SCENARIO = {
  id: "cau-phu-khep",
  label: "Câu hỏi phụ — câu khép",
  at: "2026-12-08T10:33:18+07:00",
  scoreCause: { kind: "judge", after: "cau-phu-mo" },   // phán quyết đưa "cau-phu-mo" tới đây ⇒ điểm/bàn cờ được hiệu ứng (FR-066 chỉ cấm khi can thiệp)
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "TIE_BREAK", closedReason: null, paused: false, gateLocked: false },
  round: { type: "cau-phu", phase: null, label: "Câu hỏi phụ", turnSeat: null },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 235, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 235, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: -20, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "VD-0008", no: 2, total: 3,
    prompt: "Tác phẩm \"Số đỏ\" là của nhà văn nào?",
    media: null, points: null, timeSeconds: 15,
    phase: "closed",
    answer: "Vũ Trọng Phụng",
    verdict: "dung"
  },
  clock: { durationMs: 15000, remainingMs: 8800, running: false },
  buzzer: { state: "closed", holderSeat: 1 },
  vcnv: null,
  tieBreak: { seats: [1, 2], resolved: { winnerSeat: 1, method: "answer" } },
  ranking: null,
  events: [{ at: "2026-12-08T10:33:16+07:00", text: "Ghế 1 trả lời đúng — thắng Câu hỏi phụ." }]
};
