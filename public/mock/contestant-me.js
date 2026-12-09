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
