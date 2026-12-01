/* seed.js - Dữ liệu giả lập để đi hết các luồng. Mọi tên người, số điện thoại, biển số, giá tiền đều là DỮ LIỆU MẪU,
   không phải số liệu thật của Saigon Bus. Ngày giờ tính tương đối theo thời điểm khởi tạo. */
(function () {
  'use strict';
  /* Nội dung giới thiệu mẫu cho chương trình, loại phương tiện, phương tiện. Chỉ điền dòng còn trống; dùng cho cả dữ liệu mới và dữ liệu nâng cấp. */
  S.seedContent = function () {
    // nội dung mẫu cho các trường bổ sung của bài học, đề thi, lớp học (chỉ điền dòng còn trống)
    S.db.run("UPDATE bai_hoc SET mo_ta = CASE loai WHEN 'Video' THEN 'Xem hết video, sau đó trả lời câu hỏi ôn tập để hoàn thành bài. (mẫu)' WHEN 'Kiểm tra' THEN 'Bài kiểm tra trắc nghiệm trong khóa, làm trên máy và biết kết quả ngay. (mẫu)' ELSE 'Buổi học có giáo viên, điểm danh bằng mã QR khi đến lớp. (mẫu)' END WHERE mo_ta IS NULL");
    S.db.run("UPDATE cau_hinh_de_thi SET ten = 'Đề ' || lower(dung_cho) || ' ' || ma WHERE ten IS NULL");
    S.db.run("UPDATE cau_hinh_de_thi SET huong_dan = 'Đọc kỹ từng câu, mỗi câu chỉ có một đáp án đúng\nCâu điểm liệt trả lời sai thì không đạt\nHết giờ hệ thống tự nộp bài\nKhông rời màn hình làm bài (mẫu)' WHERE huong_dan IS NULL");
    S.db.run("UPDATE lop_hoc SET lich_hoc = 'Theo lịch học của lớp trong mục Lịch học (mẫu)' WHERE lich_hoc IS NULL");
    const ct = (ma, hinh, gt, mt, dt, ql) => S.db.run('UPDATE chuong_trinh SET hinh=IFNULL(hinh,?), gioi_thieu=IFNULL(gioi_thieu,?), muc_tieu=IFNULL(muc_tieu,?), doi_tuong_hoc=IFNULL(doi_tuong_hoc,?), quyen_loi=IFNULL(quyen_loi,?) WHERE ma=?', [hinh, gt, mt.join('\n'), dt, ql.join('\n'), ma]);
    const QL = ['Học lý thuyết trực tuyến mọi lúc, xem lại video không giới hạn trong thời gian khóa học', 'Thi thử lý thuyết miễn phí, không giới hạn số lần', 'Điểm danh bằng mã QR, xem tiến độ và chuyên cần ngay trên điện thoại', 'Nhận hóa đơn điện tử và biên nhận ngay sau khi thanh toán'];
    ct('CT-A1', 'Xe máy', 'Khóa đào tạo lái xe mô tô hai bánh hạng A1 dành cho người mới bắt đầu. Học lý thuyết qua video ngắn có câu hỏi ôn tập, một buổi ôn tập tại lớp với giáo viên, và thực hành sa hình trên sân tập của trung tâm với xe tập lái được bảo dưỡng định kỳ. (Nội dung mẫu, chờ Saigon Bus duyệt.)', ['Nắm quy tắc giao thông đường bộ và hệ thống biển báo', 'Điều khiển xe mô tô an toàn: khởi hành, dừng, chuyển hướng, giữ thăng bằng', 'Hoàn thành các bài sa hình: vòng số 8, đường thẳng, đường quanh co, đường gồ ghề', 'Tự tin dự kỳ sát hạch lý thuyết và thực hành hạng A1'], 'Người từ đủ 18 tuổi, đủ sức khỏe theo quy định, chưa có giấy phép lái xe hạng A1. Không yêu cầu kinh nghiệm lái xe.', QL.concat(['Được thuê thêm sân tập và xe tập lái ngoài giờ với giá học viên']));
    ct('CT-B', 'Ô tô', 'Khóa đào tạo lái xe ô tô hạng B. Kết hợp học lý thuyết trực tuyến, lớp giải đáp luật có giáo viên và thực hành lái xe trong sân tập, trên đường với giáo viên kèm một thầy một trò theo ca. Học phí đóng được nhiều đợt. (Nội dung mẫu, chờ Saigon Bus duyệt.)', ['Hiểu luật giao thông, cấu tạo và bảo dưỡng ô tô cơ bản', 'Thành thạo các bài sa hình: xuất phát, dừng và khởi hành ngang dốc, ghép xe dọc, ghép xe ngang', 'Lái xe an toàn trên đường với nhiều tình huống giao thông', 'Sẵn sàng dự sát hạch lý thuyết, mô phỏng, sa hình và đường trường'], 'Người từ đủ 18 tuổi, đủ sức khỏe theo quy định. Phù hợp cả người chưa từng lái ô tô.', QL.concat(['Xe tập lái có thiết bị định vị, giờ học thực hành được ghi nhận minh bạch', 'Chọn ca thực hành linh hoạt theo lịch của lớp']));
    ct('CT-NB-AT', 'Xe buýt', 'Khóa học nội bộ bắt buộc cho nhân viên mới: an toàn vận hành và văn hóa phục vụ hành khách của SaigonBus. Tự học trực tuyến, học xong video và câu hỏi ôn tập là hoàn thành.', ['Nắm quy định an toàn khi vận hành và phục vụ trên xe buýt', 'Ứng xử đúng chuẩn với hành khách, người cao tuổi, người khuyết tật', 'Xử lý các tình huống thường gặp trên tuyến'], 'Tài xế, tiếp viên và nhân viên mới của SaigonBus.', ['Không thu học phí', 'Học trên điện thoại, không cần đến lớp', 'Quản lý trực tiếp theo dõi và nhắc tiến độ']);
    ct('CT-TV', 'Xe buýt', 'Khóa nghiệp vụ dành cho tiếp viên xe buýt: quy trình bán vé, kiểm soát vé, hỗ trợ hành khách và phối hợp với tài xế. Có lớp trực tuyến với giáo viên và thực hành.', ['Thực hiện đúng quy trình bán vé và kiểm soát vé', 'Hỗ trợ hành khách lên xuống xe an toàn', 'Xử lý khiếu nại và tình huống phát sinh trên xe'], 'Tiếp viên mới và tiếp viên cần đào tạo lại.', ['Không thu học phí với nhân viên nội bộ', 'Có giáo viên giải đáp trực tuyến']);
    ct('CT-THVP', 'Máy tính', 'Khóa tin học văn phòng cơ bản, tự học trực tuyến hoàn toàn: đăng ký xong là học ngay, học xong tự hoàn thành, không cần chờ khai giảng hay xếp lớp.', ['Soạn thảo văn bản và trình bày đúng thể thức', 'Lập bảng tính, dùng hàm cơ bản', 'Làm bài trình chiếu ngắn gọn, rõ ràng'], 'Mọi người cần kỹ năng tin học cơ bản cho công việc văn phòng.', ['Học mọi lúc, không giới hạn thời gian trong ngày', 'Học phí thấp, thanh toán bằng mã QR hoặc tiền mặt']);
    ct('CT-A', 'Xe máy', 'Chương trình đang soạn.', ['Đang cập nhật'], 'Đang cập nhật', ['Đang cập nhật']);
    S.db.run("UPDATE loai_tai_nguyen SET mo_ta=IFNULL(mo_ta,?) WHERE ma='XE_MAY_A1'", ['Xe mô tô hai bánh dung tích đến 125 cc, dùng tập sa hình hạng A1. Xe số, dễ điều khiển, phù hợp người mới.']);
    S.db.run("UPDATE loai_tai_nguyen SET mo_ta=IFNULL(mo_ta,?) WHERE ma='O_TO_B'", ['Ô tô con 5 chỗ dùng tập lái hạng B, có phanh phụ cho giáo viên và thiết bị định vị ghi nhận giờ chạy.']);
    const XM = [['Xe số 110 cc (mẫu)', '110 cc', 'Xe số', 2023, 'Đỏ'], ['Xe số 110 cc (mẫu)', '110 cc', 'Xe số', 2023, 'Xanh dương'], ['Xe số 110 cc (mẫu)', '110 cc', 'Xe số', 2022, 'Đen'], ['Xe số 125 cc (mẫu)', '125 cc', 'Xe số', 2024, 'Trắng'], ['Xe tay ga 110 cc (mẫu)', '110 cc', 'Xe tay ga', 2022, 'Bạc'], ['Xe tay ga 125 cc (mẫu)', '125 cc', 'Xe tay ga', 2024, 'Cam']];
    const OT = [['Sedan 5 chỗ 1.5L (mẫu)', '1.5L', 'Số sàn', 2022, 'Trắng'], ['Sedan 5 chỗ 1.5L (mẫu)', '1.5L', 'Số sàn', 2023, 'Bạc'], ['Sedan 5 chỗ 1.5L (mẫu)', '1.5L', 'Số tự động', 2024, 'Xanh dương'], ['Hatchback 5 chỗ 1.2L (mẫu)', '1.2L', 'Số tự động', 2023, 'Đỏ']];
    const xe = (loai, arr, mota) => S.q(`SELECT t.id FROM tai_nguyen t JOIN loai_tai_nguyen l ON l.id=t.loai_id WHERE l.ma=? ORDER BY t.id`, [loai]).forEach((r, i) => { const a = arr[i % arr.length]; S.db.run('UPDATE tai_nguyen SET nhan_hieu=IFNULL(nhan_hieu,?), dung_tich=IFNULL(dung_tich,?), hop_so=IFNULL(hop_so,?), nam_san_xuat=IFNULL(nam_san_xuat,?), mau_son=IFNULL(mau_son,?), mo_ta=IFNULL(mo_ta,?) WHERE id=?', [a[0], a[1], a[2], a[3], a[4], mota(a), r.id]); });
    xe('XE_MAY_A1', XM, (a) => `${a[2]} ${a[1]}, màu ${a[4].toLowerCase()}, đời ${a[3]}. Đã lắp khung bảo vệ, phù hợp tập sa hình hạng A1.`);
    xe('O_TO_B', OT, (a) => `${a[2]}, động cơ ${a[1]}, màu ${a[4].toLowerCase()}, đời ${a[3]}. Có phanh phụ và thiết bị định vị.`);
    S.dirty = true;
  };
  S.seed = function () {
    const { ins, val, get, q } = S, L = S.L, T = S.day(), now = S.ts();
    const d = (n) => S.addDay(T, n), at = (n, hm) => `${d(n)} ${hm}:00`;
    // Ô giờ mẫu quanh giờ hiện tại, nhưng luôn nằm trong giờ hoạt động 07:00 - 22:00 (phiếu mẫu trải từ trước 30 phút đến sau 240 phút)
    const slot = (() => { const x = S.now(); x.setMinutes(x.getMinutes() < 30 ? 0 : 30, 0, 0); const m = x.getHours() * 60 + x.getMinutes(), c = Math.min(Math.max(m, 450), 1080); x.setHours(Math.floor(c / 60), c % 60, 0, 0); return S.ts(x); })();
    const U = (sql, p) => S.db.run(sql, p || []);

    /* --- Tham số (Workflows mục 4). Giá trị "chờ Saigon Bus cung cấp" được đặt số mẫu để chạy thử --- */
    [['GIU_CHO_PHUT', 'Thời gian giữ chỗ khi chờ thanh toán thuê (phút)', 10], ['HAN_HOC_PHI_GIO', 'Hạn thanh toán đơn hàng học phí đăng ký trực tuyến (giờ)', 24], ['O_GIO_PHUT', 'Đơn vị ô giờ thuê (phút)', 30], ['TRA_TRE_PHUT', 'Thời gian cho phép trả phương tiện trễ (phút)', 10], ['GPS_LECH_PHUT', 'Mức lệch cho phép khi đối chiếu thiết bị định vị (phút mỗi đầu)', 10], ['GPS_MAT_TIN_HIEU_PHUT', 'Thời gian mất tín hiệu thiết bị định vị để cảnh báo (phút)', 60], ['GPS_QUA_HAN_NGAY', 'Số ngày dòng chênh lệch chưa xử lý thì báo người quản lý trung tâm', 3], ['HAN_MUC_HOAN', 'Hạn mức hoàn tiền kế toán được tự duyệt (đồng) - số mẫu, chờ Saigon Bus cung cấp', 2000000], ['HAN_DU_KIEN_GIO', 'Hạn giữ phiếu thuê Dự kiến do nhân viên tạo (giờ)', 24], ['NHAC_GCN_NGAY', 'Số ngày nhắc trước khi giấy chứng nhận giáo viên hết hạn', 30], ['SO_VONG_XEM_LAI', 'Số vòng xem lại video trước khi báo giáo viên', 2], ['GIO_MO', 'Giờ bắt đầu khung giờ cho phép', '07:00'], ['GIO_DONG', 'Giờ kết thúc khung giờ cho phép', '22:00'], ['MO_TRUOC_PHUT', 'Mở điểm danh, vào lớp, giao phương tiện trước giờ bắt đầu (phút)', 15], ['GIAI_TRINH_GIO', 'Hạn giải trình chênh lệch (giờ)', 24], ['OTP_SAI_TOI_DA', 'Số lần nhập sai mã xác thực tối đa', 5], ['OTP_KHOA_PHUT', 'Tạm khóa sau khi nhập sai mã xác thực (phút)', 15], ['OTP_GUI_LAI_GIAY', 'Thời gian chờ gửi lại mã xác thực (giây)', 60], ['ROI_MAN_HINH_TOI_DA', 'Số lần rời màn hình thi cho phép', 3], ['KHAO_SAT_NHAC_NGAY', 'Số ngày chưa trả lời khảo sát thì nhắc một lần', 3],
      ['CA_1', 'Giờ Ca 1 - số mẫu, chờ Saigon Bus cung cấp', '07:00-09:30'], ['CA_2', 'Giờ Ca 2 - số mẫu', '09:30-12:00'], ['CA_3', 'Giờ Ca 3 - số mẫu', '13:00-15:30'], ['CA_4', 'Giờ Ca 4 - số mẫu', '15:30-18:00'], ['CA_5', 'Giờ Ca 5 - số mẫu', '18:30-21:00'], ['LUU_HO_SO_NAM', 'Thời hạn lưu hồ sơ (năm) - số mẫu, chờ Saigon Bus cung cấp', 5],
      ['TEN_CONG_TY', 'Tên công ty', 'Công ty Cổ phần Xe Khách Sài Gòn'], ['HOTLINE', 'Hotline', '(028) 38.546.110'], ['EMAIL', 'Email', 'info@saigonbus.com.vn'], ['DIA_CHI', 'Địa chỉ', '39 Hải Thượng Lãn Ông, P. Chợ Lớn, TP.HCM'], ['NGAN_HANG', 'Tài khoản nhận tiền - chờ Saigon Bus cung cấp', 'Ngân hàng mẫu - 0000 0000 0000']]
      .forEach((p) => ins('tham_so', { ma: p[0], ten: p[1], gia_tri: String(p[2]), pham_vi: 'Toàn hệ thống' }));
    [['Ngân hàng', 'Báo có tự động của ngân hàng'], ['Hóa đơn điện tử', 'Phần mềm hóa đơn điện tử'], ['Thiết bị định vị', 'Nhà cung cấp thiết bị định vị GPS'], ['Họp trực tuyến', 'Nền tảng phòng học trực tuyến'], ['Kênh gửi tin', 'Tin nhắn điện thoại, Zalo, email']].forEach((k) => ins('ket_noi', { loai: k[0], ten: k[1], cau_hinh: '{"ghi_chu":"Mô phỏng, chờ Saigon Bus cung cấp đầu mối kỹ thuật"}', trang_thai: 'Hoạt động' }));

    /* --- Địa điểm, phòng ban, quyền, vai trò --- */
    const CS1 = ins('dia_diem', { ma: 'CS1', ten: 'Cơ sở 1 - Trung tâm đào tạo (mẫu)', dia_chi: '39 Hải Thượng Lãn Ông, P. Chợ Lớn, TP.HCM', trang_thai: 'Đang hoạt động' });
    const CS2 = ins('dia_diem', { ma: 'CS2', ten: 'Cơ sở 2 - Sân tập ngoại thành (mẫu)', dia_chi: '66 Đ. Phổ Quang, Tân Sơn Hòa, Hồ Chí Minh', trang_thai: 'Đang hoạt động' });
    const PB = {}; [['BGD', 'Ban giám đốc trung tâm'], ['DT', 'Phòng đào tạo'], ['KT', 'Phòng kế toán'], ['KTS', 'Phòng khai thác sân bãi'], ['CSKH', 'Phòng chăm sóc khách hàng'], ['CN', 'Phòng công nghệ'], ['DX1', 'Đội xe số 1'], ['TV', 'Đội tiếp viên']].forEach((p) => (PB[p[0]] = ins('phong_ban', { ma: p[0], ten: p[1] })));
    const QID = {}; S.PERMS.forEach((p) => (QID[p[0]] = ins('quyen', { ma: p[0], ten: p[1], phan_he: S.MODULES[p[2]] })));
    const VT = {}; S.ROLES.forEach((r) => { VT[r[0]] = ins('vai_tro', { ma: r[0], ten: r[1], mo_ta: `${r[2]}: ${r[3]}` }); [...new Set(r[5])].forEach((p) => ins('vai_tro_quyen', { vai_tro_id: VT[r[0]], quyen_id: QID[p] })); });

    /* --- Con người --- */
    let hsN = 0; const HS = {}, TK = {};
    const person = (key, ten, sdt, o) => (HS[key] = ins('ho_so_ca_nhan', Object.assign({ ma_ho_so: 'HV' + String(++hsN).padStart(6, '0'), ho_ten: ten, so_dien_thoai: sdt, so_dinh_danh: '0790000' + String(10000 + hsN), ngay_sinh: `${1975 + (hsN * 7) % 28}-0${1 + hsN % 9}-1${hsN % 9}`, gioi_tinh: hsN % 3 ? 'Nam' : 'Nữ', dia_chi_hien_tai: 'TP. Hồ Chí Minh (mẫu)', trang_thai: 'Đang dùng' }, o || {})));
    const account = (key, ten_dn, roles, site) => { TK[key] = ins('tai_khoan', { ho_so_id: HS[key], ten_dang_nhap: ten_dn, trang_thai: 'Hoạt động', xac_thuc_hai_buoc: roles.some((r) => S.ROLES.find((x) => x[0] === r)[5].some((p) => S.MONEY_PERMS.includes(p))) ? 1 : 0, so_lan_sai: 0 }); roles.forEach((r) => ins('tai_khoan_vai_tro', { tai_khoan_id: TK[key], vai_tro_id: VT[r], dia_diem_id: site || null, tu_ngay: d(-60) })); };
    const NS = {}; let nsN = 0;
    const staff = (key, ten, sdt, ten_dn, roles, pb, chuc, site, ql) => { person(key, ten, sdt); account(key, ten_dn, roles, site); NS[key] = ins('nhan_su', { ho_so_id: HS[key], ma_nhan_vien: 'NV' + String(++nsN).padStart(4, '0'), phong_ban_id: PB[pb], chuc_danh: chuc, quan_ly_truc_tiep_id: ql ? NS[ql] : null, ngay_vao_lam: d(-400 + nsN * 9), trang_thai: 'Đang làm' }); };
    staff('admin', 'Quản Trị Hệ Thống', '0900000001', 'admin', ['QUAN_TRI'], 'CN', 'Quản trị hệ thống');
    staff('giamdoc', 'Trần Minh Quân', '0900000002', 'giamdoc', ['QL_TRUNG_TAM'], 'BGD', 'Giám đốc trung tâm');
    staff('giaovu', 'Nguyễn Thị Hồng', '0900000003', 'giaovu', ['GIAO_VU'], 'DT', 'Giáo vụ', null, 'giamdoc');
    staff('noidung', 'Lê Văn Phúc', '0900000004', 'noidung', ['QL_NOI_DUNG'], 'DT', 'Chuyên viên nội dung', null, 'giamdoc');
    staff('tuyensinh', 'Phạm Thị Lan', '0900000005', 'tuyensinh', ['TUYEN_SINH'], 'DT', 'Nhân viên tuyển sinh', CS1, 'giamdoc');
    staff('ketoan', 'Võ Thị Mai', '0900000006', 'ketoan', ['KE_TOAN'], 'KT', 'Kế toán', null, 'giamdoc');
    staff('ketoan2', 'Đặng Văn Tài', '0900000007', 'ketoan2', ['KE_TOAN'], 'KT', 'Kế toán', null, 'giamdoc');
    staff('cskh', 'Bùi Thị Ngọc', '0900000008', 'cskh', ['CSKH'], 'CSKH', 'Nhân viên chăm sóc khách hàng', null, 'giamdoc');
    staff('qlsan', 'Hoàng Văn Dũng', '0900000009', 'qlsan', ['QL_SAN'], 'KTS', 'Quản lý sân và phương tiện', null, 'giamdoc');
    staff('nvsan', 'Trương Văn Bảy', '0900000010', 'nvsan', ['NV_SAN'], 'KTS', 'Nhân viên sân', CS1, 'qlsan');
    staff('nvsan2', 'Lý Văn Tám', '0900000011', 'nvsan2', ['NV_SAN'], 'KTS', 'Nhân viên sân', CS2, 'qlsan');
    staff('chiakhoa', 'Đỗ Thị Chín', '0900000012', 'chiakhoa', ['GIU_CHIA_KHOA'], 'KTS', 'Người giữ chìa khóa', CS1, 'qlsan');
    staff('ktsan', 'Mai Văn Mười', '0900000013', 'ktsan', ['KT_SAN'], 'KTS', 'Người kiểm tra sân', CS1, 'qlsan');
    staff('kythuat', 'Phan Quốc Bảo', '0900000014', 'kythuat', ['KY_THUAT'], 'CN', 'Nhân viên kỹ thuật', null, 'giamdoc');
    staff('kiemsoat', 'Dương Thị Thu', '0900000015', 'kiemsoat', ['KIEM_SOAT'], 'BGD', 'Kiểm soát nội bộ');
    staff('gvlt', 'Ngô Văn Sơn', '0900000016', 'gvlt', ['GV_LT'], 'DT', 'Giáo viên lý thuyết', null, 'giaovu');
    staff('gvth', 'Huỳnh Văn Lực', '0900000017', 'gvth', ['GV_TH'], 'DT', 'Giáo viên thực hành', CS1, 'giaovu');
    staff('gv3', 'Tạ Thị Hạnh', '0900000018', 'gvhanh', ['GV_LT', 'GV_TH'], 'DT', 'Giáo viên', null, 'giaovu');
    staff('coithi', 'Vũ Đức Anh', '0900000019', 'coithi', ['COI_THI'], 'DT', 'Người coi thi', null, 'giaovu');
    staff('ktbuoi', 'Lâm Thị Kiều', '0900000020', 'ktbuoihoc', ['KT_BUOI_HOC'], 'BGD', 'Người kiểm tra buổi học', CS1);
    staff('truongbp', 'Châu Văn Hải', '0900000021', 'doitruong', ['QL_TRUC_TIEP'], 'DX1', 'Đội trưởng đội xe');
    // Học viên nội bộ (tài xế, tiếp viên)
    const NB = ['nb1', 'nb2', 'nb3', 'nb4', 'nb5'];
    [['nb1', 'Tô Văn Khoa', 'DX1', 'Tài xế'], ['nb2', 'La Văn Thành', 'DX1', 'Tài xế'], ['nb3', 'Kiều Văn Nam', 'DX1', 'Tài xế'], ['nb4', 'Đinh Thị Yến', 'TV', 'Tiếp viên'], ['nb5', 'Giang Thị Oanh', 'TV', 'Tiếp viên']].forEach((x, i) => { staff(x[0], x[1], '09000001' + String(i + 1).padStart(2, '0'), '09000001' + String(i + 1).padStart(2, '0'), ['HV_NOI_BO'], x[2], x[3], null, x[2] === 'DX1' ? 'truongbp' : null); });
    // Học viên bên ngoài
    const HV = [['hv1', 'Nguyễn Văn An'], ['hv2', 'Trần Thị Bình'], ['hv3', 'Lê Văn Cường'], ['hv4', 'Phạm Thị Dung'], ['hv5', 'Hoàng Văn Em'], ['hv6', 'Vũ Thị Giang'], ['hv7', 'Đỗ Văn Hùng'], ['hv8', 'Bùi Thị Khánh'], ['hv9', 'Đặng Văn Long'], ['hv10', 'Ngô Thị My'], ['hv11', 'Dương Văn Nghĩa'], ['hv12', 'Lý Thị Oanh'], ['hv13', 'Mai Văn Phát'], ['hv14', 'Tạ Thị Quyên']];
    HV.forEach((x, i) => { person(x[0], x[1], '09000002' + String(i + 1).padStart(2, '0')); account(x[0], '09000002' + String(i + 1).padStart(2, '0'), ['HV_NGOAI']); });
    // Khách thuê lẻ
    person('kt1', 'Khách lẻ 0301', '0900000301'); account('kt1', '0900000301', ['KHACH_THUE']);
    person('kt2', 'Khách lẻ 0302', '0900000302'); account('kt2', '0900000302', ['KHACH_THUE']);
    person('kt3', 'Khách lẻ 0303', '0900000303'); account('kt3', '0900000303', ['KHACH_THUE']);

    /* --- Danh mục đào tạo --- */
    const DM = {}; const dm = (k, ma, ten, cha, tt) => (DM[k] = ins('danh_muc', { cha_id: cha ? DM[cha] : null, ma, ten, thu_tu: tt, trang_thai: 'Đang hoạt động' }));
    dm('moto', 'MOTO', 'Đào tạo lái xe mô tô', null, 1); dm('a1', 'A1', 'Hạng A1', 'moto', 1); dm('a', 'A', 'Hạng A', 'moto', 2);
    dm('oto', 'OTO', 'Đào tạo lái xe ô tô', null, 2); dm('b', 'B', 'Hạng B', 'oto', 1);
    dm('nv', 'NVVT', 'Nghiệp vụ vận tải', null, 3); dm('tv', 'TIEPVIEN', 'Nghiệp vụ tiếp viên xe buýt', 'nv', 1);
    dm('nb', 'NOIBO', 'Đào tạo nội bộ', null, 4); dm('at', 'ANTOAN', 'An toàn và văn hóa phục vụ', 'nb', 1);
    dm('th', 'TINHOC', 'Tin học', null, 5); dm('vp', 'THVP', 'Tin học văn phòng', 'th', 1);

    /* --- Giáo viên và năng lực giảng dạy --- */
    const GV = {}; [['gvlt', 'GV001', 'Lý thuyết'], ['gvth', 'GV002', 'Thực hành'], ['gv3', 'GV003', 'Cả hai']].forEach((g) => (GV[g[0]] = ins('giao_vien', { ho_so_id: HS[g[0]], ma_giao_vien: g[1], loai: g[2], trang_thai: 'Đang dạy' })));
    const nl = (g, k, han) => ins('nang_luc_giang_day', { giao_vien_id: GV[g], danh_muc_id: DM[k], so_giay_chung_nhan: 'GCN-MAU-' + g.toUpperCase() + '-' + k.toUpperCase(), ngay_het_han: han });
    nl('gvlt', 'a1', d(400)); nl('gvlt', 'b', d(20)); nl('gvlt', 'tv', d(300)); nl('gvlt', 'at', d(300)); nl('gvth', 'a1', d(200)); nl('gvth', 'b', d(-5)); nl('gv3', 'a1', d(500)); nl('gv3', 'b', d(500)); nl('gv3', 'tv', d(500));

    /* --- Tài nguyên: sân tập, phương tiện, phòng học --- */
    const LT = {}; [['SAN', 'Sân tập', 0, 0, 0], ['XE_MAY_A1', 'Xe máy hạng A1', 1, 0, 1], ['O_TO_B', 'Ô tô hạng B', 1, 1, 0], ['PHONG', 'Phòng học', 0, 0, 0], ['THIET_BI', 'Thiết bị', 0, 0, 0]].forEach((l) => (LT[l[0]] = ins('loai_tai_nguyen', { ma: l[0], ten: l[1], can_giao_nhan: l[2], co_dinh_vi: l[3], co_chia_khoa: l[4] })));
    const TN = {}; const tn = (k, loai, dd, ma, ten, o) => (TN[k] = ins('tai_nguyen', Object.assign({ loai_id: LT[loai], dia_diem_id: dd, ma, ten, ngay_su_dung: d(-300), trang_thai: 'Sẵn sàng' }, o || {})));
    tn('san1', 'SAN', CS1, 'SAN-01', 'Sân mô tô A1 - Cơ sở 1', { suc_chua_mac_dinh: 6, ma_qr: 'SAN-01' }); tn('san2', 'SAN', CS1, 'SAN-02', 'Sân ô tô - Cơ sở 1', { suc_chua_mac_dinh: 4, ma_qr: 'SAN-02' }); tn('san3', 'SAN', CS2, 'SAN-03', 'Sân tổng hợp - Cơ sở 2', { suc_chua_mac_dinh: 5, ma_qr: 'SAN-03' });
    for (let i = 1; i <= 5; i++) tn('xm' + i, 'XE_MAY_A1', CS1, 'XM-0' + i, 'Xe máy tập lái số ' + i, { bien_so: `59-X1 000.0${i}`, hang_dao_tao_id: DM.a1, san_mac_dinh_id: TN.san1 });
    for (let i = 1; i <= 3; i++) tn('ot' + i, 'O_TO_B', CS1, 'OT-0' + i, 'Ô tô tập lái số ' + i, { bien_so: `51A-000.0${i}`, hang_dao_tao_id: DM.b, san_mac_dinh_id: TN.san2, ma_thiet_bi_dinh_vi: 'GPS-MAU-0' + i });
    tn('ot4', 'O_TO_B', CS2, 'OT-04', 'Ô tô tập lái số 4', { bien_so: '51A-000.04', hang_dao_tao_id: DM.b, san_mac_dinh_id: TN.san3, ma_thiet_bi_dinh_vi: 'GPS-MAU-04' }); tn('xm6', 'XE_MAY_A1', CS2, 'XM-06', 'Xe máy tập lái số 6', { bien_so: '59-X1 000.06', hang_dao_tao_id: DM.a1, san_mac_dinh_id: TN.san3 });
    tn('p101', 'PHONG', CS1, 'P101', 'Phòng học 101'); tn('p102', 'PHONG', CS1, 'P102', 'Phòng học 102'); tn('pm', 'PHONG', CS1, 'PM01', 'Phòng máy thi lý thuyết');
    ins('suc_chua_khung_gio', { san_id: TN.san1, thu_trong_tuan: 'Thứ 7', gio_bat_dau: '07:00', gio_ket_thuc: '12:00', suc_chua_toi_da: 8, dang_ap_dung: 1 }); ins('suc_chua_khung_gio', { san_id: TN.san1, thu_trong_tuan: 'Chủ nhật', gio_bat_dau: '07:00', gio_ket_thuc: '12:00', suc_chua_toi_da: 8, dang_ap_dung: 1 }); ins('suc_chua_khung_gio', { san_id: TN.san2, ngay_ap_dung: d(2), gio_bat_dau: '13:00', gio_ket_thuc: '17:00', suc_chua_toi_da: 1, dang_ap_dung: 1 });
    ins('tam_ngung', { tai_nguyen_id: TN.xm5, tu_luc: at(0, '00:00'), den_luc: at(3, '23:59'), ly_do: 'Bảo dưỡng', ghi_chu: 'Dữ liệu mẫu' });

    /* --- Khách hàng thuê, giá --- */
    const KH1 = ins('khach_hang', { ma: 'KH0001', loai: 'Đơn vị', ten: 'Công ty TNHH Vận tải Mẫu', ma_so_thue: '0300000000', so_dien_thoai: '0900000401', dia_chi: 'TP. Hồ Chí Minh (mẫu)', email: 'ketoan@vantaimau.example', nguoi_lien_he: 'Anh Tuấn', trang_thai: 'Đang hoạt động' });
    ins('khach_hang', { ma: 'KH0002', loai: 'Cá nhân', ten: 'Khách lẻ 0301', ho_so_id: HS.kt1, so_dien_thoai: '0900000301', trang_thai: 'Đang hoạt động' });
    const gia = (o) => ins('bang_don_gia_thue', Object.assign({ ngay_ap_dung: d(-90), dang_ap_dung: 1 }, o));
    gia({ san_id: TN.san1, don_gia_gio: 20000, don_gia_giao_vien: 150000, ghi_chu: 'Giá chung (số mẫu): theo phương tiện x giờ' }); gia({ san_id: TN.san2, don_gia_gio: 50000, don_gia_giao_vien: 200000, ghi_chu: 'Giá chung (số mẫu)' }); gia({ san_id: TN.san3, don_gia_gio: 30000, don_gia_giao_vien: 150000, ghi_chu: 'Giá chung (số mẫu)' });
    gia({ loai_tai_nguyen_id: LT.XE_MAY_A1, don_gia_gio: 40000, ghi_chu: 'Giá chung (số mẫu)' }); gia({ loai_tai_nguyen_id: LT.O_TO_B, don_gia_gio: 250000, ghi_chu: 'Giá chung (số mẫu)' }); gia({ loai_tai_nguyen_id: LT.O_TO_B, khach_hang_id: KH1, don_gia_gio: 200000, ghi_chu: 'Giá riêng theo thỏa thuận (số mẫu)' });
    ins('phuong_phap_tinh_tien', { ten: 'Tiền sân theo tổng phương tiện cộng tiền phương tiện theo giờ', ngay_ap_dung: d(-90), cach_tinh_tong: 'Tiền sân cộng tiền phương tiện', cach_tinh_san: 'Tổng số phương tiện nhân số giờ', cach_tinh_phuong_tien: 'Theo giờ của từng phương tiện', dang_ap_dung: 1 });
    ins('phuong_phap_tinh_tien', { ten: 'Trọn gói theo giờ cho đơn vị (mẫu)', khach_hang_id: KH1, san_id: TN.san3, ngay_ap_dung: d(-30), cach_tinh_tong: 'Trọn gói theo giờ', don_gia_tron_goi: 400000, dang_ap_dung: 1 });
    const UD = ins('uu_dai', { ma: 'HOCVIENCU', loai: 'Phần trăm', gia_tri: 10, dieu_kien: 'Học viên cũ (mẫu)', so_luot: 50, tu_ngay: d(-30), den_ngay: d(60) }); ins('uu_dai', { ma: 'GIAM100', loai: 'Số tiền', gia_tri: 100000, dieu_kien: 'Mã đã hết hạn (mẫu)', so_luot: 10, tu_ngay: d(-60), den_ngay: d(-1) });

    /* --- Video và câu hỏi ôn tập --- */
    const VD = {}; const vid = (k, ten, s, tt, nguon) => (VD[k] = ins('video', { ten, nguon: nguon || 'Máy chủ riêng', duong_dan: nguon === 'YouTube' ? 'https://www.youtube.com/watch?v=VIDEO_MAU' : `media/${k}.mp4`, thoi_luong_giay: s, cong_khai: nguon === 'YouTube' ? 1 : 0, trang_thai: tt || 'Sẵn sàng' }));
    vid('v1', 'Quy tắc giao thông cơ bản', 60); vid('v2', 'Hệ thống biển báo đường bộ', 45); vid('v3', 'Kỹ thuật lái xe mô tô an toàn', 50); vid('v4', 'Văn hóa phục vụ hành khách', 40); vid('v5', 'An toàn lao động tại bến bãi', 40); vid('v6', 'Làm quen bảng tính', 40); vid('v7', 'Xử lý tình huống trên xe buýt', 45);
    vid('v8', 'Video đang chờ xử lý (mẫu)', 120, 'Đang xử lý'); vid('v9', 'Video xử lý lỗi (mẫu)', 120, 'Lỗi xử lý'); vid('v10', 'Giới thiệu trung tâm (YouTube, công khai)', 30, 'Sẵn sàng', 'YouTube');
    const QA = [['Khi gặp đèn tín hiệu màu đỏ, người điều khiển phương tiện phải làm gì?', ['Dừng lại trước vạch dừng', 'Giảm tốc độ rồi đi tiếp', 'Đi tiếp nếu đường vắng', 'Bấm còi rồi đi tiếp'], 'A'], ['Người điều khiển xe mô tô phải đội mũ bảo hiểm khi nào?', ['Chỉ khi đi đường dài', 'Khi tham gia giao thông', 'Chỉ khi trời mưa', 'Khi có cảnh sát giao thông'], 'B'], ['Trước khi chuyển hướng, người lái xe phải làm gì?', ['Tăng tốc độ', 'Bấm còi liên tục', 'Giảm tốc độ và có tín hiệu báo hướng rẽ', 'Không cần làm gì'], 'C'], ['Biển báo hình tròn, viền đỏ, nền trắng thường là loại biển gì?', ['Biển chỉ dẫn', 'Biển hiệu lệnh', 'Biển báo nguy hiểm', 'Biển báo cấm'], 'D'], ['Khoảng cách an toàn với xe phía trước phụ thuộc vào điều gì?', ['Tốc độ và điều kiện mặt đường', 'Màu sơn của xe', 'Thời gian trong ngày', 'Loại nhiên liệu'], 'A']];
    Object.keys(VD).slice(0, 7).forEach((k, vi) => QA.forEach((c, i) => ins('cau_hoi_on_tap', { video_id: VD[k], thu_tu: i + 1, noi_dung: `${c[0]}`, phuong_an: JSON.stringify(c[1]), dap_an_dung: c[2], giai_thich: `Đáp án đúng là ${c[2]}: ${c[1]['ABCD'.indexOf(c[2])]}. (Câu hỏi mẫu của video ${vi + 1})` })));
    ins('moc_dung_video', { video_id: VD.v1, giay_thu: 20, cau_hoi_on_tap_id: 1 });

    /* --- Ngân hàng câu hỏi, bộ câu hỏi, cấu hình đề thi (câu hỏi mẫu do VPPOS soạn để chạy thử, không phải bộ câu hỏi ban hành) --- */
    const NH = {}; [['KN', 'Khái niệm và quy tắc giao thông'], ['BB', 'Biển báo đường bộ'], ['SH', 'Sa hình và kỹ thuật lái xe'], ['VH', 'Văn hóa và đạo đức người lái xe'], ['NV', 'Nghiệp vụ vận tải hành khách']].forEach((n) => (NH[n[0]] = ins('nhom_cau_hoi', { ma: n[0], ten: n[1] })));
    const BANK = {
      KN: [['Người tham gia giao thông phải đi bên nào theo chiều đi của mình?', ['Bên phải', 'Bên trái', 'Giữa đường', 'Bên nào cũng được'], 'A', 0], ['Hành vi điều khiển xe khi trong máu hoặc hơi thở có nồng độ cồn có bị cấm không?', ['Không bị cấm', 'Chỉ cấm với ô tô', 'Bị nghiêm cấm', 'Chỉ cấm ban đêm'], 'C', 1], ['Khi có tín hiệu của xe ưu tiên đang làm nhiệm vụ, người lái xe phải làm gì?', ['Tăng tốc đi trước', 'Giảm tốc độ, đi sát lề phải hoặc dừng lại nhường đường', 'Giữ nguyên tốc độ', 'Bấm còi báo hiệu'], 'B', 1], ['Người lái xe có được sử dụng điện thoại cầm tay khi đang điều khiển xe mô tô không?', ['Được', 'Không được', 'Được khi đường vắng', 'Được khi đi chậm'], 'B', 1], ['Tại nơi giao nhau không có tín hiệu, xe nào được quyền đi trước?', ['Xe đến từ bên phải', 'Xe lớn hơn', 'Xe đi nhanh hơn', 'Xe bấm còi trước'], 'A', 0], ['Vạch kẻ đường liền nét màu vàng ở giữa đường có ý nghĩa gì?', ['Được phép lấn làn', 'Phân chia hai chiều xe chạy, không được đè vạch', 'Chỉ dẫn chỗ đỗ xe', 'Vạch trang trí'], 'B', 0], ['Khi vượt xe khác, người lái xe phải vượt về bên nào?', ['Bên phải', 'Bên trái, trừ trường hợp được quy định khác', 'Bên nào trống', 'Không được vượt'], 'B', 0], ['Xe mô tô có được chở quá số người quy định không?', ['Được nếu đi gần', 'Không được, trừ trường hợp đặc biệt theo quy định', 'Được vào ban đêm', 'Được nếu là trẻ em bất kỳ'], 'B', 0]],
      BB: [['Biển báo hình tam giác đều, viền đỏ, nền vàng là loại biển gì?', ['Biển cấm', 'Biển hiệu lệnh', 'Biển báo nguy hiểm', 'Biển chỉ dẫn'], 'C', 0], ['Biển hình tròn nền xanh lam có hình vẽ màu trắng là loại biển gì?', ['Biển hiệu lệnh', 'Biển cấm', 'Biển nguy hiểm', 'Biển phụ'], 'A', 0], ['Biển hình chữ nhật hoặc hình vuông nền xanh lam thường dùng để làm gì?', ['Cấm đi', 'Chỉ dẫn', 'Báo nguy hiểm', 'Hạn chế tốc độ'], 'B', 0], ['Gặp biển báo dừng lại, người lái xe phải làm gì?', ['Giảm tốc độ', 'Dừng lại', 'Đi tiếp nếu vắng', 'Bấm còi'], 'B', 1], ['Biển phụ thường được đặt ở đâu?', ['Phía trên biển chính', 'Phía dưới biển chính để thuyết minh bổ sung', 'Cách biển chính 100 mét', 'Ở bên kia đường'], 'B', 0], ['Biển báo tốc độ tối đa cho phép có ý nghĩa gì?', ['Tốc độ khuyến nghị', 'Không được chạy quá tốc độ ghi trên biển', 'Tốc độ tối thiểu', 'Chỉ áp dụng cho ô tô'], 'B', 0]],
      SH: [['Khi vào đường cong, người lái xe mô tô nên làm gì?', ['Tăng ga trong cua', 'Giảm tốc độ trước khi vào cua', 'Phanh gấp trong cua', 'Tắt máy'], 'B', 0], ['Khi phanh xe mô tô, nên sử dụng phanh như thế nào?', ['Chỉ phanh trước', 'Chỉ phanh sau', 'Phối hợp cả phanh trước và phanh sau', 'Không dùng phanh'], 'C', 0], ['Trước khi khởi hành, người lái xe cần kiểm tra gì?', ['Phanh, đèn, còi, lốp', 'Màu sơn', 'Hãng sản xuất', 'Không cần kiểm tra'], 'A', 0], ['Trong bài thi sa hình, đè vạch giới hạn sẽ bị gì?', ['Được cộng điểm', 'Bị trừ điểm', 'Không ảnh hưởng', 'Được thi lại ngay'], 'B', 0], ['Khi đi qua đoạn đường trơn, người lái xe nên làm gì?', ['Tăng tốc', 'Giảm tốc độ, không phanh gấp', 'Đánh lái gấp', 'Bóp phanh trước thật mạnh'], 'B', 0], ['Khi dừng xe trên dốc, cần chú ý điều gì?', ['Giữ phanh chắc chắn', 'Thả trôi xe', 'Tắt đèn', 'Bấm còi liên tục'], 'A', 0]],
      VH: [['Khi xảy ra va chạm giao thông, người lái xe có văn hóa nên làm gì?', ['Rời khỏi hiện trường', 'Dừng lại, giúp đỡ người bị nạn và báo cơ quan chức năng', 'To tiếng với người khác', 'Chụp ảnh rồi đi'], 'B', 1], ['Nhường đường cho người đi bộ tại vạch qua đường là hành vi gì?', ['Không cần thiết', 'Văn hóa và đúng quy định', 'Chỉ làm khi có cảnh sát', 'Làm chậm giao thông'], 'B', 0], ['Người lái xe nên có thái độ thế nào khi bị xe khác xin vượt?', ['Tăng tốc không cho vượt', 'Giảm tốc độ, đi sát về bên phải cho xe sau vượt khi an toàn', 'Đánh võng', 'Bấm còi'], 'B', 0], ['Sử dụng còi xe trong khu dân cư ban đêm cần lưu ý gì?', ['Bấm còi thoải mái', 'Hạn chế, không bấm còi trong khoảng thời gian bị cấm', 'Bấm còi hơi', 'Luôn bấm còi khi vượt'], 'B', 0]],
      NV: [['Khi hành khách lớn tuổi lên xe buýt, tiếp viên nên làm gì?', ['Không quan tâm', 'Hỗ trợ lên xe và sắp xếp chỗ ngồi ưu tiên', 'Yêu cầu đứng phía sau', 'Thu thêm tiền'], 'B', 0], ['Tài xế xe buýt phải dừng đón trả khách ở đâu?', ['Bất kỳ nơi nào khách vẫy', 'Đúng trạm dừng, nhà chờ quy định', 'Giữa ngã tư', 'Trên cầu'], 'B', 1], ['Khi hành khách phản ánh, nhân viên phục vụ nên làm gì?', ['Tranh cãi', 'Lắng nghe, ghi nhận và báo lại theo quy trình', 'Bỏ qua', 'Mời khách xuống xe'], 'B', 0], ['Trước khi xe rời trạm, tài xế cần kiểm tra gì?', ['Cửa xe đã đóng, hành khách đã ổn định', 'Số tiền vé', 'Điện thoại', 'Không cần kiểm tra'], 'A', 0], ['Phương châm phục vụ của SaigonBus là gì?', ['Nhanh là chính', 'Chuyên nghiệp - Văn minh', 'Giá rẻ nhất', 'Đông khách nhất'], 'B', 0], ['Giá trị dịch vụ của SaigonBus gồm những gì?', ['An toàn - Đúng giờ - Thân thiện', 'Nhanh - Rẻ - Đẹp', 'Xa - Lâu - Bền', 'Mới - Lạ - Vui'], 'A', 0]] };
    const BO1 = ins('bo_cau_hoi', { danh_muc_id: DM.moto, ten: 'Bộ câu hỏi mẫu lái xe mô tô năm 2026', ap_dung_tu: d(-200), trang_thai: 'Đang áp dụng' }), BO2 = ins('bo_cau_hoi', { danh_muc_id: DM.nv, ten: 'Bộ câu hỏi mẫu nghiệp vụ và nội bộ năm 2026', ap_dung_tu: d(-200), trang_thai: 'Đang áp dụng' });
    ins('bo_cau_hoi', { danh_muc_id: DM.moto, ten: 'Bộ câu hỏi mẫu năm 2024 (đã ngừng)', ap_dung_tu: d(-900), ap_dung_den: d(-201), trang_thai: 'Ngừng áp dụng' });
    let soCau = 0; Object.keys(BANK).forEach((k) => BANK[k].forEach((c) => { const id = ins('cau_hoi', { nhom_id: NH[k], so_cau: ++soCau, noi_dung: c[0], phuong_an: JSON.stringify(c[1]), dap_an_dung: c[2], diem_liet: c[3], giai_thich: null, dang_su_dung: 1 }); ins('bo_cau_hoi_chi_tiet', { bo_cau_hoi_id: k === 'NV' ? BO2 : BO1, cau_hoi_id: id }); if (k === 'VH') ins('bo_cau_hoi_chi_tiet', { bo_cau_hoi_id: BO2, cau_hoi_id: id }); }));
    const CH = {}; const ch = (k, ma, dmk, bo, dung, tong, phut, dat, nhom, tt) => { CH[k] = ins('cau_hinh_de_thi', { ma, danh_muc_id: DM[dmk], bo_cau_hoi_id: bo, dung_cho: dung, ngay_bat_dau: d(-100), tong_so_cau: tong, thoi_gian_phut: phut, so_cau_dat: dat, bat_buoc_diem_liet: 1, trang_thai: tt || 'Đang áp dụng' }); nhom.forEach((n) => ins('cau_hinh_nhom', { cau_hinh_id: CH[k], nhom_id: NH[n[0]], so_cau: n[1], chi_lay_diem_liet: n[2] || 0 })); };
    ch('tt_a1', 'THITHU-A1', 'a1', BO1, 'Thi thử', 10, 8, 8, [['KN', 4], ['BB', 3], ['SH', 2], ['VH', 1]]);
    ch('kt_a1', 'KIEMTRA-A1', 'a1', BO1, 'Kiểm tra trong khóa', 5, 5, 4, [['KN', 2], ['BB', 2], ['SH', 1]]);
    ch('ct_a1', 'CHINHTHUC-A1', 'a1', BO1, 'Thi chính thức', 10, 10, 8, [['KN', 4], ['BB', 3], ['SH', 2], ['VH', 1]]);
    ch('tt_b', 'THITHU-B', 'b', BO1, 'Thi thử', 12, 10, 10, [['KN', 5], ['BB', 4], ['SH', 2], ['VH', 1]]);
    ch('kt_nb', 'KIEMTRA-NOIBO', 'at', BO2, 'Kiểm tra trong khóa', 5, 5, 4, [['NV', 4], ['VH', 1]]);
    ch('tt_nv', 'THITHU-TIEPVIEN', 'tv', BO2, 'Thi thử', 6, 6, 5, [['NV', 5], ['VH', 1]]);
    ch('loi', 'MAU-CAU-HINH-LOI', 'a', BO1, 'Thi thử', 20, 15, 16, [['KN', 9], ['BB', 9]], 'Ngừng áp dụng');

    /* --- Chương trình đào tạo, phiên bản, khung --- */
    const CT = {}, PBN = {}, BH = {};
    const prog = (k, ma, ten, dmk, dt, bb, o) => { CT[k] = ins('chuong_trinh', { danh_muc_id: DM[dmk], ma, ten, doi_tuong: dt, bat_buoc_nguoi_moi: bb ? 1 : 0 }); PBN[k] = ins('phien_ban_chuong_trinh', Object.assign({ chuong_trinh_id: CT[k], so_phien_ban: '1.0', can_cu_phap_ly: 'Dữ liệu mẫu - chờ Saigon Bus cung cấp số văn bản', hieu_luc_tu: d(-180), thoi_gian_dao_tao: '4 tuần', ty_le_dat_on_tap: 80, so_lan_lam_toi_da: 3, ty_le_giai_dap: 50, ty_le_chuyen_can: 80, so_lan_thi_lai: 2, ty_le_phi_hoc_lai: 0.5, hoc_tuan_tu: 1, cho_hoc_sau_ket_thuc: 0, thoi_han_luu_ho_so: 5, ty_le_phut_co_mat: 80, trang_thai: 'Đang áp dụng' }, o || {})); };
    const hp = (k, ten, tt, gio) => ins('hoc_phan', { phien_ban_id: PBN[k], ten, thu_tu: tt, so_gio: gio });
    const bai = (key, hpid, ten, loai, tt, o) => (BH[key] = ins('bai_hoc', Object.assign({ hoc_phan_id: hpid, ten, loai, thoi_luong_phut: 45, bat_buoc: 1, thu_tu: tt }, o || {})));
    prog('a1', 'CT-A1', 'Đào tạo lái xe mô tô hạng A1', 'a1', 'Bên ngoài', 0);
    let h = hp('a1', 'Học phần 1: Lý thuyết', 1, 8); bai('a1_1', h, 'Bài 1: Quy tắc giao thông cơ bản', 'Video', 1, { video_id: VD.v1 }); bai('a1_2', h, 'Bài 2: Hệ thống biển báo', 'Video', 2, { video_id: VD.v2 }); bai('a1_3', h, 'Bài 3: Ôn tập lý thuyết tại lớp', 'Tại lớp', 3); bai('a1_4', h, 'Bài 4: Kiểm tra cuối học phần', 'Kiểm tra', 4, { cau_hinh_de_thi_id: CH.kt_a1 });
    h = hp('a1', 'Học phần 2: Thực hành', 2, 8); bai('a1_5', h, 'Bài 5: Kỹ thuật lái xe mô tô an toàn', 'Video', 1, { video_id: VD.v3 }); bai('a1_6', h, 'Bài 6: Thực hành sa hình', 'Thực hành', 2);
    [['Độ tuổi', '18', 0], ['Giấy tờ', 'Căn cước công dân', 0], ['Giấy tờ', 'Ảnh chân dung', 0], ['Giấy tờ', 'Giấy khám sức khỏe', 1]].forEach((x) => ins('dieu_kien_dau_vao', { phien_ban_id: PBN.a1, loai: x[0], gia_tri: x[1], cho_nop_sau: x[2] }));
    prog('b', 'CT-B', 'Đào tạo lái xe ô tô hạng B', 'b', 'Bên ngoài', 0, { thoi_gian_dao_tao: '12 tuần' });
    h = hp('b', 'Học phần 1: Lý thuyết', 1, 40); bai('b_1', h, 'Bài 1: Quy tắc giao thông cơ bản', 'Video', 1, { video_id: VD.v1 }); bai('b_2', h, 'Bài 2: Lớp trực tuyến giải đáp luật', 'Trực tuyến có giáo viên', 2); h = hp('b', 'Học phần 2: Thực hành', 2, 80); bai('b_3', h, 'Bài 3: Thực hành lái xe trong sân', 'Thực hành', 1);
    [['Độ tuổi', '18', 0], ['Giấy tờ', 'Căn cước công dân', 0], ['Giấy tờ', 'Giấy khám sức khỏe', 0]].forEach((x) => ins('dieu_kien_dau_vao', { phien_ban_id: PBN.b, loai: x[0], gia_tri: x[1], cho_nop_sau: x[2] }));
    prog('nb', 'CT-NB-AT', 'An toàn và văn hóa phục vụ cho người mới', 'at', 'Nội bộ', 1, { thoi_gian_dao_tao: '3 giờ', ty_le_chuyen_can: null, so_lan_thi_lai: null, ty_le_phi_hoc_lai: 0 });
    h = hp('nb', 'Học phần 1: An toàn và văn hóa', 1, 3); bai('nb_1', h, 'Bài 1: Văn hóa phục vụ hành khách', 'Video', 1, { video_id: VD.v4 }); bai('nb_2', h, 'Bài 2: An toàn lao động tại bến bãi', 'Video', 2, { video_id: VD.v5 }); bai('nb_3', h, 'Bài 3: Kiểm tra cuối khóa', 'Kiểm tra', 3, { cau_hinh_de_thi_id: CH.kt_nb });
    prog('tv', 'CT-TV', 'Nghiệp vụ tiếp viên xe buýt', 'tv', 'Cả hai', 0, { thoi_gian_dao_tao: '2 tuần', hoc_tuan_tu: 0 });
    h = hp('tv', 'Học phần 1: Nghiệp vụ', 1, 16); bai('tv_1', h, 'Bài 1: Xử lý tình huống trên xe buýt', 'Video', 1, { video_id: VD.v7 }); bai('tv_2', h, 'Bài 2: Lớp trực tuyến có giáo viên', 'Trực tuyến có giáo viên', 2);
    prog('th', 'CT-THVP', 'Tin học văn phòng cơ bản', 'vp', 'Bên ngoài', 0, { thoi_gian_dao_tao: 'Tự học', ty_le_chuyen_can: null });
    h = hp('th', 'Học phần 1: Bảng tính', 1, 4); bai('th_1', h, 'Bài 1: Làm quen bảng tính', 'Video', 1, { video_id: VD.v6 });
    // Chương trình còn ở bản Nháp để thử Quy trình 1
    CT.a = ins('chuong_trinh', { danh_muc_id: DM.a, ma: 'CT-A', ten: 'Đào tạo lái xe mô tô hạng A (đang soạn)', doi_tuong: 'Bên ngoài', bat_buoc_nguoi_moi: 0 }); PBN.a = ins('phien_ban_chuong_trinh', { chuong_trinh_id: CT.a, so_phien_ban: '1.0', can_cu_phap_ly: 'Dữ liệu mẫu - chờ Saigon Bus cung cấp số văn bản', hieu_luc_tu: d(10), ty_le_dat_on_tap: 80, so_lan_lam_toi_da: 3, hoc_tuan_tu: 1, cho_hoc_sau_ket_thuc: 0, trang_thai: 'Nháp' });
    h = hp('a', 'Học phần 1: Lý thuyết', 1, 8); ins('bai_hoc', { hoc_phan_id: h, ten: 'Bài 1: Bài học chưa gắn video (mẫu)', loai: 'Video', thoi_luong_phut: 30, bat_buoc: 1, thu_tu: 1 });
    ins('khoa_bat_buoc', { chuc_danh: 'Tài xế', chuong_trinh_id: CT.nb, so_ngay_han: 14 }); ins('khoa_bat_buoc', { chuc_danh: 'Tiếp viên', chuong_trinh_id: CT.nb, so_ngay_han: 14 });
    ins('tai_lieu', { chuong_trinh_id: CT.a1, ten: 'Sổ tay ôn tập lý thuyết hạng A1 (mẫu)', duong_dan: 'docs/so-tay-a1.pdf', dang_hien_thi: 1 }); ins('tai_lieu', { chuong_trinh_id: CT.nb, ten: 'Quy tắc ứng xử của nhân viên phục vụ (mẫu)', duong_dan: 'docs/quy-tac-ung-xu.pdf', dang_hien_thi: 1 });

    /* --- Bảng giá học phí (số mẫu) --- */
    const bg = (k, tien, o) => ins('bang_gia_hoc_phi', Object.assign({ chuong_trinh_id: CT[k], hieu_luc_tu: d(-120), hoc_phi: tien, so_dot: 1 }, o || {}));
    ins('bang_gia_hoc_phi', { chuong_trinh_id: CT.a1, hieu_luc_tu: d(-400), hieu_luc_den: d(-121), hoc_phi: 1000000, so_dot: 1, phi_thi_lai: 80000 });
    bg('a1', 1200000, { phi_thi_lai: 100000 }); bg('b', 18000000, { so_dot: 2, ty_le_dot: '50,50', phi_thi_lai: 300000 }); bg('tv', 2500000); bg('th', 900000);

    /* --- Khóa học, lớp học --- */
    const KH = {}, LP = {};
    const khoa = (k, pk, ma, ten, a, b, c, e, ct, tt, o) => (KH[k] = ins('khoa_hoc', Object.assign({ phien_ban_id: PBN[pk], dia_diem_id: CS1, ma, ten, ngay_mo_tuyen_sinh: d(a), ngay_dong_tuyen_sinh: d(b), ngay_khai_giang: d(c), ngay_ket_thuc_du_kien: d(e), chi_tieu: ct, hoc_phi: (L.hocPhi(CT[pk], null, d(a)) || { hoc_phi: 0 }).hoc_phi, mo_ta: 'Khóa học mẫu để chạy thử.', trang_thai: tt, hinh_thuc_hoc: 'Học theo lớp' }, o || {})));
    const lop = (k, kk, ma, ten, a, b, ss, gv) => (LP[k] = ins('lop_hoc', { khoa_hoc_id: KH[kk], ma, ten, ngay_bat_dau: d(a), ngay_ket_thuc: d(b), si_so_toi_da: ss, giao_vien_chu_nhiem_id: GV[gv], trang_thai: 'Đang học' }));
    khoa('a1_0', 'a1', 'A1-K00', 'Mô tô A1 - Khóa 00 (đã chốt)', -90, -70, -60, -20, 20, 'Đã chốt kết quả'); lop('a1_0', 'a1_0', 'A1-K00-L1', 'Lớp A1-K00-L1', -60, -20, 20, 'gvlt');
    khoa('a1_1', 'a1', 'A1-K01', 'Mô tô A1 - Khóa 01 (đang học)', -40, -15, -10, 20, 20, 'Đang học'); lop('a1_1', 'a1_1', 'A1-K01-L1', 'Lớp A1-K01-L1', -10, 20, 6, 'gvlt');
    khoa('a1_2', 'a1', 'A1-K02', 'Mô tô A1 - Khóa 02 (đang tuyển sinh)', -5, 10, 14, 45, 4, 'Mở tuyển sinh'); lop('a1_2', 'a1_2', 'A1-K02-L1', 'Lớp A1-K02-L1', 14, 45, 2, 'gv3');
    khoa('a1_3', 'a1', 'A1-K03', 'Mô tô A1 - Khóa 03 (khai giảng tháng sau)', -2, 25, 30, 60, 30, 'Mở tuyển sinh'); lop('a1_3', 'a1_3', 'A1-K03-L1', 'Lớp A1-K03-L1', 30, 60, 15, 'gvlt');
    khoa('a1_n', 'a1', 'A1-K04', 'Mô tô A1 - Khóa 04 (bản nháp)', 5, 30, 40, 70, 30, 'Nháp');
    khoa('b_1', 'b', 'B-K01', 'Ô tô hạng B - Khóa 01', -10, 20, 25, 110, 15, 'Mở tuyển sinh'); lop('b_1', 'b_1', 'B-K01-L1', 'Lớp B-K01-L1', 25, 110, 10, 'gv3');
    khoa('nb_1', 'nb', 'NB-K01', 'An toàn và văn hóa phục vụ - Đợt 01', -30, 60, -25, 60, 200, 'Đang học', { hinh_thuc_hoc: 'Tự học trực tuyến' });
    khoa('tv_1', 'tv', 'TV-K01', 'Nghiệp vụ tiếp viên - Khóa 01', -30, -8, -7, 14, 20, 'Đang học'); lop('tv_1', 'tv_1', 'TV-K01-L1', 'Lớp TV-K01-L1', -7, 14, 20, 'gvlt');
    khoa('th_1', 'th', 'TH-K01', 'Tin học văn phòng cơ bản - Tự học', -20, 90, -20, 120, 500, 'Mở tuyển sinh', { hinh_thuc_hoc: 'Tự học trực tuyến' });

    /* --- Ghi danh, đơn hàng, thanh toán (đi qua đúng hàm nghiệp vụ để dữ liệu nhất quán) --- */
    let gdN = 0; const GD = {};
    const enroll = (key, hv, kk, kenh, o) => {
      o = o || {}; const noiBo = o.noi_bo; const k = get('khoa_hoc', KH[kk]);
      const id = ins('ghi_danh', { ho_so_id: HS[hv], khoa_hoc_id: KH[kk], loai_hoc_vien: noiBo ? 'Nội bộ' : 'Bên ngoài', kenh, han_hoan_thanh: o.han || null, tien_do: 0, trang_thai: 'Chờ thanh toán' }); GD[key] = id; gdN++;
      const don = L.taoDon({ loai: noiBo ? 'Đào tạo nội bộ' : 'Học phí', ho_so_id: HS[hv], dia_diem_id: CS1, lines: [{ dien_giai: `${noiBo ? 'Đào tạo nội bộ' : 'Học phí khóa học'} ${k.ma}`, thanh_tien: noiBo ? 0 : k.hoc_phi }], doi_tuong: 'Ghi danh', doi_tuong_id: id, hd: { ten: get('ho_so_ca_nhan', HS[hv]).ho_ten }, toi_thieu: o.toi_thieu || null });
      U('UPDATE ghi_danh SET don_hang_id=? WHERE id=?', [don, id]);
      if (!noiBo && o.tra !== 0) L.ghiThu(don, o.tra || k.hoc_phi, o.tien_mat ? 'Tiền mặt' : 'Mã QR', { ma_gd: o.tien_mat ? null : 'FT-MAU-' + String(1000 + gdN) });
      U('UPDATE ghi_danh SET trang_thai=?, lop_hoc_id=?, tien_do=?, ket_qua=?, ngay_chot=?, giay_to_thieu=? WHERE id=?', [o.tt, o.lop ? LP[o.lop] : null, o.td || 0, o.kq || null, o.kq ? at(-20, '16:00') : null, o.thieu || null, id]);
      return id;
    };
    // Khóa đã chốt: 2 Đạt (có chứng nhận), 1 Không đạt (để thử chuyển khóa)
    enroll('g0a', 'hv9', 'a1_0', 'Tại quầy', { tt: 'Đạt', lop: 'a1_0', td: 100, kq: 'Đạt' }); enroll('g0b', 'hv10', 'a1_0', 'Trực tuyến', { tt: 'Đạt', lop: 'a1_0', td: 100, kq: 'Đạt' }); enroll('g0c', 'hv11', 'a1_0', 'Tại quầy', { tt: 'Không đạt', lop: 'a1_0', td: 100, kq: 'Không đạt' });
    [['g0a', 'CN2026-00001', 'MAU0001A'], ['g0b', 'CN2026-00002', 'MAU0002B']].forEach((c) => ins('chung_nhan', { ghi_danh_id: GD[c[0]], so_chung_nhan: c[1].replace('2026', T.slice(0, 4)), ma_tra_cuu: c[2], ngay_cap: d(-19), trang_thai: 'Hiệu lực' }));
    // Khóa đang học
    enroll('g1', 'hv1', 'a1_1', 'Trực tuyến', { tt: 'Đang học', lop: 'a1_1' }); enroll('g2', 'hv2', 'a1_1', 'Tại quầy', { tt: 'Đang học', lop: 'a1_1', tien_mat: 1 }); enroll('g3', 'hv3', 'a1_1', 'Trực tuyến', { tt: 'Đang học', lop: 'a1_1' });
    enroll('g4', 'hv4', 'a1_1', 'Trực tuyến', { tt: 'Đủ điều kiện thi', lop: 'a1_1', td: 100 }); enroll('g5', 'hv5', 'a1_1', 'Tại quầy', { tt: 'Đủ điều kiện thi', lop: 'a1_1', td: 100 });
    // Khóa đang tuyển sinh (chỉ tiêu 4, đã có 3)
    enroll('g6', 'hv6', 'a1_2', 'Trực tuyến', { tt: 'Chờ duyệt hồ sơ' }); enroll('g7', 'hv7', 'a1_2', 'Tại quầy', { tt: 'Chờ xếp lớp', tien_mat: 1 }); enroll('g8', 'hv8', 'a1_2', 'Trực tuyến', { tt: 'Chờ bổ sung hồ sơ', thieu: 'Giấy khám sức khỏe' });
    enroll('g9', 'hv12', 'a1_3', 'Trực tuyến', { tt: 'Chờ thanh toán', tra: 0 }); U(`UPDATE don_hang SET han_thanh_toan=? WHERE id=(SELECT don_hang_id FROM ghi_danh WHERE id=?)`, [S.addMin(now, 23 * 60), GD.g9]);
    enroll('g10', 'hv13', 'b_1', 'Tại quầy', { tt: 'Chờ xếp lớp', tra: 9000000, toi_thieu: 9000000 });
    enroll('g11', 'hv14', 'tv_1', 'Trực tuyến', { tt: 'Đang học', lop: 'tv_1' });
    // Nội bộ
    enroll('n1', 'nb1', 'nb_1', 'Giao khóa học', { noi_bo: 1, tt: 'Đang học', han: d(10) }); enroll('n2', 'nb2', 'nb_1', 'Giao khóa học', { noi_bo: 1, tt: 'Đang học', han: d(-2) }); enroll('n3', 'nb3', 'nb_1', 'Giao khóa học', { noi_bo: 1, tt: 'Đạt', td: 100, kq: 'Đạt', han: d(10) });
    enroll('n4', 'nb4', 'tv_1', 'Giao khóa học', { noi_bo: 1, tt: 'Đang học', lop: 'tv_1', han: d(14) }); enroll('n5', 'nb5', 'tv_1', 'Giao khóa học', { noi_bo: 1, tt: 'Đang học', lop: 'tv_1', han: d(14) });
    // Giấy tờ
    ['hv6', 'hv8', 'hv1'].forEach((h2) => ['Căn cước công dân', 'Ảnh chân dung'].forEach((l) => ins('giay_to', { ho_so_id: HS[h2], loai: l, tep: `${l.replace(/ /g, '-')}-${h2}.jpg`, ket_qua_kiem_tra: h2 === 'hv1' ? 'Hợp lệ' : 'Chờ kiểm tra' })));
    ins('giay_to', { ho_so_id: HS.hv6, loai: 'Giấy khám sức khỏe', tep: 'giay-kham-suc-khoe-hv6.jpg', ket_qua_kiem_tra: 'Chờ kiểm tra' });
    Object.keys(HS).filter((k) => /^hv/.test(k)).forEach((k) => ins('dong_y_du_lieu', { ho_so_id: HS[k], phien_ban_dieu_khoan: '1.0', thoi_diem: at(-12, '09:00'), kenh: 'Cổng thông tin' }));

    /* --- Tiến độ học --- */
    const td = (g, b, tt, xa, lan, dl) => ins('tien_do_bai_hoc', { ghi_danh_id: GD[g], bai_hoc_id: BH[b], vi_tri_xa_nhat: xa, so_giay_da_xem: xa, phat_hien_tua: 0, so_lan_lam: lan || 0, diem_cao_nhat: tt === 'Đã hoàn thành' ? 100 : null, so_lan_dat_lai: dl || 0, trang_thai: tt, hoan_thanh_luc: tt === 'Đã hoàn thành' ? at(-3, '20:00') : null });
    td('g1', 'a1_1', 'Đã hoàn thành', 60, 1); td('g1', 'a1_2', 'Đang xem', 20); td('g2', 'a1_1', 'Chờ làm câu hỏi ôn tập', 60, 2);
    ['g4', 'g5'].forEach((g) => { ['a1_1', 'a1_2', 'a1_5'].forEach((b) => td(g, b, 'Đã hoàn thành', 60, 1)); });
    td('n1', 'nb_1', 'Đã hoàn thành', 40, 1); td('n1', 'nb_2', 'Đang xem', 15); td('n3', 'nb_1', 'Đã hoàn thành', 40, 1); td('n3', 'nb_2', 'Đã hoàn thành', 40, 2);
    U(`UPDATE ghi_danh SET tien_do=17 WHERE id=?`, [GD.g1]); U(`UPDATE ghi_danh SET tien_do=33 WHERE id=?`, [GD.n1]);

    /* --- Buổi học và điểm danh --- */
    const BU = {}; const buoi = (k, lp, bh, gv, a, b, ht, tt, o) => (BU[k] = ins('buoi_hoc', Object.assign({ lop_hoc_id: LP[lp], bai_hoc_id: bh ? BH[bh] : null, giao_vien_id: GV[gv], gio_bat_dau: a, gio_ket_thuc: b, hinh_thuc: ht, trang_thai: tt }, o || {})));
    const dd = (bk, g, kq, cach) => ins('diem_danh', { buoi_hoc_id: BU[bk], ghi_danh_id: GD[g], ket_qua: kq, cach_ghi_nhan: cach || 'Quét mã', gio_vao: get('buoi_hoc', BU[bk]).gio_bat_dau, so_lan_xac_nhan: 0 });
    buoi('p1', 'a1_1', 'a1_3', 'gvlt', at(-6, '07:00'), at(-6, '09:30'), 'Tại lớp', 'Đã kết thúc', { ca: 'Ca 1', phong_hoc_id: TN.p101, chot_luc: at(-6, '09:30'), mo_diem_danh_luc: at(-6, '06:50') });
    buoi('p2', 'a1_1', 'a1_6', 'gvth', at(-3, '13:00'), at(-3, '15:30'), 'Thực hành', 'Đã kết thúc', { ca: 'Ca 3', chot_luc: at(-3, '15:30'), mo_diem_danh_luc: at(-3, '12:50') });
    [['p1', 'g1', 'Có mặt'], ['p1', 'g2', 'Có mặt', 'Tích tay'], ['p1', 'g3', 'Vắng', 'Tự động'], ['p1', 'g4', 'Có mặt'], ['p1', 'g5', 'Có mặt'], ['p2', 'g1', 'Vắng có phép', 'Tự động'], ['p2', 'g2', 'Vắng', 'Tự động'], ['p2', 'g3', 'Vắng', 'Tự động'], ['p2', 'g4', 'Có mặt'], ['p2', 'g5', 'Có mặt']].forEach((x) => dd(x[0], x[1], x[2], x[3]));
    // Hôm nay: buổi tại lớp sắp bắt đầu, buổi thực hành, buổi trực tuyến
    buoi('t1', 'a1_1', 'a1_3', 'gvlt', S.addMin(slot, 0), S.addMin(slot, 120), 'Tại lớp', 'Đã lên lịch', { phong_hoc_id: TN.p101, ghi_chu: 'Buổi ôn tập và giải đáp' });
    buoi('t2', 'a1_1', 'a1_6', 'gvth', S.addMin(slot, 0), S.addMin(slot, 120), 'Thực hành', 'Đã lên lịch');
    buoi('t3', 'tv_1', 'tv_2', 'gv3', S.addMin(slot, 0), S.addMin(slot, 90), 'Trực tuyến có giáo viên', 'Đã lên lịch', { duong_dan_phong: 'https://phong-hoc-truc-tuyen.example/tv-k01' });
    buoi('f1', 'a1_1', 'a1_3', 'gvlt', at(2, '07:00'), at(2, '09:30'), 'Tại lớp', 'Đã lên lịch', { ca: 'Ca 1', phong_hoc_id: TN.p101 }); buoi('f2', 'a1_1', 'a1_6', 'gvth', at(3, '13:00'), at(3, '15:30'), 'Thực hành', 'Đã lên lịch', { ca: 'Ca 3' }); buoi('f3', 'tv_1', 'tv_2', 'gvlt', at(1, '18:30'), at(1, '21:00'), 'Trực tuyến có giáo viên', 'Đã lên lịch', { ca: 'Ca 5', duong_dan_phong: 'https://phong-hoc-truc-tuyen.example/tv-k01' });
    buoi('x1', 'tv_1', 'tv_2', 'gv3', at(-1, '18:30'), at(-1, '21:00'), 'Trực tuyến có giáo viên', 'Cần xếp lại', { ca: 'Ca 5', ghi_chu: 'Giáo viên không bắt đầu đúng giờ (mẫu)' });
    ins('yeu_cau_sua_diem_danh', { buoi_hoc_id: BU.p2, ghi_danh_id: GD.g2, gia_tri_truoc: 'Vắng', gia_tri_sau: 'Có mặt', ly_do: 'Học viên có mặt nhưng điện thoại hết pin, giáo viên quên tích tay (mẫu)', nguoi_gui_id: TK.gvth, trang_thai: 'Chờ duyệt' });
    ins('bien_ban_kiem_tra', { buoi_hoc_id: BU.p2, nguoi_kiem_tra_id: TK.ktbuoi, thoi_diem: at(-3, '14:00'), si_so_he_thong: 2, si_so_thuc_te: 1, giao_vien_co_mat: 1, nhan_xet: 'Thiếu 1 học viên so với điểm danh (mẫu)', tinh_trang_xu_ly: 'Chờ giải trình', han_giai_trinh: at(-2, '14:00') });
    // g4, g5 đủ điều kiện: bổ sung điểm danh bài tại lớp và kiểm tra trong khóa đã đạt
    ['g4', 'g5'].forEach((g) => ins('luot_thi', { ghi_danh_id: GD[g], ho_so_id: get('ghi_danh', GD[g]).ho_so_id, cau_hinh_id: CH.kt_a1, loai: 'Kiểm tra trong khóa', che_do: 'Thi theo đề', lan_thi: 1, mo_luc: at(-2, '20:00'), nop_luc: at(-2, '20:04'), so_cau_dung: 5, sai_diem_liet: 0, ket_qua: 'Đạt', phut_bu: 0, so_lan_roi_man_hinh: 0, trang_thai: 'Đã nộp bài' }));
    // Kết quả khóa đã chốt: lượt thi chính thức
    [['g0a', 9, 'Đạt'], ['g0b', 8, 'Đạt'], ['g0c', 5, 'Không đạt']].forEach((x) => ins('luot_thi', { ghi_danh_id: GD[x[0]], ho_so_id: get('ghi_danh', GD[x[0]]).ho_so_id, cau_hinh_id: CH.ct_a1, loai: 'Thi chính thức', che_do: 'Thi theo đề', lan_thi: x[2] === 'Đạt' ? 1 : 3, mo_luc: at(-21, '08:00'), nop_luc: at(-21, '08:09'), so_cau_dung: x[1], sai_diem_liet: 0, ket_qua: x[2], phut_bu: 0, so_lan_roi_man_hinh: 0, trang_thai: 'Đã chốt' }));
    // Ca thi hôm nay
    const CA = ins('ca_thi', { lop_hoc_id: LP.a1_1, cau_hinh_id: CH.ct_a1, nguoi_coi_thi_id: TK.coithi, dia_diem_id: CS1, gio_bat_dau: S.addMin(slot, 0), gio_ket_thuc: S.addMin(slot, 180), can_mo_bai: 1, trang_thai: 'Đã lên lịch' });
    ['g4', 'g5'].forEach((g) => ins('luot_thi', { ca_thi_id: CA, ghi_danh_id: GD[g], ho_so_id: get('ghi_danh', GD[g]).ho_so_id, cau_hinh_id: CH.ct_a1, loai: 'Thi chính thức', che_do: 'Thi theo đề', lan_thi: 1, phut_bu: 0, so_lan_roi_man_hinh: 0, trang_thai: 'Chờ mở' }));
    // Thi thử: vài lượt để có thống kê
    [[9, 'Đạt', '0900000301'], [6, 'Không đạt', '0900000302'], [8, 'Đạt', null], [4, 'Không đạt', null]].forEach((x, i) => ins('luot_thi', { cau_hinh_id: CH.tt_a1, loai: 'Thi thử', che_do: 'Thi theo đề', lan_thi: 1, so_dien_thoai: x[2], mo_luc: at(-i - 1, '20:00'), nop_luc: at(-i - 1, '20:07'), so_cau_dung: x[0], sai_diem_liet: 0, ket_qua: x[1], phut_bu: 0, so_lan_roi_man_hinh: 0, trang_thai: 'Đã nộp bài' }));

    /* --- Phiếu thuê --- */
    const PT = {}; const pt = (k, o) => { S.user = null; PT[k] = L.taoPhieu(o); return PT[k]; };
    const paid = (k, how) => { const p = get('phieu_thue', PT[k]), dh = get('don_hang', p.don_hang_id); L.ghiThu(dh.id, dh.phai_tra, how || 'Mã QR', { ma_gd: 'FT-MAU-PT' + PT[k] }); };
    pt('a', { sdt: '0900000301', kenh: 'Mã QR tại sân', lich: [{ san_id: TN.san1, bat_dau: slot, ket_thuc: S.addMin(slot, 60), loai_id: LT.XE_MAY_A1, so_xe: 1 }] }); paid('a');
    pt('b', { sdt: '0900000302', kenh: 'Mã QR tại sân', lich: [{ san_id: TN.san1, bat_dau: slot, ket_thuc: S.addMin(slot, 60), loai_id: LT.XE_MAY_A1, so_xe: 1 }] });
    pt('c', { sdt: '0900000303', kenh: 'Cổng thông tin', lich: [{ san_id: TN.san1, bat_dau: S.addMin(slot, -30), ket_thuc: S.addMin(slot, 30), loai_id: LT.XE_MAY_A1, so_xe: 1 }] }); paid('c');
    U(`UPDATE phieu_thue SET trang_thai='Đang sử dụng' WHERE id=?`, [PT.c]); q('SELECT t.id FROM phuong_tien_trong_lich x JOIN lich_khai_thac k ON k.id=x.lich_id JOIN tai_nguyen t ON t.id=x.phuong_tien_id WHERE k.phieu_thue_id=?', [PT.c]).forEach((x) => { ins('giao_nhan', { phieu_thue_id: PT.c, phuong_tien_id: x.id, loai: 'Giao', nguoi_thuc_hien_id: TK.nvsan, thoi_diem: S.addMin(slot, -32) }); ins('so_chia_khoa', { phuong_tien_id: x.id, phieu_thue_id: PT.c, nguoi_giu_id: TK.chiakhoa, phat_luc: S.addMin(slot, -31) }); });
    pt('d', { sdt: '0900000301', kenh: 'Cổng thông tin', lich: [{ san_id: TN.san2, bat_dau: S.addMin(slot, 180), ket_thuc: S.addMin(slot, 240), loai_id: LT.O_TO_B, so_xe: 1 }], giao_vien: 1, giao_vien_kem_id: GV.gv3 }); paid('d');
    pt('e', { sdt: '0900000302', kenh: 'Mã QR tại sân', lich: [{ san_id: TN.san1, bat_dau: S.addMin(slot, 60), ket_thuc: S.addMin(slot, 120), so_ngoai: 1 }] }); U(`UPDATE phieu_thue SET trang_thai='Hết hạn giữ chỗ', giu_cho_den=? WHERE id=?`, [S.addMin(now, -5), PT.e]); U(`UPDATE don_hang SET trang_thai='Hết hạn' WHERE id=(SELECT don_hang_id FROM phieu_thue WHERE id=?)`, [PT.e]);
    pt('f', { sdt: '0900000303', kenh: 'Cổng thông tin', lich: [{ san_id: TN.san3, bat_dau: slot, ket_thuc: S.addMin(slot, 60), loai_id: LT.XE_MAY_A1, so_xe: 1 }] }); paid('f');
    pt('g', { sdt: '0900000401', ten: 'Anh Tuấn - Công ty Vận tải Mẫu', khach_hang_id: KH1, kenh: 'Nhân viên tạo', du_kien: 1, lich: [{ san_id: TN.san2, bat_dau: at(1, '08:00'), ket_thuc: at(1, '10:00'), xe_ids: [TN.ot1, TN.ot2] }, { san_id: TN.san2, bat_dau: at(2, '08:00'), ket_thuc: at(2, '10:00'), xe_ids: [TN.ot1, TN.ot2] }] });
    pt('h', { muc_dich: 'Đào tạo', buoi_hoc_id: BU.t2, kenh: 'Nhân viên tạo', lich: [{ san_id: TN.san1, bat_dau: S.addMin(slot, 0), ket_thuc: S.addMin(slot, 120), xe_ids: [TN.xm4] }] });
    // Hôm qua: phiếu ô tô đã hoàn thành + lượt chạy thiết bị định vị để thử đối chiếu
    const yA = at(-1, '09:00'), yB = at(-1, '10:00');
    const py = ins('phieu_thue', { ma: S.seq('PT', 'phieu_thue', 'ma', 6), dia_diem_id: CS1, so_dien_thoai: '0900000301', muc_dich: 'Cho thuê', ngay_lap: at(-1, '08:40'), kenh: 'Mã QR tại sân', ho_so_id: HS.kt1, loai_phuong_tien_id: LT.O_TO_B, trang_thai: 'Hoàn thành' });
    const ly = ins('lich_khai_thac', { phieu_thue_id: py, san_id: TN.san2, gio_bat_dau: yA, gio_ket_thuc: yB, so_phuong_tien_ngoai: 0 }); ins('phuong_tien_trong_lich', { lich_id: ly, phuong_tien_id: TN.ot1, gio_bat_dau: yA, gio_ket_thuc: yB });
    const dy = L.taoDon({ loai: 'Thuê sân tập và phương tiện', ho_so_id: HS.kt1, dia_diem_id: CS1, lines: [{ dien_giai: 'Tiền sân và phương tiện (mẫu)', thanh_tien: 300000 }], doi_tuong: 'Phiếu thuê', doi_tuong_id: py }); U('UPDATE phieu_thue SET don_hang_id=? WHERE id=?', [dy, py]); L.ghiThu(dy, 300000, 'Mã QR', { ma_gd: 'FT-MAU-HQ1' });
    U(`UPDATE giao_dich_thu SET thoi_diem=?, ngay_so=? WHERE don_hang_id=?`, [at(-1, '08:45'), d(-1), dy]);
    ins('giao_nhan', { phieu_thue_id: py, phuong_tien_id: TN.ot1, loai: 'Giao', nguoi_thuc_hien_id: TK.nvsan, thoi_diem: at(-1, '08:58') }); ins('giao_nhan', { phieu_thue_id: py, phuong_tien_id: TN.ot1, loai: 'Nhận lại', nguoi_thuc_hien_id: TK.nvsan, thoi_diem: at(-1, '10:03'), tinh_trang: 'Bình thường', phut_tre: 3 });
    [[TN.ot1, at(-1, '09:02'), at(-1, '09:58'), 'GPS-MAU-0001'], [TN.ot1, at(-1, '14:00'), at(-1, '14:40'), 'GPS-MAU-0002'], [TN.ot2, at(-1, '16:00'), at(-1, '16:35'), 'GPS-MAU-0003']].forEach((r) => ins('luot_chay', { phuong_tien_id: r[0], no_may_luc: r[1], tat_may_luc: r[2], quang_duong: 4.5, nguon: 'Tệp tải lên', ma_ban_ghi_goc: r[3] }));

    /* --- Tài chính: ca thu hôm qua, tiền chờ xử lý, hoàn tiền --- */
    const ca = ins('ca_thu_tien_mat', { nguoi_thu_id: TK.tuyensinh, dia_diem_id: CS1, mo_luc: at(-12, '07:30'), chot_luc: at(-12, '17:00'), tong_phai_nop: 2400000, trang_thai: 'Đã chốt' }); ins('phieu_nop_tien', { ca_thu_id: ca, so_tien_thuc_nhan: 2400000, chenh_lech: 0, ke_toan_id: TK.ketoan, thoi_diem: at(-12, '17:10') });
    U(`UPDATE giao_dich_thu SET nguoi_thu_id=?, ca_thu_id=? WHERE hinh_thuc='Tiền mặt'`, [TK.tuyensinh, ca]);
    U(`UPDATE giao_dich_thu SET thoi_diem=?, ngay_so=? WHERE don_hang_id IN (SELECT don_hang_id FROM ghi_danh)`, [at(-12, '10:00'), d(-12)]);
    ins('tien_cho_xu_ly', { ma_giao_dich_ngan_hang: 'FT-MAU-KHONGRO1', so_tien: 80000, noi_dung: 'chuyen tien thue san', thoi_diem: at(-1, '11:20'), ly_do: 'Không rõ' });
    S.user = null; L.deNghiHoan(get('ghi_danh', GD.g8).don_hang_id, 200000, 'Hệ thống tự tạo (mẫu): thu thừa lệ phí hồ sơ', true); L.deNghiHoan(get('ghi_danh', GD.g10).don_hang_id, 9000000, 'Học viên xin rút hồ sơ trước khai giảng (mẫu, vượt hạn mức)', true);
    U(`UPDATE hoan_tien SET nguoi_de_nghi_id=? WHERE so_tien=9000000`, [TK.tuyensinh]);

    /* --- Chăm sóc khách hàng --- */
    const M1 = ins('mau_khao_sat', { ten: 'Đánh giá tư vấn tuyển sinh', thoi_diem_gui: 'Sau khi đăng ký', dang_dung: 1 }), M2 = ins('mau_khao_sat', { ten: 'Đánh giá chất lượng đào tạo', thoi_diem_gui: 'Sau khi kết thúc khóa học', dang_dung: 1 });
    ['Thái độ của nhân viên tư vấn', 'Thông tin khóa học rõ ràng', 'Thủ tục đăng ký nhanh gọn', 'Hướng dẫn thanh toán dễ hiểu', 'Thời gian chờ được phục vụ', 'Mức hài lòng chung về tư vấn'].forEach((t, i) => ins('tieu_chi_khao_sat', { mau_id: M1, ten: t + ' (tiêu chí mẫu)', thu_tu: i + 1 }));
    ['Chất lượng giảng dạy', 'Thái độ của giáo viên', 'Nội dung chương trình', 'Video và học liệu', 'Cơ sở vật chất', 'Sân tập và phương tiện', 'Lịch học phù hợp', 'Hỗ trợ của giáo vụ', 'Mức hài lòng chung về khóa học'].forEach((t, i) => ins('tieu_chi_khao_sat', { mau_id: M2, ten: t + ' (tiêu chí mẫu)', thu_tu: i + 1 }));
    const ks = (g, m, diem, yk) => { const id = ins('phieu_khao_sat', { mau_id: m, ghi_danh_id: GD[g], nhan_vien_tu_van_id: TK.tuyensinh, gui_luc: at(-18, '09:00'), tra_loi_luc: diem ? at(-17, '20:00') : null, y_kien: yk || null }); if (diem) q('SELECT id FROM tieu_chi_khao_sat WHERE mau_id=? ORDER BY thu_tu', [m]).forEach((t, i) => ins('diem_tieu_chi', { phieu_id: id, tieu_chi_id: t.id, diem: diem[i % diem.length] })); return id; };
    ks('g0a', M2, [5, 5, 4, 4, 5], 'Giáo viên nhiệt tình (mẫu)'); ks('g0b', M2, [4, 4, 3, 2, 4], 'Video hơi dài (mẫu)'); ks('g0c', M2, [2, 3, 3, 2, 2], 'Sân tập đông vào cuối tuần (mẫu)'); ks('g1', M1, [5, 4, 5]); ks('g3', M1, null);
    ins('thong_bao', { ho_so_id: HS.hv3, kenh: 'Ứng dụng', mau: 'Khảo sát', noi_dung: 'Mời bạn đánh giá: Đánh giá tư vấn tuyển sinh.', trang_thai: 'Đã gửi', gui_luc: at(-18, '09:00'), da_doc: 0, duong_dan: '/khao-sat/' + val('SELECT MAX(id) FROM phieu_khao_sat') });
    [['Lưu Văn Quý', '0900000501', KH.a1_2, 'Mới', null], ['Thái Thị Sen', '0900000502', KH.b_1, 'Đang tư vấn', TK.cskh], ['Từ Văn Tâm', '0900000503', KH.a1_3, 'Đã đăng ký', TK.cskh], ['Ông Thị Uyên', '0900000504', null, 'Mới', null]].forEach((t) => ins('yeu_cau_tu_van', { ho_ten: t[0], so_dien_thoai: t[1], khoa_hoc_id: t[2], ket_qua: t[3], nguoi_phu_trach_id: t[4] }));
    [['Lịch khai giảng khóa mô tô A1 tháng tới', 'Trung tâm mở khóa A1-K03, khai giảng ngày ' + S.fd(d(30)) + '. Đăng ký trực tuyến tại mục Khóa học. (Tin mẫu)', -1, 1], ['Hướng dẫn thuê sân tập bằng mã QR', 'Quét mã QR dán tại sân, chọn giờ, thanh toán trước và đưa mã phiếu thuê cho nhân viên sân để nhận phương tiện. (Tin mẫu)', -3, 1], ['Thi thử lý thuyết miễn phí, không cần đăng nhập', 'Chọn hạng, làm bài có tính giờ hoặc ôn theo chủ đề, xem ngay câu sai kèm giải thích. (Tin mẫu)', -6, 1], ['Tin nháp chưa hiển thị', 'Nội dung đang soạn. (Tin mẫu)', 0, 0]].forEach((t) => ins('tin_tuc', { tieu_de: t[0], noi_dung: t[1], ngay_dang: at(t[2], '08:00'), dang_hien_thi: t[3] }));
    ins('chien_dich', { ten: 'Mời học viên cũ hạng A1 học tiếp hạng B (mẫu)', dieu_kien_loc: '{"chuong_trinh":"CT-A1","trang_thai":"Đạt"}', uu_dai_id: UD, so_nguoi_nhan: 2, so_dang_ky: 0 });
    [['NHAC_BUOI_HOC', 'Nhắc buổi học', 'Ứng dụng', 'Bạn có buổi học [tên buổi] lúc [giờ, ngày] tại [nơi học].'], ['NHAC_CA_THI', 'Nhắc ca thi', 'Tin nhắn điện thoại', 'Bạn có ca thi lúc [giờ, ngày] tại [địa điểm]. Mang theo giấy tờ có ảnh.'], ['NHAC_HOC_PHI', 'Nhắc hạn đóng học phí', 'Zalo', 'Đơn hàng [mã đơn hàng] còn [số tiền], hạn thanh toán [ngày].'], ['NHAC_GIO_THUE', 'Nhắc giờ thuê', 'Tin nhắn điện thoại', 'Phiếu thuê [mã phiếu thuê] bắt đầu lúc [giờ].'], ['XEP_LOP', 'Thông báo xếp lớp', 'Tin nhắn điện thoại', 'Bạn đã được xếp vào lớp [tên lớp]. Mở đường dẫn để xem lịch học.']].forEach((m) => ins('mau_thong_bao', { ma: m[0], ten: m[1], kenh: m[2], noi_dung: m[3], dang_dung: 1 }));
    S.seedContent();
    S.seedGps();
    S.user = null;
  };
  /* Dữ liệu mẫu cho Đối chiếu thiết bị định vị: đủ 5 kết quả (Khớp, Lệch giờ, Không có phiếu thuê, Có phiếu thuê nhưng không chạy, Thiếu dữ liệu)
     và đủ tình trạng xử lý (Chưa xử lý, Đã giải trình, Vi phạm). Chỉ tạo một lần; không đụng dữ liệu người dùng đã nhập. */
  S.seedGps = function () {
    const { q, one, val, ins } = S, L = S.L;
    if (val("SELECT 1 FROM luot_chay WHERE ma_ban_ghi_goc='GPS-MAU-0101'")) return;
    const xe = (ma) => one('SELECT * FROM tai_nguyen WHERE ma=?', [ma]), X1 = xe('OT-01'), X2 = xe('OT-02'), X3 = xe('OT-03'), san = one("SELECT * FROM tai_nguyen WHERE ma='SAN-02'"), tk = one("SELECT * FROM tai_khoan WHERE ten_dang_nhap='0900000301'");
    if (!X1 || !X2 || !X3 || !san || !tk) return;
    const d1 = S.addDay(S.day(), -1), d2 = S.addDay(S.day(), -2), at = (d, hm) => `${d} ${hm}:00`;
    // Mã phiếu mẫu bắt đầu bằng PM để không chiếm số thứ tự PT của phiếu thật
    const phieu = (x, d, a, b, tien) => { const pid = ins('phieu_thue', { ma: S.seq('PM', 'phieu_thue', 'ma', 6), dia_diem_id: x.dia_diem_id, so_dien_thoai: '0900000301', muc_dich: 'Cho thuê', ngay_lap: at(d, '07:30'), kenh: 'Cổng thông tin', ho_so_id: tk.ho_so_id, loai_phuong_tien_id: x.loai_id, trang_thai: 'Hoàn thành' });
      const lid = ins('lich_khai_thac', { phieu_thue_id: pid, san_id: san.id, gio_bat_dau: at(d, a), gio_ket_thuc: at(d, b), so_phuong_tien_ngoai: 0 }); ins('phuong_tien_trong_lich', { lich_id: lid, phuong_tien_id: x.id, gio_bat_dau: at(d, a), gio_ket_thuc: at(d, b) });
      const dh = L.taoDon({ loai: 'Thuê sân tập và phương tiện', ho_so_id: tk.ho_so_id, dia_diem_id: x.dia_diem_id, lines: [{ dien_giai: 'Tiền sân và phương tiện (mẫu)', thanh_tien: tien }], doi_tuong: 'Phiếu thuê', doi_tuong_id: pid }); S.db.run('UPDATE phieu_thue SET don_hang_id=? WHERE id=?', [dh, pid]); L.ghiThu(dh, tien, 'Mã QR', { ma_gd: 'FT-MAU-GPS' + pid }); S.db.run('UPDATE giao_dich_thu SET thoi_diem=?, ngay_so=? WHERE don_hang_id=?', [at(d, '07:35'), d, dh]); return pid; };
    const chay = (x, d, a, b, km, ma) => ins('luot_chay', { phuong_tien_id: x.id, no_may_luc: at(d, a), tat_may_luc: at(d, b), quang_duong: km, nguon: 'Nhà cung cấp (mô phỏng)', ma_ban_ghi_goc: ma });
    // Hôm qua (cùng 3 lượt chạy mẫu sẵn có: 1 Khớp, 2 Không có phiếu thuê)
    phieu(X2, d1, '13:00', '14:00', 270000); chay(X2, d1, '13:05', '14:32', 9.8, 'GPS-MAU-0101');   // Lệch giờ: tắt máy trễ 32 phút
    phieu(X3, d1, '10:00', '11:00', 270000);                                                     // Có phiếu thuê nhưng không chạy
    phieu(X3, d1, '16:30', '17:30', 270000); chay(X3, d1, '16:24', '17:36', 7.1, 'GPS-MAU-0102');   // Khớp: lệch trong mức cho phép
    L.doiChieu(d1);
    ins('doi_chieu_dinh_vi', { ket_qua: 'Thiếu dữ liệu', ngay: d1, phuong_tien_id: X3.id, tinh_trang: 'Chưa xử lý', ly_do: 'Mất tín hiệu từ 11:40 đến 13:05 (mẫu)' });
    // Hôm kia: các dòng đã xử lý xong
    phieu(X3, d2, '15:00', '16:00', 270000); chay(X3, d2, '15:00', '15:58', 6.3, 'GPS-MAU-0103');   // Khớp
    phieu(X2, d2, '08:00', '09:00', 270000); chay(X2, d2, '08:01', '09:25', 8.4, 'GPS-MAU-0104');   // Lệch giờ, đã giải trình
    chay(X1, d2, '19:00', '19:20', 3.2, 'GPS-MAU-0105');                                            // Không có phiếu thuê, vi phạm
    chay(X2, d2, '11:10', '11:25', 1.1, 'GPS-MAU-0106');                                            // Không có phiếu thuê, đã giải trình
    L.doiChieu(d2);
    const set = (ma, o) => { const r = one('SELECT d.id FROM doi_chieu_dinh_vi d JOIN luot_chay l ON l.id=d.luot_chay_id WHERE l.ma_ban_ghi_goc=?', [ma]); if (r) S.db.run('UPDATE doi_chieu_dinh_vi SET tinh_trang=?, cach_xu_ly=?, ly_do=? WHERE id=?', [o[0], o[1], o[2], r.id]); };
    set('GPS-MAU-0104', ['Đã giải trình', 'Giải trình', 'Chạy thử']); set('GPS-MAU-0105', ['Vi phạm', 'Vi phạm', null]); set('GPS-MAU-0106', ['Đã giải trình', 'Giải trình', 'Điều chuyển phương tiện']);
    ins('doi_chieu_dinh_vi', { ket_qua: 'Thiếu dữ liệu', ngay: d2, phuong_tien_id: X1.id, tinh_trang: 'Đã giải trình', cach_xu_ly: 'Giải trình', ly_do: 'Mất tín hiệu từ 09:15 đến 10:40; lý do: Bảo dưỡng (mẫu)' });
    S.dirty = true;
  };
  /* Dữ liệu mẫu đặt lịch quanh "giờ hiện tại". Khi tạo dữ liệu ngoài khoảng 07:30 - 18:00 (ví dụ mở lần đầu vào buổi tối),
     tạm coi giờ hiện tại là mốc gần nhất trong khoảng đó để các phiếu thuê, buổi học mẫu vẫn nằm trong giờ hoạt động. */
  const seed0 = S.seed;
  S.seed = function () {
    const now0 = S.now, x = now0(), m = x.getHours() * 60 + x.getMinutes(), c = Math.min(Math.max(m, 450), 1080);
    if (c !== m) { const f = new Date(x); f.setHours(Math.floor(c / 60), c % 60, 0, 0); S.now = () => new Date(f); }
    try { return seed0.apply(this, arguments); } finally { S.now = now0; }
  };
})();
