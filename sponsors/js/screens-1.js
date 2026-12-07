/* ============================================================
   screens-1.js — لوحة الرعاية، دليل الرعاة، إضافة/تعديل راعي، تفاصيل الراعي
   ============================================================ */
window.OMAG = window.OMAG || {};
OMAG.screens = OMAG.screens || {};
(function () {
  var D = OMAG.data;
  OMAG.sponsorById = function (id) { for (var i = 0; i < D.sponsors.length; i++) if (D.sponsors[i].id === id) return D.sponsors[i]; return null; };
  OMAG.pkgById = function (id) { for (var i = 0; i < D.packages.length; i++) if (D.packages[i].id === id) return D.packages[i]; return null; };
  OMAG.contractByNo = function (no) { for (var i = 0; i < D.contracts.length; i++) if (D.contracts[i].no === no) return D.contracts[i]; return null; };

  /* ================= 01 · dashboard ================= */
  OMAG.screens.dashboard = {
    title: { ar: 'لوحة الرعاية', en: 'Sponsorship dashboard' },
    crumb: { ar: 'الرعاية', en: 'Sponsorship' },
    sub: { ar: 'المحفظة التجارية كاملة في شاشة واحدة: الرعاة، العقود، الحملات، والتسليمات.', en: 'The whole commercial portfolio on one screen: sponsors, contracts, campaigns and deliverables.' },
    render: function () {
      var T = OMAG.T, active = D.sponsors.filter(function (s) { return s.status === 'active'; }).length;
      var pending = D.sponsors.filter(function (s) { return s.status === 'pending'; }).length;
      var expiring = D.sponsors.filter(function (s) { return s.status === 'expiring'; }).length;
      var dlDone = D.deliverables.filter(function (d) { return d.state === 'verified' || d.state === 'delivered'; }).length;
      var dlPend = D.deliverables.filter(function (d) { return d.state === 'pending' || d.state === 'scheduled'; }).length;

      var kpis = '<div class="dash-top">'
        + OMAG.kpi({ label: T('إجمالي الرعاة', 'Total sponsors'), value: '12', icon: 'users', delta: '<b class="up">+2</b> ' + T('هذا الشهر', 'this month') })
        + OMAG.kpi({ label: T('رعاة نشطون', 'Active sponsors'), value: active, icon: 'check', delta: T('عقود سارية', 'live contracts') })
        + OMAG.kpi({ label: T('اتفاقيات معلّقة', 'Pending agreements'), value: pending, icon: 'clock', delta: T('بانتظار توقيع أو اعتماد', 'awaiting signature') })
        + OMAG.kpi({ label: T('تنتهي خلال 30 يوم', 'Expiring in 30 days'), value: expiring, icon: 'warn', tone: 'warn', delta: T('يحتاج تجديد', 'needs renewal') })
        + OMAG.kpi({ label: T('إجمالي الاتفاقيات', 'Total agreements'), value: D.contracts.length, icon: 'file', delta: T('موسم 2026/27', 'season 2026/27') })
        + '</div>';

      var kpis2 = '<div class="g g-4">'
        + OMAG.kpi({ label: T('حملات إعلانية نشطة', 'Active campaigns'), value: 4, icon: 'cal' })
        + OMAG.kpi({ label: T('تسليمات مكتملة', 'Completed deliverables'), value: dlDone, icon: 'check' })
        + OMAG.kpi({ label: T('تسليمات معلّقة', 'Pending deliverables'), value: dlPend, icon: 'clock' })
        + OMAG.kpi({ label: T('حملات قادمة', 'Upcoming campaigns'), value: 2, icon: 'arrow' })
        + '</div>';

      var actRows = [
        ['SP-041', T('جدد باقة الراعي الرسمي لموسم جديد', 'Renewed Official Sponsor package for a new season'), T('منذ ساعتين', '2h ago')],
        ['SP-050', T('أضاف أصل «بانر تكنو» — بانتظار الاعتماد', 'Uploaded "Techno banner" asset — awaiting approval'), T('منذ 6 ساعات', '6h ago')],
        ['SP-038', T('طلب موضعين إضافيين في لوحة LED', 'Requested two extra LED board slots'), T('أمس', 'Yesterday')],
        ['SP-052', T('عقد جديد بانتظار اعتماد مالي', 'New contract awaiting finance approval'), T('منذ يومين', '2 days ago')],
        ['SP-044', T('تحقق من تنفيذ 6 فواصل شوط', 'Verified 6 half-time bumpers'), T('منذ 3 أيام', '3 days ago')]
      ].map(function (r) {
        var s = OMAG.sponsorById(r[0]);
        return '<tr><td><div class="cell-main">' + OMAG.avatar(s.mark) + '<div><span class="nm">' + OMAG.L(s.name) + '</span><span class="sc">' + r[1] + '</span></div></div></td>'
          + '<td class="c nowrap">' + r[2] + '</td></tr>';
      });

      var col1 = '<div class="dash-col">'
        + OMAG.card({ title: T('نشاط الرعاة الأخير', 'Recent sponsor activity'), sub: T('آخر 5 حركات', 'last 5 events'),
          actions: OMAG.btn(T('الكل', 'All'), { v: 'ghost sm', onclick: "OMAG.go('directory')" }),
          body: OMAG.tbl([T('الراعي والحركة', 'Sponsor & activity'), { t: T('الوقت', 'When'), cls: 'nowrap' }], actRows) })
        + OMAG.card({ title: T('تنبيهات تحتاج إجراء', 'Alerts needing action'), sub: T('عقود وتعارضات', 'contracts & conflicts'),
          body: '<div class="list">'
            + '<div class="alert-item"><div class="ai live">' + OMAG.I('warn') + '</div><div><b>' + T('تعارض حصري على «شريط البث السفلي»', 'Exclusivity conflict on "Broadcast lower bar"') + '</b>'
            + '<span>' + T('نايل تيليكوم × بيت التمويل — 20:00 إلى 21:00', 'Nile Telecom × Beit Tamweel — 20:00 to 21:00') + '</span></div>'
            + '<button type="button" class="btn sm danger" onclick="OMAG.go(\'scheduler\')">' + T('راجع', 'Review') + '</button></div>'
            + '<div class="alert-item"><div class="ai">' + OMAG.I('clock') + '</div><div><b>' + T('عقد ستار إينرجي ينتهي 31 ديسمبر', 'Star Energy contract ends 31 Dec') + '</b>'
            + '<span>' + T('باقي 24 يوم — لم يبدأ التجديد', '24 days left — renewal not started') + '</span></div>'
            + '<button type="button" class="btn sm" onclick="OMAG.go(\'contract\',{no:\'SP-2026-031\'})">' + T('افتح', 'Open') + '</button></div>'
            + '<div class="alert-item"><div class="ai">' + OMAG.I('img') + '</div><div><b>' + T('3 أصول بانتظار الاعتماد', '3 assets awaiting approval') + '</b>'
            + '<span>' + T('مقفولة للبث لحد الاعتماد', 'Locked for broadcast until approved') + '</span></div>'
            + '<button type="button" class="btn sm" onclick="OMAG.go(\'assets\')">' + T('راجع', 'Review') + '</button></div>'
            + '</div>' })
        + '</div>';

      var cats = [
        { l: T('اتصالات', 'Telecom'), v: 2, c: 'var(--acc)' }, { l: T('سيارات', 'Automotive'), v: 1, c: 'var(--plat)' },
        { l: T('مشروبات وأغذية', 'Food & beverage'), v: 2, c: 'var(--gold)' }, { l: T('طيران', 'Aviation'), v: 1, c: 'var(--gate)' },
        { l: T('مال وبنوك', 'Finance'), v: 2, c: 'var(--bronze)' }, { l: T('أخرى', 'Other'), v: 4, c: 'var(--mut)' }
      ];
      var col2 = '<div class="dash-col">'
        + OMAG.card({ title: T('توزيع فئات الرعاة', 'Sponsor categories'), sub: T('12 راعي', '12 sponsors'),
          body: '<div class="row gap16" style="align-items:center">' + OMAG.donut(cats, 128)
            + '<div class="legend grow">' + cats.map(function (c) {
              return '<div class="lg"><i style="background:' + c.c + '"></i>' + c.l + '<b>' + c.v + '</b></div>';
            }).join('') + '</div></div>' })
        + OMAG.card({ title: T('حملات قادمة', 'Upcoming campaigns'), sub: T('أقرب 3', 'next 3'),
          body: '<div class="list">'
            + D.campaigns.filter(function (c) { return c.status === 'scheduled'; }).slice(0, 2).map(function (c) {
              var s = OMAG.sponsorById(c.sponsor);
              return '<div class="li"><span class="tile">' + s.mark + '</span><div><b style="font-weight:600">' + OMAG.L(c.name) + '</b><div class="lm">' + OMAG.L(s.name) + ' · ' + c.from + '</div></div>'
                + '<span class="lr">' + OMAG.badge('scheduled') + '</span></div>';
            }).join('')
            + '<div class="li"><span class="tile gold">' + OMAG.I('cal') + '</span><div><b style="font-weight:600">' + T('تصفيات الكأس', 'Cup playoffs') + '</b><div class="lm">' + T('3 مواضع متاحة', '3 placements open') + '</div></div>'
            + '<span class="lr">' + OMAG.btn(T('احجز', 'Book'), { v: 'sm', onclick: "OMAG.go('inventory')" }) + '</span></div>'
            + '</div>' })
        + '</div>';

      var perf = [
        { l: T('بداية الموسم', 'Season kickoff'), v: 82 }, { l: T('صحة الرياضي', 'Athlete health'), v: 71 },
        { l: T('طريق الأبطال', 'Road to the title'), v: 64 }, { l: T('السفر مع الفريق', 'Travel with the team'), v: 48 },
        { l: T('الشراكة المصرفية', 'Banking partnership'), v: 36, tone: 'live' }
      ];
      var col3 = '<div class="dash-col">'
        + OMAG.card({ title: T('تنفيذ الحملات', 'Campaign execution'), sub: T('نسبة التسليم', 'delivered share'),
          body: OMAG.bars(perf.map(function (p) { return { l: p.l, v: p.v, tone: p.tone, txt: p.v + '%' }; })) })
        + OMAG.card({ title: T('إجراءات سريعة', 'Quick actions'), body: '<div class="quick-acts">'
          + '<button type="button" class="quick-act" onclick="OMAG.openAddSponsor()">' + OMAG.I('plus') + T('راعي جديد', 'New sponsor') + '</button>'
          + '<button type="button" class="quick-act" onclick="OMAG.go(\'campaigns\')">' + OMAG.I('cal') + T('حملة جديدة', 'New campaign') + '</button>'
          + '<button type="button" class="quick-act" onclick="OMAG.go(\'contracts\')">' + OMAG.I('file') + T('عقد جديد', 'New contract') + '</button>'
          + '<button type="button" class="quick-act" onclick="OMAG.go(\'studio\')">' + OMAG.I('cast') + T('غرفة التحكم', 'Control room') + '</button>'
          + '</div>' })
        + '</div>';

      var hier = '<div class="strip gate">' + OMAG.I('layers') + '<span><b>' + T('التنظيم:', 'Structure:') + '</b> '
        + T('قرية ← مركز ← محافظة. المستوى الظاهر دلوقتي:', 'Village → Center → Governorate. Current level:') + ' <b>'
        + OMAG.L(D.org.level) + ' · ' + OMAG.L(D.org.center) + '</b> — ' + OMAG.L(D.org.gov) + '</span>'
        + '<span class="badge b-mute" style="margin-inline-start:auto">' + T('دوريات محلية', 'Local leagues') + '</span></div>';
      return hier + kpis + kpis2 + '<div class="dash-mid">' + col1 + col2 + col3 + '</div>';
    }
  };

  /* ================= 02 · directory ================= */
  OMAG.dir = { q: '', cat: 'all', level: 'all', status: 'all' };
  OMAG.setDir = function (k, v) { OMAG.dir[k] = v; OMAG.render(); };
  OMAG.resetFilters = function () { OMAG.dir = { q: '', cat: 'all', level: 'all', status: 'all' }; OMAG.render(); };

  OMAG.screens.directory = {
    title: { ar: 'دليل الرعاة', en: 'Sponsors directory' },
    crumb: { ar: 'الرعاية / الرعاة', en: 'Sponsorship / Sponsors' },
    sub: { ar: 'كل الرعاة في مكان واحد — بحث وفلترة، وحالة كل عقد.', en: 'Every sponsor in one place — search, filter, and each contract state.' },
    render: function () {
      var T = OMAG.T, f = OMAG.dir;
      var rows = D.sponsors.filter(function (s) {
        var q = f.q.trim().toLowerCase();
        var hit = !q || OMAG.L(s.name).toLowerCase().indexOf(q) > -1 || s.id.toLowerCase().indexOf(q) > -1 || OMAG.L(s.cat).toLowerCase().indexOf(q) > -1;
        return hit && (f.cat === 'all' || OMAG.L(s.cat) === f.cat) && (f.level === 'all' || s.level === f.level) && (f.status === 'all' || s.status === f.status);
      });

      var cats = ['all'].concat(D.sponsors.map(function (s) { return OMAG.L(s.cat); }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
      var toolbar = '<div class="dir-toolbar">'
        + '<div class="search-box">' + OMAG.I('search') + '<input type="search" placeholder="' + T('ابحث بالاسم أو الفئة أو الكود', 'Search name, category or code') + '" value="' + f.q + '" oninput="OMAG.setDir(\'q\',this.value)" aria-label="' + T('بحث', 'Search') + '"></div>'
        + '<select class="select-box" onchange="OMAG.setDir(\'cat\',this.value)" aria-label="' + T('الفئة', 'Category') + '">'
        + cats.map(function (c) { return '<option value="' + c + '"' + (f.cat === c ? ' selected' : '') + '>' + (c === 'all' ? T('كل الفئات', 'All categories') : c) + '</option>'; }).join('') + '</select>'
        + '<select class="select-box" onchange="OMAG.setDir(\'level\',this.value)" aria-label="' + T('المستوى', 'Level') + '">'
        + ['all', 'platinum', 'gold', 'silver', 'bronze'].map(function (l) {
          var lbl = l === 'all' ? T('كل المستويات', 'All levels') : T({ platinum: 'بلاتيني', gold: 'ذهبي', silver: 'فضي', bronze: 'برونزي' }[l], l.charAt(0).toUpperCase() + l.slice(1));
          return '<option value="' + l + '"' + (f.level === l ? ' selected' : '') + '>' + lbl + '</option>';
        }).join('') + '</select>'
        + '<select class="select-box" onchange="OMAG.setDir(\'status\',this.value)" aria-label="' + T('الحالة', 'Status') + '">'
        + ['all', 'active', 'pending', 'expiring', 'ended'].map(function (l) {
          var lbl = l === 'all' ? T('كل الحالات', 'All statuses') : OMAG.L({ active: { ar: 'نشط', en: 'Active' }, pending: { ar: 'بانتظار', en: 'Pending' }, expiring: { ar: 'قارب على الانتهاء', en: 'Expiring' }, ended: { ar: 'منتهي', en: 'Ended' } }[l]);
          return '<option value="' + l + '"' + (f.status === l ? ' selected' : '') + '>' + lbl + '</option>';
        }).join('') + '</select>'
        + OMAG.btn(T('إضافة راعي', 'Add sponsor'), { v: 'primary', icon: 'plus', onclick: 'OMAG.openAddSponsor()' })
        + '</div>';

      var body;
      if (OMAG.state.demo !== 'data') body = OMAG.stateBlock(OMAG.state.demo);
      else if (!rows.length) body = OMAG.stateBlock('empty');
      else {
        var trs = rows.map(function (s) {
          return '<tr>'
            + '<td><div class="cell-main">' + OMAG.avatar(s.mark) + '<div><span class="nm">' + OMAG.L(s.name) + '</span><span class="sc">' + s.id + ' · ' + OMAG.L(s.cat) + '</span></div></div></td>'
            + '<td>' + OMAG.levelBadge(s.level) + '</td>'
            + '<td class="n">' + s.contracts + '</td>'
            + '<td class="n">' + s.placements + '</td>'
            + '<td>' + (s.value ? OMAG.money(s.value) : '<span class="c">—</span>') + '</td>'
            + '<td>' + OMAG.badge(s.status) + '</td>'
            + '<td class="c nowrap">' + OMAG.L(s.last) + '</td>'
            + '<td class="act"><button type="button" class="btn sm" onclick="OMAG.go(\'sponsor\',{id:\'' + s.id + '\'})">' + T('تفاصيل', 'Details') + '</button> '
            + '<button type="button" class="icon-btn plain" title="' + T('تعديل', 'Edit') + '" onclick="OMAG.go(\'sponsor-edit\',{id:\'' + s.id + '\'})">' + OMAG.I('edit') + '</button></td>'
            + '</tr>';
        });
        body = '<div class="card"><div class="card-bd flush">'
          + OMAG.tbl([T('الراعي', 'Sponsor'), T('المستوى', 'Level'), T('العقود', 'Contracts'), T('المواضع', 'Placements'), T('القيمة', 'Value'), T('الحالة', 'Status'), T('آخر نشاط', 'Last activity'), ''], trs)
          + '</div><div class="card-ft"><span class="note">' + T('عرض', 'Showing') + ' <b class="lat">' + rows.length + '</b> ' + T('من', 'of') + ' <b class="lat">12</b> ' + T('راعي', 'sponsors') + '</span>'
          + '<div class="row gap6">'
          + '<button type="button" class="btn sm ghost" aria-label="' + T('السابق', 'Previous') + '">' + OMAG.I('arrow') + '</button>'
          + '<span class="badge b-mute">1 / 1</span>'
          + '<button type="button" class="btn sm ghost is-disabled" aria-label="' + T('التالي', 'Next') + '">' + OMAG.I('arrow') + '</button>'
          + '</div></div></div>';
      }
      return '<div class="page-hd"><div><h2>' + T('دليل الرعاة', 'Sponsors directory') + '</h2><p>' + T('كل الرعاة في مكان واحد — بحث وفلترة، وحالة كل عقد.', 'Every sponsor in one place — search, filter, and each contract state.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('تصدير CSV', 'Export CSV'), { v: 'ghost', icon: 'down', onclick: "OMAG.toast(OMAG.T('التصدير محاكاة في النموذج','Export is simulated in this prototype'),'warn')" }) + '</div></div>'
        + toolbar + body + OMAG.moneyNote();
    }
  };

  /* ================= 03/04 · sponsor form ================= */
  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function sponsorForm(sp) {
    var T = OMAG.T, isEdit = !!sp;
    var name = isEdit ? OMAG.L(sp.name) : '';
    var catKey = isEdit ? OMAG.catKeyOf(sp.cat) : 'telecom';
    var lvl = isEdit ? sp.level : 'gold';
    function opt(v, cur, label) { return '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + label + '</option>'; }
    return '<div class="form-grid">'
      + '<label class="field"><span class="field-l">' + T('اسم الشركة', 'Company name') + '</span><input id="sp-name" value="' + esc(name) + '" placeholder="' + T('مثال: نايل تيليكوم', 'e.g. Nile Telecom') + '"></label>'
      + '<label class="field"><span class="field-l">' + T('الاسم التجاري', 'Commercial brand') + (isEdit ? ' ' + OMAG.I('lock') : '') + '</span><input id="sp-brand" value="' + esc(isEdit ? OMAG.L(sp.name) : '') + '"' + (isEdit ? ' disabled' : '') + ' placeholder="' + T('زي ما يظهر على القميص', 'As it appears on the shirt') + '"></label>'
      + '<label class="field"><span class="field-l">' + T('الفئة', 'Industry') + '</span><select id="sp-cat">' + OMAG.CATS.map(function (c) { return opt(c.k, catKey, T(c.ar, c.en)); }).join('') + '</select></label>'
      + '<label class="field"><span class="field-l">' + T('المستوى', 'Level') + '</span><select id="sp-level">' + OMAG.LEVELS.map(function (l) { return opt(l, lvl, OMAG.lvlLabel(l)); }).join('') + '</select></label>'
      + '<label class="field full"><span class="field-l">' + T('وصف الشركة', 'Company description') + '</span><textarea id="sp-desc" rows="3" placeholder="' + T('سطرين عن النشاط والجمهور', 'Two lines about the business and audience') + '">' + esc(isEdit ? OMAG.L(sp.desc) : '') + '</textarea></label>'
      + '<label class="field"><span class="field-l">' + T('شخص التواصل', 'Contact person') + '</span><input id="sp-contact" value="' + esc(isEdit ? OMAG.L(sp.contact) : '') + '" placeholder="' + T('الاسم والمسمى', 'Name and title') + '"></label>'
      + '<label class="field"><span class="field-l">' + T('الموبايل', 'Phone') + '</span><input id="sp-phone" dir="ltr" value="' + esc(isEdit ? sp.phone : '') + '" placeholder="+20 1XX XXX XXXX"></label>'
      + '<label class="field"><span class="field-l">' + T('البريد', 'Email') + '</span><input id="sp-mail" dir="ltr" type="email" value="' + esc(isEdit ? sp.mail : '') + '" placeholder="name@company.com"></label>'
      + '<label class="field"><span class="field-l">' + T('الموقع', 'Website') + '</span><input id="sp-web" dir="ltr" value="' + esc(isEdit ? sp.web : '') + '" placeholder="company.com"></label>'
      + '</div>';
  }
  OMAG.screens['sponsor-new'] = {
    title: { ar: 'إضافة راعي', en: 'Add sponsor' },
    crumb: { ar: 'الرعاية / الرعاة / جديد', en: 'Sponsorship / Sponsors / New' },
    sub: { ar: 'ملف راعي جديد. الحفظ بينشئ سجل في دليل الرعاة وسجل تدقيق.', en: 'A new sponsor profile. Saving creates a directory record and an audit entry.' },
    render: function () {
      var T = OMAG.T;
      var choices = OMAG.linkChoices();
      var linksHtml = choices.length
        ? choices.map(function (l) {
            var picked = (OMAG.draft.links[l.key] || []).indexOf(l.id) > -1;
            return '<label class="check' + (picked ? ' on' : '') + '" onclick="OMAG.toggleLink(this,\'' + l.key + '\',\'' + l.id + '\');return false"><span class="box">' + OMAG.I('check') + '</span><span>' + l.label + '<i style="font-style:normal;color:var(--mut);display:block;font-size:10.5px">' + l.id + ' · ' + T(l.kind === 'league' ? 'دوري' : 'فريق', l.kind === 'league' ? 'league' : 'team') + '</i></span></label>';
          }).join('')
        : '<div class="note">' + T('الستور المشترك مش متصل — الربط بيتفتح أول ما مجموعات الدوريات والفرق توصل.', 'The shared store is not connected — linking unlocks once the leagues and teams collections arrive.') + '</div>';
      var side = OMAG.card({ title: T('شعار الشركة', 'Company logo'), sub: 'PNG / JPG',
        body: '<div class="asset-thumb" id="sp-logo-prev" style="border:1px dashed var(--line);border-radius:12px;height:120px;display:flex;align-items:center;justify-content:center">'
            + (OMAG.draft.logo ? '<img src="' + OMAG.draft.logo + '" alt="" style="max-width:100%;max-height:100%;object-fit:contain">' : OMAG.I('img')) + '</div>'
          + '<div class="row gap8" style="margin-top:10px">'
          + '<label class="btn sm" style="cursor:pointer">' + OMAG.I('plus') + '<span>' + T('ارفع شعار', 'Upload logo') + '</span>'
          + '<input type="file" accept="image/*" style="display:none" onchange="OMAG.readLogo(this.files[0])"></label></div>'
          + '<div class="note" id="sp-logo-note" style="margin-top:8px">' + (OMAG.draft.logo
              ? T('الشعار محفوظ في المسودة.', 'Logo saved in the draft.')
              : T('الشعار بيتصغّر وبيتخزن مع ملف الراعي، ويرجع بعد إعادة التحميل.', 'The logo is downscaled and stored with the sponsor profile, and comes back after reload.')) + '</div>'
          + '<div class="note" style="margin-top:6px">' + T('الأصل بيتقفل للبث لحد ما يتم اعتماده من مسؤول الأصول.', 'The asset stays locked for broadcast until an asset owner approves it.') + '</div>' })
        + OMAG.card({ title: T('الروابط', 'Associations'), sub: '<span id="sp-link-count">' + (OMAG.draft.links.leagues.length + OMAG.draft.links.teams.length) + '</span>', body:
          '<div class="note" style="margin-bottom:8px">' + T('اختار الدوريات والفرق اللي الراعي مربوط بيها — كيانات من الستور المشترك، والاختيار بيتخزن مع الملف.', 'Pick the leagues and teams this sponsor is tied to — shared-store entities, stored with the profile.') + '</div>'
          + linksHtml
          + '<div class="note" style="margin-top:8px">' + T('الربط بكيانات الستور المشترك (دوري / فريق / مباراة) في شاشة «ربط الراعي».', 'Linking to shared-store entities (league / team / match) lives on the Sponsor linking screen.') + '</div>' })
        + OMAG.card({ title: T('تدقيق', 'Audit'), body: '<div class="note">' + T('كل حفظ بيتسجل بالاسم والوقت والتغيير. مفيش تعديل بدون أثر.', 'Every save is logged with who, when and what changed. No edit without a trace.') + '</div>' });
      return '<div class="page-hd"><div><h2>' + T('إضافة راعي', 'Add sponsor') + '</h2><p>' + T('املأ البيانات الأساسية، والباقي يتكمل من صفحة الراعي.', 'Fill the basics; the rest is completed from the sponsor page.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('إلغاء', 'Cancel'), { v: 'ghost', onclick: "OMAG.go('directory')" }) + OMAG.btn(T('حفظ كمسودة', 'Save draft'), { onclick: "OMAG.toast(OMAG.T('اتحفظت مسودة محلية','Draft saved locally'))" })
        + OMAG.btn(T('إنشاء ملف الراعي', 'Create sponsor'), { v: 'primary', icon: 'check', onclick: 'OMAG.saveSponsor()' }) + '</div></div>'
        + '<div class="split-l"><div class="col gap16">' + side + '</div>'
        + OMAG.card({ title: T('بيانات الشركة والتواصل', 'Company & contact'), body: sponsorForm(null) }) + '</div>';
    }
  };

  OMAG.screens['sponsor-edit'] = {
    title: { ar: 'تعديل راعي', en: 'Edit sponsor' },
    crumb: { ar: 'الرعاية / الرعاة / تعديل', en: 'Sponsorship / Sponsors / Edit' },
    sub: { ar: 'التعديل بيتسجل بالفرق قبل/بعد. الاسم التجاري مقفول بعد أول اعتماد.', en: 'Edits log a before/after diff. The commercial brand is locked after first approval.' },
    render: function () {
      var T = OMAG.T, sp = OMAG.sponsorById(OMAG.state.params.id || 'SP-041');
      if (!sp) return OMAG.stateBlock('error');
      if (OMAG.editFor !== sp.id) {
        OMAG.draft = { logo: sp.logo || null, links: OMAG.normLinks(sp.links) };
        OMAG.editFor = sp.id;
      }
      var audits = (OMAG.store.get('audit') || []).filter(function (a) { return a.ref === sp.id; });
      var lastAudit = audits.length ? audits[audits.length - 1] : null;
      var diffRows = (lastAudit && lastAudit.diff) ? lastAudit.diff : [];
      return '<div class="page-hd"><div><h2>' + T('تعديل راعي', 'Edit sponsor') + ' — ' + OMAG.L(sp.name) + '</h2><p>' + T('آخر تعديل: أمس 16:20 بواسطة سارة منصور.', 'Last edited yesterday 16:20 by Sara Mansour.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('إلغاء', 'Cancel'), { v: 'ghost', onclick: "OMAG.go('sponsor',{id:\'' + sp.id + '\'})" })
        + OMAG.btn(T('حفظ التغييرات', 'Save changes'), { v: 'primary', icon: 'check', onclick: 'OMAG.saveSponsor(true)' }) + '</div></div>'
        + '<div class="split-l">'
        + '<div class="col gap16">'
        + OMAG.card({ title: T('فرق التغييرات', 'Change diff'), sub: T('آخر حفظ', 'last save'), body:
          (diffRows.length
            ? '<div class="list">' + diffRows.map(function (d) {
                return '<div class="li"><div><b style="font-weight:600">' + OMAG.L(d.f) + '</b><div class="lm" style="direction:ltr;text-align:start">' + d.from + ' → ' + d.to + '</div></div>'
                  + '<span class="lr"><span class="badge b-warn">' + T('متغير', 'changed') + '</span></span></div>';
              }).join('') + '</div>'
            : '<div class="note">' + T('مفيش تعديلات محفوظة على الراعي ده لسه. أول «حفظ» بيسجل فرق قبل/بعد هنا وفي التدقيق.', 'No saved edits on this sponsor yet. The first save logs a before/after diff here and in the audit trail.') + '</div>') })
        + OMAG.card({ title: T('سجل التدقيق', 'Audit trail'), body: '<div class="list">'
          + (OMAG.store.get('audit') || []).slice(-4).reverse().map(function (a) {
            return '<div class="li"><span class="lm lat">' + a.at + '</span><div>' + OMAG.L(a.who) + '<div class="lm">' + OMAG.L(a.what) + '</div></div></div>';
          }).join('') + '</div>' })
        + '</div>'
        + OMAG.card({ title: T('البيانات', 'Details'), sub: T('حقول مقفولة بعد الاعتماد', 'fields locked after approval'),
          body: sponsorForm(sp) + '<div class="strip warn" style="margin-top:14px">' + OMAG.I('lock') + '<span>' + T('تغيير الاسم التجاري أو الرقم الضريبي يحتاج موافقة مسؤول العقود.', 'Changing the commercial brand or tax ID needs contract-owner approval.') + '</span></div>' })
        + '</div>';
    }
  };

  /* ================= 05 · sponsor details ================= */
  OMAG.tab = OMAG.tab || {};
  OMAG.setTab = function (scope, k) { OMAG.tab[scope] = k; OMAG.render(); };

  OMAG.screens.sponsor = {
    title: { ar: 'تفاصيل الراعي', en: 'Sponsor details' },
    crumb: { ar: 'الرعاية / الرعاة / تفاصيل', en: 'Sponsorship / Sponsors / Details' },
    sub: { ar: 'ملف الراعي الكامل: العقود، الحملات، المواضع، الأصول، التسليمات، والتقارير.', en: 'Full sponsor profile: agreements, campaigns, placements, assets, deliverables and reports.' },
    render: function () {
      var T = OMAG.T, sp = OMAG.sponsorById(OMAG.state.params.id || 'SP-041');
      if (!sp) return OMAG.stateBlock('error');
      var tabs = [
        { k: 'overview', t: T('نظرة عامة', 'Overview') }, { k: 'contracts', t: T('الاتفاقيات', 'Agreements'), c: sp.contracts },
        { k: 'campaigns', t: T('الحملات', 'Campaigns'), c: 2 }, { k: 'placements', t: T('المواضع', 'Placements'), c: sp.placements },
        { k: 'assets', t: T('الأصول', 'Assets'), c: 4 }, { k: 'deliverables', t: T('التسليمات', 'Deliverables'), c: 3 },
        { k: 'reports', t: T('التقارير', 'Reports'), c: 2 }
      ];
      var active = OMAG.tab.sponsor || 'overview';
      var head = '<div class="card"><div class="card-bd">'
        + '<div class="prof-hd"><span class="tile xl" style="overflow:hidden">' + (sp.logo ? '<img src="' + sp.logo + '" alt="" style="width:100%;height:100%;object-fit:contain">' : sp.mark) + '</span>'
        + '<div class="meta"><h2>' + OMAG.L(sp.name) + ' ' + OMAG.levelBadge(sp.level) + ' ' + OMAG.badge(sp.status) + '</h2>'
        + '<div class="sub">' + OMAG.L(sp.cat) + ' · ' + sp.id + ' · ' + T('راعي منذ', 'sponsor since') + ' ' + sp.since + '</div>'
        + '<div class="note">' + OMAG.L(sp.desc) + '</div>'
        + (function () {
          var lk = OMAG.normLinks(sp.links), chips = [];
          ['leagues', 'teams'].forEach(function (k) {
            (lk[k] || []).forEach(function (id) { var nm = OMAG.linkName(k, id); chips.push('<span class="chip">' + (nm || id) + '</span>'); });
          });
          return chips.length ? '<div class="pill-row" style="margin-top:6px">' + chips.join('') + '</div>' : '';
        })()
        + '</div>'
        + '<div class="row gap8">' + OMAG.btn(T('تعديل', 'Edit'), { icon: 'edit', onclick: "OMAG.go('sponsor-edit',{id:\'' + sp.id + '\'})" })
        + OMAG.btn(T('عقد جديد', 'New agreement'), { v: 'primary', icon: 'plus', onclick: "OMAG.toast(OMAG.T('نموذج العقد بيفتح من شاشة العقود','The contract form opens from Contract management'))" }) + '</div></div>'
        + '<div class="hr"></div>'
        + '<div class="prof-stats">'
        + '<div class="mini-stat"><div class="k">' + T('قيمة العقود', 'Contract value') + '</div><div class="v">' + OMAG.money(sp.value) + '</div></div>'
        + '<div class="mini-stat"><div class="k">' + T('عقود نشطة', 'Active agreements') + '</div><div class="v">' + sp.contracts + '</div></div>'
        + '<div class="mini-stat"><div class="k">' + T('مواضع', 'Placements') + '</div><div class="v">' + sp.placements + '</div></div>'
        + '<div class="mini-stat"><div class="k">' + T('حملات', 'Campaigns') + '</div><div class="v">2</div></div>'
        + '<div class="mini-stat"><div class="k">' + T('أصول معتمدة', 'Approved assets') + '</div><div class="v">3 / 4</div></div>'
        + '</div></div></div>';

      var body = '';
      if (active === 'overview') {
        var obl = [
          [T('لوحة LED — 8 مباريات', 'LED boards — 8 matches'), '12 Dec 2026', 'scheduled'],
          [T('شريط البث — 12 ظهور', 'Lower bar — 12 appearances'), '20 Dec 2026', 'running'],
          [T('لوحة LED — الجولة 9', 'LED boards — round 9'), '08 Dec 2026', 'delivered']
        ].map(function (r) {
          return '<div class="li"><div><b style="font-weight:600">' + r[0] + '</b><div class="lm">' + T('استحقاق', 'due') + ' ' + r[1] + '</div></div><span class="lr">' + OMAG.badge(r[2]) + '</span></div>';
        });
        body = '<div class="g g-2">'
          + OMAG.card({ title: T('التزامات قادمة', 'Upcoming obligations'), sub: T('3 استحقاقات', '3 due items'), body: '<div class="list">' + obl.join('') + '</div>' })
          + OMAG.card({ title: T('ملخص الأداء', 'Performance summary'), sub: T('ظهور مسجّل', 'recorded exposure'),
            body: OMAG.bars([{ l: T('شريط البث', 'Lower bar'), v: 42 }, { l: T('لوحة LED', 'LED boards'), v: 31 }, { l: T('التطبيق', 'In-app'), v: 18 }, { l: T('استوديو', 'Studio'), v: 9 }], 50)
              + '<div class="note" style="margin-top:10px">' + T('الأرقام دي من سجل التشغيل، مش انطباعات مشاهدة.', 'These numbers come from the playout log, not verified impressions.') + '</div>' })
          + OMAG.card({ title: T('بيانات التواصل', 'Contact'), body:
            '<div class="list">'
            + '<div class="li">' + OMAG.I('users') + '<div>' + OMAG.L(sp.contact) + '</div></div>'
            + '<div class="li">' + OMAG.I('phone') + '<div class="lat" dir="ltr">' + sp.phone + '</div></div>'
            + '<div class="li">' + OMAG.I('doc') + '<div class="lat" dir="ltr">' + sp.mail + '</div></div>'
            + '<div class="li">' + OMAG.I('eye') + '<div class="lat" dir="ltr">' + sp.web + '</div></div>'
            + '</div>' })
          + OMAG.card({ title: T('الاتفاقيات', 'Agreements'), body: OMAG.tbl([T('العقد', 'Agreement'), T('القيمة', 'Value'), T('الحالة', 'Status')],
            D.contracts.filter(function (c) { return c.sponsor === sp.id; }).map(function (c) {
              return '<tr><td><b class="lat">' + c.no + '</b><div class="c t-xs">' + c.from + ' — ' + c.to + '</div></td><td>' + OMAG.money(c.value) + '</td><td>' + OMAG.badge(c.status) + '</td></tr>';
            })) })
          + '</div>' + OMAG.moneyNote();
      } else if (active === 'contracts') {
        body = OMAG.card({ title: T('الاتفاقيات', 'Agreements'), body: OMAG.tbl(
          [T('رقم العقد', 'Agreement'), T('الباقة', 'Package'), T('الفترة', 'Period'), T('القيمة', 'Value'), T('الدفع', 'Payment'), T('الحالة', 'Status'), ''],
          D.contracts.filter(function (c) { return c.sponsor === sp.id; }).map(function (c) {
            return '<tr><td><b class="lat">' + c.no + '</b></td><td>' + OMAG.L(OMAG.pkgById(c.pkg).name) + '</td><td class="c nowrap">' + c.from + ' — ' + c.to + '</td>'
              + '<td>' + OMAG.money(c.value) + '</td><td>' + OMAG.badge(c.pay) + '</td><td>' + OMAG.badge(c.status) + '</td>'
              + '<td class="act"><button type="button" class="btn sm" onclick="OMAG.go(\'contract\',{no:\'' + c.no + '\'})">' + T('افتح', 'Open') + '</button></td></tr>';
          }))}) + OMAG.moneyNote();
      } else if (active === 'campaigns') {
        body = OMAG.card({ title: T('الحملات', 'Campaigns'), body: OMAG.tbl([T('الحملة', 'Campaign'), T('الفترة', 'Period'), T('التنفيذ', 'Execution'), T('الحالة', 'Status')],
          D.campaigns.filter(function (c) { return c.sponsor === sp.id; }).map(function (c) {
            return '<tr><td><b style="font-weight:600">' + OMAG.L(c.name) + '</b><div class="c t-xs">' + c.id + '</div></td><td class="c nowrap">' + c.from + ' — ' + c.to + '</td>'
              + '<td style="min-width:120px"><div class="row gap8"><div class="meter"><i style="width:' + c.exec + '%"></i></div><b class="num">' + c.exec + '%</b></div></td>'
              + '<td>' + OMAG.badge(c.status) + '</td></tr>';
          }))}) || '<div class="note">' + T('مفيش حملات مسجلة.', 'No campaigns recorded.') + '</div>';
      } else if (active === 'placements') {
        body = OMAG.card({ title: T('المواضع المرتبطة', 'Linked placements'), body: '<div class="list">'
          + D.placements.slice(0, sp.placements).map(function (p) {
            return '<div class="li"><span class="tile">' + OMAG.I('layers') + '</span><div><b style="font-weight:600">' + OMAG.L(p.name) + '</b><div class="lm">' + OMAG.L(p.type) + ' · ' + OMAG.ls(p.spec) + '</div></div>'
              + '<span class="lr">' + (p.exclusive ? '<span class="badge b-warn">' + T('حصري', 'Exclusive') + '</span>' : '<span class="badge b-mute">' + T('مشترك', 'Shared') + '</span>')
              + '<button type="button" class="btn sm" onclick="OMAG.go(\'placement\',{id:\'' + p.id + '\'})">' + T('افتح', 'Open') + '</button></span></div>';
          }).join('') + '</div>' });
      } else if (active === 'assets') {
        body = OMAG.card({ title: T('الأصول', 'Assets'), actions: OMAG.btn(T('المكتبة', 'Library'), { v: 'ghost sm', onclick: "OMAG.go('assets')" }),
          body: '<div class="asset-grid">' + D.assets.filter(function (a) { return a.sponsor === sp.id; }).map(function (a) { return assetCard(a, true); }).join('') + '</div>' });
      } else if (active === 'deliverables') {
        body = OMAG.card({ title: T('التسليمات', 'Deliverables'), actions: OMAG.btn(T('المتتبع', 'Tracker'), { v: 'ghost sm', onclick: "OMAG.go('deliverables')" }),
          body: OMAG.tbl([T('التسليم', 'Deliverable'), T('الاستحقاق', 'Due'), T('الحالة', 'State'), T('سجل التنفيذ', 'Execution record')],
            D.deliverables.filter(function (d) { return d.sponsor === sp.id; }).map(function (d) {
              return '<tr><td><b style="font-weight:600">' + OMAG.L(d.name) + '</b><div class="c t-xs">' + d.id + '</div></td><td class="c nowrap">' + d.due + '</td>'
                + '<td>' + OMAG.badge(d.state) + '</td><td class="c">' + (OMAG.ls(d.src) || '—') + '</td></tr>';
            })) });
      } else {
        body = OMAG.card({ title: T('التقارير', 'Reports'), actions: OMAG.btn(T('تقرير جديد', 'New report'), { v: 'primary sm', onclick: "OMAG.go('reports')" }),
          body: '<div class="list">'
            + [T('تقرير نوفمبر 2026 — ظهور مسجّل', 'November 2026 — recorded exposure'), T('تقرير الربع الرابع 2026 — التزامات', 'Q4 2026 — obligations')].map(function (r) {
              return '<div class="li"><span class="report-doc">' + OMAG.I('doc') + '</span><div><b style="font-weight:600">' + r + '</b><div class="lm">PDF · 1.2 MB · 05 Dec 2026</div></div>'
                + '<span class="lr">' + OMAG.btn(T('تحميل', 'Download'), { v: 'sm ghost', icon: 'down', onclick: "OMAG.toast(OMAG.T('التحميل محاكاة في النموذج','Download is simulated in this prototype'),'warn')" }) + '</span></div>';
            }).join('') + '</div>' });
      }

      return head + '<div class="card"><div class="card-bd flush" style="padding:0 18px">' + OMAG.tabs(tabs, active, "OMAG.setTab.bind(null,'sponsor')") + '</div></div>' + body;
    }
  };

  OMAG.assetCard = function (a, compact) {
    var T = OMAG.T, locked = a.state !== 'approved';
    return '<div class="asset' + (locked ? ' locked' : '') + '">'
      + '<div class="asset-thumb"><span class="ph-logo">' + (OMAG.sponsorById(a.sponsor) ? OMAG.sponsorById(a.sponsor).mark : 'OM') + '</span>'
      + (locked ? '<div class="lock-ov"><span>' + OMAG.I('lock') + (a.state === 'pending' ? T('مقفول — بانتظار الاعتماد', 'Locked — awaiting approval') : a.state === 'rejected' ? T('مرفوض — مقفول للبث', 'Rejected — locked') : T('منتهي — مقفول للبث', 'Expired — locked')) + '</span></div>' : '')
      + '</div>'
      + '<div class="asset-bd"><div class="asset-t">' + OMAG.L(a.name) + '</div>'
      + '<div class="asset-m"><span class="lat">' + a.dims + '</span> · ' + a.fmt + ' · ' + OMAG.L(OMAG.sponsorById(a.sponsor).name) + '</div>'
      + '<div class="row between">' + OMAG.badge(a.state) + (compact ? '' : OMAG.btn(a.state === 'pending' ? T('اعتمد', 'Approve') : T('عرض', 'View'), { v: 'sm', onclick: "OMAG.openAsset('" + a.id + "')" })) + '</div></div></div>';
  };
  function assetCard(a, compact) { return OMAG.assetCard(a, compact); }
})();
