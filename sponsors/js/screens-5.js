/* ============================================================
   screens-5.js — سجل الظهور في البث، الالتزامات التعاقدية، ربط الراعي
   كل الأرقام هنا محسوبة من الستور المشترك. مفيش رقم مكتوب بالإيد.
   ============================================================ */
window.OMAG = window.OMAG || {};
(function () {
  var T = function (a, e) { return OMAG.T(a, e); };
  function S() { return OMAG.store; }
  OMAG.TODAY = '2026-12-07';

  /* ---------- helpers ---------- */
  function dnum(s) { return new Date(s + 'T00:00:00Z').getTime() / 86400000; }
  function elapsed(from, to) {
    var a = dnum(from), b = dnum(to), n = dnum(OMAG.TODAY);
    if (!(b > a)) return 1;
    return Math.max(0, Math.min(1, (n - a) / (b - a)));
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dur(s) {
    if (s == null || s === 0) return T('ثابت', 'Static');
    var m = Math.floor(s / 60);
    return m ? m + ':' + pad(s % 60) : s + ' ' + T('ث', 's');
  }
  function spName(id) { var s = S().getById('sponsors', id); return s ? OMAG.L(s.name) : id; }
  function plName(id) {
    var a = OMAG.data.placements;
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return OMAG.L(a[i].name);
    return id;
  }
  function asName(id) { var a = S().getById('assets', id); return a ? OMAG.L(a.name) : (id || '—'); }
  function asState(id) { var a = S().getById('assets', id); return a ? a.state : null; }
  function matchText(r) {
    var m = S().matchById(r.matchId);
    if (m) return { t: S().matchLabel(m), live: true };
    var s = r.matchSnapshot || {};
    return { t: OMAG.ls(s.label) || r.matchId || '—', live: false, sub: (s.round || '') + (OMAG.ls(s.venue) ? ' · ' + OMAG.ls(s.venue) : '') };
  }
  OMAG.dur = dur;
  var OPS = { 'مشغّل 1': 'Operator 1', 'مشغّل 2': 'Operator 2', 'مشغّل 3': 'Operator 3', 'النظام': 'System', 'إدخال يدوي': 'Manual entry' };
  var EVS = { 'تسجيل تشغيل': 'Playout recording', 'لقطة شاشة': 'Screenshot', 'شهادة مشرف البث': 'Supervisor sign-off', 'سجل النشر': 'Publish log' };
  function opName(v) { return (OMAG.state.lang === 'en') ? (OPS[v] || v) : v; }
  function evName(v) {
    if (!v) return '—';
    if (OMAG.state.lang !== 'en') return v;
    var parts = String(v).split(' · ');
    return (EVS[parts[0]] || parts[0]) + (parts[1] ? ' · ' + parts[1] : '');
  }
  function verifier(v) { return (OMAG.state.lang === 'en') ? 'Mohamed ElSherif' : v; }

  OMAG.spName = spName;
  OMAG.plName = plName;

  /* ---------- حساب التزام ---------- */
  function rowsOf(ob, onlyVerified) {
    return S().get('asRun').filter(function (r) {
      if (r.sponsorId !== ob.sponsor || r.position !== ob.placement) return false;
      return onlyVerified ? !!r.verified : true;
    });
  }
  OMAG.obStat = function (ob) {
    var all = rowsOf(ob, false), ok = rowsOf(ob, true);
    var secs = ok.reduce(function (a, r) { return a + (r.duration || 0); }, 0);
    var got = ob.kind === 'seconds' ? secs : ok.length;
    var target = ob.target || 0;
    var pct = target ? Math.min(1, got / target) : 0;
    var contract = S().getById('contracts', ob.contract);
    var exp = elapsed(ob.from, ob.to);
    var state;
    if (contract && contract.status === 'pending') state = 'pending';
    else if (target > 0 && got >= target) state = 'done';
    else if (contract && contract.status === 'ended') state = 'short';
    else if (pct + 0.05 >= exp) state = 'ontrack';
    else if (pct + 0.25 >= exp) state = 'late';
    else state = 'risk';
    return { got: got, target: target, pct: pct, expected: exp, pending: all.length - ok.length,
      count: ok.length, secs: secs, state: state, contract: contract };
  };
  var OBST = {
    done: ['b-ok', { ar: 'مكتمل', en: 'Complete' }],
    ontrack: ['b-gate', { ar: 'على المسار', en: 'On track' }],
    late: ['b-warn', { ar: 'متأخر', en: 'Behind' }],
    risk: ['b-live', { ar: 'معرض للخطر', en: 'At risk' }],
    short: ['b-live', { ar: 'ناقص عند انتهاء العقد', en: 'Short at contract end' }],
    pending: ['b-mute', { ar: 'معلّق — العقد مش سارٍ', en: 'On hold — contract not active' }]
  };
  OMAG.obBadge = function (st) {
    var m = OBST[st] || OBST.late;
    return '<span class="badge ' + m[0] + '">' + OMAG.L(m[1]) + '</span>';
  };

  /* ============================================================
     22 · سجل الظهور في البث
     ============================================================ */
  OMAG.ar = { sponsor: 'all', placement: 'all', state: 'all', q: '' };
  OMAG.arSet = function (k, v) { OMAG.ar[k] = v; OMAG.render(); };

  function arRows() {
    var f = OMAG.ar, q = (f.q || '').trim().toLowerCase();
    return S().get('asRun').filter(function (r) {
      if (f.sponsor !== 'all' && r.sponsorId !== f.sponsor) return false;
      if (f.placement !== 'all' && r.position !== f.placement) return false;
      if (f.state === 'verified' && !r.verified) return false;
      if (f.state === 'unverified' && r.verified) return false;
      if (f.state === 'orphan' && S().matchById(r.matchId)) return false;
      if (q) {
        var hay = [r.id, spName(r.sponsorId), plName(r.position), OMAG.ls((r.matchSnapshot || {}).label), OMAG.ls((r.matchSnapshot || {}).labelEn), r.operator || ''].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) { return (b.enteredAt || '').localeCompare(a.enteredAt || ''); });
  }
  OMAG.arRows = arRows;

  OMAG.verifyAsRun = function (id) {
    var r = S().getById('asRun', id);
    if (!r) return;
    var mt = matchText(r);
    var ev = [T('تسجيل تشغيل', 'Playout recording'), T('لقطة شاشة', 'Screenshot'), T('شهادة مشرف البث', 'Supervisor sign-off')];
    OMAG.modal({
      title: T('تحقق من ظهور', 'Verify an appearance'),
      sub: r.id + ' · ' + spName(r.sponsorId),
      body: '<div class="list" style="margin-bottom:12px">'
        + '<div class="li">' + T('المباراة', 'Match') + '<span class="lr">' + mt.t + '</span></div>'
        + '<div class="li">' + T('الموضع', 'Placement') + '<span class="lr">' + plName(r.position) + '</span></div>'
        + '<div class="li">' + T('المادة', 'Asset') + '<span class="lr">' + asName(r.assetId) + '</span></div>'
        + '<div class="li">' + T('المدة', 'Duration') + '<span class="lr lat">' + dur(r.duration) + '</span></div>'
        + '</div>'
        + '<label class="field"><span class="field-l">' + T('نوع الدليل', 'Evidence type') + '</span><select id="ar-ev">'
        + ev.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label>'
        + '<label class="field" style="margin-top:10px"><span class="field-l">' + T('ملاحظة (اختياري)', 'Note (optional)') + '</span><input id="ar-note" placeholder="' + T('رقم اللقطة أو اسم المشرف', 'Screenshot number or supervisor') + '"></label>'
        + '<div class="strip" style="margin-top:14px">' + OMAG.I('check') + '<span>' + T('التحقق بيرفع السطر من «مسجّل» لـ«متحقق»، وبعدها بيتحسب على التزام العقد. من غير تحقق مش بيتحسب.', 'Verifying moves the row from recorded to verified; only then does it count toward the contract obligation.') + '</span></div>',
      actions: [{ label: T('إلغاء', 'Cancel'), v: 'ghost' }, { label: T('تأكيد التحقق', 'Confirm verification'), v: 'primary', onclick: "OMAG.doVerify('" + id + "')" }]
    });
  };
  OMAG.doVerify = function (id) {
    var r = S().getById('asRun', id);
    if (!r) return;
    var ev = (document.getElementById('ar-ev') || {}).value || T('تسجيل تشغيل', 'Playout recording');
    var note = (document.getElementById('ar-note') || {}).value || '';
    r.verified = true; r.verifiedBy = (OMAG.state.lang === 'en') ? 'Mohamed ElSherif' : 'محمد الشريف'; r.verifiedAt = OMAG.TODAY;
    r.evidence = ev + (note ? ' · ' + note : '');
    S().upsert('asRun', r);
    OMAG.closeModal(); OMAG.render();
    OMAG.toast(T('اتحقق الظهور — بقى بيتحسب على الالتزام', 'Appearance verified — it now counts toward the obligation'));
  };
  OMAG.unverify = function (id) {
    var r = S().getById('asRun', id);
    if (!r) return;
    r.verified = false; r.verifiedBy = null; r.verifiedAt = null; r.evidence = null;
    S().upsert('asRun', r);
    OMAG.closeModal(); OMAG.render();
    OMAG.toast(T('اتشال التحقق — السطر رجع «مسجّل» ومش بيتحسب', 'Verification removed — the row is recorded only and no longer counts'), 'warn');
  };

  OMAG.logAsRun = function () {
    var matches = S().get('matches');
    var sps = S().get('sponsors').filter(function (s) { return s.status === 'active'; });
    var pls = OMAG.data.placements;
    var assets = S().get('assets').filter(function (a) { return a.state === 'approved'; });
    OMAG.modal({
      title: T('تسجيل ظهور يدوي', 'Log an appearance manually'),
      sub: T('للمواد اللي اتبثت من بره غرفة التحكم', 'For material aired outside the control room'),
      wide: true,
      body: '<div class="form-grid">'
        + '<label class="field"><span class="field-l">' + T('الراعي', 'Sponsor') + '</span><select id="ar-sp">'
        + sps.map(function (s) { return '<option value="' + s.id + '">' + OMAG.L(s.name) + '</option>'; }).join('') + '</select></label>'
        + '<label class="field"><span class="field-l">' + T('الموضع', 'Placement') + '</span><select id="ar-pl">'
        + pls.map(function (p) { return '<option value="' + p.id + '">' + OMAG.L(p.name) + '</option>'; }).join('') + '</select></label>'
        + '<label class="field"><span class="field-l">' + T('المباراة', 'Match') + '</span><select id="ar-m">'
        + (matches.length
          ? matches.map(function (m) { return '<option value="' + m.id + '">' + S().matchLabel(m) + '</option>'; }).join('')
          : '<option value="">' + T('بدون مباراة — الستور المشترك مش متصل', 'No match — shared store not connected') + '</option>')
        + '</select></label>'
        + '<label class="field"><span class="field-l">' + T('المادة المعتمدة', 'Approved asset') + '</span><select id="ar-a">'
        + assets.map(function (a) { return '<option value="' + a.id + '">' + OMAG.L(a.name) + ' · ' + spName(a.sponsor) + '</option>'; }).join('') + '</select></label>'
        + '<label class="field"><span class="field-l">' + T('المدة بالثواني', 'Duration (seconds)') + '</span><input id="ar-d" type="number" value="10" min="0" dir="ltr"></label>'
        + '</div>'
        + '<div class="strip warn" style="margin-top:12px">' + OMAG.I('warn') + '<span>' + T('السطر بيتسجل «غير متحقق» — لازم حد يتحقق منه قبل ما يتحسب على العقد.', 'The row is logged as unverified — someone must verify it before it counts toward the contract.') + '</span></div>',
      actions: [{ label: T('إلغاء', 'Cancel'), v: 'ghost' }, { label: T('سجّل الظهور', 'Log appearance'), v: 'primary', onclick: 'OMAG.saveAsRun()' }]
    });
  };
  OMAG.saveAsRun = function () {
    var sp = (document.getElementById('ar-sp') || {}).value;
    var pl = (document.getElementById('ar-pl') || {}).value;
    var mid = (document.getElementById('ar-m') || {}).value;
    var aid = (document.getElementById('ar-a') || {}).value;
    var d = parseInt((document.getElementById('ar-d') || {}).value, 10) || 0;
    if (!sp || !pl) { OMAG.toast(T('اختار الراعي والموضع', 'Pick a sponsor and a placement'), 'warn'); return; }
    var n = S().get('asRun').length + 1;
    var m = mid ? S().matchById(mid) : null;
    S().upsert('asRun', {
      id: 'AR-' + ('000' + n).slice(-4), matchId: mid || null,
      matchSnapshot: m ? { label: S().matchLabel(m), venue: m.venue || '', round: '', date: OMAG.TODAY } : null,
      position: pl, assetId: aid || null, sponsorId: sp,
      enteredAt: OMAG.TODAY + 'T' + pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()) + ':00',
      exitedAt: null, duration: d, operator: T('إدخال يدوي', 'Manual entry'),
      verified: false, verifiedBy: null, verifiedAt: null, evidence: null
    });
    OMAG.closeModal(); OMAG.render();
    OMAG.toast(T('اتسجل ظهور غير متحقق — اتحقق منه من الجدول', 'Logged as unverified — verify it from the table'));
  };

  OMAG.exportAsRun = function () {
    var rows = arRows();
    var head = ['id', 'date', 'time', 'match', 'venue', 'placement', 'sponsor', 'asset', 'duration_s', 'operator', 'verified', 'evidence'];
    var lines = [head.join(',')];
    rows.forEach(function (r) {
      var mt = matchText(r), s = r.matchSnapshot || {};
      lines.push([r.id, (r.enteredAt || '').slice(0, 10), (r.enteredAt || '').slice(11, 19),
        '"' + mt.t.replace(/"/g, '""') + '"', '"' + OMAG.ls(s.venue).replace(/"/g, '""') + '"',
        '"' + plName(r.position) + '"', '"' + spName(r.sponsorId) + '"', '"' + asName(r.assetId) + '"',
        r.duration || 0, '"' + (r.operator || '') + '"', r.verified ? 'yes' : 'no', '"' + (r.evidence || '') + '"'].join(','));
    });
    try {
      var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'as-run-' + OMAG.TODAY + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      OMAG.toast(T('اتصدّر ' + rows.length + ' سطر CSV', 'Exported ' + rows.length + ' rows to CSV'));
    } catch (e) { OMAG.toast(T('التصدير مش متاح في المتصفح ده', 'Export is not available in this browser'), 'warn'); }
  };

  OMAG.ana = { sponsor: 'SP-041' };
  OMAG.anaSet = function (id) { OMAG.ana.sponsor = id; OMAG.render(); };
  OMAG.connectMeasure = function () {
    OMAG.modal({
      title: T('ربط مزوّد قياس', 'Connect a measurement provider'),
      sub: T('مشروع تجريبي — مفيش مزوّد مربوط', 'Prototype — no provider connected'),
      body: '<div class="strip warn">' + OMAG.I('warn') + '<span>' + T('أرقام المشاهدة بتيجي من مزوّد قياس معتمد بعقد. العقد جاهز في الكود (js/measure.js) والنموذج مش مربوط بأي مزوّد، فالخانة بتقول «لا توجد بيانات قياس» بدل أي رقم تقديري.', 'Viewer numbers come from an approved measurement provider under contract. The contract is ready in code (js/measure.js) and this prototype is not connected to any provider, so the slot says "no measurement data" instead of any estimate.') + '</span></div>'
        + '<div class="list" style="margin-top:12px">'
        + '<div class="li">' + T('الحالة الحالية', 'Current state') + '<span class="lr"><span class="badge b-warn">' + T('غير متصل', 'not connected') + '</span></span></div>'
        + '<div class="li">' + T('طريقة الربط', 'How to connect') + '<span class="lr lat">OMAG.measure.attach(provider)</span></div>'
        + '<div class="li">' + T('الإصدار', 'Version') + '<span class="lr lat">' + OMAG.measure.VERSION + '</span></div>'
        + '</div>'
        + '<div class="card-ttl" style="font-size:11px;margin:12px 0 4px">' + T('شكل البيانات المطلوب من المزوّد', 'The shape the provider must return') + '</div>'
        + OMAG.tbl([{ t: 'field' }, { t: 'type' }, { t: T('إجباري', 'required') }, { t: T('الوصف', 'description') }], OMAG.measureContractRows()),
      actions: [{ label: T('قفل', 'Close'), v: 'primary' }]
    });
  };

  OMAG.screens.asrun = {
    title: { ar: 'سجل الظهور في البث', en: 'Broadcast as-run log' },
    crumb: { ar: 'الظهور / سجل البث', en: 'Airing / As-run log' },
    sub: { ar: 'كل سطر = مادة على الهواء فعلًا. ده المصدر الوحيد لعدّ الظهور.', en: 'Every row is material that actually aired. This is the only source for counting exposure.' },
    render: function () {
      var f = OMAG.ar, rows = arRows();
      var verified = rows.filter(function (r) { return r.verified; }).length;
      var unverified = rows.length - verified;
      var secs = rows.reduce(function (a, r) { return a + (r.duration || 0); }, 0);
      var orphan = rows.filter(function (r) { return !S().matchById(r.matchId); }).length;

      var kpis = '<div class="g g-4" style="margin-bottom:14px">'
        + OMAG.kpi({ label: T('ظهور مسجّل', 'Recorded appearances'), value: OMAG.n(rows.length), delta: T('في الفلتر الحالي', 'in current filter') })
        + OMAG.kpi({ label: T('متحقق', 'Verified'), value: OMAG.n(verified), delta: T('بيتحسب على العقد', 'counts toward contract') })
        + OMAG.kpi({ label: T('غير متحقق', 'Unverified'), value: OMAG.n(unverified), delta: T('مش بيتحسب', 'does not count') })
        + OMAG.kpi({ label: T('إجمالي المدة', 'Total duration'), value: Math.floor(secs / 60) + ':' + pad(secs % 60), delta: T('دقائق:ثواني', 'min:sec') })
        + '</div>';

      var sps = S().get('sponsors');
      var pls = OMAG.data.placements;
      var toolbar = '<div class="dir-toolbar">'
        + '<div class="search-box">' + OMAG.I('search') + '<input type="search" placeholder="' + T('ابحث بكود السطر أو المباراة أو المشغّل', 'Search row id, match or operator') + '" value="' + f.q + '" oninput="OMAG.arSet(\'q\',this.value)" aria-label="' + T('بحث', 'Search') + '"></div>'
        + '<select class="select-box" onchange="OMAG.arSet(\'sponsor\',this.value)" aria-label="' + T('الراعي', 'Sponsor') + '">'
        + '<option value="all">' + T('كل الرعاة', 'All sponsors') + '</option>'
        + sps.map(function (s) { return '<option value="' + s.id + '"' + (f.sponsor === s.id ? ' selected' : '') + '>' + OMAG.L(s.name) + '</option>'; }).join('')
        + '</select>'
        + '<select class="select-box" onchange="OMAG.arSet(\'placement\',this.value)" aria-label="' + T('الموضع', 'Placement') + '">'
        + '<option value="all">' + T('كل المواضع', 'All placements') + '</option>'
        + pls.map(function (p) { return '<option value="' + p.id + '"' + (f.placement === p.id ? ' selected' : '') + '>' + OMAG.L(p.name) + '</option>'; }).join('')
        + '</select>'
        + OMAG.chips([
          { k: 'all', t: T('الكل', 'All'), c: rows.length },
          { k: 'verified', t: T('متحقق', 'Verified'), c: verified },
          { k: 'unverified', t: T('غير متحقق', 'Unverified'), c: unverified },
          { k: 'orphan', t: T('مرجع غير مربوط', 'Unlinked ref'), c: orphan }
        ], f.state, 'OMAG.arSet_state')
        + OMAG.btn(T('تسجيل ظهور', 'Log appearance'), { v: 'primary', icon: 'plus', onclick: 'OMAG.logAsRun()' })
        + OMAG.btn(T('تصدير CSV', 'Export CSV'), { v: 'ghost', icon: 'down', onclick: 'OMAG.exportAsRun()' })
        + '</div>';

      var body;
      if (!rows.length) body = '<div class="state-box"><div class="state-ic">' + OMAG.I('cast') + '</div><h3>' + T('مفيش سطور في الفلتر ده', 'No rows in this filter') + '</h3><p>' + T('غيّر الفلتر أو سجّل ظهور جديد.', 'Change the filter or log a new appearance.') + '</p></div>';
      else {
        var trs = rows.map(function (r) {
          var mt = matchText(r);
          var st = asState(r.assetId);
          return '<tr>'
            + '<td class="lat"><span class="nm" style="font-size:11.5px">' + r.id + '</span></td>'
            + '<td class="lat">' + (r.enteredAt || '').replace('T', ' ') + '</td>'
            + '<td><div class="cell-main"><div><span class="nm" style="font-weight:600">' + mt.t + '</span>'
            + '<span class="sc">' + (mt.live ? T('مربوط بالستور', 'linked to store') : T('لقطة نصية وقت البث', 'text snapshot at air time')) + '</span></div></div></td>'
            + '<td>' + plName(r.position) + '</td>'
            + '<td>' + asName(r.assetId) + (st === 'expired' ? ' <span class="badge b-live">' + T('منتهي', 'expired') + '</span>' : '') + '</td>'
            + '<td>' + spName(r.sponsorId) + '</td>'
            + '<td class="n lat">' + dur(r.duration) + '</td>'
            + '<td>' + opName(r.operator || '—') + '</td>'
            + '<td>' + (r.verified ? OMAG.badge('approved') : '<span class="badge b-warn">' + T('مسجّل', 'Recorded') + '</span>') + '</td>'
            + '<td class="act">' + (r.verified
              ? '<button type="button" class="btn sm ghost" onclick="OMAG.unverify(\'' + r.id + '\')">' + T('إلغاء التحقق', 'Unverify') + '</button>'
              : '<button type="button" class="btn sm" onclick="OMAG.verifyAsRun(\'' + r.id + '\')">' + T('تحقق', 'Verify') + '</button>') + '</td>'
            + '</tr>';
        });
        body = OMAG.tbl([
          { t: '#' }, { t: T('الوقت', 'Time') }, { t: T('المباراة', 'Match') }, { t: T('الموضع', 'Placement') },
          { t: T('المادة', 'Asset') }, { t: T('الراعي', 'Sponsor') }, { t: T('المدة', 'Duration') },
          { t: T('المشغّل', 'Operator') }, { t: T('الحالة', 'State') }, { t: '', cls: 'act' }
        ], trs);
      }

      var storeNote = S().hasMatches() ? '' :
        '<div class="strip warn">' + OMAG.I('warn') + '<span>' + T('الستور المشترك لسه مش متصل، فمفيش مباريات في الكيانات. السطور دي محتفظة بلقطة نصية للمباراة وقت البث — أول ما الستور يوصل، عمود المباراة بيتحول للكيانات تلقائيًا.', 'The shared store is not connected, so there are no match entities. These rows keep a text snapshot taken at air time — once the store connects, the match column resolves to entities automatically.') + '</span></div>';

      return '<div class="page-hd"><div><h2>' + T('سجل الظهور في البث', 'Broadcast as-run log') + ' <span class="sim-tag">' + T('بيانات عينة', 'Sample data') + '</span></h2>'
        + '<p>' + T('سطر لكل مادة ظهرت على الهواء: المباراة، الموضع، المادة، وقت الدخول والخروج، المدة، المشغّل، والدليل.', 'One row per aired asset: match, placement, asset, in/out time, duration, operator and evidence.') + '</p></div></div>'
        + storeNote
        + kpis + toolbar + body
        + '<div class="g g-2" style="margin-top:16px">'
        + OMAG.card({ title: T('قاعدة العدّ', 'Counting rule'), body: '<div class="list">'
          + '<div class="li">' + OMAG.I('check') + '<div>' + T('«مسجّل» = ظهر على الهواء فعلًا. «متحقق» = حد راجعه بدليل. الالتزام بيتحسب من «متحقق» بس.', '"Recorded" means it aired. "Verified" means a person checked it with evidence. Obligations count verified rows only.') + '</div></div>'
          + '<div class="li">' + OMAG.I('eye') + '<div>' + T('ده مش انطباعات مشاهدة. عدد المشاهدين بييجي من مزوّد قياس، ولو مفيش قياس مفيش رقم.', 'These are not audience impressions. Viewer numbers come from a measurement provider; with no provider there is no number.') + '</div></div>'
          + '</div>' + OMAG.btn(T('شوف التحليلات', 'Open analytics'), { v: 'sm ghost', onclick: "OMAG.go('analytics')" }) })
        + OMAG.card({ title: T('آخر سطور متحققة', 'Latest verified rows'), body: '<div class="list">'
          + (rows.filter(function (r) { return r.verified; }).slice(0, 4).map(function (r) {
            return '<div class="li"><span class="lm lat">' + (r.enteredAt || '').slice(11, 16) + '</span><div><b style="font-weight:600">' + spName(r.sponsorId) + '</b><div class="lm">' + plName(r.position) + ' · ' + dur(r.duration) + '</div></div><span class="lr">' + OMAG.badge('approved') + '</span></div>';
          }).join('') || '<div class="li">' + T('مفيش', 'None') + '</div>')
          + '</div>' })
        + '</div>';
    }
  };
  OMAG.arSet_state = function (k) { OMAG.ar.state = k; OMAG.render(); };

  /* ============================================================
     23 · الالتزامات التعاقدية
     ============================================================ */
  OMAG.ob = { contract: 'all', state: 'all' };
  OMAG.obSet = function (k, v) { OMAG.ob[k] = v; OMAG.render(); };

  function obRows() {
    var f = OMAG.ob;
    return S().get('obligations').filter(function (o) {
      if (f.contract !== 'all' && o.contract !== f.contract) return false;
      if (f.state !== 'all' && OMAG.obStat(o).state !== f.state) return false;
      return true;
    });
  }

  OMAG.obDetail = function (id) {
    var ob = S().getById('obligations', id);
    if (!ob) return;
    var st = OMAG.obStat(ob);
    var ok = rowsOf(ob, true), pend = rowsOf(ob, false).filter(function (r) { return !r.verified; });
    var line = function (r, good) {
      var mt = matchText(r);
      return '<div class="li"><span class="lm lat">' + (r.enteredAt || '').slice(0, 10) + '</span><div><b style="font-weight:600">' + mt.t + '</b><div class="lm">' + plName(r.position) + ' · ' + dur(r.duration) + '</div></div>'
        + '<span class="lr">' + (good ? OMAG.badge('approved') : '<span class="badge b-warn">' + T('مستبعد — مش متحقق', 'Excluded — unverified') + '</span>') + '</span></div>';
    };
    OMAG.modal({
      title: T('تفاصيل الالتزام', 'Obligation details'),
      sub: plName(ob.placement) + ' · ' + ob.contract,
      wide: true,
      body: '<div class="g g-3" style="margin-bottom:12px">'
        + OMAG.kpi({ label: T('المستهدف', 'Target'), value: OMAG.n(st.target) + (ob.kind === 'seconds' ? ' ' + T('ث', 's') : ''), delta: T('من العقد', 'from the contract') })
        + OMAG.kpi({ label: T('المتحقق', 'Verified'), value: OMAG.n(st.got) + (ob.kind === 'seconds' ? ' ' + T('ث', 's') : ''), delta: Math.round(st.pct * 100) + '%' })
        + OMAG.kpi({ label: T('المتوقع حتى اليوم', 'Expected by today'), value: Math.round(st.expected * 100) + '%', delta: T('من مدة العقد', 'of contract window') })
        + '</div>'
        + '<div class="strip">' + OMAG.I('audit') + '<span>' + T('الحساب: مجموع سطور سجل الظهور <b>المتحققة</b> لنفس الراعي والموضع. المتوقع = نسبة ما مضى من مدة العقد (' + ob.from + ' → ' + ob.to + ').', 'Formula: sum of <b>verified</b> as-run rows for the same sponsor and placement. Expected = share of the contract window elapsed (' + ob.from + ' → ' + ob.to + ').') + '</span></div>'
        + '<div class="card-hd" style="padding:14px 0 6px"><span class="card-ttl">' + T('سطور محتسبة', 'Counted rows') + ' <span class="card-sub">' + ok.length + '</span></span></div>'
        + '<div class="list">' + (ok.map(function (r) { return line(r, true); }).join('') || '<div class="li">' + T('مفيش سطور متحققة', 'No verified rows') + '</div>') + '</div>'
        + '<div class="card-hd" style="padding:14px 0 6px"><span class="card-ttl">' + T('سطور مستبعدة', 'Excluded rows') + ' <span class="card-sub">' + pend.length + '</span></span></div>'
        + '<div class="list">' + (pend.map(function (r) { return line(r, false); }).join('') || '<div class="li">' + T('مفيش', 'None') + '</div>') + '</div>',
      actions: [{ label: T('قفل', 'Close'), v: 'primary' }]
    });
  };

  OMAG.screens.obligations = {
    title: { ar: 'الالتزامات التعاقدية', en: 'Contract obligations' },
    crumb: { ar: 'العقود / الالتزامات', en: 'Contracts / Obligations' },
    sub: { ar: 'كل التزام إعلاني برقم مستهدف، ومتابعة تنفيذه من سجل الظهور المتحقق.', en: 'Every advertising obligation with a numeric target, tracked from verified as-run rows.' },
    render: function () {
      var all = S().get('obligations');
      var stats = all.map(function (o) { return OMAG.obStat(o); });
      var done = stats.filter(function (s) { return s.state === 'done'; }).length;
      var risk = stats.filter(function (s) { return s.state === 'risk' || s.state === 'short'; }).length;
      var late = stats.filter(function (s) { return s.state === 'late'; }).length;
      var seen = {}, totalVerified = 0;
      all.forEach(function (o) {
        rowsOf(o, true).forEach(function (r) { if (!seen[r.id]) { seen[r.id] = 1; totalVerified++; } });
      });

      var contracts = S().get('contracts');
      var toolbar = '<div class="dir-toolbar">'
        + '<select class="select-box" onchange="OMAG.obSet(\'contract\',this.value)" aria-label="' + T('العقد', 'Contract') + '">'
        + '<option value="all">' + T('كل العقود', 'All contracts') + '</option>'
        + contracts.map(function (c) { return '<option value="' + c.no + '"' + (OMAG.ob.contract === c.no ? ' selected' : '') + '>' + c.no + ' · ' + spName(c.sponsor) + '</option>'; }).join('')
        + '</select>'
        + OMAG.chips([
          { k: 'all', t: T('الكل', 'All'), c: all.length },
          { k: 'ontrack', t: T('على المسار', 'On track'), c: stats.filter(function (s) { return s.state === 'ontrack'; }).length },
          { k: 'late', t: T('متأخر', 'Behind'), c: late },
          { k: 'risk', t: T('معرض للخطر', 'At risk'), c: risk },
          { k: 'done', t: T('مكتمل', 'Complete'), c: done }
        ], OMAG.ob.state, 'OMAG.obSetState')
        + '</div>';

      var rows = obRows();
      var trs = rows.map(function (o) {
        var st = OMAG.obStat(o);
        return '<tr>'
          + '<td><div class="cell-main"><div><span class="nm" style="font-weight:600">' + plName(o.placement) + '</span>'
          + '<span class="sc">' + (o.kind === 'seconds' ? T('مدة إجمالية', 'Total duration') : T('عدد ظهور', 'Appearance count')) + ' · ' + o.id + '</span></div></div></td>'
          + '<td class="lat">' + o.contract + '</td>'
          + '<td>' + spName(o.sponsor) + '</td>'
          + '<td class="n lat">' + OMAG.n(st.target) + (o.kind === 'seconds' ? ' ' + T('ث', 's') : '') + '</td>'
          + '<td class="n lat"><b>' + OMAG.n(st.got) + '</b>' + (o.kind === 'seconds' ? ' ' + T('ث', 's') : '') + '</td>'
          + '<td class="n lat">' + OMAG.n(Math.max(0, st.target - st.got)) + '</td>'
          + '<td><div class="row gap8"><div class="meter" style="width:96px"><i style="width:' + Math.round(st.pct * 100) + '%"></i></div><span class="lat" style="font-size:11px">' + Math.round(st.pct * 100) + '%</span></div></td>'
          + '<td>' + OMAG.obBadge(st.state) + (st.pending ? ' <span class="badge b-mute">' + T('+', '+') + st.pending + ' ' + T('غير متحقق', 'unverified') + '</span>' : '') + '</td>'
          + '<td class="act"><button type="button" class="btn sm ghost" onclick="OMAG.obDetail(\'' + o.id + '\')">' + T('تفاصيل', 'Details') + '</button></td>'
          + '</tr>';
      });

      return '<div class="page-hd"><div><h2>' + T('الالتزامات التعاقدية', 'Contract obligations') + ' <span class="sim-tag">' + T('محسوبة من السجل', 'computed from the log') + '</span></h2>'
        + '<p>' + T('الالتزام بيتحقق من سجل الظهور المتحقق — مش من جدول ولا وعد.', 'An obligation is proven from verified as-run rows — not from a schedule or a promise.') + '</p></div></div>'
        + '<div class="g g-4" style="margin-bottom:14px">'
        + OMAG.kpi({ label: T('التزامات نشطة', 'Active obligations'), value: OMAG.n(all.length - done), delta: T('من ' + all.length, 'of ' + all.length) })
        + OMAG.kpi({ label: T('مكتملة', 'Complete'), value: OMAG.n(done), delta: T('وصلت المستهدف', 'hit target') })
        + OMAG.kpi({ label: T('متأخرة أو معرضة', 'Behind or at risk'), value: OMAG.n(late + risk), delta: T('محتاجة تدخل', 'needs action') })
        + OMAG.kpi({ label: T('ظهور متحقق', 'Verified appearances'), value: OMAG.n(totalVerified), delta: T('إجمالي', 'total') })
        + '</div>'
        + toolbar
        + (rows.length ? OMAG.tbl([
          { t: T('الالتزام', 'Obligation') }, { t: T('العقد', 'Contract') }, { t: T('الراعي', 'Sponsor') },
          { t: T('المستهدف', 'Target') }, { t: T('المتحقق', 'Verified') }, { t: T('المتبقي', 'Remaining') },
          { t: T('التقدم', 'Progress') }, { t: T('الحالة', 'State') }, { t: '', cls: 'act' }
        ], trs) : '<div class="state-box"><div class="state-ic">' + OMAG.I('check') + '</div><h3>' + T('مفيش التزامات في الفلتر ده', 'No obligations in this filter') + '</h3></div>')
        + '<div class="g g-2" style="margin-top:16px">'
        + OMAG.card({ title: T('إزاي بنحسب', 'How it is computed'), body: '<div class="list">'
          + '<div class="li">' + OMAG.I('cast') + '<div>' + T('الظهور المتحقق فقط بيتحسب. السطر «المسجّل» بيظهر منفصل ومش بيرفع النسبة.', 'Only verified appearances count. Recorded-only rows are shown separately and do not raise the percentage.') + '</div></div>'
          + '<div class="li">' + OMAG.I('clock') + '<div>' + T('«متوقع حتى اليوم» = نسبة ما مضى من مدة العقد. الفرق بينها وبين المنفّذ بيحدد الحالة.', '"Expected by today" is the share of the contract window elapsed. The gap against delivered sets the state.') + '</div></div>'
          + '<div class="li">' + OMAG.I('lock') + '<div>' + T('عقد «بانتظار التوقيع» بيوقف الالتزام — مش بيتحسب متأخر.', 'A contract awaiting signature puts the obligation on hold — it is not counted as behind.') + '</div></div>'
          + '</div>' })
        + OMAG.card({ title: T('التزامات محتاجة تدخل', 'Obligations needing action'), body: '<div class="list">'
          + (rows.filter(function (o) { var s = OMAG.obStat(o).state; return s === 'risk' || s === 'late' || s === 'short'; }).slice(0, 5).map(function (o) {
            var st = OMAG.obStat(o);
            return '<div class="li">' + OMAG.I('warn') + '<div><b style="font-weight:600">' + spName(o.sponsor) + ' — ' + plName(o.placement) + '</b><div class="lm">' + st.got + '/' + st.target + ' · ' + o.contract + '</div></div><span class="lr">' + OMAG.obBadge(st.state) + '</span></div>';
          }).join('') || '<div class="li">' + T('مفيش', 'None') + '</div>')
          + '</div>' })
        + '</div>';
    }
  };
  OMAG.obSetState = function (k) { OMAG.ob.state = k; OMAG.render(); };

  /* ============================================================
     24 · ربط الراعي بدوري / فريق / مباراة
     ============================================================ */
  OMAG.lnk = { sponsor: 'SP-041' };
  OMAG.lnkSet = function (id) { OMAG.lnk.sponsor = id; OMAG.render(); };

  OMAG.openLink = function (kind) {
    var coll = kind === 'league' ? 'leagues' : kind === 'team' ? 'teams' : 'matches';
    var items = S().get(coll);
    var label = kind === 'league' ? T('دوري', 'League') : kind === 'team' ? T('فريق', 'Team') : T('مباراة', 'Match');
    var body;
    if (!items.length) {
      body = '<div class="state-box" style="min-height:150px"><div class="state-ic">' + OMAG.I('layers') + '</div>'
        + '<h3>' + T('الستور المشترك مش متصل', 'Shared store not connected') + '</h3>'
        + '<p>' + T('مجموعة «' + coll + '» فاضية. الربط بيتفتح تلقائيًا أول ما وكيل النشر يحمّل الستور — من غير أي بيانات موازية.', 'The "' + coll + '" collection is empty. Linking unlocks as soon as the publishing agent loads the store — with no parallel data.') + '</p></div>';
    } else {
      body = '<label class="field"><span class="field-l">' + T('اختار ' + label, 'Pick a ' + label) + '</span><select id="lnk-pick">'
        + items.map(function (x) { return '<option value="' + (x.id || x.no) + '">' + (kind === 'match' ? S().matchLabel(x) : (x.name ? OMAG.L(x.name) : (x.id || x.no))) + '</option>'; }).join('')
        + '</select></label>'
        + '<div class="strip" style="margin-top:12px">' + OMAG.I('audit') + '<span>' + T('الربط بيتسجل في التدقيق بالاسم والوقت.', 'The link is written to the audit trail with name and time.') + '</span></div>';
    }
    OMAG.modal({
      title: T('ربط ' + label, 'Link a ' + label),
      sub: spName(OMAG.lnk.sponsor),
      body: body,
      actions: items.length
        ? [{ label: T('إلغاء', 'Cancel'), v: 'ghost' }, { label: T('اربط', 'Link'), v: 'primary', onclick: "OMAG.doLink('" + kind + "','" + coll + "')" }]
        : [{ label: T('قفل', 'Close'), v: 'primary' }]
    });
  };
  OMAG.doLink = function (kind, coll) {
    var sp = S().getById('sponsors', OMAG.lnk.sponsor);
    var id = (document.getElementById('lnk-pick') || {}).value;
    if (!sp || !id) return;
    sp.links = sp.links || { leagues: [], teams: [], matches: [] };
    var key = kind === 'league' ? 'leagues' : kind === 'team' ? 'teams' : 'matches';
    sp.links[key] = sp.links[key] || [];
    if (sp.links[key].indexOf(id) === -1) sp.links[key].push(id);
    S().upsert('sponsors', sp);
    var nm = OMAG.linkName(key, id) || id;
    OMAG.audit({ ar: 'ربط ' + spName(sp.id) + ' بـ«' + nm + '» (' + kind + ' ' + id + ')', en: 'Linked ' + spName(sp.id) + ' to "' + nm + '" (' + kind + ' ' + id + ')' }, { ref: sp.id, tag: 'sponsor' });
    OMAG.closeModal(); OMAG.render();
    OMAG.toast(T('اتربط وسُجل في التدقيق', 'Linked and written to the audit trail'));
  };
  OMAG.unlink = function (kind, id) {
    var sp = S().getById('sponsors', OMAG.lnk.sponsor);
    if (!sp || !sp.links) return;
    var key = kind === 'league' ? 'leagues' : kind === 'team' ? 'teams' : 'matches';
    var a = sp.links[key] || [];
    var i = a.indexOf(id);
    if (i > -1) a.splice(i, 1);
    S().upsert('sponsors', sp);
    var nm = OMAG.linkName(key, id) || id;
    OMAG.audit({ ar: 'شال ربط ' + spName(sp.id) + ' بـ«' + nm + '»', en: 'Removed the link between ' + spName(sp.id) + ' and "' + nm + '"' }, { ref: sp.id, tag: 'sponsor' });
    OMAG.render();
    OMAG.toast(T('اتشال الربط', 'Link removed'), 'warn');
  };

  OMAG.screens.linking = {
    title: { ar: 'ربط الراعي', en: 'Sponsor linking' },
    crumb: { ar: 'الرعاة / الربط', en: 'Sponsors / Linking' },
    sub: { ar: 'الراعي بيتربط بدوري أو فريق أو مباراة من كيانات الستور المشترك — مش نسخة تانية، وكل ربط بيتسجل في التدقيق.', en: 'A sponsor links to a league, team or match from shared-store entities — not a second copy, and every link is audited.' },
    render: function () {
      var sp = S().getById('sponsors', OMAG.lnk.sponsor) || S().get('sponsors')[0];
      var links = (sp && sp.links) || { leagues: [], teams: [], matches: [] };
      var leagues = S().get('leagues'), teams = S().get('teams'), matches = S().get('matches');
      var connected = leagues.length || teams.length || matches.length;

      var picks = S().get('sponsors').slice(0, 8).map(function (s) {
        return '<button type="button" class="spon-pick' + (s.id === OMAG.lnk.sponsor ? ' on' : '') + '" onclick="OMAG.lnkSet(\'' + s.id + '\')">'
          + '<span class="tile">' + s.mark + '</span><div><div class="nm">' + OMAG.L(s.name) + '</div><div class="mt">' + s.id + ' · ' + OMAG.L(s.cat) + '</div></div></button>';
      }).join('');

      var conn = connected
        ? '<div class="strip">' + OMAG.I('check') + '<span>' + T('الستور المشترك متصل: ' + leagues.length + ' دوري · ' + teams.length + ' فريق · ' + matches.length + ' مباراة.', 'Shared store connected: ' + leagues.length + ' leagues · ' + teams.length + ' teams · ' + matches.length + ' matches.') + '</span></div>'
        : '<div class="strip warn">' + OMAG.I('warn') + '<span>' + T('الستور المشترك مش متصل. مجموعات leagues / teams / matches فاضية، والشاشة بتقول كده بدل ما تخترع بيانات. أول ما الستور يوصل، الربط بيشتغل من غير أي تعديل كود.', 'The shared store is not connected. leagues / teams / matches are empty and the screen says so instead of inventing data. Once the store lands, linking works with no code change.') + '</span></div>';

      function block(kind, title, items, ids, key) {
        var list = ids.length
          ? ids.map(function (id) {
            var ent = S().getById(key, id);
            var nm = ent ? (kind === 'matches' ? S().matchLabel(ent) : OMAG.L(ent.name)) : id;
            return '<div class="li"><span class="tile">' + OMAG.I(kind === 'leagues' ? 'star' : kind === 'teams' ? 'users' : 'cal') + '</span>'
              + '<div><b style="font-weight:600">' + nm + '</b><div class="lm">' + (ent ? T('مربوط', 'linked') : T('مرجع غير موجود في الستور', 'reference not in store')) + '</div></div>'
              + '<span class="lr"><button type="button" class="btn sm ghost" onclick="OMAG.unlink(\'' + (kind === 'leagues' ? 'league' : kind === 'teams' ? 'team' : 'match') + '\',\'' + id + '\')">' + T('شيل', 'Remove') + '</button></span></div>';
          }).join('')
          : '<div class="li"><div class="lm">' + T('مفيش ربط', 'No links') + '</div></div>';
        return OMAG.card({
          title: title, sub: String(items.length) + ' ' + T('في الستور', 'in store'),
          acts: OMAG.btn(T('اربط', 'Link'), { v: 'sm', icon: 'plus', onclick: "OMAG.openLink('" + (kind === 'leagues' ? 'league' : kind === 'teams' ? 'team' : 'match') + "')" }),
          body: '<div class="list">' + list + '</div>'
        });
      }

      /* تغطية تعاقدية — من عقود الراعي ومواضعه */
      var contracts = S().get('contracts').filter(function (c) { return sp && c.sponsor === sp.id; });
      var obs = S().get('obligations').filter(function (o) { return sp && o.sponsor === sp.id; });
      var covRows = obs.map(function (o) {
        var st = OMAG.obStat(o);
        return '<tr><td>' + plName(o.placement) + '</td><td class="lat">' + o.contract + '</td>'
          + '<td class="n lat">' + OMAG.n(st.target) + (o.kind === 'seconds' ? ' ' + T('ث', 's') : '') + '</td>'
          + '<td class="n lat">' + OMAG.n(st.got) + '</td><td>' + OMAG.obBadge(st.state) + '</td></tr>';
      });

      return '<div class="page-hd"><div><h2>' + T('ربط الراعي', 'Sponsor linking') + '</h2>'
        + '<p>' + T('كل ارتباط بيربط سجل الراعي بكيان واحد في الستور: دوري، فريق، أو مباراة.', 'Each link ties the sponsor record to one store entity: league, team or match.') + '</p></div></div>'
        + conn
        + '<div class="g g-3" style="margin-top:14px;margin-bottom:16px">' + picks + '</div>'
        + '<div class="g g-3">'
        + block('leagues', T('الدوري', 'League'), leagues, links.leagues || [], 'leagues')
        + block('teams', T('الفرق', 'Teams'), teams, links.teams || [], 'teams')
        + block('matches', T('المباريات', 'Matches'), matches, links.matches || [], 'matches')
        + '</div>'
        + '<div class="g g-2" style="margin-top:16px">'
        + OMAG.card({ title: T('التغطية التعاقدية', 'Contract coverage'), sub: sp ? OMAG.L(sp.name) : '', body:
          (covRows.length ? OMAG.tbl([{ t: T('الموضع', 'Placement') }, { t: T('العقد', 'Contract') }, { t: T('المستهدف', 'Target') }, { t: T('المتحقق', 'Verified') }, { t: T('الحالة', 'State') }], covRows)
            : '<div class="state-box" style="min-height:120px"><div class="state-ic">' + OMAG.I('file') + '</div><h3>' + T('مفيش التزامات لهذا الراعي', 'No obligations for this sponsor') + '</h3></div>') })
        + OMAG.card({ title: T('حالة الستور', 'Store state'), body: '<div class="list">'
          + '<div class="li">' + T('نوع الستور', 'Store kind') + '<span class="lr"><span class="badge ' + (S().impl === 'local' ? 'b-warn' : 'b-ok') + '">' + (S().impl === 'local' ? T('محلي مؤقت', 'local fallback') : T('مشترك', 'shared')) + '</span></span></div>'
          + '<div class="li">' + T('المفتاح', 'Key') + '<span class="lr lat">' + S().key + '</span></div>'
          + (function () {
            var sh = S().meta('shared');
            if (!sh) return '';
            return '<div class="li">' + T('مصدر اللقطة', 'Snapshot source') + '<span class="lr lat" style="max-width:180px;overflow:hidden;text-overflow:ellipsis">' + (sh.source || '—') + '</span></div>'
              + '<div class="li">' + T('تاريخ التصدير', 'Export date') + '<span class="lr lat">' + (sh.generatedAt || '—') + '</span></div>';
          })()
          + S().collections.map(function (c) {
            return '<div class="li">' + c + '<span class="lr lat">' + S().get(c).length + '</span></div>';
          }).join('')
          + '</div><div class="note" style="margin-top:8px">' + T('العقد: get / getById / upsert / remove / subscribe — والتحميل من نفس المفتاح. مفيش نسخة موازية.', 'Contract: get / getById / upsert / remove / subscribe — loaded from the same key. No parallel copy.') + '</div>' })
        + '</div>';
    }
  };
})();
