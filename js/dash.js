/* dash.js - Thẻ số liệu nhanh (có biểu tượng, so với hôm qua, đường xu hướng 7 ngày), phân bố theo trạng thái,
   bảng điều hành theo vai trò và trang "Trang của tôi" cho khách hàng. Mọi con số tính trực tiếp từ dữ liệu, không có số trang trí. */
(function () {
  'use strict';
  const e = S.e, q = S.q, val = S.val;
  const KI = {
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', trend: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 15l3-3 3 2 4-5"/>', user: '<circle cx="12" cy="9" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h6"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    cert: '<circle cx="12" cy="9" r="5"/><path d="M9 13l-1 8 4-2 4 2-1-8"/>', car: '<path d="M4 16v-4l2-5h12l2 5v4z"/><circle cx="8" cy="16" r="2"/><circle cx="16" cy="16" r="2"/>', check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', pct: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 9 9h-9z"/>'
  };
  const TONE = { blue: '#3B5BDB', green: '#12A150', orange: '#F08C00', red: '#E03131', teal: '#007888' };
  S.kIco = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${KI[k] || KI.check}</svg>`;
  // 7 ngày gần nhất tính đến hôm nay (đồng hồ mô phỏng)
  S.days7 = () => { const d = []; for (let i = 6; i >= 0; i--) d.push(S.addDay(S.day(), -i)); return d; };
  S.ser = (fn) => S.days7().map((d) => Number(fn(d)) || 0);
  S.spark = function (a, color) {
    if (!a || a.length < 2) return ''; const mx = Math.max(...a), mn = Math.min(...a); if (mx === mn && mx === 0) return '';
    const W = 120, H = 44, r = mx - mn || 1, pt = a.map((v, i) => [Math.round((i / (a.length - 1)) * (W - 8) + 4), Math.round(H - 6 - ((v - mn) / r) * (H - 14))]);
    const ln = pt.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' '), last = pt[pt.length - 1];
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Xu hướng 7 ngày: ${a.join(', ')}"><path d="${ln} L${last[0]} ${H} L${pt[0][0]} ${H}Z" fill="${color}" opacity=".16"/><path d="${ln}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="${color}"/></svg>`;
  };
  // So với hôm qua. good: 'up' nếu tăng là tốt, 'down' nếu giảm là tốt (ví dụ công nợ)
  S.delta = function (a, good) {
    if (!a || a.length < 2) return null; const t = a[a.length - 1], y = a[a.length - 2];
    if (t === y) return { t: 'Bằng hôm qua', c: 'flat' };
    const up = t > y, c = (good === 'down' ? !up : up) ? 'up' : 'down';
    if (!y) return { t: 'Hôm qua chưa phát sinh', c };
    return { t: `${up ? '+' : '-'}${Math.abs(Math.round(((t - y) / y) * 100))}% so với hôm qua`, c };
  };
  // arr: [{l, v, ic, tone, ser, good, d:{t,c}, h, link}]
  S.kpi = (arr) => `<div class="kpis">${arr.map((k) => { const col = TONE[k.tone] || TONE.teal, d = k.nod ? null : k.d || (k.ser ? S.delta(k.ser, k.good) : null), tag = k.link ? `a ${S.href(k.link)}` : k.on ? `button type="button" ${S.A(k.on)}` : 'div';
    return `<${tag} class="kpi k-${k.tone || 'teal'}${k.act ? ' on' : ''}"><span class="kpi-h"><span class="kpi-i">${S.kIco(k.ic)}</span><span class="kpi-l">${e(k.l)}</span></span><span class="kpi-m"><span class="kpi-t"><b class="kpi-v">${k.v}</b>${d ? `<small class="kpi-d ${d.c}">${e(d.t)}</small>` : ''}${k.h ? `<small class="kpi-n">${e(k.h)}</small>` : ''}</span>${k.ser ? S.spark(k.ser, col) : ''}</span></${k.link ? 'a' : k.on ? 'button' : 'div'}>`; }).join('')}</div>`;
  // Phân bố theo trạng thái: mỗi dòng bấm được để mở danh sách đã lọc
  S.dist = function (title, table, link, where, params) {
    const rows = q(`SELECT trang_thai t, COUNT(*) n FROM "${table}" ${where ? 'WHERE ' + where : ''} GROUP BY trang_thai ORDER BY n DESC`, params || []), tot = rows.reduce((s, r) => s + r.n, 0);
    return S.card(title, tot ? `<div class="dist">${rows.map((r) => `<${link ? `a ${S.href(link + '?f_trang_thai=' + encodeURIComponent(r.t))}` : 'div'} class="dist-r"><span class="dist-l">${S.badge(r.t)}</span><span class="dist-b"><i style="width:${Math.max(2, Math.round((r.n / tot) * 100))}%"></i></span><b>${r.n}</b><small>${Math.round((r.n / tot) * 100)}%</small></${link ? 'a' : 'div'}>`).join('')}</div><p class="mu dist-f">Tổng ${tot}. Bấm một dòng để mở danh sách tương ứng.</p>` : '<div class="empty">Chưa có dữ liệu.</div>');
  };
  const cnt = (sql, p) => val(sql, p) || 0;
  S.adminKpis = function () {
    const k = [], t = S.day();
    if (S.can('bc.tai_chinh')) {
      const thu = S.ser((d) => cnt('SELECT IFNULL(SUM(so_tien),0) FROM giao_dich_thu WHERE ngay_so=?', [d]));
      k.push({ l: 'Tiền đã thu hôm nay', v: S.vnd(thu[6]), ic: 'trend', tone: 'green', ser: thu, link: '/qt/bao-cao/thu-tien', h: 'Số tiền đã thu, không phải doanh thu kế toán' });
      const no = q(`SELECT phai_tra, da_tra FROM don_hang WHERE loai IN ('Học phí','Phí học lại','Phí thi lại') AND trang_thai IN ('Chờ thanh toán','Đã thanh toán một phần')`);
      k.push({ l: 'Công nợ học phí', v: S.vnd(no.reduce((s, d) => s + (d.phai_tra || 0) - (d.da_tra || 0), 0)), ic: 'clip', tone: 'red', h: no.length + ' đơn hàng chưa trả đủ', link: '/qt/bao-cao/cong-no' });
      const dh = S.ser((d) => cnt('SELECT COUNT(*) FROM don_hang WHERE substr(tao_luc,1,10)=?', [d]));
      k.push({ l: 'Đơn hàng mới hôm nay', v: dh[6], ic: 'bag', tone: 'blue', ser: dh, link: '/qt/tai-chinh/don-hang' });
    }
    if (S.can('hv.xem')) {
      const gd = S.ser((d) => cnt('SELECT COUNT(*) FROM ghi_danh WHERE substr(tao_luc,1,10)=?', [d]));
      k.push({ l: 'Ghi danh mới hôm nay', v: gd[6], ic: 'user', tone: 'orange', ser: gd, link: '/qt/ghi-danh' });
      k.push({ l: 'Học viên đang học', v: cnt(`SELECT COUNT(DISTINCT ho_so_id) FROM ghi_danh WHERE trang_thai IN ('Đang học','Đủ điều kiện thi')`), ic: 'book', tone: 'teal', h: cnt(`SELECT COUNT(*) FROM ghi_danh WHERE trang_thai='Chờ thanh toán'`) + ' ghi danh đang chờ thanh toán', link: '/qt/ghi-danh?f_trang_thai=' + encodeURIComponent('Đang học') });
    }
    if (S.can('dt.xem')) {
      const bh = S.ser((d) => cnt(`SELECT COUNT(*) FROM buoi_hoc WHERE substr(gio_bat_dau,1,10)=? AND trang_thai<>'Đã hủy'`, [d]));
      k.push({ l: 'Buổi học hôm nay', v: bh[6], ic: 'cal', tone: 'blue', ser: bh, link: '/qt/dao-tao/lich-hoc', h: cnt(`SELECT COUNT(*) FROM lop_hoc WHERE trang_thai='Đang học'`) + ' lớp đang học' });
    }
    if (S.can('thue.xem')) {
      const pt = S.ser((d) => cnt(`SELECT COUNT(*) FROM phieu_thue WHERE substr(tao_luc,1,10)=? AND trang_thai NOT IN ('Đã hủy','Hết hạn giữ chỗ')`, [d]));
      k.push({ l: 'Phiếu thuê mới hôm nay', v: pt[6], ic: 'car', tone: 'orange', ser: pt, link: '/qt/cho-thue/phieu-thue', h: cnt(`SELECT COUNT(*) FROM phieu_thue WHERE trang_thai='Đang sử dụng'`) + ' phiếu đang sử dụng' });
    }
    if (S.can('thi.xem') || S.can('thi.quan_ly')) {
      const lt = S.ser((d) => cnt(`SELECT COUNT(*) FROM luot_thi WHERE substr(nop_luc,1,10)=?`, [d])), dat = cnt(`SELECT COUNT(*) FROM luot_thi WHERE nop_luc IS NOT NULL AND ket_qua='Đạt'`), all = cnt('SELECT COUNT(*) FROM luot_thi WHERE nop_luc IS NOT NULL');
      k.push({ l: 'Lượt thi đã nộp hôm nay', v: lt[6], ic: 'check', tone: 'green', ser: lt, h: all ? `Tỷ lệ đạt chung ${Math.round((dat / all) * 100)}% trên ${all} lượt` : 'Chưa có lượt thi' });
    }
    if (S.can('sys.tai_khoan') && !S.can('hv.xem')) k.push({ l: 'Tài khoản hoạt động', v: cnt(`SELECT COUNT(*) FROM tai_khoan WHERE trang_thai='Hoạt động'`), ic: 'user', tone: 'teal', h: cnt(`SELECT COUNT(*) FROM tai_khoan WHERE trang_thai<>'Hoạt động'`) + ' tài khoản bị khóa hoặc ngừng', link: '/qt/he-thong/tai-khoan' });
    void t; return k;
  };
  S.adminDist = function () {
    const c = [];
    if (S.can('hv.xem')) c.push(S.dist('Ghi danh theo trạng thái', 'ghi_danh', '/qt/ghi-danh'));
    if (S.can('bc.tai_chinh')) c.push(S.dist('Đơn hàng theo trạng thái', 'don_hang', '/qt/tai-chinh/don-hang'));
    if (S.can('thue.xem')) c.push(S.dist('Phiếu thuê theo trạng thái', 'phieu_thue', '/qt/cho-thue/phieu-thue'));
    if (S.can('dt.xem')) c.push(S.dist('Khóa học theo trạng thái', 'khoa_hoc', '/qt/dao-tao/khoa-hoc'), S.dist('Lớp học theo trạng thái', 'lop_hoc', '/qt/dao-tao/lop-hoc'));
    if (S.can('sys.tai_khoan') && !c.length) c.push(S.dist('Tài khoản theo trạng thái', 'tai_khoan', '/qt/he-thong/tai-khoan'));
    return c.length ? `<div class="grid2 dists">${c.join('')}</div>` : '';
  };

  /* Thẻ số liệu theo trạng thái cho một bảng bất kỳ: Tổng số (kèm xu hướng 7 ngày theo ngày tạo) và các trạng thái nhiều nhất.
     o: { where, params, by: tên cột trạng thái, label, max, on(trạng thái) để lọc tại chỗ, cur: trạng thái đang lọc, link } */
  const tone = (t) => (/hủy|Hủy|lỗi|Lỗi|Không đạt|Hết hạn|Quá hạn|Khóa|Ngừng|Vắng|trễ|Từ chối|thu hồi|Không đến/.test(t) ? 'red' : /Chờ|Nháp|Dự kiến|giữ chỗ|Mới|Cần|Đang xử lý|một phần/.test(t) ? 'orange' : /Đang|Mở/.test(t) ? 'blue' : 'green');
  const icOf = (t) => (tone(t) === 'red' ? 'clip' : tone(t) === 'orange' ? 'clock' : tone(t) === 'blue' ? 'book' : 'check');
  S.kpiStatus = function (table, o) {
    o = o || {}; const SC = S.schema[table], by = o.by || 'trang_thai', w = o.where ? ` WHERE (${o.where})` : '', p = o.params || [];
    if (!SC || !SC.f.some((f) => f.n === by)) return '';
    const tot = cnt(`SELECT COUNT(*) FROM "${table}"${w}`, p); if (!tot) return '';
    const rows = q(`SELECT "${by}" t, COUNT(*) n FROM "${table}"${w} GROUP BY "${by}" ORDER BY n DESC`, p).filter((r) => r.t != null && r.t !== '');
    const ser = S.ser((d) => cnt(`SELECT COUNT(*) FROM "${table}"${w ? w + ' AND' : ' WHERE'} substr(tao_luc,1,10)=?`, [...p, d]));
    const k = [{ l: 'Tổng số ' + (o.label || SC.l).toLowerCase(), v: tot, ic: 'bag', tone: 'teal', ser, nod: 1, h: `Mới hôm nay: ${ser[6]}`, on: o.on ? () => o.on('') : null, act: o.on && !o.cur, link: o.on ? null : o.link }];
    rows.slice(0, o.max || 3).forEach((r) => k.push({ l: r.t, v: r.n, ic: icOf(r.t), tone: tone(r.t), h: `${Math.round((r.n / tot) * 100)}% trên tổng số`, on: o.on ? () => o.on(r.t) : null, act: o.cur === r.t, link: o.on ? null : o.link ? o.link + '?f_' + by + '=' + encodeURIComponent(r.t) : null }));
    return S.kpi((o.extra || []).concat(k));
  };
  /* Thanh hành trình: hiện trên mọi màn hình thuộc chuỗi soạn khóa học hoặc tạo đề thi, cho biết đang ở bước nào và bước kế tiếp */
  S.JOURNEYS = [
    { t: 'Soạn khóa học', s: [['/qt/chuong-trinh/danh-muc', 'Danh mục'], ['/qt/hoc-tap/video', 'Kho video'], ['/qt/chuong-trinh', 'Chương trình và bài học'], ['/qt/tai-chinh/bang-gia-hoc-phi', 'Học phí'], ['/qt/dao-tao/khoa-hoc', 'Khóa học'], ['/qt/dao-tao/lop-hoc', 'Lớp học'], ['/qt/dao-tao/lich-hoc', 'Lịch học']] },
    { t: 'Tạo đề thi', s: [['/qt/thi/nhom-cau-hoi', 'Nhóm câu hỏi'], ['/qt/thi/ngan-hang-cau-hoi', 'Ngân hàng câu hỏi'], ['/qt/thi/bo-cau-hoi', 'Bộ câu hỏi'], ['/qt/thi/cau-hinh-de-thi', 'Cấu hình đề thi'], ['/qt/thi/ca-thi', 'Ca thi']] }];
  S.jbar = function (path) {
    if (path === '/qt/chuong-trinh/lo-trinh') return '';
    for (const j of S.JOURNEYS) { let i = -1, len = 0; j.s.forEach((x, n) => { if ((path === x[0] || path.startsWith(x[0] + '/')) && x[0].length > len) { i = n; len = x[0].length; } });
      if (i < 0) continue; const pv = j.s[i - 1], nx = j.s[i + 1];
      return `<nav class="jb" aria-label="Hành trình ${e(j.t)}"><a class="jb-t" ${S.href('/qt/chuong-trinh/lo-trinh')} title="Xem toàn bộ lộ trình">${e(j.t)}</a><ol>${j.s.map((x, n) => `<li class="${n === i ? 'on' : n < i ? 'done' : ''}"><a ${S.href(x[0])}${n === i ? ' aria-current="step"' : ''}><i>${n + 1}</i><span>${e(x[1])}</span></a></li>`).join('')}</ol><span class="jb-n">${pv ? `<a class="btn sm" ${S.href(pv[0])}>Bước trước</a>` : ''}${nx ? `<a class="btn sm btn-p" ${S.href(nx[0])}>Bước tiếp: ${e(nx[1])}</a>` : `<a class="btn sm" ${S.href('/qt/chuong-trinh/lo-trinh')}>Xem lộ trình</a>`}</span></nav>`; }
    return '';
  };

  /* Thẻ số liệu cho các màn hình không dùng danh sách chuẩn. Chỉ hiện với vai trò có quyền báo cáo của phân hệ, vì số liệu tính trên toàn trung tâm. */
  S.pageKpi = function (path) {
    const dt = S.can('bc.dao_tao'), tc = S.can('bc.tai_chinh'), cs = S.can('bc.cong_suat'), t = S.day();
    const M = {
      '/qt/dao-tao/lich-hoc': () => dt && S.kpiStatus('buoi_hoc', { label: 'Buổi học', extra: [(() => { const a = S.ser((d) => cnt(`SELECT COUNT(*) FROM buoi_hoc WHERE substr(gio_bat_dau,1,10)=? AND trang_thai<>'Đã hủy'`, [d])); return { l: 'Buổi học hôm nay', v: a[6], ic: 'cal', tone: 'blue', ser: a }; })()] }),
      '/qt/giao-vien/lich-day': () => dt && S.kpiStatus('buoi_hoc', { label: 'Buổi dạy', max: 3 }),
      '/qt/thi/ca-thi': () => dt && S.kpiStatus('ca_thi', { label: 'Ca thi', extra: [(() => { const all = cnt('SELECT COUNT(*) FROM luot_thi WHERE nop_luc IS NOT NULL'), dat = cnt(`SELECT COUNT(*) FROM luot_thi WHERE nop_luc IS NOT NULL AND ket_qua='Đạt'`); return { l: 'Tỷ lệ đạt các lượt thi', v: all ? Math.round((dat / all) * 100) + '%' : 'Chưa có', ic: 'pct', tone: 'green', h: `${dat} đạt trên ${all} lượt đã nộp` }; })()] }),
      '/qt/ket-qua': () => dt && S.kpiStatus('ghi_danh', { label: 'Ghi danh', max: 4, link: '/qt/ghi-danh' }),
      '/qt/ket-qua/duyet': () => dt && S.kpiStatus('ghi_danh', { label: 'Ghi danh', max: 3, link: '/qt/ghi-danh' }),
      '/qt/ket-qua/du-dieu-kien': () => dt && S.kpiStatus('ghi_danh', { label: 'Ghi danh', max: 3, link: '/qt/ghi-danh' }),
      '/qt/xep-lop': () => dt && S.kpiStatus('ghi_danh', { label: 'Ghi danh', max: 3, link: '/qt/ghi-danh' }),
      '/qt/tuyen-sinh/cho-duyet': () => dt && S.kpiStatus('ghi_danh', { label: 'Ghi danh', max: 3, link: '/qt/ghi-danh' }),
      '/qt/diem-danh': () => dt && S.kpiStatus('diem_danh', { by: 'ket_qua', label: 'Lượt điểm danh' }),
      '/qt/hoc-tap/tien-do': () => dt && S.kpiStatus('tien_do_bai_hoc', { label: 'Lượt học bài trực tuyến' }),
      '/qt/tai-chinh/hoan-tien': () => tc && S.kpiStatus('hoan_tien', { label: 'Yêu cầu hoàn tiền', extra: [{ l: 'Tổng tiền đã hoàn', v: S.vnd(cnt('SELECT IFNULL(SUM(da_hoan),0) FROM don_hang')), ic: 'clip', tone: 'red' }] }),
      '/qt/tai-chinh/ca-thu': () => { if (!tc) return ''; const a = S.ser((d) => cnt(`SELECT IFNULL(SUM(so_tien),0) FROM giao_dich_thu WHERE hinh_thuc='Tiền mặt' AND ngay_so=?`, [d])), b = S.ser((d) => cnt(`SELECT IFNULL(SUM(so_tien),0) FROM giao_dich_thu WHERE hinh_thuc='Mã QR' AND ngay_so=?`, [d])); return S.kpi([{ l: 'Tiền mặt đã thu hôm nay', v: S.vnd(a[6]), ic: 'trend', tone: 'green', ser: a }, { l: 'Tiền mã QR đã thu hôm nay', v: S.vnd(b[6]), ic: 'trend', tone: 'blue', ser: b }, { l: 'Số giao dịch hôm nay', v: cnt('SELECT COUNT(*) FROM giao_dich_thu WHERE ngay_so=?', [t]), ic: 'bag', tone: 'teal' }]); },
      '/qt/tai-chinh/thu-tien-mat': () => { if (!tc) return ''; const a = S.ser((d) => cnt(`SELECT IFNULL(SUM(so_tien),0) FROM giao_dich_thu WHERE hinh_thuc='Tiền mặt' AND ngay_so=?`, [d])); return S.kpi([{ l: 'Tiền mặt đã thu hôm nay', v: S.vnd(a[6]), ic: 'trend', tone: 'green', ser: a }, { l: 'Đơn hàng chờ thanh toán', v: cnt(`SELECT COUNT(*) FROM don_hang WHERE trang_thai IN ('Chờ thanh toán','Đã thanh toán một phần')`), ic: 'clock', tone: 'orange', link: '/qt/tai-chinh/don-hang?f_trang_thai=' + encodeURIComponent('Chờ thanh toán') }]); },
      '/qt/cho-thue/lich-khai-thac': () => cs && S.kpiStatus('phieu_thue', { label: 'Phiếu thuê', link: '/qt/cho-thue/phieu-thue' }),
      '/qt/cho-thue/so-do': () => cs && S.kpiStatus('phieu_thue', { label: 'Phiếu thuê', link: '/qt/cho-thue/phieu-thue' })
    };
    try { return (M[path] && M[path]()) || ''; } catch (err) { return ''; }
  };
  // Các khoản tiền của đơn hàng (dùng trên danh sách Đơn hàng)
  S.kpiDonHang = () => { const r = S.one(`SELECT IFNULL(SUM(phai_tra),0) pt, IFNULL(SUM(da_tra),0) dt FROM don_hang WHERE trang_thai NOT IN ('Đã hủy','Hết hạn')`), thu = S.ser((d) => cnt('SELECT IFNULL(SUM(so_tien),0) FROM giao_dich_thu WHERE ngay_so=?', [d]));
    return [{ l: 'Tiền đã thu hôm nay', v: S.vnd(thu[6]), ic: 'trend', tone: 'green', ser: thu }, { l: 'Còn phải thu', v: S.vnd(Math.max(0, r.pt - r.dt)), ic: 'clip', tone: 'red', h: `Phải trả ${S.vnd(r.pt)}, đã trả ${S.vnd(r.dt)}` }]; };
})();
