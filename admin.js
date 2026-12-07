/* ElSafeer store - admin panel (Arabic). */
(function () {
  const { esc, num, rpc, toast, resizeImage } = window.SFU;
  const { art, logoMark } = window.SFART;
  const money = (n) => num(n) + ' ج.م';
  const KEY = 'sf_admin_pass';
  const A = { root: null, cat: null, cats: null };
  const getPass = () => { try { return sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  async function call(act, p) {
    try { return await rpc('sf_admin', { pass: getPass(), act, p: p || {} }); }
    catch (e) { if (String(e.message).includes('bad_admin')) { try { sessionStorage.removeItem(KEY); } catch (x) {} location.hash = '#/admin'; } throw e; }
  }
  const ST_AR = { new: 'جديد', confirmed: 'اتأكد', preparing: 'جاري التجهيز', shipped: 'خرج للتوصيل', delivered: 'تم التسليم', cancelled: 'ملغي' };
  const PAY_AR = { cash: 'كاش', wallet: 'محافظ إلكترونية', instapay: 'إنستاباي' };
  const dt = (s) => { try { return new Date(s).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return ''; } };
  const pill = (s) => `<span class="pill p-${s}">${ST_AR[s] || s}</span>`;
  const NAV = [['dash', 'لوحة المتابعة'], ['products', 'المنتجات'], ['categories', 'الأقسام'], ['orders', 'الطلبات'], ['customers', 'العملاء'], ['offers', 'العروض والكوبونات'], ['inventory', 'المخزون'], ['reports', 'التقارير'], ['settings', 'الإعدادات']];
  const thumb = (p) => `<div class="thumb">${p.img ? `<img src="${p.img}" alt="">` : art(p.art_kind, p.art_color)}</div>`;


  /* ---------- mobile: tables become cards with a row menu ---------- */
  function kbRow(tr, heads) {
    if (tr.dataset.kb) return; tr.dataset.kb = '1';
    const cells = Array.from(tr.cells || []);
    let actCell = null;
    cells.forEach((td, j) => {
      const lab = (heads[j] || '').trim();
      if (lab) td.setAttribute('data-label', lab); else td.classList.add('nolab');
      if (td.querySelector('[data-edit],[data-del],a.btn,button.btn')) actCell = td;
    });
    const inp = tr.querySelector('input[data-id]');
    let menu = null;
    if (actCell) { actCell.classList.add('acts'); menu = actCell; }
    else if (tr.dataset.go || inp) {
      menu = document.createElement('div'); menu.className = 'rowmenu';
      const b = document.createElement('button'); b.type = 'button';
      b.textContent = tr.dataset.go ? 'فتح / تعديل' : 'فتح المنتج';
      b.onclick = (e) => { e.preventDefault(); location.hash = tr.dataset.go || ('#/admin/product/' + inp.dataset.id); };
      menu.appendChild(b); tr.appendChild(menu);
    }
    if (!menu) return;
    const kb = document.createElement('button'); kb.type = 'button'; kb.className = 'kb'; kb.setAttribute('aria-label', 'إجراءات'); kb.textContent = '⋮';
    kb.onclick = (e) => {
      e.preventDefault(); e.stopPropagation();
      const was = tr.classList.contains('menu-open');
      document.querySelectorAll('tr.menu-open').forEach((r) => r.classList.remove('menu-open'));
      if (!was) tr.classList.add('menu-open');
    };
    tr.appendChild(kb);
  }
  function decorateTables(root) {
    const scope = root || document;
    const tables = Array.from(scope.querySelectorAll('table.tb'));
    if (scope.matches && scope.matches('table.tb')) tables.unshift(scope);
    tables.forEach((t) => {
      const head = t.rows[0]; if (!head) return;
      const heads = Array.from(head.cells).map((c) => c.textContent.trim());
      if (head.querySelector('th')) head.classList.add('headrow');
      Array.from(t.rows).forEach((tr) => { if (!tr.classList.contains('headrow')) kbRow(tr, heads); });
    });
  }
  function shell(active, title, actions, body, badge) {
    A.root.innerHTML = `<div class="adm"><aside class="sb"><div class="brandrow" style="display:flex;align-items:center;gap:10px;padding:4px 8px 20px;color:#fff;font-family:'Noto Kufi Arabic';font-weight:700">${logoMark(36, true)} السفير · إدارة</div>
      ${NAV.map(([k, l]) => `<a href="#/admin/${k}" class="${active === k ? 'on' : ''}">${l}${k === 'orders' && badge ? `<span class="dot">${badge}</span>` : ''}</a>`).join('')}
      <a href="#/" style="margin-top:auto;color:#8FA3BD">← المتجر</a><a href="#/admin" data-logout style="color:#8FA3BD">تسجيل خروج</a></aside>
      <main class="mn"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><h1>${title}</h1><div style="display:flex;gap:10px;flex-wrap:wrap">${actions || ''}</div></div>${body}</main></div>`;
    decorateTables(A.root);
    const lo = A.root.querySelector('[data-logout]'); if (lo) lo.onclick = () => { try { sessionStorage.removeItem(KEY); } catch (e) {} };
  }
  const loading = (active, title) => shell(active, title, '', '<p class="muted" style="margin-top:20px">جاري التحميل…</p>');

  async function loginView() {
    let st; try { st = await rpc('sf_admin_state'); } catch (e) { A.root.innerHTML = '<div class="empty">تعذر الاتصال</div>'; return; }
    const setup = !st.configured;
    A.root.innerHTML = `<div style="background:#F2F1EC;min-height:100vh"><form class="card login"><div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">${logoMark(40)}<h2>${setup ? 'تعيين كلمة سر الإدارة' : 'دخول الإدارة'}</h2></div>
      <div class="fld">كلمة السر<input class="field" type="password" name="pw" autocomplete="${setup ? 'new-password' : 'current-password'}" placeholder="${setup ? '8 حروف على الأقل' : ''}" autofocus></div>
      ${setup ? `<div class="fld" style="margin-top:12px">تأكيد كلمة السر<input class="field" type="password" name="pw2" autocomplete="new-password"></div>` : ''}
      <button class="btn pri" style="width:100%;margin-top:16px">${setup ? 'حفظ ودخول' : 'دخول'}</button><p class="muted small" style="margin-top:12px;text-align:center"><a href="#/">← رجوع للمتجر</a></p></form></div>`;
    A.root.querySelector('form').onsubmit = async (e) => {
      e.preventDefault(); const f = e.target.elements; const pw = f.pw.value;
      try {
        if (setup) { if (pw.length < 8) return toast('كلمة السر أقل من 8 حروف', true); if (pw !== f.pw2.value) return toast('كلمتين السر مش متطابقين', true); await rpc('sf_admin_setup', { pass: pw }); }
        await rpc('sf_admin', { pass: pw, act: 'ping', p: {} });
        sessionStorage.setItem(KEY, pw); location.hash = '#/admin/dash';
      } catch (er) { toast('كلمة السر غلط', true); }
    };
  }

  async function dash() {
    loading('dash', 'أهلًا يا كريم');
    const d = await call('dashboard'); const mx = Math.max(1, ...d.week.map((x) => Number(x.v)));
    shell('dash', 'أهلًا يا كريم', '<a class="btn pri sm" href="#/admin/product/new">+ إضافة منتج</a>', `
      <div class="kp"><div><span class="muted small">مبيعات النهاردة</span><b>${money(d.today_sales)}</b></div><div><span class="muted small">طلبات جديدة</span><b>${d.new_orders}</b><span class="muted tiny">محتاجة تأكيد</span></div>
      <div><span class="muted small">صافي الربح (الشهر)</span><b>${money(d.month_profit)}</b></div><div><span class="muted small">منتجات قربت تخلص</span><b style="color:var(--danger)">${d.low_stock}</b><span class="muted tiny">5 قطع أو أقل</span></div></div>
      <div class="two"><div class="card" style="padding:20px"><h4 style="margin-bottom:6px">أحدث الطلبات</h4><div class="tbwrap"><table class="tb"><tr><th>الطلب</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th></tr>${d.recent.map((o) => `<tr class="click" data-go="#/admin/order/${o.id}"><td><b>#${esc(o.code)}</b></td><td>${esc(o.name)}</td><td>${money(o.total)}</td><td>${pill(o.status)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">مفيش طلبات لسه</td></tr>'}</table></div></div>
      <div class="card" style="padding:20px"><h4>مبيعات آخر 7 أيام</h4><div class="bars">${d.week.map((x) => `<div><i style="height:${Math.round((Number(x.v) / mx) * 100)}%" title="${money(x.v)}"></i><span>${new Date(x.d).toLocaleDateString('ar-EG', { weekday: 'short' })}</span></div>`).join('')}</div></div></div>`, d.new_orders);
  }

  async function products() {
    loading('products', 'المنتجات');
    const [ps, cs] = await Promise.all([call('products'), call('categories')]);
    A.cats = cs; const cn = (id) => (cs.find((c) => c.id === id) || {}).name_ar || '-';
    const draw = (q) => {
      const list = ps.filter((p) => !q || (p.name_ar + p.name_en + p.brand).toLowerCase().includes(q.toLowerCase()));
      document.getElementById('plist').innerHTML = list.map((p) => `<tr class="click" data-go="#/admin/product/${p.id}"><td>${thumb(p)}</td><td><b>${esc(p.name_ar)}</b><div class="muted tiny">${esc(p.brand)} ${esc(p.size)}</div></td><td>${esc(cn(p.category_id))}</td><td>${money(p.price)}</td><td class="muted">${money(p.cost)}</td><td style="${p.stock <= 5 ? 'color:var(--danger);font-weight:700' : ''}">${p.stock}</td><td>${p.published ? '' : '<span class="pill p-cancelled">مخفي</span>'}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">مفيش منتجات</td></tr>';
      decorateTables(document.getElementById('plist').closest('table'));
    };
    shell('products', 'المنتجات', '<a class="btn pri sm" href="#/admin/product/new">+ إضافة منتج</a>', `<div style="margin:16px 0"><input class="field" id="psearch" placeholder="بحث بالاسم أو البراند…" style="max-width:340px"></div><div class="card" style="padding:12px 20px"><div class="tbwrap"><table class="tb"><tr><th></th><th>المنتج</th><th>القسم</th><th>السعر</th><th>التكلفة</th><th>المخزون</th><th></th></tr><tbody id="plist"></tbody></table></div></div>`);
    draw(''); document.getElementById('psearch').oninput = (e) => draw(e.target.value);
  }

  async function productForm(id) {
    loading('products', id === 'new' ? 'إضافة منتج جديد' : 'تعديل منتج');
    const cs = await call('categories'); A.cats = cs;
    const p = id === 'new' ? { name_ar: '', name_en: '', brand: '', size: '', desc_ar: '', desc_en: '', price: '', old_price: '', cost: '', w1_price: '', w1_min: 12, w2_price: '', w2_min: 48, stock: 0, variants: [], art_kind: 'bottle', art_color: '#2E8B6F', featured: false, published: true } : await call('product_get', { id: Number(id) });
    const img = { thumb: p.img_thumb || null, full: p.img_full || null, changed: false };
    const opts = cs.filter((c) => !c.parent_id).map((c) => `<option value="${c.id}" ${p.category_id === c.id ? 'selected' : ''}>${esc(c.name_ar)}</option>` + cs.filter((s) => s.parent_id === c.id).map((s) => `<option value="${s.id}" ${p.category_id === s.id ? 'selected' : ''}>— ${esc(s.name_ar)}</option>`).join('')).join('');
    const v = (k) => esc(p[k] == null ? '' : p[k]);
    shell('products', id === 'new' ? 'إضافة منتج جديد' : 'تعديل منتج', `<a class="btn out sm" href="#/admin/products">إلغاء</a><button class="btn pri sm" id="psave">حفظ ونشر</button>`, `
      <div style="display:grid;grid-template-columns:1.6fr 1fr;gap:18px;margin-top:20px" class="two"><div style="display:flex;flex-direction:column;gap:18px">
        <form id="pf" class="card" style="padding:22px"><h4 style="margin-bottom:14px">البيانات الأساسية</h4><div class="fg">
          <div class="fld">الاسم بالعربي *<input class="field" name="name_ar" value="${v('name_ar')}"></div><div class="fld">الاسم بالإنجليزي<input class="field" name="name_en" dir="ltr" value="${v('name_en')}"></div>
          <div class="fld">القسم<select class="field" name="category_id"><option value="">بدون قسم</option>${opts}</select></div><div class="fld">البراند<input class="field" name="brand" value="${v('brand')}"></div>
          <div class="fld">الحجم / الوزن<input class="field" name="size" value="${v('size')}"></div><div class="fld">الأنواع / الروائح (بفاصلة)<input class="field" name="variants" value="${esc((p.variants || []).join('، '))}"></div></div>
          <div class="fg" style="margin-top:14px"><div class="fld">الوصف بالعربي<textarea class="field" name="desc_ar">${v('desc_ar')}</textarea></div><div class="fld">الوصف بالإنجليزي<textarea class="field" name="desc_en" dir="ltr">${v('desc_en')}</textarea></div></div></form>
        <form id="pf2" class="card" style="padding:22px"><h4 style="margin-bottom:14px">السعر والمخزون</h4><div class="fg3">
          <div class="fld">سعر التجزئة *<input class="field" name="price" type="number" step="any" value="${v('price')}"></div><div class="fld">السعر قبل الخصم<input class="field" name="old_price" type="number" step="any" value="${v('old_price')}"></div><div class="fld">سعر التكلفة (ليك بس)<input class="field" name="cost" type="number" step="any" value="${v('cost')}"></div>
          <div class="fld">سعر الجملة<input class="field" name="w1_price" type="number" step="any" value="${v('w1_price')}"></div><div class="fld">الجملة من كمية<input class="field" name="w1_min" type="number" value="${v('w1_min')}"></div><div class="fld">الكمية في المخزون<input class="field" name="stock" type="number" value="${v('stock')}"></div>
          <div class="fld">سعر الجملة الكبيرة<input class="field" name="w2_price" type="number" step="any" value="${v('w2_price')}"></div><div class="fld">الجملة الكبيرة من كمية<input class="field" name="w2_min" type="number" value="${v('w2_min')}"></div></div></form></div>
      <div style="display:flex;flex-direction:column;gap:18px"><div class="card" style="padding:22px"><h4 style="margin-bottom:14px">صورة المنتج</h4>
        <label class="up" id="upbox"><input type="file" accept="image/*" hidden id="pimgf"><span id="upmsg">${img.thumb ? '' : '⬆ اضغط لرفع صورة'}</span><img id="upprev" ${img.thumb ? `src="${img.full || img.thumb}"` : 'style="display:none"'}></label>
        ${img.thumb ? '<button class="btn out sm" id="imgrm" style="margin-top:10px">حذف الصورة</button>' : '<button class="btn out sm" id="imgrm" style="margin-top:10px;display:none">حذف الصورة</button>'}
        <p class="muted tiny" style="margin-top:8px">لو مفيش صورة بيظهر رسم مؤقت. الصور بتتصغّر تلقائي.</p>
        <div class="fg" style="margin-top:12px"><div class="fld">الرسم المؤقت<select class="field" id="akind">${['bottle', 'spray', 'jar', 'roll', 'tube', 'tissue'].map((k) => `<option value="${k}" ${p.art_kind === k ? 'selected' : ''}>${{ bottle: 'زجاجة', spray: 'بخاخ', jar: 'علبة', roll: 'رول', tube: 'تيوب', tissue: 'مناديل' }[k]}</option>`).join('')}</select></div><div class="fld">اللون<input class="field" type="color" id="acolor" value="${esc(p.art_color)}" style="padding:4px;height:44px"></div></div></div>
        <div class="card" style="padding:22px"><h4 style="margin-bottom:12px">الظهور</h4><div class="small" style="display:flex;flex-direction:column;gap:10px"><label><input type="checkbox" id="fpub" ${p.published ? 'checked' : ''}> منشور على الموقع</label><label><input type="checkbox" id="ffeat" ${p.featured ? 'checked' : ''}> منتج مميز</label></div>
        <p class="muted tiny" style="margin-top:10px">للعرض: اكتب «السعر قبل الخصم» أكبر من سعر التجزئة، وهيظهر في العروض.</p></div>
        ${id !== 'new' ? '<button class="btn danger" id="pdel">حذف المنتج</button>' : ''}</div></div>`);
    const file = document.getElementById('pimgf');
    file.onchange = async () => { const f = file.files[0]; if (!f) return; try { img.thumb = await resizeImage(f, 260, 0.65); img.full = await resizeImage(f, 800, 0.8); img.changed = true; const pv = document.getElementById('upprev'); pv.src = img.full; pv.style.display = ''; document.getElementById('upmsg').textContent = ''; document.getElementById('imgrm').style.display = ''; } catch (e) { toast('الصورة مش مقبولة', true); } };
    document.getElementById('imgrm').onclick = (e) => { e.preventDefault(); img.thumb = null; img.full = null; img.changed = true; document.getElementById('upprev').style.display = 'none'; document.getElementById('upmsg').textContent = '⬆ اضغط لرفع صورة'; e.target.style.display = 'none'; };
    document.getElementById('psave').onclick = async () => {
      const f1 = document.getElementById('pf').elements, f2 = document.getElementById('pf2').elements;
      if (!f1.name_ar.value.trim()) return toast('اكتب اسم المنتج', true); if (f2.price.value === '') return toast('اكتب السعر', true);
      const body = { name_ar: f1.name_ar.value.trim(), name_en: f1.name_en.value.trim(), category_id: f1.category_id.value, brand: f1.brand.value.trim(), size: f1.size.value.trim(), desc_ar: f1.desc_ar.value, desc_en: f1.desc_en.value,
        variants: f1.variants.value.split(/[,،]/).map((s) => s.trim()).filter(Boolean), price: f2.price.value, old_price: f2.old_price.value, cost: f2.cost.value, w1_price: f2.w1_price.value, w1_min: f2.w1_min.value, w2_price: f2.w2_price.value, w2_min: f2.w2_min.value, stock: f2.stock.value,
        art_kind: document.getElementById('akind').value, art_color: document.getElementById('acolor').value, featured: document.getElementById('ffeat').checked, published: document.getElementById('fpub').checked };
      if (id !== 'new') body.id = Number(id);
      if (img.changed || id === 'new') { body.img_thumb = img.thumb || ''; body.img_full = img.full || ''; }
      const b = document.getElementById('psave'); b.disabled = true;
      try { await call('product_save', body); toast('اتحفظ'); location.hash = '#/admin/products'; } catch (e) { toast('مقدرتش أحفظ: ' + (e.message || ''), true); b.disabled = false; }
    };
    const del = document.getElementById('pdel'); if (del) del.onclick = async () => { if (!confirm('تحذف المنتج نهائي؟')) return; try { await call('product_delete', { id: Number(id) }); toast('اتحذف'); location.hash = '#/admin/products'; } catch (e) { toast('مينفعش يتحذف', true); } };
  }

  async function categories() {
    loading('categories', 'الأقسام'); const cs = await call('categories'); const top = cs.filter((c) => !c.parent_id);
    shell('categories', 'الأقسام', '', `<div class="card" style="padding:20px;margin-top:20px"><h4 style="margin-bottom:12px">إضافة / تعديل قسم</h4><form id="cf" class="fg3" style="align-items:end"><input type="hidden" name="id">
      <div class="fld">الاسم بالعربي<input class="field" name="name_ar"></div><div class="fld">الاسم بالإنجليزي<input class="field" name="name_en" dir="ltr"></div><div class="fld">قسم رئيسي (للفرعي)<select class="field" name="parent_id"><option value="">قسم رئيسي</option>${top.map((c) => `<option value="${c.id}">${esc(c.name_ar)}</option>`).join('')}</select></div>
      <div class="fld">الترتيب<input class="field" name="sort" type="number" value="0"></div><button class="btn pri sm">حفظ</button></form></div>
      <div class="card" style="padding:12px 20px;margin-top:16px"><table class="tb"><tr><th>القسم</th><th>الإنجليزي</th><th></th></tr>${top.map((c) => `<tr><td><b>${esc(c.name_ar)}</b></td><td>${esc(c.name_en)}</td><td style="text-align:end"><a data-edit='${c.id}' style="color:var(--primary);cursor:pointer">تعديل</a> · <a data-del='${c.id}' style="color:var(--danger);cursor:pointer">حذف</a></td></tr>` + cs.filter((s) => s.parent_id === c.id).map((s) => `<tr><td style="padding-inline-start:28px">↳ ${esc(s.name_ar)}</td><td>${esc(s.name_en)}</td><td style="text-align:end"><a data-edit='${s.id}' style="color:var(--primary);cursor:pointer">تعديل</a> · <a data-del='${s.id}' style="color:var(--danger);cursor:pointer">حذف</a></td></tr>`).join('')).join('')}</table></div>`);
    const f = document.getElementById('cf');
    f.onsubmit = async (e) => { e.preventDefault(); const fe = f.elements; if (!fe.name_ar.value.trim()) return toast('اكتب اسم القسم', true); try { await call('category_save', { id: fe.id.value, name_ar: fe.name_ar.value.trim(), name_en: fe.name_en.value.trim() || fe.name_ar.value.trim(), parent_id: fe.parent_id.value, sort: fe.sort.value }); toast('اتحفظ'); categories(); } catch (er) { toast('مقدرتش أحفظ', true); } };
    A.root.querySelectorAll('[data-edit]').forEach((a) => (a.onclick = () => { const c = cs.find((x) => x.id === Number(a.dataset.edit)); const fe = f.elements; fe.id.value = c.id; fe.name_ar.value = c.name_ar; fe.name_en.value = c.name_en; fe.parent_id.value = c.parent_id || ''; fe.sort.value = c.sort; window.scrollTo(0, 0); }));
    A.root.querySelectorAll('[data-del]').forEach((a) => (a.onclick = async () => { if (!confirm('تحذف القسم؟ المنتجات اللي فيه هتبقى من غير قسم.')) return; try { await call('category_delete', { id: Number(a.dataset.del) }); categories(); } catch (e) { toast('مينفعش', true); } }));
  }

  let ordFilter = '';
  async function orders() {
    loading('orders', 'الطلبات'); const os = await call('orders', { status: ordFilter });
    shell('orders', 'الطلبات', '', `<div class="tabsbar">${[['', 'الكل'], ...Object.entries(ST_AR)].map(([k, l]) => `<button class="${ordFilter === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
      <div class="card" style="padding:12px 20px"><div class="tbwrap"><table class="tb"><tr><th>الطلب</th><th>العميل</th><th>المحافظة</th><th>الدفع</th><th>الإجمالي</th><th>الحالة</th><th>التاريخ</th></tr>${os.map((o) => `<tr class="click" data-go="#/admin/order/${o.id}"><td><b>#${esc(o.code)}</b></td><td>${esc(o.name)}<div class="muted tiny" dir="ltr" style="text-align:start">${esc(o.phone)}</div></td><td>${esc(o.gov || '')}</td><td>${PAY_AR[o.payment]}${o.payment !== 'cash' ? (o.has_proof ? ' ✓' : ' ⏳') : ''}</td><td>${money(o.total)}</td><td>${pill(o.status)}</td><td class="muted small">${dt(o.created_at)}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">مفيش طلبات</td></tr>'}</table></div></div>`);
    A.root.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { ordFilter = b.dataset.f; orders(); }));
  }
  async function orderView(id) {
    loading('orders', 'تفاصيل الطلب'); const o = await call('order_get', { id: Number(id) }); if (!o) return (location.hash = '#/admin/orders');
    const set = (await rpc('sf_catalog')).settings || {};
    const profit = Number(o.total) - Number(o.shipping) - Number(o.cost_total);
    shell('orders', `طلب #${o.code}`, `<a class="btn out sm" href="#/admin/orders">← الطلبات</a><button class="btn pri sm" id="oprint">طباعة / حفظ الفاتورة</button>`, `
      <div class="two" style="margin-top:20px"><div style="display:flex;flex-direction:column;gap:18px"><div class="card" style="padding:22px"><h4 style="margin-bottom:12px">المنتجات</h4>${o.items.map((i) => `<div class="it"><span>${esc(i.name_ar)}${i.variant ? ' (' + esc(i.variant) + ')' : ''} × ${i.qty} <span class="muted tiny">@ ${num(i.unit)}</span></span><b>${money(i.unit * i.qty)}</b></div>`).join('')}
        <div class="it"><span>المجموع الفرعي</span><b>${money(o.subtotal)}</b></div>${Number(o.coupon_discount) ? `<div class="it"><span>كوبون ${esc(o.coupon_code)}</span><b>− ${money(o.coupon_discount)}</b></div>` : ''}<div class="it"><span>الشحن</span><b>${money(o.shipping)}</b></div>
        <div class="it" style="font-weight:700;font-size:16px"><span>الإجمالي (${PAY_AR[o.payment]})</span><b>${money(o.total)}</b></div><div class="it" style="border:0"><span class="muted">تكلفة / ربح الطلب</span><span class="muted">${money(o.cost_total)} / <b style="color:var(--primary)">${money(profit)}</b></span></div></div>
        ${o.proof ? `<div class="card" style="padding:22px"><h4 style="margin-bottom:12px">صورة التحويل</h4><img src="${o.proof}" style="max-width:100%;max-height:420px;border-radius:12px"></div>` : o.payment !== 'cash' ? '<div class="note">العميل لسه ماعملش رفع لصورة التحويل.</div>' : ''}</div>
      <div style="display:flex;flex-direction:column;gap:18px"><div class="card" style="padding:22px"><h4 style="margin-bottom:12px">الحالة</h4>${pill(o.status)}<div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">${Object.entries(ST_AR).map(([k, l]) => `<button class="btn ${o.status === k ? 'pri' : 'out'} sm" data-st="${k}">${l}</button>`).join('')}</div></div>
        <div class="card" style="padding:22px"><h4 style="margin-bottom:12px">العميل</h4><div class="small" style="line-height:2"><b>${esc(o.name)}</b><br><span dir="ltr">${esc(o.phone)}</span><br>${esc(o.gov || '')} - ${esc(o.area || '')}<br>${esc(o.address || '')}${o.notes ? `<br><span class="muted">ملاحظات: ${esc(o.notes)}</span>` : ''}</div>
        <a class="btn out sm" style="margin-top:12px;width:100%" target="_blank" rel="noopener" href="https://wa.me/${esc('20' + o.phone.replace(/^0/, ''))}">واتساب العميل</a></div>
        <div class="card" style="padding:22px"><h4 style="margin-bottom:8px">السجل</h4>${(o.log || []).map((l) => `<div class="small muted">${ST_AR[l.s]} · ${dt(l.t)}${l.by === 'customer' ? ' (العميل)' : ''}</div>`).join('')}</div></div></div>`);
    A.root.querySelectorAll('[data-st]').forEach((b) => (b.onclick = async () => { try { await call('order_status', { id: o.id, status: b.dataset.st }); toast('اتغيرت الحالة'); orderView(id); } catch (e) { toast('مقدرتش', true); } }));
    document.getElementById('oprint').onclick = () => printInvoice(o, set);
  }
  function printInvoice(o, set) {
    const w = window.open('', '_blank'); if (!w) return toast('اسمح بالنوافذ المنبثقة', true);
    w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>فاتورة ${esc(o.code)}</title><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;700&display=swap" rel="stylesheet"><style>body{font-family:'Noto Sans Arabic',Arial,sans-serif;margin:0;padding:28px;color:#17202E}h1{margin:0 0 4px;font-size:24px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{padding:9px 8px;border-bottom:1px solid #ddd;text-align:right;font-size:14px}th{background:#f3f4f7}.tot td{font-weight:700;font-size:16px}.row{display:flex;justify-content:space-between;gap:20px;margin-top:14px;font-size:14px;line-height:1.9}@media print{button{display:none}}</style></head><body>
      <div style="display:flex;justify-content:space-between;align-items:flex-start"><div><h1>السفير · ElSafeer</h1><div style="font-size:13px;color:#555">${esc(set.shop_address || '')}<br>${esc(set.shop_phone || '')}</div></div><div style="text-align:left"><b style="font-size:18px" dir="ltr">${esc(o.code)}</b><div style="font-size:13px;color:#555">${dt(o.created_at)}</div></div></div>
      <div class="row"><div><b>العميل:</b> ${esc(o.name)}<br><b>الموبايل:</b> <span dir="ltr">${esc(o.phone)}</span><br><b>العنوان:</b> ${esc(o.gov || '')} - ${esc(o.area || '')} - ${esc(o.address || '')}</div><div><b>الدفع:</b> ${PAY_AR[o.payment]}</div></div>
      <table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>${o.items.map((i) => `<tr><td>${esc(i.name_ar)}${i.variant ? ' (' + esc(i.variant) + ')' : ''}</td><td>${i.qty}</td><td>${num(i.unit)}</td><td>${num(i.unit * i.qty)}</td></tr>`).join('')}
      <tr><td colspan="3">المجموع الفرعي</td><td>${num(o.subtotal)}</td></tr>${Number(o.coupon_discount) ? `<tr><td colspan="3">خصم كوبون</td><td>- ${num(o.coupon_discount)}</td></tr>` : ''}<tr><td colspan="3">الشحن</td><td>${num(o.shipping)}</td></tr><tr class="tot"><td colspan="3">الإجمالي المطلوب</td><td>${num(o.total)} ج.م</td></tr></table>
      <p style="margin-top:24px;font-size:13px;color:#555">شكرًا لتعاملكم مع السفير.</p><button onclick="window.print()">طباعة</button><script>setTimeout(function(){window.print()},700)<\/script></body></html>`);
    w.document.close();
  }

  async function customers() {
    loading('customers', 'العملاء'); const cs = await call('customers');
    shell('customers', 'العملاء', '', `<div class="card" style="padding:12px 20px;margin-top:20px"><div class="tbwrap"><table class="tb"><tr><th>الاسم</th><th>الموبايل</th><th>المحافظة</th><th>الطلبات</th><th>إجمالي الشراء</th><th>آخر طلب</th><th></th></tr>${cs.map((c) => `<tr><td><b>${esc(c.name)}</b></td><td dir="ltr" style="text-align:start">${esc(c.phone)}</td><td>${esc(c.gov || '')}</td><td>${c.orders}</td><td>${money(c.spent || 0)}</td><td class="muted small">${dt(c.last_order)}</td><td style="text-align:end"><a class="btn out sm" target="_blank" rel="noopener" href="https://wa.me/${esc('20' + String(c.phone || '').replace(/^0/, ''))}">واتساب</a></td></tr>`).join('') || '<tr><td colspan="7" class="muted">مفيش عملاء لسه</td></tr>'}</table></div></div>`);
  }

  async function offers() {
    loading('offers', 'العروض والكوبونات'); const cs = await call('coupons');
    shell('offers', 'العروض والكوبونات', '', `<div class="note" style="margin-top:16px">عرض على منتج: عدّل المنتج واكتب «السعر قبل الخصم» أكبر من سعر التجزئة، وهيظهر في صفحة العروض تلقائي.</div>
      <div class="card" style="padding:20px;margin-top:16px"><h4 style="margin-bottom:12px">كوبون جديد</h4><form id="kf" class="fg3" style="align-items:end"><div class="fld">الكود<input class="field" name="code" dir="ltr" placeholder="WELCOME10"></div>
      <div class="fld">النوع<select class="field" name="kind"><option value="percent">نسبة %</option><option value="fixed">مبلغ ثابت</option></select></div><div class="fld">القيمة<input class="field" name="value" type="number" step="any"></div>
      <div class="fld">أقل قيمة للطلب<input class="field" name="min_order" type="number" value="0"></div><button class="btn pri sm">حفظ</button></form></div>
      <div class="card" style="padding:12px 20px;margin-top:16px"><table class="tb"><tr><th>الكود</th><th>الخصم</th><th>أقل طلب</th><th>الاستخدام</th><th></th></tr>${cs.map((c) => `<tr><td><b dir="ltr">${esc(c.code)}</b></td><td>${c.kind === 'percent' ? c.value + '%' : money(c.value)}</td><td>${money(c.min_order)}</td><td>${c.uses}</td><td style="text-align:end"><a data-del="${esc(c.code)}" style="color:var(--danger);cursor:pointer">حذف</a></td></tr>`).join('') || '<tr><td colspan="5" class="muted">مفيش كوبونات</td></tr>'}</table></div>`);
    const kf = document.getElementById('kf'); kf.onsubmit = async (e) => { e.preventDefault(); const f = kf.elements; if (!f.code.value.trim() || !f.value.value) return toast('كمّل الكود والقيمة', true); try { await call('coupon_save', { code: f.code.value, kind: f.kind.value, value: f.value.value, min_order: f.min_order.value }); toast('اتحفظ'); offers(); } catch (er) { toast('مقدرتش أحفظ', true); } };
    A.root.querySelectorAll('[data-del]').forEach((a) => (a.onclick = async () => { if (!confirm('تحذف الكوبون؟')) return; await call('coupon_delete', { code: a.dataset.del }); offers(); }));
  }

  async function inventory() {
    loading('inventory', 'المخزون'); const ps = (await call('products')).sort((a, b) => a.stock - b.stock);
    shell('inventory', 'المخزون', '', `<div class="card" style="padding:12px 20px;margin-top:20px"><div class="tbwrap"><table class="tb"><tr><th></th><th>المنتج</th><th>المخزون</th><th>تعديل الكمية</th><th>قيمة المخزون (تكلفة)</th></tr>${ps.map((p) => `<tr><td>${thumb(p)}</td><td><b>${esc(p.name_ar)}</b></td><td style="${p.stock <= 5 ? 'color:var(--danger);font-weight:700' : ''}">${p.stock}${p.stock <= 5 ? ' ⚠' : ''}</td><td><input class="field" type="number" value="${p.stock}" data-id="${p.id}" style="width:100px;padding:7px 10px"></td><td>${money(p.stock * p.cost)}</td></tr>`).join('')}</table></div></div>`);
    A.root.querySelectorAll('input[data-id]').forEach((i) => (i.onchange = async () => { try { await call('stock_set', { id: Number(i.dataset.id), stock: i.value }); toast('اتحدث المخزون'); } catch (e) { toast('مقدرتش', true); } }));
  }

  let rng = { from: '', to: '' };
  async function reports() {
    loading('reports', 'التقارير'); const r = await call('reports', rng); const mx = Math.max(1, ...r.daily.map((x) => Number(x.v)));
    const profit = Number(r.revenue) - Number(r.cost);
    shell('reports', 'التقارير', '', `<form id="rf" style="display:flex;gap:10px;align-items:end;flex-wrap:wrap;margin:16px 0"><div class="fld">من<input class="field" type="date" name="from" value="${rng.from}"></div><div class="fld">إلى<input class="field" type="date" name="to" value="${rng.to}"></div><button class="btn pri sm">عرض</button></form>
      <div class="kp"><div><span class="muted small">عدد الطلبات</span><b>${r.orders}</b><span class="muted tiny">ملغي: ${r.cancelled}</span></div><div><span class="muted small">المبيعات (من غير الشحن)</span><b>${money(r.revenue)}</b></div><div><span class="muted small">التكلفة</span><b>${money(r.cost)}</b></div><div><span class="muted small">صافي الربح</span><b style="color:var(--primary)">${money(profit)}</b></div></div>
      <div class="two"><div class="card" style="padding:20px"><h4>المبيعات اليومية</h4><div class="bars">${r.daily.map((x) => `<div><i style="height:${Math.round((Number(x.v) / mx) * 100)}%" title="${new Date(x.d).toLocaleDateString('ar-EG')}: ${money(x.v)}"></i>${r.daily.length <= 14 ? `<span>${new Date(x.d).getDate()}</span>` : ''}</div>`).join('')}</div></div>
      <div class="card" style="padding:20px"><h4 style="margin-bottom:8px">الأكثر مبيعًا</h4><table class="tb"><tr><th>المنتج</th><th>الكمية</th><th>المبيعات</th></tr>${r.top.map((x) => `<tr><td>${esc(x.name)}</td><td>${x.qty}</td><td>${money(x.sales)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">لسه مفيش بيانات</td></tr>'}</table></div></div>`);
    document.getElementById('rf').onsubmit = (e) => { e.preventDefault(); rng = { from: e.target.from.value, to: e.target.to.value }; reports(); };
  }

  async function settings() {
    loading('settings', 'الإعدادات'); const [s, areas] = await Promise.all([call('settings_get'), call('areas')]);
    const v = (k) => esc(s[k] || '');
    shell('settings', 'الإعدادات', '', `<form id="sf" class="card" style="padding:22px;margin-top:20px"><h4 style="margin-bottom:14px">بيانات المحل</h4><div class="fg">
      <div class="fld">تليفون المحل<input class="field" name="shop_phone" dir="ltr" value="${v('shop_phone')}"></div><div class="fld">رقم واتساب (بكود الدولة 20…)<input class="field" name="shop_whatsapp" dir="ltr" value="${v('shop_whatsapp')}"></div>
      <div class="fld">العنوان<input class="field" name="shop_address" value="${v('shop_address')}"></div><div class="fld">مواعيد العمل<input class="field" name="hours" value="${v('hours')}"></div>
      <div class="fld">رقم المحفظة الإلكترونية<input class="field" name="wallet_number" dir="ltr" value="${v('wallet_number')}"></div><div class="fld">حساب إنستاباي<input class="field" name="instapay_handle" dir="ltr" value="${v('instapay_handle')}"></div></div><button class="btn pri sm" style="margin-top:16px">حفظ</button></form>
      <div class="card" style="padding:22px;margin-top:18px"><h4 style="margin-bottom:12px">الشحن حسب المحافظة</h4><form id="af" class="fg3" style="align-items:end;margin-bottom:12px"><input type="hidden" name="id"><div class="fld">المحافظة (عربي)<input class="field" name="gov_ar"></div><div class="fld">English<input class="field" name="gov_en" dir="ltr"></div><div class="fld">سعر الشحن<input class="field" name="fee" type="number"></div><button class="btn pri sm">حفظ</button></form>
      <div class="tbwrap"><table class="tb"><tr><th>المحافظة</th><th>الشحن</th><th></th></tr>${areas.map((a) => `<tr><td>${esc(a.gov_ar)}</td><td>${money(a.fee)}</td><td style="text-align:end"><a data-edit="${a.id}" style="color:var(--primary);cursor:pointer">تعديل</a> · <a data-del="${a.id}" style="color:var(--danger);cursor:pointer">حذف</a></td></tr>`).join('')}</table></div></div>
      <form id="pwf" class="card" style="padding:22px;margin-top:18px;max-width:420px"><h4 style="margin-bottom:12px">تغيير كلمة سر الإدارة</h4><div class="fld">كلمة السر الجديدة<input class="field" type="password" name="np" autocomplete="new-password"></div><button class="btn out sm" style="margin-top:12px">تغيير</button></form>`);
    document.getElementById('sf').onsubmit = async (e) => { e.preventDefault(); const fe = e.target.elements, o = {}; ['shop_phone', 'shop_whatsapp', 'shop_address', 'hours', 'wallet_number', 'instapay_handle'].forEach((k) => (o[k] = fe[k].value.trim())); try { await call('settings_save', o); toast('اتحفظ'); } catch (er) { toast('مقدرتش', true); } };
    const af = document.getElementById('af'); af.onsubmit = async (e) => { e.preventDefault(); const fe = af.elements; if (!fe.gov_ar.value.trim() || fe.fee.value === '') return toast('كمّل البيانات', true); try { await call('area_save', { id: fe.id.value, gov_ar: fe.gov_ar.value.trim(), gov_en: fe.gov_en.value.trim(), fee: fe.fee.value }); toast('اتحفظ'); settings(); } catch (er) { toast('مقدرتش', true); } };
    A.root.querySelectorAll('[data-edit]').forEach((a) => (a.onclick = () => { const x = areas.find((y) => y.id === Number(a.dataset.edit)); const fe = af.elements; fe.id.value = x.id; fe.gov_ar.value = x.gov_ar; fe.gov_en.value = x.gov_en; fe.fee.value = x.fee; af.scrollIntoView(); }));
    A.root.querySelectorAll('[data-del]').forEach((a) => (a.onclick = async () => { if (!confirm('تحذف؟')) return; await call('area_delete', { id: Number(a.dataset.del) }); settings(); }));
    document.getElementById('pwf').onsubmit = async (e) => { e.preventDefault(); const np = e.target.elements.np.value; if (np.length < 8) return toast('أقل من 8 حروف', true); try { if (window.SFDB.mode === 'local') await window.SFDB.changePass(np); else await call('change_pass', { new: np }); sessionStorage.setItem(KEY, np); toast('اتغيرت كلمة السر'); e.target.reset(); } catch (er) { toast('مقدرتش', true); } };
  }

  document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g && location.hash.startsWith('#/admin') && !e.target.closest('a,button,input')) location.hash = g.dataset.go; });

  window.SFAdmin = {
    async render(root, hash) {
      A.root = root; document.title = 'إدارة السفير';
      const seg = hash.split('?')[0].replace(/^#\/?/, '').split('/').filter(Boolean).slice(1);
      if (!getPass() || !seg.length) { if (getPass() && !seg.length) { location.hash = '#/admin/dash'; return; } return loginView(); }
      try {
        const k = seg[0];
        if (k === 'dash') await dash(); else if (k === 'products') await products(); else if (k === 'product') await productForm(seg[1] || 'new');
        else if (k === 'categories') await categories(); else if (k === 'orders') await orders(); else if (k === 'order') await orderView(seg[1]);
        else if (k === 'customers') await customers(); else if (k === 'offers') await offers(); else if (k === 'inventory') await inventory(); else if (k === 'reports') await reports(); else if (k === 'settings') await settings(); else await dash();
      } catch (e) { if (!String(e.message).includes('bad_admin')) { A.root.innerHTML = `<div class="empty" style="padding:80px 20px"><h3>حصلت مشكلة</h3><p>${esc(e.message)}</p><a class="btn pri" href="#/admin/dash">رجوع</a></div>`; } }
    },
  };
})();
