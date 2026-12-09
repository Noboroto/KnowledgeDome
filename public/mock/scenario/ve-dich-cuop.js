/* Trạng thái: admin chấm Sai ghế 1 ở câu có NSHV ⇒ −30, ĐÚNG MỘT LẦN (GR-018 C6, GR-021 C2):
   235 → 205. Cú chấm mở cửa sổ cướp 5 giây (10:16:35.000). Ghế 3 bấm sớm nhất (+1204 ms) ⇒
   giành quyền; ghế 2 bấm sau (+1950 ms) ⇒ TRƠ (GR-020). Câu CHƯA khép — đáp án tuyệt đối
   không có mặt (GR-037 C6). Trước câu khép: chỉ QuestionPublic. Schema: _schema.js */
window.KD_SCENARIO = {
  id: "ve-dich-cuop",
  label: "Về đích — cướp quyền",
  at: "2026-12-08T10:16:37.200+07:00",
  scoreCause: { kind: "judge", after: "ve-dich-mo" },   // phán quyết đưa "ve-dich-mo" tới đây ⇒ điểm/bàn cờ được hiệu ứng (FR-066 chỉ cấm khi can thiệp)
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "RUNNING", closedReason: null, paused: false, gateLocked: false },
  round: { type: "ve-dich", phase: null, label: "Về đích", turnSeat: 1 },
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 205, status: "active", turn: true, starUsed: true },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 250, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 25, status: "active", holder: true },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: {
    id: "VD-0004", no: 2, total: 3,
    prompt: "Nêu tên enzyme xúc tác phân giải tinh bột $\\ce{(C6H10O5)_n}$ trong **nước bọt**.",
    media: null, points: 30, timeSeconds: 20,
    phase: "open"
  },
  clock: { durationMs: 5000, remainingMs: 2800, running: true },
  buzzer: { state: "locked", holderSeat: 3 },
  vcnv: null,
  veDich: { seat: 1, package: [20, 30, 30], packageLocked: true, step: 2, star: { step: 2 }, steal: { open: true, holderSeat: 3, verdict: null } },
  ranking: null,
  events: [
    { at: "2026-12-08T10:16:35+07:00", text: "Ghế 1 trả lời sai, Ngôi sao hy vọng: −30. Mở quyền cướp." },
    { at: "2026-12-08T10:16:36+07:00", text: "Ghế 3 giành quyền cướp." }
  ]
};
