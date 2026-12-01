/* schema.ext.js - Phần bổ sung ngoài từ điển dữ liệu của BA để bản mô phỏng chạy được (đánh dấu x:1),
   nhãn hiển thị của bản ghi, danh sách quyền theo nghiệp vụ và ma trận vai trò (theo 26112026_Phân quyền Saigon Bus v2_Roles.md). */
(function () {
  'use strict';
  const SC = S.schema;
  const add = (t, fs) => fs.forEach((f) => { f.x = 1; SC[t].f.push(f); });
  const tbl = (t, l, m, d, f) => { SC[t] = { l, m, d, x: 1, f }; };
  // Trường bổ sung
  add('tai_khoan', [{ n: 'mat_khau_hash', l: 'Mật khẩu (đã băm)', t: 'text', hide: 1 }, { n: 'muoi', l: 'Muối', t: 'text', hide: 1 }, { n: 'so_lan_sai', l: 'Số lần nhập sai', t: 'int', hide: 1 }, { n: 'khoa_den', l: 'Tạm khóa đến', t: 'datetime', hide: 1 }]);
  add('chuong_trinh', [{ n: 'hinh', l: 'Hình minh họa', t: 'sel', o: ['Xe máy', 'Ô tô', 'Xe buýt', 'Lớp học', 'Máy tính'], h: 'Dùng khi chưa tải ảnh riêng' }, { n: 'anh', l: 'Ảnh giới thiệu', t: 'img', h: 'Ảnh tự thu nhỏ; hiển thị trên Cổng thông tin' }, { n: 'gioi_thieu', l: 'Giới thiệu', t: 'area', w2: 1 }, { n: 'muc_tieu', l: 'Học xong bạn làm được gì', t: 'area', w2: 1, h: 'Mỗi dòng một ý' }, { n: 'doi_tuong_hoc', l: 'Dành cho ai', t: 'area', w2: 1 }, { n: 'quyen_loi', l: 'Quyền lợi của học viên', t: 'area', w2: 1, h: 'Mỗi dòng một ý' }]);
  add('loai_tai_nguyen', [{ n: 'mo_ta', l: 'Mô tả', t: 'area', w2: 1 }, { n: 'anh', l: 'Ảnh đại diện', t: 'img' }]);
  add('tai_nguyen', [{ n: 'nhan_hieu', l: 'Nhãn hiệu, đời xe', t: 'text' }, { n: 'dung_tich', l: 'Dung tích động cơ', t: 'text' }, { n: 'hop_so', l: 'Hộp số', t: 'sel', o: ['Xe số', 'Xe tay ga', 'Số sàn', 'Số tự động'] }, { n: 'nam_san_xuat', l: 'Năm sản xuất', t: 'int' }, { n: 'mau_son', l: 'Màu sơn', t: 'sel', o: ['Đỏ', 'Xanh dương', 'Trắng', 'Đen', 'Bạc', 'Vàng', 'Xanh lá', 'Cam'] }, { n: 'mo_ta', l: 'Mô tả cho khách', t: 'area', w2: 1 }, { n: 'anh', l: 'Ảnh phương tiện', t: 'img', h: 'Khách thấy ảnh này khi chọn xe' }]);
  add('yeu_cau_tu_van', [{ n: 'noi_dung', l: 'Nội dung cần tư vấn', t: 'area', w2: 1 }, { n: 'ghi_chu_xu_ly', l: 'Ghi chú xử lý của nhân viên', t: 'area', w2: 1 }]);
  add('tin_tuc', [{ n: 'tom_tat', l: 'Tóm tắt', t: 'text', h: 'Một câu hiển thị ở danh sách tin' }, { n: 'anh', l: 'Ảnh minh họa', t: 'img' }]);
  add('bai_hoc', [{ n: 'mo_ta', l: 'Mô tả ngắn', t: 'area', w2: 1, h: 'Một hai câu cho học viên biết bài này học gì' }, { n: 'noi_dung', l: 'Nội dung và ghi chú cho học viên', t: 'area', w2: 1, h: 'Hiển thị dưới video hoặc trước bài kiểm tra; mỗi dòng một ý' }, { n: 'tai_lieu', l: 'Đường dẫn tài liệu kèm theo', t: 'text', h: 'Ví dụ đường dẫn tệp PDF để học viên tải về' }]);
  add('hoc_phan', [{ n: 'mo_ta', l: 'Mô tả học phần', t: 'area', w2: 1 }]);
  add('lop_hoc', [{ n: 'lich_hoc', l: 'Lịch học cố định', t: 'text', h: 'Ví dụ: Tối thứ 2, 4, 6 từ 18:30 đến 21:00' }, { n: 'ghi_chu', l: 'Ghi chú', t: 'area', w2: 1 }]);
  add('cau_hinh_de_thi', [{ n: 'ten', l: 'Tên đề thi', t: 'text', h: 'Tên dễ hiểu để chọn khi gắn vào bài học hoặc ca thi' }, { n: 'huong_dan', l: 'Hướng dẫn trước khi làm bài', t: 'area', w2: 1, h: 'Hiển thị cho thí sinh trước khi bấm Bắt đầu' }]);
  add('bo_cau_hoi', [{ n: 'mo_ta', l: 'Mô tả', t: 'area', w2: 1 }]);
  add('khoa_hoc', [{ n: 'lich_hoc_du_kien', l: 'Lịch học dự kiến', t: 'text', h: 'Ví dụ: Tối thứ 2, 4, 6. Hiển thị trên Cổng thông tin' }, { n: 'hinh_thuc_hoc', l: 'Cách học', t: 'sel', r: 1, o: ['Học theo lớp', 'Tự học trực tuyến'], h: 'Câu hỏi 44: mỗi khóa học đặt sẵn là Tự học trực tuyến hoặc Học theo lớp' }]);
  add('phien_ban_chuong_trinh', [{ n: 'ty_le_phut_co_mat', l: 'Tỷ lệ phút có mặt tối thiểu của buổi trực tuyến', t: 'int', h: 'Mặc định 80' }]);
  add('buoi_hoc', [{ n: 'mo_diem_danh_luc', l: 'Mở điểm danh lúc', t: 'datetime' }, { n: 'bat_dau_luc', l: 'Bắt đầu thực tế', t: 'datetime' }, { n: 'ket_thuc_luc', l: 'Kết thúc thực tế', t: 'datetime' }, { n: 'chot_luc', l: 'Chốt điểm danh lúc', t: 'datetime' }, { n: 'xac_nhan_luc', l: 'Yêu cầu xác nhận có mặt lúc', t: 'datetime' }, { n: 'so_lan_xac_nhan', l: 'Số lần yêu cầu xác nhận có mặt', t: 'int' }, { n: 'ghi_chu', l: 'Ghi chú', t: 'text' }]);
  add('diem_danh', [{ n: 'so_lan_xac_nhan', l: 'Số lần đã xác nhận có mặt', t: 'int' }, { n: 'gui_tre', l: 'Gửi trễ', t: 'bool' }]);
  add('ghi_danh', [{ n: 'ly_do', l: 'Lý do', t: 'text' }, { n: 'giay_to_thieu', l: 'Giấy tờ còn thiếu', t: 'text' }]);
  add('luot_thi', [{ n: 'che_do', l: 'Chế độ', t: 'sel', o: ['Thi theo đề', 'Ôn theo chủ đề'] }, { n: 'ly_do', l: 'Lý do', t: 'text' }, { n: 'ho_so_id', l: 'Hồ sơ cá nhân', t: 'fk', fk: 'ho_so_ca_nhan' }]);
  add('phieu_thue', [{ n: 'loai_phuong_tien_id', l: 'Loại phương tiện yêu cầu', t: 'fk', fk: 'loai_tai_nguyen' }, { n: 'ly_do_huy', l: 'Lý do hủy', t: 'text' }, { n: 'da_kiem_tra_dieu_kien', l: 'Nhân viên sân đã kiểm tra điều kiện người thuê', t: 'bool' }, { n: 'ho_so_id', l: 'Hồ sơ cá nhân người thuê', t: 'fk', fk: 'ho_so_ca_nhan' }]);
  add('giao_nhan', [{ n: 'phut_tre', l: 'Số phút trả trễ', t: 'int' }, { n: 'ghi_chu', l: 'Ghi chú', t: 'text' }]);
  add('don_hang', [{ n: 'ghi_chu', l: 'Ghi chú', t: 'text' }]);
  add('hoan_tien', [{ n: 'ly_do_tu_choi', l: 'Lý do từ chối', t: 'text' }]);
  add('tien_cho_xu_ly', [{ n: 'ghi_chu', l: 'Ghi chú xử lý', t: 'text' }]);
  add('bien_ban_kiem_tra', [{ n: 'giai_trinh', l: 'Giải trình của giáo viên', t: 'text' }, { n: 'ket_luan', l: 'Kết luận', t: 'text' }, { n: 'han_giai_trinh', l: 'Hạn giải trình', t: 'datetime' }]);
  add('kiem_tra_san', [{ n: 'giai_trinh', l: 'Giải trình', t: 'text' }]);
  add('doi_chieu_dinh_vi', [{ n: 'tinh_trang', l: 'Tình trạng xử lý', t: 'sel', o: ['Chưa xử lý', 'Đã thu bổ sung', 'Đã giải trình', 'Vi phạm'] }, { n: 'ngay', l: 'Ngày', t: 'date' }, { n: 'phuong_tien_id', l: 'Phương tiện', t: 'fk', fk: 'tai_nguyen' }]);
  add('thong_bao', [{ n: 'da_doc', l: 'Đã đọc', t: 'bool' }, { n: 'duong_dan', l: 'Đường dẫn', t: 'text' }, { n: 'so_dien_thoai', l: 'Số điện thoại nhận', t: 'text' }]);
  add('ket_noi', [{ n: 'ten', l: 'Tên kết nối', t: 'text' }]);
  add('tam_ngung', [{ n: 'ghi_chu', l: 'Ghi chú', t: 'text' }]);
  add('ca_thu_tien_mat', [{ n: 'chot_thay_id', l: 'Người chốt thay', t: 'fk', fk: 'tai_khoan' }]);
  SC.doi_chieu_dinh_vi.f.find((f) => f.n === 'ket_qua').o.push('Có phiếu thuê nhưng không chạy', 'Thiếu dữ liệu');
  SC.doi_chieu_dinh_vi.f.find((f) => f.n === 'luot_chay_id').r = 0;
  // Bảng bổ sung
  tbl('yeu_cau_sua_diem_danh', 'Yêu cầu sửa điểm danh', 6, 'Sửa điểm danh sau khi chốt phải có lý do và được giáo vụ duyệt; lưu giá trị trước và sau (tính năng 6.3).', [
    { n: 'buoi_hoc_id', l: 'Buổi học', t: 'fk', fk: 'buoi_hoc', r: 1 }, { n: 'ghi_danh_id', l: 'Ghi danh', t: 'fk', fk: 'ghi_danh', r: 1 }, { n: 'gia_tri_truoc', l: 'Giá trị trước', t: 'text' }, { n: 'gia_tri_sau', l: 'Giá trị sau', t: 'sel', r: 1, o: ['Có mặt', 'Vắng', 'Vắng có phép'] }, { n: 'ly_do', l: 'Lý do', t: 'text', r: 1 }, { n: 'nguoi_gui_id', l: 'Người gửi', t: 'fk', fk: 'tai_khoan' }, { n: 'nguoi_duyet_id', l: 'Người duyệt', t: 'fk', fk: 'tai_khoan' }, { n: 'trang_thai', l: 'Trạng thái', t: 'sel', r: 1, o: ['Chờ duyệt', 'Đã duyệt', 'Từ chối'] }]);
  tbl('danh_sach_cho', 'Danh sách chờ khóa học', 2, 'Người đăng ký khi khóa học đã đủ chỉ tiêu (Quy trình 3, Bước 1).', [
    { n: 'khoa_hoc_id', l: 'Khóa học', t: 'fk', fk: 'khoa_hoc', r: 1 }, { n: 'ho_ten', l: 'Họ và tên', t: 'text' }, { n: 'so_dien_thoai', l: 'Số điện thoại', t: 'text', r: 1 }, { n: 'thoi_diem', l: 'Thời điểm', t: 'datetime' }]);
  tbl('de_nghi_chot', 'Đề nghị chốt hoặc mở lại kết quả', 8, 'Giáo vụ gửi duyệt, người quản lý trung tâm duyệt và chốt (Quy trình 13).', [
    { n: 'lop_hoc_id', l: 'Lớp học', t: 'fk', fk: 'lop_hoc', r: 1 }, { n: 'loai', l: 'Loại', t: 'sel', r: 1, o: ['Chốt kết quả', 'Mở lại kết quả'] }, { n: 'ly_do', l: 'Lý do', t: 'text' }, { n: 'nguoi_gui_id', l: 'Người gửi', t: 'fk', fk: 'tai_khoan' }, { n: 'nguoi_duyet_id', l: 'Người duyệt', t: 'fk', fk: 'tai_khoan' }, { n: 'thoi_diem_duyet', l: 'Thời điểm duyệt', t: 'datetime' }, { n: 'trang_thai', l: 'Trạng thái', t: 'sel', r: 1, o: ['Chờ duyệt', 'Đã duyệt', 'Từ chối'] }]);
  tbl('yeu_cau_huy_thu', 'Yêu cầu hủy xác nhận thu nhầm', 13, 'Người thu bấm nhầm Đã thu tiền; kế toán duyệt; hệ thống tạo giao dịch đảo (tính năng 13.5.4).', [
    { n: 'giao_dich_id', l: 'Giao dịch thu', t: 'fk', fk: 'giao_dich_thu', r: 1 }, { n: 'ly_do', l: 'Lý do', t: 'text', r: 1 }, { n: 'nguoi_gui_id', l: 'Người gửi', t: 'fk', fk: 'tai_khoan' }, { n: 'nguoi_duyet_id', l: 'Người duyệt', t: 'fk', fk: 'tai_khoan' }, { n: 'trang_thai', l: 'Trạng thái', t: 'sel', r: 1, o: ['Chờ duyệt', 'Đã duyệt', 'Từ chối'] }]);
  tbl('khoa_bat_buoc', 'Khóa học bắt buộc theo chức danh', 2, 'Nhân viên mới tự nhận khóa học bắt buộc (tính năng 2.6.2).', [
    { n: 'chuc_danh', l: 'Chức danh', t: 'text', r: 1 }, { n: 'chuong_trinh_id', l: 'Chương trình đào tạo', t: 'fk', fk: 'chuong_trinh', r: 1 }, { n: 'so_ngay_han', l: 'Hạn hoàn thành (số ngày)', t: 'int', r: 1 }]);
  tbl('tai_lieu', 'Thư viện tài liệu', 5, 'Tài liệu đọc thêm theo chương trình (tính năng 5.6).', [
    { n: 'chuong_trinh_id', l: 'Chương trình đào tạo', t: 'fk', fk: 'chuong_trinh' }, { n: 'ten', l: 'Tên tài liệu', t: 'text', r: 1 }, { n: 'duong_dan', l: 'Đường dẫn hoặc tệp', t: 'text', r: 1 }, { n: 'dang_hien_thi', l: 'Đang hiển thị', t: 'bool', r: 1 }]);
  tbl('mau_thong_bao', 'Mẫu thông báo', 14, 'Mẫu nội dung gửi qua ứng dụng, email, tin nhắn điện thoại, Zalo (tính năng 14.1.1).', [
    { n: 'ma', l: 'Mã mẫu', t: 'text', r: 1, u: 1 }, { n: 'ten', l: 'Tên mẫu', t: 'text', r: 1 }, { n: 'kenh', l: 'Kênh gửi', t: 'sel', r: 1, o: ['Ứng dụng', 'Email', 'Tin nhắn điện thoại', 'Zalo'] }, { n: 'noi_dung', l: 'Nội dung', t: 'area', r: 1 }, { n: 'dang_dung', l: 'Đang dùng', t: 'bool', r: 1 }]);

  /* ---------- Nhãn hiển thị ---------- */
  const L = S.LBL, hs = (id) => { const r = S.get('ho_so_ca_nhan', id); return r ? r.ho_ten : ''; };
  L.ho_so_ca_nhan = (r) => `${r.ho_ten} (${r.so_dien_thoai || r.ma_ho_so})`;
  L.tai_khoan = (r) => hs(r.ho_so_id) || r.ten_dang_nhap;
  L.giao_vien = (r) => `${hs(r.ho_so_id)} (${r.ma_giao_vien})`;
  L.nhan_su = (r) => `${hs(r.ho_so_id)} (${r.ma_nhan_vien})`;
  L.khoa_hoc = (r) => `${r.ma} - ${r.ten}`;
  L.lop_hoc = (r) => `${r.ma} - ${r.ten}`;
  L.chuong_trinh = (r) => `${r.ma} - ${r.ten}`;
  L.phien_ban_chuong_trinh = (r) => `${S.lbl('chuong_trinh', r.chuong_trinh_id)} / phiên bản ${r.so_phien_ban}`;
  L.ghi_danh = (r) => `${hs(r.ho_so_id)} - ${(S.get('khoa_hoc', r.khoa_hoc_id) || {}).ma || ''}`;
  L.buoi_hoc = (r) => `${S.fdt(r.gio_bat_dau)} ${(S.get('lop_hoc', r.lop_hoc_id) || {}).ten || ''}`;
  L.tai_nguyen = (r) => (r.bien_so ? `${r.bien_so} - ${r.ten}` : `${r.ma} - ${r.ten}`);
  L.don_hang = (r) => `${r.ma} (${S.vnd(r.phai_tra)})`;
  L.phieu_thue = (r) => r.ma;
  L.hoc_phan = (r) => r.ten;
  L.bai_hoc = (r) => r.ten;
  L.cau_hoi = (r) => `Câu ${r.so_cau}: ${String(r.noi_dung).slice(0, 50)}`;
  L.cau_hoi_on_tap = (r) => String(r.noi_dung).slice(0, 60);
  L.cau_hinh_de_thi = (r) => `${r.ma} (${r.dung_cho})`;
  L.ca_thi = (r) => `Ca thi ${S.fdt(r.gio_bat_dau)} - ${S.lbl('lop_hoc', r.lop_hoc_id)}`;
  L.luot_chay = (r) => `${S.lbl('tai_nguyen', r.phuong_tien_id)} ${S.fdt(r.no_may_luc)}`;
  L.giao_dich_thu = (r) => `${S.vnd(r.so_tien)} ${r.hinh_thuc} ${S.fdt(r.thoi_diem)}`;
  L.ca_thu_tien_mat = (r) => `Ca ${S.fdt(r.mo_luc)} - ${S.lbl('tai_khoan', r.nguoi_thu_id)}`;
  L.hoa_don = (r) => r.so_hoa_don || 'Chưa có số';
  L.uu_dai = (r) => r.ma;
  L.khach_hang = (r) => `${r.ma} - ${r.ten}`;
  L.vai_tro = (r) => r.ten;
  L.dia_diem = (r) => r.ten;
  L.danh_muc = (r) => (r.cha_id ? `${(S.get('danh_muc', r.cha_id) || {}).ten || ''} / ${r.ten}` : r.ten);
  L.phuong_phap_tinh_tien = (r) => r.ten;

  /* ---------- Quyền theo nghiệp vụ (tên tiếng Việt, không hiện quyền kỹ thuật) ---------- */
  S.MODULES = { 1: 'Cổng công khai', 2: 'Tuyển sinh và học viên', 3: 'Chương trình đào tạo', 4: 'Khóa học, lớp học và lịch', 5: 'Học tập trực tuyến', 6: 'Điểm danh và kiểm tra buổi học', 7: 'Thi và sát hạch lý thuyết', 8: 'Kết quả và chứng nhận', 9: 'Giáo viên', 10: 'Sân tập và phương tiện', 11: 'Cho thuê sân tập và phương tiện', 12: 'Đối chiếu thiết bị định vị', 13: 'Tài chính', 14: 'Chăm sóc khách hàng và khảo sát', 15: 'Tổng quan và báo cáo', 16: 'Nhân sự, phân quyền và hệ thống' };
  S.PERMS = [
    ['hv.xem', 'Xem hồ sơ học viên', 2], ['hv.sua', 'Tạo, sửa hồ sơ học viên', 2], ['hv.dinh_danh', 'Xem đủ số định danh cá nhân và ảnh giấy tờ', 2], ['ts.quay', 'Đăng ký học tại quầy', 2], ['ts.duyet', 'Duyệt hồ sơ đăng ký trực tuyến', 2], ['xl.xep', 'Xếp lớp, chuyển lớp, chuyển khóa, bảo lưu, thôi học', 2], ['nb.giao', 'Giao khóa học cho học viên nội bộ', 2], ['nb.xem', 'Xem tiến độ đào tạo nội bộ', 2],
    ['ct.xem', 'Xem chương trình đào tạo', 3], ['ct.sua', 'Tạo, sửa danh mục, chương trình, khung chương trình', 3],
    ['dt.xem', 'Xem khóa học, lớp học, lịch học', 4], ['dt.sua', 'Tạo, sửa khóa học, lớp học, lịch học', 4], ['dt.huy', 'Duyệt hủy khóa học', 4],
    ['ht.xem', 'Xem tiến độ học', 5], ['ht.sua', 'Tạo, sửa video và câu hỏi ôn tập', 5],
    ['dd.xem', 'Xem điểm danh', 6], ['dd.day', 'Điểm danh và điều khiển buổi học của mình', 6], ['dd.duyet', 'Duyệt yêu cầu sửa điểm danh', 6], ['kt.lap', 'Lập biên bản kiểm tra buổi học', 6], ['kt.ket_luan', 'Kết luận biên bản có chênh lệch', 6],
    ['thi.xem', 'Xem ca thi và kết quả thi', 7], ['thi.noi_dung', 'Tạo, sửa câu hỏi và cấu hình đề thi', 7], ['thi.ca', 'Tạo, sửa ca thi; xếp thi lại', 7], ['thi.coi', 'Coi thi: xác minh, mở bài, cộng phút bù, đình chỉ, biên bản ca thi', 7],
    ['kq.xem', 'Xem kết quả và chứng nhận', 8], ['kq.sua', 'Tổng hợp kết quả, gửi duyệt, cấp và thu hồi chứng nhận', 8], ['kq.chot', 'Duyệt chốt kết quả, duyệt mở lại', 8],
    ['gv.xem', 'Xem hồ sơ giáo viên, lịch dạy, giờ dạy', 9], ['gv.sua', 'Tạo, sửa giáo viên và năng lực giảng dạy', 9],
    ['tn.xem', 'Xem sân tập và phương tiện', 10], ['tn.sua', 'Khai báo sân tập, phương tiện, sức chứa; tạm ngưng', 10],
    ['thue.xem', 'Xem phiếu thuê và lịch khai thác', 11], ['thue.tao', 'Tạo phiếu thuê hộ khách', 11], ['thue.sua', 'Sửa, hủy, đổi giờ phiếu thuê', 11], ['thue.dao_tao', 'Tạo phiếu thuê mục đích Đào tạo', 11], ['thue.giao_nhan', 'Quét mã, giao và nhận lại phương tiện', 11], ['thue.chia_khoa', 'Phát, thu chìa khóa và chốt ca chìa khóa', 11], ['thue.kt_san', 'Ghi nhận kiểm tra sân', 11], ['kh.sua', 'Quản lý danh mục khách hàng thuê', 11],
    ['gps.xem', 'Xem đối chiếu thiết bị định vị', 12], ['gps.nhap', 'Nhập dữ liệu lượt chạy, xem mất tín hiệu', 12], ['gps.xu_ly', 'Xử lý dòng chênh lệch', 12], ['gps.ket_luan', 'Kết luận vi phạm', 12],
    ['tc.xem', 'Xem đơn hàng, giao dịch, hóa đơn', 13], ['tc.gia', 'Tạo, sửa bảng giá và phương pháp tính tiền', 13], ['tc.don', 'Tạo đơn hàng', 13], ['tc.thu_tm', 'Thu tiền mặt trong ca của mình, nộp tiền cuối ca', 13], ['tc.tien_cho', 'Xử lý tiền chờ xử lý', 13], ['tc.nhan_nop', 'Nhận tiền mặt nộp cuối ca, duyệt hủy xác nhận thu nhầm', 13], ['tc.hoa_don', 'Xử lý hóa đơn điện tử', 13], ['tc.hoan_dn', 'Đề nghị hoàn tiền', 13], ['tc.hoan_duyet', 'Duyệt hoàn tiền trong hạn mức, ghi nhận đã chi', 13], ['tc.hoan_vuot', 'Duyệt hoàn tiền vượt hạn mức', 13], ['tc.khep_so', 'Đối soát và khép sổ ngày', 13], ['tc.chot_thay', 'Chốt ca thu tiền mặt thay người nghỉ', 13], ['tc.uu_dai', 'Quản lý mã ưu đãi và chính sách', 13],
    ['cs.xem', 'Xem thông báo, khảo sát, tin tức', 14], ['cs.sua', 'Tạo, sửa mẫu thông báo, khảo sát, chiến dịch, tin tức', 14], ['cs.tu_van', 'Xử lý yêu cầu tư vấn', 14],
    ['bc.tong_quan', 'Xem bảng điều hành', 15], ['bc.dao_tao', 'Báo cáo đào tạo', 15], ['bc.noi_bo', 'Báo cáo đào tạo nội bộ của bộ phận', 15], ['bc.cong_suat', 'Báo cáo công suất khai thác', 15], ['bc.tai_chinh', 'Báo cáo thu tiền và công nợ', 15], ['bc.that_thoat', 'Báo cáo nghi ngờ thất thoát', 15], ['bc.thi_thu', 'Thống kê thi thử', 15], ['bc.khao_sat', 'Thống kê khảo sát', 15],
    ['sys.nhan_su', 'Quản lý nhân sự và phòng ban', 16], ['sys.tai_khoan', 'Quản lý vai trò, quyền và tài khoản', 16], ['sys.tham_so', 'Đặt tham số, thời hạn lưu trữ', 16], ['sys.ket_noi', 'Xem và khai báo kết nối hệ thống bên ngoài', 16], ['sys.nhat_ky', 'Xem toàn bộ nhật ký thao tác', 16], ['sys.nhat_ky_tien', 'Xem nhật ký thao tác phần tiền', 16]];
  const XEM = S.PERMS.filter((p) => /\.xem$/.test(p[0])).map((p) => p[0]);
  const BC = S.PERMS.filter((p) => p[2] === 15).map((p) => p[0]);
  /* [mã, tên, nhóm, là ai, nền tảng mặc định, quyền] */
  S.ROLES = [
    ['KHACH_THUE', 'Khách thuê', 'Khách bên ngoài', 'Khách vãng lai đã để lại số điện thoại khi thuê', 'portal', []],
    ['HV_NGOAI', 'Học viên bên ngoài', 'Khách bên ngoài', 'Người dân đăng ký học có đóng học phí', 'portal', []],
    ['HV_NOI_BO', 'Học viên nội bộ', 'Học viên nội bộ', 'Tài xế, tiếp viên, nhân viên mới, nhân viên các phòng ban của Saigon Bus', 'portal', []],
    ['QL_TRUC_TIEP', 'Quản lý trực tiếp', 'Học viên nội bộ', 'Trưởng bộ phận, đội trưởng', 'admin', ['nb.xem', 'bc.noi_bo', 'bc.tong_quan']],
    ['GV_LT', 'Giáo viên lý thuyết', 'Giảng dạy và đào tạo', 'Người dạy lý thuyết, nghiệp vụ, đào tạo nội bộ', 'app', ['dd.day', 'ct.xem', 'dt.xem', 'ht.xem', 'dd.xem', 'thi.xem', 'kq.xem']],
    ['GV_TH', 'Giáo viên thực hành', 'Giảng dạy và đào tạo', 'Người dạy lái trên sân tập và trên đường', 'app', ['dd.day', 'ct.xem', 'dt.xem', 'tn.xem', 'kq.xem']],
    ['GIAO_VU', 'Giáo vụ', 'Giảng dạy và đào tạo', 'Nhân viên phòng đào tạo', 'admin', ['hv.xem', 'hv.sua', 'hv.dinh_danh', 'ts.duyet', 'xl.xep', 'nb.giao', 'nb.xem', 'ct.xem', 'dt.xem', 'dt.sua', 'ht.xem', 'dd.xem', 'dd.duyet', 'thi.xem', 'thi.ca', 'kq.xem', 'kq.sua', 'gv.xem', 'gv.sua', 'tn.xem', 'thue.xem', 'thue.dao_tao', 'tc.xem', 'tc.hoan_dn', 'cs.xem', 'bc.tong_quan', 'bc.dao_tao']],
    ['QL_NOI_DUNG', 'Người quản lý nội dung đào tạo', 'Giảng dạy và đào tạo', 'Người soạn chương trình, video, câu hỏi', 'admin', ['ct.xem', 'ct.sua', 'dt.xem', 'ht.xem', 'ht.sua', 'thi.xem', 'thi.noi_dung', 'bc.thi_thu', 'bc.tong_quan']],
    ['COI_THI', 'Người coi thi', 'Giảng dạy và đào tạo', 'Người được phân công coi một ca thi', 'app', ['thi.coi']],
    ['KT_BUOI_HOC', 'Người kiểm tra buổi học', 'Giảng dạy và đào tạo', 'Người được phân công kiểm tra buổi học có diễn ra thật', 'app', ['kt.lap']],
    ['TUYEN_SINH', 'Nhân viên tuyển sinh', 'Tuyển sinh và tài chính', 'Người tiếp nhận hồ sơ và thu học phí tại quầy', 'admin', ['hv.xem', 'hv.sua', 'hv.dinh_danh', 'ts.quay', 'ts.duyet', 'ct.xem', 'dt.xem', 'kq.xem', 'tn.xem', 'thue.xem', 'thue.tao', 'kh.sua', 'tc.xem', 'tc.don', 'tc.thu_tm', 'tc.hoan_dn', 'cs.tu_van', 'bc.tong_quan']],
    ['KE_TOAN', 'Kế toán', 'Tuyển sinh và tài chính', 'Kế toán trung tâm', 'admin', ['hv.xem', 'ct.xem', 'dt.xem', 'tn.xem', 'thue.xem', 'gps.xem', 'tc.xem', 'tc.gia', 'tc.tien_cho', 'tc.nhan_nop', 'tc.hoa_don', 'tc.hoan_dn', 'tc.hoan_duyet', 'tc.khep_so', 'tc.uu_dai', 'bc.tai_chinh', 'bc.tong_quan', 'sys.nhat_ky_tien']],
    ['CSKH', 'Nhân viên chăm sóc khách hàng', 'Tuyển sinh và tài chính', 'Nhân viên tư vấn và chăm sóc học viên', 'admin', ['hv.xem', 'ct.xem', 'dt.xem', 'kq.xem', 'tc.xem', 'cs.xem', 'cs.sua', 'cs.tu_van', 'bc.khao_sat', 'bc.thi_thu', 'bc.tong_quan']],
    ['QL_SAN', 'Người quản lý sân và phương tiện', 'Sân tập và phương tiện', 'Người phụ trách khai thác', 'admin', ['dt.xem', 'tn.xem', 'tn.sua', 'thue.xem', 'thue.tao', 'thue.sua', 'kh.sua', 'gps.xem', 'gps.xu_ly', 'tc.xem', 'tc.chot_thay', 'tc.hoan_dn', 'bc.cong_suat', 'bc.tong_quan']],
    ['NV_SAN', 'Nhân viên sân (gồm bảo vệ trực sân)', 'Sân tập và phương tiện', 'Người trực tại sân tập', 'app', ['tn.xem', 'thue.xem', 'thue.tao', 'thue.giao_nhan', 'tc.thu_tm']],
    ['GIU_CHIA_KHOA', 'Người giữ chìa khóa', 'Sân tập và phương tiện', 'Người giữ chìa khóa xe máy tập lái', 'app', ['tn.xem', 'thue.chia_khoa']],
    ['KT_SAN', 'Người kiểm tra sân', 'Sân tập và phương tiện', 'Người đi đếm phương tiện thực tế trên sân tập', 'app', ['tn.xem', 'thue.xem', 'thue.kt_san']],
    ['KY_THUAT', 'Nhân viên kỹ thuật', 'Sân tập và phương tiện', 'Nhân viên bộ phận công nghệ của Saigon Bus', 'admin', ['tn.xem', 'gps.xem', 'gps.nhap', 'sys.ket_noi', 'bc.tong_quan']],
    ['QL_TRUNG_TAM', 'Người quản lý trung tâm', 'Quản lý và quản trị', 'Ban giám đốc trung tâm: toàn quyền xem, thêm, sửa, duyệt trên mọi phân hệ', 'admin', S.PERMS.map((p) => p[0])],
    ['QUAN_TRI', 'Người quản trị hệ thống', 'Quản lý và quản trị', 'Người quản trị phần mềm', 'admin', ['sys.nhan_su', 'sys.tai_khoan', 'sys.tham_so', 'sys.ket_noi', 'sys.nhat_ky', 'bc.tong_quan']],
    ['KIEM_SOAT', 'Người kiểm soát nội bộ', 'Quản lý và quản trị', 'Người kiểm tra độc lập', 'admin', [...XEM, ...BC, 'sys.nhat_ky']]];
  /* vai trò có quyền tiền hoặc quyền quản trị: bắt buộc xác thực hai bước (Quy tắc 11) */
  S.MONEY_PERMS = ['tc.thu_tm', 'tc.tien_cho', 'tc.nhan_nop', 'tc.hoan_duyet', 'tc.hoan_vuot', 'tc.khep_so', 'tc.gia', 'sys.tai_khoan', 'sys.tham_so'];
  /* Nâng cấp dữ liệu đã lưu trong trình duyệt khi ma trận quyền mặc định thay đổi (không làm mất dữ liệu người dùng đã nhập) */
  S.DATA_VERSION = 7;
  S.migrate = function () {
    const v = S.val('PRAGMA user_version') || 0; if (v >= S.DATA_VERSION) return;
    if (v < 2) {
      const vt = S.val("SELECT id FROM vai_tro WHERE ma='QL_TRUNG_TAM'");
      if (vt) { S.q('SELECT id FROM quyen').forEach((q) => { if (!S.val('SELECT 1 FROM vai_tro_quyen WHERE vai_tro_id=? AND quyen_id=?', [vt, q.id])) S.db.run('INSERT INTO vai_tro_quyen (vai_tro_id, quyen_id) VALUES (?,?)', [vt, q.id]); });
        S.db.run("UPDATE vai_tro SET mo_ta=? WHERE id=?", ['Quản lý và quản trị: Ban giám đốc trung tâm, toàn quyền xem, thêm, sửa, duyệt trên mọi phân hệ', vt]); }
    }
    if (v < 5) {
      // thêm các cột mới của bản cập nhật vào cơ sở dữ liệu đã có, rồi điền nội dung giới thiệu mẫu cho dòng còn trống
      for (const t in SC) { const co = {}; S.q(`PRAGMA table_info("${t}")`).forEach((c) => (co[c.name] = 1)); if (!Object.keys(co).length) continue; SC[t].f.forEach((f) => { if (!co[f.n]) S.db.run(`ALTER TABLE "${t}" ADD COLUMN "${f.n}" ${S.sqlType(f.t)}`); }); }
      S.createSchema(); S.seedContent && S.asSys(() => S.seedContent());
    }
    if (v < 6) S.db.run("UPDATE cau_hoi SET giai_thich=NULL WHERE giai_thich LIKE 'Đáp án đúng:%'"); // nội dung mẫu cũ chỉ lặp lại đáp án
    if (v < 7) { // địa chỉ Cơ sở 2 và dữ liệu mẫu đối chiếu thiết bị định vị
      S.db.run("UPDATE dia_diem SET dia_chi='66 Đ. Phổ Quang, Tân Sơn Hòa, Hồ Chí Minh' WHERE ma='CS2' AND (dia_chi IS NULL OR dia_chi='' OR dia_chi LIKE 'Chờ Saigon Bus%')");
      const sd = S.seeding; S.seeding = true; try { S.seedGps && S.asSys(() => S.seedGps()); } catch (err) { console.warn('Bỏ qua dữ liệu mẫu thiết bị định vị:', err && err.message); } S.seeding = sd;
    }
    S.db.run('PRAGMA user_version=' + S.DATA_VERSION); S.dirty = true; S.commit && S.commit();
  };
})();
