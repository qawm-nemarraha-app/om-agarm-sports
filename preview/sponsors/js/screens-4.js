/* ============================================================
   screens-4.js — غرفة تحكم الراعي، شاشات الموبايل، دليل النموذج
   ============================================================ */
window.OMAG = window.OMAG || {};
(function () {
  var D = OMAG.data, T = function (a, e) { return OMAG.T(a, e); };

  /* ================= 18 · studio control room ================= */
  OMAG.studio = { sponsor: 'SP-041', placement: 'PL-02', template: 'lower', onair: false, rotate: true };
  OMAG.pickSponsor = function (id) { OMAG.studio.sponsor = id; OMAG.studio.onair = false; OMAG.render(); };
  OMAG.pickPlacement = function (id) { OMAG.studio.placement = id; OMAG.render(); };
  OMAG.pickTemplate = function (k, locked) {
    if (locked) { OMAG.toast(T('القالب ده مش معتمد — مقفول للبث', 'This template is not approved — locked'), 'live'); return; }
    OMAG.studio.template = k; OMAG.render();
  };
  OMAG.toggleOnAir = function () {
    var locked = OMAG.studio.template === 'locked';
    if (locked) { OMAG.toast(T('ممنوع البث: أصل غير معتمد', 'Blocked: unapproved asset'), 'live'); return; }
    OMAG.studio.onair = !OMAG.studio.onair;
    OMAG.render();
    OMAG.toast(OMAG.studio.onair ? T('الجرافيك على الهواء (محاكاة)', 'Graphic on air (simulated)') : T('اتوقف البث (محاكاة)', 'Stopped (simulated)'), OMAG.studio.onair ? 'ok' : 'warn');
  };
  OMAG.toPreview = function () { OMAG.toast(T('اتحوّل للمعاينة (محاكاة)', 'Sent to preview (simulated)')); };
  OMAG.toggleRotate = function () { OMAG.studio.rotate = !OMAG.studio.rotate; OMAG.render(); };

  OMAG.screens.studio = {
    title: { ar: 'غرفة تحكم الراعي', en: 'Sponsor control room' },
    crumb: { ar: 'الاستوديو / غرفة تحكم الراعي', en: 'Studio / Sponsor control room' },
    sub: { ar: 'اختيار الراعي والموضع والقالب، معاينة، ثم بث. أي أصل غير معتمد مقفول.', en: 'Pick sponsor, placement and template, preview, then go live. Any unapproved asset is locked.' },
    render: function () {
      var st = OMAG.studio, sp = OMAG.sponsorById(st.sponsor);
      var picks = D.sponsors.filter(function (s) { return s.status === 'active'; }).slice(0, 5).map(function (s) {
        return '<button type="button" class="spon-pick' + (s.id === st.sponsor ? ' on' : '') + '" onclick="OMAG.pickSponsor(\'' + s.id + '\')">'
          + '<span class="tile">' + s.mark + '</span><div><div class="nm">' + OMAG.L(s.name) + '</div><div class="mt">' + OMAG.L(s.cat) + ' · ' + T('معتمد', 'approved') + '</div></div></button>';
      }).join('');
      var tpls = [
        { k: 'lower', n: T('شريط سفلي — 1920×180', 'Lower bar — 1920×180'), ok: true },
        { k: 'full', n: T('لوحة كاملة — 1920×1080', 'Full frame — 1920×1080'), ok: true },
        { k: 'bug', n: T('شعار زاوية — 240×240', 'Corner bug — 240×240'), ok: true },
        { k: 'locked', n: T('بانر تكنو — غير معتمد', 'Techno banner — unapproved'), ok: false }
      ].map(function (t) {
        return '<button type="button" class="tpl' + (st.template === t.k ? ' on' : '') + (t.ok ? '' : ' locked') + '" onclick="OMAG.pickTemplate(\'' + t.k + '\',' + (t.ok ? 'false' : 'true') + ')">'
          + '<span class="th"></span><span class="grow">' + t.n + '</span>' + (t.ok ? OMAG.I('check') : OMAG.I('lock')) + '</button>';
      }).join('');
      var sched = D.studioSchedule.map(function (s) {
        var sp2 = OMAG.sponsorById(s.sponsor);
        return '<div class="li"><span class="lm lat">' + s.time + '</span><div><b style="font-weight:600">' + OMAG.L(sp2.name) + '</b><div class="lm">' + OMAG.L(s.placement) + ' · ' + s.dur + '</div></div>'
          + '<span class="lr">' + OMAG.badge(s.state) + '</span></div>';
      }).join('');
      var log = D.opLog.map(function (l) {
        return '<div class="ol ' + l.tone + '"><time>' + l.at + '</time><span>' + OMAG.L(l.what) + '</span></div>';
      }).join('');

      var mon = function (kind) {
        var live = kind === 'prog';
        var label = live ? (st.onair ? T('على الهواء', 'On air') : T('برنامج', 'Program')) : T('معاينة', 'Preview');
        return '<div class="mon ' + (live ? 'prog' : 'pvw') + '">'
          + '<div class="mon-hd"><span>' + (live ? 'PROGRAM' : 'PREVIEW') + '</span><span>' + label + ' · CAM 01</span></div>'
          + '<div class="mon-view"><div class="pitch-line"></div><div class="safe"></div>'
          + '<div class="lower-bar"><span class="lb-tag">' + (live ? 'LIVE' : 'NEXT') + '</span><span>' + OMAG.L(sp.name) + '</span><span style="margin-inline-start:auto;font-size:8.5px">' + OMAG.L(OMAG.placementById ? '' : '') + 'شريط البث السفلي</span></div>'
          + '</div></div>';
      };
      OMAG.placementById = function (id) { for (var i = 0; i < D.placements.length; i++) if (D.placements[i].id === id) return D.placements[i]; return null; };
      var pl = OMAG.placementById(st.placement) || D.placements[1];

      return '<div class="page-hd"><div><h2>' + T('غرفة تحكم الراعي', 'Sponsor control room') + ' <span class="sim-tag">' + T('محاكاة واجهة', 'UI simulation') + '</span></h2>'
        + '<p>' + T('متكاملة مع Graphics Studio و Live Director. مفيش فيديو ولا اتصال بأي جهاز في النموذج ده.', 'Integrated with Graphics Studio and Live Director. This prototype has no video and no device connection.') + '</p></div></div>'
        + '<div class="studio">'
        + '<div class="studio-bar"><span class="live-dot"></span><b style="color:var(--live)">' + (st.onair ? T('على الهواء', 'ON AIR') : T('استعداد', 'STANDBY')) + '</b>'
        + '<span class="lat">20:14:07</span><span class="lat">01:42:18</span><span>' + T('ملعب مركز الزقازيق', 'Zagazig center pitch') + '</span>'
        + '<span class="badge b-mute">' + T('الجولة 9', 'Round 9') + '</span>'
        + '<span style="margin-inline-start:auto" class="badge b-gate">' + T('مشغّل جرافيكس', 'Graphics operator') + '</span></div>'
        + '<div class="studio-grid">'
        /* col 1 */
        + '<div class="studio-col"><div class="sc-hd"><span>' + T('الراعي والموضع', 'Sponsor & placement') + '</span></div><div class="sc-bd">'
        + picks
        + '<div class="hr" style="margin:6px 0"></div>'
        + '<div class="sc-hd" style="border:0;padding:0 2px">' + T('الموضع', 'Placement') + '</div>'
        + D.placements.slice(0, 4).map(function (p) {
          return '<button type="button" class="spon-pick' + (p.id === st.placement ? ' on' : '') + '" onclick="OMAG.pickPlacement(\'' + p.id + '\')"><span class="tile">' + OMAG.I('layers') + '</span><div><div class="nm">' + OMAG.L(p.name) + '</div><div class="mt">' + p.spec.split(' · ')[0] + (p.exclusive ? ' · ' + T('حصري', 'exclusive') : '') + '</div></div></button>';
        }).join('')
        + '</div></div>'
        /* col 2 */
        + '<div class="studio-col"><div class="sc-hd"><span>' + T('المعاينة والبث', 'Preview & air') + '</span><span>' + OMAG.L(pl.name) + '</span></div>'
        + '<div class="monitors">' + mon('pvw') + mon('prog') + '</div>'
        + '<div class="studio-ctrls">'
        + '<button type="button" class="onair-btn' + (st.onair ? ' on' : '') + '" onclick="OMAG.toggleOnAir()">' + OMAG.I(st.onair ? 'stop' : 'play') + (st.onair ? T('إيقاف البث', 'STOP AIR') : T('بث على الهواء', 'GO LIVE')) + '</button>'
        + '<button type="button" class="btn" onclick="OMAG.toPreview()">' + T('للمعاينة', 'To preview') + '</button>'
        + '</div>'
        + '<div class="sc-bd" style="max-height:none">'
        + '<div class="sc-hd" style="border:0;padding:0 2px">' + T('القوالب المعتمدة', 'Approved templates') + '</div>'
        + tpls
        + '</div></div>'
        /* col 3 */
        + '<div class="studio-col third"><div class="sc-hd"><span>' + T('الحملات المجدولة', 'Scheduled campaigns') + '</span></div><div class="sc-bd">'
        + '<div class="list">' + sched + '</div>'
        + '<div class="hr" style="margin:6px 0"></div>'
        + '<div class="between"><span class="note">' + T('دوران تلقائي', 'Auto rotation') + '</span><div class="switch ' + (st.rotate ? 'on' : '') + '" role="switch" aria-checked="' + st.rotate + '" onclick="OMAG.toggleRotate()"></div></div>'
        + '<div class="between"><span class="note">' + T('فاصل الدوران', 'Rotation interval') + '</span><span class="badge b-mute lat">90s</span></div>'
        + '<div class="hr" style="margin:6px 0"></div>'
        + '<div class="sc-hd" style="border:0;padding:0 2px">' + T('سجل نشاط المشغّل', 'Operator log') + '</div>'
        + '<div class="oplog">' + log + '</div>'
        + '</div></div>'
        + '</div></div>'
        + '<div class="g g-2">'
        + OMAG.card({ title: T('تحذير مخالفة عقد', 'Contract violation warning'), body:
          '<div class="strip live">' + OMAG.I('warn') + '<span><b>' + T('بيت التمويل لديه حصرية على شريط البث السفلي 20:00–21:15.', 'Beit Tamweel holds exclusivity on the lower bar 20:00–21:15.') + '</b> ' + T('بث نايل تيليكوم في الفترة دي مخالفة تعاقدية.', 'Airing Nile Telecom in that window is a contract breach.') + '</span></div>'
          + '<div class="note" style="margin-top:10px">' + T('التحذير بيظهر للمشغّل قبل البث، وبيتسجل لو عدّى.', 'The operator sees this before airing, and it is logged if bypassed.') + '</div>' })
        + OMAG.card({ title: T('حالة الأصول', 'Asset state'), body: '<div class="list">'
          + '<div class="li">' + T('قالب معتمد', 'Approved template') + '<span class="lr">' + OMAG.badge('approved') + '</span></div>'
          + '<div class="li">' + T('أصل غير معتمد', 'Unapproved asset') + '<span class="lr">' + OMAG.badge('pending') + ' <span class="badge b-live">' + OMAG.I('lock') + T('مقفول', 'Locked') + '</span></span></div>'
          + '</div><div class="note" style="margin-top:8px">' + T('زر البث بيتقفل تلقائيًا لأي أصل مش معتمد.', 'The air button is disabled for any unapproved asset.') + '</div>' })
        + '</div>';
    }
  };

  /* ================= 19/20 · mobile ================= */
  function phoneShell(inner, title, tab) {
    return '<div class="phone"><div class="phone-scr">'
      + '<div class="pstatus"><span>9:41</span><span>' + T('شغل البلد', 'Shoghl El Balad') + '</span></div>'
      + '<div class="pnav"><span class="pt">' + title + '</span><span class="badge b-mute">' + T('AR', 'EN') + '</span></div>'
      + '<div class="pbody">' + inner + '</div>'
      + '<div class="ptabbar">'
      + [['grid', T('الرئيسية', 'Home')], ['cal', T('المباريات', 'Matches')], ['users', T('الرعاة', 'Sponsors')], ['chart', T('الإحصاء', 'Stats')], ['gear', T('حسابي', 'Account')]]
        .map(function (x, i) {
          return '<div class="pt-item' + (i === tab ? ' on' : '') + '">' + OMAG.I(x[0]) + '<span>' + x[1] + '</span></div>';
        }).join('') + '</div></div></div>';
  }

  OMAG.screens['mobile-sponsors'] = {
    title: { ar: 'صفحة الرعاة في الموبايل', en: 'Mobile sponsors page' },
    crumb: { ar: 'الموبايل / الرعاة', en: 'Mobile / Sponsors' },
    sub: { ar: 'كل محتوى مدفوع موسوم صريح «محتوى برعاية». الشاشة مش مزدحمة.', en: 'Every paid item is explicitly labelled "sponsored". The screen stays uncluttered.' },
    render: function () {
      var p1 = phoneShell(
        '<div class="pcard hero"><div class="between"><span class="spon-tag">' + OMAG.I('star') + T('محتوى برعاية', 'Sponsored') + '</span><span class="note">' + T('الراعي الرسمي', 'Official sponsor') + '</span></div>'
        + '<div class="row gap10"><span class="tile lg">NT</span><div><div style="font-weight:700;font-size:14px">' + T('نايل تيليكوم', 'Nile Telecom') + '</div><div class="note">' + T('الراعي الرسمي للدوري', 'Official league sponsor') + '</div></div></div>'
        + '<div class="pbanner">NILE TELECOM</div></div>'
        + '<div class="pcard"><div class="between"><span style="font-weight:700;font-size:13px">' + T('شركاء الجولة', 'Round partners') + '</span><span class="note">' + T('3', '3') + '</span></div>'
        + '<div class="plist-row"><span class="tile">OM</span><div class="grow"><div style="font-size:12px;font-weight:600">' + T('أوريكس موتورز', 'Oryx Motors') + '</div><div class="note">' + T('راعي رئيسي', 'Main sponsor') + '</div></div><span class="spon-tag">' + T('برعاية', 'Sponsored') + '</span></div>'
        + '<div class="plist-row"><span class="tile">DW</span><div class="grow"><div style="font-size:12px;font-weight:600">' + T('دلتا للمياه', 'Delta Water') + '</div><div class="note">' + T('راعي ذهبي', 'Gold sponsor') + '</div></div><span class="spon-tag">' + T('برعاية', 'Sponsored') + '</span></div>'
        + '<div class="plist-row"><span class="tile">SA</span><div class="grow"><div style="font-size:12px;font-weight:600">' + T('سما للطيران', 'Sama Airlines') + '</div><div class="note">' + T('راعي السفر', 'Travel sponsor') + '</div></div><span class="spon-tag">' + T('برعاية', 'Sponsored') + '</span></div>'
        + '</div>'
        + '<div class="pcard"><div class="between"><span style="font-weight:700;font-size:13px">' + T('رعاة المباراة', 'Match sponsors') + '</span><span class="spon-tag">' + T('برعاية', 'Sponsored') + '</span></div>'
        + '<div class="note">' + T('شباب كفر أبو حسين × نجوم ميت غمر — الجولة 9', 'Kafr Abu Hussein × Mit Ghamr — round 9') + '</div>'
        + '<div class="pbanner" style="height:44px">TECHNO MOBILE</div></div>',
        T('الرعاة والشركاء', 'Sponsors & partners'), 2);

      var p2 = phoneShell(
        '<div class="pcard hero"><div class="between"><span class="spon-tag">' + OMAG.I('star') + T('محتوى برعاية', 'Sponsored') + '</span><span class="note">' + T('راعي رئيسي', 'Main sponsor') + '</span></div>'
        + '<div class="row gap10"><span class="tile lg">OM</span><div><div style="font-weight:700;font-size:14px">' + T('أوريكس موتورز', 'Oryx Motors') + '</div><div class="note">' + T('سيارات', 'Automotive') + '</div></div></div>'
        + '<div class="row gap6"><span class="badge b-plat">' + T('بلاتيني', 'Platinum') + '</span><span class="badge b-ok">' + T('نشط', 'Active') + '</span></div></div>'
        + '<div class="pcard"><div style="font-weight:700;font-size:13px;margin-bottom:6px">' + T('الحملات الحالية', 'Current campaigns') + '</div>'
        + '<div class="plist-row"><div class="grow"><div style="font-size:12px">' + T('طريق الأبطال', 'Road to the title') + '</div><div class="note">' + T('6 مواضع · حتى 31 يناير', '6 placements · to 31 Jan') + '</div></div><span class="spon-tag">' + T('برعاية', 'Sponsored') + '</span></div>'
        + '<div class="plist-row"><div class="grow"><div style="font-size:12px">' + T('لوحة LED — 4 مباريات', 'LED boards — 4 matches') + '</div><div class="note">' + T('مكتملة', 'completed') + '</div></div></div>'
        + '</div>'
        + '<div class="pcard"><div style="font-weight:700;font-size:13px;margin-bottom:6px">' + T('أين يظهر', 'Where it appears') + '</div>'
        + '<div class="plist-row"><span class="tile">' + OMAG.I('layers') + '</span><div class="grow" style="font-size:12px">' + T('لوحة LED المحيطية', 'Pitch LED boards') + '</div></div>'
        + '<div class="plist-row"><span class="tile">' + OMAG.I('cast') + '</span><div class="grow" style="font-size:12px">' + T('شريط البث السفلي', 'Broadcast lower bar') + '</div></div>'
        + '</div>'
        + '<div class="note" style="text-align:center;padding:6px 0">' + T('المحتوى المدفوع دايماً موسوم — مفيش إعلان متخفي.', 'Paid content is always labelled — no hidden ads.') + '</div>',
        T('أوريكس موتورز', 'Oryx Motors'), 2);

      return '<div class="page-hd"><div><h2>' + T('صفحة الرعاة في الموبايل', 'Mobile sponsors page') + '</h2><p>' + T('شاشتين: صفحة الرعاة، وتفاصيل راعي. كل بطاقة مدفوعة عليها وسم «محتوى برعاية».', 'Two screens: sponsors list and sponsor details. Every paid card carries a "sponsored" label.') + '</p></div></div>'
        + '<div class="split"><div class="phone-stage">' + p1 + p2 + '</div>'
        + '<div class="col gap16">'
        + OMAG.card({ title: T('قواعد الموبايل', 'Mobile rules'), body: '<div class="list">'
          + '<div class="li">' + OMAG.I('star') + '<div>' + T('وسم «محتوى برعاية» على كل بطاقة مدفوعة', '"Sponsored" label on every paid card') + '</div></div>'
          + '<div class="li">' + OMAG.I('layers') + '<div>' + T('حد أقصى بطاقتين مدفوعتين متتاليتين', 'Max two paid cards in a row') + '</div></div>'
          + '<div class="li">' + OMAG.I('eye') + '<div>' + T('مفيش إعلان بيغطي محتوى المباراة', 'No ad covers match content') + '</div></div>'
          + '<div class="li">' + OMAG.I('check') + '<div>' + T('نفس بيانات الراعي المركزي — مفيش سجل مكرر', 'Same central sponsor record — no duplicate record') + '</div></div>'
          + '</div>' })
        + OMAG.card({ title: T('المصدر', 'Source'), body: '<div class="note">' + T('نفس سجلات وحدة الرعاية — البطاقة بتقرأ من نفس الراعي والموضع والحملة. أي تعديل في الديسكتوب بيظهر هنا.', 'Same sponsorship records — the card reads the same sponsor, placement and campaign. Any desktop change appears here.') + '</div>' })
        + '</div></div>';
    }
  };

  OMAG.screens['mobile-sponsor'] = {
    title: { ar: 'تفاصيل راعي في الموبايل', en: 'Mobile sponsor details' },
    crumb: { ar: 'الموبايل / راعي', en: 'Mobile / Sponsor' },
    sub: { ar: 'صفحة راعي واحدة على الموبايل: التعريف، الحملات، وأين يظهر.', en: 'One sponsor page on mobile: identity, campaigns and where it appears.' },
    render: function () {
      var p = phoneShell(
        '<div class="pcard hero"><div class="between"><span class="spon-tag">' + OMAG.I('star') + T('محتوى برعاية', 'Sponsored') + '</span><span class="note">' + T('راعي رسمي', 'Official sponsor') + '</span></div>'
        + '<div style="display:grid;place-items:center;gap:8px;padding:8px 0"><span class="tile xl">NT</span><div style="font-weight:700;font-size:15px">' + T('نايل تيليكوم', 'Nile Telecom') + '</div><div class="note">' + T('الراعي الرسمي للدوري المصري', 'Official sponsor of the Zagazig center league') + '</div></div>'
        + '<div class="pbanner" style="height:52px">NILE TELECOM</div></div>'
        + '<div class="pcard"><div style="font-weight:700;font-size:13px">' + T('عن الراعي', 'About') + '</div><div class="note">' + T('مشغّل اتصالات مصري، راعي رسمي للمسابقة منذ 2024.', 'Egyptian telecom operator, official sponsor since 2024.') + '</div></div>'
        + '<div class="pcard"><div style="font-weight:700;font-size:13px">' + T('حملات الموسم', 'Season campaigns') + '</div>'
        + '<div class="plist-row"><div class="grow"><div style="font-size:12px">' + T('بداية الموسم', 'Season kickoff') + '</div><div class="note">' + T('4 مواضع · 82% تنفيذ', '4 placements · 82% delivered') + '</div></div></div>'
        + '</div>',
        T('نايل تيليكوم', 'Nile Telecom'), 2);
      return '<div class="page-hd"><div><h2>' + T('تفاصيل راعي في الموبايل', 'Mobile sponsor details') + '</h2><p>' + T('نفس بيانات الراعي المركزية، معروضة للجمهور بدون أرقام مالية.', 'The same central sponsor record, shown to the public without financial figures.') + '</p></div></div>'
        + '<div class="split"><div class="phone-stage">' + p + '</div>'
        + '<div class="col gap16">'
        + OMAG.card({ title: T('اللي بيظهر واللي مايظهرش', 'What shows and what does not'), body: '<div class="list">'
          + '<div class="li">' + T('الاسم والشعار والمستوى', 'Name, logo, level') + '<span class="lr">' + OMAG.badge('approved') + '</span></div>'
          + '<div class="li">' + T('الحملات النشطة', 'Active campaigns') + '<span class="lr">' + OMAG.badge('approved') + '</span></div>'
          + '<div class="li">' + T('قيمة العقد والدفعات', 'Contract value, payments') + '<span class="lr"><span class="badge b-live">' + T('مخفي', 'Hidden') + '</span></span></div>'
          + '<div class="li">' + T('التسليمات الداخلية', 'Internal deliverables') + '<span class="lr"><span class="badge b-live">' + T('مخفي', 'Hidden') + '</span></span></div>'
          + '</div>' })
        + OMAG.card({ title: T('الوسم', 'Label'), body: '<div class="note">' + T('كل بطاقة راعي في الموبايل عليها «محتوى برعاية» — حتى لو الراعي رسمي. الوسم مش قابل للإخفاء.', 'Every sponsor card on mobile carries "Sponsored" — even for official sponsors. The label cannot be hidden.') + '</div>' })
        + '</div></div>';
    }
  };

  /* ================= 21 · prototype notes ================= */
  OMAG.screens.notes = {
    title: { ar: 'دليل النموذج', en: 'Prototype notes' },
    crumb: { ar: 'دليل النموذج', en: 'Prototype notes' },
    sub: { ar: 'إيه اللي تفاعل حقيقي، وإيه اللي محاكاة تصميمية. مفيش ادعاء غير كده.', en: 'What is genuinely interactive and what is a design simulation. No other claim.' },
    render: function () {
      var real = [
        [T('التنقل بين 20 شاشة من السايدبار', 'Navigate all 20 screens from the sidebar'), T('حقيقي', 'Real')],
        [T('تابات تفاصيل الراعي (7) وتفاصيل العقد', 'Sponsor detail tabs (7) and contract tabs'), T('حقيقي', 'Real')],
        [T('بحث وفلترة دليل الرعاة + الفلاتر في المخزون والعقود والحملات والأصول', 'Sponsor search & filters, plus inventory, contract, campaign and asset filters'), T('حقيقي', 'Real')],
        [T('تبديل عربي/إنجليزي مع قلب الاتجاه RTL↔LTR', 'Arabic/English switch that flips direction RTL↔LTR'), T('حقيقي', 'Real')],
        [T('تبديل حالة البيانات: بيانات / تحميل / فاضي / خطأ', 'Data state switch: data / loading / empty / error'), T('حقيقي', 'Real')],
        [T('أدوار: مدير تجاري / مالية / مشغّل — وقفل القيم المالية', 'Roles: commercial / finance / operator — with financial masking'), T('حقيقي', 'Real')],
        [T('نوافذ: إضافة راعي، حل تعارض، تسجيل تنفيذ، اعتماد أصل، معاينة أصل', 'Modals: add sponsor, resolve conflict, log delivery, approve asset, asset preview'), T('حقيقي', 'Real')],
        [T('المجدول: كشف التعارض وقفل «تطبيق الجدول» لحد الحل', 'Scheduler: conflict detection and apply-button lock until resolved'), T('حقيقي', 'Real')],
        [T('التسليمات: ممنوع «اتسلّم» بدون سجل تنفيذ فعلي', 'Deliverables: cannot become Delivered without a real execution record'), T('حقيقي', 'Real')],
        [T('غرفة التحكم: اختيار راعي/موضع/قالب، قفل أصل غير معتمد، تبديل البث', 'Control room: sponsor/placement/template pick, unapproved asset lock, air toggle'), T('حقيقي', 'Real')],
        [T('الاستجابة: موبايل / تابلت / ديسكتوب', 'Responsive: mobile / tablet / desktop'), T('حقيقي', 'Real')]
      ];
      var sim = [
        [T('الكاميرات والبث والفيديو — مفيش فيديو ولا اتصال بأي جهاز', 'Cameras, broadcast and video — no video and no device connection'), T('محاكاة', 'Simulated')],
        [T('شاشات PROGRAM / PREVIEW بتعرض جرافيك ثابت', 'PROGRAM / PREVIEW show a static graphic'), T('محاكاة', 'Simulated')],
        [T('رفع الملفات، التصدير، التحميل، فتح المستندات', 'File upload, export, download, opening documents'), T('محاكاة', 'Simulated')],
        [T('كل أرقام الرعاة والعقود والحملات — بيانات عينة', 'All sponsor, contract and campaign numbers — sample data'), T('عينة', 'Sample')],
        [T('انطباعات المشاهدة المتحققة — مش متاحة', 'Verified impressions — not available'), T('غير متاح', 'Not available')],
        [T('القياس الخارجي ومزوّد الانطباعات — مش مربوط', 'Third-party measurement provider — not connected'), T('غير متاح', 'Not available')],
        [T('حفظ دائم للبيانات — الحالة بترجع عند إعادة التحميل', 'Persistent storage — state resets on reload'), T('غير محفوظ', 'Not saved')]
      ];
      function table(rows, tone) {
        return OMAG.tbl([T('البند', 'Item'), T('الحالة', 'Status')], rows.map(function (r) {
          return '<tr><td>' + r[0] + '</td><td class="act"><span class="badge ' + (tone === 'real' ? 'b-ok' : 'b-warn') + '">' + r[2] + '</span></td></tr>';
        }));
      }
      return '<div class="page-hd"><div><h2>' + T('دليل النموذج', 'Prototype notes') + '</h2><p>' + T('الجدول ده هو المرجع: أي حاجة مش مكتوبة «حقيقي» هنا، فهي محاكاة أو بيانات عينة.', 'This table is the reference: anything not marked Real here is a simulation or sample data.') + '</p></div></div>'
        + '<div class="g g-2">'
        + OMAG.card({ title: T('تفاعل حقيقي', 'Real interaction'), sub: real.length + ' ' + T('بند', 'items'), body: table(real, 'real') })
        + OMAG.card({ title: T('محاكاة تصميمية وبيانات عينة', 'Design simulation & sample data'), sub: sim.length + ' ' + T('بند', 'items'), body: table(sim, 'sim') })
        + '</div>'
        + '<div class="strip warn">' + OMAG.I('warn') + '<span>' + T('النموذج ده للتصميم والتجربة بس: مفيش باكند، مفيش تخزين، ومفيش بث حقيقي. أي رقم على الشاشة عينة تصميمية.', 'This prototype is for design and evaluation only: no backend, no storage, no real broadcast. Every number on screen is sample data.') + '</span></div>';
    }
  };
})();
