/* ui.js - Thành phần giao diện dùng chung: tiêu đề trang, thẻ số liệu, bảng, màn hình CRUD sinh từ từ điển dữ liệu,
   nhập dữ liệu hàng loạt từ tệp Excel (Quy trình 25). */
(function () {
  'use strict';
  const e = S.e, SC = S.schema;
  S.F = (t, n) => SC[t].f.find((f) => f.n === n);
  S.page = (title, sub, btns, body) => `<div class="ph"><div><h1>${e(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="ph-b">${btns || ''}</div></div>${body || ''}`;
  S.btn = (l, fn, c, attr) => `<button class="btn ${c || ''}" ${S.A(fn)} ${attr || ''}>${e(l)}</button>`;
  S.link = (l, path, c) => `<a class="${c || ''}" ${S.href(path)}>${e(l)}</a>`;
  // Giải thích của câu hỏi: bỏ qua nội dung chỉ lặp lại đáp án đúng
  // Thanh tiến độ kèm phần trăm: bề rộng cố định để các dòng thẳng hàng
  S.prog = (v) => { v = Math.max(0, Math.min(100, Math.round(+v || 0))); return `<span class="pg"><span class="prog"><i style="width:${v}%"></i></span><b>${v}%</b></span>`; };
  S.gtTxt = (t) => { t = String(t || '').trim(); return !t || /^Đáp án đúng\s*:/i.test(t) ? '' : t; };
  S.gt = (t) => (S.gtTxt(t) ? `<p class="mu"><b>Giải thích:</b> ${e(S.gtTxt(t))}</p>` : '');
  S.statsOld = (arr) => `<div class="stats">${arr.map((s) => `<${s.link ? `a ${S.href(s.link)}` : 'div'} class="stat ${s.c || ''}"><span class="stat-l">${e(s.l)}</span><b class="stat-v">${s.v}</b>${s.h ? `<small>${e(s.h)}</small>` : ''}</${s.link ? 'a' : 'div'}>`).join('')}</div>`;
  S.stats = (arr) => (S.kpi ? S.kpi(arr.filter((x) => x).map((x) => ({ l: x.l, v: x.v, h: x.h, link: x.link, tone: x.c === 'ok' ? 'green' : x.c === 'bad' ? 'red' : x.c === 'wa' ? 'orange' : 'teal', ic: x.c === 'ok' ? 'check' : x.c === 'bad' ? 'clip' : x.c === 'wa' ? 'clock' : 'bag' }))) : S.statsOld(arr));
  S.tbl = (heads, rows, o) => { o = o || {}; return rows.length ? `<div class="tw"><table class="tbl ${o.c || ''}"><thead><tr>${heads.map((h) => `<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => { const s = c == null ? '' : String(c), tx = s.indexOf('<') < 0 ? s : s.replace(/<[^>]*>/g, ''); return `<td${tx.length > 64 ? ' class="w w2"' : tx.length > 24 && !(tx.length < 48 && /\d{2}\/\d{2}\/\d{4}/.test(tx)) ? ' class="w"' : /^-?[\d.,]+(\u00a0đ|\s?%)$/.test(tx.trim()) ? ' class="n"' : ''}>${s}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>` : `<div class="empty">${e(o.empty || 'Chưa có dữ liệu.')}</div>`; };
  S.kv = (pairs) => `<dl class="kv">${pairs.filter((p) => p).map((p) => `<div><dt>${e(p[0])}</dt><dd>${p[1] == null || p[1] === '' ? '<span class="nil">Chưa có</span>' : p[1]}</dd></div>`).join('')}</dl>`;
  S.msg = (kind, html) => `<div class="msg ${kind}">${html}</div>`;
  S.tabs = (items, cur, onPick) => `<div class="tabs" role="tablist">${items.map((t) => `<button role="tab" class="tab${t.k === cur ? ' on' : ''}" aria-selected="${t.k === cur}" ${S.A(() => { onPick(t.k); S.render(); })}>${e(t.l)}${t.n != null ? ` <span class="cnt">${t.n}</span>` : ''}</button>`).join('')}</div>`;
  S.sim = (html) => `<div class="simbox"><span class="simtag">Mô phỏng</span>${html}</div>`;
  S.card = (title, body, btns) => `<section class="card">${title ? `<div class="card-h"><h2>${e(title)}</h2><div>${btns || ''}</div></div>` : ''}${body}</section>`;
  /* Hiển thị giá trị một trường theo kiểu dữ liệu */
  S.show = function (f, v, row) {
    if (v == null || v === '') return '';
    if (f.n === 'so_dinh_danh') return e(S.can('hv.dinh_danh') ? v : S.mask(v));
    if (f.t === 'img') return `<img class="thumb" src="${e(v)}" alt="">`;
    if (f.t === 'fk') return e(S.lbl(f.fk, v));
    if (f.t === 'bool') return +v ? 'Có' : 'Không';
    if (f.t === 'money') return `<span class="num">${S.vnd(v)}</span>`;
    if (f.t === 'date') return S.fd(v);
    if (f.t === 'datetime') return S.fdt(v);
    if (f.t === 'sel' && /trang_thai|ket_qua|tinh_trang/.test(f.n)) return S.badge(v);
    if (f.t === 'json') { try { const o = JSON.parse(v); return e(Array.isArray(o) ? o.map((x, i) => 'ABCD'[i] + '. ' + x).join(' | ') : JSON.stringify(o)); } catch (x) { return e(v); } }
    const s = String(v); return e(s.length > 90 ? s.slice(0, 90) + '…' : s);
  };
  S.fieldsOf = (t, names) => (names ? names.map((n) => (typeof n === 'string' ? S.F(t, n) : n)) : SC[t].f.filter((f) => !f.hide));

  /* ---------- Màn hình danh sách + Thêm - Sửa - Xóa - Xem ---------- */
  S.crud = function (cfg) {
    const t = cfg.t, def = SC[t], key = 'crud_' + (cfg.key || t), st = (S.st[key] = S.st[key] || { q: '', f: (() => { const o = {}, qq = S.parse().q; (cfg.filters || []).forEach((n) => { if (qq['f_' + n] != null) o[n] = qq['f_' + n]; }); return o; })(), p: 1 });
    const can = cfg.can || {}, cols = (cfg.cols || def.f.filter((f) => !f.hide).slice(0, 7).map((f) => f.n)).map((c) => (typeof c === 'string' ? S.F(t, c) : c));
    const fields = () => S.fieldsOf(t, cfg.fields).map((f) => Object.assign({}, f, (cfg.fx || {})[f.n] || {}));
    const where = [], params = [];
    if (cfg.where) { where.push('(' + cfg.where + ')'); params.push(...(cfg.params || [])); }
    (cfg.filters || []).forEach((n) => { if (st.f[n] != null && st.f[n] !== '') { where.push(`"${n}"=?`); params.push(st.f[n]); } });
    if (st.q && cfg.search) { where.push('(' + cfg.search.map((s) => (s.includes('(') ? s : `"${s}"`) + ' LIKE ?').join(' OR ') + ')'); cfg.search.forEach(() => params.push('%' + st.q + '%')); }
    const w = where.length ? ' WHERE ' + where.join(' AND ') : '', total = S.val(`SELECT COUNT(*) c FROM "${t}"${w}`, params), per = cfg.per || 15, pages = Math.max(1, Math.ceil(total / per));
    if (st.p > pages) st.p = pages;
    const rows = S.q(`SELECT * FROM "${t}"${w} ORDER BY ${cfg.order || 'id DESC'} LIMIT ${per} OFFSET ${(st.p - 1) * per}`, params);
    const openForm = (row) => {
      const fs = fields().filter((f) => !(row && f.addOnly)), vals = Object.assign({}, cfg.defaults ? (typeof cfg.defaults === 'function' ? cfg.defaults() : cfg.defaults) : {}, row || {});
      S.formModal((row ? 'Sửa ' : 'Thêm ') + (cfg.one || def.l).toLowerCase(), fs, vals, async (v) => {
        fs.filter((f) => f.u && v[f.n] != null).forEach((f) => { if (S.val(`SELECT 1 FROM "${t}" WHERE "${f.n}"=? AND id<>?`, [v[f.n], row ? row.id : 0])) S.fail(cfg.dupMsg ? cfg.dupMsg(f, v) : `${f.l} ${v[f.n]} đã có trong hệ thống.`, 'Giá trị này phải duy nhất. Mở bản ghi đã có để dùng lại, hoặc nhập giá trị khác.'); });
        if (cfg.before) await cfg.before(v, row);
        let id;
        if (cfg.save) id = await cfg.save(v, row ? row.id : null, row); else if (row) { S.upd(t, row.id, v); id = row.id; } else id = S.ins(t, v);
        if (cfg.after) await cfg.after(id, v, row);
        S.toast(row ? 'Đã lưu thay đổi.' : 'Đã thêm mới.');
      }, { size: fs.length > 6 ? 'lg' : '', top: cfg.formTop ? cfg.formTop(row) : '' });
    };
    const view = (row) => S.modal({ title: (cfg.one || def.l) + ' - chi tiết', size: 'lg', body: S.kv(def.f.filter((f) => !f.hide).map((f) => [f.l, S.show(f, row[f.n], row)]).concat([['Người tạo', e(row.nguoi_tao ? S.lbl('tai_khoan', row.nguoi_tao) : 'Hệ thống')], ['Thời điểm tạo', S.fdt(row.tao_luc)], ['Người sửa', e(row.nguoi_sua ? S.lbl('tai_khoan', row.nguoi_sua) : '')], ['Thời điểm sửa', S.fdt(row.sua_luc)]])) + (cfg.viewExtra ? cfg.viewExtra(row) : '') });
    const remove = async (row) => {
      const d = cfg.del; if (!d) return;
      if (d.soft) {
        if (!(await S.confirm('Ngừng sử dụng', `Hệ thống không xóa dữ liệu nghiệp vụ. Bản ghi sẽ chuyển sang <b>${e(d.v)}</b> và giữ nguyên lịch sử. Tiếp tục?`, 'Ngừng sử dụng', 'btn-d'))) return false;
        if (cfg.beforeDel) await cfg.beforeDel(row);
        S.upd(t, row.id, { [d.f]: d.v }, 'Ngừng sử dụng'); S.toast('Đã chuyển sang ' + d.v + '.');
      } else {
        const r = S.refs(t, row.id); if (r.n) S.fail('Dữ liệu này đã được sử dụng nên không xóa được.', `Đang được dùng ở: ${r.where.join(', ')}. Không xóa dữ liệu nghiệp vụ; hãy dùng trạng thái Ngừng sử dụng nếu có.`);
        if (cfg.beforeDel) await cfg.beforeDel(row);
        if (!(await S.confirm('Xóa', 'Bản ghi này chưa từng được sử dụng. Xóa hẳn? Thao tác được ghi vào nhật ký.', 'Xóa', 'btn-d'))) return false;
        S.del(t, row.id); S.toast('Đã xóa.');
      }
    };
    const fhtml = (cfg.filters || []).map((n) => { const f = S.F(t, n) || (cfg.fx || {})[n]; return `<select aria-label="${e(f.l)}" ${S.C((ev) => { st.f[n] = ev.target.value; st.p = 1; S.render(); })}><option value="">${e(f.l)}: tất cả</option>${S.opts(f).map((o) => `<option value="${e(o.v)}"${String(st.f[n]) === String(o.v) ? ' selected' : ''}>${e(o.l)}</option>`).join('')}</select>`; }).join('');
    const tb = `<div class="bar">${cfg.search ? `<form class="srch" ${S.Sb((ev, el) => { st.q = el.querySelector('input').value.trim(); st.p = 1; S.render(); })}><input type="search" placeholder="${e(cfg.ph || 'Tìm kiếm')}" value="${e(st.q)}" aria-label="Tìm kiếm"><button class="btn">Tìm</button></form>` : ''}${fhtml}<span class="grow"></span><span class="mu">${S.num(total)} dòng</span>
      ${cfg.noExport ? '' : S.btn('Xuất Excel', () => { const all = S.q(`SELECT * FROM "${t}"${w} ORDER BY ${cfg.order || 'id DESC'}`, params); S.xlsxOut(`${def.l}_${S.day()}.xlsx`, { 'Dữ liệu': [cols.map((c) => c.l)].concat(all.map((r) => cols.map((c) => (c.v ? String(c.v(r)).replace(/<[^>]+>/g, '') : c.t === 'fk' ? S.lbl(c.fk, r[c.n]) : c.t === 'bool' ? (+r[c.n] ? 'Có' : 'Không') : c.n === 'so_dinh_danh' && !S.can('hv.dinh_danh') ? S.mask(r[c.n]) : r[c.n])))) }); return false; })}
      ${cfg.imp && can.add ? S.btn('Nhập từ Excel', () => { S.importer(cfg.imp); return false; }) : ''}${(cfg.top || []).map((b) => S.btn(b.l, b.f, b.c)).join('')}${can.add ? S.btn('Thêm', () => { openForm(null); return false; }, 'btn-p') : ''}</div>`;
    const body = S.tbl(cols.map((c) => c.l).concat(['Thao tác']), rows.map((r) => cols.map((c) => (c.v ? c.v(r) : S.show(c, r[c.n], r))).concat([`<div class="acts">${cfg.rowLink ? `<a class="btn sm" ${S.href(cfg.rowLink(r))}>Mở</a>` : S.btn('Xem', () => { view(r); return false; }, 'sm')}${can.edit && (!cfg.editable || cfg.editable(r)) ? S.btn('Sửa', () => { openForm(r); return false; }, 'sm') : ''}${(cfg.acts ? cfg.acts(r) : []).filter((a) => a).map((a) => S.btn(a.l, a.f, 'sm ' + (a.c || ''))).join('')}${can.del && cfg.del && (!cfg.deletable || cfg.deletable(r)) ? S.btn(cfg.del.soft ? 'Ngừng' : 'Xóa', () => remove(r), 'sm btn-d') : ''}</div>`])), { empty: cfg.empty });
    const pg = pages > 1 ? `<div class="pg">${S.btn('Trước', () => { st.p = Math.max(1, st.p - 1); S.render(); }, 'sm', st.p <= 1 ? 'disabled' : '')}<span>Trang ${st.p}/${pages}</span>${S.btn('Sau', () => { st.p = Math.min(pages, st.p + 1); S.render(); }, 'sm', st.p >= pages ? 'disabled' : '')}</div>` : '';
    const kby = cfg.kpiBy || 'trang_thai', kf = (cfg.filters || []).includes(kby), kp = cfg.noKpi || (cfg.bare && !cfg.kpi) || !S.kpiStatus ? '' : S.kpiStatus(t, { where: cfg.where, params: cfg.params, by: kby, label: cfg.title || def.l, cur: kf ? st.f[kby] || '' : '', on: kf ? (v) => { st.f[kby] = v; st.p = 1; S.render(); } : null, extra: cfg.kpi ? cfg.kpi() : null });
    return (cfg.bare ? '' : S.page(cfg.title || def.l, cfg.sub == null ? e(def.d) : cfg.sub)) + (cfg.note ? S.msg('info', cfg.note) : '') + kp + `<section class="card">${tb}${body}${pg}</section>`;
  };

  /* ---------- Nhập dữ liệu hàng loạt từ tệp Excel (Quy trình 25) ---------- */
  S.importer = function (c) { // c: {title, file, cols:[{h, r, eg, ok:[..]}], row(obj, i) -> {key} | throw, save(obj) -> 'new'|'merge', guide}
    const st = { rows: null };
    const tpl = () => S.xlsxOut(`Mẫu nhập ${c.title}.xlsx`, { 'Dữ liệu': [c.cols.map((x) => x.h), c.cols.map((x) => x.eg || '')], 'Hướng dẫn': [['Cột', 'Bắt buộc', 'Ghi chú']].concat(c.cols.map((x) => [x.h, x.r ? 'Có' : 'Không', x.note || ''])).concat([[], [c.guide || 'Điền dữ liệu từ dòng 2 của trang Dữ liệu. Không đổi tên cột, không đổi thứ tự cột.']]), 'Danh mục giá trị hợp lệ': [['Cột', 'Giá trị hợp lệ']].concat(c.cols.filter((x) => x.ok).flatMap((x) => (typeof x.ok === 'function' ? x.ok() : x.ok).map((v) => [x.h, v]))) });
    const m = S.modal({ title: 'Nhập ' + c.title + ' từ tệp Excel', size: 'lg', body: `<ol class="steps"><li>Bấm <b>Tải tệp mẫu</b>: tệp có trang Hướng dẫn và trang Danh mục giá trị hợp lệ.</li><li>Điền dữ liệu vào tệp mẫu, bấm <b>Chọn tệp</b> để tải lên.</li><li>Xem trước số dòng hợp lệ, số dòng lỗi kèm lý do.</li><li>Bấm <b>Nhập các dòng hợp lệ</b>; hệ thống trả tệp chỉ gồm dòng lỗi kèm cột Lý do.</li></ol><div class="bar"><button class="btn" id="imp-tpl">Tải tệp mẫu</button><input type="file" id="imp-file" accept=".xlsx,.xls,.csv" aria-label="Chọn tệp"></div><div id="imp-out"></div>`,
      btns: [{ l: 'Đóng' }, { l: 'Nhập các dòng hợp lệ', c: 'btn-p', f: () => { if (!st.rows) S.fail('Chưa chọn tệp.', 'Bấm Chọn tệp để tải lên.'); const ok = st.rows.filter((r) => !r.err), bad = st.rows.filter((r) => r.err); let moi = 0, ghep = 0; ok.forEach((r) => { try { (c.save(r.o) === 'merge' ? ghep++ : moi++); } catch (x) { r.err = x.message; bad.push(r); } }); S.audit(c.title, 0, 'Nhập từ tệp Excel', null, { them_moi: moi, ghep_vao_ban_ghi_da_co: ghep, dong_loi: bad.length }); if (bad.length) S.xlsxOut(`Dòng lỗi ${c.title}.xlsx`, { 'Dòng lỗi': [c.cols.map((x) => x.h).concat(['Lý do'])].concat(bad.map((r) => r.raw.concat([r.err]))) }); S.toast(`Đã nhập ${moi + ghep} dòng${ghep ? ` (ghép ${ghep} dòng vào bản ghi đã có)` : ''}.${bad.length ? ` Có ${bad.length} dòng lỗi, tải tệp lỗi để xem lý do.` : ''}`, bad.length ? 'wa' : 'ok'); S.render(); } }] });
    m.querySelector('#imp-tpl').onclick = tpl;
    m.querySelector('#imp-file').onchange = async (ev) => {
      const out = m.querySelector('#imp-out'); st.rows = null;
      try {
        const aoa = await S.xlsxIn(ev.target.files[0]), head = (aoa[0] || []).map((x) => String(x).trim());
        const miss = c.cols.find((x, i) => head[i] !== x.h);
        if (miss) { out.innerHTML = S.msg('bad', `<b>Tệp không đúng mẫu. Thiếu cột ${e(miss.h)}.</b><br>Tên cột hoặc thứ tự cột khác tệp mẫu. Bấm Tải tệp mẫu để lấy lại mẫu.`); return; }
        const seen = {}; st.rows = aoa.slice(1).filter((r) => r.some((x) => String(x).trim() !== '')).map((raw, i) => { const o = {}; let err = null; c.cols.forEach((x, j) => { o[x.k] = String(raw[j] == null ? '' : raw[j]).trim(); if (x.r && !o[x.k] && !err) err = `Thiếu ${x.h}`; if (x.ok && o[x.k] && !err) { const oks = typeof x.ok === 'function' ? x.ok() : x.ok; if (!oks.includes(o[x.k])) err = `${x.h} không hợp lệ: ${o[x.k]}`; } }); if (!err) try { const k = c.row(o, i); if (k != null) { if (seen[k]) err = 'Trùng dòng ' + seen[k] + ' trong tệp'; else seen[k] = i + 2; } } catch (x) { err = x.message; } return { raw: raw.map((x) => String(x)), o, err }; });
        const ok = st.rows.filter((r) => !r.err).length, bad = st.rows.length - ok;
        out.innerHTML = S.msg(bad ? 'wa' : 'ok', `<b>Xem trước:</b> ${ok} dòng hợp lệ, ${bad} dòng lỗi.`) + S.tbl(['Dòng'].concat(c.cols.map((x) => x.h)).concat(['Kết quả']), st.rows.slice(0, 50).map((r, i) => [i + 2].concat(r.raw.slice(0, c.cols.length).map(e)).concat([r.err ? `<span class="badge bad">${e(r.err)}</span>` : '<span class="badge ok">Hợp lệ</span>'])));
      } catch (x) { out.innerHTML = S.msg('bad', 'Không đọc được tệp: ' + e(x.message)); }
    };
  };
})();
