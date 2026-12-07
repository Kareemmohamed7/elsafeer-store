/* ElSafeer data layer.
   Two backends behind one call(fn, args) API:
   - mode 'supabase': the sf_* RPC functions in schema.sql (shared data, all devices).
   - mode 'local'   : the same behaviour over localStorage (demo / single browser).
   Switch by editing config.js. */
(function () {
  const CFG = window.SF_CONFIG || { mode: 'local' };
  const DKEY = 'sf_db_v1';

  // ---------- supabase backend ----------
  async function supabaseCall(fn, args) {
    const r = await fetch(CFG.url + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {}),
    });
    const txt = await r.text();
    let data; try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
    if (!r.ok) { const e = new Error((data && (data.message || data.hint)) || 'error'); e.code = data && data.code; throw e; }
    return data;
  }

  // ---------- local backend ----------
  function seedDb() {
    const s = JSON.parse(JSON.stringify(window.SF_SEED || { categories: [], products: [], areas: [], settings: {}, coupons: [] }));
    s.orders = []; s.admin_hash = null; s.seq = 10000;
    return s;
  }
  function readDb() {
    try { const raw = localStorage.getItem(DKEY); if (raw) { const d = JSON.parse(raw); if (d && d.products) return d; } } catch (e) {}
    const d = seedDb(); writeDb(d); return d;
  }
  function writeDb(d) { try { localStorage.setItem(DKEY, JSON.stringify(d)); } catch (e) { throw new Error('storage_full'); } }
  function resetDb() { try { localStorage.removeItem(DKEY); } catch (e) {} return readDb(); }

  async function sha(s) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sf$' + s));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  const numv = (x) => (x === '' || x == null ? null : Number(x));
  function unitPrice(p, q) {
    if (p.w2_price != null && q >= p.w2_min) return Number(p.w2_price);
    if (p.w1_price != null && q >= p.w1_min) return Number(p.w1_price);
    return Number(p.price);
  }
  function couponCalc(db, code, sub) {
    const c = db.coupons.find((x) => x.code.toUpperCase() === String(code || '').trim().toUpperCase() && x.active);
    if (!c) return { ok: false, reason: 'invalid' };
    if (sub < Number(c.min_order)) return { ok: false, reason: 'min', min: Number(c.min_order) };
    const d = c.kind === 'percent' ? Math.round((sub * Number(c.value)) / 100) : Math.min(Number(c.value), sub);
    return { ok: true, code: c.code, discount: d };
  }
  function trackView(o) {
    return { code: o.code, status: o.status, log: o.log, items: o.items, subtotal: o.subtotal, wholesale_discount: o.wholesale_discount,
      coupon_discount: o.coupon_discount, shipping: o.shipping, total: o.total, payment: o.payment, has_proof: !!o.proof,
      created_at: o.created_at, name: o.name, gov: o.gov, area: o.area, address: o.address };
  }
  function adminView(o) { return Object.assign({}, o); }

  async function localCall(fn, args) {
    const db = readDb();
    const p = args || {};
    const commit = (v) => { writeDb(db); return v; };
    switch (fn) {
      case 'sf_catalog':
        return {
          categories: db.categories,
          products: db.products.filter((x) => x.published).map((x) => {
            const y = Object.assign({}, x); y.img = x.img_thumb || null; delete y.img_thumb; delete y.img_full; delete y.cost; delete y.desc_ar; delete y.desc_en; return y;
          }),
          areas: db.areas, settings: db.settings,
        };
      case 'sf_product': {
        const x = db.products.find((y) => y.id === Number(p.pid) && y.published);
        return x ? { id: x.id, desc_ar: x.desc_ar, desc_en: x.desc_en, img: x.img_full || x.img_thumb || null } : null;
      }
      case 'sf_check_coupon': return couponCalc(db, p.c, Number(p.sub));
      case 'sf_place_order': {
        const f = p.p || {};
        if (!String(f.name || '').trim() || !String(f.phone || '').trim() || !String(f.address || '').trim()) throw new Error('missing_fields');
        if (String(f.phone).replace(/\D/g, '').length < 10) throw new Error('bad_phone');
        if (!['cash', 'wallet', 'instapay'].includes(f.payment)) throw new Error('bad_payment');
        if (!Array.isArray(f.items) || !f.items.length) throw new Error('empty_cart');
        let sub = 0, full = 0, cost = 0; const items = [];
        for (const it of f.items) {
          const q = Math.max(1, Number(it.qty) || 1);
          const prod = db.products.find((x) => x.id === Number(it.id) && x.published);
          if (!prod) throw new Error('product_missing');
          if (prod.stock < q) throw new Error('out_of_stock:' + prod.name_ar);
          const u = unitPrice(prod, q);
          sub += u * q; full += Number(prod.price) * q; cost += Number(prod.cost) * q;
          prod.stock -= q;
          items.push({ id: prod.id, name_ar: prod.name_ar, name_en: prod.name_en, variant: it.variant || null, qty: q, unit: u, full_unit: Number(prod.price), cost: Number(prod.cost) });
        }
        let cd = 0, ccode = null;
        if (f.coupon) { const cc = couponCalc(db, f.coupon, sub); if (cc.ok) { cd = cc.discount; ccode = cc.code; const cp = db.coupons.find((x) => x.code === ccode); if (cp) cp.uses = (cp.uses || 0) + 1; } }
        const area = db.areas.find((a) => a.gov_ar === f.gov);
        const ship = area ? Number(area.fee) : 0;
        db.seq += 1;
        const o = { id: db.orders.length + 1, code: 'SF-' + db.seq, name: String(f.name).trim(), phone: String(f.phone).replace(/\D/g, ''),
          gov: f.gov || '', area: f.area || '', address: String(f.address).trim(), notes: f.notes || '', payment: f.payment, proof: null,
          items, subtotal: sub, wholesale_discount: full - sub, coupon_code: ccode, coupon_discount: cd, shipping: ship,
          total: sub - cd + ship, cost_total: cost, status: 'new', log: [{ s: 'new', t: new Date().toISOString() }], created_at: new Date().toISOString() };
        db.orders.push(o);
        return commit({ code: o.code, total: o.total });
      }
      case 'sf_track': {
        const o = db.orders.find((x) => x.code.toUpperCase() === String(p.c || '').trim().toUpperCase() && x.phone === String(p.ph || '').replace(/\D/g, ''));
        return o ? trackView(o) : null;
      }
      case 'sf_cancel': {
        const o = db.orders.find((x) => x.code.toUpperCase() === String(p.c || '').trim().toUpperCase() && x.phone === String(p.ph || '').replace(/\D/g, ''));
        if (!o) throw new Error('not_found');
        if (!['new', 'confirmed', 'preparing'].includes(o.status)) throw new Error('cannot_cancel');
        o.items.forEach((it) => { const pr = db.products.find((x) => x.id === it.id); if (pr) pr.stock += it.qty; });
        o.status = 'cancelled'; o.log.push({ s: 'cancelled', t: new Date().toISOString(), by: 'customer' });
        return commit({ ok: true });
      }
      case 'sf_proof': {
        const o = db.orders.find((x) => x.code.toUpperCase() === String(p.c || '').trim().toUpperCase() && x.phone === String(p.ph || '').replace(/\D/g, ''));
        if (!o || o.status === 'cancelled') throw new Error('not_found');
        o.proof = p.img;
        return commit({ ok: true });
      }
      case 'sf_admin_state': return { configured: !!db.admin_hash };
      case 'sf_admin_setup': {
        if (db.admin_hash) throw new Error('already_set');
        if (String(p.pass || '').length < 8) throw new Error('short_pass');
        db.admin_hash = await sha(p.pass);
        return commit({ ok: true });
      }
      case 'sf_admin': {
        const h = await sha(p.pass || '');
        if (!db.admin_hash || h !== db.admin_hash) throw new Error('bad_admin');
        return commit(adminAct(db, p.act, p.p || {}));
      }
      default: throw new Error('unknown_fn');
    }
  }

  function adminAct(db, act, p) {
    const P = db.products, O = db.orders;
    const today = new Date().toISOString().slice(0, 10);
    const monthStart = today.slice(0, 7);
    const ok = { ok: true };
    switch (act) {
      case 'ping': return ok;
      case 'dashboard': {
        const t = O.filter((o) => o.status !== 'cancelled' && o.created_at.slice(0, 10) === today);
        const m = O.filter((o) => o.status !== 'cancelled' && o.created_at.slice(0, 7) === monthStart);
        const week = [];
        for (let i = 6; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); week.push({ d, v: O.filter((o) => o.status !== 'cancelled' && o.created_at.slice(0, 10) === d).reduce((a, o) => a + Number(o.total), 0) }); }
        return { today_sales: t.reduce((a, o) => a + Number(o.total), 0), new_orders: O.filter((o) => o.status === 'new').length,
          month_profit: m.reduce((a, o) => a + Number(o.total) - Number(o.shipping) - Number(o.cost_total), 0),
          low_stock: P.filter((x) => x.stock <= 5).length, week,
          recent: O.slice().sort((a, b) => b.id - a.id).slice(0, 6).map((o) => ({ id: o.id, code: o.code, name: o.name, total: o.total, status: o.status, created_at: o.created_at })) };
      }
      case 'products': return P.map((x) => ({ id: x.id, category_id: x.category_id, name_ar: x.name_ar, name_en: x.name_en, brand: x.brand, size: x.size,
        price: x.price, old_price: x.old_price, cost: x.cost, w1_price: x.w1_price, w1_min: x.w1_min, w2_price: x.w2_price, w2_min: x.w2_min,
        stock: x.stock, variants: x.variants, art_kind: x.art_kind, art_color: x.art_color, img: x.img_thumb || null, featured: x.featured, published: x.published, sold: x.sold }));
      case 'product_get': { const x = P.find((y) => y.id === Number(p.id)); return x ? Object.assign({}, x) : null; }
      case 'product_save': {
        const v = { category_id: p.category_id ? Number(p.category_id) : null, name_ar: p.name_ar, name_en: p.name_en || '', brand: p.brand || '', size: p.size || '',
          desc_ar: p.desc_ar || '', desc_en: p.desc_en || '', price: numv(p.price) || 0, old_price: numv(p.old_price), cost: numv(p.cost) || 0,
          w1_price: numv(p.w1_price), w1_min: Number(p.w1_min) || 12, w2_price: numv(p.w2_price), w2_min: Number(p.w2_min) || 48,
          stock: Number(p.stock) || 0, variants: p.variants || [], art_kind: p.art_kind || 'bottle', art_color: p.art_color || '#2E8B6F',
          featured: !!p.featured, published: p.published !== false };
        if (p.id) {
          const x = P.find((y) => y.id === Number(p.id)); if (!x) throw new Error('not_found');
          Object.assign(x, v);
          if ('img_thumb' in p) { x.img_thumb = p.img_thumb || null; x.img_full = p.img_full || null; }
          return { id: x.id };
        }
        const id = Math.max(0, ...P.map((x) => x.id)) + 1;
        P.push(Object.assign({ id, sold: 0, created_at: new Date().toISOString(), img_thumb: p.img_thumb || null, img_full: p.img_full || null }, v));
        return { id };
      }
      case 'product_delete': { const i = P.findIndex((y) => y.id === Number(p.id)); if (i >= 0) P.splice(i, 1); return ok; }
      case 'stock_set': { const x = P.find((y) => y.id === Number(p.id)); if (x) x.stock = Math.max(0, Number(p.stock)); return ok; }
      case 'categories': return db.categories;
      case 'category_save': {
        if (p.id) { const c = db.categories.find((y) => y.id === Number(p.id)); if (c) Object.assign(c, { parent_id: p.parent_id ? Number(p.parent_id) : null, name_ar: p.name_ar, name_en: p.name_en || p.name_ar, sort: Number(p.sort) || 0 }); }
        else { const id = Math.max(0, ...db.categories.map((x) => x.id)) + 1; db.categories.push({ id, parent_id: p.parent_id ? Number(p.parent_id) : null, name_ar: p.name_ar, name_en: p.name_en || p.name_ar, sort: Number(p.sort) || 0 }); }
        return ok;
      }
      case 'category_delete': { const i = db.categories.findIndex((y) => y.id === Number(p.id)); if (i >= 0) db.categories.splice(i, 1); P.forEach((x) => { if (x.category_id === Number(p.id)) x.category_id = null; }); return ok; }
      case 'orders': return O.filter((o) => !p.status || o.status === p.status).sort((a, b) => b.id - a.id)
        .map((o) => ({ id: o.id, code: o.code, name: o.name, phone: o.phone, gov: o.gov, payment: o.payment, total: o.total, status: o.status, has_proof: !!o.proof, created_at: o.created_at }));
      case 'order_get': { const o = O.find((y) => y.id === Number(p.id)); return o ? adminView(o) : null; }
      case 'order_status': {
        const o = O.find((y) => y.id === Number(p.id)); if (!o) throw new Error('not_found');
        const ns = p.status; if (!['new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'].includes(ns)) throw new Error('bad_status');
        if (o.status === ns) return ok;
        if (ns === 'cancelled' && o.status !== 'cancelled') o.items.forEach((it) => { const pr = P.find((x) => x.id === it.id); if (pr) pr.stock += it.qty; });
        if (o.status === 'cancelled' && ns !== 'cancelled') o.items.forEach((it) => { const pr = P.find((x) => x.id === it.id); if (pr) pr.stock = Math.max(0, pr.stock - it.qty); });
        if (ns === 'delivered' && o.status !== 'delivered') o.items.forEach((it) => { const pr = P.find((x) => x.id === it.id); if (pr) pr.sold += it.qty; });
        if (o.status === 'delivered' && ns !== 'delivered') o.items.forEach((it) => { const pr = P.find((x) => x.id === it.id); if (pr) pr.sold = Math.max(0, pr.sold - it.qty); });
        o.status = ns; o.log.push({ s: ns, t: new Date().toISOString(), by: 'admin' });
        return ok;
      }
      case 'customers': {
        const m = {};
        O.forEach((o) => { const c = m[o.phone] || (m[o.phone] = { phone: o.phone, name: o.name, gov: o.gov, orders: 0, spent: 0, last_order: o.created_at });
          c.orders++; if (o.status !== 'cancelled') c.spent += Number(o.total); if (o.created_at > c.last_order) c.last_order = o.created_at; if (o.name) c.name = o.name; });
        return Object.values(m).sort((a, b) => b.spent - a.spent);
      }
      case 'coupons': return db.coupons;
      case 'coupon_save': {
        const code = String(p.code || '').trim().toUpperCase(); if (!code) throw new Error('bad_code');
        const ex = db.coupons.find((c) => c.code === code);
        const v = { code, kind: p.kind || 'percent', value: Number(p.value) || 0, min_order: Number(p.min_order) || 0, active: p.active !== false, uses: ex ? ex.uses : 0 };
        if (ex) Object.assign(ex, v); else db.coupons.push(v);
        return ok;
      }
      case 'coupon_delete': { const i = db.coupons.findIndex((c) => c.code === p.code); if (i >= 0) db.coupons.splice(i, 1); return ok; }
      case 'areas': return db.areas;
      case 'area_save': {
        if (p.id) { const a = db.areas.find((y) => y.id === Number(p.id)); if (a) Object.assign(a, { gov_ar: p.gov_ar, gov_en: p.gov_en || '', fee: Number(p.fee) || 0 }); }
        else { const id = Math.max(0, ...db.areas.map((x) => x.id)) + 1; db.areas.push({ id, gov_ar: p.gov_ar, gov_en: p.gov_en || '', fee: Number(p.fee) || 0 }); }
        return ok;
      }
      case 'area_delete': { const i = db.areas.findIndex((y) => y.id === Number(p.id)); if (i >= 0) db.areas.splice(i, 1); return ok; }
      case 'settings_get': return db.settings;
      case 'settings_save': { Object.keys(p).forEach((k) => { if (k !== 'admin_hash') db.settings[k] = p[k]; }); return ok; }
      case 'change_pass': { if (String(p.new || '').length < 8) throw new Error('short_pass'); return ok; }
      case 'reports': {
        const from = p.from || new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
        const to = p.to || today;
        const inR = O.filter((o) => o.created_at.slice(0, 10) >= from && o.created_at.slice(0, 10) <= to);
        const live = inR.filter((o) => o.status !== 'cancelled');
        const daily = []; const d0 = new Date(from + 'T00:00:00Z'), d1 = new Date(to + 'T00:00:00Z');
        for (let d = new Date(d0); d <= d1 && daily.length < 400; d.setUTCDate(d.getUTCDate() + 1)) {
          const ds = d.toISOString().slice(0, 10);
          const day = live.filter((o) => o.created_at.slice(0, 10) === ds);
          daily.push({ d: ds, v: day.reduce((a, o) => a + Number(o.total) - Number(o.shipping), 0), p: day.reduce((a, o) => a + Number(o.total) - Number(o.shipping) - Number(o.cost_total), 0) });
        }
        const top = {}; live.forEach((o) => o.items.forEach((i) => { const t = top[i.name_ar] || (top[i.name_ar] = { name: i.name_ar, qty: 0, sales: 0 }); t.qty += i.qty; t.sales += i.qty * Number(i.unit); }));
        return { orders: live.length, cancelled: inR.length - live.length,
          revenue: live.reduce((a, o) => a + Number(o.total) - Number(o.shipping), 0),
          cost: live.reduce((a, o) => a + Number(o.cost_total), 0),
          shipping: live.reduce((a, o) => a + Number(o.shipping), 0),
          daily, top: Object.values(top).sort((a, b) => b.sales - a.sales).slice(0, 8) };
      }
      default: throw new Error('unknown_action');
    }
  }

  window.SFDB = {
    mode: CFG.mode === 'supabase' ? 'supabase' : 'local',
    call: (fn, args) => (CFG.mode === 'supabase' ? supabaseCall(fn, args) : localCall(fn, args)),
    resetLocal: resetDb,
    readLocal: () => { try { return JSON.parse(localStorage.getItem(DKEY) || 'null'); } catch (e) { return null; } },
    // keep change_pass working locally (needs async hash)
    async changePass(newPass) {
      const db = readDb(); if (String(newPass || '').length < 8) throw new Error('short_pass');
      db.admin_hash = await sha(newPass); writeDb(db); return { ok: true };
    },
  };
})();
