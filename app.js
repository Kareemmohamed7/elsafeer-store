/* ElSafeer store - public site. Plain JS, no build step. */
(function () {
  const CFG = window.SF_CONFIG;
  const { art, logoMark } = window.SFART;
  const $app = document.getElementById('app');

  // ---------- helpers ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(n) || 0);
  const ls = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  async function rpc(fn, args) { return window.SFDB.call(fn, args || {}); }
  function toast(msg, isErr) {
    const el = document.createElement('div'); el.className = 'toast' + (isErr ? ' err' : ''); el.textContent = msg;
    document.body.appendChild(el); setTimeout(() => el.remove(), 3200);
  }
  function resizeImage(file, max, q) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = rej;
      fr.onload = () => {
        const img = new Image();
        img.onerror = rej;
        img.onload = () => {
          const k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', q));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  window.SFU = { esc, num, rpc, toast, resizeImage, ls };

  // ---------- i18n ----------
  const L = {
    ar: {
      shop: 'السفير', home: 'الرئيسية', products: 'المنتجات', offers: 'العروض', about: 'من نحن', contact: 'تواصل معنا',
      search_ph: 'دور على منتج…', cart: 'السلة', egp: 'ج.م', top_strip: 'توصيل لكل محافظات مصر · الدفع',
      cash: 'كاش', wallets: 'محافظ إلكترونية', instapay: 'إنستاباي', whatsapp: 'واتساب',
      hero_badge: '✦ تجزئة وجملة · توصيل لكل مصر',
      hero_h: 'كل احتياجات بيتك <em>في مكان واحد</em><br>وتوصلك لحد الباب',
      hero_p: 'منظفات، ورقيات ومستحضرات تجميل بأسعار المحل، والجملة تبدأ من 12 قطعة.',
      shop_now: 'تسوق دلوقتي', see_offers: 'شوف العروض', b_cod: 'الدفع عند الاستلام', b_track: 'تتبع الطلب', b_cancel: 'إلغاء سهل',
      t1: 'توصيل لكل المحافظات', t1s: 'السعر حسب منطقتك', t2: 'كاش أو محافظ إلكترونية أو إنستاباي', t2s: 'من غير فيزا',
      t3: 'سعر جملة من 12 قطعة', t3s: 'يتحسب تلقائي في السلة', t4: 'إلغاء الطلب قبل الشحن', t4s: 'من صفحة تتبع الطلب',
      by_cat: 'تسوق حسب القسم', by_cat_s: 'أقسام رئيسية، وجواها أقسام فرعية', browse: 'تصفح القسم ←',
      best: 'الأكثر مبيعًا', best_s: 'اللي الناس بتطلبه', newest: 'أحدث المنتجات', newest_s: 'وصل جديد', featured: 'منتجات مميزة', view_all: 'عرض الكل ←',
      week_offers: 'عروض الأسبوع', week_offers_s: 'خصومات على المنظفات والورقيات والتجميل.', see_all_offers: 'شوف كل العروض',
      ws_h: 'بتشتري للمحل أو المطعم؟ اطلب جملة', ws_s: 'السعر بينزل تلقائي أول ما الكمية توصل 12 قطعة من نفس الصنف.', contact_wa: 'اتواصل واتساب',
      add_cart: 'أضف للسلة', out: 'خلص من المخزن', in_stock: 'متوفر', pcs: 'قطعة', brand: 'البراند', size: 'الحجم', category: 'القسم',
      filter_cat: 'القسم', price: 'السعر', from: 'من', to: 'إلى', brands: 'البراند', availability: 'التوفر', only_avail: 'متاح فقط', only_offers: 'عليه خصم',
      sort: 'ترتيب', s_best: 'الأكثر مبيعًا', s_new: 'الأحدث', s_pa: 'السعر: الأقل', s_pd: 'السعر: الأعلى', products_n: 'منتج', all: 'الكل',
      no_results: 'مفيش منتجات مطابقة', no_results_s: 'جرّب تغيّر الفلتر أو البحث.', filters: 'فلتر', clear: 'مسح الفلتر',
      variant: 'النوع / الرائحة', wholesale_auto: 'سعر الجملة بيتحسب تلقائي', qty_1: 'من', qty_pc: 'قطعة', per_piece: 'ج.م للقطعة', save: 'وفّر',
      ask_wa: 'اطلب على واتساب', desc: 'الوصف', specs: 'المواصفات', ship_ret: 'الشحن والإلغاء', related: 'منتجات مشابهة', related_s: 'ممكن تعجبك',
      ship_txt: 'التوصيل لكل المحافظات، والسعر بيتحدد حسب المحافظة في صفحة إتمام الطلب. تقدر تلغي الطلب من صفحة التتبع لحد ما يخرج للتوصيل.',
      cart_h: 'سلة المشتريات', items: 'منتجات', remove: 'حذف', summary: 'ملخص الطلب', subtotal: 'المجموع الفرعي', ws_disc: 'خصم الجملة', coupon_disc: 'خصم الكوبون', shipping: 'الشحن',
      ship_next: 'يتحدد في الخطوة الجاية', coupon_ph: 'كود الخصم', apply: 'تطبيق', total: 'الإجمالي', checkout: 'إتمام الطلب', pay_note: 'الدفع كاش أو محافظ إلكترونية أو إنستاباي',
      ws_applied: '✓ سعر الجملة متطبق', cart_empty: 'السلة فاضية', cart_empty_s: 'ضيف منتجات وارجع هنا.', continue: 'كمّل التسوق',
      coupon_bad: 'الكود غير صحيح', coupon_min: 'الحد الأدنى للطلب لهذا الكود', coupon_ok: 'اتطبق الكود',
      step1: 'السلة', step2: 'بيانات الطلب', step3: 'تأكيد', deliv: 'بيانات التوصيل', name: 'الاسم', name_ph: 'اسمك بالكامل', phone: 'رقم الموبايل', gov: 'المحافظة', area: 'المنطقة',
      choose: 'اختار…', area_ph: 'الحي أو القرية', address: 'العنوان بالتفصيل', address_ph: 'الشارع، رقم العمارة، علامة مميزة', notes: 'ملاحظات على الطلب (اختياري)',
      pay_h: 'طريقة الدفع', pay_cash: 'كاش عند الاستلام', pay_wallet: 'محافظ إلكترونية', pay_insta: 'إنستاباي', pay_after: 'هنبعتلك الرقم بعد التأكيد',
      pay_proof_note: 'لو دفعت بمحفظة أو إنستاباي، ارفع صورة التحويل من صفحة تتبع الطلب.', your_order: 'طلبك', confirm_order: 'تأكيد الطلب', cancel_note: 'تقدر تلغي الطلب قبل الشحن',
      send_to: 'حوّل المبلغ على', wallet_no: 'رقم المحفظة', insta_h: 'حساب إنستاباي',
      err_fields: 'كمّل الاسم والموبايل والمحافظة والعنوان', err_phone: 'رقم الموبايل غير صحيح', err_stock: 'الكمية المطلوبة مش متاحة من', err_gen: 'حصلت مشكلة، حاول تاني', sending: 'جاري الإرسال…',
      done_h: 'تم استلام طلبك 🎉', done_s: 'رقم الطلب', done_keep: 'احتفظ بالرقم ده ورقم موبايلك لمتابعة الطلب.', track_order: 'تتبع الطلب', upload_proof: 'ارفع صورة التحويل', proof_ok: 'تم رفع صورة التحويل',
      track_h: 'تتبع طلبك', order_no: 'رقم الطلب', find: 'ابحث', not_found: 'مفيش طلب بالبيانات دي',
      s_new: 'تم الاستلام', s_confirmed: 'اتأكد', s_preparing: 'جاري التجهيز', s_shipped: 'خرج للتوصيل', s_delivered: 'تم التسليم', s_cancelled: 'ملغي',
      cancel_order: 'إلغاء الطلب', cancel_ok: 'اتلغى الطلب', cancel_confirm: 'متأكد إنك عايز تلغي الطلب؟', cancel_info: 'الإلغاء متاح لحد ما الطلب يخرج للتوصيل.', talk_wa: 'كلمنا واتساب',
      proof_missing: 'لسه ماتبعتش صورة التحويل', proof_sent: 'صورة التحويل اتبعتت', cod_total: 'الإجمالي',
      about_h: 'من نحن', about_p1: 'السفير محل منظفات وورقيات ومستحضرات تجميل، بنبيع تجزئة وجملة وبنوصّل لكل محافظات مصر.', about_p2: 'هدفنا نوفرلك احتياجات بيتك بأسعار كويسة وخدمة سريعة.',
      contact_h: 'تواصل معنا', c_phone: 'تليفون', c_wa: 'واتساب', c_addr: 'العنوان', c_hours: 'مواعيد العمل',
      offers_h: 'العروض والخصومات', offers_s: 'منتجات عليها خصم دلوقتي', no_offers: 'مفيش عروض حاليًا',
      policy_ship: 'سياسة الشحن', policy_priv: 'سياسة الخصوصية', faq: 'الأسئلة الشائعة', returns: 'الاستبدال والاسترجاع',
      menu_cat: 'الأقسام', account: 'تتبع', footer_about: 'منظفات وورقيات ومستحضرات تجميل، تجزئة وجملة، وتوصيل لكل محافظات مصر.', rights: 'كل الحقوق محفوظة',
      f_shop: 'المحل', f_care: 'خدمة العملاء', f_contact: 'تواصل', ws_price: 'سعر الجملة', wish: 'المفضلة', wish_h: 'المفضلة', wish_empty: 'مفيش منتجات في المفضلة',
      added: 'اتضافت للسلة', pager_prev: '‹', pager_next: '›', loading: 'جاري التحميل…', load_err: 'مقدرتش أحمّل المنتجات. تأكد من النت وجرّب تاني.',
      ship_page: ['التوصيل لكل محافظات مصر.', 'تكلفة الشحن بتختلف حسب المحافظة وبتظهر قبل تأكيد الطلب.', 'بنأكدلك الطلب على الموبايل وبعدها نجهزه ونشحنه.', 'تقدر تتابع حالة الطلب من صفحة تتبع الطلب بالرقم وموبايلك.'],
      ret_page: ['تقدر تلغي الطلب من صفحة التتبع لحد ما يخرج للتوصيل.', 'لو المنتج وصلك فيه مشكلة، كلمنا واتساب في نفس اليوم وهنتصرف.'],
      priv_page: ['بنجمع الاسم والموبايل والعنوان عشان نوصّلك الطلب بس.', 'مش بنشارك بياناتك مع أي طرف تاني.', 'تقدر تطلب مسح بياناتك بالتواصل معانا.'],
      faqs: [['إزاي أطلب؟', 'ضيف المنتجات للسلة واضغط إتمام الطلب. مش لازم تعمل حساب.'], ['إمتى بيتحسب سعر الجملة؟', 'أول ما تطلب 12 قطعة أو أكتر من نفس الصنف، وسعر أقل أكتر من 48 قطعة.'], ['أدفع إزاي؟', 'كاش عند الاستلام أو محافظ إلكترونية أو إنستاباي. مفيش دفع بالفيزا.'], ['أقدر ألغي الطلب؟', 'أيوه، من صفحة تتبع الطلب لحد ما يخرج للتوصيل.']],
    },
    en: {
      shop: 'ElSafeer', home: 'Home', products: 'Products', offers: 'Offers', about: 'About', contact: 'Contact',
      search_ph: 'Search products…', cart: 'Cart', egp: 'EGP', top_strip: 'Delivery across Egypt · Pay by',
      cash: 'Cash', wallets: 'E-wallets', instapay: 'InstaPay', whatsapp: 'WhatsApp',
      hero_badge: '✦ Retail & wholesale · Delivery across Egypt',
      hero_h: 'Everything your home needs <em>in one place</em><br>delivered to your door',
      hero_p: 'Cleaning products, paper goods and cosmetics at shop prices. Wholesale starts at 12 pieces.',
      shop_now: 'Shop now', see_offers: 'See offers', b_cod: 'Cash on delivery', b_track: 'Order tracking', b_cancel: 'Easy cancellation',
      t1: 'Delivery to all governorates', t1s: 'Price depends on your area', t2: 'Cash, e-wallets or InstaPay', t2s: 'No card payments',
      t3: 'Wholesale from 12 pieces', t3s: 'Applied automatically in the cart', t4: 'Cancel before shipping', t4s: 'From the tracking page',
      by_cat: 'Shop by category', by_cat_s: 'Three main categories with sub-categories', browse: 'Browse →',
      best: 'Best sellers', best_s: 'What people order most', newest: 'New arrivals', newest_s: 'Just in', featured: 'Featured products', view_all: 'View all →',
      week_offers: 'This week\'s offers', week_offers_s: 'Discounts on cleaning, paper and cosmetics.', see_all_offers: 'See all offers',
      ws_h: 'Buying for a shop or restaurant? Order wholesale', ws_s: 'The price drops automatically at 12 pieces of the same item.', contact_wa: 'Chat on WhatsApp',
      add_cart: 'Add to cart', out: 'Out of stock', in_stock: 'In stock', pcs: 'pcs', brand: 'Brand', size: 'Size', category: 'Category',
      filter_cat: 'Category', price: 'Price', from: 'From', to: 'To', brands: 'Brand', availability: 'Availability', only_avail: 'In stock only', only_offers: 'On offer',
      sort: 'Sort', s_best: 'Best selling', s_new: 'Newest', s_pa: 'Price: low to high', s_pd: 'Price: high to low', products_n: 'products', all: 'All',
      no_results: 'No matching products', no_results_s: 'Try changing the filters or search.', filters: 'Filters', clear: 'Clear filters',
      variant: 'Type / scent', wholesale_auto: 'Wholesale price is applied automatically', qty_1: 'From', qty_pc: 'pieces', per_piece: 'EGP each', save: 'Save',
      ask_wa: 'Order on WhatsApp', desc: 'Description', specs: 'Specifications', ship_ret: 'Shipping & cancellation', related: 'Related products', related_s: 'You may also like',
      ship_txt: 'We deliver to every governorate. The fee depends on your governorate and shows at checkout. You can cancel from the tracking page until the order ships.',
      cart_h: 'Shopping cart', items: 'items', remove: 'Remove', summary: 'Order summary', subtotal: 'Subtotal', ws_disc: 'Wholesale discount', coupon_disc: 'Coupon discount', shipping: 'Shipping',
      ship_next: 'Calculated at checkout', coupon_ph: 'Discount code', apply: 'Apply', total: 'Total', checkout: 'Checkout', pay_note: 'Pay by cash, e-wallet or InstaPay',
      ws_applied: '✓ Wholesale price applied', cart_empty: 'Your cart is empty', cart_empty_s: 'Add some products and come back.', continue: 'Continue shopping',
      coupon_bad: 'Invalid code', coupon_min: 'Minimum order for this code', coupon_ok: 'Code applied',
      step1: 'Cart', step2: 'Order details', step3: 'Confirm', deliv: 'Delivery details', name: 'Name', name_ph: 'Your full name', phone: 'Mobile number', gov: 'Governorate', area: 'Area',
      choose: 'Choose…', area_ph: 'District or village', address: 'Full address', address_ph: 'Street, building number, landmark', notes: 'Order notes (optional)',
      pay_h: 'Payment method', pay_cash: 'Cash on delivery', pay_wallet: 'E-wallets', pay_insta: 'InstaPay', pay_after: 'We send the details after confirming',
      pay_proof_note: 'If you pay by wallet or InstaPay, upload the transfer screenshot from the order tracking page.', your_order: 'Your order', confirm_order: 'Place order', cancel_note: 'You can cancel before shipping',
      send_to: 'Send the amount to', wallet_no: 'Wallet number', insta_h: 'InstaPay account',
      err_fields: 'Fill in name, mobile, governorate and address', err_phone: 'Invalid mobile number', err_stock: 'Requested quantity not available for', err_gen: 'Something went wrong, try again', sending: 'Sending…',
      done_h: 'Order received 🎉', done_s: 'Order number', done_keep: 'Keep this number and your mobile to track the order.', track_order: 'Track order', upload_proof: 'Upload transfer screenshot', proof_ok: 'Transfer screenshot uploaded',
      track_h: 'Track your order', order_no: 'Order number', find: 'Find', not_found: 'No order matches these details',
      s_new: 'Received', s_confirmed: 'Confirmed', s_preparing: 'Preparing', s_shipped: 'Out for delivery', s_delivered: 'Delivered', s_cancelled: 'Cancelled',
      cancel_order: 'Cancel order', cancel_ok: 'Order cancelled', cancel_confirm: 'Cancel this order?', cancel_info: 'Cancellation is possible until the order is out for delivery.', talk_wa: 'Chat on WhatsApp',
      proof_missing: 'No transfer screenshot yet', proof_sent: 'Transfer screenshot sent', cod_total: 'Total',
      about_h: 'About us', about_p1: 'ElSafeer is a shop for cleaning products, paper goods and cosmetics. We sell retail and wholesale and deliver across Egypt.', about_p2: 'We aim to bring your home essentials at good prices with fast service.',
      contact_h: 'Contact us', c_phone: 'Phone', c_wa: 'WhatsApp', c_addr: 'Address', c_hours: 'Opening hours',
      offers_h: 'Offers & discounts', offers_s: 'Products on discount now', no_offers: 'No offers right now',
      policy_ship: 'Shipping policy', policy_priv: 'Privacy policy', faq: 'FAQ', returns: 'Returns & cancellation',
      menu_cat: 'Categories', account: 'Track', footer_about: 'Cleaning products, paper goods and cosmetics. Retail and wholesale, delivered across Egypt.', rights: 'All rights reserved',
      f_shop: 'Shop', f_care: 'Customer care', f_contact: 'Contact', ws_price: 'Wholesale price', wish: 'Wishlist', wish_h: 'Wishlist', wish_empty: 'No items in your wishlist',
      added: 'Added to cart', pager_prev: '‹', pager_next: '›', loading: 'Loading…', load_err: 'Could not load products. Check your connection and try again.',
      ship_page: ['We deliver to every governorate in Egypt.', 'The shipping fee depends on your governorate and shows before you confirm.', 'We confirm the order by phone, then prepare and ship it.', 'Track your order with the order number and your mobile.'],
      ret_page: ['You can cancel from the tracking page until the order is out for delivery.', 'If there is a problem with an item, message us on WhatsApp the same day.'],
      priv_page: ['We collect name, mobile and address only to deliver your order.', 'We do not share your data with anyone else.', 'You can ask us to delete your data.'],
      faqs: [['How do I order?', 'Add products to the cart and press Checkout. No account needed.'], ['When does wholesale pricing apply?', 'From 12 pieces of the same item, and a lower price from 48.'], ['How do I pay?', 'Cash on delivery, e-wallets or InstaPay. No card payments.'], ['Can I cancel?', 'Yes, from the order tracking page until it goes out for delivery.']],
    },
  };
  const ST = { lang: ls.get('sf_lang', 'ar'), cat: null, cart: ls.get('sf_cart', []), wish: ls.get('sf_wish', []), coupon: null, f: null };
  const t = (k) => (L[ST.lang][k] != null ? L[ST.lang][k] : k);
  const ar = () => ST.lang === 'ar';
  const nm = (o) => (ar() ? o.name_ar : o.name_en || o.name_ar);
  const money = (n) => num(n) + ' ' + t('egp');
  const saveCart = () => { ls.set('sf_cart', ST.cart); };
  window.SFL = { L, t, ST, ar };

  // ---------- catalog ----------
  async function loadCatalog() {
    if (ST.cat) return ST.cat;
    ST.cat = await rpc('sf_catalog');
    return ST.cat;
  }
  const P = (id) => ST.cat.products.find((p) => p.id === Number(id));
  const unit = (p, q) => (p.w2_price != null && q >= p.w2_min ? Number(p.w2_price) : p.w1_price != null && q >= p.w1_min ? Number(p.w1_price) : Number(p.price));
  const setting = (k, d) => (ST.cat && ST.cat.settings && ST.cat.settings[k] != null ? ST.cat.settings[k] : d);
  const catName = (c) => (ar() ? c.name_ar : c.name_en || c.name_ar);
  const topCats = () => ST.cat.categories.filter((c) => !c.parent_id);
  const subCats = (id) => ST.cat.categories.filter((c) => c.parent_id === id);
  const catIds = (id) => [id, ...subCats(id).map((c) => c.id)];
  function cartCalc() {
    let sub = 0, full = 0, count = 0;
    const lines = ST.cart.map((l) => {
      const p = P(l.id); if (!p) return null;
      const q = Math.min(l.qty, Math.max(1, p.stock));
      const u = unit(p, q); sub += u * q; full += Number(p.price) * q; count += q;
      return { l, p, q, u, ws: u < Number(p.price) };
    }).filter(Boolean);
    return { lines, sub, wd: full - sub, count };
  }

  // ---------- views ----------
  const waLink = (msg) => 'https://wa.me/' + String(setting('shop_whatsapp', '')).replace(/\D/g, '') + (msg ? '?text=' + encodeURIComponent(msg) : '');
  const isPlaceholder = (v) => { const d = String(v || '').replace(/\D/g, ''); return !d || /^(?:0*1000000000|20?1000000000|0+)$/.test(d); };
  const realPhone = () => (isPlaceholder(setting('shop_phone', '')) ? '' : String(setting('shop_phone', '')).trim());
  const realWa = () => (isPlaceholder(setting('shop_whatsapp', '')) ? realPhone() : String(setting('shop_whatsapp', '')).trim());
  function pimg(p) {
    return p.img ? `<img src="${p.img}" alt="${esc(nm(p))}" loading="lazy">` : art(p.art_kind, p.art_color, shade(p.art_color));
  }
  function shade(hex) {
    const n = parseInt(String(hex).replace('#', ''), 16); if (isNaN(n)) return '#1F6B53';
    const r = Math.max(0, (n >> 16) - 35), g = Math.max(0, ((n >> 8) & 255) - 35), b = Math.max(0, (n & 255) - 35);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function discPct(p) { return p.old_price && Number(p.old_price) > Number(p.price) ? Math.round((1 - p.price / p.old_price) * 100) : 0; }
  function pcard(p) {
    const d = discPct(p), soldout = p.stock <= 0, fav = ST.wish.includes(p.id);
    return `<article class="pcard" data-go="#/p/${p.id}">
      <div class="pimg">${pimg(p)}${d ? `<span class="tag">-${d}%</span>` : ''}${soldout ? `<span class="out-tag">${t('out')}</span>` : ''}
        <span class="fav" data-act="wish" data-id="${p.id}" title="${t('wish')}"><svg width="15" height="15" viewBox="0 0 24 24" fill="${fav ? '#B4402F' : 'none'}" stroke="${fav ? '#B4402F' : '#6A7585'}" stroke-width="1.8"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z"/></svg></span></div>
      <div class="pbody"><span class="br">${esc(p.brand)}</span><h4>${esc(nm(p))}</h4>
        <div class="prow"><b>${money(p.price)}</b>${d ? `<s>${money(p.old_price)}</s>` : ''}</div></div>
      <button class="add" data-act="add" data-id="${p.id}" ${soldout ? 'disabled' : ''}>${soldout ? t('out') : t('add_cart')}</button></article>`;
  }
  const icoSearch = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  const icoCart = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M4 5h2l2.2 10.2a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.5L21 8H7"/><circle cx="10" cy="20" r="1.3" fill="#fff"/><circle cx="18" cy="20" r="1.3" fill="#fff"/></svg>';
  const icoHeart = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6A7585" stroke-width="1.8"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z"/></svg>';
  const icoCheck = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1F3A5F" stroke-width="2.4"><path d="M4 12.5l5 5L20 6.5"/></svg>';
  const icoWa = '<svg width="15" height="15" viewBox="0 0 24 24" fill="#1F3A5F"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1-1-.3-2.5-1-3.9-2.5-1.4-1.4-2.1-2.9-2.4-3.9-.2-.7-.2-1.2-.1-1.7.1-.5.7-1.5 1.3-1.7.3-.1.6 0 .8.1.2.1 1 1.9 1.1 2.1.1.2 0 .4-.1.6l-.5.7c-.1.2-.2.3 0 .6.4.7 1 1.3 1.7 1.7.3.2.4.1.6-.1l.6-.6c.2-.2.4-.2.6-.1.2.1 1.9.9 2.1 1.1.1.1.2.4.1.6z"/></svg>';

  const icoMenu = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  function drawer(active) {
    const nav = [['#/', t('home'), 'home'], ['#/products', t('products'), 'products'], ['#/offers', t('offers'), 'offers'], ['#/about', t('about'), 'about'], ['#/contact', t('contact'), 'contact']];
    const links = [['#/track', t('track_order')], ['#/wishlist', t('wish')], ['#/wholesale', ar() ? 'الجملة' : 'Wholesale'], ['#/cart', t('cart')]];
    return `<div class="dwrap" id="dwrap" aria-hidden="true"><div class="dovl" data-act="dclose"></div>
      <aside class="drawer" role="dialog" aria-modal="true" aria-label="${ar() ? 'القائمة' : 'Menu'}">
        <div class="dhead"><b>${ar() ? 'القائمة' : 'Menu'}</b><button class="dclose" type="button" data-act="dclose" aria-label="${ar() ? 'إغلاق' : 'Close'}">✕</button></div>
        <nav class="dnav">${nav.map((n) => `<a href="${n[0]}" class="${active === n[2] ? 'on' : ''}">${n[1]}</a>`).join('')}</nav>
        <div class="dsep"></div>
        ${links.map((l) => `<a class="dlink" href="${l[0]}">${l[1]}</a>`).join('')}
        <div class="dsep"></div>
        <div class="drow"><span>${ar() ? 'اللغة' : 'Language'}</span><span class="dlang" data-act="lang"><i class="${ar() ? 'on' : ''}">ع</i><i class="${ar() ? '' : 'on'}">EN</i></span></div>
        ${realPhone() ? `<div class="drow"><span>${t('whatsapp')}</span><span dir="ltr">${esc(realPhone())}</span></div>` : ''}
      </aside></div>`;
  }
  function header(active) {
    const nav = [['#/', t('home'), 'home'], ['#/products', t('products'), 'products'], ['#/offers', t('offers'), 'offers'], ['#/about', t('about'), 'about'], ['#/contact', t('contact'), 'contact']];
    const cc = cartCalc().count;
    return `<div class="topbar">${t('top_strip')} <b>${t('cash')}</b> ${ar() ? 'أو' : '/'} <b>${t('wallets')}</b> ${ar() ? 'أو' : '/'} <b>${t('instapay')}</b> ${realPhone() ? `· ${t('whatsapp')} <b dir="ltr">${esc(realPhone())}</b>` : ''}</div>
    <header class="hdr"><div class="wrap hdr-in">
      <button class="menu-btn" type="button" data-act="dopen" aria-label="${ar() ? 'القائمة' : 'Menu'}" aria-expanded="false">${icoMenu}</button>
      <a class="brand" href="#/"><img src="logo-header.svg" alt="السفير" style="height:48px;width:auto;display:block"></a>
      <nav>${nav.map((n) => `<a href="${n[0]}" class="${active === n[2] ? 'on' : ''}">${n[1]}</a>`).join('')}</nav>
      <div class="hdr-actions">
        <form class="search" data-form="search">${icoSearch}<input id="hq" placeholder="${t('search_ph')}" style="border:0;background:none;outline:0;font:inherit;width:100%;color:inherit"></form>
        <div class="lang" data-act="lang"><i class="${ar() ? 'on' : ''}">ع</i><i class="${ar() ? '' : 'on'}">EN</i></div>
        <a class="iconbtn" href="#/wishlist" title="${t('wish')}">${icoHeart}${ST.wish.length ? `<span class="dot" style="background:#6A7585">${ST.wish.length}</span>` : ''}</a>
        <a class="cartbtn" href="#/cart">${icoCart}<span>${t('cart')}</span><span class="cnt">${cc}</span></a>
      </div></div>
      <form class="msearch" data-form="search">${icoSearch}<input placeholder="${t('search_ph')}" aria-label="${t('search_ph')}"></form>
      ${drawer(active)}
    </header>`;
  }
  function bottomTabs(active) {
    const ic = {
      home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
      products: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
      cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h2l2.2 10.2a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.5L21 8H7"/><circle cx="10" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>',
      track: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>',
      more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
    };
    const cc = cartCalc().count;
    return `<div class="bottom-tabs noprint">
      <a href="#/" class="${active === 'home' ? 'on' : ''}">${ic.home}${t('home')}</a>
      <a href="#/products" class="${active === 'products' ? 'on' : ''}">${ic.products}${t('products')}</a>
      <a href="#/cart" class="${active === 'cart' ? 'on' : ''}">${ic.cart}${t('cart')}${cc ? `<span class="dot" style="top:-4px;inset-inline-start:30px;left:auto">${cc}</span>` : ''}</a>
      <a href="#/track" class="${active === 'track' ? 'on' : ''}">${ic.track}${t('account')}</a>
      <a href="#/contact" class="${active === 'contact' ? 'on' : ''}">${ic.more}${t('contact')}</a></div>`;
  }
  function footer() {
    return `<footer><div class="wrap"><div class="fgrid">
      <div><div style="margin-bottom:14px"><img src="logo-header-white.svg" alt="السفير" style="height:44px;width:auto;display:block"></div>
        <p style="font-size:13.5px;line-height:1.9;max-width:280px;color:#A9BAB4">${t('footer_about')}</p>
        <div class="paychips" style="margin-top:16px"><span>${t('pay_cash')}</span><span>${t('wallets')}</span><span>${t('instapay')}</span></div></div>
      <div><h5>${t('f_shop')}</h5><ul><li><a href="#/about">${t('about')}</a></li><li><a href="#/contact">${t('contact')}</a></li><li><a href="#/offers">${t('offers')}</a></li><li><a href="#/track">${t('track_order')}</a></li></ul></div>
      <div><h5>${t('f_care')}</h5><ul><li><a href="#/page/shipping">${t('policy_ship')}</a></li><li><a href="#/page/returns">${t('returns')}</a></li><li><a href="#/page/faq">${t('faq')}</a></li><li><a href="#/page/privacy">${t('policy_priv')}</a></li></ul></div>
      <div><h5>${t('f_contact')}</h5><ul>${realPhone() ? `<li>${t('whatsapp')}: <span dir="ltr">${esc(realPhone())}</span></li>` : ''}<li>${esc(setting('shop_address', ''))}</li><li>${esc(setting('hours', ''))}</li></ul></div>
      </div><div class="fbot"><span>© 2026 ${t('shop')} — ${t('rights')}</span><span>${ar() ? 'عربي / English' : 'English / عربي'}</span></div></div></footer>`;
  }
  const secProducts = (title, sub, arr, link) => arr.length ? `<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>${title}</h2><p>${sub}</p></div><a href="${link || '#/products'}">${t('view_all')}</a></div><div class="grid4">${arr.map(pcard).join('')}</div></div></section>` : '';

  function vHome() {
    const ps = ST.cat.products;
    const bestSellers = [...ps].sort((a, b) => b.sold - a.sold || (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).slice(0, 4);
    const newest = [...ps].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 4);
    const feat = ps.filter((p) => p.featured).slice(0, 4);
    const offersN = ps.filter((p) => discPct(p) > 0).length;
    const cats = topCats();
    const tints = ['#E6ECF4', '#EDF0F6', '#F6ECEA'];
    const kinds = [['bottle', '#2E8B6F'], ['roll', '#7BA7C9'], ['tube', '#B56A9C']];
    return `<div class="wrap"><section class="hero"><div class="txt"><span class="chip" style="align-self:flex-start">${t('hero_badge')}</span>
      <h1>${t('hero_h')}</h1><p>${t('hero_p')}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn pri" href="#/products">${t('shop_now')}</a><a class="btn out" href="#/offers">${t('see_offers')}</a></div>
      <div class="badges"><div>${icoCheck} ${t('b_cod')}</div><div>${icoCheck} ${t('b_track')}</div><div>${icoCheck} ${t('b_cancel')}</div></div></div>
      <div class="art"><div class="glow"></div>
        <div class="b" style="inset-inline-start:8%;top:18%;height:250px">${art('bottle', '#2E8B6F', '#1F6B53').replace('<svg', '<svg style="height:250px"')}</div>
        <div class="b" style="inset-inline-start:38%;top:34%">${art('jar', '#3B6FB6', '#2B5390').replace('<svg', '<svg style="height:200px"')}</div>
        <div class="b" style="inset-inline-start:64%;top:14%">${art('tissue', '#D98A9B', '#B96679').replace('<svg', '<svg style="height:160px"')}</div></div></section>
      <div class="trust"><div><span class="ic">1</span><span><b>${t('t1')}</b><span class="muted tiny">${t('t1s')}</span></span></div>
      <div><span class="ic">2</span><span><b>${t('t2')}</b><span class="muted tiny">${t('t2s')}</span></span></div>
      <div><span class="ic">3</span><span><b>${t('t3')}</b><span class="muted tiny">${t('t3s')}</span></span></div>
      <div><span class="ic">4</span><span><b>${t('t4')}</b><span class="muted tiny">${t('t4s')}</span></span></div></div></div>
    <section class="sec"><div class="wrap"><div class="sec-h"><div><h2>${t('by_cat')}</h2><p>${t('by_cat_s')}</p></div></div><div class="cats">
      ${cats.map((c, i) => `<a class="cat" href="#/products?cat=${c.id}" style="background:${tints[i % 3]}"><div><h3>${esc(catName(c))}</h3><p>${subCats(c.id).slice(0, 3).map((s) => esc(catName(s))).join('، ')}</p><span class="go">${t('browse')}</span></div>${art(kinds[i % 3][0], kinds[i % 3][1], shade(kinds[i % 3][1]))}</a>`).join('')}</div></div></section>
    ${secProducts(t('best'), t('best_s'), bestSellers)}
    ${offersN ? `<div class="wrap"><div class="offer"><div><h2>${t('week_offers')}</h2><p>${t('week_offers_s')}</p><a class="btn amber" href="#/offers">${t('see_all_offers')}</a></div></div></div>` : ''}
    ${secProducts(t('newest'), t('newest_s'), newest)}
    ${feat.length ? secProducts(t('featured'), '', feat) : ''}
    <div class="wrap" style="margin-top:20px"><div class="wholesale"><div><h3>${t('ws_h')}</h3><span class="muted small">${t('ws_s')}</span></div><a class="btn pri" target="_blank" rel="noopener" href="${waLink()}">${t('contact_wa')}</a></div></div>`;
  }

  // products list with filters
  function parseQS(q) { const o = {}; (q || '').split('&').filter(Boolean).forEach((kv) => { const [k, v] = kv.split('='); o[k] = decodeURIComponent(v || ''); }); return o; }
  function qsStr(o) { return Object.entries(o).filter(([, v]) => v !== '' && v != null && v !== false).map(([k, v]) => k + '=' + encodeURIComponent(v === true ? '1' : v)).join('&'); }
  function vProducts(qs, mode) {
    const f = parseQS(qs);
    const ps0 = mode === 'offers' ? ST.cat.products.filter((p) => discPct(p) > 0) : ST.cat.products;
    let ps = ps0.slice();
    if (f.cat) { const ids = catIds(Number(f.cat)); ps = ps.filter((p) => ids.includes(p.category_id)); }
    if (f.q) { const q = f.q.toLowerCase(); ps = ps.filter((p) => (p.name_ar + ' ' + (p.name_en || '') + ' ' + (p.brand || '')).toLowerCase().includes(q)); }
    if (f.min) ps = ps.filter((p) => Number(p.price) >= Number(f.min));
    if (f.max) ps = ps.filter((p) => Number(p.price) <= Number(f.max));
    if (f.brand) ps = ps.filter((p) => p.brand === f.brand);
    if (f.av) ps = ps.filter((p) => p.stock > 0);
    if (f.off && mode !== 'offers') ps = ps.filter((p) => discPct(p) > 0);
    const so = f.sort || 'best';
    ps.sort(so === 'pa' ? (a, b) => a.price - b.price : so === 'pd' ? (a, b) => b.price - a.price : so === 'new' ? (a, b) => new Date(b.created_at) - new Date(a.created_at) : (a, b) => b.sold - a.sold || b.id - a.id);
    const PER = 12, pages = Math.max(1, Math.ceil(ps.length / PER)), pg = Math.min(Math.max(1, Number(f.pg) || 1), pages);
    const shown = ps.slice((pg - 1) * PER, pg * PER);
    const base = mode === 'offers' ? '#/offers' : '#/products';
    const mk = (patch) => base + '?' + qsStr({ ...f, pg: '', ...patch });
    const brands = [...new Set(ps0.map((p) => p.brand).filter(Boolean))];
    const curTop = f.cat ? (ST.cat.categories.find((c) => c.id === Number(f.cat)) || {}) : null;
    const topId = curTop ? (curTop.parent_id || curTop.id) : null;
    const catBox = mode === 'offers' ? '' : `<div class="box"><h5>${t('filter_cat')}</h5>
      <a class="opt" href="${mk({ cat: '' })}"><span class="cb ${!f.cat ? 'on' : ''}"></span>${t('all')}<span class="n">${ST.cat.products.length}</span></a>
      ${topCats().map((c) => `<a class="opt" href="${mk({ cat: c.id })}"><span class="cb ${Number(f.cat) === c.id ? 'on' : ''}"></span>${esc(catName(c))}<span class="n">${ST.cat.products.filter((p) => catIds(c.id).includes(p.category_id)).length}</span></a>
        ${topId === c.id ? subCats(c.id).map((s) => `<a class="opt sub" href="${mk({ cat: s.id })}"><span class="cb ${Number(f.cat) === s.id ? 'on' : ''}"></span>${esc(catName(s))}<span class="n">${ST.cat.products.filter((p) => p.category_id === s.id).length}</span></a>`).join('') : ''}`).join('')}</div>`;
    const title = mode === 'offers' ? t('offers_h') : curTop && curTop.id ? catName(curTop) : f.q ? '"' + esc(f.q) + '"' : t('products');
    const chips = [f.brand && `<a class="chip" href="${mk({ brand: '' })}">${esc(f.brand)} ✕</a>`, f.av && `<a class="chip" href="${mk({ av: '' })}">${t('only_avail')} ✕</a>`, f.q && `<a class="chip" href="${mk({ q: '' })}">"${esc(f.q)}" ✕</a>`].filter(Boolean).join('');
    return `<div class="wrap"><div class="crumb"><a href="#/">${t('home')}</a><i>‹</i><b>${title}</b></div>
      <div class="layout"><aside class="side" id="side">${catBox}
        <div class="box"><h5>${t('price')}</h5><form data-form="price" class="fg" style="gap:8px"><input class="field" name="min" type="number" placeholder="${t('from')}" value="${esc(f.min || '')}"><input class="field" name="max" type="number" placeholder="${t('to')}" value="${esc(f.max || '')}"><button class="btn out sm" style="grid-column:1/-1">${t('apply')}</button></form></div>
        ${brands.length ? `<div class="box"><h5>${t('brands')}</h5>${brands.map((b) => `<a class="opt" href="${mk({ brand: f.brand === b ? '' : b })}"><span class="cb ${f.brand === b ? 'on' : ''}"></span>${esc(b)}</a>`).join('')}</div>` : ''}
        <div class="box"><h5>${t('availability')}</h5><a class="opt" href="${mk({ av: f.av ? '' : '1' })}"><span class="cb ${f.av ? 'on' : ''}"></span>${t('only_avail')}</a>${mode === 'offers' ? '' : `<a class="opt" href="${mk({ off: f.off ? '' : '1' })}"><span class="cb ${f.off ? 'on' : ''}"></span>${t('only_offers')}</a>`}</div></aside>
      <div><div class="toolbar"><h2 style="font-size:22px">${title}</h2><span class="muted small">${ps.length} ${t('products_n')}</span>
        <div style="margin-inline-start:auto;display:flex;gap:10px;align-items:center;flex-wrap:wrap">${chips}<button class="btn out sm" data-act="togglefilters" style="display:none" id="fbtn">${t('filters')}</button>
        <select class="field" style="width:auto;padding:8px 12px" data-act="sort">${[['best', 's_best'], ['new', 's_new'], ['pa', 's_pa'], ['pd', 's_pd']].map(([v, k]) => `<option value="${v}" ${so === v ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></div></div>
        ${shown.length ? `<div class="grid3">${shown.map(pcard).join('')}</div>` : `<div class="empty"><h3>${t(mode === 'offers' ? 'no_offers' : 'no_results')}</h3><p>${t('no_results_s')}</p><a class="btn out" style="margin-top:14px" href="${base}">${t('clear')}</a></div>`}
        ${pages > 1 ? `<div class="pager">${Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === pg ? 'on' : ''}" data-go="${mk({ pg: i + 1 })}">${i + 1}</button>`).join('')}</div>` : ''}</div></div></div>`;
  }

  async function vProduct(id) {
    const p = P(id); if (!p) return `<div class="wrap empty"><h3>${t('no_results')}</h3><a class="btn out" href="#/products">${t('products')}</a></div>`;
    const sel = ST.sel && ST.sel.id === p.id ? ST.sel : (ST.sel = { id: p.id, variant: (p.variants || [])[0] || null, qty: 1 });
    const d = discPct(p);
    const rel = ST.cat.products.filter((x) => x.category_id === p.category_id && x.id !== p.id).slice(0, 4);
    const cat = ST.cat.categories.find((c) => c.id === p.category_id);
    const tiers = [[1, (p.w1_price != null ? p.w1_min - 1 : null), p.price]];
    const uq = unit(p, sel.qty);
    const wsRows = (p.w1_price != null ? `<tr><td>${t('qty_1')} 1 — ${p.w1_min - 1} ${t('qty_pc')}</td><td>${money(p.price)}</td></tr><tr><td>${t('qty_1')} ${p.w1_min} ${t('qty_pc')}</td><td style="color:var(--primary)">${num(p.w1_price)} ${t('per_piece')}</td></tr>` : '') + (p.w2_price != null ? `<tr><td>${t('qty_1')} ${p.w2_min} ${t('qty_pc')}</td><td style="color:var(--primary)">${num(p.w2_price)} ${t('per_piece')}</td></tr>` : '');
    return `<div class="wrap"><div class="crumb"><a href="#/">${t('home')}</a><i>‹</i><a href="#/products${cat ? '?cat=' + cat.id : ''}">${cat ? esc(catName(cat)) : t('products')}</a><i>‹</i><b>${esc(nm(p))}</b></div>
      <div class="pd"><div class="gal"><div class="main" id="gmain">${pimg(p).replace('loading="lazy"', '').replace('<svg', '<svg style="height:350px"')}</div></div>
        <div class="info"><span class="chip">${esc(p.brand)}</span><h1>${esc(nm(p))}</h1>
          <div class="stars"><span style="color:${p.stock > 0 ? 'var(--primary)' : 'var(--danger)'};font-weight:700">● ${p.stock > 0 ? t('in_stock') + (p.stock <= 10 ? ' (' + p.stock + ' ' + t('pcs') + ')' : '') : t('out')}</span></div>
          <div class="price"><b id="pprice">${money(uq)}</b>${d ? `<s>${money(p.old_price)}</s><span class="chip" style="background:var(--amber-soft);color:#8A6420">${t('save')} ${num(p.old_price - p.price)}</span>` : ''}</div>
          <p class="muted" id="pdesc" style="font-size:14.5px"></p>
          ${(p.variants || []).length ? `<h5 style="margin:18px 0 6px;font-size:14px">${t('variant')}</h5><div class="var">${p.variants.map((v) => `<button class="${sel.variant === v ? 'on' : ''}" data-act="variant" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>` : ''}
          ${wsRows ? `<div class="tier"><b class="small">${t('wholesale_auto')}</b><table>${wsRows}</table></div>` : ''}
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div class="qty"><button data-act="pq" data-d="-1">−</button><span id="pqty">${sel.qty}</span><button data-act="pq" data-d="1">+</button></div>
            <button class="btn pri" style="flex:1;min-width:160px" data-act="addsel" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? t('out') : t('add_cart')}</button>
            <button class="iconbtn" style="width:50px;height:50px" data-act="wish" data-id="${p.id}">${icoHeart}</button></div>
          <a class="btn out" style="width:100%;margin-top:12px" target="_blank" rel="noopener" href="${waLink((ar() ? 'عايز أطلب: ' : 'I want to order: ') + nm(p))}">${icoWa} ${t('ask_wa')}</a></div></div>
      <div class="tabs"><span class="on">${t('specs')}</span></div>
      <div class="spec"><div><span class="muted">${t('brand')}</span><b>${esc(p.brand || '-')}</b></div><div><span class="muted">${t('size')}</span><b>${esc(p.size || '-')}</b></div><div><span class="muted">${t('category')}</span><b>${cat ? esc(catName(cat)) : '-'}</b></div></div>
      <div class="tabs"><span class="on">${t('ship_ret')}</span></div><p class="muted" style="padding-top:14px;font-size:14px">${t('ship_txt')}</p></div>
      ${secProducts(t('related'), t('related_s'), rel, cat ? '#/products?cat=' + cat.id : '')}`;
  }
  async function fillDesc(id) {
    try { const d = await rpc('sf_product', { pid: Number(id) }); if (!d) return; const el = document.getElementById('pdesc'); if (el) el.textContent = (ar() ? d.desc_ar : d.desc_en || d.desc_ar) || '';
      if (d.img) { const m = document.getElementById('gmain'); if (m && !m.querySelector('img')) m.innerHTML = `<img src="${d.img}" alt="">`; else if (m && m.querySelector('img')) m.querySelector('img').src = d.img; } } catch (e) {}
  }

  function vCart() {
    const c = cartCalc();
    if (!c.lines.length) return `<div class="wrap"><div class="empty"><h3>${t('cart_empty')}</h3><p>${t('cart_empty_s')}</p><a class="btn pri" style="margin-top:14px" href="#/products">${t('continue')}</a></div></div>`;
    const cd = ST.coupon ? ST.coupon.discount : 0;
    return `<div class="wrap"><div class="crumb"><a href="#/">${t('home')}</a><i>‹</i><b>${t('cart_h')}</b></div>
      <h1 style="font-size:28px;margin-top:14px">${t('cart_h')} <span class="muted small" style="font-weight:400">(${c.count} ${t('items')})</span></h1>
      <div class="cl"><div class="card">${c.lines.map((x, i) => `<div class="ci"><a class="th" href="#/p/${x.p.id}">${pimg(x.p)}</a>
        <div><b>${esc(nm(x.p))}</b><div class="muted small">${esc(x.p.brand)}${x.l.variant ? ' · ' + esc(x.l.variant) : ''} · ${money(x.u)}</div>${x.ws ? `<span class="ws">${t('ws_applied')}</span>` : ''}</div>
        <div class="qty"><button data-act="cq" data-i="${i}" data-d="-1">−</button><span>${x.q}</span><button data-act="cq" data-i="${i}" data-d="1">+</button></div>
        <div style="text-align:end"><b>${money(x.u * x.q)}</b><div class="small" style="color:var(--danger);margin-top:4px;cursor:pointer" data-act="crm" data-i="${i}">${t('remove')}</div></div></div>`).join('')}</div>
      <aside class="card sum"><h4 style="margin-bottom:10px">${t('summary')}</h4>
        <div class="r"><span class="muted">${t('subtotal')}</span><span>${money(c.sub + c.wd)}</span></div>
        ${c.wd > 0 ? `<div class="r"><span class="muted">${t('ws_disc')}</span><span style="color:var(--primary)">− ${money(c.wd)}</span></div>` : ''}
        ${cd ? `<div class="r"><span class="muted">${t('coupon_disc')} (${esc(ST.coupon.code)})</span><span style="color:var(--primary)">− ${money(cd)}</span></div>` : ''}
        <div class="r"><span class="muted">${t('shipping')}</span><span>${t('ship_next')}</span></div>
        <form class="coupon" data-form="coupon"><input class="field" name="code" placeholder="${t('coupon_ph')}" style="border-style:dashed"><button class="btn out sm">${t('apply')}</button></form>
        <div class="r tot"><span>${t('total')}</span><span>${money(c.sub - cd)}</span></div>
        <a class="btn pri" style="width:100%;margin-top:16px" href="#/checkout">${t('checkout')}</a>
        <p class="tiny muted" style="text-align:center;margin-top:10px">${t('pay_note')}</p></aside></div></div>`;
  }

  function stepsBar(n) { return `<div class="steps"><span class="on"><b>1</b>${t('step1')}</span><i></i><span class="${n >= 2 ? 'on' : ''}"><b>2</b>${t('step2')}</span><i></i><span class="${n >= 3 ? 'on' : ''}"><b>3</b>${t('step3')}</span></div>`; }
  function vCheckout() {
    const c = cartCalc();
    if (!c.lines.length) return vCart();
    const cd = ST.coupon ? ST.coupon.discount : 0;
    const f = ST.form || (ST.form = { pay: 'cash' });
    const fee = shipFee(f.gov);
    return `<div class="wrap">${stepsBar(2)}<div class="cl"><div style="display:flex;flex-direction:column;gap:20px">
      <form id="cform" class="card" style="padding:24px" data-form="order"><h4 style="margin-bottom:16px">${t('deliv')}</h4>
        <div class="fg"><div class="fld">${t('name')}<input class="field" name="name" placeholder="${t('name_ph')}" value="${esc(f.name || '')}" autocomplete="name"></div>
          <div class="fld">${t('phone')}<input class="field" name="phone" placeholder="01xxxxxxxxx" inputmode="tel" dir="ltr" value="${esc(f.phone || '')}" autocomplete="tel"></div>
          <div class="fld">${t('gov')}<select class="field" name="gov" data-act="gov"><option value="">${t('choose')}</option>${ST.cat.areas.map((a) => `<option value="${esc(a.gov_ar)}" ${f.gov === a.gov_ar ? 'selected' : ''}>${esc(ar() ? a.gov_ar : a.gov_en || a.gov_ar)}</option>`).join('')}</select></div>
          <div class="fld">${t('area')}<input class="field" name="area" placeholder="${t('area_ph')}" value="${esc(f.area || '')}"></div></div>
        <div class="fld" style="margin-top:16px">${t('address')}<input class="field" name="address" placeholder="${t('address_ph')}" value="${esc(f.address || '')}"></div>
        <div class="fld" style="margin-top:16px">${t('notes')}<textarea class="field" name="notes">${esc(f.notes || '')}</textarea></div></form>
      <div class="card" style="padding:24px"><h4 style="margin-bottom:16px">${t('pay_h')}</h4><div class="pay">
        ${[['cash', t('pay_cash'), ''], ['wallet', t('pay_wallet'), t('pay_after')], ['instapay', t('pay_insta'), t('pay_after')]].map(([v, l, s]) => `<label class="${f.pay === v ? 'on' : ''}" data-act="pay" data-v="${v}"><span class="rad"></span><b>${l}</b><span class="muted small">${s}</span></label>`).join('')}</div>
        <div class="note">${t('pay_proof_note')}</div></div></div>
      <aside class="card sum"><h4 style="margin-bottom:10px">${t('your_order')}</h4>
        <div class="r"><span class="muted">${c.count} ${t('items')}</span><span>${money(c.sub)}</span></div>
        ${cd ? `<div class="r"><span class="muted">${t('coupon_disc')}</span><span style="color:var(--primary)">− ${money(cd)}</span></div>` : ''}
        <div class="r"><span class="muted">${t('shipping')}${f.gov ? ' · ' + esc(f.gov) : ''}</span><span>${f.gov ? money(fee) : t('ship_next')}</span></div>
        <div class="r tot"><span>${t('total')}</span><span>${money(c.sub - cd + fee)}</span></div>
        <button class="btn pri" style="width:100%;margin-top:16px" data-act="place" id="placebtn">${t('confirm_order')}</button>
        <p class="tiny muted" style="text-align:center;margin-top:10px">${t('cancel_note')}</p></aside></div></div>`;
  }
  function shipFee(gov) { const a = ST.cat.areas.find((x) => x.gov_ar === gov); return a ? Number(a.fee) : 0; }
  function readForm() {
    const fm = document.getElementById('cform'); if (!fm) return;
    ['name', 'phone', 'gov', 'area', 'address', 'notes'].forEach((k) => { if (fm.elements[k]) ST.form[k] = fm.elements[k].value; });
  }

  const STEPS = ['new', 'confirmed', 'preparing', 'shipped', 'delivered'];
  function dtime(s) { try { return new Date(s).toLocaleString(ar() ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return ''; } }
  function vDone(code) {
    const last = ls.get('sf_last', {});
    const o = last.code === code ? last : { code };
    const pay = o.payment;
    return `<div class="wrap"><div class="card tw" style="text-align:center">${stepsBar(3)}
      <h2 style="font-size:26px;margin:18px 0 8px">${t('done_h')}</h2><p class="muted">${t('done_s')}</p><div style="font-size:34px;font-family:'Noto Kufi Arabic';font-weight:700;color:var(--primary);margin:6px 0" dir="ltr">${esc(code)}</div>
      ${o.total ? `<p style="font-size:16px"><b>${t('cod_total')}: ${money(o.total)}</b></p>` : ''}<p class="muted small">${t('done_keep')}</p>
      ${pay && pay !== 'cash' ? `<div class="note" style="text-align:start"><b>${t('send_to')}</b><br>${pay === 'wallet' ? `${t('wallet_no')}: <b dir="ltr">${esc(setting('wallet_number', ''))}</b>` : `${t('insta_h')}: <b dir="ltr">${esc(setting('instapay_handle', ''))}</b>`}</div>
        <label class="up" style="margin-top:14px"><input type="file" accept="image/*" hidden data-act="proof" data-code="${esc(code)}"><span id="proofmsg">${t('upload_proof')}</span></label>` : ''}
      <div style="display:flex;gap:12px;margin-top:20px;flex-wrap:wrap"><a class="btn pri" style="flex:1" href="#/track">${t('track_order')}</a><a class="btn out" style="flex:1" href="#/products">${t('continue')}</a></div></div></div>`;
  }
  function vTrack(qs) {
    const last = ls.get('sf_last', {});
    const f = parseQS(qs); const code = f.code || last.code || '', phone = f.phone || last.phone || '';
    return `<div class="wrap"><div class="card tw"><h2 style="font-size:22px;margin-bottom:14px">${t('track_h')}</h2>
      <form data-form="track" class="fg" style="align-items:end"><div class="fld">${t('order_no')}<input class="field" name="code" dir="ltr" placeholder="SF-10001" value="${esc(code)}"></div><div class="fld">${t('phone')}<input class="field" name="phone" dir="ltr" inputmode="tel" value="${esc(phone)}"></div>
      <button class="btn pri" style="grid-column:1/-1">${t('find')}</button></form><div id="trackres" style="margin-top:20px"></div></div></div>`;
  }
  function trackHtml(o, phone) {
    const idx = STEPS.indexOf(o.status), canc = o.status === 'cancelled';
    const logT = {}; (o.log || []).forEach((x) => { logT[x.s] = x.t; });
    const pct = idx <= 0 ? 0 : (idx / (STEPS.length - 1)) * 80;
    return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><h3 dir="ltr" style="font-size:20px">#${esc(o.code)}</h3><span class="muted small">${dtime(o.created_at)}</span></div><span class="pill p-${o.status}">${t('s_' + o.status)}</span></div>
      ${canc ? '' : `<div class="tl"><div class="prog" style="width:${pct}%"></div>${STEPS.map((s, i) => `<div class="st ${i <= idx ? 'on' : ''} ${i === idx ? 'cur' : ''}"><b>${i < idx ? '✓' : i + 1}</b>${t('s_' + s)}<span>${logT[s] ? dtime(logT[s]) : ''}</span></div>`).join('')}</div>`}
      <div style="margin-top:20px">${(o.items || []).map((i) => `<div class="it"><span>${esc(ar() ? i.name_ar : i.name_en || i.name_ar)}${i.variant ? ' (' + esc(i.variant) + ')' : ''} × ${i.qty}</span><b>${money(i.unit * i.qty)}</b></div>`).join('')}
        ${o.coupon_discount > 0 ? `<div class="it"><span>${t('coupon_disc')}</span><b>− ${money(o.coupon_discount)}</b></div>` : ''}
        <div class="it"><span>${t('shipping')}</span><b>${money(o.shipping)}</b></div>
        <div class="it" style="border:0;font-weight:700;font-size:16px"><span>${t('cod_total')} · ${t({ cash: 'pay_cash', wallet: 'pay_wallet', instapay: 'pay_insta' }[o.payment])}</span><b>${money(o.total)}</b></div></div>
      ${o.payment !== 'cash' && !canc ? `<div class="note">${o.has_proof ? '✓ ' + t('proof_sent') : t('proof_missing')} ${o.payment === 'wallet' ? `· ${t('wallet_no')}: <b dir="ltr">${esc(setting('wallet_number', ''))}</b>` : `· ${t('insta_h')}: <b dir="ltr">${esc(setting('instapay_handle', ''))}</b>`}</div>
        <label class="up" style="margin-top:12px"><input type="file" accept="image/*" hidden data-act="proof" data-code="${esc(o.code)}" data-phone="${esc(phone)}"><span>${t('upload_proof')}</span></label>` : ''}
      <div style="display:flex;gap:12px;margin-top:20px;flex-wrap:wrap">${['new', 'confirmed', 'preparing'].includes(o.status) ? `<button class="btn danger" style="flex:1" data-act="cancelorder" data-code="${esc(o.code)}" data-phone="${esc(phone)}">${t('cancel_order')}</button>` : ''}
        <a class="btn out" style="flex:1" target="_blank" rel="noopener" href="${waLink((ar() ? 'بخصوص طلب ' : 'About order ') + o.code)}">${icoWa} ${t('talk_wa')}</a></div>
      <p class="tiny muted" style="margin-top:10px">${t('cancel_info')}</p>`;
  }
  function vInfo(kind) {
    if (kind === 'about') return `<div class="wrap page prose"><h1>${t('about_h')}</h1><p>${t('about_p1')}</p><p>${t('about_p2')}</p><a class="btn pri" href="#/products">${t('shop_now')}</a></div>`;
    if (kind === 'contact') return `<div class="wrap page prose"><h1>${t('contact_h')}</h1><div class="card" style="padding:24px;max-width:560px">${realPhone() ? `<div class="it"><span>${t('c_phone')}</span><b dir="ltr">${esc(realPhone())}</b></div><div class="it"><span>${t('c_wa')}</span><a href="${waLink()}" target="_blank" rel="noopener"><b dir="ltr">${esc(realWa())}</b></a></div>` : ''}<div class="it"><span>${t('c_addr')}</span><b>${esc(setting('shop_address', ''))}</b></div><div class="it" style="border:0"><span>${t('c_hours')}</span><b>${esc(setting('hours', ''))}</b></div></div>${realWa() ? `<a class="btn pri" style="margin-top:16px" target="_blank" rel="noopener" href="${waLink()}">${icoWa.replace('#1F3A5F', '#fff')} ${t('contact_wa')}</a>` : ''}</div>`;
    if (kind === 'shipping') return `<div class="wrap page prose"><h1>${t('policy_ship')}</h1><ul>${t('ship_page').map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    if (kind === 'returns') return `<div class="wrap page prose"><h1>${t('returns')}</h1><ul>${t('ret_page').map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    if (kind === 'privacy') return `<div class="wrap page prose"><h1>${t('policy_priv')}</h1><ul>${t('priv_page').map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    if (kind === 'faq') return `<div class="wrap page prose faq"><h1>${t('faq')}</h1>${t('faqs').map(([q, a]) => `<details><summary>${q}</summary><p style="margin-top:8px">${a}</p></details>`).join('')}</div>`;
    return '';
  }
  function vWish() {
    const ps = ST.wish.map(P).filter(Boolean);
    return `<div class="wrap page"><h1>${t('wish_h')}</h1>${ps.length ? `<div class="grid4">${ps.map(pcard).join('')}</div>` : `<div class="empty"><h3>${t('wish_empty')}</h3><a class="btn pri" href="#/products" style="margin-top:12px">${t('products')}</a></div>`}</div>`;
  }

  // ---------- router ----------
  let routing = 0;
  async function route() {
    const h = location.hash || '#/';
    if (h.startsWith('#/admin')) { if (!window.SFAdmin) { setTimeout(route, 40); return; } document.documentElement.dir = 'rtl'; document.documentElement.lang = 'ar'; return window.SFAdmin.render($app, h); }
    const my = ++routing;
    document.documentElement.dir = ar() ? 'rtl' : 'ltr'; document.documentElement.lang = ST.lang;
    document.title = t('shop') + ' | ElSafeer';
    const [path, qs] = h.slice(1).split('?');
    const seg = path.split('/').filter(Boolean);
    let active = seg[0] || 'home', body = '';
    try {
      if (!ST.cat) { $app.innerHTML = `<div class="empty" style="padding:120px 20px">${t('loading')}</div>`; await loadCatalog(); }
      if (my !== routing) return;
      if (!seg.length) body = vHome();
      else if (seg[0] === 'products') body = vProducts(qs, 'products');
      else if (seg[0] === 'offers') body = vProducts(qs, 'offers');
      else if (seg[0] === 'p') { active = 'products'; body = await vProduct(seg[1]); }
      else if (seg[0] === 'cart') body = vCart();
      else if (seg[0] === 'checkout') body = vCheckout();
      else if (seg[0] === 'done') body = vDone(decodeURIComponent(seg[1] || ''));
      else if (seg[0] === 'track') body = vTrack(qs);
      else if (seg[0] === 'about' || seg[0] === 'contact') body = vInfo(seg[0]);
      else if (seg[0] === 'page') body = vInfo(seg[1]);
      else if (seg[0] === 'wishlist') body = vWish();
      else body = vHome();
    } catch (e) { body = `<div class="empty" style="padding:100px 20px"><h3>${t('load_err')}</h3><button class="btn pri" onclick="location.reload()">↻</button></div>`; ST.cat = null; }
    if (my !== routing) return;
    $app.innerHTML = header(active) + `<main>${body}</main>` + footer() + bottomTabs(active);
    window.scrollTo(0, 0);
    if (seg[0] === 'p') { fillDesc(seg[1]); }
    if (seg[0] === 'track' && (parseQS(qs).code || ls.get('sf_last', {}).code)) { const fm = document.querySelector('[data-form=track]'); if (fm && fm.elements.code.value && fm.elements.phone.value) doTrack(fm); }
    const fb = document.getElementById('fbtn'); if (fb && window.innerWidth <= 1000) fb.style.display = '';
  }
  function rerender() { const y = window.scrollY; const h = location.hash; route().then(() => window.scrollTo(0, y)); }
  async function doTrack(fm) {
    const res = document.getElementById('trackres'); const code = fm.elements.code.value.trim(), phone = fm.elements.phone.value.trim();
    res.innerHTML = `<p class="muted">${t('loading')}</p>`;
    try { const o = await rpc('sf_track', { c: code, ph: phone }); res.innerHTML = o ? trackHtml(o, phone) : `<div class="empty">${t('not_found')}</div>`; if (o) ls.set('sf_last', { ...ls.get('sf_last', {}), code: o.code, phone, payment: o.payment, total: o.total }); }
    catch (e) { res.innerHTML = `<div class="empty">${t('err_gen')}</div>`; }
  }
  function addToCart(id, qty, variant) {
    const p = P(id); if (!p || p.stock <= 0) return;
    const ex = ST.cart.find((l) => l.id === p.id && (l.variant || null) === (variant || null));
    if (ex) ex.qty = Math.min(p.stock, ex.qty + qty); else ST.cart.push({ id: p.id, qty: Math.min(p.stock, qty), variant: variant || null });
    saveCart(); toast(t('added'));
    const cnt = document.querySelector('.cartbtn .cnt'); if (cnt) cnt.textContent = cartCalc().count;
  }

  // ---------- events ----------
  document.addEventListener('click', async (e) => {
    const go = e.target.closest('[data-go]');
    const act = e.target.closest('[data-act]');
    if (act && act.dataset.act !== 'sort' && act.dataset.act !== 'gov' && act.dataset.act !== 'proof') {
      e.preventDefault(); e.stopPropagation();
      const a = act.dataset.act, d = act.dataset;
      if (a === 'dopen') { const w = document.getElementById('dwrap'); if (w) { w.classList.add('open'); w.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; } return; }
      if (a === 'dclose') { const w = document.getElementById('dwrap'); if (w) { w.classList.remove('open'); w.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; } return; }
      if (a === 'lang') { ST.lang = ST.lang === 'ar' ? 'en' : 'ar'; ls.set('sf_lang', ST.lang); return rerender(); }
      if (a === 'add') return addToCart(d.id, 1, (P(d.id).variants || [])[0] || null), rerenderHeader();
      if (a === 'wish') { const id = Number(d.id); ST.wish = ST.wish.includes(id) ? ST.wish.filter((x) => x !== id) : [...ST.wish, id]; ls.set('sf_wish', ST.wish); return rerender(); }
      if (a === 'variant') { ST.sel.variant = d.v; return rerender(); }
      if (a === 'pq') { const p = P(ST.sel.id); ST.sel.qty = Math.max(1, Math.min(p.stock || 1, ST.sel.qty + Number(d.d))); document.getElementById('pqty').textContent = ST.sel.qty; document.getElementById('pprice').textContent = money(unit(p, ST.sel.qty)); return; }
      if (a === 'addsel') { addToCart(ST.sel.id, ST.sel.qty, ST.sel.variant); return rerenderHeader(); }
      if (a === 'cq') { const l = ST.cart[Number(d.i)]; const p = P(l.id); l.qty = Math.max(1, Math.min(p.stock, l.qty + Number(d.d))); saveCart(); ST.coupon = null; return rerender(); }
      if (a === 'crm') { ST.cart.splice(Number(d.i), 1); saveCart(); ST.coupon = null; return rerender(); }
      if (a === 'pay') { readForm(); ST.form.pay = d.v; return rerender(); }
      if (a === 'togglefilters') { document.getElementById('side').classList.toggle('open'); return; }
      if (a === 'place') return placeOrder();
      if (a === 'cancelorder') { if (!confirm(t('cancel_confirm'))) return; try { await rpc('sf_cancel', { c: d.code, ph: d.phone }); toast(t('cancel_ok')); const fm = document.querySelector('[data-form=track]'); if (fm) doTrack(fm); } catch (er) { toast(t('err_gen'), true); } return; }
    }
    if (go && !e.target.closest('a')) { location.hash = go.dataset.go; }
  });
  function rerenderHeader() { const h = document.querySelector('.hdr'); if (h) { const tmp = document.createElement('div'); tmp.innerHTML = header(''); const nh = tmp.querySelector('.hdr'); h.replaceWith(nh); } const bt = document.querySelector('.bottom-tabs'); if (bt) { const tmp = document.createElement('div'); tmp.innerHTML = bottomTabs(''); bt.replaceWith(tmp.firstElementChild); } }
  document.addEventListener('change', async (e) => {
    const a = e.target.dataset && e.target.dataset.act;
    if (a === 'sort') { const f = parseQS((location.hash.split('?')[1]) || ''); f.sort = e.target.value; f.pg = ''; location.hash = location.hash.split('?')[0] + '?' + qsStr(f); }
    if (a === 'gov') { readForm(); rerender(); }
    if (a === 'proof') {
      const file = e.target.files[0]; if (!file) return; const code = e.target.dataset.code; const phone = e.target.dataset.phone || ls.get('sf_last', {}).phone;
      try { const img = await resizeImage(file, 1000, 0.7); await rpc('sf_proof', { c: code, ph: phone, img }); toast(t('proof_ok')); const m = document.getElementById('proofmsg'); if (m) m.textContent = '✓ ' + t('proof_ok'); const fm = document.querySelector('[data-form=track]'); if (fm) doTrack(fm); }
      catch (er) { toast(t('err_gen'), true); }
    }
  });
  document.addEventListener('submit', async (e) => {
    const fm = e.target.closest('[data-form]'); if (!fm) return; e.preventDefault();
    const k = fm.dataset.form;
    if (k === 'search') { const q = fm.querySelector('input').value.trim(); location.hash = '#/products?q=' + encodeURIComponent(q); }
    if (k === 'price') { const f = parseQS(location.hash.split('?')[1] || ''); f.min = fm.elements.min.value; f.max = fm.elements.max.value; f.pg = ''; location.hash = location.hash.split('?')[0] + '?' + qsStr(f); }
    if (k === 'coupon') {
      const code = fm.elements.code.value.trim(); if (!code) return; const c = cartCalc();
      try { const r = await rpc('sf_check_coupon', { c: code, sub: c.sub }); if (r.ok) { ST.coupon = { code: r.code, discount: Number(r.discount) }; toast(t('coupon_ok')); } else { ST.coupon = null; toast(r.reason === 'min' ? t('coupon_min') + ': ' + money(r.min) : t('coupon_bad'), true); } rerender(); }
      catch (er) { toast(t('err_gen'), true); }
    }
    if (k === 'track') doTrack(fm);
  });
  window.addEventListener('hashchange', route);
  async function placeOrder() {
    readForm(); const f = ST.form, c = cartCalc();
    if (!f.name || !f.phone || !f.gov || !f.address) return toast(t('err_fields'), true);
    if (f.phone.replace(/\D/g, '').length < 10) return toast(t('err_phone'), true);
    const btn = document.getElementById('placebtn'); btn.disabled = true; btn.textContent = t('sending');
    try {
      const r = await rpc('sf_place_order', { p: { name: f.name, phone: f.phone, gov: f.gov, area: f.area, address: f.address, notes: f.notes, payment: f.pay, coupon: ST.coupon ? ST.coupon.code : '', items: c.lines.map((x) => ({ id: x.p.id, qty: x.q, variant: x.l.variant })) } });
      ls.set('sf_last', { code: r.code, phone: f.phone.replace(/\D/g, ''), payment: f.pay, total: r.total });
      ST.cart = []; saveCart(); ST.coupon = null; ST.form = null; ST.cat = null;
      location.hash = '#/done/' + encodeURIComponent(r.code);
    } catch (er) {
      btn.disabled = false; btn.textContent = t('confirm_order');
      const m = String(er.message || ''); if (m.includes('out_of_stock')) { ST.cat = null; toast(t('err_stock') + ' ' + m.split(':')[1], true); await loadCatalog(); rerender(); }
      else toast(m.includes('bad_phone') ? t('err_phone') : t('err_gen'), true);
    }
  }
  route();
})();
