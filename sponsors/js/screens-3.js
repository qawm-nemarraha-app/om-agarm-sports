/* ============================================================
   screens-3.js — العقود، التسليمات، التحليلات، التقارير، الأصول
   ============================================================ */
window.OMAG = window.OMAG || {};
(function () {
  var D = OMAG.data, T = function (a, e) { return OMAG.T(a, e); };

  /* ================= 12 · contracts ================= */
  OMAG.ctrFilter = 'all';
  OMAG.screens.contracts = {
    title: { ar: 'إدارة العقود', en: 'Contract management' },
    crumb: { ar: 'الرعاية / العقود', en: 'Sponsorship / Contracts' },
    sub: { ar: 'كل اتفاق: الراعي، الباقة، القيمة، الدفع، الحالة، والتنبيهات.', en: 'Every agreement: sponsor, package, value, payment, state and alerts.' },
    render: function () {
      var rows = D.contracts.filter(function (c) { return OMAG.ctrFilter === 'all' || c.status === OMAG.ctrFilter; }).map(function (c) {
        var s = OMAG.sponsorById(c.sponsor), p = OMAG.pkgById(c.pkg);
        return '<tr><td><b class="lat">' + c.no + '</b></td>'
          + '<td><div class="cell-main">' + OMAG.avatar(s.mark) + '<div><span class="nm">' + OMAG.L(s.name) + '</span></div></div></td>'
          + '<td class="c">' + OMAG.L(p.name) + '</td>'
          + '<td class="c nowrap">' + c.from + ' — ' + c.to + '</td>'
          + '<td>' + OMAG.money(c.value) + '</td>'
          + '<td>' + OMAG.badge(c.pay) + '</td>'
          + '<td>' + OMAG.badge(c.status) + '</td>'
          + '<td class="act"><button type="button" class="btn sm" onclick="OMAG.go(\'contract\',{no:\'' + c.no + '\'})">' + T('تفاصيل', 'Details') + '</button></td></tr>';
      });
      return '<div class="page-hd"><div><h2>' + T('إدارة العقود', 'Contract management') + '</h2><p>' + T('8 اتفاقيات — 4 سارية، 2 بانتظار، 1 تنتهي قريبًا، 1 منتهية.', '8 agreements — 4 active, 2 pending, 1 expiring, 1 ended.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('عقد جديد', 'New contract'), { v: 'primary', icon: 'plus', onclick: "OMAG.toast(OMAG.T('نموذج العقد — محاكاة','Contract form — simulated'))" }) + '</div></div>'
        + '<div class="stat-row">'
        + OMAG.kpi({ label: T('عقود سارية', 'Active contracts'), value: 4, icon: 'file' })
        + OMAG.kpi({ label: T('تنتهي خلال 30 يوم', 'Expiring in 30 days'), value: 1, icon: 'clock', tone: 'warn' })
        + OMAG.kpi({ label: T('بانتظار توقيع', 'Awaiting signature'), value: 2, icon: 'edit' })
        + OMAG.kpi({ label: T('القيمة الإجمالية', 'Total value'), value: OMAG.canSeeMoney() ? OMAG.n(14120000) : '•••••', unit: OMAG.canSeeMoney() ? T('ج.م', 'EGP') : '', icon: 'chart' })
        + '</div>'
        + OMAG.chips([{ k: 'all', t: T('الكل', 'All'), c: 8 }, { k: 'active', t: T('سارية', 'Active'), c: 4 }, { k: 'pending', t: T('بانتظار', 'Pending'), c: 2 }, { k: 'expiring', t: T('تنتهي', 'Expiring'), c: 1 }, { k: 'ended', t: T('منتهية', 'Ended'), c: 1 }], OMAG.ctrFilter, 'OMAG.setCtrFilter')
        + '<div class="card"><div class="card-bd flush">'
        + OMAG.tbl([T('رقم العقد', 'Agreement'), T('الراعي', 'Sponsor'), T('الباقة', 'Package'), T('الفترة', 'Period'), T('القيمة', 'Value'), T('الدفع', 'Payment'), T('الحالة', 'Status'), ''], rows)
        + '</div></div>' + OMAG.moneyNote();
    }
  };
  OMAG.setCtrFilter = function (k) { OMAG.ctrFilter = k; OMAG.render(); };

  /* ================= 13 · contract details ================= */
  OMAG.screens.contract = {
    title: { ar: 'تفاصيل العقد', en: 'Contract details' },
    crumb: { ar: 'الرعاية / العقود / عقد', en: 'Sponsorship / Contracts / Agreement' },
    sub: { ar: 'البنود، الدفعات، المستندات، التسليمات المرتبطة، وسجل التغيير.', en: 'Terms, payments, documents, linked deliverables and the change log.' },
    render: function () {
      var c = OMAG.contractByNo(OMAG.state.params.no || 'SP-2026-041');
      if (!c) return OMAG.stateBlock('error');
      var s = OMAG.sponsorById(c.sponsor), p = OMAG.pkgById(c.pkg);
      var pays = [
        [T('دفعة أولى — عند التوقيع', 'First instalment — on signature'), '01 Sep 2026', Math.round(c.value * 0.4), 'paid'],
        [T('دفعة ثانية — منتصف الموسم', 'Second instalment — mid season'), '15 Jan 2027', Math.round(c.value * 0.35), 'partial'],
        [T('دفعة أخيرة — نهاية الموسم', 'Final instalment — season end'), '31 May 2027', Math.round(c.value * 0.25), 'unpaid']
      ].map(function (r) {
        return '<tr><td>' + r[0] + '</td><td class="c nowrap">' + r[1] + '</td><td>' + OMAG.money(r[2]) + '</td><td>' + OMAG.badge(r[3]) + '</td></tr>';
      });
      var states = ['pending', 'scheduled', 'running', 'delivered', 'verified', 'rejected'];
      var counts = states.map(function (st) { return { k: st, n: D.deliverables.filter(function (d) { return d.sponsor === c.sponsor && d.state === st; }).length }; });
      return '<div class="page-hd"><div><h2>' + T('عقد', 'Agreement') + ' <span class="lat">' + c.no + '</span> ' + OMAG.badge(c.status) + ' ' + OMAG.badge(c.pay) + '</h2>'
        + '<p>' + OMAG.L(s.name) + ' · ' + OMAG.L(p.name) + ' · ' + c.from + ' — ' + c.to + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('المستند', 'Document'), { v: 'ghost', icon: 'down', onclick: "OMAG.toast(OMAG.T('التحميل محاكاة','Download is simulated'),'warn')" })
        + OMAG.btn(T('تجديد', 'Renew'), { v: 'primary', icon: 'refresh', onclick: "OMAG.toast(OMAG.T('بدأ تجديد العقد','Renewal started'))" }) + '</div></div>'
        + '<div class="split"><div class="col gap16">'
        + OMAG.card({ title: T('بنود العقد', 'Contract terms'), body: '<div class="form-grid">'
          + '<div class="kv"><span class="k">' + T('الباقة', 'Package') + '</span><span class="v">' + OMAG.L(p.name) + '</span></div>'
          + '<div class="kv"><span class="k">' + T('القيمة', 'Value') + '</span><span class="v">' + OMAG.money(c.value) + '</span></div>'
          + '<div class="kv"><span class="k">' + T('الفترة', 'Period') + '</span><span class="v">' + c.from + ' — ' + c.to + '</span></div>'
          + '<div class="kv"><span class="k">' + T('الحصرية', 'Exclusivity') + '</span><span class="v">' + (p.exclusive ? T('حصري على فئته', 'Exclusive in category') : T('غير حصري', 'Non-exclusive')) + '</span></div>'
          + '<div class="kv"><span class="k">' + T('المواضع المطلوبة', 'Required placements') + '</span><span class="v lat">' + p.placements + '</span></div>'
          + '<div class="kv"><span class="k">' + T('عدد الظهور', 'Appearances') + '</span><span class="v lat">' + (p.deliverables * 3) + '</span></div>'
          + '<div class="kv"><span class="k">' + T('مدة الظهور', 'Display duration') + '</span><span class="v">10s / 15s</span></div>'
          + '<div class="kv"><span class="k">' + T('مواعيد التسليم', 'Delivery deadlines') + '</span><span class="v">' + T('قبل كل مباراة بـ 24 ساعة', '24h before each match') + '</span></div>'
          + '</div>' })
        + OMAG.card({ title: T('جدول الدفعات', 'Payment schedule'), sub: T('مالية فقط', 'finance only'),
          body: OMAG.tbl([T('الدفعة', 'Instalment'), T('الاستحقاق', 'Due'), T('القيمة', 'Amount'), T('الحالة', 'Status')], pays) + OMAG.moneyNote() })
        + OMAG.card({ title: T('المستندات', 'Documents'), body: '<div class="list">'
          + [T('العقد الموقّع.pdf · 2.4 MB', 'Signed contract.pdf · 2.4 MB'), T('ملحق المواضع.pdf · 480 KB', 'Placement annex.pdf · 480 KB'), T('خطاب نطاق الرعاية.pdf · 210 KB', 'Scope letter.pdf · 210 KB')].map(function (d) {
            return '<div class="li"><span class="report-doc">' + OMAG.I('doc') + '</span><div>' + d + '</div><span class="lr">' + OMAG.btn(T('فتح', 'Open'), { v: 'sm ghost', onclick: "OMAG.toast(OMAG.T('فتح المستند محاكاة','Opening the document is simulated'),'warn')" }) + '</span></div>';
          }).join('') + '</div>' })
        + '</div><div class="col gap16">'
        + OMAG.card({ title: T('التسليمات المرتبطة', 'Linked deliverables'), sub: c.done + '/' + c.deliverables,
          body: '<div class="bars">' + states.map(function (st) {
            var n = counts.filter(function (x) { return x.k === st; })[0].n;
            return '<div class="bar-row"><span class="bar-l">' + OMAG.L({ pending: { ar: 'معلّق', en: 'Pending' }, scheduled: { ar: 'مجدول', en: 'Scheduled' }, running: { ar: 'جاري', en: 'Running' }, delivered: { ar: 'اتسلّم', en: 'Delivered' }, verified: { ar: 'اتحقق', en: 'Verified' }, rejected: { ar: 'مرفوض', en: 'Rejected' } }[st]) + '</span><div class="meter"><i class="' + (st === 'rejected' ? 'live' : '') + '" style="width:' + (n * 22) + '%"></i></div><b class="num bar-v">' + n + '</b></div>';
          }).join('') + '</div>'
            + '<div class="note" style="margin-top:10px">' + T('الحالة بتتغير بس بسجل تنفيذ فعلي — مش بمجرد الجدولة.', 'State changes only with a real execution record — not by scheduling.') + '</div>' })
        + OMAG.card({ title: T('سجل التغيير', 'Change log'), body: '<div class="list">'
          + '<div class="li"><span class="lm lat">12:05</span><div>' + T('محمد الشريف أنشأ العقد', 'Mohamed ElSherif created the agreement') + '</div></div>'
          + '<div class="li"><span class="lm lat">09:40</span><div>' + T('اعتماد مالي للدفعة الأولى', 'Finance approved instalment 1') + '</div></div>'
          + '<div class="li"><span class="lm lat">' + T('أمس', 'Yesterday') + '</span><div>' + T('إضافة ملحق المواضع', 'Placement annex added') + '</div></div>'
          + '</div>' })
        + OMAG.card({ title: T('إجراءات', 'Actions'), body: '<div class="col gap8">'
          + OMAG.btn(T('تعديل البنود', 'Edit terms'), { onclick: "OMAG.toast(OMAG.T('التعديل بيتسجل في التدقيق','Edits are audited'))" })
          + OMAG.btn(T('إيقاف العقد', 'Suspend agreement'), { v: 'danger', onclick: "OMAG.toast(OMAG.T('الإيقاف يحتاج موافقة مسؤول العقود','Suspension needs contract-owner approval'),'warn')" })
          + '</div>' })
        + '</div></div>';
    }
  };

  /* ================= 14 · deliverables ================= */
  OMAG.screens.deliverables = {
    title: { ar: 'متتبع التسليمات', en: 'Deliverables tracker' },
    crumb: { ar: 'الرعاية / التسليمات', en: 'Sponsorship / Deliverables' },
    sub: { ar: 'ست حالات. الجدولة مش تنفيذ — الحالة بتتحرك بس بسجل تشغيل فعلي.', en: 'Six states. Scheduling is not delivery — a state moves only on a real playout record.' },
    render: function () {
      var cols = [
        { k: 'pending', t: T('معلّق', 'Pending') }, { k: 'scheduled', t: T('مجدول', 'Scheduled') },
        { k: 'running', t: T('جاري', 'Running') }, { k: 'delivered', t: T('اتسلّم', 'Delivered') },
        { k: 'verified', t: T('اتحقق', 'Verified') }, { k: 'rejected', t: T('مرفوض', 'Rejected') }
      ];
      var kan = cols.map(function (c) {
        var items = D.deliverables.filter(function (d) { return d.state === c.k; });
        return '<div class="kcol"><div class="kcol-hd"><span>' + c.t + '</span><b>' + items.length + '</b></div>'
          + items.map(function (d) {
            var s = OMAG.sponsorById(d.sponsor);
            return '<div class="kcard' + (c.k === 'rejected' ? ' rej' : '') + '">'
              + '<div class="kt">' + OMAG.L(d.name) + '</div>'
              + '<div class="km">' + s.mark + ' · ' + OMAG.L(s.name) + '</div>'
              + '<div class="km">' + OMAG.I('clock') + d.due + '</div>'
              + (d.src ? '<div class="ev">' + OMAG.I('check') + OMAG.ls(d.src) + '</div>' : '')
              + (c.k === 'scheduled' || c.k === 'running' ? '<div class="kf">' + OMAG.btn(T('سجّل تنفيذ', 'Log delivery'), { v: 'sm', onclick: "OMAG.openLogDelivery('" + d.id + "')" }) + '</div>' : '')
              + '</div>';
          }).join('') + '</div>';
      }).join('');
      return '<div class="page-hd"><div><h2>' + T('متتبع التسليمات', 'Deliverables tracker') + '</h2><p>' + T('16 تسليم — من المعلّق لحد التحقق.', '16 deliverables — from pending to verified.') + '</p></div></div>'
        + '<div class="strip gate">' + OMAG.I('lock') + '<span><b>' + T('قاعدة:', 'Rule:') + '</b> ' + T('التسليم مايتحولش لـ«تم» لمجرد الجدولة. كل انتقال لـ«اتسلّم» أو «اتحقق» لازم سجل تنفيذ فعلي (وقت، مصدر، مسؤول).', 'A deliverable never becomes done by being scheduled. Moving to Delivered or Verified requires a real execution record (time, source, owner).') + '</span></div>'
        + '<div class="kanban">' + kan + '</div>';
    }
  };
  OMAG.openLogDelivery = function (id) {
    var d = null, i;
    for (i = 0; i < D.deliverables.length; i++) if (D.deliverables[i].id === id) d = D.deliverables[i];
    if (!d) return;
    OMAG.modal({
      title: T('تسجيل تنفيذ فعلي', 'Log a real delivery'),
      sub: OMAG.L(d.name) + ' · ' + d.id,
      body: '<div class="strip warn" style="margin-bottom:14px">' + OMAG.I('warn') + '<span>' + T('السجل لازم يوصف تنفيذ حصل، مش خطة.', 'The record must describe something that happened, not a plan.') + '</span></div>'
        + '<div class="form-grid">'
        + '<label class="field"><span class="field-l">' + T('وقت التنفيذ', 'Execution time') + '</span><input dir="ltr" value="07 Dec 2026 · 20:14"></label>'
        + '<label class="field"><span class="field-l">' + T('المصدر', 'Source') + '</span><select><option>' + T('سجل تشغيل الاستوديو', 'Studio playout log') + '</option><option>' + T('صور المباراة', 'Match photos') + '</option><option>' + T('تحقق مالي', 'Finance verification') + '</option></select></label>'
        + '<label class="field full"><span class="field-l">' + T('ملاحظة', 'Note') + '</span><textarea rows="2">' + T('ظهر 90 ثانية على لوحة LED — الجولة 9.', '90 seconds on the LED board — round 9.') + '</textarea></label>'
        + '</div>',
      actions: [{ label: T('إلغاء', 'Cancel'), v: 'ghost' }, { label: T('سجّل التنفيذ', 'Log delivery'), v: 'primary', onclick: "OMAG.confirmDelivery('" + id + "')" }]
    });
  };
  OMAG.confirmDelivery = function (id) {
    for (var i = 0; i < D.deliverables.length; i++) {
      if (D.deliverables[i].id === id) { D.deliverables[i].state = 'delivered'; D.deliverables[i].src = { ar: 'سجل تشغيل · 07 Dec 20:14', en: 'Playout recording · 07 Dec 20:14' }; }
    }
    OMAG.closeModal(); OMAG.render();
    OMAG.toast(T('اتسجل التنفيذ — الحالة بقت «اتسلّم»', 'Delivery logged — state is now Delivered'));
  };

  /* ================= 15 · analytics ================= */
  OMAG.screens.analytics = {
    title: { ar: 'تحليلات الرعاة', en: 'Sponsor analytics' },
    crumb: { ar: 'الرعاية / التحليلات', en: 'Sponsorship / Analytics' },
    sub: { ar: '«ظهور مسجّل» و«انطباعات متحققة» رقمين مختلفين — وممنوع يتدمجوا.', en: '"Recorded exposure" and "verified impressions" are different numbers — never merged.' },
    render: function () {
      var S = OMAG.store, anaSp = OMAG.ana.sponsor;
      var arRows = S.get('asRun').filter(function (r) { return r.sponsorId === anaSp; });
      var arOk = arRows.filter(function (r) { return r.verified; });
      var recCount = arRows.length;
      var recSecs = arRows.reduce(function (a, r) { return a + (r.duration || 0); }, 0);
      var recDur = Math.floor(recSecs / 60) + ':' + ('0' + (recSecs % 60)).slice(-2);
      var obs = S.get('obligations').filter(function (o) { return o.sponsor === anaSp; });
      var planned = obs.reduce(function (a, o) { return a + (o.kind === 'seconds' ? 0 : (o.target || 0)); }, 0);
      var seenAr = {}, done = 0;
      arOk.forEach(function (r) { if (!seenAr[r.id]) { seenAr[r.id] = 1; done++; } });
      var execPct = planned ? Math.min(100, Math.round(done / planned * 100)) : 0;
      var measure = { state: OMAG.measure.state() };
      var dist = [{ l: T('شريط البث', 'Lower bar'), v: 42 }, { l: T('لوحة LED', 'LED boards'), v: 31 }, { l: T('التطبيق', 'In-app'), v: 18 }, { l: T('استوديو', 'Studio'), v: 9 }];
      var spark = '<svg class="spark" viewBox="0 0 300 64" preserveAspectRatio="none"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".35"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>'
        + '<path d="M0 50 L30 44 L60 46 L90 34 L120 38 L150 26 L180 30 L210 20 L240 24 L270 14 L300 18 L300 64 L0 64 Z" fill="url(#g1)"/>'
        + '<path d="M0 50 L30 44 L60 46 L90 34 L120 38 L150 26 L180 30 L210 20 L240 24 L270 14 L300 18" fill="none" stroke="var(--acc)" stroke-width="1.6"/></svg>';
      return '<div class="page-hd"><div><h2>' + T('تحليلات الرعاة', 'Sponsor analytics') + '</h2><p>' + T('نايل تيليكوم · موسم 2026/27 · حتى 07 ديسمبر 2026', 'Nile Telecom · season 2026/27 · to 07 Dec 2026') + '</p></div>'
        + '<div class="row gap8"><select class="select-box" onchange="OMAG.anaSet(this.value)">'
        + S.get('sponsors').slice(0, 6).map(function (x) { return '<option value="' + x.id + '"' + (anaSp === x.id ? ' selected' : '') + '>' + OMAG.L(x.name) + '</option>'; }).join('')
        + '</select>'
        + OMAG.btn(T('تصدير', 'Export'), { v: 'ghost', icon: 'down', onclick: "OMAG.toast(OMAG.T('التصدير محاكاة','Export is simulated'),'warn')" }) + '</div></div>'
        + '<div class="ana-split">'
        + '<div class="ana-block recorded"><div class="ab-hd"><div class="ab-t">' + OMAG.I('cast') + T('ظهور مسجّل', 'Recorded exposure') + '</div><span class="badge b-ok">' + T('من سجل التشغيل', 'from playout log') + '</span></div>'
        + '<div class="row gap16" style="align-items:flex-end"><div class="big-num">' + OMAG.n(recCount) + ' <small>' + T('ظهور', 'appearances') + '</small></div><div class="big-num" style="color:var(--dim)">' + recDur + ' <small>' + T('مدة', 'duration') + '</small></div></div>'
        + spark
        + '<div class="ab-note">' + T('ده عدد مرات ظهور الجرافيك على الهواء ومدة كل ظهور، مسجّلين من غرفة التحكم. مش انطباعات مشاهدة.', 'This is how many times the graphic went on air and for how long, logged by the control room. It is not audience impressions.') + '</div>'
        + '</div>'
        + '<div class="ana-block verified"><div class="ab-hd"><div class="ab-t">' + OMAG.I('eye') + T('انطباعات مشاهدة متحققة', 'Verified impressions') + '</div><span class="badge b-gate">' + T('مصدر خارجي', 'third-party') + '</span></div>'
        + '<div class="row gap16" style="align-items:flex-end"><div class="big-num" style="color:var(--dim)">—</div><span class="badge b-warn">' + T('غير متاح بعد', 'not available yet') + '</span></div>'
        + '<div class="state-box" style="min-height:96px;padding:16px;border-style:dashed">'
        + '<div class="note">' + T('الرقم ده بيتحسب من مزوّد قياس معتمد (بث + تطبيق)، ولسه مش مربوط بالمشروع. مش بنعمّره بتقدير من سجل التشغيل.', 'This number comes from an approved measurement provider (broadcast + app) and is not connected yet. We do not fill it with an estimate from the playout log.') + '</div>'
        + '</div>'
        + '<div class="ab-note">' + T('لحد ما المزوّد يتربط، الخانة بتفضل فاضية — وده مقصود.', 'Until the provider is connected, this stays empty — on purpose.') + '</div>'
        + '</div></div>'
        + '<div class="g g-2">'
        + OMAG.card({ title: T('توزيع الظهور على المواضع', 'Exposure by placement'), sub: T('ظهور مسجّل', 'recorded'), body: OMAG.bars(dist, 50) })
        + OMAG.card({ title: T('حالة القياس', 'Measurement state'), sub: measure.state === 'connected' ? T('متصل', 'connected') : T('غير متصل', 'not connected'), body:
          (measure.state === 'connected'
            ? '<div class="note">' + T('مزوّد القياس مربوط. أرقام المشاهدة بتيجي منه وبس.', 'A measurement provider is connected. Viewer numbers come from it only.') + '</div>'
            : '<div class="state-box" style="min-height:110px;padding:16px;border-style:dashed"><div class="note"><b>' + T('لا توجد بيانات قياس', 'No measurement data') + '</b><br>' + T('مفيش مزوّد قياس مربوط على الراعي ده، فمفيش رقم مشاهدة — لا تقديري ولا محسوب من سجل التشغيل.', 'No measurement provider is connected for this sponsor, so there is no viewer number — neither estimated nor derived from the playout log.') + '</div></div>')
          + '<div class="row gap8" style="margin-top:10px">'
          + OMAG.btn(T('ربط مزوّد قياس', 'Connect a provider'), { v: 'sm ghost', icon: 'plus', onclick: "OMAG.connectMeasure()" })
          + OMAG.btn(T('سجل الظهور', 'As-run log'), { v: 'sm ghost', onclick: "OMAG.go('asrun')" })
          + '</div>' })
        + OMAG.card({ title: T('التزامات الحملة', 'Campaign commitments'), body: '<div class="list">'
          + '<div class="li">' + T('ظهور مخطط', 'Planned appearances') + '<b class="lr lat">' + OMAG.n(planned) + '</b></div>'
          + '<div class="li">' + T('ظهور مسجّل', 'Recorded appearances') + '<b class="lr lat">' + OMAG.n(recCount) + '</b></div>'
          + '<div class="li">' + T('نسبة التنفيذ', 'Execution') + '<span class="lr"><div class="meter" style="width:110px"><i style="width:82%"></i></div><b class="lat">82%</b></span></div>'
          + '<div class="li">' + T('ظهور متحقق', 'Verified appearances') + '<b class="lr lat">' + OMAG.n(done) + '</b></div>'
          + '<div class="li">' + T('غير متحقق', 'Unverified') + '<b class="lr lat">' + OMAG.n(recCount - arOk.length) + '</b></div>'
          + '</div>' })
        + '</div>';
    }
  };

  /* ================= 16 · reports ================= */
  OMAG.rep = { sponsor: 'SP-041', period: 'all', fmt: 'pdf' };
  OMAG.repSet = function (k, v) { OMAG.rep[k] = v; OMAG.render(); };

  /* OMAG.printReport و OMAG.prepPrint في js/actions.js — بيخفي شل التطبيق
     ويطبع معاينة التقرير بس على A4، وبيسمّي الملف باسم التقرير. */

  OMAG.screens.reports = {
    title: { ar: 'تقارير الرعاة', en: 'Sponsor reports' },
    crumb: { ar: 'الرعاية / التقارير', en: 'Sponsorship / Reports' },
    sub: { ar: 'تقرير تنفيذ للراعي: الظهور المتحقق، الالتزامات، والقسم الإجباري للقياس.', en: 'A sponsor execution report: verified exposure, obligations, and the mandatory measurement section.' },
    render: function () {
      var S = OMAG.store, spId = OMAG.rep.sponsor;
      var sp = S.getById('sponsors', spId);
      var rows = S.get('asRun').filter(function (r) { return r.sponsorId === spId; });
      var ok = rows.filter(function (r) { return r.verified; });
      var secs = ok.reduce(function (a, r) { return a + (r.duration || 0); }, 0);
      var obs = S.get('obligations').filter(function (o) { return o.sponsor === spId; });
      var measure = S.meta('measurement') || { state: 'none' };
      var periodLbl = OMAG.rep.period === 'all' ? T('الموسم 2026/27', 'Season 2026/27') : T('نوفمبر 2026', 'November 2026');
      var pFrom = OMAG.rep.period === 'all' ? '2026-09-01' : '2026-11-01';
      var pTo = OMAG.rep.period === 'all' ? '2027-06-30' : '2026-11-30';

      var builder = '<div class="col gap12">'
        + '<label class="field"><span class="field-l">' + T('الراعي', 'Sponsor') + '</span><select onchange="OMAG.repSet(\'sponsor\',this.value)">'
        + S.get('sponsors').slice(0, 8).map(function (x) { return '<option value="' + x.id + '"' + (spId === x.id ? ' selected' : '') + '>' + OMAG.L(x.name) + '</option>'; }).join('')
        + '</select></label>'
        + '<label class="field"><span class="field-l">' + T('الفترة', 'Period') + '</span><select onchange="OMAG.repSet(\'period\',this.value)">'
        + '<option value="all"' + (OMAG.rep.period === 'all' ? ' selected' : '') + '>' + T('الموسم 2026/27', 'Season 2026/27') + '</option>'
        + '<option value="nov"' + (OMAG.rep.period === 'nov' ? ' selected' : '') + '>' + T('نوفمبر 2026', 'November 2026') + '</option>'
        + '</select></label>'
        + '<div><span class="field-l" style="margin-bottom:6px">' + T('الأقسام', 'Sections') + '</span>'
        + '<label class="check on"><span class="box">' + OMAG.I('check') + '</span><span>' + T('ملخص تنفيذي', 'Executive summary') + '</span></label>'
        + '<label class="check on"><span class="box">' + OMAG.I('check') + '</span><span>' + T('جدول الظهور في البث', 'As-run table') + '</span></label>'
        + '<label class="check on"><span class="box">' + OMAG.I('check') + '</span><span>' + T('التزامات العقد', 'Contract obligations') + '</span></label>'
        + '<label class="check on" title="' + T('قسم إجباري', 'Mandatory section') + '"><span class="box">' + OMAG.I('lock') + '</span><span>' + T('القياس والجمهور', 'Measurement & audience') + ' <span class="badge b-warn">' + T('إجباري', 'mandatory') + '</span></span></label>'
        + '</div>'
        + '<div class="strip">' + OMAG.I('audit') + '<span>' + T('قسم القياس بيتطبع في كل تقرير، ولو مفيش قياس مكتوب «لا توجد بيانات قياس» — مش بيتشال ولا بيتعمّر برقم.', 'The measurement section prints in every report; with no provider it states "no measurement data" — it is never removed or filled with a number.') + '</span></div>'
        + '<div class="row gap8 wrap">'
        + OMAG.btn(T('تصدير جدول الظهور CSV', 'Export as-run CSV'), { v: 'ghost', icon: 'down', onclick: 'OMAG.exportAsRun()' })
        + OMAG.btn(T('طباعة / PDF', 'Print / PDF'), { v: 'primary', icon: 'doc', onclick: 'OMAG.printReport()' })
        + '</div></div>';

      var arTable = OMAG.tbl([
        { t: '#' }, { t: T('التاريخ', 'Date') }, { t: T('الموضع', 'Placement') }, { t: T('المادة', 'Asset') }, { t: T('المدة', 'Duration') }, { t: T('الحالة', 'State') }
      ], ok.slice(0, 8).map(function (r) {
        return '<tr><td class="lat">' + r.id + '</td><td class="lat">' + (r.enteredAt || '').slice(0, 10) + '</td>'
          + '<td>' + OMAG.plName(r.position) + '</td><td>' + (function () { var a = S.getById('assets', r.assetId); return a ? OMAG.L(a.name) : '—'; })() + '</td>'
          + '<td class="lat">' + OMAG.dur(r.duration) + '</td><td>' + OMAG.badge('approved') + '</td></tr>';
      }));

      var oblRows = obs.map(function (o) {
        var st = OMAG.obStat(o);
        return '<tr><td>' + OMAG.plName(o.placement) + '</td><td class="lat">' + OMAG.n(st.target) + '</td><td class="lat">' + OMAG.n(st.got) + '</td><td>' + OMAG.obBadge(st.state) + '</td></tr>';
      });

      var preview = '<div class="mini-page" style="width:100%;max-width:520px">'
        + '<div class="mp-hd"><span>OM AGARM SPORTS</span><span>' + T('تقرير تنفيذ راعي', 'Sponsor execution report') + '</span></div>'
        + '<div style="font-weight:700;font-size:12px">' + (sp ? OMAG.L(sp.name) : '—') + ' — ' + periodLbl + '</div>'
        + '<div class="note" style="margin:6px 0 10px">' + T('كل الأرقام دي من سجل الظهور المتحقق، ومفيش رقم تقديري في التقرير.', 'Every number here comes from verified as-run rows; no estimate appears in the report.') + '</div>'
        + '<div class="row gap16" style="margin-bottom:10px"><div><div class="kpi-l">' + T('ظهور متحقق', 'Verified appearances') + '</div><div class="big-num">' + OMAG.n(ok.length) + '</div></div>'
        + '<div><div class="kpi-l">' + T('إجمالي المدة', 'Total duration') + '</div><div class="big-num">' + Math.floor(secs / 60) + ':' + ('0' + (secs % 60)).slice(-2) + '</div></div>'
        + '<div><div class="kpi-l">' + T('غير متحقق (مستبعد)', 'Unverified (excluded)') + '</div><div class="big-num" style="color:var(--warn)">' + OMAG.n(rows.length - ok.length) + '</div></div></div>'
        + '<div class="card-ttl" style="font-size:11px;margin:8px 0 4px">' + T('جدول الظهور في البث', 'As-run table') + '</div>'
        + '<div style="transform:scale(.92);transform-origin:top right">' + arTable + '</div>'
        + '<div class="card-ttl" style="font-size:11px;margin:10px 0 4px">' + T('التزامات العقد', 'Contract obligations') + '</div>'
        + (oblRows.length ? OMAG.tbl([{ t: T('الموضع', 'Placement') }, { t: T('المستهدف', 'Target') }, { t: T('المتحقق', 'Verified') }, { t: T('الحالة', 'State') }], oblRows) : '<div class="note">' + T('مفيش التزامات', 'No obligations') + '</div>')
        + '<div class="card-ttl" style="font-size:11px;margin:10px 0 4px">' + T('القياس والجمهور', 'Measurement & audience') + '</div>'
        + '<div style="margin-bottom:8px">' + OMAG.measureSlot({ sponsorId: spId, from: pFrom, to: pTo }) + '</div>'
        + '<div style="margin-top:auto;font-size:7px;color:var(--ink-3)">' + T('بيانات عينة — مش أرقام إنتاج', 'Sample data — not production figures') + '</div></div>';

      return '<div class="page-hd"><div><h2>' + T('تقارير الرعاة', 'Sponsor reports') + '</h2><p>' + T('تقرير تنفيذ جاهز للإرسال: الظهور، الالتزامات، والقياس.', 'An execution report ready to send: exposure, obligations, measurement.') + '</p></div></div>'
        + '<div class="split-l"><div class="col gap16">'
        + OMAG.card({ title: T('إعداد التقرير', 'Report builder'), body: builder })
        + '</div><div class="col gap16">'
        + OMAG.card({ title: T('معاينة التقرير', 'Report preview'), sub: T('نفس اللي هيتطبع', 'exactly what prints'), cls: 'print-target', body: preview })
        + OMAG.card({ title: T('تقارير مولّدة', 'Generated reports'), body: '<div class="list">'
          + [[T('تقرير نوفمبر 2026 — نايل تيليكوم', 'November 2026 — Nile Telecom'), 'PDF · 1.2 MB'], [T('تقرير الربع الرابع 2026 — أوريكس', 'Q4 2026 — Oryx Motors'), 'PDF · 1.6 MB'], [T('تقرير الموسم 2025/26 — دلتا', 'Season 2025/26 — Delta Water'), 'PDF · 2.1 MB']].map(function (r) {
            return '<div class="report-row"><span class="report-doc">' + OMAG.I('doc') + '</span><div class="grow"><b style="font-weight:600">' + r[0] + '</b><div class="note">' + r[1] + '</div></div>'
              + OMAG.btn(T('فتح', 'Open'), { v: 'sm ghost', onclick: "OMAG.toast(OMAG.T('الفتح محاكاة','Opening is simulated'),'warn')" }) + '</div>';
          }).join('') + '</div>' })
        + '</div></div>';
    }
  };

  OMAG.screens.assets = {
    title: { ar: 'مكتبة أصول الرعاة', en: 'Sponsor assets library' },
    crumb: { ar: 'الرعاية / الأصول', en: 'Sponsorship / Assets' },
    sub: { ar: 'كل أصل بحالته. غير المعتمد مقفول للبث — ومفيش طريقة يعدّي.', en: 'Every asset with its state. Unapproved assets are locked for broadcast — with no bypass.' },
    render: function () {
      var f = OMAG.assetFilter;
      var list = D.assets.filter(function (a) { return f === 'all' || a.state === f; });
      var counts = { all: D.assets.length, approved: 0, pending: 0, rejected: 0, expired: 0 };
      D.assets.forEach(function (a) { counts[a.state]++; });
      return '<div class="page-hd"><div><h2>' + T('مكتبة أصول الرعاة', 'Sponsor assets library') + '</h2><p>' + T('9 أصول — 5 معتمدة، 2 بانتظار، 1 مرفوض، 1 منتهي.', '9 assets — 5 approved, 2 pending, 1 rejected, 1 expired.') + '</p></div>'
        + '<div class="row gap8">' + OMAG.btn(T('ارفع أصل', 'Upload asset'), { v: 'primary', icon: 'plus', onclick: "OMAG.toast(OMAG.T('الرفع محاكاة — مفيش تخزين ملفات','Upload is simulated — no file storage'),'warn')" }) + '</div></div>'
        + '<div class="strip live">' + OMAG.I('lock') + '<span><b>' + T('قاعدة البث:', 'Broadcast rule:') + '</b> ' + T('أي أصل مش «معتمد» بيظهر مقفول في غرفة التحكم، وزر البث بيتقفل.', 'Any asset not marked Approved shows locked in the control room and its broadcast button is disabled.') + '</span></div>'
        + OMAG.chips([{ k: 'all', t: T('الكل', 'All'), c: counts.all }, { k: 'approved', t: T('معتمد', 'Approved'), c: counts.approved }, { k: 'pending', t: T('بانتظار', 'Pending'), c: counts.pending }, { k: 'rejected', t: T('مرفوض', 'Rejected'), c: counts.rejected }, { k: 'expired', t: T('منتهي', 'Expired'), c: counts.expired }], f, 'OMAG.setAssetFilter')
        + '<div class="asset-grid">' + list.map(function (a) { return OMAG.assetCard(a, false); }).join('') + '</div>';
    }
  };
})();
