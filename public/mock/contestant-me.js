/* Phần RIÊNG của máy một ghế theo từng trạng thái kịch bản — CHỈ contestant.html nạp file này.
   Tách khỏi mock/scenario/*.js vì khán giả và lớp phủ nạp nguyên các file đó: trạng thái riêng của
   một ghế (mất kết nối, tín hiệu Mở chướng ngại vật đang chờ duyệt) không được nằm trong gói công khai
   (spec 009 AC-060). Dạng mỗi mục: xem "me" ở mock/scenario/_schema.js. */
window.KD_CONTESTANT_ME = {
  "cau-phu-mo": { seat: 1, buzzer: "san-sang" },
  "kd-chung-gianh-quyen": { seat: 1, buzzer: "tro" },
  "kd-chung-mo": { seat: 1, buzzer: "san-sang" },
  "mat-ket-noi": { seat: 3, connection: "dang-ket-noi-lai" },
  "tam-dung": { seat: 1 },
  "vcnv-hang-khep": { seat: 1, cnv: "cho-duyet" },
  "vcnv-hang-mo": { seat: 1, cnv: "cho-duyet" },
  "vcnv-mo-cnv": { seat: 2, cnv: "da-xac-nhan" },
  "ve-dich-cuop": { seat: 2, buzzer: "tro" }
};

/* Thông báo điều chỉnh điểm mà máy thí sinh nhận qua kênh CÓ XÁC THỰC, theo mốc ảnh chụp.
   Kênh public (khán giả, lớp phủ) KHÔNG nhận dòng này — ở đó điểm chỉ đổi trên bảng.
   Ghi dưới tên "Hệ thống", không nêu người bấm, không nêu lý do. Khớp nhật ký event điểm
   ở ops-data.js: chỉnh tay +5 ghế 3 lúc 09:42:30, hoàn nguyên −5 lúc 09:43:05 — cả hai nằm
   giữa kd-chung-khep (09:38:26) và vcnv-chon-hang (09:48:31). Điểm tịnh tiến không đổi. */
window.KD_CONTESTANT_NOTICES = {
  "vcnv-chon-hang": [
    { at: "2026-12-08T09:42:30+07:00", kind: "adjust", seat: 3, delta: 5 },
    { at: "2026-12-08T09:43:05+07:00", kind: "revert", seat: 3, delta: -5 }
  ]
};
