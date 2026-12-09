/* Trạng thái: admin bấm Chốt trận lần hai, điểm không đổi ⇒ TIE_BREAK_RESOLVED còn hiệu lực
   ⇒ FINISHED nhãn hoàn thành (GR-022 C7). Ghế 1 và 2 cùng 235: ghế 1 hạng 1 nhờ Câu hỏi phụ.
   Ghế bỏ thi 0 điểm vẫn xếp hạng bình thường, đứng trên ghế −20 (QĐ-105). Schema: _schema.js */
window.KD_SCENARIO = {
  id: "ket-qua",
  label: "Kết quả",
  at: "2026-12-08T10:41:00+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "FINISHED", closedReason: "hoan-thanh", paused: false, gateLocked: false },
  round: null,
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 235, status: "active", rank: 1 },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 235, status: "active", rank: 2 },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: -20, status: "active", rank: 4 },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit", rank: 3 }
  ],
  question: null,
  clock: null,
  buzzer: null,
  vcnv: null,
  ranking: [
    { no: 1, score: 235, rank: 1, tieBreakResolved: true },
    { no: 2, score: 235, rank: 2, tieBreakResolved: true },
    { no: 4, score: 0, rank: 3 },
    { no: 3, score: -20, rank: 4 }
  ],
  events: [{ at: "2026-12-08T10:40:30+07:00", text: "Trận kết thúc. Ghế 1 về nhất sau Câu hỏi phụ." }]
};
