/* ============================================================
   actions.js — الأفعال اللي بتكتب في الستور فعلًا
   كل فعل: بيتحقق من المدخلات، بيكتب، بيسجّل سطر تدقيق،
   وبيرجّع المستخدم للمكان الصح. مفيش رسالة تأكيد بدل الكتابة.
   ============================================================ */
window.OMAG = window.OMAG || {};
(function () {
  var T = function (a, e) { return OMAG.T(a, e); };
  function S() { return OMAG.store; }
  function val(id) { var el = document.getElementById(id); return el ? String(el.value == null ? '' : el.value).trim() : ''; }
  function on(id) { var el = document.getElementById(id); return !!(el && el.classList.contains('on')); }
  function focus(id) { var el = document.getElementById(id); if (el) el.focus(); }
  var ME = { ar: 'محمد الشريف', en: 'Mohamed ElSherif' };

  /* ---------- الوقت والختم ---------- */
  OMAG.stamp = function () {
    var d = new Date(), p = function (n) { return ('0' + n).slice(-2); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  };

  /* ---------- سطر التدقيق ---------- */
  OMAG.audit = function (what, o) {
    o = o || {};
    var e = {
      id: 'AU-' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10),
      at: OMAG.stamp(),
      who: o.who || ME,
      what: (typeof what === 'string') ? { ar: what, en: what } : what,
      tag: o.tag || null,
      tone: o.tone || null,
      ref: o.ref || null
    };
    if (o.diff && o.diff.length) e.diff = o.diff;
    S().upsert('audit', e);
    return e;
  };

  /* ---------- معرفات ---------- */
  function nextId(prefix, arr, min) {
    var max = (min || 0) - 1;
    (arr || []).forEach(function (x) {
      var m = /(\d+)\s*$/.exec(String(x.id || ''));
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return prefix + '-' + ('00' + (max + 1)).slice(-3);
  }
  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).slice(0, 2);
    return parts.map(function (p) { return p.charAt(0); }).join('').toUpperCase() || '—';
  }
  OMAG.lvlLabel = function (l) {
    var M = { platinum: ['بلاتيني', 'Platinum'], gold: ['ذهبي', 'Gold'], silver: ['فضي', 'Silver'], bronze: ['برونزي', 'Bronze'], custom: ['مخصص', 'Custom'] };
    var m = M[l] || [l, l];
    return T(m[0], m[1]);
  };

  /* ---------- الفئات والروابط ---------- */
  OMAG.CATS = [
    { k: 'telecom', ar: 'اتصالات', en: 'Telecom' },
    { k: 'auto', ar: 'سيارات', en: 'Automotive' },
    { k: 'bev', ar: 'مشروبات', en: 'Beverages' },
    { k: 'aviation', ar: 'طيران', en: 'Aviation' },
    { k: 'bank', ar: 'بنوك', en: 'Banking' },
    { k: 'food', ar: 'أغذية', en: 'Food' },
    { k: 'elec', ar: 'إلكترونيات', en: 'Electronics' },
    { k: 'pharma', ar: 'أدوية', en: 'Pharma' }
  ];
  OMAG.catOf = function (k) {
    var c = null;
    OMAG.CATS.forEach(function (x) { if (x.k === k) c = x; });
    c = c || OMAG.CATS[0];
    return { ar: c.ar, en: c.en };
  };
  OMAG.catKeyOf = function (obj) {
    var k = 'telecom';
    OMAG.CATS.forEach(function (x) { if (x.ar === (obj || {}).ar) k = x.k; });
    return k;
  };
  OMAG.LEVELS = ['platinum', 'gold', 'silver', 'bronze'];

  /* روابط تجارية بتتخزن مع ملف الراعي. الربط الرسمي بكيانات الستور
     المشترك في شاشة «ربط الراعي» — دي تسميات عيّنة لحد ما يوصل. */
  OMAG.LINKS = [
    { id: 'L-CEN', kind: 'league', ar: 'دوري مركز الزقازيق', en: 'Zagazig center league' },
    { id: 'L-CUP', kind: 'cup', ar: 'كأس المراكز', en: 'Centers cup' },
    { id: 'L-GOV', kind: 'league', ar: 'دوري المحافظة', en: 'Governorate league' },
    { id: 'V-CEN', kind: 'venue', ar: 'ملعب مركز الزقازيق', en: 'Zagazig center pitch' }
  ];
  OMAG.linkById = function (id) {
    var r = null;
    OMAG.LINKS.forEach(function (x) { if (x.id === id) r = x; });
    return r ? { id: r.id, kind: r.kind, label: { ar: r.ar, en: r.en } } : null;
  };

  /* التسليمات اللي بتختار منها الباقة */
  OMAG.PKG_DELIVS = [
    { k: 'led8', ar: 'لوحة LED — 8 مباريات', en: 'LED boards — 8 matches' },
    { k: 'bar12', ar: 'شريط البث — 12 ظهور', en: 'Lower bar — 12 appearances' },
    { k: 'press4', ar: 'خلفية مؤتمر — 4 فعاليات', en: 'Press backdrop — 4 events' },
    { k: 'app1', ar: 'شارة التطبيق — شهر', en: 'In-app badge — 1 month' }
  ];

  /* ---------- مسودة النموذج ---------- */
  OMAG.draft = OMAG.draft || { logo: null, links: { leagues: [], teams: [], matches: [] } };
  OMAG.editFor = null;

  function emptyLinks() { return { leagues: [], teams: [], matches: [] }; }
  OMAG.emptyLinks = emptyLinks;
  function normLinks(l) {
    if (!l || typeof l !== 'object' || Array.isArray(l)) return emptyLinks();
    return { leagues: (l.leagues || []).slice(), teams: (l.teams || []).slice(), matches: (l.matches || []).slice() };
  }
  OMAG.normLinks = normLinks;

  /* خيارات الربط بتيجي من الستور المشترك نفسه — مفيش قايمة موازية */
  OMAG.linkChoices = function () {
    var out = [];
    S().get('leagues').forEach(function (l) { out.push({ id: l.id, key: 'leagues', kind: 'league', label: l.name }); });
    S().get('teams').forEach(function (t) { out.push({ id: t.id, key: 'teams', kind: 'team', label: t.name }); });
    return out;
  };
  OMAG.linkName = function (key, id) {
    var e = S().getById(key, id);
    return e ? (key === 'matches' ? S().matchLabel(e) : e.name) : null;
  };

  OMAG.toggleLink = function (el, key, id) {
    var a = OMAG.draft.links[key] || (OMAG.draft.links[key] = []);
    var i = a.indexOf(id);
    if (i > -1) { a.splice(i, 1); el.classList.remove('on'); }
    else { a.push(id); el.classList.add('on'); }
    var c = document.getElementById('sp-link-count');
    if (c) c.textContent = OMAG.draft.links.leagues.length + OMAG.draft.links.teams.length;
  };

  /* الشعار: بيتصغّر لـ160px وبيتخزن data URL في الستور — بيرجع بعد الريلود */
  OMAG.readLogo = function (file) {
    if (!file) return;
    if (!/^image\//.test(file.type || '')) { OMAG.toast(T('اختار صورة (PNG أو JPG)', 'Pick an image (PNG or JPG)'), 'warn'); return; }
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 160, k = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k));
        c.height = Math.max(1, Math.round(img.height * k));
        try { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); } catch (e) {}
        var url = c.toDataURL('image/png');
        OMAG.draft.logo = url;
        var prev = document.getElementById('sp-logo-prev');
        if (prev) prev.innerHTML = '<img src="' + url + '" alt="" style="max-width:100%;max-height:100%;object-fit:contain">';
        var note = document.getElementById('sp-logo-note');
        if (note) note.textContent = T('الشعار اتخزن — هيظهر في ملف الراعي بعد الحفظ.', 'Logo stored — it shows on the sponsor profile after saving.');
      };
      img.onerror = function () { OMAG.toast(T('الصورة مش مقروءة', 'Image could not be read'), 'warn'); };
      img.src = r.result;
    };
    r.onerror = function () { OMAG.toast(T('الملف مش مقروء', 'File could not be read'), 'warn'); };
    r.readAsDataURL(file);
  };

  /* ---------- 01 · إنشاء راعي ---------- */
  OMAG.saveSponsorNew = function () {
    var name = val('sp-name');
    if (!name) { focus('sp-name'); OMAG.toast(T('اسم الشركة مطلوب', 'Company name is required'), 'warn'); return; }
    var id = nextId('SP', S().get('sponsors'), 41);
    var typedDesc = val('sp-desc');
    var contact = val('sp-contact');
    var sp = {
      id: id,
      name: { ar: name, en: name },
      mark: initials(name),
      cat: OMAG.catOf(val('sp-cat') || 'telecom'),
      level: val('sp-level') || 'gold',
      status: 'pending',
      contracts: 0, placements: 0, value: 0,
      since: String(new Date().getFullYear()),
      last: { ar: 'الآن', en: 'Just now' },
      contact: { ar: contact || '—', en: contact || '—' },
      phone: val('sp-phone') || '—',
      mail: val('sp-mail'),
      web: val('sp-web'),
      desc: {
        ar: typedDesc || 'ملف جديد — بانتظار عقد.',
        en: typedDesc || 'New profile — awaiting a contract.'
      },
      logo: OMAG.draft.logo || null,
      links: normLinks(OMAG.draft.links),
      createdAt: OMAG.stamp()
    };
    S().upsert('sponsors', sp);
    OMAG.audit(
      { ar: 'أنشأ ملف راعي ' + id + ' — ' + name, en: 'Created sponsor ' + id + ' — ' + name },
      { ref: id, tag: 'sponsor' }
    );
    OMAG.draft = { logo: null, links: emptyLinks() };
    OMAG.toast(T('اتعمل ملف الراعي واتسجل في التدقيق', 'Sponsor created and audited'));
    OMAG.go('sponsor', { id: id });
  };

  /* ---------- 02 · تعديل راعي ---------- */
  OMAG.saveSponsorEdit = function () {
    var id = OMAG.state.params.id || 'SP-041';
    var sp = S().getById('sponsors', id);
    if (!sp) { OMAG.toast(T('الراعي مش موجود', 'Sponsor not found'), 'warn'); return; }
    var name = val('sp-name');
    if (!name) { focus('sp-name'); OMAG.toast(T('اسم الشركة مطلوب', 'Company name is required'), 'warn'); return; }

    var nextCat = OMAG.catOf(val('sp-cat') || OMAG.catKeyOf(sp.cat));
    var nextLevel = val('sp-level') || sp.level;
    var nextDesc = val('sp-desc');
    var nextContact = val('sp-contact');
    var diff = [];
    function push(label, from, to) {
      var a = String(from == null ? '' : from), b = String(to == null ? '' : to);
      if (a !== b) diff.push({ f: label, from: a || '—', to: b || '—' });
    }
    push({ ar: 'اسم الشركة', en: 'Company name' }, OMAG.L(sp.name), name);
    push({ ar: 'الفئة', en: 'Industry' }, OMAG.L(sp.cat), OMAG.L(nextCat));
    push({ ar: 'المستوى', en: 'Level' }, OMAG.lvlLabel(sp.level), OMAG.lvlLabel(nextLevel));
    push({ ar: 'الوصف', en: 'Description' }, OMAG.L(sp.desc), nextDesc);
    push({ ar: 'شخص التواصل', en: 'Contact person' }, OMAG.L(sp.contact), nextContact);
    push({ ar: 'الموبايل', en: 'Phone' }, sp.phone, val('sp-phone'));
    push({ ar: 'البريد', en: 'Email' }, sp.mail, val('sp-mail'));
    push({ ar: 'الموقع', en: 'Website' }, sp.web, val('sp-web'));
    var beforeLinks = normLinks(sp.links), afterLinks = normLinks(OMAG.draft.links);
    function linkNames(o) {
      var names = [];
      ['leagues', 'teams'].forEach(function (k) {
        (o[k] || []).forEach(function (id) { names.push(OMAG.linkName(k, id) || id); });
      });
      return names.join('، ') || '—';
    }
    if (linkNames(beforeLinks) !== linkNames(afterLinks)) {
      diff.push({ f: { ar: 'الروابط', en: 'Associations' }, from: linkNames(beforeLinks), to: linkNames(afterLinks) });
    }
    if (OMAG.draft.logo && OMAG.draft.logo !== sp.logo) {
      diff.push({ f: { ar: 'الشعار', en: 'Logo' }, from: sp.logo ? T('شعار قديم', 'previous logo') : '—', to: T('شعار جديد', 'new logo') });
    }
    if (!diff.length) { OMAG.toast(T('مفيش تغييرات تتحفظ', 'No changes to save'), 'warn'); return; }

    sp.name = { ar: name, en: name };
    sp.mark = initials(name);
    sp.cat = nextCat;
    sp.level = nextLevel;
    if (nextDesc) sp.desc = { ar: nextDesc, en: nextDesc };
    sp.contact = { ar: nextContact || '—', en: nextContact || '—' };
    sp.phone = val('sp-phone') || '—';
    sp.mail = val('sp-mail');
    sp.web = val('sp-web');
    sp.links = normLinks(OMAG.draft.links);
    if (OMAG.draft.logo) sp.logo = OMAG.draft.logo;
    sp.last = { ar: 'الآن', en: 'Just now' };
    S().upsert('sponsors', sp);

    var head = T('عدّل بيانات الراعي — ' + diff.length + ' حقل', 'Edited sponsor details — ' + diff.length + ' field(s)');
    var parts = diff.slice(0, 4).map(function (d) { return OMAG.L(d.f) + ': ' + d.from + ' → ' + d.to; }).join(' · ');
    OMAG.audit({ ar: head + ' — ' + parts, en: head + ' — ' + parts }, { ref: id, tag: 'sponsor', diff: diff });
    OMAG.draft = { logo: sp.logo || null, links: normLinks(sp.links) };
    OMAG.toast(T('التغييرات اتحفظت وسُجلت بفرق قبل/بعد', 'Changes saved and audited with a before/after diff'));
    OMAG.go('sponsor', { id: id });
  };

  /* app.js بينادي الدالة دي من زرار الحفظ في الشاشتين */
  OMAG.saveSponsor = function (isEdit) {
    if (isEdit) return OMAG.saveSponsorEdit();
    return OMAG.saveSponsorNew();
  };

  /* ---------- 03 · نشر باقة ---------- */
  OMAG.pkgPick = OMAG.pkgPick || [];
  OMAG.pkgDeliv = OMAG.pkgDeliv || [];
  OMAG.togglePkg = function (el, kind, id) {
    var arr = kind === 'place' ? OMAG.pkgPick : OMAG.pkgDeliv;
    var i = arr.indexOf(id);
    if (i > -1) { arr.splice(i, 1); el.classList.remove('on'); }
    else { arr.push(id); el.classList.add('on'); }
    var c1 = document.getElementById('pk-count'); if (c1) c1.textContent = OMAG.pkgPick.length;
    var c2 = document.getElementById('pk-count2'); if (c2) c2.textContent = OMAG.pkgDeliv.length;
    var s1 = document.getElementById('pk-s1'); if (s1) s1.textContent = OMAG.pkgPick.length;
    var s2 = document.getElementById('pk-s2'); if (s2) s2.textContent = OMAG.pkgDeliv.length;
  };

  OMAG.publishPackage = function (asDraft) {
    var name = val('pk-name');
    if (!name) { focus('pk-name'); OMAG.toast(T('اسم الباقة مطلوب', 'Package name is required'), 'warn'); return; }
    if (!OMAG.pkgPick.length) { OMAG.toast(T('اختار موضع واحد على الأقل', 'Pick at least one placement'), 'warn'); return; }
    var rawPrice = val('pk-price').replace(/[^\d]/g, '');
    var price = OMAG.canSeeMoney() ? (parseInt(rawPrice, 10) || 0) : null;
    var id = nextId('PKG', S().get('packages'), 1);
    var items = OMAG.pkgDeliv.map(function (d) {
      var found = null;
      OMAG.PKG_DELIVS.forEach(function (x) { if (x.k === d) found = x; });
      return found ? { ar: found.ar, en: found.en } : { ar: d, en: d };
    });
    var pkg = {
      id: id,
      name: { ar: name, en: name },
      level: val('pk-level') || 'gold',
      price: price,
      duration: val('pk-dur') || 'season',
      priority: val('pk-prio') || 'high',
      maxExposure: parseInt(val('pk-max'), 10) || 12,
      exclusive: on('pk-excl'),
      placements: OMAG.pkgPick.length,
      deliverables: OMAG.pkgDeliv.length,
      placementIds: OMAG.pkgPick.slice(),
      using: 0,
      status: asDraft ? 'draft' : 'active',
      items: items,
      createdAt: OMAG.stamp()
    };
    S().upsert('packages', pkg);
    /* المواضع المضمّنة بتحجز في المخزون */
    OMAG.pkgPick.forEach(function (pid) {
      var p = S().getById('placements', pid);
      if (!p) return;
      p.booked = Math.min(p.slots, (p.booked || 0) + 1);
      p.pkgRefs = (p.pkgRefs || []).concat([id]);
    });
    S().flush();
    OMAG.audit(
      asDraft
        ? { ar: 'حفظ باقة ' + id + ' كمسودة — ' + name, en: 'Saved package ' + id + ' as a draft — ' + name }
        : { ar: 'نشر باقة ' + id + ' — ' + name + ' (' + OMAG.pkgPick.length + ' موضع)', en: 'Published package ' + id + ' — ' + name + ' (' + OMAG.pkgPick.length + ' placements)' },
      { ref: id, tag: 'package', tone: 'gate' }
    );
    OMAG.pkgPick = []; OMAG.pkgDeliv = [];
    OMAG.toast(asDraft
      ? T('اتحفظت مسودة الباقة في الستور', 'Package saved as a draft in the store')
      : T('الباقة اتنشرت، ظهرت في القائمة، والمواضع اتحجزت في المخزون', 'Package published, listed, and its placements booked in inventory'));
    OMAG.go('packages');
  };

  /* ---------- 04 · المجدول ---------- */
  OMAG.schedModel = function () {
    var moved = OMAG.sched && OMAG.sched.resolved;
    return [
      { placement: 'PL-02', rows: [
        { c: 'CMP-112', sp: 'SP-041', from: '20:00', to: '20:40', dur: '10s' },
        { c: 'CMP-109', sp: 'SP-052', from: moved ? '21:15' : '20:30', to: moved ? '21:30' : '21:15', dur: '10s' }
      ] },
      { placement: 'PL-01', rows: [
        { c: 'CMP-118', sp: 'SP-038', from: '18:00', to: '19:00', dur: '15s' },
        { c: 'CMP-104', sp: 'SP-044', from: '20:30', to: '21:30', dur: '15s' }
      ] },
      { placement: 'PL-09', rows: [
        { c: 'CMP-104', sp: 'SP-044', from: '20:00', to: '20:30', dur: '6s' },
        { c: 'CMP-115', sp: 'SP-046', from: '21:00', to: '21:30', dur: '6s' }
      ] },
      { placement: 'PL-06', rows: [
        { c: null, sp: 'SP-053', from: '18:30', to: '19:30', dur: 'static' }
      ] }
    ];
  };
  OMAG.schedClashes = function () {
    var out = [];
    OMAG.schedModel().forEach(function (g) {
      for (var i = 0; i < g.rows.length; i++) {
        for (var j = i + 1; j < g.rows.length; j++) {
          var a = g.rows[i], b = g.rows[j];
          if (a.from < b.to && b.from < a.to) {
            out.push({
              placement: g.placement, a: a, b: b,
              from: (a.from > b.from ? a.from : b.from),
              to: (a.to < b.to ? a.to : b.to)
            });
          }
        }
      }
    });
    return out;
  };
  OMAG.schedApplied = function () {
    var a = S().get('schedules').filter(function (x) { return x.date === '2026-12-12'; });
    return a.length ? a[a.length - 1] : null;
  };
  OMAG.applySchedule = function () {
    var clash = OMAG.schedClashes();
    if (clash.length) {
      OMAG.toast(T('مش هينفع نطبّق: فيه ' + clash.length + ' تعارض على موضع حصري', 'Cannot apply: ' + clash.length + ' conflict(s) on an exclusive placement'), 'warn');
      return;
    }
    var prev = OMAG.schedApplied();
    var rows = [];
    OMAG.schedModel().forEach(function (g) {
      g.rows.forEach(function (r) {
        rows.push({ placementId: g.placement, campaignId: r.c, sponsorId: r.sp, from: r.from, to: r.to, duration: r.dur });
      });
    });
    var sch = {
      id: 'SCH-2026-12-12',
      date: '2026-12-12',
      matchId: 'M-26-109',
      rows: rows,
      version: prev ? (prev.version || 1) + 1 : 1,
      appliedAt: OMAG.stamp(),
      appliedBy: ME,
      status: 'applied'
    };
    S().upsert('schedules', sch);
    OMAG.audit(
      { ar: 'طبّق جدول 12 ديسمبر — ' + rows.length + ' سطر على 4 مواضع (نسخة ' + sch.version + ')', en: 'Applied the 12 Dec schedule — ' + rows.length + ' rows across 4 placements (version ' + sch.version + ')' },
      { ref: sch.id, tag: 'schedule', tone: 'gate' }
    );
    OMAG.toast(T('الجدول اتطبق واتكتب في الستور واتسجل في التدقيق', 'Schedule applied, written to the store and audited'));
    OMAG.render();
  };

  /* ---------- 05 · طباعة / PDF ---------- */
  /* بيخفي كل حاجة غير المعاينة قبل الطباعة، ويرجّعها بعدها */
  /* الطباعة: التقرير بيتنقل لبره أي grid/flex/عرض ثابت (container في body)،
     وكل حاجة تانية في الصفحة بتتشال. بعد الطباعة بيرجع مكانه بالظبط. */
  OMAG.prepPrint = function () {
    var target = document.querySelector('.print-target');
    if (!target) {
      document.body.classList.add('printing-report');
      return function () { document.body.classList.remove('printing-report'); };
    }
    var parent = target.parentNode;
    var next = target.nextSibling;
    var root = document.createElement('div');
    root.id = 'print-root';
    document.body.appendChild(root);
    root.appendChild(target);
    document.body.classList.add('printing-report');
    return function () {
      if (next && next.parentNode === parent) parent.insertBefore(target, next);
      else parent.appendChild(target);
      if (root.parentNode) root.parentNode.removeChild(root);
      document.body.classList.remove('printing-report');
    };
  };

  OMAG.printReport = function () {
    var sp = S().getById('sponsors', OMAG.rep.sponsor);
    var name = 'OM-AGARM-report-' + (sp ? sp.id : 'SP') + '-' + new Date().toISOString().slice(0, 10);
    var prevTitle = document.title;
    var restore = OMAG.prepPrint();
    document.title = name;
    var done = function () {
      restore();
      document.title = prevTitle;
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    setTimeout(function () {
      try { window.print(); } catch (e) { done(); OMAG.toast(T('الطباعة مش متاحة هنا', 'Printing is not available here'), 'warn'); }
    }, 80);
    setTimeout(done, 60000);
  };
})();
