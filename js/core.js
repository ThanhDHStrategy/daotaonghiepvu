/* core.js - Nền tảng dùng chung: thời gian mô phỏng, SQLite (sql.js), lưu IndexedDB, đồng bộ giữa các cửa sổ,
   định tuyến, phiên đăng nhập, quyền, hộp thoại, biểu mẫu. Không có backend. */
(function () {
  'use strict';
  const S = (window.S = {});
  const SC = (S.schema = window.SGB_SCHEMA);
  const qs = new URLSearchParams(location.search);
  S.slot = qs.get('s') || 'main';           // mỗi khung (duo.html) có phiên đăng nhập riêng
  S.frameId = Math.random().toString(36).slice(2);

  /* ---------- Thời gian (có đồng hồ mô phỏng dùng chung mọi cửa sổ) ---------- */
  const p2 = (n) => String(n).padStart(2, '0');
  S.hintOn = () => localStorage.getItem('sgb_hint') === '1';
  S.offset = () => +(localStorage.getItem('sgb_clock') || 0);
  S.now = () => new Date(Date.now() + S.offset());
  S.ts = (d) => { d = d || S.now(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  S.day = (d) => S.ts(d).slice(0, 10);
  S.D = (s) => { if (!s) return null; const m = String(s).match(/^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d)(?::(\d\d))?)?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) : null; };
  S.addMin = (s, m) => S.ts(new Date(S.D(s).getTime() + m * 60000));
  S.addDay = (s, n) => { const d = S.D(s); d.setDate(d.getDate() + n); return S.day(d); };
  S.mins = (a, b) => Math.round((S.D(b) - S.D(a)) / 60000);
  S.fd = (s) => { if (!s) return ''; const d = String(s); return `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`; };
  S.ft = (s) => (s ? String(s).slice(11, 16) : '');
  S.fdt = (s) => (s ? `${S.fd(s)} ${S.ft(s)}`.trim() : '');
  S.vnd = (n) => (Math.round(+n || 0)).toLocaleString('vi-VN') + '\u00a0đ';
  S.num = (n) => (+n || 0).toLocaleString('vi-VN');
  S.thu = (s) => ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][S.D(s).getDay()];
  S.e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  S.mask = (s) => (s ? '•••• •••• ' + String(s).slice(-4) : '');
  S.rnd = (n) => Math.floor(Math.random() * n);
  S.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = S.rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Lỗi nghiệp vụ: thông báo + hướng xử lý (theo BA) ---------- */
  S.E = class extends Error { constructor(msg, fix, acts) { super(msg); this.biz = true; this.fix = fix; this.acts = acts; } };
  S.fail = (msg, fix, acts) => { throw new S.E(msg, fix, acts); };

  /* ---------- SQLite ---------- */
  const AUDIT_SKIP = { nhat_ky_thao_tac: 1, tien_do_bai_hoc: 1, cau_tra_loi: 1, thong_bao: 1, lan_lam_on_tap: 1 };
  const IDB = { name: 'sgb_dao_tao', store: 'kv', key: 'sqlite' };
  function idb() { return new Promise((res, rej) => { const r = indexedDB.open(IDB.name, 1); r.onupgradeneeded = () => r.result.createObjectStore(IDB.store); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function idbGet() { const d = await idb(); return new Promise((res, rej) => { const r = d.transaction(IDB.store).objectStore(IDB.store).get(IDB.key); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function idbPut(v) { const d = await idb(); return new Promise((res, rej) => { const tx = d.transaction(IDB.store, 'readwrite'); tx.objectStore(IDB.store).put(v, IDB.key); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); }
  S.sqlType = (t) => ({ int: 'INTEGER', fk: 'INTEGER', bool: 'INTEGER', money: 'REAL', num: 'REAL' }[t] || 'TEXT');
  S.createSchema = function () {
    for (const t in SC) {
      const cols = SC[t].f.map((f) => `"${f.n}" ${S.sqlType(f.t)}`).join(', ');
      S.db.run(`CREATE TABLE IF NOT EXISTS "${t}" (id INTEGER PRIMARY KEY AUTOINCREMENT, ${cols}, nguoi_tao INTEGER, tao_luc TEXT, nguoi_sua INTEGER, sua_luc TEXT)`);
    }
  };
  S.q = function (sql, params) { const st = S.db.prepare(sql); try { st.bind(params || []); const out = []; while (st.step()) out.push(st.getAsObject()); return out; } finally { st.free(); } };
  S.one = (sql, params) => S.q(sql, params)[0] || null;
  S.val = (sql, params) => { const r = S.one(sql, params); return r ? r[Object.keys(r)[0]] : null; };
  S.run = function (sql, params) { S.db.run(sql, params || []); S.dirty = true; };
  S.get = (t, id) => (id == null || id === '' ? null : S.one(`SELECT * FROM "${t}" WHERE id=?`, [id]));
  S.all = (t, where, params, order) => S.q(`SELECT * FROM "${t}"${where ? ' WHERE ' + where : ''} ORDER BY ${order || 'id'}`, params);
  const norm = (v) => (v === undefined || v === '' ? null : v === true ? 1 : v === false ? 0 : typeof v === 'object' && v !== null ? JSON.stringify(v) : v);
  S.audit = function (doi_tuong, id, hanh_dong, truoc, sau) {
    const gon = (o) => { if (!o || typeof o !== 'object') return o; const r = {}; for (const k in o) r[k] = typeof o[k] === 'string' && o[k].startsWith('data:image') ? '(ảnh)' : o[k]; return r; }; truoc = gon(truoc); sau = gon(sau);
    S.db.run('INSERT INTO nhat_ky_thao_tac(tai_khoan_id,doi_tuong,doi_tuong_id,hanh_dong,gia_tri_truoc,gia_tri_sau,thoi_diem) VALUES(?,?,?,?,?,?,?)',
      [S.sys ? null : (S.user ? S.user.id : null), doi_tuong, id, hanh_dong, truoc ? JSON.stringify(truoc) : null, sau ? JSON.stringify(sau) : null, S.ts()]);
    S.dirty = true;
  };
  S.ins = function (t, o, hd) {
    const k = Object.keys(o).filter((x) => o[x] !== undefined);
    const uid = S.sys ? null : (S.user ? S.user.id : null);
    S.db.run(`INSERT INTO "${t}"(${k.map((x) => `"${x}"`).join(',')},nguoi_tao,tao_luc) VALUES(${k.map(() => '?').join(',')},?,?)`, [...k.map((x) => norm(o[x])), uid, S.ts()]);
    const id = S.val('SELECT last_insert_rowid() id'); S.dirty = true;
    if (!AUDIT_SKIP[t] && !S.seeding) S.audit(SC[t].l, id, hd || 'Thêm', null, o);
    return id;
  };
  S.upd = function (t, id, o, hd) {
    const old = S.get(t, id); if (!old) return;
    const sv = (v) => (v == null ? '' : String(v));
    const k = Object.keys(o).filter((x) => o[x] !== undefined && sv(norm(o[x])) !== sv(old[x]));
    if (!k.length) return;
    const uid = S.sys ? null : (S.user ? S.user.id : null);
    S.db.run(`UPDATE "${t}" SET ${k.map((x) => `"${x}"=?`).join(',')},nguoi_sua=?,sua_luc=? WHERE id=?`, [...k.map((x) => norm(o[x])), uid, S.ts(), id]);
    S.dirty = true;
    if (!AUDIT_SKIP[t] && !S.seeding) { const a = {}, b = {}; k.forEach((x) => { a[x] = old[x]; b[x] = norm(o[x]); }); S.audit(SC[t].l, id, hd || 'Sửa', a, b); }
  };
  S.del = function (t, id) { const old = S.get(t, id); S.db.run(`DELETE FROM "${t}" WHERE id=?`, [id]); S.dirty = true; if (!AUDIT_SKIP[t]) S.audit(SC[t].l, id, 'Xóa', old, null); };
  /* chạy với danh nghĩa Hệ thống (nhật ký ghi người thực hiện là Hệ thống) */
  S.asSys = (fn) => { const o = S.sys; S.sys = true; try { return fn(); } finally { S.sys = o; } };
  /* Số bản ghi đang trỏ tới (để chặn xóa dữ liệu đã dùng) */
  S.refs = function (t, id) { let n = 0; const where = []; for (const x in SC) for (const f of SC[x].f) if (f.fk === t) { const c = S.val(`SELECT COUNT(*) c FROM "${x}" WHERE "${f.n}"=?`, [id]); if (c) { n += c; where.push(`${SC[x].l} (${c})`); } } return { n, where }; };
  S.seq = function (prefix, t, col, len) { const m = S.val(`SELECT MAX(CAST(SUBSTR("${col}",${prefix.length + 1}) AS INTEGER)) m FROM "${t}" WHERE "${col}" LIKE ?`, [prefix + '%']) || 0; return prefix + String(m + 1).padStart(len || 5, '0'); };

  let saveChain = Promise.resolve();
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('sgb_dao_tao') : null;
  S.commit = function () {
    S.dirty = false; const data = S.db.export();
    saveChain = saveChain.then(() => idbPut(data)).then(() => { bc && bc.postMessage({ t: 'db', from: S.frameId }); }).catch((e) => console.error('Lưu IndexedDB lỗi', e));
    return saveChain;
  };
  S.reloadDb = async function () { const data = await idbGet(); if (data) { S.db.close(); S.db = new S.SQL.Database(data); } };
  if (bc) bc.onmessage = async (ev) => {
    if (ev.data.from === S.frameId) return;
    if (ev.data.t === 'db') { await S.reloadDb(); S.softRender(); }
    if (ev.data.t === 'clock') S.softRender();
    if (ev.data.t === 'reset') location.reload();
  };
  S.broadcast = (t) => bc && bc.postMessage({ t, from: S.frameId });
  S.initDb = async function () {
    S.SQL = await initSqlJs({ locateFile: (f) => 'lib/' + f });
    const data = await idbGet();
    if (data) { S.db = new S.SQL.Database(data); S.migrate && S.migrate(); }
    else { S.db = new S.SQL.Database(); S.createSchema(); S.seeding = true; S.asSys(() => S.seed()); S.seeding = false; S.db.run('PRAGMA user_version=' + (S.DATA_VERSION || 1)); await S.commit(); }
  };
  S.resetDb = async function () { S.db = new S.SQL.Database(); S.createSchema(); S.seeding = true; S.asSys(() => S.seed()); S.seeding = false; S.db.run('PRAGMA user_version=' + (S.DATA_VERSION || 1)); localStorage.removeItem('sgb_clock'); await S.commit(); S.broadcast('reset'); location.reload(); };
  S.exportDb = function () { const blob = new Blob([S.db.export()], { type: 'application/x-sqlite3' }); S.download(blob, `saigonbus-dao-tao_${S.day()}.sqlite`); };
  S.importDb = async function (file) { const buf = new Uint8Array(await file.arrayBuffer()); const d = new S.SQL.Database(buf); d.exec('SELECT COUNT(*) FROM tai_khoan'); S.db.close(); S.db = d; await S.commit(); S.broadcast('reset'); location.reload(); };
  S.download = function (blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };

  /* ---------- Tham số cấu hình ---------- */
  S.P = (ma, def) => { const v = S.val('SELECT gia_tri FROM tham_so WHERE ma=?', [ma]); return v == null ? def : (isNaN(+v) || v === '' ? v : +v); };

  /* ---------- Nhãn hiển thị của bản ghi ---------- */
  const LBL = (S.LBL = {});
  let lblCache = {};
  S.lbl = function (t, id) {
    if (id == null || id === '') return '';
    const key = t + ':' + id; if (key in lblCache) return lblCache[key];
    const r = S.get(t, id); let s;
    if (!r) s = '#' + id; else if (LBL[t]) s = LBL[t](r); else s = r.ten || r.tieu_de || r.ho_ten || r.ma || '#' + id;
    return (lblCache[key] = s);
  };
  S.clearLbl = () => { lblCache = {}; };

  /* ---------- Phiên và quyền ---------- */
  const SES = 'sgb_ses_' + S.slot;
  S.session = () => { try { return JSON.parse(localStorage.getItem(SES) || 'null'); } catch (e) { return null; } };
  S.setSession = (o) => { if (o) localStorage.setItem(SES, JSON.stringify(o)); else localStorage.removeItem(SES); S.loadUser(); };
  S.loadUser = function () {
    S.user = null; const ses = S.session(); if (!ses || !ses.tk) return;
    const tk = S.get('tai_khoan', ses.tk);
    if (!tk || tk.trang_thai !== 'Hoạt động') { localStorage.removeItem(SES); S.kicked = tk ? 'Tài khoản đã bị khóa. Phiên làm việc đã đóng.' : null; return; }
    const hs = S.get('ho_so_ca_nhan', tk.ho_so_id) || {};
    const today = S.day();
    const roles = S.q(`SELECT v.ma, v.ten, x.dia_diem_id FROM tai_khoan_vai_tro x JOIN vai_tro v ON v.id=x.vai_tro_id WHERE x.tai_khoan_id=? AND x.tu_ngay<=? AND (x.den_ngay IS NULL OR x.den_ngay>=?)`, [tk.id, today, today]);
    const perms = new Set(S.q(`SELECT DISTINCT q.ma FROM tai_khoan_vai_tro x JOIN vai_tro_quyen vq ON vq.vai_tro_id=x.vai_tro_id JOIN quyen q ON q.id=vq.quyen_id WHERE x.tai_khoan_id=? AND x.tu_ngay<=? AND (x.den_ngay IS NULL OR x.den_ngay>=?)`, [tk.id, today, today]).map((r) => r.ma));
    const gv = S.one('SELECT * FROM giao_vien WHERE ho_so_id=?', [hs.id]);
    const ns = S.one('SELECT * FROM nhan_su WHERE ho_so_id=?', [hs.id]);
    const sites = roles.map((r) => r.dia_diem_id);
    S.user = { id: tk.id, tk, hs, ten: hs.ho_ten, roles, perms, gv, ns, sdt: hs.so_dien_thoai,
      isStaff: roles.some((r) => !['HV_NGOAI', 'HV_NOI_BO', 'KHACH_THUE'].includes(r.ma)),
      isLearner: roles.some((r) => ['HV_NGOAI', 'HV_NOI_BO'].includes(r.ma)) || !!S.val('SELECT 1 FROM ghi_danh WHERE ho_so_id=?', [hs.id]),
      has: (ma) => roles.some((r) => r.ma === ma),
      site: sites.includes(null) || !sites.length ? null : sites[0], sites };
  };
  S.can = (...p) => !!S.user && p.some((x) => S.user.perms.has(x));
  S.need = (...p) => { if (!S.can(...p)) S.fail('Bạn không có quyền thực hiện việc này.', 'Mặc định không có quyền; liên hệ người quản trị hệ thống để được cấp quyền: ' + p.map((x) => S.val('SELECT ten FROM quyen WHERE ma=?', [x]) || x).join(' hoặc ') + '.'); };
  /* phạm vi địa điểm của người dùng: null = tất cả */
  S.siteOk = (dd) => !S.user || S.user.sites.includes(null) || !S.user.sites.length || S.user.sites.includes(dd);

  /* ---------- Băm mật khẩu (Web Crypto, SHA-256 có muối) ---------- */
  S.hash = async function (pw, salt) {
    const s = salt + '|' + pw;
    if (window.crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } return 'f' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
  };
  S.salt = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

  /* ---------- Sự kiện: data-a="n" gọi hàm đã đăng ký ---------- */
  let H = {}, hid = 0;
  S.A = (fn) => { const k = ++hid; H[k] = fn; return `data-a="${k}"`; };
  S.runAct = async function (fn, ev, el) {
    try { const r = await fn(ev, el); if (S.dirty) { S.commit(); if (r !== false) S.render(); } }
    catch (err) { if (S.dirty) S.commit(); if (err && err.biz) S.alertErr(err); else { console.error(err); S.toast('Lỗi: ' + (err && err.message || err), 'bad'); } }
  };
  document.addEventListener('click', (ev) => { const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; if (el.tagName === 'A' || el.tagName === 'BUTTON') ev.preventDefault(); const fn = H[el.dataset.a]; if (fn) S.runAct(fn, ev, el); });
  document.addEventListener('change', (ev) => { const el = ev.target.closest('[data-c]'); if (!el) return; const fn = H[el.dataset.c]; if (fn) S.runAct(fn, ev, el); });
  document.addEventListener('submit', (ev) => { const el = ev.target.closest('[data-s]'); if (!el) return; ev.preventDefault(); const fn = H[el.dataset.s]; if (fn) S.runAct(fn, ev, el); });
  /* Trường ảnh: thu nhỏ ảnh về tối đa 640 điểm ảnh rồi lưu dạng dữ liệu nhúng trong cơ sở dữ liệu */
  document.addEventListener('change', (ev) => { const el = ev.target; if (!el.matches || !el.matches('[data-img]') || !el.files || !el.files[0]) return; const box = el.closest('.imgf'), rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 640 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); const url = cv.toDataURL('image/jpeg', 0.78); box.querySelector('input[type=hidden]').value = url; box.querySelector('.imgf-p').innerHTML = `<img src="${url}" alt="">`; }; im.onerror = () => S.toast('Tệp không phải ảnh hợp lệ.', 'bad'); im.src = rd.result; }; rd.readAsDataURL(el.files[0]); });
  document.addEventListener('click', (ev) => { const b = ev.target.closest && ev.target.closest('[data-img-x]'); if (!b) return; const box = b.closest('.imgf'); box.querySelector('input[type=hidden]').value = ''; box.querySelector('.imgf-p').innerHTML = '<span class="mu">Chưa có ảnh: đang dùng hình minh họa</span>'; const f = box.querySelector('[data-img]'); if (f) f.value = ''; });
  /* Ô tìm chức năng trong menu Trang quản trị: lọc tại chỗ, không vẽ lại trang */
  document.addEventListener('input', (ev) => { const el = ev.target; if (!el || el.id !== 'a-find') return; const kw = el.value.trim().toLowerCase(), bo = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), k2 = bo(kw); let n = 0; document.querySelectorAll('.a-side .a-g').forEach((g) => { let c = 0; g.querySelectorAll('.a-gl a').forEach((a) => { const ok = !kw || bo(a.textContent).includes(k2); a.hidden = !ok; if (ok) c++; }); const gl = g.querySelector('.a-gl'); g.hidden = !!kw && !c; gl.hidden = kw ? !c : !g.classList.contains('open'); n += c; }); const none = document.querySelector('.a-none'); if (none) none.hidden = !!n; });
  /* Gom nút thao tác trên dòng bảng (Trang quản trị): giữ nút chính, các nút còn lại vào trình đơn "Khác" */
  let popMenu = null;
  S.closeMenu = () => { if (popMenu) { const { box, home } = popMenu; [...box.children].forEach((c) => home.appendChild(c)); box.remove(); popMenu.btn.setAttribute('aria-expanded', 'false'); popMenu = null; } };
  S.enhance = function () {
    popMenu && popMenu.box.remove(); popMenu = null;
    { const ks = document.querySelector('.a-view > .kpi-slot'), ph = document.querySelector('.a-view > .ph'); if (ks && ph) ph.after(ks); }
    // Cột Thao tác: gắn biểu tượng theo tên thao tác; từ 3 thao tác trở lên thì giữ thao tác đầu, phần còn lại vào trình đơn ba chấm (thao tác nguy hiểm xếp cuối, có vạch ngăn)
    const AI = { eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', open: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>', del: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>', stop: '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>', redo: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>', dot: '<circle cx="12" cy="12" r="2.5"/>' };
    const icOf = (t) => (/^(Xem|Chi tiết)/.test(t) ? 'eye' : /^(Mở tuyển|Mở lại|Mở khóa)/.test(t) ? 'ok' : /^Mở/.test(t) ? 'open' : /^(Sửa|Xếp lại|Đổi|Cập nhật)/.test(t) ? 'edit' : /^Xóa|^Bỏ/.test(t) ? 'del' : /^(Ngừng|Hủy|Từ chối|Thu hồi|Đóng|Lưu trữ)/.test(t) ? 'stop' : /^Khóa/.test(t) ? 'lock' : /^(Duyệt|Xác nhận|Áp dụng|Chốt|Hoàn thành|Kích hoạt|Giữ)/.test(t) ? 'ok' : /^Nhân bản|^Sao chép/.test(t) ? 'copy' : /^Vai trò|^Phân công|^Giao/.test(t) ? 'user' : /^(Thanh toán|Thu|Hoàn tiền)/.test(t) ? 'money' : /^(Tải lại|Gửi lại|Chạy lại|Đặt lại)/.test(t) ? 'redo' : 'dot');
    const svg = (k) => `<svg class="ai" viewBox="0 0 24 24" aria-hidden="true">${AI[k]}</svg>`;
    document.querySelectorAll('.admin .tbl .acts').forEach((a) => { if (a.dataset.g) return; a.dataset.g = 1; const ks = [...a.children].filter((k) => k.matches('button,a'));
      ks.forEach((k) => { const t = k.textContent.trim(), ic = icOf(t); if (!k.querySelector('.ai')) k.insertAdjacentHTML('afterbegin', svg(ic)); if (ic === 'del' || ic === 'stop' || ic === 'lock') k.classList.add('is-d'); });
      if (ks.length < 3) return; const rest = ks.slice(1), home = document.createElement('div'); home.className = 'more-home'; home.hidden = true;
      rest.filter((k) => !k.classList.contains('is-d') && !k.classList.contains('btn-d')).concat(rest.filter((k) => k.classList.contains('is-d') || k.classList.contains('btn-d'))).forEach((k) => home.appendChild(k));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm more-b'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); const names = rest.map((k) => k.textContent.trim()).join(', '); b.title = 'Thao tác khác: ' + names; b.setAttribute('aria-label', 'Thao tác khác: ' + names);
      b.innerHTML = '<svg class="ai" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg><span class="more-n">' + rest.length + '</span>'; a.appendChild(b); a.appendChild(home); });
  };
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest('.more-b');
    if (!b) { if (popMenu && !ev.target.closest('.pop-menu')) S.closeMenu(); else if (popMenu) setTimeout(S.closeMenu, 0); return; }
    ev.preventDefault(); const was = popMenu && popMenu.btn === b; S.closeMenu(); if (was) return;
    const home = b.parentElement.querySelector('.more-home'), box = document.createElement('div'); box.className = 'pop-menu'; box.setAttribute('role', 'menu'); [...home.children].forEach((c) => { c.setAttribute('role', 'menuitem'); box.appendChild(c); });
    document.body.appendChild(box); const r = b.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight; box.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + 'px'; box.style.top = (r.bottom + h + 8 > window.innerHeight ? r.top - h - 4 : r.bottom + 4) + 'px';
    b.setAttribute('aria-expanded', 'true'); popMenu = { box, home, btn: b }; const f = box.querySelector('button,a'); f && f.focus();
  }, true);
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && popMenu) { const b = popMenu.btn; S.closeMenu(); b.focus(); }
    if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'k' || ev.key === 'K')) { const f = document.getElementById('a-find'); if (f) { ev.preventDefault(); const ad = document.querySelector('.admin'); ad && ad.classList.add('peek'); f.focus(); f.select(); } }
    if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'b' || ev.key === 'B')) { const bg = document.querySelector('.a-burger'); if (bg) { ev.preventDefault(); bg.click(); } }
  });
  document.addEventListener('focusout', (ev) => { if (ev.target && ev.target.id === 'a-find') { const ad = document.querySelector('.admin'); ad && setTimeout(() => ad.classList.remove('peek'), 200); } });
  window.addEventListener('scroll', () => S.closeMenu(), true);
  S.C = (fn) => { const k = ++hid; H[k] = fn; return `data-c="${k}"`; };
  S.Sb = (fn) => { const k = ++hid; H[k] = fn; return `data-s="${k}"`; };

  /* ---------- Thông báo nổi, hộp thoại ---------- */
  S.toast = function (msg, kind) { const d = document.createElement('div'); d.className = 'toast ' + (kind || 'ok'); d.textContent = msg; document.getElementById('toasts').appendChild(d); setTimeout(() => d.remove(), 4200); };
  S.modal = function (o) {
    const w = document.createElement('div'); w.className = 'modal-bg';
    const close = () => { w.remove(); o.onClose && o.onClose(); };
    w.innerHTML = `<div class="modal ${o.size || ''}" role="dialog" aria-modal="true"><div class="modal-h"><h3>${S.e(o.title || '')}</h3><button class="x" aria-label="Đóng">×</button></div><div class="modal-b">${o.body || ''}</div><div class="modal-f"></div></div>`;
    w.querySelector('.x').onclick = close;
    const f = w.querySelector('.modal-f');
    (o.btns || [{ l: 'Đóng' }]).forEach((b) => { const bt = document.createElement('button'); bt.className = 'btn ' + (b.c || ''); bt.textContent = b.l; bt.onclick = () => S.runAct(async () => { const r = b.f ? await b.f(w) : undefined; if (r !== false) close(); }); f.appendChild(bt); });
    document.getElementById('modals').appendChild(w); w.close = close;
    const first = w.querySelector('input,select,textarea'); first && first.focus();
    return w;
  };
  S.closeModals = () => document.querySelectorAll('.modal-bg').forEach((m) => m.remove());
  S.alertErr = function (err) {
    S.modal({ title: 'Không thực hiện được', size: 'sm', body: `<div class="msg bad"><b>${S.e(err.message)}</b></div>${err.fix ? `<p class="hint"><b>Hướng xử lý:</b> ${S.e(err.fix)}</p>` : ''}`,
      btns: [...(err.acts || []).map((a) => ({ l: a.l, c: 'btn-p', f: a.f })), { l: 'Đóng' }] });
  };
  S.confirm = (title, body, okLabel, cls) => new Promise((res) => { S.modal({ title, size: 'sm', body: `<p>${body}</p>`, onClose: () => res(false), btns: [{ l: 'Không', f: () => { res(false); } }, { l: okLabel || 'Đồng ý', c: cls || 'btn-p', f: () => { res(true); } }] }); });
  S.info = (title, body) => S.modal({ title, body });

  /* ---------- Biểu mẫu sinh từ định nghĩa trường ---------- */
  S.opts = function (f) {
    if (f.o) return f.o.map((x) => (typeof x === 'object' ? x : { v: x, l: x }));
    if (f.fk) { const rows = f.rows ? f.rows() : S.q(`SELECT * FROM "${f.fk}"${f.w ? ' WHERE ' + f.w : ''} ORDER BY id DESC LIMIT 500`); return rows.map((r) => ({ v: r.id, l: S.lbl(f.fk, r.id) })); }
    return [];
  };
  // Tách nhóm nghìn bằng dấu chấm: 1234567 -> 1.234.567
  S.grp = (v) => { const t = String(v == null ? '' : v).replace(/[^\d]/g, '').replace(/^0+(?=\d)/, ''); return t.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  document.addEventListener('input', (ev) => { const el = ev.target; if (!el || !el.dataset || !el.dataset.money) return; const pos = el.selectionStart, sau = el.value.slice(pos || 0).replace(/[^\d]/g, '').length, t = S.grp(el.value); el.value = t;
    let i = t.length, n = 0; while (i > 0 && n < sau) { i--; if (/\d/.test(t[i])) n++; } try { el.setSelectionRange(i, i); } catch (err) { /* trình duyệt không hỗ trợ */ } });
  S.field = function (f, v) {
    const id = 'f_' + f.n, req = f.r ? ' required' : '', ro = f.ro ? ' disabled' : '';
    v = v == null ? (f.def != null ? f.def : '') : v;
    let inp;
    if (f.t === 'sel' || f.t === 'fk') inp = `<select id="${id}" name="${f.n}"${req}${ro}><option value="">${f.r ? 'Chọn' : '(không)'}</option>${S.opts(f).map((o) => `<option value="${S.e(o.v)}"${String(o.v) === String(v) ? ' selected' : ''}>${S.e(o.l)}</option>`).join('')}</select>`;
    else if (f.t === 'bool') inp = `<label class="chk"><input type="checkbox" id="${id}" name="${f.n}"${+v ? ' checked' : ''}${ro}> <span>Có</span></label>`;
    else if (f.t === 'area' || f.t === 'json') inp = `<textarea id="${id}" name="${f.n}" rows="${f.rows_ || 3}"${req}${ro}>${S.e(typeof v === 'object' ? JSON.stringify(v) : v)}</textarea>`;
    else if (f.t === 'img') inp = `<div class="imgf"><input type="hidden" name="${f.n}" value="${S.e(v)}"><div class="imgf-p">${v ? `<img src="${S.e(v)}" alt="">` : '<span class="mu">Chưa có ảnh: đang dùng hình minh họa</span>'}</div><input type="file" id="${id}" accept="image/*" data-img="1"${ro}><button type="button" class="btn sm" data-img-x="1">Bỏ ảnh</button></div>`;
    else if (f.t === 'file') inp = `<input type="file" id="${id}" name="${f.n}" data-file="1"${ro}>${v ? `<small class="hint">Đã có tệp: ${S.e(String(v).slice(0, 40))}</small>` : ''}`;
    else if (f.t === 'money') inp = `<div class="money"><input type="text" inputmode="numeric" autocomplete="off" id="${id}" name="${f.n}" data-money="1" maxlength="19" value="${v === '' || v == null ? '' : S.e(S.grp(v))}"${req}${ro} placeholder="${S.e(f.ph || '0')}"><span>đ</span></div>`;
    else { const ty = { date: 'date', datetime: 'datetime-local', time: 'time', int: 'number', money: 'number', num: 'number', pass: 'password', tel: 'tel' }[f.t] || 'text'; const vv = f.t === 'datetime' && v ? String(v).slice(0, 16).replace(' ', 'T') : v; inp = `<input type="${ty}" id="${id}" name="${f.n}" value="${S.e(vv)}"${req}${ro}${f.t === 'num' ? ' step="any"' : ''}${f.ph ? ` placeholder="${S.e(f.ph)}"` : ''}${f.t === 'pass' ? ' autocomplete="new-password"' : ''}>`; }
    return `<div class="fld${f.w2 ? ' w2' : ''}"><label for="${id}">${S.e(f.l)}${f.r ? ' <i class="req">*</i>' : ''}</label>${inp}${f.h ? `<small class="hint">${S.e(f.h)}</small>` : ''}</div>`;
  };
  S.formHtml = (fields, vals) => `<div class="form">${fields.map((f) => S.field(f, (vals || {})[f.n])).join('')}</div>`;
  S.readForm = function (root, fields) {
    const o = {};
    for (const f of fields) {
      if (f.ro) continue; const el = root.querySelector(`[name="${f.n}"]`); if (!el) continue;
      let v;
      if (f.t === 'bool') v = el.checked ? 1 : 0;
      else if (f.t === 'file') { if (el.files && el.files[0]) v = el.files[0].name; else continue; }
      else { v = el.value.trim(); if (f.t === 'datetime' && v) v = v.replace('T', ' ') + (v.length === 16 ? ':00' : ''); if (f.t === 'money') v = v.replace(/[^\d-]/g, ''); if (['int', 'money', 'num', 'fk'].includes(f.t)) v = v === '' ? null : +v; if (v === '') v = null; }
      if (f.r && (v == null || v === '')) S.fail(`Vui lòng nhập ${f.l}.`, 'Trường có dấu * là bắt buộc.');
      o[f.n] = v;
    }
    return o;
  };
  S.formModal = function (title, fields, vals, onSave, o) {
    o = o || {};
    return S.modal({ title, size: o.size, body: (o.top || '') + S.formHtml(fields, vals) + (o.bottom || ''), btns: [{ l: 'Hủy' }, { l: o.ok || 'Lưu', c: 'btn-p', f: async (w) => { const v = S.readForm(w, fields); await onSave(v, w); } }] });
  };

  /* ---------- Nhãn trạng thái có màu kèm chữ ---------- */
  S.badge = function (s) {
    if (s == null || s === '') return '';
    const t = String(s); let c = 'g';
    if (/^(Đã thanh toán$|Đạt|Hoàn thành|Sẵn sàng|Đang áp dụng|Hoạt động|Khớp|Đã xác nhận|Có mặt|Đã chốt$|Đã phát hành|Đã chi|Hiệu lực|Đang hoạt động|Đang dùng|Đang làm|Đang dạy|Hợp lệ|Đã duyệt|Đã trả|Đã gửi|Đã hoàn thành|Đã kết thúc|Đã giải trình|Đã thu bổ sung|Mở tuyển sinh|Đủ điều kiện thi|Đã nộp bài|Đã đăng ký|Đã xác minh|Đã chốt kết quả)/.test(t)) c = 'ok';
    else if (/^(Chờ|Đang|Dự kiến|Trả trễ|Lệch giờ|Nháp|Đã thanh toán một phần|Cần xếp lại|Bảo lưu|Đã lên lịch|Mới|Đã chốt có chênh lệch|Đã hoàn một phần|Đóng tuyển sinh|Chưa xử lý|Thiếu dữ liệu|Vắng có phép)/.test(t)) c = 'wa';
    else if (/^(Hết hạn|Đã hủy|Không|Vắng|Từ chối|Lỗi|Đã khóa|Vi phạm|Đình chỉ|Tạm ngưng|Phát hành lỗi|Thôi học|Gián đoạn|Đã thu hồi|Ngừng|Đã nghỉ|Đã hoàn toàn bộ)/.test(t)) c = 'bad';
    return `<span class="badge ${c}">${S.e(t)}</span>`;
  };

  /* ---------- Định tuyến theo hash ---------- */
  const routes = []; S._routes = routes;
  S.route = (pat, fn, o) => { const keys = []; const re = new RegExp('^' + pat.replace(/:[a-z_]+/gi, (m) => { keys.push(m.slice(1)); return '([^/]+)'; }) + '/?$'); routes.push({ re, keys, fn, o: o || {}, pat }); };
  S.go = (path) => { if (location.hash === '#' + path) S.render(); else location.hash = path; };
  S.href = (path) => `href="#${path}"`;
  S.parse = function () { let hsh = location.hash.slice(1) || '/'; const i = hsh.indexOf('?'); const q = {}; if (i >= 0) { new URLSearchParams(hsh.slice(i + 1)).forEach((v, k) => (q[k] = v)); hsh = hsh.slice(0, i); } return { path: hsh, q }; };
  let lastPath = null;
  S.st = {};
  S.render = function () {
    S.clearLbl(); S.loadUser(); S.tick && S.asSys(S.tick);
    const { path, q } = S.parse();
    if (path !== lastPath) { S.st = {}; lastPath = path; window.scrollTo(0, 0); H = {}; }
    let m = null, r = null; for (const x of routes) { const mm = path.match(x.re); if (mm && (!r || x.keys.length < r.keys.length)) { m = mm; r = x; } }
    const ctx = { path, q, p: {} };
    if (m) r.keys.forEach((k, i) => (ctx.p[k] = decodeURIComponent(m[i + 1])));
    let html;
    try { html = S.shell(ctx, m ? r : null); }
    catch (err) { if (err && err.biz) html = S.shell(ctx, { fn: () => `<div class="card"><div class="msg bad"><b>${S.e(err.message)}</b></div><p class="hint">${S.e(err.fix || '')}</p></div>`, o: {} }); else { console.error(err); html = `<pre class="card">Lỗi hiển thị: ${S.e(err.stack || err)}</pre>`; } }
    const sd0 = document.querySelector('.a-side nav'), sdTop = sd0 ? sd0.scrollTop : 0;
    document.getElementById('root').innerHTML = html;
    const sd1 = document.querySelector('.a-side nav'); if (sd1 && sdTop) sd1.scrollTop = sdTop;
    S.enhance && S.enhance();
    if (S.dirty) S.commit();
    S.afterRender && S.afterRender(ctx);
  };
  /* Làm mới khi cửa sổ khác thay đổi dữ liệu: không làm mất nội dung đang nhập */
  S.softRender = function () {
    const ae = document.activeElement; const typing = ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) && ae.type !== 'checkbox';
    if (document.querySelector('.modal-bg') || typing) { const b = document.getElementById('stale'); if (b) b.hidden = false; return; }
    S.render();
  };
  window.addEventListener('hashchange', () => { S.closeModals(); S.render(); });

  /* ---------- Xuất/nhập Excel (SheetJS) ---------- */
  S.xlsxOut = function (name, sheets) { const wb = XLSX.utils.book_new(); for (const k in sheets) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sheets[k]), k.slice(0, 31)); XLSX.writeFile(wb, name); };
  S.xlsxIn = async function (file) { const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }); const ws = wb.Sheets[wb.SheetNames[0]]; return XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false }); };

  /* ---------- Mã QR ---------- */
  S.qr = function (text, size) { try { const q = qrcode(0, 'M'); q.addData(String(text)); q.make(); return q.createSvgTag({ cellSize: size || 4, margin: 2, scalable: true }); } catch (e) { return '<div class="msg bad">Không tạo được mã QR</div>'; } };
  S.icon = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
})();
