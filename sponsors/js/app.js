/* ============================================================
   app.js — الحالة، التنقل، الشل، اللغة، الأدوار، التحميل
   ============================================================ */
window.OMAG = window.OMAG || {};
(function () {
  var T = function (a, e) { return OMAG.T(a, e); };

  function readTheme() {
    try { var v = localStorage.getItem('omag-theme'); return (v === 'light' || v === 'dark') ? v : null; } catch (e) { return null; }
  }
  OMAG.state = { lang: 'ar', role: 'commercial', screen: 'dashboard', params: {}, demo: 'data', theme: readTheme() };
  OMAG.effTheme = function () { return OMAG.state.theme || (OMAG.state.screen === 'studio' ? 'dark' : 'light'); };
  function applyTheme() { document.documentElement.setAttribute('data-theme', OMAG.effTheme()); }
  OMAG.toggleTheme = function () {
    var next = OMAG.effTheme() === 'dark' ? 'light' : 'dark';
    OMAG.state.theme = next;
    try { localStorage.setItem('omag-theme', next); } catch (e) {}
    applyTheme(); OMAG.render();
    OMAG.toast(next === 'dark' ? '\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u063a\u0627\u0645\u0642' : '\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0641\u0627\u062a\u062d');
  };

  var NAV = [
    { sec: { ar: 'نظرة عامة', en: 'Overview' }, items: [{ id: 'dashboard', t: { ar: 'لوحة الرعاية', en: 'Sponsorship dashboard' }, i: 'grid' }] },
    { sec: { ar: 'الرعاة', en: 'Sponsors' }, items: [
      { id: 'directory', t: { ar: 'دليل الرعاة', en: 'Sponsors directory' }, i: 'users', c: 12 },
      { id: 'sponsor-new', t: { ar: 'إضافة راعي', en: 'Add sponsor' }, i: 'plus' },
      { id: 'sponsor-edit', t: { ar: 'تعديل راعي', en: 'Edit sponsor' }, i: 'edit' },
      { id: 'sponsor', t: { ar: 'تفاصيل الراعي', en: 'Sponsor details' }, i: 'file' }
    ] },
    { sec: { ar: 'الباقات والإعلانات', en: 'Packages & inventory' }, items: [
      { id: 'packages', t: { ar: 'باقات الرعاية', en: 'Sponsorship packages' }, i: 'tag' },
      { id: 'package-new', t: { ar: 'إنشاء باقة', en: 'Create package' }, i: 'plus' },
      { id: 'inventory', t: { ar: 'مخزون الإعلانات', en: 'Advertising inventory' }, i: 'layers' },
      { id: 'placement', t: { ar: 'تفاصيل موضع إعلاني', en: 'Placement details' }, i: 'layers' }
    ] },
    { sec: { ar: 'الحملات', en: 'Campaigns' }, items: [
      { id: 'campaigns', t: { ar: 'إدارة الحملات', en: 'Campaign management' }, i: 'cal' },
      { id: 'scheduler', t: { ar: 'مجدول الحملات', en: 'Campaign scheduler' }, i: 'sliders' }
    ] },
    { sec: { ar: 'العقود والتسليمات', en: 'Contracts & delivery' }, items: [
      { id: 'contracts', t: { ar: 'إدارة العقود', en: 'Contract management' }, i: 'file' },
      { id: 'contract', t: { ar: 'تفاصيل العقد', en: 'Contract details' }, i: 'doc' },
      { id: 'deliverables', t: { ar: 'متتبع التسليمات', en: 'Deliverables tracker' }, i: 'check' }
    ] },
    { sec: { ar: 'التحليلات والأصول', en: 'Insights & assets' }, items: [
      { id: 'analytics', t: { ar: 'تحليلات الرعاة', en: 'Sponsor analytics' }, i: 'chart' },
      { id: 'reports', t: { ar: 'تقارير الرعاة', en: 'Sponsor reports' }, i: 'doc' },
      { id: 'assets', t: { ar: 'مكتبة الأصول', en: 'Sponsor assets' }, i: 'img' }
    ] },
    { sec: { ar: 'الظهور والالتزامات', en: 'Airing & obligations' }, items: [
      { id: 'asrun', t: { ar: 'سجل الظهور في البث', en: 'Broadcast as-run log' }, i: 'cast' },
      { id: 'obligations', t: { ar: 'الالتزامات التعاقدية', en: 'Contract obligations' }, i: 'check' },
      { id: 'linking', t: { ar: 'ربط الراعي', en: 'Sponsor linking' }, i: 'layers' }
    ] },
    { sec: { ar: 'الاستوديو', en: 'Studio' }, items: [{ id: 'studio', t: { ar: 'غرفة تحكم الراعي', en: 'Sponsor control room' }, i: 'cast' }] },
    { sec: { ar: 'الموبايل', en: 'Mobile' }, items: [
      { id: 'mobile-sponsors', t: { ar: 'صفحة الرعاة', en: 'Mobile sponsors page' }, i: 'phone' },
      { id: 'mobile-sponsor', t: { ar: 'تفاصيل راعي', en: 'Mobile sponsor details' }, i: 'phone' }
    ] },
    { sec: { ar: 'دليل', en: 'Guide' }, items: [{ id: 'notes', t: { ar: 'دليل النموذج', en: 'Prototype notes' }, i: 'shield' }] }
  ];

  function shell() {
    var st = OMAG.state;
    var s = OMAG.screens[st.screen] || OMAG.screens.dashboard;

    var navHtml = NAV.map(function (g) {
      return '<div class="sb-sec">' + OMAG.L(g.sec) + '</div>' + g.items.map(function (it) {
        return '<button type="button" class="sb-item' + (it.id === st.screen ? ' on' : '') + '" onclick="OMAG.go(\'' + it.id + '\')"'
          + (it.id === st.screen ? ' aria-current="page"' : '') + '>' + OMAG.I(it.i) + '<span>' + OMAG.L(it.t) + '</span>'
          + (it.c ? '<span class="cnt">' + it.c + '</span>' : '') + '</button>';
      }).join('');
    }).join('');

    var demoSeg = '<div class="seg" role="group" aria-label="' + T('حالة البيانات', 'Data state') + '">'
      + [['data', T('بيانات', 'Data')], ['loading', T('تحميل', 'Loading')], ['empty', T('فاضي', 'Empty')], ['error', T('خطأ', 'Error')]]
        .map(function (x) { return '<button type="button" class="' + (st.demo === x[0] ? 'on' : '') + '" onclick="OMAG.setDemo(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>';

    var roleSel = '<select class="select-box" style="height:34px" onchange="OMAG.setRole(this.value)" aria-label="' + T('الدور', 'Role') + '">'
      + [['commercial', T('مدير تجاري', 'Commercial')], ['finance', T('مالية', 'Finance')], ['operator', T('مشغّل جرافيكس', 'Graphics operator')]]
        .map(function (r) { return '<option value="' + r[0] + '"' + (st.role === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select>';

    var themeBtn = '<button type="button" class="icon-btn" onclick="OMAG.toggleTheme()" aria-label="theme" title="light / dark">'
      + (OMAG.effTheme() === 'dark' ? OMAG.I('sun') : OMAG.I('moon')) + '</button>';
    var langBtn = '<button type="button" class="btn sm" onclick="OMAG.toggleLang()" aria-label="' + T('تبديل اللغة', 'Switch language') + '">'
      + '<span class="lat" style="font-weight:700">' + (st.lang === 'ar' ? 'EN' : 'ع') + '</span></button>';

    return '<div class="app">'
      + '<div class="sb-backdrop" id="sb-backdrop" onclick="OMAG.closeNav()"></div>'
      + '<aside class="sidebar" id="sidebar">'
      + '<div class="sb-brand">' + OMAG.LOGO + '</div>'
      + '<nav class="sb-nav" aria-label="' + T('أقسام وحدة الرعاية', 'Sponsorship sections') + '">' + navHtml + '</nav>'
      + '<div class="sb-foot"><div class="urow"><div class="av">' + T('م', 'M') + '</div><div class="u-meta"><div style="font-size:12px">' + T('محمد الشريف', 'Mohamed ElSherif') + '</div>'
      + '<div class="mut" style="font-size:10.5px">' + (st.role === 'finance' ? T('مالية', 'Finance') : st.role === 'operator' ? T('مشغّل جرافيكس', 'Graphics operator') : T('مدير تجاري', 'Commercial manager')) + '</div></div></div></div>'
      + '</aside>'
      + '<div class="main">'
      + '<header class="topbar">'
      + '<button type="button" class="icon-btn menu-btn" onclick="OMAG.openNav()" aria-label="' + T('القائمة', 'Menu') + '">' + OMAG.I('grid') + '</button>'
      + '<div class="tb-title"><div class="crumb"><b>' + OMAG.L(s.crumb) + '</b></div><h1>' + OMAG.L(s.title) + '</h1></div>'
      + '<div class="tb-actions">'
      + '<span class="badge b-mute hide-sm">' + OMAG.I('eye') + T('بيانات عينة', 'Sample data') + '</span>'
      + '<span class="badge b-gate hide-sm" title="' + T('قرية ← مركز ← محافظة', 'Village → Center → Governorate') + '">' + OMAG.I('layers')
      + OMAG.L(OMAG.data.org.level) + ' · ' + OMAG.L(OMAG.data.org.center) + '</span>'
      + demoSeg + roleSel + themeBtn + langBtn
      + '<button type="button" class="icon-btn" onclick="OMAG.openNotif()" aria-label="' + T('التنبيهات', 'Notifications') + '">' + OMAG.I('bell') + '</button>'
      + '<div class="av" title="' + T('محمد الشريف', 'Mohamed ElSherif') + '">' + T('م', 'M') + '</div>'
      + '</div></header>'
      + '<main class="view" id="view"><div class="screen" id="screen">' + s.render() + '</div></main>'
      + '</div></div>';
  }

  OMAG.render = function () {
    var root = document.getElementById('root');
    if (!root) return;
    var a = document.activeElement, aid = a && a.id, pos = null;
    try { pos = a && a.selectionStart; } catch (e) { pos = null; }
    applyTheme();
    root.innerHTML = shell();
    if (OMAG.store && OMAG.store.saveSoon) OMAG.store.saveSoon();
    if (aid) {
      var el = document.getElementById(aid);
      if (el) { try { el.focus(); if (pos != null && el.setSelectionRange) el.setSelectionRange(pos, pos); } catch (e) {} }
    }
  };

  OMAG.go = function (id, params) {
    var q = '';
    if (params) {
      var parts = [];
      for (var k in params) if (params.hasOwnProperty(k)) parts.push(k + '=' + encodeURIComponent(params[k]));
      if (parts.length) q = '?' + parts.join('&');
    }
    var h = '#/' + id + q;
    if (location.hash === h) { OMAG.state.params = params || {}; OMAG.state.screen = id; OMAG.render(); }
    else location.hash = h;
    OMAG.closeNav();
  };

  function parseHash() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    if (!h) return { id: 'dashboard', params: {} };
    var qi = h.indexOf('?'), id = qi > -1 ? h.slice(0, qi) : h, qs = qi > -1 ? h.slice(qi + 1) : '';
    var params = {};
    qs.split('&').forEach(function (p) {
      if (!p) return;
      var kv = p.split('=');
      params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    });
    if (!OMAG.screens[id]) id = 'dashboard';
    return { id: id, params: params };
  }

  function syncFromHash() {
    var r = parseHash();
    OMAG.state.screen = r.id;
    OMAG.state.params = r.params;
  }

  OMAG.toggleLang = function () {
    OMAG.state.lang = OMAG.state.lang === 'ar' ? 'en' : 'ar';
    applyLang();
    OMAG.render();
    OMAG.toast(OMAG.state.lang === 'ar' ? 'اتحوّل للعربي — الاتجاه RTL' : 'Switched to English — LTR direction');
  };
  function applyLang() {
    var ar = OMAG.state.lang === 'ar';
    document.documentElement.lang = ar ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    document.title = ar ? 'OM AGARM SPORTS — وحدة الرعاية والشراكات التجارية' : 'OM AGARM SPORTS — Sponsorship & commercial module';
  }
  OMAG.setRole = function (r) {
    OMAG.state.role = r;
    OMAG.render();
    OMAG.toast(r === 'finance' ? T('دور مالية: القيم المالية ظاهرة', 'Finance role: financial values visible')
      : r === 'operator' ? T('دور مشغّل: شاشة الاستوديو', 'Operator role: studio screens')
      : T('دور تجاري: القيم المالية مقفولة', 'Commercial role: financial values masked'), r === 'finance' ? 'ok' : 'warn');
  };
  OMAG.setDemo = function (k) {
    OMAG.state.demo = k; OMAG.render();
    if (k === 'error') OMAG.toast(T('محاكاة حالة الخطأ', 'Error state simulated'), 'live');
    else if (k === 'loading') OMAG.toast(T('محاكاة التحميل', 'Loading state simulated'), 'warn');
  };
  OMAG.retry = function () { OMAG.setDemo('data'); OMAG.toast(T('رجعت البيانات', 'Data restored')); };

  OMAG.openNav = function () {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sb-backdrop').classList.add('on');
  };
  OMAG.closeNav = function () {
    var s = document.getElementById('sidebar'), b = document.getElementById('sb-backdrop');
    if (s) s.classList.remove('open');
    if (b) b.classList.remove('on');
  };

  OMAG.openNotif = function () {
    OMAG.modal({
      title: T('التنبيهات', 'Notifications'),
      sub: T('3 تنبيهات مفتوحة', '3 open alerts'),
      body: '<div class="list">'
        + '<div class="li">' + OMAG.I('warn') + '<div><b>' + T('تعارض حصري', 'Exclusivity conflict') + '</b><div class="lm">' + T('شريط البث السفلي — 20:00', 'Lower bar — 20:00') + '</div></div>'
        + '<span class="lr"><button type="button" class="btn sm" onclick="OMAG.closeModal();OMAG.go(\'scheduler\')">' + T('افتح', 'Open') + '</button></span></div>'
        + '<div class="li">' + OMAG.I('clock') + '<div><b>' + T('عقد ينتهي خلال 24 يوم', 'Contract ends in 24 days') + '</b><div class="lm">SP-2026-031</div></div>'
        + '<span class="lr"><button type="button" class="btn sm" onclick="OMAG.closeModal();OMAG.go(\'contract\',{no:\'SP-2026-031\'})">' + T('افتح', 'Open') + '</button></span></div>'
        + '<div class="li">' + OMAG.I('img') + '<div><b>' + T('أصلان بانتظار الاعتماد', 'Two assets awaiting approval') + '</b><div class="lm">' + T('مقفولة للبث', 'Locked for broadcast') + '</div></div>'
        + '<span class="lr"><button type="button" class="btn sm" onclick="OMAG.closeModal();OMAG.go(\'assets\')">' + T('افتح', 'Open') + '</button></span></div>'
        + '</div>',
      actions: [{ label: T('إغلاق', 'Close'), v: 'primary' }]
    });
  };

  /* ---------- sponsor create ---------- */
  OMAG.openAddSponsor = function () {
    OMAG.modal({
      title: T('إضافة راعي', 'Add sponsor'),
      sub: T('ملف جديد — بيتضاف للدليل فورًا', 'New profile — added to the directory immediately'),
      body: '<div class="form-grid">'
        + '<label class="field full"><span class="field-l">' + T('اسم الشركة', 'Company name') + '</span><input id="m-sp-name" placeholder="' + T('مثال: النيل للطاقة', 'e.g. Nile Energy') + '"></label>'
        + '<label class="field"><span class="field-l">' + T('الفئة', 'Industry') + '</span><select id="m-sp-cat"><option>' + T('اتصالات', 'Telecom') + '</option><option>' + T('سيارات', 'Automotive') + '</option><option>' + T('مشروبات', 'Beverages') + '</option><option>' + T('بنوك', 'Banking') + '</option></select></label>'
        + '<label class="field"><span class="field-l">' + T('المستوى', 'Level') + '</span><select id="m-sp-level"><option value="platinum">' + T('بلاتيني', 'Platinum') + '</option><option value="gold" selected>' + T('ذهبي', 'Gold') + '</option><option value="silver">' + T('فضي', 'Silver') + '</option><option value="bronze">' + T('برونزي', 'Bronze') + '</option></select></label>'
        + '<label class="field"><span class="field-l">' + T('شخص التواصل', 'Contact') + '</span><input id="m-sp-contact" placeholder="' + T('الاسم والمسمى', 'Name and title') + '"></label>'
        + '<label class="field"><span class="field-l">' + T('الموبايل', 'Phone') + '</span><input id="m-sp-phone" dir="ltr" placeholder="+20 1XX XXX XXXX"></label>'
        + '</div>'
        + '<div class="strip gate" style="margin-top:14px">' + OMAG.I('audit') + '<span>' + T('الإنشاء بيتسجل في التدقيق بالاسم والوقت.', 'Creation is logged in the audit trail with name and time.') + '</span></div>',
      actions: [{ label: T('إلغاء', 'Cancel'), v: 'ghost' }, { label: T('إنشاء الملف', 'Create profile'), v: 'primary', onclick: 'OMAG.createSponsor()' }]
    });
  };
  OMAG.createSponsor = function () {
    var name = (document.getElementById('m-sp-name') || {}).value || '';
    name = name.trim();
    if (!name) { OMAG.toast(T('اكتب اسم الشركة الأول', 'Enter the company name first'), 'warn'); return; }
    var cat = (document.getElementById('m-sp-cat') || {}).value || '';
    var lvl = (document.getElementById('m-sp-level') || {}).value || 'gold';
    var contact = (document.getElementById('m-sp-contact') || {}).value || '—';
    var phone = (document.getElementById('m-sp-phone') || {}).value || '—';
    var id = 'SP-' + (100 + OMAG.data.sponsors.length);
    OMAG.data.sponsors.unshift({
      id: id, name: { ar: name, en: name }, mark: name.slice(0, 2).toUpperCase(), cat: { ar: cat, en: cat },
      level: lvl, status: 'pending', contracts: 0, placements: 0, value: 0, since: '2026',
      last: { ar: 'الآن', en: 'Just now' }, contact: { ar: contact, en: contact }, phone: phone,
      mail: '', web: '', desc: { ar: 'ملف جديد — بانتظار عقد.', en: 'New profile — awaiting a contract.' }
    });
    OMAG.closeModal();
    OMAG.toast(T('اتضاف الراعي للدليل', 'Sponsor added to the directory'));
    OMAG.go('directory');
  };
  OMAG.saveSponsor = function (isEdit) {
    var el = document.getElementById('sp-name');
    var v = el ? el.value.trim() : '';
    if (!v) { OMAG.toast(T('اسم الشركة مطلوب', 'Company name is required'), 'warn'); if (el) el.focus(); return; }
    if (isEdit) { OMAG.toast(T('التغييرات اتحفظت وسُجلت في التدقيق', 'Changes saved and audited')); OMAG.go('sponsor', { id: OMAG.state.params.id || 'SP-041' }); }
    else OMAG.createSponsorFromForm(v);
  };
  OMAG.createSponsorFromForm = function (name) {
    var id = 'SP-' + (100 + OMAG.data.sponsors.length);
    OMAG.data.sponsors.unshift({
      id: id, name: { ar: name, en: name }, mark: name.slice(0, 2).toUpperCase(), cat: { ar: 'اتصالات', en: 'Telecom' },
      level: 'gold', status: 'pending', contracts: 0, placements: 0, value: 0, since: '2026',
      last: { ar: 'الآن', en: 'Just now' }, contact: { ar: '—', en: '—' }, phone: '—', mail: '', web: '',
      desc: { ar: 'ملف جديد — بانتظار عقد.', en: 'New profile — awaiting a contract.' }
    });
    OMAG.toast(T('اتعمل ملف الراعي', 'Sponsor profile created'));
    OMAG.go('sponsor', { id: id });
  };

  /* ---------- كاتش أخطاء ---------- */
  window.onerror = function (msg) {
    try {
      document.documentElement.setAttribute('data-js-error', String(msg).slice(0, 200));
      var h = document.getElementById('js-error-host');
      if (!h) { h = document.createElement('div'); h.id = 'js-error-host'; document.body.appendChild(h); }
      h.textContent = 'JS error: ' + msg;
    } catch (e) {}
    return false;
  };

  /* ---------- boot ---------- */
  OMAG.boot = function (root) {
    if (!root) return;
    root.id = root.id || 'root';
    if (!document.getElementById('modal-host')) {
      var m = document.createElement('div'); m.id = 'modal-host'; document.body.appendChild(m);
      var t = document.createElement('div'); t.id = 'toast-host'; document.body.appendChild(t);
    }
    try {
      var qs = new URLSearchParams(location.search || '');
      if (qs.get('lang') === 'en' || qs.get('lang') === 'ar') OMAG.state.lang = qs.get('lang');
      if (qs.get('theme') === 'light' || qs.get('theme') === 'dark') OMAG.state.theme = qs.get('theme');
    } catch (e) {}
    syncFromHash();
    applyLang();
    applyTheme();
    OMAG.render();
    window.addEventListener('hashchange', function () { syncFromHash(); OMAG.render(); window.scrollTo(0, 0); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { OMAG.closeModal(); OMAG.closeNav(); }
    });
    /* أي طباعة (زرار أو Ctrl+P) بتجهّز الصفحة الأول:
       تخفي شل التطبيق وتسيب معاينة التقرير بس، وبعدين ترجّع كل حاجة. */
    var printRestore = null;
    window.addEventListener('beforeprint', function () {
      if (!OMAG.prepPrint) return;
      if (printRestore) printRestore();
      printRestore = OMAG.prepPrint();
    });
    window.addEventListener('afterprint', function () {
      if (printRestore) { printRestore(); printRestore = null; }
    });

    /* ?print=1 بجهّز الصفحة للطباعة من غير ما يفتح حوار الطباعة —
       بيستخدمه فحص الـPDF في التست، وبيستخدمه أي حد عايز يطبع مباشرة. */
    try {
      if (new URLSearchParams(location.search || '').get('print') === '1' && OMAG.prepPrint) {
        setTimeout(function () { OMAG.prepPrint(); }, 60);
      }
    } catch (e) {}
  };
})();
