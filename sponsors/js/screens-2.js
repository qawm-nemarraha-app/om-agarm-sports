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
      var nAll = D.packages.length;
      var nAct = D.packages.filter(function (p) { return p.status === 'active'; }).length;
      var nDraft = D.packages.filter(function (p) { return p.status === 'draft'; }).length;
      var cards = rows.map(function (p) {
        var lvl = { platinum: 'بلاتيني', gold: 'ذهبي', silver: 'فضي', bronze: 'برونزي', custom: 'مخصص' }[p.level];
        return '<article class="pkg' + (p.level === 'platinum' ? ' featured' : '') + '">'
          + '<div class="pkg-hd"><div><div class="pkg-name">' + OMAG.L(p.name) + '</div><div class="note">' + p.id + ' · ' + (p.exclusive ? T('حصري', 'Exclusive') : T('غير حصري', 'Non-exclusive')) + '</div></div>' + OMAG.levelBadge(p.level) + '</div>'
          + '<div><div class="pkg-price">' + OMAG.money(p.price) + '</div><div class="note">' + T('للموسم الكامل', 'per full season') + '</div></div>'
          + '<div class="pkg-items">' + ((p.items || []).length
              ? p.items.slice(0, 3).map(function (i) { return '<div class="pi">' + OMAG.I('check') + OMAG.L(i) + '</div>'; }).join('')
              : '<div class="pi">' + T('مفيش تسليمات مضافة', 'No deliverables added') + '</div>') + '</div>'
          + '<div class="row gap8 wrap"><span class="badge b-mute">' + p.placements + ' ' + T('موضع', 'placements') + '</span><span class="badge b-mute">' + p.deliverables + ' ' + T('تسليم', 'deliverables') + '</span>' + OMAG.badge(p.status) + '</div>'
          + '<div class="pkg-ft"><span class="note">' + T('مستخدمة عند', 'used by') + ' <b class="lat">' + p.using + '</b> ' + T('راعي', 'sponsors') + '</span>'
          + '<div class="row gap6">' + OMAG.btn(T('تعديل', 'Edit'), { v: 'sm', onclick: "OMAG.toast(OMAG.T('فتح محرر الباقة (محاكاة)','Package editor opened (simulated)'))" })
          + OMAG.btn(T('نسخ', 'Duplicate'), { v: 'sm ghost', onclick: "OMAG.toast(OMAG.T('اتنسخت الباقة كمسودة','Package duplicated as draft'))" }) + '</div></div></article>';
      }).join('');
      return '<div class="page-hd"><div><h2>' + T('باقات الرعاية', 'Sponsorship packages') + '</h2><p>' + nAll + ' ' + T('باقة — كل باقة بتحدد المواضع والتسليمات والحصرية.', 'packages — each defines placements, deliverables and exclusivity.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('إنشاء باقة', 'Create package'), { v: 'primary', icon: 'plus', onclick: "OMAG.go('package-new')" }) + '</div></div>'
        + OMAG.chips([{ k: 'all', t: T('الكل', 'All'), c: nAll }, { k: 'active', t: T('نشطة', 'Active'), c: nAct }, { k: 'draft', t: T('مسودة', 'Draft'), c: nDraft }], OMAG.pkgFilter, 'OMAG.setPkgFilter')
        + '<div class="pkg-grid">' + cards + '</div>' + OMAG.moneyNote();
    }
  };
  OMAG.setPkgFilter = function (k) { OMAG.pkgFilter = k; OMAG.render(); };

  /* ================= 07 · package create ================= */
  OMAG.screens['package-new'] = {
    title: { ar: 'إنشاء باقة', en: 'Create package' },
    crumb: { ar: 'الرعاية / الباقات / جديدة', en: 'Sponsorship / Packages / New' },
    sub: { ar: 'الباقة بتتكوّن من مواضع وتسليمات. النشر بيكتب الباقة في الستور وبيسجل في التدقيق.', en: 'A package is made of placements and deliverables. Publishing writes it to the store and audits it.' },
    render: function () {
      var T = OMAG.T, S = OMAG.store;
      var places = S.get('placements').slice(0, 6).map(function (p) {
        var full = (p.booked || 0) >= p.slots;
        var picked = OMAG.pkgPick.indexOf(p.id) > -1;
        var meta = OMAG.L(p.type) + ' · ' + (p.exclusive ? T('حصري', 'exclusive') : T('مشترك', 'shared')) + ' · ' + p.booked + '/' + p.slots
          + (full ? ' · ' + T('مكتمل', 'full') : '');
        if (full) {
          return '<label class="check is-disabled" title="' + T('الموضع محجوز بالكامل', 'Placement is fully booked') + '">'
            + '<span class="box">' + OMAG.I('lock') + '</span><span>' + OMAG.L(p.name)
            + '<i style="font-style:normal;color:var(--mut);display:block;font-size:10.5px">' + meta + '</i></span></label>';
        }
        return '<label class="check' + (picked ? ' on' : '') + '" onclick="OMAG.togglePkg(this,\'place\',\'' + p.id + '\');return false">'
          + '<span class="box">' + OMAG.I('check') + '</span><span>' + OMAG.L(p.name)
          + '<i style="font-style:normal;color:var(--mut);display:block;font-size:10.5px">' + meta + '</i></span></label>';
      }).join('');
      var dels = OMAG.PKG_DELIVS.map(function (d) {
        var picked = OMAG.pkgDeliv.indexOf(d.k) > -1;
        return '<label class="check' + (picked ? ' on' : '') + '" onclick="OMAG.togglePkg(this,\'deliv\',\'' + d.k + '\');return false"><span class="box">' + OMAG.I('check') + '</span><span>' + T(d.ar, d.en) + '</span></label>';
      }).join('');
      var form = OMAG.card({ title: T('تعريف الباقة', 'Package definition'), body: '<div class="form-grid">'
        + '<label class="field"><span class="field-l">' + T('اسم الباقة', 'Package name') + '</span><input id="pk-name" value="' + T('باقة الشريك الرسمي', 'Official partner package') + '"></label>'
        + '<label class="field"><span class="field-l">' + T('المستوى', 'Level') + '</span><select id="pk-level"><option value="platinum">' + T('بلاتيني', 'Platinum') + '</option><option value="gold" selected>' + T('ذهبي', 'Gold') + '</option><option value="silver">' + T('فضي', 'Silver') + '</option></select></label>'
        + '<label class="field"><span class="field-l">' + T('السعر للموسم', 'Season price') + '</span><input id="pk-price" dir="ltr" value="2,750,000" ' + (OMAG.canSeeMoney() ? '' : 'disabled') + '><i class="note">' + (OMAG.canSeeMoney() ? T('يظهر لدور المالية فقط', 'Finance role only') : T('مقفول لدورك — السعر بيتحدد من المالية', 'Locked for your role — price is set by Finance')) + '</i></label>'
        + '<label class="field"><span class="field-l">' + T('المدة', 'Duration') + '</span><select id="pk-dur"><option value="season">' + T('موسم كامل', 'Full season') + '</option><option value="half">' + T('نصف موسم', 'Half season') + '</option></select></label>'
        + '<label class="field"><span class="field-l">' + T('أولوية الظهور', 'Display priority') + '</span><select id="pk-prio"><option value="high">' + T('عالية', 'High') + '</option><option value="medium">' + T('متوسطة', 'Medium') + '</option></select></label>'
        + '<label class="field"><span class="field-l">' + T('أقصى ظهور لكل مباراة', 'Max exposures per match') + '</span><input id="pk-max" dir="ltr" value="12"></label>'
        + '<div class="full row between" style="border:1px solid var(--line);border-radius:10px;padding:12px"><div><b style="font-size:13px">' + T('حصرية المواضع', 'Placement exclusivity') + '</b><div class="note">' + T('لو مفعّلة، مفيش راعي تاني على نفس الموضع.', 'When on, no other sponsor can use the same placement.') + '</div></div>'
        + '<div class="switch on" id="pk-excl" onclick="this.classList.toggle(\'on\')" role="switch" aria-checked="true" tabindex="0"></div></div>'
        + '</div>' });
      var side = OMAG.card({ title: T('المواضع المضمّنة', 'Included placements'), sub: '<span id="pk-count">' + OMAG.pkgPick.length + '</span>', body: places })
        + OMAG.card({ title: T('التسليمات المطلوبة', 'Required deliverables'), sub: '<span id="pk-count2">' + OMAG.pkgDeliv.length + '</span>', body: dels })
        + OMAG.card({ title: T('ملخص', 'Summary'), body: '<div class="list">'
          + '<div class="li">' + T('المواضع', 'Placements') + '<b class="lr lat" id="pk-s1">' + OMAG.pkgPick.length + '</b></div>'
          + '<div class="li">' + T('التسليمات', 'Deliverables') + '<b class="lr lat" id="pk-s2">' + OMAG.pkgDeliv.length + '</b></div>'
          + '<div class="li">' + T('الحصرية', 'Exclusivity') + '<span class="lr"><span class="badge b-ok">' + T('مفعّلة', 'On') + '</span></span></div>'
          + '</div><div class="strip gate" style="margin-top:10px">' + OMAG.I('audit') + '<span>' + T('النشر بيكتب الباقة في الستور وبيسجل: مين، إمتى، وإيه اللي اتغيّر.', 'Publishing writes the package to the store and logs who, when and what changed.') + '</span></div>' });
      return '<div class="page-hd"><div><h2>' + T('إنشاء باقة', 'Create package') + '</h2><p>' + T('اختار المواضع والتسليمات، وحدد السعر والحصرية.', 'Pick placements and deliverables, set price and exclusivity.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('إلغاء', 'Cancel'), { v: 'ghost', onclick: "OMAG.go('packages')" })
        + OMAG.btn(T('حفظ كمسودة', 'Save draft'), { onclick: "OMAG.publishPackage(true)" })
        + OMAG.btn(T('نشر الباقة', 'Publish package'), { v: 'primary', icon: 'check', onclick: "OMAG.publishPackage(false)" }) + '</div></div>'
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
          + '<div class="row between"><span class="note">' + OMAG.ls(p.spec) + '</span>' + (OMAG.canSeeMoney() ? '<span class="money">' + OMAG.n(p.unit) + '<span class="cur"> ' + T('ج.م', 'EGP') + '</span></span>' : '<span class="money-locked">' + OMAG.I('lock') + '•••••</span>') + '</div>'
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
        [T('نايل تيليكوم', 'Nile Telecom'), 'CMP-112', '08 — 14 Dec', 'active'],
        [T('بيت التمويل', 'Beit Tamweel'), 'CMP-109', '12 — 20 Dec', 'paused'],
        [T('دلتا للمياه', 'Delta Water'), 'CMP-104', '15 — 18 Dec', 'scheduled']
      ].map(function (b) {
        return '<tr><td><b style="font-weight:600">' + b[0] + '</b></td><td class="lat c">' + b[1] + '</td><td class="c nowrap">' + b[2] + '</td><td>' + OMAG.badge(b[3]) + '</td></tr>';
      });
      return '<div class="page-hd"><div><h2>' + OMAG.L(p.name) + ' ' + (p.exclusive ? '<span class="badge b-warn">' + T('حصري', 'Exclusive') + '</span>' : '') + '</h2>'
        + '<p>' + OMAG.L(p.type) + ' · ' + p.id + ' · ' + OMAG.ls(p.spec) + '</p></div>'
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
          + '<div class="li">' + T('الأبعاد', 'Dimensions') + '<span class="lr lat">' + OMAG.ls(p.spec).split(' · ')[0] + '</span></div>'
          + '<div class="li">' + T('الصيغة', 'Format') + '<span class="lr">' + OMAG.ls(p.spec).split(' · ')[1] + '</span></div>'
          + '<div class="li">' + T('المدة', 'Duration') + '<span class="lr">' + OMAG.ls(p.spec).split(' · ')[2] + '</span></div>'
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
  /* OMAG.applySchedule و OMAG.schedModel و OMAG.schedClashes في js/actions.js —
     التطبيق بيكتب جدول فعلي في الستور وبيسجل سطر تدقيق. */

  OMAG.screens.scheduler = {
    title: { ar: 'مجدول الحملات', en: 'Campaign scheduler' },
    crumb: { ar: 'الرعاية / الحملات / المجدول', en: 'Sponsorship / Campaigns / Scheduler' },
    sub: { ar: 'جدولة المواضع بالساعة، مع كشف التعارض قبل التطبيق.', en: 'Hourly placement scheduling, with conflict detection before applying.' },
    render: function () {
      var T = OMAG.T, S = OMAG.store;
      var hours = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];
      function pos(t) {
        var p = String(t).split(':');
        return (parseInt(p[0], 10) * 60 + parseInt(p[1], 10) - 1080) / 240 * 100;
      }
      function bar(left, width, label, cls, dur, sty) {
        return '<div class="gbar ' + cls + '" style="inset-inline-start:' + left + '%;width:' + width + '%' + (sty ? ';' + sty : '') + '"><span>' + label + '</span><span class="gd">' + dur + '</span></div>';
      }
      var model = OMAG.schedModel();
      var hasClash = OMAG.schedClashes().length > 0;
      var lanes = ['top:3px;height:20px', 'top:27px;height:20px'];

      var rows = model.map(function (g) {
        var pl = S.getById('placements', g.placement) || {};
        var clash = false;
        for (var i = 0; i < g.rows.length; i++) {
          for (var j = i + 1; j < g.rows.length; j++) {
            if (g.rows[i].from < g.rows[j].to && g.rows[j].from < g.rows[i].to) clash = true;
          }
        }
        var bars = g.rows.map(function (r, i) {
          var dur = r.dur === 'static' ? T('ثابت', 'static') : r.dur;
          return bar(pos(r.from), pos(r.to) - pos(r.from), OMAG.spName(r.sp), clash ? 'conflict' : (i === 1 ? 'alt' : ''), dur, clash ? lanes[i] : '');
        }).join('');
        var zone = '';
        if (clash && g.rows.length > 1) {
          var a = g.rows[0], b = g.rows[1];
          var from = a.from > b.from ? a.from : b.from;
          var to = a.to < b.to ? a.to : b.to;
          zone = '<div class="conflict-zone" style="inset-inline-start:' + pos(from) + '%;width:' + (pos(to) - pos(from)) + '%"></div>';
        }
        return '<div class="gantt-row"><div class="gl"><b>' + OMAG.L(pl.name) + '</b><span>' + g.placement + ' · ' + (pl.exclusive ? T('حصري', 'exclusive') : T('مشترك', 'shared')) + '</span></div>'
          + '<div class="gantt-track">' + zone + bars + '</div></div>';
      }).join('');

      var applied = OMAG.schedApplied();
      var auditRows = (S.get('audit') || []).filter(function (a) { return a.tag === 'schedule'; });
      var auditList = (auditRows.length ? auditRows.slice(-4).reverse() : [
        { at: '11:20', who: { ar: 'النظام', en: 'System' }, what: { ar: 'أوقف حملة «الشراكة المصرفية» لتعارض حصرية', en: 'Paused "Banking partnership" for an exclusivity conflict' } },
        { at: '10:48', who: { ar: 'هدى سامي', en: 'Hoda Samy' }, what: { ar: 'رفعت سعة الموضع إلى 8', en: 'Raised placement capacity to 8' } }
      ]).map(function (a) {
        return '<div class="li"><span class="lm lat">' + a.at + '</span><div>' + OMAG.L(a.who) + '<div class="lm">' + OMAG.L(a.what) + '</div></div></div>';
      }).join('');

      var rules = OMAG.card({ title: T('قواعد الجدولة', 'Scheduling rules'), body: '<div class="list">'
        + '<div class="li">' + T('أولوية الظهور', 'Display priority') + '<span class="lr"><span class="badge b-mute">' + T('عالية', 'High') + '</span></span></div>'
        + '<div class="li">' + T('حصرية الموضع', 'Placement exclusivity') + '<span class="lr"><span class="badge b-warn">' + T('مفعّلة', 'On') + '</span></span></div>'
        + '<div class="li">' + T('أقصى ظهور / مباراة', 'Max exposures / match') + '<span class="lr lat">12</span></div>'
        + '<div class="li">' + T('فاصل الدوران', 'Rotation interval') + '<span class="lr lat">90s</span></div>'
        + '<div class="li">' + T('مشغّل حدث المباراة', 'Match-event trigger') + '<span class="lr"><span class="badge b-ok">' + T('هدف / بطاقة', 'Goal / card') + '</span></span></div>'
        + '</div>' });

      var applyCard = OMAG.card({ title: T('تطبيق الجدول', 'Apply schedule'), body:
        (hasClash
          ? '<div class="strip live">' + OMAG.I('warn') + '<span>' + T('فيه تعارض على موضع حصري. لازم قرار قبل التطبيق.', 'A conflict on an exclusive placement. A decision is needed first.') + '</span></div>'
          : '<div class="strip ok">' + OMAG.I('check') + '<span>' + T('مفيش تعارض — الجدول جاهز للتطبيق.', 'No conflict — the schedule is ready to apply.') + '</span></div>')
        + '<div class="col gap8" style="margin-top:12px">'
        + OMAG.btn(T('حل التعارض', 'Resolve conflict'), { v: hasClash ? 'danger' : 'ghost', icon: 'sliders', onclick: 'OMAG.resolveConflict()' })
        + OMAG.btn(T('تطبيق الجدول', 'Apply schedule'), { v: 'primary', icon: 'check', onclick: 'OMAG.applySchedule()', dis: hasClash })
        + '</div>'
        + '<div class="note" style="margin-top:10px">' + T('التطبيق بيكتب الجدول في الستور وبيسجل مين طبّق وإمتى.', 'Applying writes the schedule to the store and logs who applied it and when.') + '</div>'
        + (applied ? '<div class="strip gate" style="margin-top:10px">' + OMAG.I('audit') + '<span><b>' + T('مطبّق', 'Applied') + '</b> — ' + applied.appliedAt + ' · ' + OMAG.L(applied.appliedBy) + ' · ' + T('نسخة', 'version') + ' ' + applied.version + ' · ' + applied.rows.length + ' ' + T('سطر', 'rows') + '</span></div>' : '') });

      var appliedCard = applied ? OMAG.card({ title: T('الجدول المطبّق', 'Applied schedule'), sub: applied.appliedAt + ' · v' + applied.version,
        body: OMAG.tbl([{ t: T('الموضع', 'Placement') }, { t: T('الراعي', 'Sponsor') }, { t: T('من', 'From') }, { t: T('إلى', 'To') }, { t: T('المدة', 'Duration') }],
          applied.rows.map(function (r) {
            var pl = S.getById('placements', r.placementId) || {};
            return '<tr><td>' + OMAG.L(pl.name) + '</td><td>' + OMAG.spName(r.sponsorId) + '</td><td class="lat">' + r.from + '</td><td class="lat">' + r.to + '</td><td class="lat">' + (r.duration === 'static' ? T('ثابت', 'static') : r.duration) + '</td></tr>';
          })) }) : '';

      return '<div class="page-hd"><div><h2>' + T('مجدول الحملات', 'Campaign scheduler') + '</h2><p>' + T('12 ديسمبر 2026 · ملعب مركز الزقازيق · 18:00 — 22:00', '12 Dec 2026 · Zagazig center pitch · 18:00 — 22:00') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('الأسبوع', 'Week'), { v: 'ghost sm' }) + OMAG.btn(T('المباراة', 'Match'), { v: 'ghost sm' }) + '</div></div>'
        + (hasClash
          ? '<div class="strip live">' + OMAG.I('warn') + '<span><b>' + T('تعارض حصري:', 'Exclusivity conflict:') + '</b> ' + T('نايل تيليكوم وبيت التمويل على «شريط البث السفلي» — 20:00 إلى 21:15.', 'Nile Telecom and Beit Tamweel on the lower bar — 20:00 to 21:15.') + '</span>'
            + OMAG.btn(T('حل التعارض', 'Resolve'), { v: 'sm danger', onclick: 'OMAG.resolveConflict()' }) + '</div>'
          : '<div class="strip ok">' + OMAG.I('check') + '<span><b>' + T('مفيش تعارض.', 'No conflicts.') + '</b> ' + T('الجدول جاهز للتطبيق.', 'The schedule is ready to apply.') + '</span></div>')
        + '<div class="split"><div class="col gap16">'
        + '<div class="gantt"><div class="gantt-head"><div class="gh-l">' + T('الموضع', 'Placement') + '</div><div class="gantt-hours">'
        + hours.map(function (h) { return '<span>' + h + '</span>'; }).join('') + '</div></div>' + rows + '</div>'
        + appliedCard
        + OMAG.card({ title: T('سجل التدقيق', 'Audit trail'), body: '<div class="list">' + auditList + '</div>' })
        + '</div><div class="col gap16">' + rules + applyCard + '</div></div>';
    }
  };

})();
