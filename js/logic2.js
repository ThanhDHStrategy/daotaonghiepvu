/* logic2.js - Sân tập, phương tiện, cho thuê, giao nhận, chìa khóa, kiểm tra sân, đối chiếu thiết bị định vị,
   tác vụ tự động theo thời gian, việc cần xử lý của tôi. */
(function () {
  'use strict';
  const L = S.L, { q, one, val, get, ins, upd, fail, P } = S;
  const GIU = `('Đang giữ chỗ','Đã xác nhận','Đang sử dụng','Trả trễ')`;
  L.loaiSan = () => one(`SELECT * FROM loai_tai_nguyen WHERE ma='SAN'`);
  L.dsSan = (dd) => q(`SELECT t.* FROM tai_nguyen t JOIN loai_tai_nguyen l ON l.id=t.loai_id WHERE l.ma='SAN' AND t.trang_thai<>'Ngừng sử dụng' ${dd ? 'AND t.dia_diem_id=' + +dd : ''} ORDER BY t.ma`);
  L.dsLoaiXe = () => q(`SELECT * FROM loai_tai_nguyen WHERE can_giao_nhan=1 ORDER BY id`);
  L.tamNgung = (tn_id, a, b) => one(`SELECT * FROM tam_ngung WHERE tai_nguyen_id=? AND tu_luc<? AND (den_luc IS NULL OR den_luc>?)`, [tn_id, b, a]);
  L.ttTaiNguyen = (t) => (t.trang_thai === 'Ngừng sử dụng' ? t.trang_thai : L.tamNgung(t.id, S.ts(), S.addMin(S.ts(), 1)) ? 'Tạm ngưng' : 'Sẵn sàng');
  /* Sức chứa: ngày cụ thể ưu tiên hơn thứ trong tuần; không khai báo thì dùng Sức chứa mặc định */
  L.sucChua = function (san_id, day, hhmm) {
    const thu = S.thu(day);
    const r = one(`SELECT * FROM suc_chua_khung_gio WHERE san_id=? AND dang_ap_dung=1 AND gio_bat_dau<=? AND gio_ket_thuc>? AND (ngay_ap_dung=? OR (ngay_ap_dung IS NULL AND thu_trong_tuan=?)) ORDER BY ngay_ap_dung IS NULL, id DESC`, [san_id, hhmm, hhmm, day, thu]);
    return r ? r.suc_chua_toi_da : (get('tai_nguyen', san_id).suc_chua_mac_dinh || 0);
  };
  L.dangDung = function (san_id, a, b, bo_phieu) {
    const r = one(`SELECT IFNULL(SUM(k.so_phuong_tien_ngoai + (SELECT COUNT(*) FROM phuong_tien_trong_lich x WHERE x.lich_id=k.id)),0) n FROM lich_khai_thac k JOIN phieu_thue p ON p.id=k.phieu_thue_id WHERE k.san_id=? AND p.trang_thai IN ${GIU} AND p.id<>? AND k.gio_bat_dau<? AND k.gio_ket_thuc>?`, [san_id, bo_phieu || 0, b, a]);
    return r.n;
  };
  L.oGio = () => P('O_GIO_PHUT', 30);
  /* Lưới giờ của một sân trong một ngày */
  L.luoiGio = function (san_id, day) {
    const out = [], u = L.oGio(); let t = `${day} ${P('GIO_MO', '07:00')}:00`; const end = `${day} ${P('GIO_DONG', '22:00')}:00`;
    while (t < end) { const b = S.addMin(t, u), cap = L.sucChua(san_id, day, S.ft(t)), dung = L.dangDung(san_id, t, b), tn = L.tamNgung(san_id, t, b); out.push({ a: t, b, cap, dung, con: Math.max(0, cap - dung), tn, qua: b <= S.ts() }); t = b; }
    return out;
  };
  L.ktSucChua = function (san_id, a, b, them, bo_phieu, kieu) {
    const san = get('tai_nguyen', san_id), tn = L.tamNgung(san_id, a, b);
    if (san.trang_thai === 'Ngừng sử dụng') fail(`Sân ${san.ten} đã ngừng sử dụng.`);
    if (tn) fail(`Sân tạm ngưng từ ${S.fdt(tn.tu_luc)} đến ${tn.den_luc ? S.fdt(tn.den_luc) : 'khi có thông báo mới'} do ${tn.ly_do}.`, 'Chọn sân tập khác hoặc khung giờ khác.');
    const u = L.oGio(); let t = a;
    while (t < b) { const e = S.addMin(t, u), con = L.sucChua(san_id, t.slice(0, 10), S.ft(t)) - L.dangDung(san_id, t, e, bo_phieu);
      if (them > con) {
        if (kieu === 'khach') { const g = L.luoiGio(san_id, a.slice(0, 10)).find((s) => s.a > t && !s.qua && !s.tn && s.con >= them); fail(`Khung giờ này đã đủ chỗ. Khung gần nhất còn trống: ${g ? S.ft(g.a) : 'không còn trong ngày'}.`, 'Chọn khung giờ gợi ý.'); }
        if (kieu === 'dao_tao') fail(`Sân ${san.ten} chỉ còn chứa được ${Math.max(0, con)} phương tiện trong khung giờ này.`, 'Tổng phương tiện của mọi phiếu thuê trong cùng ô giờ không được vượt sức chứa của sân tập. Giảm số lượng, chọn sân tập khác, hoặc đổi giờ buổi học.');
        fail(`Khung giờ ${S.ft(t)} của sân ${san.ten} chỉ còn chứa được ${Math.max(0, con)} phương tiện.`, 'Giảm số phương tiện hoặc chọn khung giờ khác.');
      } t = e; }
  };
  L.xeBan = (xe_id, a, b, bo_phieu) => one(`SELECT x.*, p.ma, p.muc_dich FROM phuong_tien_trong_lich x JOIN lich_khai_thac k ON k.id=x.lich_id JOIN phieu_thue p ON p.id=k.phieu_thue_id WHERE x.phuong_tien_id=? AND p.trang_thai IN ${GIU} AND p.id<>? AND x.gio_bat_dau<? AND x.gio_ket_thuc>?`, [xe_id, bo_phieu || 0, b, a]);
  L.xeTrong = function (loai_id, dia_diem_id, a, b, bo_phieu) {
    return q(`SELECT * FROM tai_nguyen WHERE loai_id=? AND dia_diem_id=? AND trang_thai='Sẵn sàng' ORDER BY ma`, [loai_id, dia_diem_id]).filter((x) => !L.tamNgung(x.id, a, b) && !L.xeBan(x.id, a, b, bo_phieu));
  };

  /* ---------- Giá thuê (Quy trình 28): giá riêng của khách hàng trước, giá chung sau; ngày áp dụng gần nhất không sau Giờ bắt đầu ---------- */
  L.giaThue = function (w, id, kh, day) { return one(`SELECT * FROM bang_don_gia_thue WHERE ${w}=? AND dang_ap_dung=1 AND ngay_ap_dung<=? AND (khach_hang_id=? OR khach_hang_id IS NULL) ORDER BY khach_hang_id IS NULL, ngay_ap_dung DESC`, [id, day, kh || 0]); };
  L.phuongPhap = (san_id, kh, day) => one(`SELECT * FROM phuong_phap_tinh_tien WHERE dang_ap_dung=1 AND ngay_ap_dung<=? AND (san_id=? OR san_id IS NULL) AND (khach_hang_id=? OR khach_hang_id IS NULL) ORDER BY khach_hang_id IS NULL, san_id IS NULL, ngay_ap_dung DESC`, [day, san_id, kh || 0]);
  L.tinhTienThue = function (o) { // {san_id, khach_hang_id, bat_dau, ket_thuc, xe:[{loai_id, so}], so_ngoai, giao_vien, pp}
    const day = o.bat_dau.slice(0, 10), gio = S.mins(o.bat_dau, o.ket_thuc) / 60, pp = o.pp || L.phuongPhap(o.san_id, o.khach_hang_id, day) || { ten: 'Mặc định', cach_tinh_tong: 'Tiền sân cộng tiền phương tiện', cach_tinh_san: 'Theo giờ thuê sân', cach_tinh_phuong_tien: 'Theo giờ của từng phương tiện' };
    const lines = [], gs = L.giaThue('san_id', o.san_id, o.khach_hang_id, day), dgs = gs ? gs.don_gia_gio : 0, soTT = (o.xe || []).reduce((s, x) => s + x.so, 0), soNgoai = o.so_ngoai || 0, san = get('tai_nguyen', o.san_id);
    const add = (dien_giai, so_luong, don_gia) => { if (so_luong > 0) lines.push({ dien_giai, so_luong, don_gia, thanh_tien: Math.round(so_luong * don_gia) }); };
    if (pp.cach_tinh_tong === 'Không tính tiền') { /* 0 đồng */ }
    else if (pp.cach_tinh_tong === 'Trọn gói theo giờ') add(`Trọn gói theo giờ - ${san.ten}`, gio, pp.don_gia_tron_goi || 0);
    else if (pp.cach_tinh_tong === 'Trọn gói theo lượt') add(`Trọn gói theo lượt - ${san.ten}`, 1, pp.don_gia_tron_goi || 0);
    else {
      const cs = pp.cach_tinh_san || 'Theo giờ thuê sân';
      if (cs === 'Theo giờ thuê sân') add(`Tiền sân ${san.ten} (giờ)`, gio, dgs);
      else if (cs === 'Số phương tiện ngoài nhân số giờ') add(`Tiền sân ${san.ten} (phương tiện ngoài x giờ)`, soNgoai * gio, dgs);
      else if (cs === 'Số phương tiện trung tâm nhân số giờ') add(`Tiền sân ${san.ten} (phương tiện trung tâm x giờ)`, soTT * gio, dgs);
      else if (cs === 'Tổng số phương tiện nhân số giờ') add(`Tiền sân ${san.ten} (tổng phương tiện x giờ)`, (soTT + soNgoai) * gio, dgs);
      else if (cs === 'Cố định theo lượt') add(`Tiền sân ${san.ten} (theo lượt)`, 1, dgs);
      const cx = pp.cach_tinh_phuong_tien || 'Theo giờ của từng phương tiện';
      (o.xe || []).forEach((x) => { const g = L.giaThue('loai_tai_nguyen_id', x.loai_id, o.khach_hang_id, day), dg = g ? g.don_gia_gio : 0, ten = S.lbl('loai_tai_nguyen', x.loai_id); if (cx === 'Theo giờ của từng phương tiện') add(`Tiền phương tiện ${ten} (phương tiện x giờ)`, x.so * gio, dg); else if (cx === 'Cố định theo từng phương tiện') add(`Tiền phương tiện ${ten} (theo chiếc)`, x.so, dg); });
    }
    if (o.giao_vien && pp.cach_tinh_tong !== 'Không tính tiền') add('Tiền giáo viên kèm (giờ)', gio, gs && gs.don_gia_giao_vien ? gs.don_gia_giao_vien : 0);
    return { lines, tong: lines.reduce((s, l) => s + l.thanh_tien, 0), pp, gio };
  };
  L.luuPhuongPhap = function (v, id) {
    S.need('tc.gia');
    if (v.dang_ap_dung) { const x = one(`SELECT * FROM phuong_phap_tinh_tien WHERE dang_ap_dung=1 AND id<>? AND IFNULL(san_id,0)=? AND IFNULL(khach_hang_id,0)=? AND ngay_ap_dung=?`, [id || 0, v.san_id || 0, v.khach_hang_id || 0, v.ngay_ap_dung]); if (x) fail(`Đã có phương pháp ${x.ten} áp dụng cho cùng sân tập và khách hàng từ ngày ${S.fd(x.ngay_ap_dung)}.`, 'Bấm Tạo phiên bản mới từ phương pháp đang có; phiên bản cũ tự ngừng vào ngày liền trước.'); }
    return id ? (upd('phuong_phap_tinh_tien', id, v), id) : ins('phuong_phap_tinh_tien', v);
  };

  /* ---------- Phiếu thuê (Quy trình 15, 16, 29) ---------- */
  L.taoPhieu = function (o) {
    // o: {lich:[{san_id, bat_dau, ket_thuc, loai_id, so_xe, xe_ids, so_ngoai}], sdt, ten, khach_hang_id, kenh, hd, giao_vien, giao_vien_kem_id, muc_dich, buoi_hoc_id, du_kien, kieu}
    const mucDich = o.muc_dich || 'Cho thuê', daoTao = mucDich === 'Đào tạo';
    if (daoTao && !o.buoi_hoc_id) fail('Phiếu thuê mục đích Đào tạo phải gắn với một buổi học.', 'Tránh lợi dụng mục đích Đào tạo để dùng phương tiện không trả tiền. Tạo từ màn hình Lịch học, bấm Giữ sân tập và phương tiện.');
    if (!daoTao && !/^0\d{9}$/.test(o.sdt || '')) fail('Vui lòng nhập Số điện thoại 10 chữ số.', 'Chỉ bắt buộc số điện thoại; thông tin hóa đơn riêng là tùy chọn.');
    const san0 = get('tai_nguyen', o.lich[0].san_id), gan = [], lines = []; let pp0 = null;
    for (const k of o.lich) {
      const san = get('tai_nguyen', k.san_id), mo = P('GIO_MO', '07:00'), dong = P('GIO_DONG', '22:00');
      if (!(k.bat_dau < k.ket_thuc)) fail('Giờ kết thúc phải sau Giờ bắt đầu.');
      if (S.ft(k.bat_dau) < mo || S.ft(k.ket_thuc) > dong) fail(`Khung giờ nằm ngoài giờ hoạt động (${mo} - ${dong}).`);
      if (k.ket_thuc <= S.ts()) fail('Khung giờ đã qua.', 'Chọn khung giờ từ thời điểm hiện tại trở đi.');
      let xe = [];
      if (k.xe_ids && k.xe_ids.length) { xe = k.xe_ids.map((id) => get('tai_nguyen', id)); for (const x of xe) { const tn = L.tamNgung(x.id, k.bat_dau, k.ket_thuc), b = L.xeBan(x.id, k.bat_dau, k.ket_thuc); if (tn) fail(`Phương tiện ${x.bien_so} tạm ngưng do ${tn.ly_do}.`, 'Chọn phương tiện khác.'); if (b) fail(b.muc_dich === 'Cho thuê' ? `Phương tiện ${x.bien_so} đã có khách thuê từ ${S.ft(b.gio_bat_dau)} đến ${S.ft(b.gio_ket_thuc)}.` : `Phương tiện ${x.bien_so} đã được giữ cho buổi học từ ${S.ft(b.gio_bat_dau)} đến ${S.ft(b.gio_ket_thuc)}.`, 'Chọn phương tiện khác; không tự hủy phiếu thuê của khách.'); } }
      else if (k.loai_id) { const free = L.xeTrong(k.loai_id, san.dia_diem_id, k.bat_dau, k.ket_thuc), n = k.so_xe || 1; if (free.length < n) fail(o.vua_xem ? 'Phương tiện vừa được người khác đặt. Vui lòng chọn lại.' : `Khung giờ này đã hết ${S.lbl('loai_tai_nguyen', k.loai_id)}. Bạn có thể chọn khung giờ khác hoặc mang phương tiện riêng.`, o.vua_xem ? 'Hai người chọn cùng lúc, người bấm Đặt trước được giữ chỗ. Quay lại chọn phương tiện còn trống.' : 'Chọn khung giờ khác, loại phương tiện khác, hoặc Mang phương tiện riêng.'); xe = free.slice(0, n); }
      const them = xe.length + (k.so_ngoai || 0); if (them < 1) fail('Vui lòng chọn thuê phương tiện của trung tâm hoặc nhập số phương tiện mang theo.');
      if (!o.du_kien) L.ktSucChua(k.san_id, k.bat_dau, k.ket_thuc, them, 0, daoTao ? 'dao_tao' : o.kieu);
      const byLoai = {}; xe.forEach((x) => (byLoai[x.loai_id] = (byLoai[x.loai_id] || 0) + 1));
      if (!daoTao) { const t = L.tinhTienThue({ san_id: k.san_id, khach_hang_id: o.khach_hang_id, bat_dau: k.bat_dau, ket_thuc: k.ket_thuc, xe: Object.keys(byLoai).map((l) => ({ loai_id: +l, so: byLoai[l] })), so_ngoai: k.so_ngoai || 0, giao_vien: o.giao_vien }); pp0 = pp0 || t.pp; t.lines.forEach((l) => lines.push(Object.assign(l, { dien_giai: `${l.dien_giai} ${S.fd(k.bat_dau)} ${S.ft(k.bat_dau)}-${S.ft(k.ket_thuc)}` }))); }
      gan.push({ k, xe });
    }
    const hs = daoTao ? null : L.hoSoTheoSdt(o.sdt, o.ten), kh = o.khach_hang_id ? get('khach_hang', o.khach_hang_id) : null;
    const giu = S.addMin(S.ts(), o.du_kien ? P('HAN_DU_KIEN_GIO', 24) * 60 : P('GIU_CHO_PHUT', 10));
    const pid = ins('phieu_thue', { ma: S.seq('PT', 'phieu_thue', 'ma', 6), dia_diem_id: san0.dia_diem_id, khach_hang_id: o.khach_hang_id || null, so_dien_thoai: daoTao ? (S.user ? S.user.sdt : '') : o.sdt, muc_dich: mucDich, buoi_hoc_id: o.buoi_hoc_id || null, giao_vien_kem_id: o.giao_vien_kem_id || null, phuong_phap_id: pp0 && pp0.id ? pp0.id : null, ngay_lap: S.ts(), giu_cho_den: daoTao ? null : giu, kenh: o.kenh, nguoi_tao_id: S.user ? S.user.id : null, loai_phuong_tien_id: o.lich[0].loai_id || null, ho_so_id: hs, trang_thai: daoTao ? 'Đã xác nhận' : o.du_kien ? 'Dự kiến' : 'Đang giữ chỗ' }, 'Tạo phiếu thuê');
    gan.forEach(({ k, xe }) => { const lid = ins('lich_khai_thac', { phieu_thue_id: pid, san_id: k.san_id, gio_bat_dau: k.bat_dau, gio_ket_thuc: k.ket_thuc, so_phuong_tien_ngoai: k.so_ngoai || 0, ghi_chu: k.ghi_chu || null }); xe.forEach((x) => ins('phuong_tien_trong_lich', { lich_id: lid, phuong_tien_id: x.id, gio_bat_dau: k.bat_dau, gio_ket_thuc: k.ket_thuc })); });
    const don = L.taoDon({ loai: daoTao ? 'Đào tạo nội bộ' : 'Thuê sân tập và phương tiện', ho_so_id: hs, khach_hang_id: o.khach_hang_id || null, dia_diem_id: san0.dia_diem_id, lines: daoTao ? [{ dien_giai: 'Giữ sân tập và phương tiện cho buổi học thực hành', thanh_tien: 0 }] : lines, doi_tuong: 'Phiếu thuê', doi_tuong_id: pid, han: daoTao ? null : giu, uu_dai_ma: o.uu_dai_ma,
      hd: o.hd && o.hd.ten ? o.hd : kh ? { ten: kh.ten, mst: kh.ma_so_thue, dia_chi: kh.dia_chi, email: kh.email } : null });
    upd('phieu_thue', pid, { don_hang_id: don });
    if (!daoTao) { L.taiKhoan(hs, 'KHACH_THUE'); if (get('don_hang', don).trang_thai === 'Đã thanh toán') upd('phieu_thue', pid, { trang_thai: 'Đã xác nhận' }, 'Phiếu thuê đã xác nhận'); }
    if (daoTao) upd('buoi_hoc', o.buoi_hoc_id, { phieu_thue_id: pid }, 'Gắn phiếu thuê giữ sân tập và phương tiện');
    return pid;
  };
  L.chiTietPhieu = function (p) {
    const lich = q('SELECT * FROM lich_khai_thac WHERE phieu_thue_id=? ORDER BY gio_bat_dau', [p.id]);
    lich.forEach((k) => (k.xe = q('SELECT t.* FROM phuong_tien_trong_lich x JOIN tai_nguyen t ON t.id=x.phuong_tien_id WHERE x.lich_id=?', [k.id])));
    return { lich, bd: lich.length ? lich[0].gio_bat_dau : null, kt: lich.length ? lich[lich.length - 1].gio_ket_thuc : null, don: get('don_hang', p.don_hang_id), giao: one(`SELECT * FROM giao_nhan WHERE phieu_thue_id=? AND loai='Giao' ORDER BY id LIMIT 1`, [p.id]), nhan: one(`SELECT * FROM giao_nhan WHERE phieu_thue_id=? AND loai='Nhận lại' ORDER BY id LIMIT 1`, [p.id]) };
  };
  L.lichHienTai = function (p) { const ls = L.chiTietPhieu(p).lich, now = S.ts(), tr = P('MO_TRUOC_PHUT', 15); return ls.find((k) => S.addMin(k.gio_bat_dau, -tr) <= now && now <= k.gio_ket_thuc) || ls.find((k) => k.gio_bat_dau > now) || ls[ls.length - 1]; };
  /* Quét mã phiếu thuê: kết quả màu xanh, vàng, đỏ kèm chữ (Quy trình 17, Bước 1) */
  L.quetPhieu = function (ma) {
    const kn = one(`SELECT * FROM ket_noi WHERE loai='Kênh gửi tin'`); if (localStorage.getItem('sgb_offline_' + S.slot) === '1') return { mau: 'do', msg: 'Không kiểm tra được phiếu thuê do mất kết nối.', fix: 'Di chuyển đến điểm có mạng; không giao phương tiện dựa trên ảnh chụp màn hình.' };
    const p = one('SELECT * FROM phieu_thue WHERE ma=?', [String(ma || '').trim().toUpperCase()]);
    if (!p) return { mau: 'do', msg: 'Không tìm thấy phiếu thuê.', fix: 'Kiểm tra lại mã phiếu thuê.' };
    const c = L.chiTietPhieu(p), k = L.lichHienTai(p), now = S.ts(), tr = P('MO_TRUOC_PHUT', 15), r = { p, c, k };
    if (S.user && S.user.site && p.dia_diem_id !== S.user.site) return Object.assign(r, { mau: 'do', msg: `Phiếu thuê thuộc sân ${S.lbl('tai_nguyen', k.san_id)}.`, fix: 'Chỉ khách sang đúng sân tập.' });
    if (p.trang_thai === 'Hết hạn giữ chỗ') return Object.assign(r, { mau: 'do', msg: 'Phiếu thuê đã hết hạn giữ chỗ.', fix: 'Hướng dẫn khách đặt lại.' });
    if (['Đã hủy', 'Không đến', 'Hoàn thành', 'Dự kiến'].includes(p.trang_thai)) return Object.assign(r, { mau: 'do', msg: `Phiếu thuê ở trạng thái ${p.trang_thai}.`, fix: p.trang_thai === 'Dự kiến' ? 'Khách chưa chốt và chưa thanh toán.' : 'Phiếu thuê không còn hiệu lực để giao phương tiện.' });
    if (p.trang_thai === 'Đang giữ chỗ') return Object.assign(r, { mau: 'vang', msg: 'Chờ thu tiền mặt', so_tien: L.conPhaiTra(c.don), fix: 'Nhận tiền rồi bấm Đã thu tiền; thu xong chuyển xanh. Khách chuyển khoản thì chờ màn hình chuyển xanh, không giao dựa trên ảnh chụp chuyển khoản.' });
    if (['Đang sử dụng', 'Trả trễ'].includes(p.trang_thai)) return Object.assign(r, { mau: 'xanh', che_do: 'nhan', msg: p.trang_thai === 'Trả trễ' ? 'Trả trễ, chờ thu phụ thu' : 'Đang sử dụng: sẵn sàng nhận lại phương tiện' });
    if (c.giao) return Object.assign(r, { mau: 'do', msg: `Phương tiện đã được giao lúc ${S.ft(c.giao.thoi_diem)} bởi ${S.lbl('tai_khoan', c.giao.nguoi_thuc_hien_id)}.`, fix: 'Mỗi phiếu thuê chỉ giao một lần, tránh dùng lại ảnh chụp mã.' });
    if (now < S.addMin(k.gio_bat_dau, -tr)) return Object.assign(r, { mau: 'do', msg: `Chưa đến giờ. Phiếu thuê bắt đầu lúc ${S.ft(k.gio_bat_dau)}${k.gio_bat_dau.slice(0, 10) !== S.day() ? ' ngày ' + S.fd(k.gio_bat_dau) : ''}.`, fix: `Chỉ giao từ ${tr} phút trước Giờ bắt đầu.` });
    return Object.assign(r, { mau: 'xanh', che_do: 'giao', msg: 'Hợp lệ: phiếu thuê Đã xác nhận, đúng sân tập, đúng giờ' });
  };
  L.giaoXe = function (phieu_id, da_kiem_tra) {
    S.need('thue.giao_nhan', 'dd.day'); const p = get('phieu_thue', phieu_id), r = L.quetPhieu(p.ma);
    if (r.mau !== 'xanh' || r.che_do !== 'giao') fail(r.msg, r.fix);
    const xe = r.k.xe; (xe.length ? xe : [null]).forEach((x) => ins('giao_nhan', { phieu_thue_id: phieu_id, phuong_tien_id: x ? x.id : null, loai: 'Giao', nguoi_thuc_hien_id: S.user.id, thoi_diem: S.ts() }, 'Giao phương tiện'));
    upd('phieu_thue', phieu_id, { trang_thai: 'Đang sử dụng', da_kiem_tra_dieu_kien: da_kiem_tra ? 1 : 0 }, 'Giao phương tiện');
  };
  L.doiXe = function (phieu_id, xe_cu, xe_moi) { S.need('thue.giao_nhan', 'thue.sua'); const row = one('SELECT x.* FROM phuong_tien_trong_lich x JOIN lich_khai_thac k ON k.id=x.lich_id WHERE k.phieu_thue_id=? AND x.phuong_tien_id=?', [phieu_id, xe_cu]); if (!row) fail('Không tìm thấy phương tiện trong phiếu thuê.'); if (L.xeBan(xe_moi, row.gio_bat_dau, row.gio_ket_thuc, phieu_id)) fail('Phương tiện thay thế đã có lịch trong khung giờ này.'); upd('phuong_tien_trong_lich', row.id, { phuong_tien_id: xe_moi }, 'Đổi phương tiện'); };
  L.khongGiaoDuoc = function (phieu_id, ly_do) { S.need('thue.giao_nhan', 'thue.sua'); const p = get('phieu_thue', phieu_id); upd('phieu_thue', phieu_id, { trang_thai: 'Đã hủy', ly_do_huy: 'Không giao được: ' + (ly_do || 'hết phương tiện cùng loại') }, 'Không giao được phương tiện'); const d = get('don_hang', p.don_hang_id); S.asSys(() => L.deNghiHoan(d.id, d.da_tra - d.da_hoan, 'Không giao được phương tiện cho phiếu thuê ' + p.ma, true)); if (p.ho_so_id) L.tb(p.ho_so_id, 'Phiếu thuê', `Trung tâm không giao được phương tiện cho phiếu ${p.ma}. Trung tâm sẽ hoàn 100%.`); };
  L.nhanLai = function (phieu_id, tinh_trang, ghi_chu) {
    S.need('thue.giao_nhan', 'dd.day'); const p = get('phieu_thue', phieu_id), c = L.chiTietPhieu(p);
    if (p.trang_thai !== 'Đang sử dụng') fail(`Phiếu thuê đang ở trạng thái ${p.trang_thai}, không nhận lại được.`);
    const k = c.lich.filter((x) => x.gio_bat_dau <= S.ts()).pop() || c.lich[0], tre = Math.max(0, S.mins(k.gio_ket_thuc, S.ts())), choPhep = P('TRA_TRE_PHUT', 10);
    (k.xe.length ? k.xe : [null]).forEach((x) => ins('giao_nhan', { phieu_thue_id: phieu_id, phuong_tien_id: x ? x.id : null, loai: 'Nhận lại', nguoi_thuc_hien_id: S.user.id, thoi_diem: S.ts(), tinh_trang, phut_tre: tre, ghi_chu: ghi_chu || null }, 'Nhận lại phương tiện'));
    const out = { tre, phu_thu: 0 };
    if (tinh_trang === 'Có hư hỏng') L.tbVaiTro('QL_SAN', 'Hư hỏng phương tiện', `Phiếu thuê ${p.ma} trả phương tiện có hư hỏng: ${ghi_chu || ''}. Cần định giá bồi thường.`, '/qt/cho-thue/phieu-thue/' + p.id);
    if (tre > choPhep && p.muc_dich === 'Cho thuê') {
      const soO = Math.ceil(tre / L.oGio()), tongO = Math.max(1, Math.round(S.mins(k.gio_bat_dau, k.gio_ket_thuc) / L.oGio())), gia = Math.round((c.don.tong_tien / Math.max(1, c.lich.length)) / tongO);
      out.phu_thu = soO * gia;
      if (out.phu_thu > 0) { out.don = L.taoDon({ loai: 'Phụ thu', ho_so_id: p.ho_so_id, khach_hang_id: p.khach_hang_id, dia_diem_id: p.dia_diem_id, lines: [{ dien_giai: `Phụ thu trả trễ ${tre} phút - phiếu ${p.ma}`, so_luong: soO, don_gia: gia, thanh_tien: out.phu_thu }], doi_tuong: 'Phiếu thuê', doi_tuong_id: p.id }); upd('phieu_thue', phieu_id, { trang_thai: 'Trả trễ' }, 'Trả trễ, phát sinh phụ thu'); return out; }
    }
    upd('phieu_thue', phieu_id, { trang_thai: 'Hoàn thành' }, 'Nhận lại phương tiện'); return out;
  };
  L.boiThuong = function (phieu_id, so_tien, mo_ta) { S.need('thue.sua'); const p = get('phieu_thue', phieu_id); if (!(so_tien > 0)) fail('Vui lòng nhập số tiền bồi thường.'); return L.taoDon({ loai: 'Dịch vụ khác', ho_so_id: p.ho_so_id, khach_hang_id: p.khach_hang_id, dia_diem_id: p.dia_diem_id, lines: [{ dien_giai: `Bồi thường hư hỏng - phiếu ${p.ma}: ${mo_ta || ''}`, thanh_tien: so_tien }], doi_tuong: 'Phiếu thuê', doi_tuong_id: p.id }); };
  L.huyPhieu = function (phieu_id, ly_do, khach) {
    const p = get('phieu_thue', phieu_id), c = L.chiTietPhieu(p); if (!khach) S.need('thue.sua');
    if (!['Dự kiến', 'Đang giữ chỗ', 'Đã xác nhận'].includes(p.trang_thai)) fail(`Phiếu thuê ở trạng thái ${p.trang_thai} nên không hủy được.`);
    if (khach && p.trang_thai === 'Đã xác nhận' && S.ts() >= c.bd) fail('Đã đến giờ bắt đầu nên không tự hủy được.', 'Liên hệ nhân viên sân.');
    upd('phieu_thue', phieu_id, { trang_thai: 'Đã hủy', ly_do_huy: ly_do || (khach ? 'Khách tự hủy' : null) }, 'Hủy phiếu thuê');
    if (c.don.trang_thai === 'Chờ thanh toán') upd('don_hang', c.don.id, { trang_thai: 'Đã hủy' }, 'Hủy đơn hàng theo phiếu thuê');
    else if (c.don.da_tra > 0 && S.ts() < c.bd) { S.asSys(() => L.deNghiHoan(c.don.id, c.don.da_tra - c.don.da_hoan, `Hủy phiếu thuê ${p.ma} trước giờ bắt đầu: hoàn 100% theo chính sách`, true)); return { hoan: c.don.da_tra }; }
    if (p.buoi_hoc_id) S.db.run('UPDATE buoi_hoc SET phieu_thue_id=NULL WHERE id=? AND phieu_thue_id=?', [p.buoi_hoc_id, p.id]);
    return { hoan: 0 };
  };
  L.doiGio = function (phieu_id, lich_id, a, b) { S.need('thue.sua', 'tn.sua'); const p = get('phieu_thue', phieu_id), k = get('lich_khai_thac', lich_id), xe = q('SELECT * FROM phuong_tien_trong_lich WHERE lich_id=?', [lich_id]); if (!['Dự kiến', 'Đang giữ chỗ', 'Đã xác nhận'].includes(p.trang_thai)) fail('Chỉ đổi giờ khi chưa giao phương tiện.'); L.ktSucChua(k.san_id, a, b, xe.length + k.so_phuong_tien_ngoai, phieu_id); xe.forEach((x) => { if (L.xeBan(x.phuong_tien_id, a, b, phieu_id) || L.tamNgung(x.phuong_tien_id, a, b)) fail(`Phương tiện ${S.lbl('tai_nguyen', x.phuong_tien_id)} không trống trong khung giờ mới.`, 'Chọn khung giờ khác hoặc đổi phương tiện.'); }); upd('lich_khai_thac', lich_id, { gio_bat_dau: a, gio_ket_thuc: b }, 'Đổi giờ phiếu thuê'); xe.forEach((x) => upd('phuong_tien_trong_lich', x.id, { gio_bat_dau: a, gio_ket_thuc: b })); if (p.ho_so_id) L.tb(p.ho_so_id, 'Phiếu thuê', `Phiếu thuê ${p.ma} đã đổi sang ${S.fdt(a)} - ${S.ft(b)}.`, '/thue/phieu/' + p.ma); };
  /* Giữ sân tập và phương tiện cho buổi học thực hành (Quy trình 16) */
  L.giuSan = function (buoi_id, san_id, xe_ids) {
    S.need('thue.dao_tao'); const b = get('buoi_hoc', buoi_id);
    if (b.hinh_thuc !== 'Thực hành') fail('Chỉ giữ sân tập và phương tiện cho buổi học hình thức Thực hành.');
    if (b.phieu_thue_id) fail('Buổi học này đã có phiếu thuê giữ sân tập và phương tiện.', 'Hủy phiếu thuê cũ trước khi giữ lại.');
    return L.taoPhieu({ muc_dich: 'Đào tạo', buoi_hoc_id: buoi_id, kenh: 'Nhân viên tạo', lich: [{ san_id, bat_dau: b.gio_bat_dau, ket_thuc: b.gio_ket_thuc, xe_ids }] });
  };
  /* Tạm ngưng tài nguyên: trả về các phiếu thuê bị ảnh hưởng (Quy trình 33, Bước 5) */
  L.phieuBiAnhHuong = function (tn_id, a, b) { b = b || '9999'; return q(`SELECT DISTINCT p.* FROM phieu_thue p JOIN lich_khai_thac k ON k.phieu_thue_id=p.id LEFT JOIN phuong_tien_trong_lich x ON x.lich_id=k.id WHERE p.trang_thai IN ('Dự kiến','Đang giữ chỗ','Đã xác nhận') AND (k.san_id=? OR x.phuong_tien_id=?) AND k.gio_bat_dau<? AND k.gio_ket_thuc>?`, [tn_id, tn_id, b, a]); };
  L.taoTamNgung = function (tn_id, a, b, ly_do, ghi_chu) { S.need('tn.sua'); if (!a || !ly_do) fail('Vui lòng nhập thời điểm bắt đầu và lý do.'); if (b && b <= a) fail('Thời điểm kết thúc phải sau thời điểm bắt đầu.'); return ins('tam_ngung', { tai_nguyen_id: tn_id, tu_luc: a, den_luc: b || null, ly_do, ghi_chu: ghi_chu || null }, 'Tạm ngưng tài nguyên'); };
  L.xuLyAnhHuong = function (phieu_id, cach, tn_id) {
    const p = get('phieu_thue', phieu_id), c = L.chiTietPhieu(p);
    if (cach === 'Hoàn tiền 100%') { upd('phieu_thue', phieu_id, { trang_thai: 'Đã hủy', ly_do_huy: 'Tài nguyên tạm ngưng' }, 'Hủy phiếu thuê do tạm ngưng'); if (c.don.da_tra > 0) S.asSys(() => L.deNghiHoan(c.don.id, c.don.da_tra - c.don.da_hoan, `Tạm ngưng tài nguyên, hoàn 100% phiếu ${p.ma}`, true)); else if (c.don.trang_thai === 'Chờ thanh toán') upd('don_hang', c.don.id, { trang_thai: 'Đã hủy' }); }
    else if (cach === 'Đổi phương tiện cùng loại') { const xe = get('tai_nguyen', tn_id), k = c.lich.find((l) => l.xe.some((x) => x.id === tn_id)); if (!k) fail('Phiếu thuê bị ảnh hưởng do sân tập tạm ngưng nên không đổi phương tiện được.', 'Chọn Đổi giờ miễn phí hoặc Hoàn tiền 100%.'); const free = L.xeTrong(xe.loai_id, xe.dia_diem_id, k.gio_bat_dau, k.gio_ket_thuc, p.id).filter((x) => x.id !== tn_id); if (!free.length) fail('Không còn phương tiện cùng loại đang trống.', 'Chọn Đổi giờ miễn phí hoặc Hoàn tiền 100%.'); L.doiXe(phieu_id, tn_id, free[0].id); }
    if (p.ho_so_id) L.sms(p.ho_so_id, 'Tạm ngưng', `Phiếu thuê ${p.ma} bị ảnh hưởng do tạm ngưng. Cách xử lý: ${cach}.`, '/thue/phieu/' + p.ma);
  };

  /* ---------- Chìa khóa xe máy (Quy trình 17, Bước 3 và 6) ---------- */
  L.xeCoChia = (p) => q(`SELECT t.* FROM phuong_tien_trong_lich x JOIN lich_khai_thac k ON k.id=x.lich_id JOIN tai_nguyen t ON t.id=x.phuong_tien_id JOIN loai_tai_nguyen l ON l.id=t.loai_id WHERE k.phieu_thue_id=? AND l.co_chia_khoa=1`, [p.id]);
  L.phatChia = function (ma) {
    S.need('thue.chia_khoa'); const p = one('SELECT * FROM phieu_thue WHERE ma=?', [String(ma).trim().toUpperCase()]); if (!p) fail('Không tìm thấy phiếu thuê.');
    if (!val(`SELECT 1 FROM giao_nhan WHERE phieu_thue_id=? AND loai='Giao'`, [p.id])) fail('Phiếu thuê chưa được xác nhận giao phương tiện.', 'Yêu cầu khách quay lại nhân viên sân.');
    const xe = L.xeCoChia(p).filter((x) => !val('SELECT 1 FROM so_chia_khoa WHERE phieu_thue_id=? AND phuong_tien_id=?', [p.id, x.id]));
    if (!xe.length) fail('Phiếu thuê này không có xe máy cần phát chìa khóa, hoặc chìa khóa đã phát.', 'Chỉ áp dụng chìa khóa cho xe máy.');
    xe.forEach((x) => ins('so_chia_khoa', { phuong_tien_id: x.id, phieu_thue_id: p.id, nguoi_giu_id: S.user.id, phat_luc: S.ts() }, 'Phát chìa khóa')); return xe;
  };
  L.thuChia = function (id) { S.need('thue.chia_khoa'); upd('so_chia_khoa', id, { thu_luc: S.ts() }, 'Thu chìa khóa'); };
  L.chiaNgoai = () => q(`SELECT s.*, p.ma, p.so_dien_thoai FROM so_chia_khoa s JOIN phieu_thue p ON p.id=s.phieu_thue_id WHERE s.thu_luc IS NULL ORDER BY s.phat_luc`);
  L.chotCaChia = function () { S.need('thue.chia_khoa'); const n = L.chiaNgoai(); if (n.length) { L.tbVaiTro('QL_SAN', 'Chìa khóa', `Còn ${n.length} chìa khóa chưa thu về khi chốt ca.`, '/qt/cho-thue/chia-khoa'); fail(`Còn ${n.length} chìa khóa chưa thu về. Chưa thể chốt ca.`, 'Xem danh sách kèm Số điện thoại người đang giữ; đã báo người quản lý sân và phương tiện.'); } S.audit('Sổ chìa khóa', 0, 'Chốt ca chìa khóa', null, { thoi_diem: S.ts() }); };

  /* ---------- Sơ đồ sân và kiểm tra sân (Quy trình 18) ---------- */
  L.soDoSan = function (san_id) {
    const now = S.ts(), out = [];
    q(`SELECT k.*, p.ma, p.muc_dich, p.so_dien_thoai, p.buoi_hoc_id, p.trang_thai tt FROM lich_khai_thac k JOIN phieu_thue p ON p.id=k.phieu_thue_id WHERE k.san_id=? AND p.trang_thai IN ('Đã xác nhận','Đang sử dụng','Trả trễ') AND k.gio_bat_dau<=? AND k.gio_ket_thuc>=?`, [san_id, S.addMin(now, 15), now]).forEach((k) => {
      const ai = k.muc_dich === 'Đào tạo' ? 'Lớp ' + ((get('lop_hoc', (get('buoi_hoc', k.buoi_hoc_id) || {}).lop_hoc_id) || {}).ten || '') : 'Khách ' + S.mask(k.so_dien_thoai).slice(-4);
      q('SELECT t.* FROM phuong_tien_trong_lich x JOIN tai_nguyen t ON t.id=x.phuong_tien_id WHERE x.lich_id=?', [k.id]).forEach((x) => out.push({ bien_so: x.bien_so, ai, kt: k.gio_ket_thuc, ma: k.ma, tt: k.tt }));
      for (let i = 0; i < k.so_phuong_tien_ngoai; i++) out.push({ bien_so: 'Phương tiện khách mang vào', ai, kt: k.gio_ket_thuc, ma: k.ma, tt: k.tt });
    });
    return out;
  };
  L.kiemTraSan = function (san_id, thuc_te, bien_so, anh) {
    S.need('thue.kt_san'); const theo = L.soDoSan(san_id).length, khop = +thuc_te <= theo, san = get('tai_nguyen', san_id);
    if (!khop && !bien_so) fail('Vui lòng nhập biển số phương tiện thừa.', 'Chụp ảnh và nhập biển số để người quản lý sân và phương tiện giải trình.');
    const id = ins('kiem_tra_san', { san_id, nguoi_kiem_tra_id: S.user.id, thoi_diem: S.ts(), so_theo_lich: theo, so_thuc_te: +thuc_te, bien_so_thua: khop ? null : bien_so, anh: anh || null, tinh_trang_xu_ly: khop ? 'Khớp' : 'Chờ giải trình' }, khop ? 'Kiểm tra sân: khớp' : 'Ghi nhận phương tiện thừa');
    if (!khop) ['QL_SAN', 'NV_SAN'].forEach((r) => L.tbVaiTro(r, 'Kiểm tra sân', `Sân ${san.ten} có ${thuc_te - theo} phương tiện không có phiếu thuê lúc ${S.ft(S.ts())}.`, '/qt/cho-thue/kiem-tra-san'));
    return { id, khop, theo };
  };

  /* ---------- Đối chiếu thiết bị định vị (Quy trình 19) ---------- */
  L.nhapLuotChay = function (rows, nguon) {
    S.need('gps.nhap'); let n = 0, trung = 0, loi = [];
    rows.forEach((r, i) => { const xe = one('SELECT * FROM tai_nguyen WHERE bien_so=?', [String(r.bien_so || '').trim()]); if (!xe) return loi.push(`Dòng ${i + 1}: không có phương tiện biển số ${r.bien_so}`); if (!(r.no_may < r.tat_may)) return loi.push(`Dòng ${i + 1}: giờ tắt máy phải sau giờ nổ máy`); if (val('SELECT 1 FROM luot_chay WHERE ma_ban_ghi_goc=?', [r.ma])) return trung++; ins('luot_chay', { phuong_tien_id: xe.id, no_may_luc: r.no_may, tat_may_luc: r.tat_may, quang_duong: r.km || null, nguon: nguon || 'Tệp tải lên', ma_ban_ghi_goc: r.ma }, 'Nhập lượt chạy'); n++; });
    return { n, trung, loi };
  };
  L.doiChieu = function (day) {
    const lech = P('GPS_LECH_PHUT', 10); let n = 0;
    S.db.run(`DELETE FROM doi_chieu_dinh_vi WHERE ngay=? AND IFNULL(tinh_trang,'Chưa xử lý')='Chưa xử lý' AND ket_qua<>'Thiếu dữ liệu'`, [day]);
    q(`SELECT * FROM luot_chay WHERE substr(no_may_luc,1,10)=?`, [day]).forEach((r) => {
      if (val('SELECT 1 FROM doi_chieu_dinh_vi WHERE luot_chay_id=?', [r.id])) return;
      const ks = q(`SELECT x.*, k.phieu_thue_id FROM phuong_tien_trong_lich x JOIN lich_khai_thac k ON k.id=x.lich_id JOIN phieu_thue p ON p.id=k.phieu_thue_id WHERE x.phuong_tien_id=? AND p.trang_thai IN ('Đã xác nhận','Đang sử dụng','Trả trễ','Hoàn thành','Không đến') AND x.gio_bat_dau<? AND x.gio_ket_thuc>?`, [r.phuong_tien_id, S.addMin(r.tat_may_luc, lech), S.addMin(r.no_may_luc, -lech)]);
      let kq = 'Không có phiếu thuê', pl = null, pid = null;
      if (ks.length) { const k = ks[0]; pid = k.phieu_thue_id; const som = Math.max(0, S.mins(r.no_may_luc, k.gio_bat_dau)), muon = Math.max(0, S.mins(k.gio_ket_thuc, r.tat_may_luc)); pl = Math.max(som, muon); kq = pl <= lech ? 'Khớp' : 'Lệch giờ'; }
      ins('doi_chieu_dinh_vi', { luot_chay_id: r.id, phieu_thue_id: pid, ket_qua: kq, phut_lech: pl, tinh_trang: kq === 'Khớp' ? null : 'Chưa xử lý', ngay: day, phuong_tien_id: r.phuong_tien_id }); n++;
    });
    q(`SELECT x.phuong_tien_id xe, k.phieu_thue_id pid, x.gio_bat_dau a, x.gio_ket_thuc b FROM phuong_tien_trong_lich x JOIN lich_khai_thac k ON k.id=x.lich_id JOIN phieu_thue p ON p.id=k.phieu_thue_id JOIN tai_nguyen t ON t.id=x.phuong_tien_id WHERE substr(x.gio_bat_dau,1,10)=? AND p.trang_thai IN ('Hoàn thành','Không đến','Đang sử dụng','Trả trễ') AND t.ma_thiet_bi_dinh_vi IS NOT NULL`, [day]).forEach((k) => {
      if (val('SELECT 1 FROM luot_chay WHERE phuong_tien_id=? AND no_may_luc<? AND tat_may_luc>?', [k.xe, S.addMin(k.b, lech), S.addMin(k.a, -lech)])) return;
      if (val(`SELECT 1 FROM doi_chieu_dinh_vi WHERE ngay=? AND phieu_thue_id=? AND phuong_tien_id=? AND ket_qua='Có phiếu thuê nhưng không chạy'`, [day, k.pid, k.xe])) return;
      ins('doi_chieu_dinh_vi', { phieu_thue_id: k.pid, ket_qua: 'Có phiếu thuê nhưng không chạy', ngay: day, phuong_tien_id: k.xe }); n++;
    });
    S.dirty = true; return n;
  };
  L.xuLyGps = function (id, cach, ly_do) {
    const d = get('doi_chieu_dinh_vi', id);
    if (cach === 'Vi phạm') { if (d.tinh_trang === 'Vi phạm') S.need('gps.ket_luan'); else S.need('gps.xu_ly'); }
    else S.need('gps.xu_ly');
    if (cach === 'Giải trình' && !ly_do) fail('Vui lòng chọn lý do giải trình.', 'Chọn một lý do: điều chuyển phương tiện, bảo dưỡng, chạy thử.');
    let don = null;
    if (cach === 'Thu bổ sung') {
      const r = get('luot_chay', d.luot_chay_id), xe = get('tai_nguyen', d.phuong_tien_id), p = d.phieu_thue_id && get('phieu_thue', d.phieu_thue_id);
      const g = L.giaThue('loai_tai_nguyen_id', xe.loai_id, p ? p.khach_hang_id : null, d.ngay), phut = d.ket_qua === 'Lệch giờ' ? d.phut_lech : S.mins(r.no_may_luc, r.tat_may_luc), tien = Math.round((g ? g.don_gia_gio : 0) * Math.ceil(phut / L.oGio()) * L.oGio() / 60);
      if (!(tien > 0)) fail('Chưa có đơn giá thuê cho loại phương tiện này nên không tính được tiền thu bổ sung.', 'Kế toán nhập Bảng đơn giá thuê trước.');
      don = L.taoDon({ loai: 'Phụ thu', ho_so_id: p ? p.ho_so_id : null, khach_hang_id: p ? p.khach_hang_id : null, dia_diem_id: xe.dia_diem_id, lines: [{ dien_giai: `Thu bổ sung theo thiết bị định vị: ${xe.bien_so} chạy vượt ${phut} phút ngày ${S.fd(d.ngay)}`, thanh_tien: tien }], doi_tuong: 'Đối chiếu thiết bị định vị', doi_tuong_id: id });
    }
    upd('doi_chieu_dinh_vi', id, { cach_xu_ly: cach, ly_do: ly_do || null, nguoi_xu_ly_id: S.user.id, don_hang_id: don, tinh_trang: cach === 'Thu bổ sung' ? 'Đã thu bổ sung' : cach === 'Giải trình' ? 'Đã giải trình' : 'Vi phạm' }, 'Xử lý chênh lệch thiết bị định vị: ' + cach);
    if (cach === 'Vi phạm') L.tbVaiTro('QL_TRUNG_TAM', 'Thiết bị định vị', `Có dòng chênh lệch được đánh dấu Vi phạm ngày ${S.fd(d.ngay)}, chờ xem xét.`, '/qt/doi-chieu-dinh-vi');
  };

  /* ---------- Hủy khóa học ---------- */
  L.huyKhoa = function (khoa_id, ly_do) {
    S.need('dt.huy'); const k = get('khoa_hoc', khoa_id);
    if (!['Nháp', 'Mở tuyển sinh', 'Đóng tuyển sinh'].includes(k.trang_thai)) fail('Chỉ hủy khóa học trước khi vào Đang học.');
    if (!ly_do) fail('Vui lòng nhập lý do hủy khóa học.');
    upd('khoa_hoc', khoa_id, { trang_thai: 'Đã hủy' }, 'Hủy khóa học: ' + ly_do);
    q(`SELECT * FROM ghi_danh WHERE khoa_hoc_id=? AND trang_thai IN ${L.GD_MO}`, [khoa_id]).forEach((g) => { upd('ghi_danh', g.id, { trang_thai: 'Đã hủy', ly_do: 'Trung tâm hủy khóa học' }, 'Hủy ghi danh do hủy khóa học'); const d = get('don_hang', g.don_hang_id); if (d && d.da_tra > d.da_hoan) S.asSys(() => L.deNghiHoan(d.id, d.da_tra - d.da_hoan, `Trung tâm hủy khóa học ${k.ma}: hoàn 100%`, true)); else if (d && d.trang_thai === 'Chờ thanh toán') upd('don_hang', d.id, { trang_thai: 'Đã hủy' }); L.tb(g.ho_so_id, 'Khóa học', `Khóa học ${k.ten} đã bị hủy. Trung tâm sẽ liên hệ để chuyển khóa hoặc hoàn 100% học phí.`); });
    q(`SELECT b.* FROM buoi_hoc b JOIN lop_hoc l ON l.id=b.lop_hoc_id WHERE l.khoa_hoc_id=? AND b.trang_thai='Đã lên lịch'`, [khoa_id]).forEach((b) => L.huyBuoi(b.id));
  };
  L.huyBuoi = function (buoi_id) { const b = get('buoi_hoc', buoi_id); upd('buoi_hoc', buoi_id, { trang_thai: 'Đã hủy' }, 'Hủy buổi học'); if (b.phieu_thue_id) { const p = get('phieu_thue', b.phieu_thue_id); if (p && p.trang_thai === 'Đã xác nhận') upd('phieu_thue', p.id, { trang_thai: 'Đã hủy', ly_do_huy: 'Buổi học bị hủy' }, 'Phiếu thuê mục đích Đào tạo tự hủy theo buổi học'); } };
  L.ttLop = (l) => (S.day() < l.ngay_bat_dau ? 'Đang tuyển sinh' : S.day() <= l.ngay_ket_thuc ? 'Đang học' : 'Kết thúc');

  /* ---------- Tác vụ tự động theo thời gian: chạy mỗi lần hiển thị, theo đồng hồ mô phỏng ---------- */
  L.tick = function () {
    const now = S.ts(), day = S.day();
    // Hết thời gian giữ chỗ
    q(`SELECT * FROM phieu_thue WHERE trang_thai='Đang giữ chỗ' AND giu_cho_den<?`, [now]).forEach((p) => { upd('phieu_thue', p.id, { trang_thai: 'Hết hạn giữ chỗ' }, 'Hết thời gian giữ chỗ'); const d = get('don_hang', p.don_hang_id); if (d && d.trang_thai === 'Chờ thanh toán') upd('don_hang', d.id, { trang_thai: 'Hết hạn' }, 'Đơn hàng hết hạn'); });
    q(`SELECT * FROM phieu_thue WHERE trang_thai='Dự kiến' AND giu_cho_den<?`, [now]).forEach((p) => { upd('phieu_thue', p.id, { trang_thai: 'Đã hủy', ly_do_huy: 'Quá hạn giữ phiếu thuê Dự kiến' }, 'Phiếu thuê Dự kiến tự hủy'); const d = get('don_hang', p.don_hang_id); if (d && d.trang_thai === 'Chờ thanh toán') upd('don_hang', d.id, { trang_thai: 'Hết hạn' }); });
    // Đơn hàng học phí quá hạn thanh toán
    q(`SELECT * FROM don_hang WHERE trang_thai='Chờ thanh toán' AND han_thanh_toan IS NOT NULL AND han_thanh_toan<?`, [now]).forEach((d) => { upd('don_hang', d.id, { trang_thai: 'Hết hạn' }, 'Đơn hàng hết hạn thanh toán'); const g = one(`SELECT * FROM ghi_danh WHERE don_hang_id=? AND trang_thai='Chờ thanh toán'`, [d.id]); if (g) upd('ghi_danh', g.id, { trang_thai: 'Đã hủy', ly_do: 'Quá hạn thanh toán' }, 'Hủy ghi danh do quá hạn thanh toán'); });
    q(`SELECT * FROM yeu_cau_thanh_toan WHERE trang_thai='Chờ trả' AND het_han<?`, [now]).forEach((y) => upd('yeu_cau_thanh_toan', y.id, { trang_thai: 'Hết hạn' }));
    // Khách không đến
    q(`SELECT p.* FROM phieu_thue p WHERE p.trang_thai='Đã xác nhận' AND p.muc_dich='Cho thuê' AND (SELECT MAX(gio_ket_thuc) FROM lich_khai_thac WHERE phieu_thue_id=p.id)<?`, [now]).forEach((p) => upd('phieu_thue', p.id, { trang_thai: 'Không đến' }, 'Hết giờ mà chưa giao phương tiện'));
    q(`SELECT p.* FROM phieu_thue p WHERE p.trang_thai='Đã xác nhận' AND p.muc_dich='Đào tạo' AND (SELECT MAX(gio_ket_thuc) FROM lich_khai_thac WHERE phieu_thue_id=p.id)<?`, [now]).forEach((p) => upd('phieu_thue', p.id, { trang_thai: 'Hoàn thành' }, 'Buổi học thực hành kết thúc'));
    // Khóa học: tự chuyển trạng thái theo ngày và chỉ tiêu
    q(`SELECT * FROM khoa_hoc WHERE trang_thai='Mở tuyển sinh'`).forEach((k) => { if (k.ngay_dong_tuyen_sinh < day || L.soGhiDanh(k.id) >= k.chi_tieu) upd('khoa_hoc', k.id, { trang_thai: 'Đóng tuyển sinh' }, k.ngay_dong_tuyen_sinh < day ? 'Đến ngày đóng tuyển sinh' : 'Đủ chỉ tiêu'); });
    q(`SELECT * FROM khoa_hoc WHERE trang_thai='Đóng tuyển sinh' AND ngay_khai_giang<=?`, [day]).forEach((k) => upd('khoa_hoc', k.id, { trang_thai: 'Đang học' }, 'Đến ngày khai giảng'));
    // Lớp học: trạng thái tự tính theo ngày
    q('SELECT * FROM lop_hoc').forEach((l) => { const t = L.ttLop(l); if (t !== l.trang_thai) S.db.run('UPDATE lop_hoc SET trang_thai=? WHERE id=?', [t, l.id]), (S.dirty = true); });
    // Buổi học: giáo viên quên chốt thì hết giờ tự chốt; quá 15 phút chưa bắt đầu thì cảnh báo giáo vụ
    q(`SELECT * FROM buoi_hoc WHERE trang_thai='Đang diễn ra' AND gio_ket_thuc<?`, [now]).forEach((b) => (b.hinh_thuc === 'Trực tuyến có giáo viên' ? L.ketThucBuoi(b.id, true) : L.chotDD(b.id, true)));
    q(`SELECT * FROM buoi_hoc WHERE trang_thai='Đã lên lịch' AND hinh_thuc='Trực tuyến có giáo viên' AND gio_bat_dau<? AND IFNULL(ghi_chu,'') NOT LIKE '%[đã cảnh báo]%'`, [S.addMin(now, -15)]).forEach((b) => { S.db.run(`UPDATE buoi_hoc SET ghi_chu=IFNULL(ghi_chu,'')||' [đã cảnh báo]' WHERE id=?`, [b.id]); L.tbVaiTro('GIAO_VU', 'Buổi học', `Quá 15 phút giáo viên chưa bắt đầu buổi ${S.lbl('buoi_hoc', b.id)}. Xác nhận hoãn để chuyển Cần xếp lại.`, '/qt/dao-tao/lich-hoc'); });
    // Lượt thi quá giờ tự nộp
    q(`SELECT * FROM luot_thi WHERE trang_thai='Đang làm bài' AND IFNULL(che_do,'')<>'Ôn theo chủ đề'`).forEach((l) => { if (now > L.hetGio(l)) L.nopBai(l.id, true); });
  };
  S.tick = L.tick;

  /* ---------- Việc cần xử lý của tôi (tính năng 15.1.2): mỗi con số bằng số dòng của danh sách chi tiết ---------- */
  L.viec = function () {
    const v = [], c = (sql, p) => val(sql, p) || 0, add = (n, l, link) => n > 0 && v.push({ n, l, link });
    if (S.can('ts.duyet')) add(c(`SELECT COUNT(*) FROM ghi_danh WHERE trang_thai='Chờ duyệt hồ sơ'`), 'Hồ sơ chờ duyệt', '/qt/tuyen-sinh/cho-duyet');
    if (S.can('xl.xep')) { add(c(`SELECT COUNT(*) FROM ghi_danh WHERE trang_thai='Chờ xếp lớp'`), 'Học viên chờ xếp lớp', '/qt/xep-lop'); add(c(`SELECT COUNT(*) FROM ghi_danh WHERE trang_thai='Không đạt'`), 'Học viên Không đạt chờ chuyển khóa', '/qt/hoc-vien/chuyen-khoa'); }
    if (S.can('dd.duyet')) add(c(`SELECT COUNT(*) FROM yeu_cau_sua_diem_danh WHERE trang_thai='Chờ duyệt'`), 'Yêu cầu sửa điểm danh chờ duyệt', '/qt/diem-danh/yeu-cau-sua');
    if (S.can('dt.sua')) add(c(`SELECT COUNT(*) FROM buoi_hoc WHERE trang_thai='Cần xếp lại'`), 'Buổi học cần xếp lại', '/qt/dao-tao/lich-hoc');
    if (S.can('kq.chot')) add(c(`SELECT COUNT(*) FROM de_nghi_chot WHERE trang_thai='Chờ duyệt'`), 'Kết quả chờ duyệt và chốt', '/qt/ket-qua/duyet');
    if (S.can('kt.ket_luan')) add(c(`SELECT COUNT(*) FROM bien_ban_kiem_tra WHERE tinh_trang_xu_ly IN ('Chờ giải trình','Đã giải trình') AND ket_luan IS NULL`), 'Biên bản kiểm tra buổi học có chênh lệch', '/qt/kiem-tra/bien-ban');
    if (S.can('tc.tien_cho')) add(c(`SELECT COUNT(*) FROM tien_cho_xu_ly WHERE cach_xu_ly IS NULL`), 'Tiền chờ xử lý', '/qt/tai-chinh/tien-cho-xu-ly');
    if (S.can('tc.nhan_nop')) { add(c(`SELECT COUNT(*) FROM ca_thu_tien_mat WHERE trang_thai='Chờ nộp tiền'`), 'Ca thu tiền mặt chờ nhận tiền', '/qt/tai-chinh/ca-thu'); add(c(`SELECT COUNT(*) FROM yeu_cau_huy_thu WHERE trang_thai='Chờ duyệt'`), 'Yêu cầu hủy xác nhận thu nhầm', '/qt/tai-chinh/ca-thu'); }
    if (S.can('tc.hoa_don')) add(c(`SELECT COUNT(*) FROM hoa_don WHERE trang_thai='Phát hành lỗi'`), 'Hóa đơn phát hành lỗi cần xử lý', '/qt/tai-chinh/hoa-don');
    const han = P('HAN_MUC_HOAN', 2000000);
    if (S.can('tc.hoan_duyet')) { add(c(`SELECT COUNT(*) FROM hoan_tien WHERE trang_thai='Chờ duyệt' AND so_tien<?`, [han]), 'Đề nghị hoàn tiền chờ duyệt (trong hạn mức)', '/qt/tai-chinh/hoan-tien'); add(c(`SELECT COUNT(*) FROM hoan_tien WHERE trang_thai='Đã duyệt'`), 'Hoàn tiền đã duyệt chờ chi', '/qt/tai-chinh/hoan-tien'); }
    if (S.can('tc.hoan_vuot')) add(c(`SELECT COUNT(*) FROM hoan_tien WHERE trang_thai='Chờ duyệt' AND so_tien>=?`, [han]), 'Đề nghị hoàn tiền vượt hạn mức chờ duyệt', '/qt/tai-chinh/hoan-tien');
    if (S.can('gps.xu_ly')) add(c(`SELECT COUNT(*) FROM doi_chieu_dinh_vi WHERE tinh_trang='Chưa xử lý'`), 'Dòng chênh lệch thiết bị định vị chưa xử lý', '/qt/doi-chieu-dinh-vi');
    if (S.can('gps.ket_luan')) add(c(`SELECT COUNT(*) FROM doi_chieu_dinh_vi WHERE tinh_trang='Vi phạm' OR (tinh_trang='Chưa xử lý' AND ngay<?)`, [S.addDay(S.day(), -P('GPS_QUA_HAN_NGAY', 3))]), 'Chênh lệch thiết bị định vị cần xem xét', '/qt/doi-chieu-dinh-vi');
    if (S.can('thue.sua')) { add(c(`SELECT COUNT(*) FROM kiem_tra_san WHERE tinh_trang_xu_ly='Chờ giải trình'`), 'Kiểm tra sân có phương tiện thừa chờ giải trình', '/qt/cho-thue/kiem-tra-san'); add(c(`SELECT COUNT(*) FROM so_chia_khoa WHERE thu_luc IS NULL`), 'Chìa khóa chưa thu về', '/qt/cho-thue/chia-khoa'); }
    if (S.can('cs.tu_van')) add(c(`SELECT COUNT(*) FROM yeu_cau_tu_van WHERE ket_qua='Mới'`), 'Yêu cầu tư vấn mới', '/qt/cham-soc/tu-van');
    if (S.can('cs.sua')) add(c(`SELECT COUNT(DISTINCT p.id) FROM phieu_khao_sat p JOIN diem_tieu_chi d ON d.phieu_id=p.id WHERE d.diem<=2`), 'Phiếu khảo sát có điểm từ 2 trở xuống', '/qt/cham-soc/khao-sat');
    if (S.can('gv.sua')) add(c(`SELECT COUNT(*) FROM nang_luc_giang_day WHERE ngay_het_han IS NOT NULL AND ngay_het_han<=?`, [S.addDay(S.day(), P('NHAC_GCN_NGAY', 30))]), 'Giấy chứng nhận giáo viên hết hạn hoặc sắp hết hạn', '/qt/giao-vien/canh-bao');
    if (S.can('ht.sua')) add(c(`SELECT COUNT(*) FROM video WHERE trang_thai='Lỗi xử lý'`), 'Video xử lý lỗi cần tải lại', '/qt/hoc-tap/video');
    if (S.can('dt.sua')) add(c(`SELECT COUNT(*) FROM danh_sach_cho`), 'Người trong danh sách chờ khóa học', '/qt/dao-tao/danh-sach-cho');
    return v;
  };
})();
