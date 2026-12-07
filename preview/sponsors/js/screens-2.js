/* ============================================================
   screens-2.js — الباقات، مخزون الإعلانات، المواضع، الحملات، المجدول
   ============================================================ */
window.OMAG = window.OMAG || {};
(function () {
  var D = OMAG.data, T = function (a, e) { return OMAG.T(a, e); };

  /* ================= 06 · packages ================= */
  OMAG.pkgFilter = 'all';
  OMAG.screens.packages = {
    title: { ar: 'باقات الرعاية', en: 'Sponsorship packages' },
    crumb: { ar: 'الرعاية / الباقات', en: 'Sponsorship / Packages' },
    sub: { ar: 'الباقات اللي بتتباع للرعاة: المواضع، التسليمات، الحصرية، والسعر.', en: 'What sponsors buy: placements, deliverables, exclusivity and price.' },
    render: function () {
      var rows = D.packages.filter(function (p) { return OMAG.pkgFilter === 'all' || p.status === OMAG.pkgFilter; });
      var cards = rows.map(function (p) {
        var lvl = { platinum: 'بلاتيني', gold: 'ذهبي', silver: 'فضي', bronze: 'برونزي', custom: 'مخصص' }[p.level];
        return '<article class="pkg' + (p.level === 'platinum' ? ' featured' : '') + '">'
          + '<div class="pkg-hd"><div><div class="pkg-name">' + OMAG.L(p.name) + '</div><div class="note">' + p.id + ' · ' + (p.exclusive ? T('حصري', 'Exclusive') : T('غير حصري', 'Non-exclusive')) + '</div></div>' + OMAG.levelBadge(p.level) + '</div>'
          + '<div><div class="pkg-price">' + OMAG.money(p.price) + '</div><div class="note">' + T('للموسم الكامل', 'per full season') + '</div></div>'
          + '<div class="pkg-items">' + p.items.slice(0, 3).map(function (i) { return '<div class="pi">' + OMAG.I('check') + OMAG.L(i) + '</div>'; }).join('') + '</div>'
          + '<div class="row gap8 wrap"><span class="badge b-mute">' + p.placements + ' ' + T('موضع', 'placements') + '</span><span class="badge b-mute">' + p.deliverables + ' ' + T('تسليم', 'deliverables') + '</span>' + OMAG.badge(p.status) + '</div>'
          + '<div class="pkg-ft"><span class="note">' + T('مستخدمة عند', 'used by') + ' <b class="lat">' + p.using + '</b> ' + T('راعي', 'sponsors') + '</span>'
          + '<div class="row gap6">' + OMAG.btn(T('تعديل', 'Edit'), { v: 'sm', onclick: "OMAG.toast(OMAG.T('فتح محرر الباقة (محاكاة)','Package editor opened (simulated)'))" })
          + OMAG.btn(T('نسخ', 'Duplicate'), { v: 'sm ghost', onclick: "OMAG.toast(OMAG.T('اتنسخت الباقة كمسودة','Package duplicated as draft'))" }) + '</div></div></article>';
      }).join('');
      return '<div class="page-hd"><div><h2>' + T('باقات الرعاية', 'Sponsorship packages') + '</h2><p>' + T('6 باقات — كل باقة بتحدد المواضع والتسليمات والحصرية.', '6 packages — each defines placements, deliverables and exclusivity.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('إنشاء باقة', 'Create package'), { v: 'primary', icon: 'plus', onclick: "OMAG.go('package-new')" }) + '</div></div>'
        + OMAG.chips([{ k: 'all', t: T('الكل', 'All'), c: 6 }, { k: 'active', t: T('نشطة', 'Active'), c: 5 }, { k: 'draft', t: T('مسودة', 'Draft'), c: 1 }], OMAG.pkgFilter, 'OMAG.setPkgFilter')
        + '<div class="pkg-grid">' + cards + '</div>' + OMAG.moneyNote();
    }
  };
  OMAG.setPkgFilter = function (k) { OMAG.pkgFilter = k; OMAG.render(); };

  /* ================= 07 · package create ================= */
  OMAG.screens['package-new'] = {
    title: { ar: 'إنشاء باقة', en: 'Create package' },
    crumb: { ar: 'الرعاية / الباقات / جديدة', en: 'Sponsorship / Packages / New' },
    sub: { ar: 'الباقة بتتكوّن من مواضع وتسليمات. النشر بيتسجل في التدقيق.', en: 'A package is made of placements and deliverables. Publishing is audited.' },
    render: function () {
      var places = D.placements.slice(0, 6).map(function (p, i) {
        return '<label class="check' + (i < 3 ? ' on' : '') + '" onclick="this.classList.toggle(\'on\');return false">'
          + '<span class="box">' + OMAG.I('check') + '</span><span>' + OMAG.L(p.name) + '<i style="font-style:normal;color:var(--mut);display:block;font-size:10.5px">' + OMAG.L(p.type) + ' · ' + (p.exclusive ? T('حصري', 'exclusive') : T('مشترك', 'shared')) + '</i></span></label>';
      }).join('');
      var dels = ['لوحة LED — 8 مباريات', 'شريط البث — 12 ظهور', 'خلفية مؤتمر — 4 فعاليات', 'شارة التطبيق — شهر'].map(function (d, i) {
        return '<label class="check' + (i < 2 ? ' on' : '') + '" onclick="this.classList.toggle(\'on\');return false"><span class="box">' + OMAG.I('check') + '</span><span>' + d + '</span></label>';
      }).join('');
      var form = OMAG.card({ title: T('تعريف الباقة', 'Package definition'), body: '<div class="form-grid">'
        + '<label class="field"><span class="field-l">' + T('اسم الباقة', 'Package name') + '</span><input value="' + T('باقة الشريك الرسمي', 'Official partner package') + '"></label>'
        + '<label class="field"><span class="field-l">' + T('المستوى', 'Level') + '</span><select><option>' + T('بلاتيني', 'Platinum') + '</option><option>' + T('ذهبي', 'Gold') + '</option><option>' + T('فضي', 'Silver') + '</option></select></label>'
        + '<label class="field"><span class="field-l">' + T('السعر للموسم', 'Season price') + '</span><input dir="ltr" value="2,750,000" ' + (OMAG.canSeeMoney() ? '' : 'disabled') + '><i class="note">' + (OMAG.canSeeMoney() ? T('يظهر لدور المالية فقط', 'Finance role only') : T('مقفول لدورك', 'Locked for your role')) + '</i></label>'
        + '<label class="field"><span class="field-l">' + T('المدة', 'Duration') + '</span><select><option>' + T('موسم كامل', 'Full season') + '</option><option>' + T('نصف موسم', 'Half season') + '</option></select></label>'
        + '<label class="field"><span class="field-l">' + T('أولوية الظهور', 'Display priority') + '</span><select><option>' + T('عالية', 'High') + '</option><option>' + T('متوسطة', 'Medium') + '</option></select></label>'
        + '<label class="field"><span class="field-l">' + T('أقصى ظهور لكل مباراة', 'Max exposures per match') + '</span><input dir="ltr" value="12"></label>'
        + '<div class="full row between" style="border:1px solid var(--line);border-radius:10px;padding:12px"><div><b style="font-size:13px">' + T('حصرية المواضع', 'Placement exclusivity') + '</b><div class="note">' + T('لو مفعّلة، مفيش راعي تاني على نفس الموضع.', 'When on, no other sponsor can use the same placement.') + '</div></div>'
        + '<div class="switch on" onclick="this.classList.toggle(\'on\')" role="switch" aria-checked="true" tabindex="0"></div></div>'
        + '</div>' });
      var side = OMAG.card({ title: T('المواضع المضمّنة', 'Included placements'), sub: '6', body: places })
        + OMAG.card({ title: T('التسليمات المطلوبة', 'Required deliverables'), sub: '4', body: dels })
        + OMAG.card({ title: T('ملخص', 'Summary'), body: '<div class="list">'
          + '<div class="li">' + T('المواضع', 'Placements') + '<b class="lr lat">3</b></div>'
          + '<div class="li">' + T('التسليمات', 'Deliverables') + '<b class="lr lat">2</b></div>'
          + '<div class="li">' + T('الحصرية', 'Exclusivity') + '<span class="lr"><span class="badge b-ok">' + T('مفعّلة', 'On') + '</span></span></div>'
          + '</div><div class="strip gate" style="margin-top:10px">' + OMAG.I('audit') + '<span>' + T('النشر بيسجل: مين، إمتى، وإيه اللي اتغيّر.', 'Publishing logs who, when and what changed.') + '</span></div>' });
      return '<div class="page-hd"><div><h2>' + T('إنشاء باقة', 'Create package') + '</h2><p>' + T('اختار المواضع والتسليمات، وحدد السعر والحصرية.', 'Pick placements and deliverables, set price and exclusivity.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('إلغاء', 'Cancel'), { v: 'ghost', onclick: "OMAG.go('packages')" })
        + OMAG.btn(T('حفظ كمسودة', 'Save draft'), { onclick: "OMAG.toast(OMAG.T('مسودة اتحفظت','Draft saved'))" })
        + OMAG.btn(T('نشر الباقة', 'Publish package'), { v: 'primary', icon: 'check', onclick: "OMAG.toast(OMAG.T('الباقة اتنشرت وسُجلت في التدقيق','Package published and audited'))" }) + '</div></div>'
        + '<div class="split-l"><div class="col gap16">' + side + '</div>' + form + '</div>';
    }
  };

  /* ================= 08 · inventory ================= */
  OMAG.invFilter = 'all';
  OMAG.screens.inventory = {
    title: { ar: 'مخزون الإعلانات', en: 'Advertising inventory' },
    crumb: { ar: 'الرعاية / المخزون', en: 'Sponsorship / Inventory' },
    sub: { ar: 'كل موضع إعلاني، سعته، المحجوز منه، وحالته — مع سعر الوحدة للأدوار المالية.', en: 'Every placement, its capacity, what is booked and its state — unit price for finance roles.' },
    render: function () {
      var total = D.placements.length, booked = D.placements.filter(function (p) { return p.booked >= p.slots; }).length;
      var free = D.placements.filter(function (p) { return p.booked < p.slots; }).length;
      var conf = D.placements.filter(function (p) { return p.state === 'conflict'; }).length;
      var list = D.placements.filter(function (p) { return OMAG.invFilter === 'all' || OMAG.L(p.type) === OMAG.invFilter; });
      var cards = list.map(function (p) {
        var pct = Math.round(p.booked / p.slots * 100);
        return '<article class="inv' + (p.state === 'conflict' ? ' conflict' : '') + '">'
          + '<div class="inv-hd"><div><div class="inv-name">' + OMAG.L(p.name) + '</div><div class="inv-meta">' + OMAG.L(p.type) + ' · ' + (p.exclusive ? T('حصري', 'Exclusive') : T('مشترك', 'Shared')) + '</div></div>'
          + (p.state === 'conflict' ? OMAG.badge('conflict') : OMAG.badge('open')) + '</div>'
          + '<div class="util">' + OMAG.meter(pct, pct === 100 ? 'warn' : '') + '<b class="lat">' + p.booked + '/' + p.slots + '</b></div>'
          + '<div class="row between"><span class="note">' + p.spec + '</span>' + (OMAG.canSeeMoney() ? '<span class="money">' + OMAG.n(p.unit) + '<span class="cur"> ' + T('ج.م', 'EGP') + '</span></span>' : '<span class="money-locked">' + OMAG.I('lock') + '•••••</span>') + '</div>'
          + '<div class="row gap6">' + OMAG.btn(T('التفاصيل', 'Details'), { v: 'sm', onclick: "OMAG.go('placement',{id:\'' + p.id + '\'})" })
          + OMAG.btn(T('احجز', 'Book'), { v: 'sm primary', onclick: "OMAG.toast(OMAG.T('الحجز بيفتح من المجدول','Booking starts from the scheduler'))" }) + '</div></article>';
      }).join('');
      return '<div class="page-hd"><div><h2>' + T('مخزون الإعلانات', 'Advertising inventory') + '</h2><p>' + T('10 مواضع عبر الملعب والبث والتطبيق والفعاليات.', '10 placements across stadium, broadcast, app and events.') + '</p></div></div>'
        + '<div class="stat-row">'
        + OMAG.kpi({ label: T('إجمالي المواضع', 'Total placements'), value: total, icon: 'layers' })
        + OMAG.kpi({ label: T('محجوز بالكامل', 'Fully booked'), value: booked, icon: 'check' })
        + OMAG.kpi({ label: T('متاح', 'Available'), value: free, icon: 'eye' })
        + OMAG.kpi({ label: T('تعارض', 'Conflicts'), value: conf, icon: 'warn', tone: 'live' })
        + '</div>'
        + OMAG.chips([{ k: 'all', t: T('الكل', 'All'), c: 10 }, { k: 'بث', t: T('بث', 'Broadcast'), c: 5 }, { k: 'ملعب', t: T('ملعب', 'Stadium'), c: 2 }, { k: 'تطبيق', t: T('تطبيق', 'App'), c: 2 }, { k: 'فعالية', t: T('فعالية', 'Event'), c: 1 }], OMAG.invFilter, 'OMAG.setInvFilter')
        + '<div class="inv-grid">' + cards + '</div>' + OMAG.moneyNote();
    }
  };
  OMAG.setInvFilter = function (k) { OMAG.invFilter = k; OMAG.render(); };

  /* ================= 09 · placement ================= */
  OMAG.screens.placement = {
    title: { ar: 'تفاصيل موضع إعلاني', en: 'Placement details' },
    crumb: { ar: 'الرعاية / المخزون / موضع', en: 'Sponsorship / Inventory / Placement' },
    sub: { ar: 'السعة، الحجوزات، المواصفات، السعر، وسجل التدقيق للموضع.', en: 'Capacity, bookings, specs, price and the placement audit trail.' },
    render: function () {
      var p = null, i;
      for (i = 0; i < D.placements.length; i++) if (D.placements[i].id === (OMAG.state.params.id || 'PL-02')) p = D.placements[i];
      if (!p) return OMAG.stateBlock('error');
      var days = ['08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21'];
      var strip = days.map(function (d, ix) {
        var st = ix % 4 === 0 ? 'full' : ix % 3 === 0 ? 'part' : 'free';
        return '<div class="cal-cell ' + st + '"><span class="lat">' + d + '</span><i></i></div>';
      }).join('');
      var bookings = [
        ['نايل تيليكوم', 'CMP-112', '08 — 14 Dec', 'active'],
        ['بيت التمويل', 'CMP-109', '12 — 20 Dec', 'paused'],
        ['دلتا للمياه', 'CMP-104', '15 — 18 Dec', 'scheduled']
      ].map(function (b) {
        return '<tr><td><b style="font-weight:600">' + b[0] + '</b></td><td class="lat c">' + b[1] + '</td><td class="c nowrap">' + b[2] + '</td><td>' + OMAG.badge(b[3]) + '</td></tr>';
      });
      return '<div class="page-hd"><div><h2>' + OMAG.L(p.name) + ' ' + (p.exclusive ? '<span class="badge b-warn">' + T('حصري', 'Exclusive') + '</span>' : '') + '</h2>'
        + '<p>' + OMAG.L(p.type) + ' · ' + p.id + ' · ' + p.spec + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('احجز الموضع', 'Book placement'), { v: 'primary', icon: 'plus', onclick: "OMAG.go('scheduler')" }) + '</div></div>'
        + (p.state === 'conflict' ? '<div class="strip live">' + OMAG.I('warn') + '<span><b>' + T('تعارض حصري:', 'Exclusivity conflict:') + '</b> ' + T('نايل تيليكوم وبيت التمويل على نفس الموضع 20:00–21:00 يوم 12 ديسمبر.', 'Nile Telecom and Beit Tamweel on the same placement 20:00–21:00 on 12 Dec.') + '</span>'
          + OMAG.btn(T('افتح المجدول', 'Open scheduler'), { v: 'sm danger', onclick: "OMAG.go('scheduler')" }) + '</div>' : '')
        + '<div class="split">'
        + '<div class="col gap16">'
        + OMAG.card({ title: T('الإتاحة — 14 يوم', 'Availability — 14 days'), sub: T('أخضر متاح · أصفر جزئي · أحمر مكتمل', 'green free · amber partial · red full'),
          body: '<div class="cal-strip">' + strip + '</div>'
            + '<div class="hr"></div>'
            + OMAG.tbl([T('الراعي', 'Sponsor'), T('الحملة', 'Campaign'), T('الفترة', 'Period'), T('الحالة', 'Status')], bookings) })
        + OMAG.card({ title: T('سجل التدقيق', 'Audit trail'), body: '<div class="list">'
          + '<div class="li"><span class="lm lat">10:48</span><div>' + T('هدى سامي حدّثت السعة من 6 إلى 8', 'Hoda Samy raised capacity 6 → 8') + '</div></div>'
          + '<div class="li"><span class="lm lat">09:12</span><div>' + T('النظام أوقف حجز بيت التمويل مؤقتًا', 'System paused the Beit Tamweel booking') + '</div></div>'
          + '</div>' })
        + '</div>'
        + '<div class="col gap16">'
        + OMAG.card({ title: T('المواصفات', 'Specifications'), body: '<div class="list">'
          + '<div class="li">' + T('الأبعاد', 'Dimensions') + '<span class="lr lat">' + p.spec.split(' · ')[0] + '</span></div>'
          + '<div class="li">' + T('الصيغة', 'Format') + '<span class="lr">' + p.spec.split(' · ')[1] + '</span></div>'
          + '<div class="li">' + T('المدة', 'Duration') + '<span class="lr">' + p.spec.split(' · ')[2] + '</span></div>'
          + '<div class="li">' + T('السعة', 'Capacity') + '<span class="lr lat">' + p.slots + '</span></div>'
          + '<div class="li">' + T('المحجوز', 'Booked') + '<span class="lr lat">' + p.booked + '</span></div>'
          + '</div>' })
        + OMAG.card({ title: T('التسعير', 'Pricing'), sub: T('مالية فقط', 'finance only'), body: '<div class="list">'
          + '<div class="li">' + T('سعر الوحدة', 'Unit price') + '<span class="lr">' + OMAG.money(p.unit) + '</span></div>'
          + '<div class="li">' + T('الموسم', 'Season') + '<span class="lr">' + OMAG.money(p.unit * p.slots) + '</span></div>'
          + '</div>' + OMAG.moneyNote() })
        + '</div></div>';
    }
  };

  /* ================= 10 · campaigns ================= */
  OMAG.campFilter = 'all';
  OMAG.screens.campaigns = {
    title: { ar: 'إدارة الحملات', en: 'Campaign management' },
    crumb: { ar: 'الرعاية / الحملات', en: 'Sponsorship / Campaigns' },
    sub: { ar: 'كل حملة، راعيها، مواضعها، نسبة تنفيذها، والتنبيهات.', en: 'Every campaign, its sponsor, placements, execution and alerts.' },
    render: function () {
      var rows = D.campaigns.filter(function (c) { return OMAG.campFilter === 'all' || c.status === OMAG.campFilter; }).map(function (c) {
        var s = OMAG.sponsorById(c.sponsor);
        return '<tr><td><div class="cell-main">' + OMAG.avatar(s.mark) + '<div><span class="nm">' + OMAG.L(c.name) + '</span><span class="sc">' + c.id + ' · ' + OMAG.L(s.name) + '</span></div></div></td>'
          + '<td class="n">' + c.placements + '</td>'
          + '<td class="c nowrap">' + c.from + ' — ' + c.to + '</td>'
          + '<td style="min-width:130px"><div class="row gap8"><div class="meter"><i class="' + (c.status === 'paused' ? 'live' : '') + '" style="width:' + c.exec + '%"></i></div><b class="num">' + c.exec + '%</b></div></td>'
          + '<td>' + OMAG.badge(c.status) + '</td>'
          + '<td class="c">' + (c.alert ? '<span class="badge b-live">' + OMAG.I('warn') + OMAG.L(c.alert) + '</span>' : '—') + '</td>'
          + '<td class="act"><button type="button" class="btn sm" onclick="OMAG.go(\'scheduler\')">' + T('الجدول', 'Schedule') + '</button></td></tr>';
      });
      return '<div class="page-hd"><div><h2>' + T('إدارة الحملات', 'Campaign management') + '</h2><p>' + T('8 حملات — 4 نشطة، 2 مجدولة، 1 منتهية، 1 موقوفة.', '8 campaigns — 4 active, 2 scheduled, 1 ended, 1 paused.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('حملة جديدة', 'New campaign'), { v: 'primary', icon: 'plus', onclick: "OMAG.toast(OMAG.T('نموذج الحملة بيفتح من المجدول','Campaign form opens from the scheduler'))" }) + '</div></div>'
        + '<div class="stat-row">'
        + OMAG.kpi({ label: T('حملات نشطة', 'Active'), value: 4, icon: 'play' })
        + OMAG.kpi({ label: T('مجدولة هذا الأسبوع', 'Scheduled this week'), value: 2, icon: 'cal' })
        + OMAG.kpi({ label: T('موقوفة بسبب تعارض', 'Paused by conflict'), value: 1, icon: 'warn', tone: 'live' })
        + '</div>'
        + OMAG.chips([{ k: 'all', t: T('الكل', 'All'), c: 8 }, { k: 'active', t: T('نشطة', 'Active'), c: 4 }, { k: 'scheduled', t: T('مجدولة', 'Scheduled'), c: 2 }, { k: 'paused', t: T('موقوفة', 'Paused'), c: 1 }, { k: 'ended', t: T('منتهية', 'Ended'), c: 1 }], OMAG.campFilter, 'OMAG.setCampFilter')
        + '<div class="card"><div class="card-bd flush">'
        + OMAG.tbl([T('الحملة', 'Campaign'), T('المواضع', 'Placements'), T('الفترة', 'Period'), T('التنفيذ', 'Execution'), T('الحالة', 'Status'), T('تنبيه', 'Alert'), ''], rows)
        + '</div></div>';
    }
  };
  OMAG.setCampFilter = function (k) { OMAG.campFilter = k; OMAG.render(); };

  /* ================= 11 · scheduler ================= */
  OMAG.sched = { resolved: false };
  OMAG.resolveConflict = function () {
    OMAG.modal({
      title: T('حل تعارض الحصرية', 'Resolve exclusivity conflict'),
      sub: T('موضع «شريط البث السفلي» حصري. لازم قرار قبل تطبيق الجدول.', 'The lower bar placement is exclusive. A decision is required before applying.'),
      body: '<div class="strip live" style="margin-bottom:14px">' + OMAG.I('warn') + '<span>' + T('نايل تيليكوم (CMP-112) 20:00–20:40 · بيت التمويل (CMP-109) 20:30–21:15', 'Nile Telecom (CMP-112) 20:00–20:40 · Beit Tamweel (CMP-109) 20:30–21:15') + '</span></div>'
        + '<div class="col gap8">'
        + '<label class="check on" onclick="OMAG.pick(this)"><span class="box">' + OMAG.I('check') + '</span><span><b>' + T('أولوية للعقد الأعلى قيمة', 'Priority to the higher-value contract') + '</b><br>' + T('يتأجل بيت التمويل لـ 21:15 — بيتسجل في التدقيق.', 'Beit Tamweel moves to 21:15 — logged in audit.') + '</span></label>'
        + '<label class="check" onclick="OMAG.pick(this)"><span class="box">' + OMAG.I('check') + '</span><span><b>' + T('تقسيم الوقت', 'Split the slot') + '</b><br>' + T('20:00–20:30 لنايل، 20:30–21:00 لبيت التمويل.', '20:00–20:30 Nile, 20:30–21:00 Beit Tamweel.') + '</span></label>'
        + '<label class="check" onclick="OMAG.pick(this)"><span class="box">' + OMAG.I('check') + '</span><span><b>' + T('إلغاء حجز بيت التمويل', 'Cancel the Beit Tamweel booking') + '</b><br>' + T('يحتاج موافقة مسؤول العقود.', 'Needs contract-owner approval.') + '</span></label>'
        + '</div>',
      actions: [{ label: T('إلغاء', 'Cancel'), v: 'ghost' }, { label: T('طبّق الحل', 'Apply resolution'), v: 'primary', onclick: 'OMAG.applyResolution()' }]
    });
  };
  OMAG.pick = function (el) {
    var sibs = el.parentNode.querySelectorAll('.check');
    for (var i = 0; i < sibs.length; i++) sibs[i].classList.remove('on');
    el.classList.add('on');
  };
  OMAG.applyResolution = function () {
    OMAG.sched.resolved = true; OMAG.closeModal(); OMAG.render();
    OMAG.toast(T('اتحل التعارض — الجدول جاهز للتطبيق', 'Conflict resolved — schedule ready to apply'));
  };
  OMAG.applySchedule = function () {
    if (!OMAG.sched.resolved) { OMAG.toast(T('لازم تحل التعارض الأول', 'Resolve the conflict first'), 'warn'); return; }
    OMAG.toast(T('اتطبق الجدول وسُجل في التدقيق', 'Schedule applied and audited'));
  };

  OMAG.screens.scheduler = {
    title: { ar: 'مجدول الحملات', en: 'Campaign scheduler' },
    crumb: { ar: 'الرعاية / الحملات / المجدول', en: 'Sponsorship / Campaigns / Scheduler' },
    sub: { ar: 'جدولة المواضع بالساعة، مع كشف التعارض قبل التطبيق.', en: 'Hourly placement scheduling, with conflict detection before applying.' },
    render: function () {
      var hours = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];
      function bar(left, width, label, cls, dur) {
        return '<div class="gbar ' + cls + '" style="inset-inline-start:' + left + '%;width:' + width + '%"><span>' + label + '</span><span class="gd">' + dur + '</span></div>';
      }
      var rows = [
        { n: T('شريط البث السفلي', 'Broadcast lower bar'), m: 'PL-02 · ' + T('حصري', 'exclusive'), bars: (OMAG.sched.resolved
            ? bar(25, 12, 'نايل تيليكوم', '', '10s') + bar(37, 14, 'بيت التمويل', 'warn', '10s')
            : bar(25, 20, 'نايل تيليكوم', 'conflict', '10s') + bar(31, 22, 'بيت التمويل', 'conflict', '10s')) + (!OMAG.sched.resolved ? '<div class="conflict-zone" style="inset-inline-start:25%;width:28%"></div>' : '') },
        { n: T('لوحة LED المحيطية', 'Pitch LED boards'), m: 'PL-01 · ' + T('حصري', 'exclusive'), bars: bar(0, 25, 'أوريكس موتورز', '', '15s') + bar(62, 25, 'دلتا للمياه', 'alt', '15s') },
        { n: T('فاصل الشوط', 'Half-time bumper'), m: 'PL-09', bars: bar(50, 12, 'دلتا للمياه', 'alt', '6s') + bar(75, 12, 'فارما لايف', '', '6s') },
        { n: T('استوديو التحليل', 'Analysis studio'), m: 'PL-06 · ' + T('حصري', 'exclusive'), bars: bar(12, 18, 'ميدان للتطوير', '', 'ثابت') }
      ].map(function (r) {
        return '<div class="gantt-row"><div class="gl"><b>' + r.n + '</b><span>' + r.m + '</span></div><div class="gantt-track">' + r.bars + '</div></div>';
      }).join('');

      var rules = OMAG.card({ title: T('قواعد الجدولة', 'Scheduling rules'), body: '<div class="list">'
        + '<div class="li">' + T('أولوية الظهور', 'Display priority') + '<span class="lr"><span class="badge b-mute">' + T('عالية', 'High') + '</span></span></div>'
        + '<div class="li">' + T('حصرية الموضع', 'Placement exclusivity') + '<span class="lr"><span class="badge b-warn">' + T('مفعّلة', 'On') + '</span></span></div>'
        + '<div class="li">' + T('أقصى ظهور / مباراة', 'Max exposures / match') + '<span class="lr lat">12</span></div>'
        + '<div class="li">' + T('فاصل الدوران', 'Rotation interval') + '<span class="lr lat">90s</span></div>'
        + '<div class="li">' + T('مشغّل حدث المباراة', 'Match-event trigger') + '<span class="lr"><span class="badge b-ok">' + T('هدف / بطاقة', 'Goal / card') + '</span></span></div>'
        + '</div>' });

      var apply = OMAG.card({ title: T('تطبيق الجدول', 'Apply schedule'), body:
        (OMAG.sched.resolved
          ? '<div class="strip ok">' + OMAG.I('check') + '<span>' + T('التعارض اتحل — الجدول جاهز.', 'Conflict resolved — schedule ready.') + '</span></div>'
          : '<div class="strip live">' + OMAG.I('warn') + '<span>' + T('فيه تعارض واحد على موضع حصري. لازم قرار قبل التطبيق.', 'One conflict on an exclusive placement. A decision is needed first.') + '</span></div>')
        + '<div class="col gap8" style="margin-top:12px">'
        + OMAG.btn(T('حل التعارض', 'Resolve conflict'), { v: OMAG.sched.resolved ? 'ghost' : 'danger', icon: 'sliders', onclick: 'OMAG.resolveConflict()' })
        + OMAG.btn(T('تطبيق الجدول', 'Apply schedule'), { v: 'primary', icon: 'check', onclick: 'OMAG.applySchedule()', dis: !OMAG.sched.resolved })
        + '</div>'
        + '<div class="note" style="margin-top:10px">' + T('التطبيق بيسجل مين طبّق وإمتى.', 'Applying logs who did it and when.') + '</div>' });

      return '<div class="page-hd"><div><h2>' + T('مجدول الحملات', 'Campaign scheduler') + '</h2><p>' + T('12 ديسمبر 2026 · ملعب مركز الزقازيق · 18:00 — 22:00', '12 Dec 2026 · Zagazig center pitch · 18:00 — 22:00') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('الأسبوع', 'Week'), { v: 'ghost sm' }) + OMAG.btn(T('المباراة', 'Match'), { v: 'ghost sm' }) + '</div></div>'
        + (OMAG.sched.resolved
          ? '<div class="strip ok">' + OMAG.I('check') + '<span><b>' + T('مفيش تعارض.', 'No conflicts.') + '</b> ' + T('الجدول جاهز للتطبيق.', 'The schedule is ready to apply.') + '</span></div>'
          : '<div class="strip live">' + OMAG.I('warn') + '<span><b>' + T('تعارض حصري:', 'Exclusivity conflict:') + '</b> ' + T('نايل تيليكوم وبيت التمويل على «شريط البث السفلي» — 20:00 إلى 21:15.', 'Nile Telecom and Beit Tamweel on the lower bar — 20:00 to 21:15.') + '</span>'
            + OMAG.btn(T('حل التعارض', 'Resolve'), { v: 'sm danger', onclick: 'OMAG.resolveConflict()' }) + '</div>')
        + '<div class="split"><div class="col gap16">'
        + '<div class="gantt"><div class="gantt-head"><div class="gh-l">' + T('الموضع', 'Placement') + '</div><div class="gantt-hours">'
        + hours.map(function (h) { return '<span>' + h + '</span>'; }).join('') + '</div></div>' + rows + '</div>'
        + OMAG.card({ title: T('سجل التدقيق', 'Audit trail'), body: '<div class="list">'
          + '<div class="li"><span class="lm lat">11:20</span><div>' + T('النظام أوقف حملة «الشراكة المصرفية» لتعارض حصرية', 'System paused "Banking partnership" for an exclusivity conflict') + '</div></div>'
          + '<div class="li"><span class="lm lat">10:48</span><div>' + T('هدى سامي رفعت سعة الموضع إلى 8', 'Hoda Samy raised placement capacity to 8') + '</div></div>'
          + '</div>' })
        + '</div><div class="col gap16">' + rules + apply + '</div></div>';
    }
  };
})();
