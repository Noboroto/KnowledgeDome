/* Trạng thái: admin chấm Sai người cướp ⇒ ghế 3 −½ × 30 = −15 (25 → 10); ghế 1 không được
   hoàn lại, vẫn −30 của NSHV (GR-020 C2, GR-021 C5b). Cửa sổ đã đóng VÀ người cướp đã được
   chấm ⇒ CÂU KHÉP, giờ mới công bố đáp án (GR-037 §Mốc câu khép). Schema: _schema.js */
window.KD_SCENARIO = {
  id: "ve-dich-khep",
  label: "Về đích — câu khép",
  at: "2026-12-08T10:16:52+07:00",
  scoreCause: { kind: "judge", after: "ve-dich-cuop" },   // phán quyết đưa "ve-dich-cuop" tới đây ⇒ điểm/bàn cờ được hiệu ứng (FR-066 chỉ cấm khi can thiệp)
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "ve-dich", phase: null, label: "Về đích", turnSeat: 1 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 205, status: "active", turn: true, starUsed: true },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 250, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 10, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "VD-0004", no: 2, total: 3,
    prompt: "Nêu tên enzyme xúc tác phân giải tinh bột $\\ce{(C6H10O5)_n}$ trong **nước bọt**.",
    media: null, points: 30, timeSeconds: 20,
    phase: "closed",
    answer: "Amylase",
    verdict: "sai"
  },
  clock: { durationMs: 5000, remainingMs: 0, running: false },
  buzzer: { state: "closed", holderSeat: null },
  vcnv: null,
  veDich: { seat: 1, package: [20, 30, 30], packageLocked: true, step: 2, star: { step: 2 }, steal: { open: false, holderSeat: 3, verdict: "sai" } },
  ranking: null,
  events: [{ at: "2026-12-08T10:16:50+07:00", text: "Ghế 3 cướp quyền, trả lời sai: −15." }]
};
