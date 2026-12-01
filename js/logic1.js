/* logic1.js - Quy tắc nghiệp vụ: thông báo, tài khoản, đơn hàng, thanh toán, hóa đơn, hoàn tiền, đối soát,
   ghi danh, học tập, điểm danh, thi, kết quả. Thông báo lỗi lấy đúng theo 26112026_Quy trình nghiệp vụ Saigon Bus v2_Workflows.md. */
(function () {
  'use strict';
  const L = (S.L = {});
  const { q, one, val, get, ins, upd, fail, P } = S;
  S.schema.don_hang.f.push({ n: 'toi_thieu', l: 'Số tiền tối thiểu phải trả trước (đợt 1)', t: 'money', x: 1 });

  /* ---------- Thông báo ---------- */
  L.tb = function (ho_so_id, mau, noi_dung, link, kenh) {
    const hs = get('ho_so_ca_nhan', ho_so_id);
    ins('thong_bao', { ho_so_id, kenh: kenh || 'Ứng dụng', mau, noi_dung, trang_thai: 'Đã gửi', gui_luc: S.ts(), da_doc: 0, duong_dan: link || null, so_dien_thoai: hs ? hs.so_dien_thoai : null });
  };
  L.sms = (ho_so_id, mau, nd, link) => L.tb(ho_so_id, mau, nd, link, 'Tin nhắn điện thoại');
  /* gửi cho mọi tài khoản đang giữ một vai trò */
  L.tbVaiTro = function (ma, mau, nd, link) { q(`SELECT DISTINCT t.ho_so_id h FROM tai_khoan t JOIN tai_khoan_vai_tro x ON x.tai_khoan_id=t.id JOIN vai_tro v ON v.id=x.vai_tro_id WHERE v.ma=? AND t.trang_thai='Hoạt động'`, [ma]).forEach((r) => L.tb(r.h, mau, nd, link)); };

  /* ---------- Hồ sơ cá nhân và tài khoản ---------- */
  L.hoSoTheoSdt = function (sdt, ten) {
    let h = one(`SELECT * FROM ho_so_ca_nhan WHERE so_dien_thoai=? AND trang_thai='Đang dùng' ORDER BY id LIMIT 1`, [sdt]);
    if (h) return h.id;
    return ins('ho_so_ca_nhan', { ma_ho_so: S.seq('HV', 'ho_so_ca_nhan', 'ma_ho_so', 6), ho_ten: ten || 'Khách lẻ ' + sdt.slice(-4), so_dien_thoai: sdt, trang_thai: 'Đang dùng' });
  };
  L.taiKhoan = function (ho_so_id, vai_tro_ma, dia_diem_id) {
    const hs = get('ho_so_ca_nhan', ho_so_id);
    let tk = one('SELECT * FROM tai_khoan WHERE ho_so_id=?', [ho_so_id]);
    if (!tk) {
      let ten = hs.so_dien_thoai; if (val('SELECT 1 FROM tai_khoan WHERE ten_dang_nhap=?', [ten])) ten = hs.so_dien_thoai + '.' + hs.ma_ho_so.toLowerCase();
      tk = { id: ins('tai_khoan', { ho_so_id, ten_dang_nhap: ten, trang_thai: 'Hoạt động', xac_thuc_hai_buoc: 0, so_lan_sai: 0 }, 'Tạo tài khoản') };
    }
    if (vai_tro_ma) {
      const vt = one('SELECT id FROM vai_tro WHERE ma=?', [vai_tro_ma]);
      if (!val('SELECT 1 FROM tai_khoan_vai_tro WHERE tai_khoan_id=? AND vai_tro_id=?', [tk.id, vt.id])) ins('tai_khoan_vai_tro', { tai_khoan_id: tk.id, vai_tro_id: vt.id, dia_diem_id: dia_diem_id || null, tu_ngay: S.day() }, 'Gán vai trò');
    }
    return tk.id;
  };

  /* ---------- Mã xác thực một lần (mô phỏng, không gửi tin nhắn thật) ---------- */
  const otpStore = () => { try { return JSON.parse(localStorage.getItem('sgb_otp') || '{}'); } catch (e) { return {}; } };
  const otpSave = (o) => localStorage.setItem('sgb_otp', JSON.stringify(o));
  L.guiOtp = function (sdt) {
    if (!/^0\d{9}$/.test(sdt || '')) fail('Số điện thoại chưa đúng.', 'Nhập 10 chữ số, bắt đầu bằng số 0.');
    const st = otpStore(), o = st[sdt] || {}, now = S.now().getTime();
    if (o.lock && o.lock > now) fail(`Bạn đã nhập sai ${P('OTP_SAI_TOI_DA', 5)} lần. Tạm khóa đến ${S.ft(S.ts(new Date(o.lock)))}.`, 'Chờ hết thời gian tạm khóa rồi thử lại, hoặc liên hệ quầy tuyển sinh.');
    if (o.sent && now - o.sent < P('OTP_GUI_LAI_GIAY', 60) * 1000) fail(`Vui lòng chờ ${Math.ceil((P('OTP_GUI_LAI_GIAY', 60) * 1000 - (now - o.sent)) / 1000)} giây để gửi lại mã.`, 'Nút Gửi lại mã bật sau 60 giây.');
    st[sdt] = { code: String(100000 + S.rnd(900000)), sent: now, exp: now + 5 * 60000, tries: 0 }; otpSave(st);
    return st[sdt].code;
  };
  L.otpHienTai = (sdt) => { const o = otpStore()[sdt]; return o && o.exp > S.now().getTime() ? o.code : null; };
  L.kiemOtp = function (sdt, code) {
    const st = otpStore(), o = st[sdt], now = S.now().getTime(), max = P('OTP_SAI_TOI_DA', 5);
    if (!o) fail('Chưa gửi mã xác thực.', 'Bấm Nhận mã xác thực.');
    if (o.lock && o.lock > now) fail(`Tạm khóa đến ${S.ft(S.ts(new Date(o.lock)))} do nhập sai nhiều lần.`, 'Chờ hết thời gian tạm khóa.');
    if (o.code !== String(code).trim() || o.exp < now) {
      o.tries = (o.tries || 0) + 1; if (o.tries >= max) { o.lock = now + P('OTP_KHOA_PHUT', 15) * 60000; o.tries = 0; } otpSave(st);
      if (o.lock) fail(`Mã xác thực không đúng. Bạn đã sai ${max} lần nên tạm khóa ${P('OTP_KHOA_PHUT', 15)} phút.`, 'Chờ hết thời gian tạm khóa rồi nhận mã mới.');
      fail(`Mã xác thực không đúng. Bạn còn ${max - o.tries} lần thử.`, 'Kiểm tra lại mã trong tin nhắn; nút Gửi lại mã bật sau 60 giây.');
    }
    delete st[sdt]; otpSave(st); return true;
  };

  /* ---------- Giá học phí ---------- */
  L.hocPhi = (chuong_trinh_id, dia_diem_id, day) => one(`SELECT * FROM bang_gia_hoc_phi WHERE chuong_trinh_id=? AND (dia_diem_id IS NULL OR dia_diem_id=?) AND hieu_luc_tu<=? AND (hieu_luc_den IS NULL OR hieu_luc_den>=?) ORDER BY dia_diem_id DESC, hieu_luc_tu DESC`, [chuong_trinh_id, dia_diem_id || 0, day || S.day(), day || S.day()]);
  L.luuBangGia = function (v, id) {
    if (!v.hieu_luc_tu) fail('Vui lòng nhập Ngày bắt đầu hiệu lực.');
    const same = q(`SELECT * FROM bang_gia_hoc_phi WHERE chuong_trinh_id=? AND IFNULL(dia_diem_id,0)=? AND id<>?`, [v.chuong_trinh_id, v.dia_diem_id || 0, id || 0]);
    for (const k of same) {
      const kEnd = k.hieu_luc_den || '9999-12-31', vEnd = v.hieu_luc_den || '9999-12-31';
      if (k.hieu_luc_tu >= v.hieu_luc_tu && k.hieu_luc_tu <= vEnd || (k.hieu_luc_den && k.hieu_luc_tu <= v.hieu_luc_tu && kEnd >= v.hieu_luc_tu))
        fail(`Kỳ hiệu lực bị trùng với kỳ từ ${S.fd(k.hieu_luc_tu)} đến ${k.hieu_luc_den ? S.fd(k.hieu_luc_den) : 'nay'}.`, 'Tại một thời điểm chỉ được có một mức giá. Sửa ngày bắt đầu của kỳ mới sau ngày kết thúc của kỳ cũ.');
    }
    // kỳ giá cũ đang mở tự kết thúc vào ngày liền trước
    same.filter((k) => !k.hieu_luc_den && k.hieu_luc_tu < v.hieu_luc_tu).forEach((k) => upd('bang_gia_hoc_phi', k.id, { hieu_luc_den: S.addDay(v.hieu_luc_tu, -1) }, 'Tự kết thúc kỳ giá cũ'));
    if (!v.so_dot) v.so_dot = 1;
    return id ? (upd('bang_gia_hoc_phi', id, v), id) : ins('bang_gia_hoc_phi', v);
  };

  /* ---------- Đơn hàng ---------- */
  L.uuDai = function (ma, tong) {
    if (!ma) return { id: null, giam: 0 };
    const u = one('SELECT * FROM uu_dai WHERE ma=?', [String(ma).trim().toUpperCase()]); const d = S.day();
    if (!u) fail('Mã ưu đãi không tồn tại.', 'Kiểm tra lại mã hoặc bỏ trống.');
    if (u.tu_ngay > d || u.den_ngay < d) fail(`Mã ưu đãi chỉ dùng từ ${S.fd(u.tu_ngay)} đến ${S.fd(u.den_ngay)}.`, 'Dùng mã khác hoặc bỏ trống.');
    if (u.so_luot != null && val(`SELECT COUNT(*) c FROM don_hang WHERE uu_dai_id=? AND trang_thai NOT IN ('Hết hạn','Đã hủy')`, [u.id]) >= u.so_luot) fail('Mã ưu đãi đã hết lượt sử dụng.', 'Dùng mã khác hoặc bỏ trống.');
    return { id: u.id, giam: Math.min(tong, u.loai === 'Phần trăm' ? Math.round(tong * u.gia_tri / 100) : u.gia_tri) };
  };
  L.taoDon = function (o) {
    const tong = o.lines.reduce((s, l) => s + l.thanh_tien, 0), ud = o.uu_dai_ma ? L.uuDai(o.uu_dai_ma, tong) : { id: null, giam: 0 };
    const phai = Math.max(0, tong - ud.giam), hd = o.hd || {};
    const id = ins('don_hang', { ma: S.seq('DH', 'don_hang', 'ma', 6), loai: o.loai, ho_so_id: o.ho_so_id || null, khach_hang_id: o.khach_hang_id || null, dia_diem_id: o.dia_diem_id, tong_tien: tong, tien_giam: ud.giam, phai_tra: phai, da_tra: 0, da_hoan: 0, uu_dai_id: ud.id,
      ten_nguoi_mua: hd.ten || 'Khách lẻ không lấy hóa đơn', ma_so_thue: hd.mst || null, dia_chi_hoa_don: hd.dia_chi || null, email_hoa_don: hd.email || null, han_thanh_toan: o.han || null, toi_thieu: o.toi_thieu || null, ghi_chu: o.ghi_chu || null, trang_thai: phai > 0 ? 'Chờ thanh toán' : 'Đã thanh toán' }, 'Tạo đơn hàng');
    o.lines.forEach((l) => ins('dong_don_hang', { don_hang_id: id, dien_giai: l.dien_giai, so_luong: l.so_luong == null ? 1 : l.so_luong, don_gia: l.don_gia == null ? l.thanh_tien : l.don_gia, thanh_tien: l.thanh_tien, doi_tuong: l.doi_tuong || o.doi_tuong || null, doi_tuong_id: l.doi_tuong_id || o.doi_tuong_id || null }));
    return id;
  };
  L.conPhaiTra = (d) => Math.max(0, d.phai_tra - d.da_tra);
  /* số tiền của lần trả kế tiếp: đợt 1 nếu đơn học phí đóng nhiều đợt, ngược lại là toàn bộ phần còn lại */
  L.kyTra = (d) => (d.toi_thieu && d.da_tra < d.toi_thieu ? d.toi_thieu - d.da_tra : L.conPhaiTra(d));
  L.yeuCau = function (don_id, hinh_thuc, so_tien) {
    const d = get('don_hang', don_id);
    if (!['Chờ thanh toán', 'Đã thanh toán một phần'].includes(d.trang_thai)) fail(d.trang_thai === 'Hết hạn' ? 'Đơn hàng đã hết hạn thanh toán. Vui lòng đăng ký lại.' : `Đơn hàng đang ở trạng thái ${d.trang_thai}, không tạo được yêu cầu thanh toán.`, 'Đơn hàng hết hạn không dùng lại, phải tạo đơn hàng mới.');
    so_tien = so_tien || L.kyTra(d);
    const kn = one(`SELECT * FROM ket_noi WHERE loai='Ngân hàng'`);
    if (hinh_thuc === 'Mã QR' && kn && kn.trang_thai === 'Gián đoạn') fail('Chưa tạo được mã thanh toán. Vui lòng thử lại hoặc chọn thanh toán tiền mặt.', 'Ngân hàng hoặc cổng thanh toán đang gián đoạn. Bấm Thử lại, hoặc chọn Tiền mặt nếu địa điểm đang có ca thu tiền mặt mở.');
    let y = one(`SELECT * FROM yeu_cau_thanh_toan WHERE don_hang_id=? AND hinh_thuc=? AND trang_thai='Chờ trả' AND so_tien=?`, [don_id, hinh_thuc, so_tien]);
    if (y) return y;
    let ma; do { ma = 'SGB' + String(100000 + S.rnd(900000)); } while (val('SELECT 1 FROM yeu_cau_thanh_toan WHERE ma_tham_chieu=?', [ma]));
    const id = ins('yeu_cau_thanh_toan', { don_hang_id: don_id, ma_tham_chieu: ma, so_tien, hinh_thuc, noi_dung_qr: `SAIGONBUS|${ma}|${so_tien}`, het_han: d.han_thanh_toan || S.addMin(S.ts(), 24 * 60), trang_thai: 'Chờ trả' }, 'Tạo yêu cầu thanh toán');
    return get('yeu_cau_thanh_toan', id);
  };
  L.ngaySo = function () { let d = S.day(); while (val('SELECT 1 FROM khep_so_ngay WHERE ngay_so=?', [d])) d = S.addDay(d, 1); return d; };
  L.ghiThu = function (don_id, so_tien, hinh_thuc, x) {
    x = x || {}; const d = get('don_hang', don_id);
    const gid = ins('giao_dich_thu', { don_hang_id: don_id, yeu_cau_id: x.yeu_cau_id || null, hinh_thuc, so_tien, ma_giao_dich_ngan_hang: x.ma_gd || null, nguoi_thu_id: x.nguoi_thu_id || null, ca_thu_id: x.ca_thu_id || null, thoi_diem: S.ts(), ngay_so: L.ngaySo() }, 'Ghi nhận giao dịch thu');
    const da = d.da_tra + so_tien, du = da >= d.phai_tra;
    upd('don_hang', don_id, { da_tra: da, trang_thai: du ? 'Đã thanh toán' : 'Đã thanh toán một phần' }, du ? 'Đơn hàng đã thanh toán' : 'Đơn hàng thanh toán một phần');
    if (x.yeu_cau_id) upd('yeu_cau_thanh_toan', x.yeu_cau_id, { trang_thai: 'Đã trả' });
    L.sauThu(get('don_hang', don_id), du);
    return gid;
  };
  /* Việc xảy ra sau khi đơn hàng nhận tiền */
  L.sauThu = function (d, du) {
    if (du && d.phai_tra > 0) L.phatHanh(d.id);
    const datMoc = du || (d.toi_thieu && d.da_tra >= d.toi_thieu);
    if (d.loai === 'Học phí' && datMoc) { const g = one(`SELECT * FROM ghi_danh WHERE don_hang_id=? AND trang_thai='Chờ thanh toán'`, [d.id]); if (g) L.sauThanhToanGD(g); }
    if (d.loai === 'Phí học lại' && du) { const g = one(`SELECT * FROM ghi_danh WHERE don_hang_id=? AND trang_thai='Chờ thanh toán'`, [d.id]); if (g) { upd('ghi_danh', g.id, { trang_thai: g.lop_hoc_id ? 'Đang học' : 'Chờ xếp lớp' }, 'Đã thanh toán phí học lại'); L.tb(g.ho_so_id, 'Học lại', 'Bạn đã thanh toán phí học lại. Khóa học mới đã sẵn sàng.', '/hoc'); } }
    if (d.loai === 'Thuê sân tập và phương tiện' && du) { const p = one(`SELECT * FROM phieu_thue WHERE don_hang_id=? AND trang_thai IN ('Đang giữ chỗ','Dự kiến')`, [d.id]); if (p) { upd('phieu_thue', p.id, { trang_thai: 'Đã xác nhận' }, 'Phiếu thuê đã xác nhận'); if (p.ho_so_id) L.sms(p.ho_so_id, 'Phiếu thuê', `Phiếu thuê ${p.ma} đã xác nhận. Mở đường dẫn để xem mã nhận phương tiện.`, '/thue/phieu/' + p.ma); } }
    if (d.loai === 'Phụ thu' && du) { const dg = one(`SELECT * FROM dong_don_hang WHERE don_hang_id=? AND doi_tuong='Phiếu thuê'`, [d.id]); if (dg) { const p = get('phieu_thue', dg.doi_tuong_id); if (p && p.trang_thai === 'Trả trễ') upd('phieu_thue', p.id, { trang_thai: 'Hoàn thành' }, 'Đã thu phụ thu trả trễ'); } }
  };

  /* ---------- Báo có ngân hàng (Quy trình 20, Bước 3 và 4). Bản mô phỏng: do bảng Giả lập ngân hàng gọi ---------- */
  L.baoCo = function (b) {
    if (val('SELECT 1 FROM giao_dich_thu WHERE ma_giao_dich_ngan_hang=?', [b.ma_gd]) || val('SELECT 1 FROM tien_cho_xu_ly WHERE ma_giao_dich_ngan_hang=?', [b.ma_gd])) return { kq: 'lap', msg: 'Ngân hàng gửi báo có lặp lại: hệ thống chỉ ghi nhận một lần theo Mã giao dịch ngân hàng.' };
    const cho = (ly_do, don) => ins('tien_cho_xu_ly', { ma_giao_dich_ngan_hang: b.ma_gd, so_tien: b.so_tien, noi_dung: b.noi_dung, thoi_diem: S.ts(), don_hang_goi_y_id: don || null, ly_do }, 'Tiền chờ xử lý');
    const m = /SGB\d{6}/.exec(b.noi_dung || ''), y = m && one('SELECT * FROM yeu_cau_thanh_toan WHERE ma_tham_chieu=?', [m[0]]);
    if (!y) { cho('Không rõ'); return { kq: 'khong_ro', msg: 'Không ghép được đơn hàng do sai nội dung chuyển khoản. Khoản tiền vào Tiền chờ xử lý với lý do Không rõ; khách cung cấp ảnh giao dịch để kế toán ghép tay.' }; }
    const d = get('don_hang', y.don_hang_id);
    if (['Hết hạn', 'Đã hủy'].includes(d.trang_thai)) { cho('Hết hạn', d.id); if (d.ho_so_id) L.tb(d.ho_so_id, 'Thanh toán', 'Chúng tôi đã nhận tiền sau thời hạn. Nhân viên sẽ liên hệ để đổi giờ hoặc hoàn tiền.'); return { kq: 'het_han', msg: 'Chúng tôi đã nhận tiền sau thời hạn. Nhân viên sẽ liên hệ để đổi giờ hoặc hoàn tiền.' }; }
    if (y.trang_thai === 'Đã trả' || d.trang_thai === 'Đã thanh toán') { cho('Trùng', d.id); return { kq: 'trung', msg: 'Khách chuyển hai lần: lần đầu đã ghép đơn hàng, lần này vào Tiền chờ xử lý với lý do Trùng để kế toán hoàn.' }; }
    if (b.so_tien < y.so_tien) { cho('Thiếu', d.id); return { kq: 'thieu', don: d.id, thieu: y.so_tien - b.so_tien, msg: `Đã nhận ${S.vnd(b.so_tien)}, còn thiếu ${S.vnd(y.so_tien - b.so_tien)}. Vui lòng thanh toán phần còn lại.` }; }
    // khoản Thiếu đã nhận trước đó của cùng đơn hàng được hệ thống ghép khi khách trả đủ phần còn lại
    q(`SELECT * FROM tien_cho_xu_ly WHERE don_hang_goi_y_id=? AND ly_do='Thiếu' AND cach_xu_ly IS NULL`, [d.id]).forEach((t) => { upd('tien_cho_xu_ly', t.id, { cach_xu_ly: 'Ghép tay', ghi_chu: 'Hệ thống tự ghép khi khách trả đủ phần còn thiếu' }); S.db.run('UPDATE tien_cho_xu_ly SET ma_giao_dich_ngan_hang=? WHERE id=?', [t.ma_giao_dich_ngan_hang + '-DAGHEP', t.id]); L.ghiThu(d.id, t.so_tien, 'Mã QR', { ma_gd: t.ma_giao_dich_ngan_hang }); });
    L.ghiThu(d.id, y.so_tien, 'Mã QR', { ma_gd: b.ma_gd, yeu_cau_id: y.id });
    if (b.so_tien > y.so_tien) { ins('tien_cho_xu_ly', { ma_giao_dich_ngan_hang: b.ma_gd + '-THUA', so_tien: b.so_tien - y.so_tien, noi_dung: b.noi_dung, thoi_diem: S.ts(), don_hang_goi_y_id: d.id, ly_do: 'Thừa' }, 'Tiền chờ xử lý'); return { kq: 'thua', msg: `Đơn hàng Đã thanh toán. Phần thừa ${S.vnd(b.so_tien - y.so_tien)} ghi vào Tiền chờ xử lý để kế toán hoàn.` }; }
    return { kq: 'khop', msg: 'Khớp đủ: đã tạo Giao dịch thu, Đơn hàng chuyển sang Đã thanh toán.' };
  };
  L.xuLyTienCho = function (id, cach, don_id, ghi_chu) {
    S.need('tc.tien_cho'); const t = get('tien_cho_xu_ly', id);
    if (t.cach_xu_ly) fail('Khoản này đã được xử lý.');
    if (cach === 'Ghép tay') {
      const d = get('don_hang', don_id); if (!d) fail('Vui lòng chọn đơn hàng để ghép.');
      if (d.trang_thai === 'Hết hạn') { // Khôi phục đơn hàng nếu còn chỗ
        const p = one('SELECT * FROM phieu_thue WHERE don_hang_id=?', [d.id]);
        if (p) { const lk = q('SELECT * FROM lich_khai_thac WHERE phieu_thue_id=?', [p.id]); lk.forEach((k) => L.ktSucChua(k.san_id, k.gio_bat_dau, k.gio_ket_thuc, 1, p.id)); upd('phieu_thue', p.id, { trang_thai: 'Đang giữ chỗ', giu_cho_den: S.addMin(S.ts(), 10) }, 'Khôi phục phiếu thuê'); }
        const g = one('SELECT * FROM ghi_danh WHERE don_hang_id=?', [d.id]); if (g && g.trang_thai === 'Đã hủy') upd('ghi_danh', g.id, { trang_thai: 'Chờ thanh toán' }, 'Khôi phục ghi danh');
        upd('don_hang', d.id, { trang_thai: 'Chờ thanh toán', han_thanh_toan: S.addMin(S.ts(), 60) }, 'Khôi phục đơn hàng');
      }
      if (!['Chờ thanh toán', 'Đã thanh toán một phần'].includes(get('don_hang', d.id).trang_thai)) fail(`Đơn hàng ${d.ma} đang ở trạng thái ${d.trang_thai} nên không ghép được.`, 'Chọn Hoàn tiền hoặc Ghi nhận.');
      S.db.run('UPDATE tien_cho_xu_ly SET ma_giao_dich_ngan_hang=? WHERE id=?', [t.ma_giao_dich_ngan_hang + '-DAGHEP', id]);
      L.ghiThu(d.id, Math.min(t.so_tien, L.conPhaiTra(d)), 'Mã QR', { ma_gd: t.ma_giao_dich_ngan_hang });
    }
    upd('tien_cho_xu_ly', id, { cach_xu_ly: cach, nguoi_xu_ly_id: S.user.id, ghi_chu: ghi_chu || null }, 'Xử lý tiền chờ: ' + cach);
  };

  /* ---------- Tiền mặt (Quy trình 21) ---------- */
  L.caMo = (tk) => one(`SELECT * FROM ca_thu_tien_mat WHERE nguoi_thu_id=? AND trang_thai='Đang mở'`, [tk || S.user.id]);
  L.coCaMoTai = (dd) => !!val(`SELECT 1 FROM ca_thu_tien_mat c JOIN tai_khoan t ON t.id=c.nguoi_thu_id WHERE c.dia_diem_id=? AND c.trang_thai='Đang mở' AND t.trang_thai='Hoạt động'`, [dd]);
  L.moCa = function (dia_diem_id) {
    S.need('tc.thu_tm'); const c = L.caMo();
    if (c && c.mo_luc.slice(0, 10) < S.day()) fail(`Bạn còn ca thu ngày ${S.fd(c.mo_luc)} chưa nộp tiền. Vui lòng nộp trước khi mở ca mới.`, 'Đến màn hình nộp tiền, bấm Nộp tiền cuối ca.');
    if (c) return c.id;
    return ins('ca_thu_tien_mat', { nguoi_thu_id: S.user.id, dia_diem_id: dia_diem_id || S.user.site || val('SELECT id FROM dia_diem ORDER BY id LIMIT 1'), mo_luc: S.ts(), tong_phai_nop: 0, trang_thai: 'Đang mở' }, 'Mở ca thu tiền mặt');
  };
  L.thuTienMat = function (don_id) {
    if (!S.can('tc.thu_tm')) fail('Bạn không có quyền thu tiền mặt.', 'Chỉ nhân viên sân và nhân viên tuyển sinh được thu tiền mặt; nhờ người thu khác xác nhận.');
    const c = L.caMo(); if (!c) fail('Bạn chưa mở ca thu tiền mặt.', 'Mọi khoản tiền mặt phải thuộc một ca thu tiền mặt của người thu.', [{ l: 'Mở ca ngay', f: () => { L.moCa(); S.toast('Đã mở ca thu tiền mặt. Bấm lại Đã thu tiền.'); } }]);
    if (c.mo_luc.slice(0, 10) < S.day()) fail(`Bạn còn ca thu ngày ${S.fd(c.mo_luc)} chưa nộp tiền. Vui lòng nộp trước khi mở ca mới.`, 'Đến màn hình nộp tiền, bấm Nộp tiền cuối ca.');
    const d = get('don_hang', don_id), p = one('SELECT * FROM phieu_thue WHERE don_hang_id=?', [don_id]);
    if (!['Chờ thanh toán', 'Đã thanh toán một phần'].includes(d.trang_thai)) fail(`Đơn hàng đang ở trạng thái ${d.trang_thai}, không thu được.`);
    if (d.ho_so_id === S.user.hs.id || (p && p.so_dien_thoai === S.user.sdt)) fail('Bạn không thể tự xác nhận thu tiền cho đơn hàng của chính mình.', 'Nhờ người thu khác xác nhận.');
    const so = L.kyTra(d);
    S.db.run('UPDATE ca_thu_tien_mat SET tong_phai_nop=tong_phai_nop+? WHERE id=?', [so, c.id]);
    return L.ghiThu(don_id, so, 'Tiền mặt', { nguoi_thu_id: S.user.id, ca_thu_id: c.id });
  };
  L.nopTien = function (ca_id) { const c = get('ca_thu_tien_mat', ca_id); if (c.trang_thai !== 'Đang mở') fail('Ca này đã nộp tiền.'); if (c.nguoi_thu_id !== S.user.id) S.need('tc.chot_thay'); upd('ca_thu_tien_mat', ca_id, { trang_thai: 'Chờ nộp tiền', chot_luc: S.ts(), chot_thay_id: c.nguoi_thu_id !== S.user.id ? S.user.id : null }, 'Nộp tiền cuối ca'); };
  L.nhanNop = function (ca_id, thuc_nhan, giai_trinh) {
    S.need('tc.nhan_nop'); const c = get('ca_thu_tien_mat', ca_id);
    if (c.trang_thai !== 'Chờ nộp tiền') fail('Ca thu chưa ở trạng thái Chờ nộp tiền.');
    if (c.nguoi_thu_id === S.user.id) fail('Người thu tiền mặt phải khác người xác nhận nhận tiền.', 'Tách nhiệm vụ: nhờ kế toán khác xác nhận.');
    const cl = thuc_nhan - c.tong_phai_nop;
    ins('phieu_nop_tien', { ca_thu_id: ca_id, so_tien_thuc_nhan: thuc_nhan, chenh_lech: cl, ke_toan_id: S.user.id, thoi_diem: S.ts(), giai_trinh: giai_trinh || null }, 'Xác nhận nhận tiền nộp');
    upd('ca_thu_tien_mat', ca_id, { trang_thai: cl === 0 ? 'Đã chốt' : 'Đã chốt có chênh lệch' }, cl === 0 ? 'Chốt ca' : 'Chốt ca có chênh lệch');
    if (cl !== 0) { const tk = get('tai_khoan', c.nguoi_thu_id); L.tb(tk.ho_so_id, 'Ca thu tiền mặt', `Ca thu ngày ${S.fd(c.mo_luc)} chênh lệch ${S.vnd(cl)}. Vui lòng giải trình.`); }
  };
  L.ycHuyThu = function (gd_id, ly_do) { const g = get('giao_dich_thu', gd_id); if (g.nguoi_thu_id !== S.user.id) fail('Chỉ người thu mới gửi được yêu cầu hủy xác nhận.'); if (!ly_do) fail('Vui lòng nhập lý do.'); return ins('yeu_cau_huy_thu', { giao_dich_id: gd_id, ly_do, nguoi_gui_id: S.user.id, trang_thai: 'Chờ duyệt' }, 'Yêu cầu hủy xác nhận thu nhầm'); };
  L.duyetHuyThu = function (id, ok) {
    S.need('tc.nhan_nop'); const y = get('yeu_cau_huy_thu', id), g = get('giao_dich_thu', y.giao_dich_id);
    if (y.trang_thai !== 'Chờ duyệt') fail('Yêu cầu đã được xử lý.');
    upd('yeu_cau_huy_thu', id, { trang_thai: ok ? 'Đã duyệt' : 'Từ chối', nguoi_duyet_id: S.user.id }, ok ? 'Duyệt hủy xác nhận thu' : 'Từ chối hủy xác nhận thu');
    if (!ok) return;
    if (val('SELECT 1 FROM khep_so_ngay WHERE ngay_so=?', [g.ngay_so])) S.toast(`Ngày ${S.fd(g.ngay_so)} đã khép sổ. Phát sinh sẽ được ghi vào ngày hiện tại.`, 'wa');
    ins('giao_dich_thu', { don_hang_id: g.don_hang_id, hinh_thuc: g.hinh_thuc, so_tien: -g.so_tien, nguoi_thu_id: g.nguoi_thu_id, ca_thu_id: g.ca_thu_id, thoi_diem: S.ts(), dao_cua_id: g.id, ngay_so: L.ngaySo() }, 'Giao dịch đảo');
    if (g.ca_thu_id) S.db.run('UPDATE ca_thu_tien_mat SET tong_phai_nop=tong_phai_nop-? WHERE id=?', [g.so_tien, g.ca_thu_id]);
    const d = get('don_hang', g.don_hang_id); upd('don_hang', d.id, { da_tra: d.da_tra - g.so_tien, trang_thai: 'Chờ thanh toán', han_thanh_toan: S.addMin(S.ts(), 30) }, 'Đảo giao dịch thu');
    const p = one(`SELECT * FROM phieu_thue WHERE don_hang_id=? AND trang_thai='Đã xác nhận'`, [d.id]); if (p) upd('phieu_thue', p.id, { trang_thai: 'Đang giữ chỗ', giu_cho_den: S.addMin(S.ts(), 30) }, 'Trở về Đang giữ chỗ do đảo giao dịch');
    q(`SELECT * FROM hoa_don WHERE don_hang_id=? AND trang_thai='Đã phát hành'`, [d.id]).forEach((h) => upd('hoa_don', h.id, { trang_thai: 'Đã điều chỉnh' }, 'Điều chỉnh hóa đơn do đảo giao dịch'));
  };

  /* ---------- Hóa đơn điện tử (Quy trình 22) - mô phỏng, không phát hành thật ---------- */
  L.phatHanh = function (don_id) {
    const d = get('don_hang', don_id); if (d.phai_tra <= 0) return null;
    if (val(`SELECT 1 FROM hoa_don WHERE don_hang_id=? AND loai='Gốc'`, [don_id])) return null;
    const id = ins('hoa_don', { don_hang_id: don_id, loai: 'Gốc', so_lan_thu: 0, trang_thai: 'Chờ phát hành' }, 'Gửi yêu cầu phát hành hóa đơn');
    L.thuPhatHanh(id); return id;
  };
  L.thuPhatHanh = function (id) {
    const h = get('hoa_don', id), kn = one(`SELECT * FROM ket_noi WHERE loai='Hóa đơn điện tử'`);
    if (kn && kn.trang_thai === 'Gián đoạn') { upd('hoa_don', id, { so_lan_thu: 3, trang_thai: 'Phát hành lỗi' }, 'Phát hành hóa đơn lỗi sau 3 lần thử'); return false; }
    const so = String((val(`SELECT COUNT(*) c FROM hoa_don WHERE so_hoa_don IS NOT NULL`) || 0) + 1).padStart(7, '0');
    upd('hoa_don', id, { so_hoa_don: so, ma_tra_cuu: Math.random().toString(36).slice(2, 12).toUpperCase(), so_lan_thu: (h.so_lan_thu || 0) + 1, trang_thai: 'Đã phát hành', tep: `hoa-don-${so}.pdf` }, 'Phát hành hóa đơn điện tử');
    const d = get('don_hang', h.don_hang_id); if (d.ho_so_id) L.tb(d.ho_so_id, 'Hóa đơn điện tử', `Hóa đơn số ${so} của đơn hàng ${d.ma} đã phát hành.`, '/toi/don-hang');
    return true;
  };
  L.dieuChinhHD = function (id, loai, ghi_chu) {
    S.need('tc.hoa_don'); const h = get('hoa_don', id); if (h.trang_thai !== 'Đã phát hành') fail('Chỉ điều chỉnh hoặc thay thế hóa đơn Đã phát hành.');
    const nid = ins('hoa_don', { don_hang_id: h.don_hang_id, hoa_don_goc_id: id, loai, so_lan_thu: 0, trang_thai: 'Chờ phát hành' }, `Tạo hóa đơn ${loai.toLowerCase()}`);
    upd('hoa_don', id, { trang_thai: loai === 'Điều chỉnh' ? 'Đã điều chỉnh' : 'Đã thay thế' }, ghi_chu || loai); L.thuPhatHanh(nid); return nid;
  };

  /* ---------- Hoàn tiền (Quy trình 23) ---------- */
  L.deNghiHoan = function (don_id, so_tien, ly_do, auto) {
    const d = get('don_hang', don_id); if (!auto) S.need('tc.hoan_dn');
    const dangCho = val(`SELECT IFNULL(SUM(so_tien),0) s FROM hoan_tien WHERE don_hang_id=? AND trang_thai IN ('Chờ duyệt','Đã duyệt')`, [don_id]);
    const toiDa = d.da_tra - d.da_hoan - dangCho;
    if (auto && toiDa <= 0) return null;
    if (!(so_tien > 0)) fail('Vui lòng nhập Số tiền hoàn lớn hơn 0.');
    if (so_tien > toiDa) fail(`Số tiền hoàn không được vượt quá số tiền khách đã trả (${S.vnd(toiDa)}).`, 'Nhập lại số tiền hoàn.');
    if (!ly_do) fail('Vui lòng nhập Lý do.');
    return ins('hoan_tien', { don_hang_id: don_id, so_tien, ly_do, nguoi_de_nghi_id: auto ? null : S.user.id, trang_thai: 'Chờ duyệt' }, auto ? 'Hệ thống tự tạo đề nghị hoàn tiền' : 'Đề nghị hoàn tiền');
  };
  L.duyetHoan = function (id, ok, ly_do) {
    const h = get('hoan_tien', id), han = P('HAN_MUC_HOAN', 2000000);
    if (h.trang_thai !== 'Chờ duyệt') fail('Đề nghị đã được xử lý.');
    if (h.nguoi_de_nghi_id === S.user.id) fail('Bạn không thể duyệt đề nghị do chính mình tạo.', 'Chuyển cho người có quyền duyệt khác.');
    if (h.so_tien >= han) { if (!S.can('tc.hoan_vuot')) fail(`Số tiền từ hạn mức ${S.vnd(han)} trở lên do người quản lý trung tâm duyệt.`, 'Hệ thống đã chuyển đề nghị cho người quản lý trung tâm.'); }
    else if (!S.can('tc.hoan_duyet', 'tc.hoan_vuot')) S.need('tc.hoan_duyet');
    if (!ok && !ly_do) fail('Vui lòng nhập lý do từ chối.');
    upd('hoan_tien', id, { trang_thai: ok ? 'Đã duyệt' : 'Từ chối', nguoi_duyet_id: S.user.id, ly_do_tu_choi: ok ? null : ly_do }, ok ? 'Duyệt hoàn tiền' : 'Từ chối hoàn tiền');
    if (h.nguoi_de_nghi_id) { const tk = get('tai_khoan', h.nguoi_de_nghi_id); L.tb(tk.ho_so_id, 'Hoàn tiền', `Đề nghị hoàn ${S.vnd(h.so_tien)} ${ok ? 'đã được duyệt' : 'bị từ chối: ' + ly_do}.`); }
  };
  L.chiHoan = function (id, cach, ma) {
    S.need('tc.hoan_duyet'); const h = get('hoan_tien', id); if (h.trang_thai !== 'Đã duyệt') fail('Chỉ ghi nhận đã chi cho đề nghị Đã duyệt.');
    if (!ma) fail('Vui lòng nhập Mã giao dịch hoàn.');
    upd('hoan_tien', id, { trang_thai: 'Đã chi', cach_hoan: cach, ma_giao_dich_hoan: ma }, 'Ghi nhận đã chi hoàn');
    const d = get('don_hang', h.don_hang_id), dh = d.da_hoan + h.so_tien;
    upd('don_hang', d.id, { da_hoan: dh, trang_thai: dh >= d.da_tra ? 'Đã hoàn toàn bộ' : 'Đã hoàn một phần' }, 'Cập nhật đơn hàng sau hoàn tiền');
    if (d.ho_so_id) L.tb(d.ho_so_id, 'Hoàn tiền', `Trung tâm đã hoàn ${S.vnd(h.so_tien)} cho đơn hàng ${d.ma}.`);
  };

  /* ---------- Đối soát và khép sổ (Quy trình 24) ---------- */
  L.doiSoat = function (day) {
    const sum = (w, p) => val(`SELECT IFNULL(SUM(so_tien),0) s FROM giao_dich_thu WHERE ngay_so=? AND ${w}`, [day, ...(p || [])]) || 0;
    const qr = sum(`hinh_thuc='Mã QR'`), tm = sum(`hinh_thuc='Tiền mặt'`);
    const cho = q(`SELECT * FROM tien_cho_xu_ly WHERE substr(thoi_diem,1,10)=? AND cach_xu_ly IS NULL`, [day]);
    const caTreo = q(`SELECT * FROM ca_thu_tien_mat WHERE substr(mo_luc,1,10)<=? AND trang_thai IN ('Đang mở','Chờ nộp tiền')`, [day]);
    const daNop = val(`SELECT IFNULL(SUM(p.so_tien_thuc_nhan),0) s FROM phieu_nop_tien p JOIN ca_thu_tien_mat c ON c.id=p.ca_thu_id WHERE substr(c.mo_luc,1,10)=?`, [day]) || 0;
    const hdThieu = q(`SELECT d.* FROM don_hang d WHERE d.phai_tra>0 AND d.trang_thai IN ('Đã thanh toán','Đã hoàn một phần') AND EXISTS(SELECT 1 FROM giao_dich_thu g WHERE g.don_hang_id=d.id AND g.ngay_so=?) AND NOT EXISTS(SELECT 1 FROM hoa_don h WHERE h.don_hang_id=d.id AND h.trang_thai='Đã phát hành')`, [day]);
    return { day, qr, tm, nganHang: qr + cho.reduce((s, c) => s + c.so_tien, 0), cho, caTreo, daNop, hdThieu, daKhep: one('SELECT * FROM khep_so_ngay WHERE ngay_so=?', [day]) };
  };
  L.khepSo = function (day, ghi_chu) {
    S.need('tc.khep_so'); const ds = L.doiSoat(day);
    if (ds.daKhep) fail(`Ngày ${S.fd(day)} đã khép sổ. Phát sinh sẽ được ghi vào ngày hiện tại.`);
    if (day > S.day()) fail('Chưa đến ngày này nên chưa khép sổ được.');
    if (val('SELECT 1 FROM giao_dich_thu WHERE ngay_so=? AND nguoi_thu_id=?', [day, S.user.id])) fail('Người thu tiền mặt trong ngày không được khép sổ ngày đó.', 'Tách nhiệm vụ: người thu tiền mặt khác người khép sổ.');
    if (ds.caTreo.length && !/treo/i.test(ghi_chu || '')) fail(`Còn ${ds.caTreo.length} ca thu chưa nộp tiền.`, 'Hệ thống nhắc người thu và người quản lý. Muốn khép sổ ngay thì nhập ghi chú có cụm từ "Còn ca treo".');
    ins('khep_so_ngay', { ngay_so: day, dia_diem_id: val('SELECT id FROM dia_diem ORDER BY id LIMIT 1'), tien_qr_he_thong: ds.qr, tien_qr_ngan_hang: ds.nganHang, tien_mat_he_thong: ds.tm, tien_mat_da_nop: ds.daNop, ghi_chu: ghi_chu || null, nguoi_khep_id: S.user.id, khep_luc: S.ts() }, 'Khép sổ ngày');
    L.tbVaiTro('QL_TRUNG_TAM', 'Khép sổ', `Đã khép sổ ngày ${S.fd(day)}: mã QR ${S.vnd(ds.qr)}, tiền mặt ${S.vnd(ds.tm)}.`, '/qt/bao-cao/thu-tien');
  };

  /* ---------- Ghi danh ---------- */
  const GD_MO = `('Chờ thanh toán','Chờ duyệt hồ sơ','Chờ bổ sung hồ sơ','Chờ xếp lớp','Đang học','Đủ điều kiện thi','Bảo lưu')`;
  L.GD_MO = GD_MO;
  L.soGhiDanh = (khoa) => val(`SELECT COUNT(*) c FROM ghi_danh WHERE khoa_hoc_id=? AND trang_thai IN ${GD_MO.replace(')', ",'Đạt','Không đạt')")}`, [khoa]);
  L.siSo = (lop) => val(`SELECT COUNT(*) c FROM ghi_danh WHERE lop_hoc_id=? AND trang_thai IN ${GD_MO.replace(')', ",'Đạt','Không đạt')")}`, [lop]);
  L.pb = (khoa_id) => { const k = get('khoa_hoc', khoa_id); return get('phien_ban_chuong_trinh', k.phien_ban_id); };
  L.ct = (khoa_id) => get('chuong_trinh', L.pb(khoa_id).chuong_trinh_id);
  L.tuoi = (ngay_sinh, at) => { const b = S.D(ngay_sinh), a = S.D(at || S.day()); let t = a.getFullYear() - b.getFullYear(); if (a.getMonth() < b.getMonth() || (a.getMonth() === b.getMonth() && a.getDate() < b.getDate())) t--; return t; };
  L.ktDauVao = function (khoa_id, hs) {
    const pb = L.pb(khoa_id);
    for (const dk of q(`SELECT * FROM dieu_kien_dau_vao WHERE phien_ban_id=? AND loai='Độ tuổi'`, [pb.id])) {
      if (!hs.ngay_sinh) fail('Vui lòng nhập Ngày sinh.', 'Chương trình có điều kiện độ tuổi nên Ngày sinh là bắt buộc.');
      if (L.tuoi(hs.ngay_sinh) < +dk.gia_tri) fail(`Chương trình này yêu cầu người học từ đủ ${dk.gia_tri} tuổi.`, 'Ngày sinh không đạt Điều kiện đầu vào. Chọn chương trình phù hợp độ tuổi.');
    }
  };
  L.giayToYeuCau = (khoa_id) => q(`SELECT * FROM dieu_kien_dau_vao WHERE phien_ban_id=? AND loai='Giấy tờ'`, [L.pb(khoa_id).id]);
  L.ghiDanh = function (o) { // {ho_so_id, khoa_hoc_id, kenh, loai_hoc_vien, hd, uu_dai_ma, han_hoan_thanh}
    const k = get('khoa_hoc', o.khoa_hoc_id), hs = get('ho_so_ca_nhan', o.ho_so_id), noiBo = o.loai_hoc_vien === 'Nội bộ';
    if (val(`SELECT 1 FROM ghi_danh WHERE ho_so_id=? AND khoa_hoc_id=? AND trang_thai IN ${GD_MO}`, [o.ho_so_id, o.khoa_hoc_id])) fail(`${hs.ho_ten} đã có ghi danh đang mở trong khóa học ${k.ma}.`, 'Một hồ sơ cá nhân chỉ có một ghi danh đang mở trong một khóa học.');
    if (!noiBo) {
      if (k.trang_thai !== 'Mở tuyển sinh') fail(`Khóa học ${k.ma} đang ở trạng thái ${k.trang_thai}, không nhận đăng ký.`, 'Chọn khóa học đang Mở tuyển sinh.');
      if (L.soGhiDanh(k.id) >= k.chi_tieu) { const ke = one(`SELECT * FROM khoa_hoc WHERE phien_ban_id IN (SELECT id FROM phien_ban_chuong_trinh WHERE chuong_trinh_id=?) AND trang_thai='Mở tuyển sinh' AND id<>? AND ngay_khai_giang>? ORDER BY ngay_khai_giang LIMIT 1`, [L.ct(k.id).id, k.id, k.ngay_khai_giang]); fail(`Khóa học đã đủ số lượng. Bạn có thể đăng ký khóa khai giảng ngày ${ke ? S.fd(ke.ngay_khai_giang) : 'kế tiếp (chưa mở)'} hoặc vào danh sách chờ.`, 'Số ghi danh đã bằng Chỉ tiêu. Chưa thu tiền.'); }
      L.ktDauVao(k.id, hs);
    }
    const tuHoc = k.hinh_thuc_hoc === 'Tự học trực tuyến';
    const gid = ins('ghi_danh', { ho_so_id: o.ho_so_id, khoa_hoc_id: k.id, loai_hoc_vien: o.loai_hoc_vien, kenh: o.kenh, han_hoan_thanh: o.han_hoan_thanh || null, tien_do: 0, trang_thai: noiBo ? (tuHoc ? 'Đang học' : 'Chờ xếp lớp') : 'Chờ thanh toán' }, 'Tạo ghi danh');
    let don;
    if (noiBo) don = L.taoDon({ loai: 'Đào tạo nội bộ', ho_so_id: o.ho_so_id, dia_diem_id: k.dia_diem_id, lines: [{ dien_giai: `Đào tạo nội bộ ${k.ma}`, thanh_tien: 0 }], doi_tuong: 'Ghi danh', doi_tuong_id: gid });
    else {
      const bg = L.hocPhi(L.ct(k.id).id, k.dia_diem_id, S.day()); let toiThieu = null;
      if (bg && bg.so_dot > 1 && bg.ty_le_dot) { const tl = String(bg.ty_le_dot).replace(/[\[\]"]/g, '').split(',').map(Number); toiThieu = Math.round(k.hoc_phi * tl[0] / 100); }
      don = L.taoDon({ loai: 'Học phí', ho_so_id: o.ho_so_id, khach_hang_id: hs.khach_hang_id, dia_diem_id: k.dia_diem_id, lines: [{ dien_giai: `Học phí khóa học ${k.ma} - ${k.ten}`, thanh_tien: k.hoc_phi }], doi_tuong: 'Ghi danh', doi_tuong_id: gid, hd: o.hd || { ten: hs.ho_ten, dia_chi: hs.dia_chi_hien_tai, email: hs.email }, uu_dai_ma: o.uu_dai_ma, toi_thieu: toiThieu, han: o.kenh === 'Trực tuyến' ? S.addMin(S.ts(), P('HAN_HOC_PHI_GIO', 24) * 60) : null });
    }
    upd('ghi_danh', gid, { don_hang_id: don });
    if (noiBo) { L.taiKhoan(o.ho_so_id, 'HV_NOI_BO'); L.tb(o.ho_so_id, 'Giao khóa học', `Bạn được giao khóa học ${k.ten}${o.han_hoan_thanh ? ', hạn hoàn thành ' + S.fd(o.han_hoan_thanh) : ''}.`, '/hoc'); }
    else if (get('don_hang', don).trang_thai === 'Đã thanh toán') L.sauThanhToanGD(get('ghi_danh', gid)); // được giảm 100%
    return gid;
  };
  L.sauThanhToanGD = function (g) {
    const k = get('khoa_hoc', g.khoa_hoc_id), tk = L.taiKhoan(g.ho_so_id, 'HV_NGOAI'), ten = get('tai_khoan', tk).ten_dang_nhap, d = get('don_hang', g.don_hang_id);
    const moi = k.hinh_thuc_hoc === 'Tự học trực tuyến' ? 'Đang học' : g.kenh === 'Tại quầy' ? 'Chờ xếp lớp' : 'Chờ duyệt hồ sơ';
    upd('ghi_danh', g.id, { trang_thai: moi }, 'Đã thanh toán học phí');
    L.sms(g.ho_so_id, 'Biên nhận', `Biên nhận đơn hàng ${d.ma}: đã nhận ${S.vnd(d.da_tra)}. Tên đăng nhập: ${ten}. Trạng thái: ${moi}.`, '/hoc');
    L.guiKhaoSat(g.id, 'Sau khi đăng ký');
  };
  L.duyetHoSo = function (gd_id, kq, x) {
    S.need('ts.duyet'); const g = get('ghi_danh', gd_id); x = x || {};
    if (!['Chờ duyệt hồ sơ'].includes(g.trang_thai)) fail('Ghi danh không ở trạng thái Chờ duyệt hồ sơ.');
    if (kq === 'duyet') { upd('ghi_danh', gd_id, { trang_thai: 'Chờ xếp lớp', giay_to_thieu: null }, 'Duyệt hồ sơ'); q('SELECT * FROM giay_to WHERE ho_so_id=? AND ket_qua_kiem_tra=?', [g.ho_so_id, 'Chờ kiểm tra']).forEach((t) => upd('giay_to', t.id, { ket_qua_kiem_tra: 'Hợp lệ' })); L.tb(g.ho_so_id, 'Hồ sơ', 'Hồ sơ của bạn đã được duyệt. Trung tâm sẽ xếp lớp và gửi lịch học.', '/hoc'); }
    else if (kq === 'bo_sung') { if (!x.thieu) fail('Vui lòng chọn giấy tờ còn thiếu.'); upd('ghi_danh', gd_id, { trang_thai: 'Chờ bổ sung hồ sơ', giay_to_thieu: x.thieu }, 'Yêu cầu bổ sung hồ sơ'); L.tb(g.ho_so_id, 'Hồ sơ', `Hồ sơ còn thiếu: ${x.thieu}. Vui lòng nộp bổ sung.`, '/toi/ho-so'); }
    else { if (!x.ly_do) fail('Vui lòng nhập lý do từ chối.'); upd('ghi_danh', gd_id, { trang_thai: 'Đã hủy', ly_do: x.ly_do }, 'Từ chối hồ sơ'); const d = get('don_hang', g.don_hang_id); S.asSys(() => L.deNghiHoan(d.id, d.da_tra - d.da_hoan, 'Hồ sơ bị từ chối: ' + x.ly_do, true)); L.tb(g.ho_so_id, 'Hồ sơ', `Hồ sơ không đủ điều kiện: ${x.ly_do}. Trung tâm sẽ hoàn 100% học phí.`); }
  };
  L.nopBoSung = function (gd_id) { const g = get('ghi_danh', gd_id); if (g.trang_thai !== 'Chờ bổ sung hồ sơ') fail('Ghi danh không ở trạng thái Chờ bổ sung hồ sơ.'); upd('ghi_danh', gd_id, { trang_thai: 'Chờ duyệt hồ sơ' }, 'Học viên nộp bổ sung'); };
  L.daDongToiThieu = function (g) { if (g.loai_hoc_vien === 'Nội bộ') return true; const d = get('don_hang', g.don_hang_id); return !d || d.da_tra >= (d.toi_thieu || d.phai_tra); };
  L.xepLop = function (gd_ids, lop_id) {
    S.need('xl.xep'); const lop = get('lop_hoc', lop_id), con = lop.si_so_toi_da - L.siSo(lop_id);
    if (gd_ids.length > con) fail(`Lớp ${lop.ten} chỉ còn ${con} chỗ, bạn đang chọn ${gd_ids.length} học viên.`, 'Vượt Sĩ số tối đa. Chọn Xếp vừa đủ chỗ, hoặc Tạo lớp mới cho số còn lại.');
    for (const id of gd_ids) { const g = get('ghi_danh', id); if (!L.daDongToiThieu(g)) { L.tb(g.ho_so_id, 'Học phí', 'Bạn chưa hoàn tất học phí nên chưa được xếp lớp. Vui lòng thanh toán.', '/toi/don-hang'); fail(`Học viên ${S.lbl('ho_so_ca_nhan', g.ho_so_id)} chưa hoàn tất học phí.`, 'Học viên bên ngoài phải thanh toán trước khi xếp lớp. Bỏ chọn học viên đó; hệ thống đã gửi nhắc thanh toán cho học viên.'); } if (g.trang_thai !== 'Chờ xếp lớp') fail(`${S.lbl('ghi_danh', id)} không ở trạng thái Chờ xếp lớp.`); if (g.khoa_hoc_id !== lop.khoa_hoc_id) fail('Lớp học không thuộc khóa học của học viên.'); }
    for (const id of gd_ids) { const g = get('ghi_danh', id); upd('ghi_danh', id, { lop_hoc_id: lop_id, trang_thai: 'Đang học' }, 'Xếp lớp'); const tk = L.taiKhoan(g.ho_so_id, g.loai_hoc_vien === 'Nội bộ' ? 'HV_NOI_BO' : 'HV_NGOAI'); L.sms(g.ho_so_id, 'Xếp lớp', `Bạn đã được xếp vào lớp ${lop.ten}. Tên đăng nhập: ${get('tai_khoan', tk).ten_dang_nhap}. Mở đường dẫn để xem lịch học.`, '/lich-cua-toi'); }
  };
  L.chuyenLop = function (gd_id, lop_id) { S.need('xl.xep'); const g = get('ghi_danh', gd_id), lop = get('lop_hoc', lop_id); if (lop.khoa_hoc_id !== g.khoa_hoc_id) fail('Chuyển lớp chỉ áp dụng trong cùng khóa học.', 'Sang khóa học khác thì dùng Chuyển khóa.'); if (L.siSo(lop_id) >= lop.si_so_toi_da) fail(`Lớp ${lop.ten} đã đủ sĩ số.`, 'Chọn lớp học khác hoặc tạo lớp học mới.'); upd('ghi_danh', gd_id, { lop_hoc_id: lop_id }, 'Chuyển lớp'); L.tb(g.ho_so_id, 'Chuyển lớp', `Bạn đã được chuyển sang lớp ${lop.ten}. Tiến độ và điểm giữ nguyên, không phát sinh phí.`, '/lich-cua-toi'); };
  L.phiHocLai = (khoa_dich) => Math.round(get('khoa_hoc', khoa_dich).hoc_phi * (L.pb(khoa_dich).ty_le_phi_hoc_lai || 0));
  L.chuyenKhoa = function (gd_id, khoa_dich, lop_dich) {
    S.need('xl.xep'); const g = get('ghi_danh', gd_id), k = get('khoa_hoc', khoa_dich), lop = get('lop_hoc', lop_dich);
    if (g.trang_thai !== 'Không đạt') fail('Chỉ chuyển khóa cho ghi danh ở trạng thái Không đạt.', 'Chuyển lớp trong cùng khóa học thì dùng Chuyển lớp.');
    if (!lop || lop.khoa_hoc_id !== k.id) fail('Vui lòng chọn lớp học đích thuộc khóa học đích.');
    if (L.siSo(lop_dich) >= lop.si_so_toi_da) fail(`Lớp ${lop.ten} đã đủ sĩ số.`, 'Chọn lớp học khác của khóa học đích, hoặc tạo lớp học mới.');
    const phi = L.phiHocLai(khoa_dich);
    upd('ghi_danh', gd_id, { trang_thai: 'Đã chuyển khóa' }, 'Chuyển khóa: đóng ghi danh cũ');
    const nid = ins('ghi_danh', { ho_so_id: g.ho_so_id, khoa_hoc_id: k.id, lop_hoc_id: lop_dich, chuyen_tu_ghi_danh_id: gd_id, loai_hoc_vien: g.loai_hoc_vien, kenh: g.kenh, tien_do: 0, trang_thai: phi > 0 ? 'Chờ thanh toán' : 'Đang học' }, 'Chuyển khóa: tạo ghi danh mới');
    if (phi > 0) { const don = L.taoDon({ loai: 'Phí học lại', ho_so_id: g.ho_so_id, dia_diem_id: k.dia_diem_id, lines: [{ dien_giai: `Phí học lại khóa học ${k.ma}`, thanh_tien: phi }], doi_tuong: 'Ghi danh', doi_tuong_id: nid }); upd('ghi_danh', nid, { don_hang_id: don }); L.tb(g.ho_so_id, 'Học lại', `Bạn được chuyển sang khóa học ${k.ten}. Phí học lại ${S.vnd(phi)}.`, '/toi/don-hang'); }
    return nid;
  };
  L.doiTrangThaiGD = function (gd_id, moi, ly_do) {
    S.need('xl.xep'); const g = get('ghi_danh', gd_id); if (!ly_do) fail('Vui lòng nhập lý do.');
    const ok = { 'Bảo lưu': ['Đang học', 'Đủ điều kiện thi'], 'Thôi học': ['Đang học', 'Đủ điều kiện thi', 'Bảo lưu', 'Chờ xếp lớp'], 'Đang học': ['Bảo lưu'] }[moi] || [];
    if (!ok.includes(g.trang_thai)) fail(`Không chuyển được từ ${g.trang_thai} sang ${moi}.`);
    upd('ghi_danh', gd_id, { trang_thai: moi, ly_do }, moi === 'Đang học' ? 'Quay lại học sau bảo lưu' : 'Ghi nhận ' + moi);
  };
  L.giaoKhoa = function (khoa_id, ho_so_ids, han) {
    S.sys || S.need('nb.giao'); let n = 0, bo = 0;
    for (const h of ho_so_ids) { if (val(`SELECT 1 FROM ghi_danh WHERE ho_so_id=? AND khoa_hoc_id=? AND trang_thai IN ${GD_MO}`, [h, khoa_id])) { bo++; continue; } L.ghiDanh({ ho_so_id: h, khoa_hoc_id: khoa_id, kenh: 'Giao khóa học', loai_hoc_vien: 'Nội bộ', han_hoan_thanh: han }); n++; }
    return { n, bo };
  };
  /* Nhân viên mới tự nhận khóa học bắt buộc (Quy trình 5, Bước 5) */
  L.giaoBatBuoc = function (ns_id) {
    const ns = get('nhan_su', ns_id); const cts = q(`SELECT chuong_trinh_id c, so_ngay_han n FROM khoa_bat_buoc WHERE chuc_danh=? UNION SELECT id, 30 FROM chuong_trinh WHERE bat_buoc_nguoi_moi=1`, [ns.chuc_danh || '']);
    const out = [];
    for (const c of cts) { const k = one(`SELECT k.* FROM khoa_hoc k JOIN phien_ban_chuong_trinh p ON p.id=k.phien_ban_id WHERE p.chuong_trinh_id=? AND k.trang_thai IN ('Mở tuyển sinh','Đóng tuyển sinh','Đang học') ORDER BY k.ngay_khai_giang DESC LIMIT 1`, [c.c]); if (k) { const r = S.asSys(() => L.giaoKhoa(k.id, [ns.ho_so_id], S.addDay(S.day(), c.n))); if (r.n) out.push(k.ma); } }
    return out;
  };

  /* ---------- Bài học và tiến độ (Quy trình 7) ---------- */
  L.dsBaiHoc = function (g) {
    const pb = L.pb(g.khoa_hoc_id);
    const rows = q(`SELECT b.*, h.ten hp_ten, h.thu_tu hp_tt FROM bai_hoc b JOIN hoc_phan h ON h.id=b.hoc_phan_id WHERE h.phien_ban_id=? ORDER BY h.thu_tu, b.thu_tu`, [pb.id]);
    let truocXong = true, truocTen = null;
    for (const b of rows) {
      b.td = one('SELECT * FROM tien_do_bai_hoc WHERE ghi_danh_id=? AND bai_hoc_id=?', [g.id, b.id]);
      if (b.loai === 'Video') { b.xong = !!(b.td && b.td.trang_thai === 'Đã hoàn thành'); b.tt = b.td ? b.td.trang_thai : 'Chưa học'; }
      else if (b.loai === 'Kiểm tra') { b.xong = !!val(`SELECT 1 FROM luot_thi WHERE ghi_danh_id=? AND cau_hinh_id=? AND loai='Kiểm tra trong khóa' AND ket_qua='Đạt'`, [g.id, b.cau_hinh_de_thi_id]); b.tt = b.xong ? 'Đã hoàn thành' : 'Chưa học'; }
      else { b.xong = !!val(`SELECT 1 FROM diem_danh d JOIN buoi_hoc x ON x.id=d.buoi_hoc_id WHERE d.ghi_danh_id=? AND x.bai_hoc_id=? AND d.ket_qua='Có mặt'`, [g.id, b.id]); b.tt = b.xong ? 'Đã hoàn thành' : 'Chưa học'; }
      b.khoa = !!pb.hoc_tuan_tu && !truocXong; b.truoc = truocTen;
      if (b.bat_buoc && !b.xong && truocXong) { truocXong = false; truocTen = b.ten; }
    }
    return rows;
  };
  L.chuyenCan = function (g) {
    if (!g.lop_hoc_id) return 100;
    const r = one(`SELECT COUNT(*) t, SUM(CASE WHEN d.ket_qua='Có mặt' THEN 1 ELSE 0 END) c, SUM(CASE WHEN d.ket_qua='Vắng có phép' THEN 1 ELSE 0 END) p FROM buoi_hoc b LEFT JOIN diem_danh d ON d.buoi_hoc_id=b.id AND d.ghi_danh_id=? WHERE b.lop_hoc_id=? AND b.trang_thai='Đã kết thúc'`, [g.id, g.lop_hoc_id]);
    const mau = r.t - (r.p || 0); return mau > 0 ? Math.round((r.c || 0) * 100 / mau) : 100;
  };
  L.conNo = (g) => { const d = get('don_hang', g.don_hang_id); return d && ['Chờ thanh toán', 'Đã thanh toán một phần'].includes(d.trang_thai) ? d.phai_tra - d.da_tra : 0; };
  L.lyDoChuaDu = function (g) {
    const pb = L.pb(g.khoa_hoc_id), bh = L.dsBaiHoc(g), out = [];
    const thieu = bh.filter((b) => b.bat_buoc && !b.xong); if (thieu.length) out.push(`Chưa hoàn thành ${thieu.length} bài học bắt buộc`);
    const cc = L.chuyenCan(g); if (pb.ty_le_chuyen_can && cc < pb.ty_le_chuyen_can) out.push(`Chuyên cần ${cc}% dưới mức ${pb.ty_le_chuyen_can}%`);
    const no = L.conNo(g); if (no > 0) out.push(`Còn nợ học phí ${S.vnd(no)}`);
    return out;
  };
  L.capNhatTienDo = function (gd_id) {
    const g = get('ghi_danh', gd_id); if (!g) return; const bh = L.dsBaiHoc(g).filter((b) => b.bat_buoc), k = get('khoa_hoc', g.khoa_hoc_id);
    const pct = bh.length ? Math.round(bh.filter((b) => b.xong).length * 100 / bh.length) : 0;
    if (pct !== g.tien_do) S.db.run('UPDATE ghi_danh SET tien_do=? WHERE id=?', [pct, gd_id]), (S.dirty = true);
    if (g.trang_thai === 'Đang học' && !L.lyDoChuaDu(g).length && bh.length) {
      if (k.hinh_thuc_hoc === 'Tự học trực tuyến') { S.asSys(() => { upd('ghi_danh', gd_id, { trang_thai: 'Đạt', ket_qua: 'Đạt', ngay_chot: S.ts() }, 'Hệ thống tự xác nhận hoàn thành khóa tự học'); L.capChungNhan(gd_id); L.guiKhaoSat(gd_id, 'Sau khi kết thúc khóa học'); }); L.tb(g.ho_so_id, 'Kết quả', `Bạn đã hoàn thành khóa học ${k.ten}.`, '/toi/ket-qua'); }
      else { S.asSys(() => upd('ghi_danh', gd_id, { trang_thai: 'Đủ điều kiện thi' }, 'Tự chuyển Đủ điều kiện thi')); L.tb(g.ho_so_id, 'Đủ điều kiện thi', `Bạn đã đủ điều kiện dự thi khóa học ${k.ten}.`, '/toi/ca-thi'); }
    }
  };
  L.tienDoRow = function (gd_id, bai_id) { let t = one('SELECT * FROM tien_do_bai_hoc WHERE ghi_danh_id=? AND bai_hoc_id=?', [gd_id, bai_id]); if (!t) { const id = ins('tien_do_bai_hoc', { ghi_danh_id: gd_id, bai_hoc_id: bai_id, vi_tri_xa_nhat: 0, so_giay_da_xem: 0, phat_hien_tua: 0, so_lan_lam: 0, so_lan_dat_lai: 0, trang_thai: 'Chưa học' }); t = get('tien_do_bai_hoc', id); } return t; };
  /* Ghi tiến độ xem video: hệ thống tự đo số giây xem thật, không cho vượt vị trí xa nhất */
  L.xemVideo = function (gd_id, bai_id, pos, delta) {
    const t = L.tienDoRow(gd_id, bai_id), b = get('bai_hoc', bai_id), v = get('video', b.video_id);
    if (t.trang_thai === 'Đã hoàn thành' || t.trang_thai === 'Chờ làm câu hỏi ôn tập') return t;
    let tua = 0; if (pos > t.vi_tri_xa_nhat + delta + 1) { tua = 1; pos = t.vi_tri_xa_nhat; }
    const xa = Math.min(v.thoi_luong_giay, Math.max(t.vi_tri_xa_nhat, pos)), xem = t.so_giay_da_xem + Math.max(0, delta);
    let tt = 'Đang xem';
    if (xa >= v.thoi_luong_giay) tt = val('SELECT COUNT(*) c FROM cau_hoi_on_tap WHERE video_id=?', [v.id]) ? 'Chờ làm câu hỏi ôn tập' : 'Đã hoàn thành';
    S.db.run('UPDATE tien_do_bai_hoc SET vi_tri_xa_nhat=?, so_giay_da_xem=?, phat_hien_tua=MAX(phat_hien_tua,?), trang_thai=?, hoan_thanh_luc=? WHERE id=?', [xa, xem, tua, tt, tt === 'Đã hoàn thành' ? S.ts() : null, t.id]); S.dirty = true;
    if (tt === 'Đã hoàn thành') L.capNhatTienDo(gd_id);
    return Object.assign(t, { vi_tri_xa_nhat: xa, trang_thai: tt, tua });
  };
  L.nopOnTap = function (gd_id, bai_id, ans) {
    const t = L.tienDoRow(gd_id, bai_id), g = get('ghi_danh', gd_id), pb = L.pb(g.khoa_hoc_id), b = get('bai_hoc', bai_id);
    if (t.trang_thai !== 'Chờ làm câu hỏi ôn tập') fail('Bạn cần xem hết video trước khi làm câu hỏi ôn tập.');
    const qs = q('SELECT * FROM cau_hoi_on_tap WHERE video_id=?', [b.video_id]); const sai = qs.filter((c) => ans[c.id] !== c.dap_an_dung);
    const diem = Math.round((qs.length - sai.length) * 100 / qs.length), can = pb.ty_le_dat_on_tap || 80, max = pb.so_lan_lam_toi_da || 3, lan = t.so_lan_lam + 1, dat = diem >= can;
    ins('lan_lam_on_tap', { tien_do_id: t.id, lan_thu: lan, diem, dat: dat ? 1 : 0, nop_luc: S.ts() });
    const r = { dat, diem, can, sai, con: max - lan, max };
    if (dat) { S.db.run(`UPDATE tien_do_bai_hoc SET so_lan_lam=?, diem_cao_nhat=MAX(IFNULL(diem_cao_nhat,0),?), trang_thai='Đã hoàn thành', hoan_thanh_luc=? WHERE id=?`, [lan, diem, S.ts(), t.id]); L.capNhatTienDo(gd_id); }
    else if (lan >= max) {
      const vong = t.so_lan_dat_lai + 1; r.het = true;
      S.db.run(`UPDATE tien_do_bai_hoc SET so_lan_lam=0, diem_cao_nhat=MAX(IFNULL(diem_cao_nhat,0),?), trang_thai='Chưa học', vi_tri_xa_nhat=0, so_lan_dat_lai=? WHERE id=?`, [diem, vong, t.id]);
      if (vong >= P('SO_VONG_XEM_LAI', 2) && g.lop_hoc_id) { const lop = get('lop_hoc', g.lop_hoc_id), gv = lop.giao_vien_chu_nhiem_id && get('giao_vien', lop.giao_vien_chu_nhiem_id); if (gv) L.tb(gv.ho_so_id, 'Học viên cần hỗ trợ', `${S.lbl('ho_so_ca_nhan', g.ho_so_id)} đã xem lại ${vong} vòng bài ${b.ten} mà chưa đạt.`); }
    } else S.db.run('UPDATE tien_do_bai_hoc SET so_lan_lam=?, diem_cao_nhat=MAX(IFNULL(diem_cao_nhat,0),?) WHERE id=?', [lan, diem, t.id]);
    S.dirty = true; return r;
  };

  /* ---------- Buổi học: kiểm tra khi xếp lịch (Quy trình 2, Bước 4) ---------- */
  L.CA = () => [1, 2, 3, 4, 5].map((i) => { const [a, b] = String(P('CA_' + i, '')).split('-'); return { ca: 'Ca ' + i, a, b }; });
  const giao = (a1, b1, a2, b2) => a1 < b2 && a2 < b1;
  L.ktBuoi = function (v, id) {
    const mo = P('GIO_MO', '07:00'), dong = P('GIO_DONG', '22:00');
    if (!(v.gio_bat_dau < v.gio_ket_thuc)) fail('Giờ kết thúc phải sau Giờ bắt đầu.');
    if (S.ft(v.gio_bat_dau) < mo || S.ft(v.gio_ket_thuc) > dong || v.gio_bat_dau.slice(0, 10) !== v.gio_ket_thuc.slice(0, 10)) fail(`Buổi học nằm ngoài khung giờ cho phép (${mo} - ${dong}).`, 'Lịch phải đúng khung giờ đã đăng ký với cơ quan quản lý. Chọn ca trong khung giờ.');
    const ban = (col, val_) => one(`SELECT * FROM buoi_hoc WHERE ${col}=? AND id<>? AND trang_thai NOT IN ('Đã hủy') AND gio_bat_dau<? AND gio_ket_thuc>?`, [val_, id || 0, v.gio_ket_thuc, v.gio_bat_dau]);
    if (v.giao_vien_id) {
      const gv = get('giao_vien', v.giao_vien_id), lop = get('lop_hoc', v.lop_hoc_id), ct = L.ct(lop.khoa_hoc_id), dm = get('danh_muc', ct.danh_muc_id);
      const nl = one(`SELECT * FROM nang_luc_giang_day WHERE giao_vien_id=? AND danh_muc_id IN (?,?) ORDER BY ngay_het_han DESC`, [gv.id, dm.id, dm.cha_id || 0]);
      if (!nl) fail(`Giáo viên chưa được phép dạy ${S.lbl('danh_muc', dm.id)}.`, 'Chỉ giáo viên đủ điều kiện mới được đứng lớp. Chọn giáo viên khác, hoặc cập nhật Năng lực giảng dạy trong Hồ sơ giáo viên.');
      if (nl.ngay_het_han && nl.ngay_het_han < v.gio_bat_dau.slice(0, 10)) fail(`Giấy chứng nhận của giáo viên ${S.lbl('ho_so_ca_nhan', gv.ho_so_id)} hết hạn ngày ${S.fd(nl.ngay_het_han)}.`, 'Chọn giáo viên khác; hoặc cập nhật giấy chứng nhận mới trong Hồ sơ giáo viên.');
      const x = ban('giao_vien_id', v.giao_vien_id);
      if (x) {
        const day = v.gio_bat_dau.slice(0, 10), goiY = [];
        for (let n = 0; n < 7 && goiY.length < 3; n++) for (const c of L.CA()) { const dd = S.addDay(day, n), a = `${dd} ${c.a}:00`, b = `${dd} ${c.b}:00`; if (a > S.ts() && !one(`SELECT 1 FROM buoi_hoc WHERE giao_vien_id=? AND id<>? AND trang_thai<>'Đã hủy' AND gio_bat_dau<? AND gio_ket_thuc>?`, [gv.id, id || 0, b, a]) && goiY.length < 3) goiY.push(`${c.ca} ngày ${S.fd(dd)}`); }
        const khac = q(`SELECT g.* FROM giao_vien g WHERE g.trang_thai='Đang dạy' AND g.id<>? AND EXISTS(SELECT 1 FROM nang_luc_giang_day n WHERE n.giao_vien_id=g.id AND n.danh_muc_id IN (?,?) AND (n.ngay_het_han IS NULL OR n.ngay_het_han>=?)) AND NOT EXISTS(SELECT 1 FROM buoi_hoc b WHERE b.giao_vien_id=g.id AND b.trang_thai<>'Đã hủy' AND b.gio_bat_dau<? AND b.gio_ket_thuc>?)`, [gv.id, dm.id, dm.cha_id || 0, day, v.gio_ket_thuc, v.gio_bat_dau]).map((g) => S.lbl('giao_vien', g.id));
        fail(`Giáo viên ${S.lbl('ho_so_ca_nhan', gv.ho_so_id)} đã có buổi học khác từ ${S.ft(x.gio_bat_dau)} đến ${S.ft(x.gio_ket_thuc)}.`, `Một giáo viên không thể ở hai nơi cùng lúc. 3 ca trống gần nhất: ${goiY.join('; ') || 'không có'}. Giáo viên khác đang trống: ${khac.join(', ') || 'không có'}.`);
      }
    }
    if (v.phong_hoc_id) { const x = ban('phong_hoc_id', v.phong_hoc_id); if (x) fail(`${S.lbl('tai_nguyen', v.phong_hoc_id)} đã có buổi học khác từ ${S.ft(x.gio_bat_dau)} đến ${S.ft(x.gio_ket_thuc)}.`, 'Một tài nguyên không thể dùng cho hai buổi cùng lúc. Chọn phòng học khác hoặc đổi ca.'); }
  };

  /* ---------- Điểm danh tại lớp, tại sân tập (Quy trình 9) ---------- */
  L.maDD = (buoi_id, t) => String(((buoi_id * 7919 + Math.floor((t || S.now().getTime()) / 30000) * 104729) % 900000) + 100000);
  L.laGvCuaBuoi = (b) => !!(S.user && S.user.gv && b.giao_vien_id === S.user.gv.id);
  L.moDiemDanh = function (buoi_id) {
    const b = get('buoi_hoc', buoi_id), truoc = P('MO_TRUOC_PHUT', 15);
    if (!L.laGvCuaBuoi(b)) fail('Bạn không phải giáo viên của buổi học này.', 'Giáo viên dạy thay phải được giáo vụ đổi phân công trước.');
    if (['Đã kết thúc', 'Đã hủy'].includes(b.trang_thai)) fail(`Buổi học ${b.trang_thai.toLowerCase()}.`);
    if (S.ts() < S.addMin(b.gio_bat_dau, -truoc)) fail(`Điểm danh mở từ ${S.ft(S.addMin(b.gio_bat_dau, -truoc))}.`, `Chỉ mở từ ${truoc} phút trước giờ bắt đầu buổi học.`);
    if (!b.mo_diem_danh_luc) upd('buoi_hoc', buoi_id, { mo_diem_danh_luc: S.ts(), trang_thai: 'Đang diễn ra', bat_dau_luc: b.bat_dau_luc || S.ts() }, 'Mở điểm danh');
  };
  L.gdCuaBuoi = (b, ho_so_id) => one(`SELECT * FROM ghi_danh WHERE lop_hoc_id=? AND ho_so_id=? AND trang_thai IN ('Đang học','Đủ điều kiện thi')`, [b.lop_hoc_id, ho_so_id]);
  L.ghiDD = function (buoi_id, gd_id, o) { const d = one('SELECT * FROM diem_danh WHERE buoi_hoc_id=? AND ghi_danh_id=?', [buoi_id, gd_id]); if (d) { upd('diem_danh', d.id, o, 'Điểm danh'); return d.id; } return ins('diem_danh', Object.assign({ buoi_hoc_id: buoi_id, ghi_danh_id: gd_id, so_lan_xac_nhan: 0 }, o), 'Điểm danh'); };
  L.quetDD = function (code) {
    code = String(code).trim(); const now = S.now().getTime();
    const mo = q(`SELECT * FROM buoi_hoc WHERE mo_diem_danh_luc IS NOT NULL AND chot_luc IS NULL AND trang_thai='Đang diễn ra'`);
    let b = mo.find((x) => L.maDD(x.id, now) === code);
    if (!b) { for (const x of mo) for (let i = 1; i <= 240; i++) if (L.maDD(x.id, now - i * 30000) === code) fail('Mã đã hết hạn. Vui lòng quét mã đang hiển thị trên máy giáo viên.', 'Mã đổi mỗi 30 giây để tránh gửi ảnh cho người vắng mặt.'); fail('Mã điểm danh không đúng.', 'Quét lại mã đang hiển thị trên máy giáo viên.'); }
    const g = L.gdCuaBuoi(b, S.user.hs.id); if (!g) fail('Bạn không có tên trong buổi học này.', 'Liên hệ giáo vụ nếu vừa được chuyển lớp.');
    L.ghiDD(b.id, g.id, { ket_qua: 'Có mặt', cach_ghi_nhan: 'Quét mã', gio_vao: S.ts(), nguoi_ghi_id: S.user.id }); return b;
  };
  L.tichTay = function (buoi_id, gd_id, on) { const b = get('buoi_hoc', buoi_id); if (!L.laGvCuaBuoi(b)) fail('Bạn không phải giáo viên của buổi học này.'); if (b.chot_luc) fail('Điểm danh đã chốt. Gửi yêu cầu sửa cho giáo vụ?', 'Nhập lý do và gửi; giáo vụ duyệt; hệ thống lưu giá trị trước và sau.'); if (!b.mo_diem_danh_luc) fail('Chưa mở điểm danh.'); L.ghiDD(buoi_id, gd_id, { ket_qua: on ? 'Có mặt' : 'Vắng', cach_ghi_nhan: 'Tích tay', nguoi_ghi_id: S.user.id }); };
  L.chotDD = function (buoi_id, auto) {
    const b = get('buoi_hoc', buoi_id); if (b.chot_luc) return; if (!auto && !L.laGvCuaBuoi(b)) fail('Bạn không phải giáo viên của buổi học này.');
    const gds = q(`SELECT * FROM ghi_danh WHERE lop_hoc_id=? AND trang_thai IN ('Đang học','Đủ điều kiện thi')`, [b.lop_hoc_id]);
    gds.forEach((g) => { if (!val('SELECT 1 FROM diem_danh WHERE buoi_hoc_id=? AND ghi_danh_id=?', [buoi_id, g.id])) L.ghiDD(buoi_id, g.id, { ket_qua: 'Vắng', cach_ghi_nhan: 'Tự động' }); });
    upd('buoi_hoc', buoi_id, { chot_luc: S.ts(), ket_thuc_luc: b.ket_thuc_luc || S.ts(), trang_thai: 'Đã kết thúc' }, auto ? 'Hết giờ, hệ thống tự chốt điểm danh' : 'Chốt điểm danh');
    gds.forEach((g) => L.capNhatTienDo(g.id));
  };
  L.ycSuaDD = function (buoi_id, gd_id, sau, ly_do) { if (!ly_do) fail('Vui lòng nhập lý do.'); const d = one('SELECT * FROM diem_danh WHERE buoi_hoc_id=? AND ghi_danh_id=?', [buoi_id, gd_id]); return ins('yeu_cau_sua_diem_danh', { buoi_hoc_id: buoi_id, ghi_danh_id: gd_id, gia_tri_truoc: d ? d.ket_qua : 'Vắng', gia_tri_sau: sau, ly_do, nguoi_gui_id: S.user.id, trang_thai: 'Chờ duyệt' }, 'Gửi yêu cầu sửa điểm danh'); };
  L.duyetSuaDD = function (id, ok) { S.need('dd.duyet'); const y = get('yeu_cau_sua_diem_danh', id); if (y.trang_thai !== 'Chờ duyệt') fail('Yêu cầu đã được xử lý.'); upd('yeu_cau_sua_diem_danh', id, { trang_thai: ok ? 'Đã duyệt' : 'Từ chối', nguoi_duyet_id: S.user.id }, ok ? 'Duyệt sửa điểm danh' : 'Từ chối sửa điểm danh'); if (ok) { L.ghiDD(y.buoi_hoc_id, y.ghi_danh_id, { ket_qua: y.gia_tri_sau }); L.capNhatTienDo(y.ghi_danh_id); } };

  /* ---------- Lớp trực tuyến có giáo viên (Quy trình 8) ---------- */
  L.batDauBuoi = function (buoi_id) { const b = get('buoi_hoc', buoi_id); if (!L.laGvCuaBuoi(b)) fail('Bạn không phải giáo viên của buổi học này.'); if (b.trang_thai !== 'Đã lên lịch') fail(`Buổi học đang ở trạng thái ${b.trang_thai}.`); if (S.ts() < S.addMin(b.gio_bat_dau, -P('MO_TRUOC_PHUT', 15))) fail(`Buổi học bắt đầu lúc ${S.ft(b.gio_bat_dau)}. Chỉ bắt đầu được từ ${P('MO_TRUOC_PHUT', 15)} phút trước giờ học.`); upd('buoi_hoc', buoi_id, { trang_thai: 'Đang diễn ra', bat_dau_luc: S.ts(), so_lan_xac_nhan: 0 }, 'Bắt đầu buổi học'); };
  L.vaoLop = function (buoi_id) {
    const b = get('buoi_hoc', buoi_id), g = L.gdCuaBuoi(b, S.user.hs.id); if (!g) fail('Bạn không có tên trong buổi học này.', 'Liên hệ giáo vụ nếu vừa được chuyển lớp.');
    if (S.ts() < S.addMin(b.gio_bat_dau, -P('MO_TRUOC_PHUT', 15))) fail(`Lớp học mở lúc ${S.ft(S.addMin(b.gio_bat_dau, -P('MO_TRUOC_PHUT', 15)))}. Vui lòng quay lại sau.`, 'Nút Vào lớp chỉ mở từ 15 phút trước giờ học.');
    if (b.trang_thai === 'Cần xếp lại') fail('Buổi học đang được sắp xếp lại. Trung tâm sẽ thông báo lịch mới.');
    if (b.trang_thai !== 'Đang diễn ra') fail('Giáo viên chưa bắt đầu buổi học. Vui lòng chờ.', 'Nút Vào lớp bật sáng khi giáo viên bấm Bắt đầu buổi học.');
    const d = one('SELECT * FROM diem_danh WHERE buoi_hoc_id=? AND ghi_danh_id=?', [buoi_id, g.id]);
    if (!d) ins('diem_danh', { buoi_hoc_id: buoi_id, ghi_danh_id: g.id, gio_vao: S.ts(), so_phut_co_mat: 0, cach_ghi_nhan: 'Tự động', ket_qua: 'Vắng', so_lan_xac_nhan: 0 }, 'Vào lớp trực tuyến');
    else if (d.gio_ra || !d.gio_vao) upd('diem_danh', d.id, { gio_vao: S.ts(), gio_ra: null }, 'Vào lại lớp trực tuyến');
    return g;
  };
  L.roiLop = function (buoi_id, gd_id) { const d = one('SELECT * FROM diem_danh WHERE buoi_hoc_id=? AND ghi_danh_id=?', [buoi_id, gd_id]); if (d && d.gio_vao && !d.gio_ra) upd('diem_danh', d.id, { gio_ra: S.ts(), so_phut_co_mat: (d.so_phut_co_mat || 0) + Math.max(0, S.mins(d.gio_vao, S.ts())) }, 'Rời lớp trực tuyến'); };
  L.ycXacNhan = function (buoi_id) { const b = get('buoi_hoc', buoi_id); if (!L.laGvCuaBuoi(b)) fail('Bạn không phải giáo viên của buổi học này.'); if (b.trang_thai !== 'Đang diễn ra') fail('Buổi học chưa bắt đầu.'); upd('buoi_hoc', buoi_id, { xac_nhan_luc: S.ts(), so_lan_xac_nhan: (b.so_lan_xac_nhan || 0) + 1 }, 'Yêu cầu xác nhận có mặt'); };
  L.toiCoMat = function (buoi_id, gd_id) { const b = get('buoi_hoc', buoi_id), d = one('SELECT * FROM diem_danh WHERE buoi_hoc_id=? AND ghi_danh_id=?', [buoi_id, gd_id]); if (!b.xac_nhan_luc || S.mins(b.xac_nhan_luc, S.ts()) > 2 || !d) fail('Đã quá 2 phút nên không xác nhận được.', 'Hệ thống ghi một lần không xác nhận; ảnh hưởng đến Kết quả điểm danh.'); if ((d.so_lan_xac_nhan || 0) < b.so_lan_xac_nhan) upd('diem_danh', d.id, { so_lan_xac_nhan: (d.so_lan_xac_nhan || 0) + 1 }, 'Xác nhận có mặt'); };
  L.ketThucBuoi = function (buoi_id, auto) {
    const b = get('buoi_hoc', buoi_id); if (!auto && !L.laGvCuaBuoi(b)) fail('Bạn không phải giáo viên của buổi học này.'); if (b.trang_thai !== 'Đang diễn ra') return;
    if (b.hinh_thuc !== 'Trực tuyến có giáo viên') return L.chotDD(buoi_id, auto);
    const g0 = get('lop_hoc', b.lop_hoc_id), pb = L.pb(g0.khoa_hoc_id), tl = pb.ty_le_phut_co_mat || 80, tong = Math.max(1, S.mins(b.bat_dau_luc, S.ts()));
    q(`SELECT * FROM ghi_danh WHERE lop_hoc_id=? AND trang_thai IN ('Đang học','Đủ điều kiện thi')`, [b.lop_hoc_id]).forEach((g) => {
      L.roiLop(buoi_id, g.id); const d = one('SELECT * FROM diem_danh WHERE buoi_hoc_id=? AND ghi_danh_id=?', [buoi_id, g.id]);
      if (!d) return L.ghiDD(buoi_id, g.id, { ket_qua: 'Vắng', cach_ghi_nhan: 'Tự động', so_phut_co_mat: 0 });
      const ok = (d.so_phut_co_mat || 0) * 100 / tong >= tl && (d.so_lan_xac_nhan || 0) >= (b.so_lan_xac_nhan || 0);
      upd('diem_danh', d.id, { ket_qua: ok ? 'Có mặt' : 'Vắng' }, 'Tính kết quả điểm danh trực tuyến');
    });
    upd('buoi_hoc', buoi_id, { trang_thai: 'Đã kết thúc', ket_thuc_luc: S.ts(), chot_luc: S.ts() }, 'Kết thúc buổi học');
    q('SELECT id FROM ghi_danh WHERE lop_hoc_id=?', [b.lop_hoc_id]).forEach((g) => L.capNhatTienDo(g.id));
  };

  /* ---------- Kiểm tra buổi học (Quy trình 10) ---------- */
  L.lapBienBan = function (buoi_id, o) {
    S.need('kt.lap'); const b = get('buoi_hoc', buoi_id);
    if (L.laGvCuaBuoi(b)) fail('Bạn không thể kiểm tra buổi học do mình giảng dạy.', 'Người dạy và người kiểm tra phải là hai người khác nhau.');
    const ht = val(`SELECT COUNT(*) c FROM diem_danh WHERE buoi_hoc_id=? AND ket_qua='Có mặt'`, [buoi_id]) || 0, khop = !o.khong_co_lop && +o.si_so_thuc_te === ht && o.giao_vien_co_mat;
    const id = ins('bien_ban_kiem_tra', { buoi_hoc_id: buoi_id, nguoi_kiem_tra_id: S.user.id, thoi_diem: S.ts(), si_so_he_thong: ht, si_so_thuc_te: o.khong_co_lop ? 0 : +o.si_so_thuc_te, giao_vien_co_mat: o.khong_co_lop ? 0 : (o.giao_vien_co_mat ? 1 : 0), anh: o.anh || null, nhan_xet: (o.khong_co_lop ? 'Không có lớp tại nơi học. ' : '') + (o.nhan_xet || ''), tinh_trang_xu_ly: khop ? 'Khớp' : 'Chờ giải trình', han_giai_trinh: khop ? null : S.addMin(S.ts(), P('GIAI_TRINH_GIO', 24) * 60) }, 'Lập biên bản kiểm tra buổi học');
    if (!khop) {
      const gv = b.giao_vien_id && get('giao_vien', b.giao_vien_id), ten = S.lbl('buoi_hoc', b.id);
      if (gv) L.tb(gv.ho_so_id, 'Kiểm tra buổi học', `Buổi học ${ten} có chênh lệch sĩ số: hệ thống ${ht}, thực tế ${o.khong_co_lop ? 0 : o.si_so_thuc_te}. Vui lòng giải trình trước ${S.fdt(S.addMin(S.ts(), P('GIAI_TRINH_GIO', 24) * 60))}.`, '/app/giai-trinh');
      ['QL_TRUNG_TAM', 'GIAO_VU'].forEach((r) => L.tbVaiTro(r, 'Kiểm tra buổi học', `Buổi học ${ten} ${o.khong_co_lop ? 'không có lớp tại nơi học' : 'có chênh lệch sĩ số'}.`, '/qt/kiem-tra/bien-ban'));
    }
    return { id, khop, ht };
  };

  /* ---------- Thi: tạo đề, làm bài, chấm (Quy trình 11, 12, 27) ---------- */
  L.ktCauHinh = function (id) {
    const c = get('cau_hinh_de_thi', id), ns = q('SELECT * FROM cau_hinh_nhom WHERE cau_hinh_id=?', [id]), out = [];
    const tong = ns.reduce((s, n) => s + n.so_cau, 0);
    if (ns.length && tong !== c.tong_so_cau) out.push({ m: `Tổng số câu phân bổ theo nhóm (${tong}) khác Tổng số câu của đề (${c.tong_so_cau}).`, f: 'Sửa số câu từng nhóm cho khớp.' });
    ns.forEach((n) => { const co = val(`SELECT COUNT(*) c FROM cau_hoi q JOIN bo_cau_hoi_chi_tiet b ON b.cau_hoi_id=q.id WHERE b.bo_cau_hoi_id=? AND q.nhom_id=? AND q.dang_su_dung=1 ${n.chi_lay_diem_liet ? 'AND q.diem_liet=1' : ''}`, [c.bo_cau_hoi_id, n.nhom_id]); if (co < n.so_cau) out.push({ m: `Nhóm ${S.lbl('nhom_cau_hoi', n.nhom_id)} chỉ có ${co} câu trong bộ câu hỏi, không đủ ${n.so_cau} câu theo cấu hình.`, f: 'Giảm số câu của nhóm hoặc bổ sung câu vào bộ câu hỏi.' }); });
    if (!ns.length) { const co = val('SELECT COUNT(*) c FROM bo_cau_hoi_chi_tiet WHERE bo_cau_hoi_id=?', [c.bo_cau_hoi_id]); if (co < c.tong_so_cau) out.push({ m: `Bộ câu hỏi chỉ có ${co} câu, không đủ ${c.tong_so_cau} câu của đề.`, f: 'Bổ sung câu vào bộ câu hỏi hoặc giảm Tổng số câu.' }); }
    if (c.so_cau_dat > c.tong_so_cau) out.push({ m: 'Số câu đạt lớn hơn Tổng số câu.', f: 'Sửa Số câu đạt.' });
    return out;
  };
  L.apDungCauHinh = function (id) {
    S.need('thi.noi_dung'); const e = L.ktCauHinh(id); if (e.length) fail(e[0].m, e[0].f); const c = get('cau_hinh_de_thi', id);
    q(`SELECT * FROM cau_hinh_de_thi WHERE danh_muc_id=? AND dung_cho=? AND id<>? AND trang_thai='Đang áp dụng'`, [c.danh_muc_id, c.dung_cho, id]).forEach((o) => upd('cau_hinh_de_thi', o.id, { trang_thai: 'Ngừng áp dụng', ngay_ket_thuc: S.addDay(c.ngay_bat_dau, -1) }, 'Cấu hình cũ tự ngừng áp dụng'));
    upd('cau_hinh_de_thi', id, { trang_thai: 'Đang áp dụng' }, 'Áp dụng cấu hình đề thi');
  };
  L.taoDe = function (c, nhom_id) {
    const e = nhom_id ? [] : L.ktCauHinh(c.id); if (e.length) fail(e[0].m, e[0].f);
    const pool = (w, p) => q(`SELECT q.id FROM cau_hoi q JOIN bo_cau_hoi_chi_tiet b ON b.cau_hoi_id=q.id WHERE b.bo_cau_hoi_id=? AND q.dang_su_dung=1 ${w}`, [c.bo_cau_hoi_id, ...p]).map((r) => r.id);
    if (nhom_id) return S.shuffle(nhom_id === 'liet' ? pool('AND q.diem_liet=1', []) : pool('AND q.nhom_id=?', [nhom_id]));
    const ns = q('SELECT * FROM cau_hinh_nhom WHERE cau_hinh_id=?', [c.id]); let ids = [];
    if (!ns.length) ids = S.shuffle(pool('', [])).slice(0, c.tong_so_cau);
    else ns.forEach((n) => { ids = ids.concat(S.shuffle(pool('AND q.nhom_id=?' + (n.chi_lay_diem_liet ? ' AND q.diem_liet=1' : ''), [n.nhom_id])).slice(0, n.so_cau)); });
    return S.shuffle(ids);
  };
  L.moDe = function (luot_id, nhom_id) { const l = get('luot_thi', luot_id), c = get('cau_hinh_de_thi', l.cau_hinh_id); L.taoDe(c, nhom_id).forEach((cid, i) => ins('cau_tra_loi', { luot_thi_id: luot_id, cau_hoi_id: cid, thu_tu: i + 1 })); S.db.run(`UPDATE luot_thi SET mo_luc=?, trang_thai='Đang làm bài' WHERE id=?`, [S.ts(), luot_id]); S.dirty = true; };
  L.thiThu = function (cau_hinh_id, che_do, nhom_id, kieu) {
    const hs = S.user ? S.user.hs.id : null;
    const id = ins('luot_thi', { cau_hinh_id, loai: kieu || 'Thi thử', che_do: che_do || 'Thi theo đề', lan_thi: 1, ho_so_id: hs, so_dien_thoai: S.user ? S.user.sdt : null, phut_bu: 0, so_lan_roi_man_hinh: 0, trang_thai: 'Chờ mở' });
    L.moDe(id, che_do === 'Ôn theo chủ đề' ? nhom_id : null); return id;
  };
  L.hetGio = (l) => { const c = get('cau_hinh_de_thi', l.cau_hinh_id); return l.che_do === 'Ôn theo chủ đề' ? '9999' : S.addMin(l.mo_luc, c.thoi_gian_phut + (l.phut_bu || 0)); };
  L.traLoi = function (luot_id, ctl_id, pa) {
    const l = get('luot_thi', luot_id); if (l.trang_thai !== 'Đang làm bài') fail(l.trang_thai === 'Đình chỉ' ? 'Bài thi đã bị đình chỉ.' : 'Bài thi không ở trạng thái Đang làm bài.');
    if (S.ts() > L.hetGio(l)) { L.nopBai(luot_id, true); fail('Đã hết giờ làm bài. Bài của bạn đã được nộp.'); }
    const a = get('cau_tra_loi', ctl_id), ch = get('cau_hoi', a.cau_hoi_id);
    S.db.run('UPDATE cau_tra_loi SET phuong_an_chon=?, dung=?, tra_loi_luc=? WHERE id=?', [pa, pa === ch.dap_an_dung ? 1 : 0, S.ts(), ctl_id]); S.dirty = true;
  };
  L.nopBai = function (luot_id, auto) {
    const l = get('luot_thi', luot_id); if (l.trang_thai !== 'Đang làm bài') return l; const c = get('cau_hinh_de_thi', l.cau_hinh_id);
    const r = one(`SELECT SUM(CASE WHEN a.dung=1 THEN 1 ELSE 0 END) dung, SUM(CASE WHEN q.diem_liet=1 AND IFNULL(a.dung,0)=0 THEN 1 ELSE 0 END) liet, COUNT(*) tong FROM cau_tra_loi a JOIN cau_hoi q ON q.id=a.cau_hoi_id WHERE a.luot_thi_id=?`, [luot_id]);
    const saiLiet = c.bat_buoc_diem_liet && r.liet > 0 ? 1 : 0, canDat = l.che_do === 'Ôn theo chủ đề' ? Math.ceil(r.tong * c.so_cau_dat / c.tong_so_cau) : c.so_cau_dat;
    const dat = (r.dung || 0) >= canDat && !saiLiet;
    upd('luot_thi', luot_id, { nop_luc: S.ts(), so_cau_dung: r.dung || 0, sai_diem_liet: saiLiet, ket_qua: dat ? 'Đạt' : 'Không đạt', trang_thai: 'Đã nộp bài' }, auto ? 'Hết giờ, hệ thống tự nộp bài' : 'Nộp bài');
    if (l.loai === 'Kiểm tra trong khóa' && l.ghi_danh_id) {
      L.capNhatTienDo(l.ghi_danh_id); const g = get('ghi_danh', l.ghi_danh_id), pb = L.pb(g.khoa_hoc_id), pct = Math.round((r.dung || 0) * 100 / r.tong);
      if (pct < (pb.ty_le_giai_dap || 50) && g.lop_hoc_id) { const bd = one(`SELECT * FROM buoi_hoc WHERE lop_hoc_id=? AND gio_bat_dau>? AND trang_thai='Đã lên lịch' AND ghi_chu LIKE '%giải đáp%' ORDER BY gio_bat_dau LIMIT 1`, [g.lop_hoc_id, S.ts()]); if (bd) L.tb(g.ho_so_id, 'Buổi giải đáp', `Kết quả của bạn là ${pct}%. Bạn được mời dự buổi giải đáp lúc ${S.fdt(bd.gio_bat_dau)}.`, '/lich-cua-toi'); }
    }
    return get('luot_thi', luot_id);
  };
  L.roiManHinh = function (luot_id) { const l = get('luot_thi', luot_id); if (l.trang_thai !== 'Đang làm bài' || l.loai !== 'Thi chính thức') return 0; const n = (l.so_lan_roi_man_hinh || 0) + 1; S.db.run('UPDATE luot_thi SET so_lan_roi_man_hinh=? WHERE id=?', [n, luot_id]); S.dirty = true; return n; };
  /* Thi chính thức */
  L.dsDuDieuKien = function (lop_id) { const gds = q(`SELECT * FROM ghi_danh WHERE lop_hoc_id=? AND trang_thai IN ('Đang học','Đủ điều kiện thi')`, [lop_id]); return { du: gds.filter((g) => g.trang_thai === 'Đủ điều kiện thi'), chua: gds.filter((g) => g.trang_thai === 'Đang học').map((g) => ({ g, ly_do: L.lyDoChuaDu(g) })) }; };
  L.taoCaThi = function (v) {
    S.need('thi.ca'); if (!(v.gio_bat_dau < v.gio_ket_thuc)) fail('Giờ kết thúc phải sau Giờ bắt đầu.');
    const ds = L.dsDuDieuKien(v.lop_hoc_id);
    const id = ins('ca_thi', { lop_hoc_id: v.lop_hoc_id, cau_hinh_id: v.cau_hinh_id, nguoi_coi_thi_id: v.nguoi_coi_thi_id, dia_diem_id: v.dia_diem_id, gio_bat_dau: v.gio_bat_dau, gio_ket_thuc: v.gio_ket_thuc, can_mo_bai: 1, trang_thai: 'Đã lên lịch' }, 'Tạo ca thi');
    let n = 0;
    ds.du.forEach((g) => { if (val(`SELECT 1 FROM luot_thi WHERE ghi_danh_id=? AND loai='Thi chính thức' AND (ket_qua='Đạt' OR trang_thai IN ('Chờ mở','Đã xác minh','Đang làm bài'))`, [g.id])) return; L.themThiSinh(id, g.id); n++; });
    return { id, n, chua: ds.chua };
  };
  L.soLanThi = (gd_id) => val(`SELECT COUNT(*) c FROM luot_thi WHERE ghi_danh_id=? AND loai='Thi chính thức' AND trang_thai IN ('Đã nộp bài','Đã chốt','Đình chỉ')`, [gd_id]) || 0;
  L.themThiSinh = function (ca_id, gd_id) {
    const ca = get('ca_thi', ca_id), g = get('ghi_danh', gd_id), lan = L.soLanThi(gd_id) + 1, pb = L.pb(g.khoa_hoc_id);
    if (lan - 1 > (pb.so_lan_thi_lai == null ? 99 : pb.so_lan_thi_lai)) fail(`${S.lbl('ghi_danh', gd_id)} đã hết số lần thi lại tối đa (${pb.so_lan_thi_lai}).`, 'Gửi duyệt kết quả Không đạt rồi chuyển khóa theo Quy trình 14.');
    let don = null;
    if (lan > 1 && g.loai_hoc_vien === 'Bên ngoài') { const bg = L.hocPhi(L.ct(g.khoa_hoc_id).id, null, S.day()); if (bg && bg.phi_thi_lai > 0) don = L.taoDon({ loai: 'Phí thi lại', ho_so_id: g.ho_so_id, dia_diem_id: ca.dia_diem_id, lines: [{ dien_giai: `Phí thi lại lần ${lan}`, thanh_tien: bg.phi_thi_lai }], doi_tuong: 'Lượt thi' }); }
    const id = ins('luot_thi', { ca_thi_id: ca_id, ghi_danh_id: gd_id, ho_so_id: g.ho_so_id, cau_hinh_id: ca.cau_hinh_id, loai: 'Thi chính thức', che_do: 'Thi theo đề', lan_thi: lan, phut_bu: 0, so_lan_roi_man_hinh: 0, don_hang_id: don, trang_thai: 'Chờ mở' }, lan > 1 ? 'Xếp thi lại' : 'Đưa vào ca thi');
    L.tb(g.ho_so_id, 'Ca thi', `Bạn có ca thi lúc ${S.fdt(ca.gio_bat_dau)}${don ? '. Vui lòng thanh toán phí thi lại trước ca thi' : ''}.`, don ? '/toi/don-hang' : '/toi/ca-thi'); return id;
  };
  const coiCa = (l) => { S.need('thi.coi'); const ca = get('ca_thi', l.ca_thi_id); if (ca.nguoi_coi_thi_id !== S.user.id) fail('Bạn không được phân công coi ca thi này.', 'Người coi thi chỉ thao tác trên ca được phân công.'); if (ca.trang_thai === 'Đã kết thúc') fail('Ca thi đã kết thúc.'); return ca; };
  L.xacMinh = function (luot_id) { const l = get('luot_thi', luot_id); coiCa(l); if (l.trang_thai !== 'Chờ mở') fail('Thí sinh không ở trạng thái Chờ mở.'); upd('luot_thi', luot_id, { trang_thai: 'Đã xác minh', nguoi_xac_minh_id: S.user.id, xac_minh_luc: S.ts() }, 'Xác minh thí sinh'); };
  L.vangThi = function (luot_id, ly_do) { const l = get('luot_thi', luot_id); coiCa(l); upd('luot_thi', luot_id, { trang_thai: 'Vắng thi', ly_do }, 'Ghi Vắng thi'); };
  L.moBai = function (luot_id) {
    const l = get('luot_thi', luot_id), ca = coiCa(l);
    if (l.trang_thai !== 'Đã xác minh') fail('Chỉ mở bài cho thí sinh ở trạng thái Đã xác minh.', 'Bắt buộc xác minh trước khi mở bài để chống thi hộ.');
    if (l.don_hang_id && get('don_hang', l.don_hang_id).trang_thai !== 'Đã thanh toán') fail('Thí sinh chưa thanh toán phí thi lại.', 'Phí thi lại phải trả trước ca thi lại.');
    L.moDe(luot_id); S.audit('Lượt thi', luot_id, 'Mở bài thi', null, { mo_luc: S.ts() });
    if (ca.trang_thai === 'Đã lên lịch') upd('ca_thi', ca.id, { trang_thai: 'Đang thi' }, 'Ca thi bắt đầu');
    const k = get('khoa_hoc', get('lop_hoc', ca.lop_hoc_id).khoa_hoc_id); if (k.trang_thai === 'Đang học') S.asSys(() => upd('khoa_hoc', k.id, { trang_thai: 'Đang thi' }, 'Ca thi đầu tiên bắt đầu'));
  };
  L.congPhut = function (luot_id, phut, ly_do) { const l = get('luot_thi', luot_id); coiCa(l); if (!(phut > 0) || !ly_do) fail('Vui lòng nhập số phút và lý do.'); if (l.trang_thai !== 'Đang làm bài') fail('Chỉ cộng phút bù cho thí sinh Đang làm bài.'); upd('luot_thi', luot_id, { phut_bu: (l.phut_bu || 0) + phut, ly_do: 'Cộng phút bù: ' + ly_do }, 'Cộng phút bù'); };
  L.dinhChi = function (luot_id, ly_do) { const l = get('luot_thi', luot_id); coiCa(l); if (!ly_do) fail('Vui lòng ghi biên bản lý do đình chỉ.'); upd('luot_thi', luot_id, { trang_thai: 'Đình chỉ', ly_do, ket_qua: 'Không đạt', nop_luc: S.ts() }, 'Đình chỉ thi'); };
  L.ketThucCa = function (ca_id, bien_ban) {
    S.need('thi.coi'); const ca = get('ca_thi', ca_id); if (ca.nguoi_coi_thi_id !== S.user.id) fail('Bạn không được phân công coi ca thi này.');
    q('SELECT * FROM luot_thi WHERE ca_thi_id=?', [ca_id]).forEach((l) => { if (l.trang_thai === 'Đang làm bài') L.nopBai(l.id, true); else if (['Chờ mở', 'Đã xác minh'].includes(l.trang_thai)) upd('luot_thi', l.id, { trang_thai: 'Vắng thi', ly_do: l.ly_do || 'Chưa được mở bài khi ca thi kết thúc' }, 'Vắng thi'); });
    upd('ca_thi', ca_id, { trang_thai: 'Đã kết thúc', bien_ban: bien_ban || 'Ca thi kết thúc bình thường.' }, 'Kết thúc ca thi và lập biên bản');
  };

  /* ---------- Kết quả và chứng nhận (Quy trình 13) ---------- */
  L.deXuatKetQua = function (lop_id) {
    return q(`SELECT * FROM ghi_danh WHERE lop_hoc_id=? AND trang_thai IN ('Đang học','Đủ điều kiện thi','Đạt','Không đạt') ORDER BY id`, [lop_id]).map((g) => {
      const pb = L.pb(g.khoa_hoc_id), ls = q(`SELECT * FROM luot_thi WHERE ghi_danh_id=? AND loai='Thi chính thức' ORDER BY id`, [g.id]);
      const dat = ls.find((l) => l.ket_qua === 'Đạt'), truot = ls.filter((l) => l.ket_qua === 'Không đạt').length, no = L.conNo(g), cc = L.chuyenCan(g), toiDa = 1 + (pb.so_lan_thi_lai == null ? 0 : pb.so_lan_thi_lai);
      let dx, ly = [];
      if (['Đạt', 'Không đạt'].includes(g.trang_thai)) { dx = g.trang_thai; ly.push('Đã chốt'); }
      else if (dat && no > 0) { dx = 'Chưa đủ điều kiện'; ly.push(`Còn nợ học phí ${S.vnd(no)} nên chưa được xét Đạt`); }
      else if (dat) dx = 'Đạt';
      else if (truot >= toiDa) { dx = 'Không đạt'; ly.push(`Đã thi ${truot} lần, hết số lần thi lại tối đa`); }
      else { dx = 'Chưa đủ điều kiện'; ly = L.lyDoChuaDu(g); if (truot) ly.push(`Đã thi ${truot} lần chưa đạt, còn ${toiDa - truot} lượt thi lại`); else if (g.trang_thai === 'Đủ điều kiện thi') ly.push('Chưa thi'); }
      return { g, dx, ly: ly.join('; '), diem: dat ? dat.so_cau_dung : (ls.length ? ls[ls.length - 1].so_cau_dung : null), cc, no, lan: ls.length };
    });
  };
  L.guiDuyetKQ = function (lop_id) { S.need('kq.sua'); if (val(`SELECT 1 FROM de_nghi_chot WHERE lop_hoc_id=? AND trang_thai='Chờ duyệt'`, [lop_id])) fail('Lớp học này đang có đề nghị chờ duyệt.'); const dx = L.deXuatKetQua(lop_id).filter((r) => ['Đạt', 'Không đạt'].includes(r.dx) && !['Đạt', 'Không đạt'].includes(r.g.trang_thai)); if (!dx.length) fail('Chưa có học viên nào có đề xuất Đạt hoặc Không đạt để chốt.', 'Tổ chức thi trước, hoặc xử lý các lý do Chưa đủ điều kiện.'); const id = ins('de_nghi_chot', { lop_hoc_id: lop_id, loai: 'Chốt kết quả', nguoi_gui_id: S.user.id, trang_thai: 'Chờ duyệt' }, 'Gửi duyệt kết quả'); L.tbVaiTro('QL_TRUNG_TAM', 'Kết quả', `Lớp ${S.lbl('lop_hoc', lop_id)} chờ duyệt và chốt kết quả.`, '/qt/ket-qua/duyet'); return id; };
  L.capChungNhan = function (gd_id) { if (val(`SELECT 1 FROM chung_nhan WHERE ghi_danh_id=? AND trang_thai='Hiệu lực'`, [gd_id])) return; const so = S.seq('CN' + S.day().slice(0, 4) + '-', 'chung_nhan', 'so_chung_nhan', 5); return ins('chung_nhan', { ghi_danh_id: gd_id, so_chung_nhan: so, ma_tra_cuu: Math.random().toString(36).slice(2, 10).toUpperCase(), ngay_cap: S.day(), trang_thai: 'Hiệu lực' }, 'Cấp chứng nhận'); };
  L.duyetChot = function (dn_id, ok, ly_do) {
    S.need('kq.chot'); const dn = get('de_nghi_chot', dn_id); if (dn.trang_thai !== 'Chờ duyệt') fail('Đề nghị đã được xử lý.');
    if (dn.nguoi_gui_id === S.user.id) fail('Người gửi duyệt và người duyệt phải là hai người khác nhau.');
    upd('de_nghi_chot', dn_id, { trang_thai: ok ? 'Đã duyệt' : 'Từ chối', nguoi_duyet_id: S.user.id, thoi_diem_duyet: S.ts(), ly_do: ok ? dn.ly_do : ly_do }, ok ? 'Duyệt' : 'Từ chối'); if (!ok) return {};
    const lop = get('lop_hoc', dn.lop_hoc_id);
    if (dn.loai === 'Mở lại kết quả') {
      q(`SELECT * FROM ghi_danh WHERE lop_hoc_id=? AND trang_thai IN ('Đạt','Không đạt')`, [lop.id]).forEach((g) => { upd('ghi_danh', g.id, { trang_thai: 'Đủ điều kiện thi', ket_qua: null, ngay_chot: null }, 'Mở lại kết quả đã chốt'); q(`SELECT * FROM luot_thi WHERE ghi_danh_id=? AND trang_thai='Đã chốt'`, [g.id]).forEach((l) => upd('luot_thi', l.id, { trang_thai: 'Đã nộp bài' }, 'Mở lại lượt thi')); q(`SELECT * FROM chung_nhan WHERE ghi_danh_id=? AND trang_thai='Hiệu lực'`, [g.id]).forEach((c) => upd('chung_nhan', c.id, { trang_thai: 'Đã thu hồi' }, 'Thu hồi chứng nhận do mở lại kết quả')); });
      const k = get('khoa_hoc', lop.khoa_hoc_id); if (k.trang_thai === 'Đã chốt kết quả') upd('khoa_hoc', k.id, { trang_thai: 'Đang thi' }, 'Mở lại kết quả'); return {};
    }
    const rs = L.deXuatKetQua(lop.id); let dat = 0, kd = 0, no = rs.filter((r) => r.no > 0 && r.dx === 'Chưa đủ điều kiện').length;
    rs.forEach((r) => {
      if (['Đạt', 'Không đạt'].includes(r.g.trang_thai) || !['Đạt', 'Không đạt'].includes(r.dx)) return;
      upd('ghi_danh', r.g.id, { trang_thai: r.dx, ket_qua: r.dx, ngay_chot: S.ts() }, 'Chốt kết quả: ' + r.dx);
      q(`SELECT * FROM luot_thi WHERE ghi_danh_id=? AND trang_thai='Đã nộp bài' AND loai='Thi chính thức'`, [r.g.id]).forEach((l) => upd('luot_thi', l.id, { trang_thai: 'Đã chốt' }, 'Chốt lượt thi'));
      if (r.dx === 'Đạt') { L.capChungNhan(r.g.id); dat++; } else kd++;
      L.tb(r.g.ho_so_id, 'Kết quả', `Kết quả khóa học ${S.lbl('khoa_hoc', r.g.khoa_hoc_id)}: ${r.dx}.`, '/toi/ket-qua'); L.guiKhaoSat(r.g.id, 'Sau khi kết thúc khóa học');
    });
    const k = get('khoa_hoc', lop.khoa_hoc_id);
    if (!val(`SELECT 1 FROM ghi_danh WHERE khoa_hoc_id=? AND trang_thai IN ('Đang học','Đủ điều kiện thi')`, [k.id]) && ['Đang học', 'Đang thi'].includes(k.trang_thai)) upd('khoa_hoc', k.id, { trang_thai: 'Đã chốt kết quả' }, 'Khóa học đã chốt kết quả');
    return { dat, kd, no };
  };
  L.thuHoiCN = function (id, ly_do) { S.need('kq.sua'); if (!ly_do) fail('Vui lòng nhập lý do thu hồi.'); upd('chung_nhan', id, { trang_thai: 'Đã thu hồi' }, 'Thu hồi chứng nhận: ' + ly_do); };

  /* ---------- Khảo sát (Quy trình 31) ---------- */
  L.guiKhaoSat = function (gd_id, thoi_diem) { const m = one('SELECT * FROM mau_khao_sat WHERE thoi_diem_gui=? AND dang_dung=1', [thoi_diem]); if (!m || val('SELECT 1 FROM phieu_khao_sat WHERE mau_id=? AND ghi_danh_id=?', [m.id, gd_id])) return; const g = get('ghi_danh', gd_id); const id = ins('phieu_khao_sat', { mau_id: m.id, ghi_danh_id: gd_id, nhan_vien_tu_van_id: g.nguoi_tao || null, gui_luc: S.ts() }, 'Gửi phiếu khảo sát'); L.tb(g.ho_so_id, 'Khảo sát', `Mời bạn đánh giá: ${m.ten}.`, '/khao-sat/' + id); };
  L.traLoiKhaoSat = function (phieu_id, diem, y_kien) { const p = get('phieu_khao_sat', phieu_id); if (p.tra_loi_luc) fail('Phiếu khảo sát này đã được trả lời.'); const tcs = q('SELECT * FROM tieu_chi_khao_sat WHERE mau_id=?', [p.mau_id]); for (const t of tcs) if (!(diem[t.id] >= 1 && diem[t.id] <= 5)) fail(`Vui lòng chọn điểm cho tiêu chí: ${t.ten}.`); tcs.forEach((t) => ins('diem_tieu_chi', { phieu_id, tieu_chi_id: t.id, diem: diem[t.id] })); upd('phieu_khao_sat', phieu_id, { y_kien: y_kien || null, tra_loi_luc: S.ts() }, 'Trả lời khảo sát'); };
})();
