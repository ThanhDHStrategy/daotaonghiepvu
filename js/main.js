/* main.js - Khung giao diện 3 nền tảng (Cổng thông tin, Trang quản trị, Ứng dụng di động), thanh mô phỏng,
   đăng nhập (số điện thoại + mã xác thực một lần; nhân viên: tên đăng nhập + mật khẩu + xác thực hai bước), khởi động. */
(function () {
  'use strict';
  const e = S.e, L = S.L;
  const inFrame = window.parent !== window;

  /* ---------- Trang chủ theo vai trò ---------- */
  S.platformOf = (u) => { if (!u || !u.isStaff) return 'portal'; const r = u.roles.map((x) => S.ROLES.find((y) => y[0] === x.ma)).filter((x) => x && x[4] !== 'portal'); return r.some((x) => x[4] === 'admin') ? 'admin' : 'app'; };
  S.home = () => { const p = S.platformOf(S.user); return p === 'admin' ? '/qt' : p === 'app' ? '/app' : S.user ? '/toi' : '/'; };
  S.logout = () => { if (S.user) S.audit('Tài khoản', S.user.id, 'Đăng xuất'); S.setSession(null); S.go('/'); };
  S.loginAs = function (tk_id, how) { S.setSession({ tk: tk_id }); S.db.run('UPDATE tai_khoan SET lan_dang_nhap_gan_nhat=?, so_lan_sai=0 WHERE id=?', [S.ts(), tk_id]); S.audit('Tài khoản', tk_id, how || 'Đăng nhập'); };

  /* ---------- Thanh mô phỏng ---------- */
  function simbar() {
    const accs = S.q(`SELECT t.id, t.ten_dang_nhap, h.ho_ten, v.ten vt, v.ma FROM tai_khoan t JOIN ho_so_ca_nhan h ON h.id=t.ho_so_id JOIN tai_khoan_vai_tro x ON x.tai_khoan_id=t.id JOIN vai_tro v ON v.id=x.vai_tro_id WHERE t.trang_thai='Hoạt động' GROUP BY t.id ORDER BY v.id, t.id`);
    const groups = {}; accs.forEach((a) => (groups[a.vt] = groups[a.vt] || []).push(a));
    const sel = `<select aria-label="Đăng nhập nhanh theo vai trò" ${S.C((ev) => { const v = ev.target.value; if (v === '0') { S.setSession(null); S.go('/'); } else if (v) { S.loginAs(+v, 'Đăng nhập nhanh (chế độ mô phỏng)'); S.go(S.home()); } })}><option value="">Vai trò: ${S.user ? e(S.user.ten + ' - ' + S.user.roles.map((r) => r.ten).join(', ')) : 'Khách vãng lai (chưa đăng nhập)'}</option><option value="0">Khách vãng lai (đăng xuất)</option>${Object.keys(groups).map((g) => `<optgroup label="${e(g)}">${groups[g].map((a) => `<option value="${a.id}">${e(a.ho_ten)} (${e(a.ten_dang_nhap)})</option>`).join('')}</optgroup>`).join('')}</select>`;
    const clk = (m) => S.A(() => { localStorage.setItem('sgb_clock', String(S.offset() + m * 60000)); S.broadcast('clock'); S.render(); });
    const off = localStorage.getItem('sgb_offline_' + S.slot) === '1';
    if (localStorage.getItem('sgb_simhide') === '1' && !inFrame) return `<button class="sim-mini" title="Hiện thanh mô phỏng" ${S.A(() => { localStorage.removeItem('sgb_simhide'); S.render(); return false; })}>Mô phỏng</button><button id="stale" class="stale" hidden ${S.A(() => { S.closeModals(); S.render(); })}>Có dữ liệu mới từ cửa sổ khác. Bấm để làm mới.</button>`;
    return `<div class="sim" role="region" aria-label="Thanh mô phỏng"><b class="simtag">Mô phỏng</b>${sel}
      <span class="sim-clock" title="Đồng hồ mô phỏng dùng chung mọi cửa sổ">${S.thu(S.ts())} ${S.fdt(S.ts())}${S.offset() ? ' (đã chỉnh)' : ''}</span>
      <button class="sb" ${clk(10)}>+10 phút</button><button class="sb" ${clk(60)}>+1 giờ</button><button class="sb" ${clk(1440)}>+1 ngày</button>
      <button class="sb" ${S.A(() => { S.formModal('Đặt đồng hồ mô phỏng', [{ n: 't', l: 'Ngày giờ', t: 'datetime', r: 1 }], { t: S.ts() }, (v) => { localStorage.setItem('sgb_clock', String(S.D(v.t).getTime() - Date.now())); S.broadcast('clock'); S.render(); }, { top: S.msg('info', 'Đồng hồ mô phỏng dùng để thử các quy tắc theo thời gian: hết hạn giữ chỗ 10 phút, mở điểm danh trước 15 phút, trả trễ, hết giờ thi, tự đổi trạng thái khóa học.') }); return false; })}>Đặt giờ</button>
      ${S.offset() ? `<button class="sb" ${S.A(() => { localStorage.removeItem('sgb_clock'); S.broadcast('clock'); S.render(); })}>Về giờ thật</button>` : ''}
      <button class="sb" ${S.A(() => { tinNhan(); return false; })}>Tin nhắn</button>
      <button class="sb${S.hintOn() ? ' on' : ''}" title="Đánh dấu đáp án đúng ở câu hỏi giữa video, câu hỏi ôn tập và bài thi để chạy thử nhanh" ${S.A(() => { localStorage.setItem('sgb_hint', S.hintOn() ? '0' : '1'); S.render(); })}>${S.hintOn() ? 'Đang hiện đáp án' : 'Hiện đáp án'}</button>
      <button class="sb${off ? ' on' : ''}" ${S.A(() => { localStorage.setItem('sgb_offline_' + S.slot, off ? '0' : '1'); S.render(); })}>${off ? 'Đang mất mạng' : 'Giả lập mất mạng'}</button>
      <span class="grow"></span>
      <a class="sb" ${S.href('/')}>Cổng thông tin</a><a class="sb" ${S.href('/qt')}>Trang quản trị</a><a class="sb" ${S.href('/app')}>Ứng dụng di động</a>
      ${inFrame ? '' : `<a class="sb" href="duo.html">2 vai trò song song</a><button class="sb" ${S.A(() => { duLieu(); return false; })}>Dữ liệu</button><a class="sb" ${S.href('/huong-dan')}>Hướng dẫn</a><button class="sb" title="Ẩn thanh mô phỏng khi trình chiếu cho khách" ${S.A(() => { localStorage.setItem('sgb_simhide', '1'); S.render(); return false; })}>Ẩn thanh này</button>`}</div>
      <button id="stale" class="stale" hidden ${S.A(() => { S.closeModals(); S.render(); })}>Có dữ liệu mới từ cửa sổ khác. Bấm để làm mới.</button>`;
  }
  function tinNhan() {
    const rows = S.q(`SELECT * FROM thong_bao WHERE kenh<>'Ứng dụng' ORDER BY id DESC LIMIT 30`);
    let otp = {}; try { otp = JSON.parse(localStorage.getItem('sgb_otp') || '{}'); } catch (x) { /* bỏ qua */ }
    const o = Object.keys(otp).filter((k) => otp[k].exp > S.now().getTime()).map((k) => [e(k), `<b class="otp">${otp[k].code}</b>`, 'Mã xác thực một lần']);
    S.modal({ title: 'Hộp tin nhắn mô phỏng', size: 'lg', body: S.msg('info', 'Bản chạy thử không gửi tin nhắn thật. Mọi tin nhắn điện thoại, Zalo, email mà hệ thống lẽ ra gửi đi được hiển thị ở đây.') + S.tbl(['Số điện thoại', 'Nội dung', 'Loại'], o.concat(rows.map((r) => [e(r.so_dien_thoai), e(r.noi_dung) + (r.duong_dan ? ` <a ${S.href(r.duong_dan)} ${S.A(() => { S.closeModals(); })}>Mở đường dẫn</a>` : ''), e(r.mau)])), { empty: 'Chưa có tin nhắn.' }) });
  }
  function duLieu() {
    const m = S.modal({ title: 'Dữ liệu SQLite', body: S.msg('info', 'Cơ sở dữ liệu SQLite chạy trong trình duyệt (sql.js) và lưu ở IndexedDB của trình duyệt này. Không có backend nên dữ liệu chỉ nằm trên máy này.') + `<div class="vstack"><button class="btn" id="d-exp">Xuất tệp .sqlite (sao lưu)</button><label class="btn">Nhập tệp .sqlite (khôi phục)<input type="file" id="d-imp" accept=".sqlite,.db" hidden></label><button class="btn btn-d" id="d-reset">Tạo lại dữ liệu mẫu từ đầu</button></div>` });
    m.querySelector('#d-exp').onclick = () => S.exportDb();
    m.querySelector('#d-imp').onchange = (ev) => S.importDb(ev.target.files[0]).catch((x) => S.toast('Tệp không hợp lệ: ' + x.message, 'bad'));
    m.querySelector('#d-reset').onclick = async () => { if (await S.confirm('Tạo lại dữ liệu mẫu', 'Toàn bộ dữ liệu hiện tại (kể cả mật khẩu đã đặt) sẽ bị thay bằng dữ liệu mẫu ban đầu. Tiếp tục?', 'Tạo lại', 'btn-d')) S.resetDb(); };
  }

  /* ---------- Thông báo của tôi ---------- */
  S.soThongBao = () => (S.user ? S.val(`SELECT COUNT(*) c FROM thong_bao WHERE ho_so_id=? AND da_doc=0 AND kenh='Ứng dụng'`, [S.user.hs.id]) : 0);
  S.dsThongBao = function () {
    const rows = S.q('SELECT * FROM thong_bao WHERE ho_so_id=? ORDER BY id DESC LIMIT 50', [S.user.hs.id]);
    return S.page('Thông báo của tôi', '', S.btn('Đánh dấu đã đọc tất cả', () => { S.run('UPDATE thong_bao SET da_doc=1 WHERE ho_so_id=?', [S.user.hs.id]); })) + `<section class="card">${rows.length ? rows.map((r) => `<div class="noti${r.da_doc ? '' : ' new'}"><div><b>${e(r.mau)}</b> <span class="mu">${S.fdt(r.gui_luc)} - ${e(r.kenh)}</span><p>${e(r.noi_dung)}</p></div>${r.duong_dan ? `<a class="btn sm" ${S.A(() => { S.run('UPDATE thong_bao SET da_doc=1 WHERE id=?', [r.id]); S.go(r.duong_dan); return false; })}>Mở</a>` : ''}</div>`).join('') : '<div class="empty">Chưa có thông báo.</div>'}</section>`;
  };

  /* ---------- Khung Cổng thông tin ---------- */
  const logo = (cls) => `<img class="${cls || 'logo'}" src="img/logo-saigonbus.png" alt="SaigonBus">`;
  function portalShell(ctx, body) {
    const u = S.user, nav = [['/', 'Trang chủ'], ['/ve-chung-toi', 'Về chúng tôi'], ['/khoa-hoc', 'Khóa học'], ['/thi-thu', 'Thi thử'], ['/thue', 'Thuê sân tập'], ['/tra-cuu/don-hang', 'Tra cứu'], ['/tin-tuc', 'Tin tức'], ['/tu-van', 'Liên hệ']];
    const my = u && u.hs ? [['/toi', 'Tổng quan'], u.isLearner ? ['/hoc', 'Khóa học của tôi'] : null, u.isLearner ? ['/lich-cua-toi', 'Lịch của tôi'] : null, u.isLearner ? ['/toi/ca-thi', 'Ca thi'] : null, u.isLearner ? ['/toi/ket-qua', 'Kết quả và chứng nhận'] : null, ['/toi/don-hang', 'Thanh toán'], ['/toi/phieu-thue', 'Phiếu thuê'], ['/toi/ho-so', 'Hồ sơ'], ['/thong-bao', `Thông báo${S.soThongBao() ? ' (' + S.soThongBao() + ')' : ''}`]].filter((x) => x) : [];
    const on = (p) => (p === '/' || p === '/toi' ? ctx.path === p : ctx.path.startsWith(p)) ? ' class="on"' : '';
    return `<div class="portal"><header class="p-top"><div class="wrap p-top-in"><a ${S.href('/')} class="brand">${logo()}<span>Đào tạo</span></a><span class="hot">Hotline ${e(S.P('HOTLINE', ''))}</span><span class="grow"></span>
      ${u ? (u.hs ? `<a class="who" ${S.href('/toi')} title="Trang của tôi"><i>${e((u.ten || '').trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase())}</i><span>${e(u.ten)}<small>Trang của tôi</small></span></a>` : `<span class="who">${e(u.ten)}</span>`) + `${u.isStaff ? `<a class="btn sm ghost" ${S.href(S.home())}>Vào khu vực làm việc</a>` : ''}<button class="btn sm ghost" ${S.A(() => { S.logout(); })}>Đăng xuất</button>` : `<a class="btn sm ghost" ${S.href('/dang-nhap')}>Đăng nhập</a><a class="btn sm ghost" ${S.href('/dang-ky-tai-khoan')}>Đăng ký</a><a class="btn sm btn-a" ${S.href('/khoa-hoc')}>Đăng ký học</a>`}</div>
      <nav class="p-nav" aria-label="Chính"><div class="wrap">${nav.map((n) => `<a ${S.href(n[0])}${on(n[0])}>${n[1]}</a>`).join('')}</div></nav>
      ${my.length ? `<nav class="p-my" aria-label="Của tôi"><div class="wrap"><b class="p-my-t">Trang của tôi</b>${my.map((n) => `<a ${S.href(n[0])}${on(n[0])}>${n[1]}</a>`).join('')}</div></nav>` : ''}</header>
      <main class="wrap p-main" id="view">${body}</main>
      <footer class="p-foot"><div class="wrap p-foot-in"><div>${logo('logo')}<p><b>${e(S.P('TEN_CONG_TY', ''))}</b><br>Chuyên nghiệp - Văn minh<br>An toàn - Đúng giờ - Thân thiện</p><p>${e(S.P('DIA_CHI', ''))}<br>Hotline: ${e(S.P('HOTLINE', ''))}<br>Email: ${e(S.P('EMAIL', ''))}</p><p class="f-links"><a ${S.href('/khoa-hoc')}>Khóa học</a><a ${S.href('/thi-thu')}>Thi thử</a><a ${S.href('/thue')}>Thuê sân tập</a><a ${S.href('/tra-cuu/don-hang')}>Tra cứu</a><a ${S.href('/dang-nhap')}>Đăng nhập</a><a ${S.href('/nguon-anh')}>Nguồn ảnh minh họa</a></p><p class="mu2">Youtube: chờ Saigon Bus cung cấp đường dẫn. Bản chạy thử theo bộ phân tích nghiệp vụ bản 2.0 ngày 26/11/2026.</p></div>
      <div class="map"><iframe title="Bản đồ vị trí công ty" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(S.P('DIA_CHI', ''))}&output=embed"></iframe></div></div><div class="p-copy">© ${S.day().slice(0, 4)} SaigonBus</div></footer></div>`;
  }

  /* ---------- Khung Trang quản trị ---------- */
  S.MENU = [];
  S.menu = (group, path, label, perms) => S.MENU.push({ group, path, label, perms });
  function adminShell(ctx, body) {
    const u = S.user, groups = {}; S.MENU.filter((m) => !m.perms || S.can(...m.perms)).forEach((m) => (groups[m.group] = groups[m.group] || []).push(m));
    const cur = S.MENU.filter((m) => ctx.path === m.path || ctx.path.startsWith(m.path + '/')).sort((a, b) => b.path.length - a.path.length)[0];
    const viec = L.viec().reduce((s, v) => s + v.n, 0);
    const MK = 'sgb_menu_' + S.slot, mst = (() => { try { return JSON.parse(localStorage.getItem(MK) || '{}'); } catch (x) { return {}; } })(), msave = () => localStorage.setItem(MK, JSON.stringify(mst));
    mst.open = mst.open || {}; if (mst.mini == null && window.innerWidth <= 1000) mst.mini = true; const gs = Object.keys(groups), curG = cur ? cur.group : gs[0];
    if (mst.at !== ctx.path) { mst.at = ctx.path; mst.cur = curG; msave(); }
    const isOpen = (g) => g === mst.cur;
    const gName = (g) => g.replace(/^\d+\.\s*/, ''), gNo = (g) => (/^(\d+)\./.exec(g) || [])[1] || '';
    return `<div class="admin${mst.mini ? ' mini' : ''}"><aside class="a-side" aria-label="Menu"><a class="a-brand" ${S.href('/qt')}>${logo()}<small>Đào tạo và Khai thác cơ sở vật chất</small></a>
      <div class="a-tools"><label class="a-find"><span class="sr">Tìm chức năng</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="a-find" placeholder="Tìm chức năng" autocomplete="off"><kbd>Ctrl K</kbd></label></div>
      <nav>${gs.map((g) => { const op = isOpen(g), has = g === curG; return `<div class="a-g${op ? ' open' : ''}${has ? ' cur' : ''}"><button class="a-gh" aria-expanded="${op}" ${S.A(() => { mst.cur = op ? null : g; msave(); S.render(); return false; })} title="${e(gName(g))}">${gNo(g) ? `<span class="a-no">${gNo(g)}</span>` : '<span class="a-no">•</span>'}<span class="a-gn">${e(gName(g))}</span><span class="a-ct">${groups[g].length}</span><span class="a-ch" aria-hidden="true"></span></button><div class="a-gl"${op ? '' : ' hidden'}>${groups[g].map((m) => `<a ${S.href(m.path)}${cur === m ? ' class="on" aria-current="page"' : ''}>${e(m.label)}</a>`).join('')}</div></div>`; }).join('')}<p class="a-none" hidden>Không có chức năng phù hợp.</p></nav></aside>
      <div class="a-main"><header class="a-top"><button class="a-burger" aria-label="${mst.mini ? 'Ghim menu mở rộng' : 'Thu menu thành dải biểu tượng'}" title="${mst.mini ? 'Ghim menu mở rộng (Ctrl B)' : 'Thu gọn menu (Ctrl B). Khi thu gọn, rê chuột vào dải bên trái để mở tạm.'}" aria-pressed="${!mst.mini}" ${S.A(() => { mst.mini = !mst.mini; msave(); S.render(); return false; })}><span></span><span></span><span></span></button><div><b>${e(u.ten)}</b> <span class="mu">${e(u.roles.map((r) => r.ten + (r.dia_diem_id ? ' @' + S.lbl('dia_diem', r.dia_diem_id) : '')).join(', '))}</span></div><span class="grow"></span>
      <a class="btn sm" ${S.href('/qt/viec-cua-toi')}>Việc cần xử lý${viec ? ` <span class="cnt">${viec}</span>` : ''}</a><a class="btn sm" ${S.href('/qt/thong-bao')}>Thông báo${S.soThongBao() ? ` <span class="cnt">${S.soThongBao()}</span>` : ''}</a><a class="btn sm" ${S.href('/qt/doi-mat-khau')}>Đổi mật khẩu</a><button class="btn sm" ${S.A(() => { S.logout(); })}>Đăng xuất</button></header>
      <main class="a-view" id="view">${S.jbar ? S.jbar(ctx.path) : ''}${(() => { const k = S.pageKpi ? S.pageKpi(ctx.path) : ''; return k ? `<div class="kpi-slot">${k}</div>` : ''; })()}${body}</main></div></div>`;
  }

  /* ---------- Khung Ứng dụng di động ---------- */
  const IC = { home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', back: '<path d="M15 5l-7 7 7 7"/>' };
  S.ico = (k, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || S.ICONS && S.ICONS[k] || ''}</svg>`;
  function appShell(ctx, body) {
    const u = S.user, home = ctx.path === '/app', n = S.soThongBao(), ini = (u ? u.ten : '?').trim().split(/\s+/).slice(-2).map((x) => x[0]).join('').toUpperCase();
    const tab = (path, ic, l, badge) => `<a ${S.href(path)}${ctx.path === path ? ' class="on" aria-current="page"' : ''}>${S.ico(ic)}<span>${l}</span>${badge ? `<i class="m-bd">${badge}</i>` : ''}</a>`;
    return `<div class="appwrap"><div class="phone"><div class="m-status" aria-hidden="true"><b>${S.ft(S.ts())}</b><span class="m-sig"><i></i><i></i><i></i><i></i></span><span class="m-bat"></span></div>
      <div class="m-cap" aria-hidden="true"><span>•••</span><span>✕</span></div>
      ${home ? `<header class="m-hero"><div class="m-ava">${e(ini)}</div><div class="m-hi"><small>Xin chào,</small><b>${e(u ? u.ten : '')}</b><span>${e(u ? u.roles.map((r) => r.ten).join(', ') : '')}</span></div></header>` : `<header class="m-bar"><a class="m-back" ${S.href('/app')} aria-label="Quay lại trang Hôm nay">${S.ico('back')}<span>Quay lại</span></a><span class="m-app">SaigonBus Đào tạo</span></header>`}
      <main class="m-view" id="view">${body}</main>
      <nav class="m-nav" aria-label="Chính">${tab('/app', 'home', 'Hôm nay')}${tab('/app/thong-bao', 'bell', 'Thông báo', n || '')}${tab('/app/toi', 'user', 'Tôi')}</nav></div>
      <aside class="appnote"><h3>Ứng dụng di động (mô phỏng)</h3><p>Khung này mô phỏng ứng dụng nhỏ chạy trong điện thoại của nhân viên hiện trường. Chức năng thay đổi theo vai trò. Việc tại hiện trường tối đa 3 lần chạm: quét, xem kết quả, bấm xác nhận.</p><p>Bản chạy thử không dùng máy ảnh: "quét mã" là nhập mã hoặc chọn từ danh sách.</p></aside></div>`;
  }

  /* ---------- Chọn khung theo đường dẫn, kiểm tra quyền ---------- */
  S.shell = function (ctx, r) {
    const p = ctx.path, zone = p === '/qt' || p.startsWith('/qt/') ? 'admin' : p === '/app' || p.startsWith('/app/') ? 'app' : 'portal';
    let body;
    if (!r) body = S.page('Không tìm thấy trang', 'Đường dẫn không tồn tại trong hệ thống.', `<a class="btn btn-p" ${S.href('/')}>Về trang chủ</a>`);
    else if ((zone !== 'portal' || r.o.auth) && !S.user) body = (S.kicked ? S.msg('bad', e(S.kicked)) : '') + loginPage(ctx, zone);
    else if (zone !== 'portal' && !S.user.isStaff) body = S.msg('bad', '<b>Khu vực này chỉ dành cho nhân viên trung tâm.</b> Học viên và khách thuê dùng Cổng thông tin.') + `<a class="btn btn-p" ${S.href('/hoc')}>Về việc học của tôi</a>`;
    else if (r.o.perm && !S.can(...r.o.perm)) body = S.page('Không có quyền', '') + S.msg('bad', `<b>Vai trò của bạn không thấy chức năng này.</b> Mặc định không có quyền; chỉ làm được việc đã được cấp (Quy tắc phân quyền số 3).<br>Quyền cần có: ${r.o.perm.map((x) => e(S.val('SELECT ten FROM quyen WHERE ma=?', [x]) || x)).join(' hoặc ')}.<br>Vai trò đang có quyền này: ${e(S.q(`SELECT DISTINCT v.ten FROM vai_tro v JOIN vai_tro_quyen x ON x.vai_tro_id=v.id JOIN quyen q ON q.id=x.quyen_id WHERE q.ma IN (${r.o.perm.map(() => '?').join(',')})`, r.o.perm).map((x) => x.ten).join(', '))}.`);
    else body = r.fn(ctx);
    S.kicked = null;
    const inner = zone === 'admin' && S.user && S.user.isStaff ? adminShell(ctx, body) : zone === 'app' && S.user && S.user.isStaff ? appShell(ctx, body) : zone === 'portal' ? portalShell(ctx, body) : `<div class="center"><main id="view">${body}</main></div>`;
    return simbar() + inner;
  };

  /* ---------- Đăng nhập (Quy trình 30) ---------- */
  function loginPage(ctx, zone) {
    const st = (S.st.login = S.st.login || { tab: zone === 'portal' ? 'hv' : 'nv', step: 1 });
    const done = () => { const to = ctx.q.to || (ctx.path === '/dang-nhap' ? S.home() : null); if (to) S.go(to); };
    let h = `<div class="login card"><div class="login-h">${logo('logo dark')}<h1>Đăng nhập</h1><p class="sub">Một tên miền, mỗi người một tài khoản; đăng nhập xong hệ thống hiển thị chức năng theo vai trò.</p></div>` + S.tabs([{ k: 'hv', l: 'Học viên, khách thuê' }, { k: 'nv', l: 'Nhân viên trung tâm' }], st.tab, (k) => { st.tab = k; st.step = 1; });
    if (st.tab === 'hv') {
      if (st.step === 1) h += `<form class="form one" ${S.Sb((ev, el) => { const sdt = el.sdt.value.trim(); const tk = S.one(`SELECT t.* FROM tai_khoan t JOIN ho_so_ca_nhan h ON h.id=t.ho_so_id WHERE h.so_dien_thoai=? ORDER BY t.id LIMIT 1`, [sdt]); if (!/^0\d{9}$/.test(sdt)) S.fail('Số điện thoại chưa đúng.', 'Nhập 10 chữ số, bắt đầu bằng số 0.'); if (!tk) S.fail('Số điện thoại này chưa đăng ký. Bạn muốn đăng ký học hay liên hệ trung tâm?', 'Chọn Đăng ký học, hoặc gọi trung tâm theo số hotline.', [{ l: 'Đăng ký học', f: () => S.go('/khoa-hoc') }, { l: 'Gọi trung tâm', f: () => S.toast('Hotline: ' + S.P('HOTLINE', '')) }]); if (tk.trang_thai !== 'Hoạt động') S.fail('Tài khoản đã bị khóa.', 'Liên hệ quầy tuyển sinh.'); L.guiOtp(sdt); st.sdt = sdt; st.tk = tk.id; st.step = 2; S.render(); })}>
        ${S.field({ n: 'sdt', l: 'Số điện thoại', t: 'tel', r: 1, ph: 'Ví dụ 0900000201', h: 'Không cần mật khẩu. Hệ thống gửi mã xác thực một lần qua tin nhắn.' }, st.sdt)}<button class="btn btn-p big">Nhận mã xác thực</button></form>`;
      else h += S.sim(`Tin nhắn gửi tới ${e(st.sdt)}: mã xác thực là <b class="otp">${L.otpHienTai(st.sdt) || '(đã hết hạn, bấm Gửi lại mã)'}</b>`) + `<form class="form one" ${S.Sb((ev, el) => { L.kiemOtp(st.sdt, el.ma.value); S.loginAs(st.tk, 'Đăng nhập bằng số điện thoại và mã xác thực một lần'); S.st.login = null; S.commit(); done(); S.render(); })}>
        ${S.field({ n: 'ma', l: 'Mã xác thực (6 số)', t: 'text', r: 1 })}<button class="btn btn-p big">Xác nhận</button></form><div class="bar">${S.btn('Gửi lại mã', () => { L.guiOtp(st.sdt); S.toast('Đã gửi lại mã.'); S.render(); })}${S.btn('Gọi cho tôi để đọc mã', () => { S.toast('Mô phỏng: tổng đài gọi và đọc mã ' + (L.otpHienTai(st.sdt) || '')); return false; })}${S.btn('Đổi số điện thoại', () => { st.step = 1; S.render(); })}</div>`;
    } else {
      if (st.step === 1) h += `<form class="form one" ${S.Sb(async (ev, el) => {
        const ten = el.ten.value.trim().toLowerCase(), tk = S.one('SELECT * FROM tai_khoan WHERE LOWER(ten_dang_nhap)=?', [ten]);
        if (!tk) S.fail('Tên đăng nhập hoặc mật khẩu không đúng.', 'Kiểm tra lại tên đăng nhập. Tên đăng nhập không phải là số định danh cá nhân.');
        if (tk.trang_thai !== 'Hoạt động') S.fail('Tài khoản đã bị khóa.', 'Liên hệ người quản trị hệ thống.');
        if (tk.khoa_den && tk.khoa_den > S.ts()) S.fail(`Tài khoản tạm khóa đến ${S.fdt(tk.khoa_den)} do nhập sai mật khẩu nhiều lần.`, 'Chờ hết thời gian tạm khóa hoặc dùng Quên mật khẩu.');
        st.tk = tk.id; st.ten = ten;
        if (!tk.mat_khau_hash) { st.step = 3; return S.render(); }
        if ((await S.hash(el.mk.value, tk.muoi)) !== tk.mat_khau_hash) { const n = (tk.so_lan_sai || 0) + 1; S.run('UPDATE tai_khoan SET so_lan_sai=?, khoa_den=? WHERE id=?', [n >= 5 ? 0 : n, n >= 5 ? S.addMin(S.ts(), 15) : null, tk.id]); S.audit('Tài khoản', tk.id, 'Đăng nhập sai mật khẩu'); S.commit(); S.fail(n >= 5 ? 'Nhập sai mật khẩu 5 lần. Tài khoản tạm khóa 15 phút.' : `Tên đăng nhập hoặc mật khẩu không đúng. Còn ${5 - n} lần thử.`, 'Dùng Quên mật khẩu nếu không nhớ.'); }
        if (tk.xac_thuc_hai_buoc) { const hs = S.get('ho_so_ca_nhan', tk.ho_so_id); st.sdt = hs.so_dien_thoai; localStorage.removeItem('sgb_otp_tmp'); try { L.guiOtp(st.sdt); } catch (x) { /* mã cũ còn hiệu lực */ } st.step = 2; return S.render(); }
        S.loginAs(tk.id, 'Đăng nhập bằng mật khẩu'); S.st.login = null; S.commit(); done(); S.render();
      })}>${S.field({ n: 'ten', l: 'Tên đăng nhập', t: 'text', r: 1, ph: 'Ví dụ admin' }, st.ten)}${S.field({ n: 'mk', l: 'Mật khẩu', t: 'pass', h: 'Tài khoản đăng nhập lần đầu chưa có mật khẩu: để trống rồi bấm Đăng nhập để tự tạo mật khẩu.' })}<button class="btn btn-p big">Đăng nhập</button></form><div class="bar"><a ${S.href('/quen-mat-khau')}>Quên mật khẩu</a></div>`;
      else if (st.step === 2) h += S.msg('info', 'Tài khoản có quyền tiền hoặc quyền quản trị phải đăng nhập qua xác thực hai bước (Quy tắc phân quyền số 11).') + S.sim(`Tin nhắn gửi tới ${e(st.sdt)}: mã xác thực hai bước là <b class="otp">${L.otpHienTai(st.sdt) || '(đã hết hạn)'}</b>`) + `<form class="form one" ${S.Sb((ev, el) => { L.kiemOtp(st.sdt, el.ma.value); S.loginAs(st.tk, 'Đăng nhập bằng mật khẩu và xác thực hai bước'); S.st.login = null; S.commit(); done(); S.render(); })}>${S.field({ n: 'ma', l: 'Mã xác thực hai bước', t: 'text', r: 1 })}<button class="btn btn-p big">Xác nhận</button></form>`;
      else h += S.msg('info', `Tài khoản <b>${e(st.ten)}</b> đăng nhập lần đầu. Hãy tự tạo mật khẩu. Hệ thống chỉ lưu mật khẩu đã băm, không màn hình nào hiển thị mật khẩu.`) + matKhauForm(st.tk, () => { S.loginAs(st.tk, 'Tạo mật khẩu lần đầu và đăng nhập'); S.st.login = null; S.commit(); done(); S.render(); });
    }
    return h + '</div>';
  }
  function matKhauForm(tk_id, after) {
    return `<form class="form one" ${S.Sb(async (ev, el) => { const a = el.mk1.value, b = el.mk2.value; if (a.length < 8 || !/[A-Za-z]/.test(a) || !/\d/.test(a)) S.fail('Mật khẩu chưa đủ mạnh.', 'Tối thiểu 8 ký tự, có cả chữ và số.'); if (a !== b) S.fail('Hai lần nhập mật khẩu không giống nhau.', 'Nhập lại cho khớp.'); const tk = S.get('tai_khoan', tk_id), hs = S.get('ho_so_ca_nhan', tk.ho_so_id); if (hs.so_dinh_danh && a.includes(hs.so_dinh_danh)) S.fail('Không dùng số định danh cá nhân làm mật khẩu.'); const muoi = S.salt(); S.run('UPDATE tai_khoan SET mat_khau_hash=?, muoi=?, so_lan_sai=0, khoa_den=NULL WHERE id=?', [await S.hash(a, muoi), muoi, tk_id]); S.audit('Tài khoản', tk_id, 'Đặt mật khẩu'); S.toast('Đã lưu mật khẩu.'); await after(); })}>${S.field({ n: 'mk1', l: 'Mật khẩu mới', t: 'pass', r: 1, h: 'Tối thiểu 8 ký tự, có cả chữ và số.' })}${S.field({ n: 'mk2', l: 'Nhập lại mật khẩu mới', t: 'pass', r: 1 })}<button class="btn btn-p big">Lưu mật khẩu</button></form>`;
  }
  S.route('/dang-nhap', (ctx) => (S.user ? S.msg('ok', `Bạn đang đăng nhập với tên <b>${e(S.user.ten)}</b>.`) + `<a class="btn btn-p" ${S.href(S.home())}>Vào khu vực của tôi</a>` : loginPage(ctx, 'portal')));
  S.route('/quen-mat-khau', () => {
    const st = (S.st.qmk = S.st.qmk || { step: 1 });
    let h = `<div class="login card"><div class="login-h"><h1>Quên mật khẩu</h1><p class="sub">Dành cho nhân viên trung tâm. Học viên và khách thuê không dùng mật khẩu: đăng nhập bằng số điện thoại và mã xác thực một lần.</p></div>`;
    if (st.step === 1) h += `<form class="form one" ${S.Sb((ev, el) => { const tk = S.one('SELECT * FROM tai_khoan WHERE LOWER(ten_dang_nhap)=?', [el.ten.value.trim().toLowerCase()]); if (!tk || tk.trang_thai !== 'Hoạt động') S.fail('Không tìm thấy tài khoản đang hoạt động với tên đăng nhập này.', 'Liên hệ người quản trị hệ thống.'); const hs = S.get('ho_so_ca_nhan', tk.ho_so_id); L.guiOtp(hs.so_dien_thoai); st.tk = tk.id; st.sdt = hs.so_dien_thoai; st.step = 2; S.render(); })}>${S.field({ n: 'ten', l: 'Tên đăng nhập', t: 'text', r: 1 })}<button class="btn btn-p big">Gửi mã đặt lại</button></form>`;
    else if (st.step === 2) h += S.sim(`Tin nhắn gửi tới số điện thoại đã đăng ký (${e(st.sdt.slice(0, 3))}••••${e(st.sdt.slice(-3))}): mã đặt lại là <b class="otp">${L.otpHienTai(st.sdt) || '(đã hết hạn)'}</b>`) + `<form class="form one" ${S.Sb((ev, el) => { L.kiemOtp(st.sdt, el.ma.value); st.step = 3; S.render(); })}>${S.field({ n: 'ma', l: 'Mã đặt lại', t: 'text', r: 1 })}<button class="btn btn-p big">Xác nhận</button></form>`;
    else h += matKhauForm(st.tk, () => { S.st.qmk = null; S.commit(); S.go('/dang-nhap'); });
    return h + `<div class="bar"><a ${S.href('/dang-nhap')}>Về trang đăng nhập</a></div></div>`;
  });
  S.route('/dang-ky-tai-khoan', () => {
    const st = (S.st.dk = S.st.dk || { step: 1 });
    let h = `<div class="login card"><div class="login-h"><h1>Đăng ký tài khoản</h1><p class="sub">Chỉ cần số điện thoại. Muốn đăng ký học thì vào mục Khóa học, hệ thống tạo tài khoản ngay trong lúc đăng ký.</p></div>`;
    if (st.step === 1) h += `<form class="form one" ${S.Sb((ev, el) => { const sdt = el.sdt.value.trim(), ten = el.ten.value.trim(); if (S.val(`SELECT 1 FROM tai_khoan t JOIN ho_so_ca_nhan h ON h.id=t.ho_so_id WHERE h.so_dien_thoai=?`, [sdt])) S.fail('Số điện thoại này đã có tài khoản.', 'Bấm Đăng nhập và dùng mã xác thực một lần.', [{ l: 'Đăng nhập', f: () => S.go('/dang-nhap') }]); L.guiOtp(sdt); st.sdt = sdt; st.ten = ten; st.step = 2; S.render(); })}>${S.field({ n: 'ten', l: 'Họ và tên', t: 'text', r: 1 }, st.ten)}${S.field({ n: 'sdt', l: 'Số điện thoại', t: 'tel', r: 1 }, st.sdt)}<label class="chk"><input type="checkbox" required> <span>Tôi đồng ý điều khoản và việc xử lý dữ liệu cá nhân</span></label><button class="btn btn-p big">Nhận mã xác thực</button></form>`;
    else h += S.sim(`Tin nhắn gửi tới ${e(st.sdt)}: mã xác thực là <b class="otp">${L.otpHienTai(st.sdt) || '(đã hết hạn)'}</b>`) + `<form class="form one" ${S.Sb((ev, el) => { L.kiemOtp(st.sdt, el.ma.value); const hs = L.hoSoTheoSdt(st.sdt, st.ten); S.ins('dong_y_du_lieu', { ho_so_id: hs, phien_ban_dieu_khoan: '1.0', thoi_diem: S.ts(), kenh: 'Cổng thông tin' }); const tk = L.taiKhoan(hs, 'KHACH_THUE'); S.loginAs(tk, 'Đăng ký tài khoản'); S.st.dk = null; S.commit(); S.go('/'); })}>${S.field({ n: 'ma', l: 'Mã xác thực (6 số)', t: 'text', r: 1 })}<button class="btn btn-p big">Hoàn tất đăng ký</button></form>`;
    return h + '</div>';
  });
  S.route('/thong-bao', () => S.dsThongBao(), { auth: 1 });
  S.route('/qt/thong-bao', () => S.dsThongBao());
  S.route('/app/thong-bao', () => S.dsThongBao());
  S.route('/toi/doi-mat-khau', () => S.page('Đổi mật khẩu', 'Không màn hình nào hiển thị mật khẩu; hệ thống chỉ lưu mật khẩu đã băm.', `<a class="btn" ${S.href('/toi')}>Trang của tôi</a>`) + `<section class="card">${matKhauForm(S.user.id, () => { S.commit(); S.go('/toi'); })}</section>`, { auth: 1 });
  S.route('/qt/doi-mat-khau', () => S.page('Đổi mật khẩu', 'Không màn hình nào hiển thị mật khẩu; hệ thống chỉ lưu mật khẩu đã băm.') + `<section class="card">${matKhauForm(S.user.id, () => { S.commit(); S.render(); })}</section>`);

  /* ---------- Khởi động ---------- */
  S.boot = async function () {
    try { await S.initDb(); } catch (err) { console.error(err); document.getElementById('root').innerHTML = `<div class="center"><div class="card"><h1>Không khởi động được cơ sở dữ liệu</h1><p>${e(err.message || err)}</p><p>Hãy mở dự án bằng Live Server của Visual Studio Code (địa chỉ dạng http://127.0.0.1:5500), không mở trực tiếp tệp index.html bằng đường dẫn file://.</p></div></div>`; return; }
    S.render();
    setInterval(() => { const live = document.querySelector('[data-live]'); if (live || S.liveTick) { const ae = document.activeElement; if (!document.querySelector('.modal-bg') && !(ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName))) S.render(); } }, 5000);
    setInterval(() => { document.querySelectorAll('[data-cd]').forEach((el) => { const s = Math.max(0, Math.round((S.D(el.dataset.cd) - S.now()) / 1000)); el.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; if (s === 0 && !el.dataset.done) { el.dataset.done = 1; S.softRender(); } }); }, 1000);
  };
})();
