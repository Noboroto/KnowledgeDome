/* Trạng thái: NHÁNH RẼ từ tang-toc-khep — admin bấm Huỷ trận (dialog phá huỷ + lý do bắt
   buộc, lý do chỉ ở ops-data.js). FINISHED nhãn "bỏ dở": điểm GIỮ NGUYÊN, không revert,
   KHÔNG phân định thứ hạng, không người thắng (GR-022 C5). Schema: _schema.js */
window.KD_SCENARIO = {
  id: "ket-qua-bo-do",
  label: "Kết quả — trận bỏ dở",
  at: "2026-12-08T10:03:40+07:00",
  match: { id: "m-02", contestName: "Đấu trường tri thức — tuần 3, tháng 12", roomCode: "482913", purpose: "official", mode: "stage", status: "FINISHED", closedReason: "bo-do", paused: false, gateLocked: false },
  round: null,
  seats: [
    { no: 1, name: "Vũ Bình An", school: "THPT Chu Văn An, Hà Nội", score: 145, status: "active" },
    { no: 2, name: "Hoàng Mai Chi", school: "THPT chuyên Lê Hồng Phong, TP.HCM", score: 190, status: "active" },
    { no: 3, name: "Ngô Minh Đức", school: "THPT chuyên Lam Sơn, Thanh Hoá", score: 35, status: "active" },
    { no: 4, name: "Bùi Hương Giang", school: "THPT Phan Châu Trinh, Đà Nẵng", score: 0, status: "forfeit" }
  ],
  question: null,
  clock: null,
  buzzer: null,
  vcnv: null,
  ranking: null,
  events: [{ at: "2026-12-08T10:03:40+07:00", text: "Trận kết thúc — bỏ dở. Không xếp hạng." }]
};
