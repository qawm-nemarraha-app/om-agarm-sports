/* ============================================================
   measure.js — عقد مزوّد القياس (Contract, not implementation)

   القاعدة الحاكمة: أرقام الجمهور بتيجي من مزوّد قياس معتمد وبس.
   ممنوع تتقدّر، وممنوع تتحسب من سجل الظهور، وممنوع تندمج مع
   «الظهور المسجّل». لحد ما مزوّد يتربط، الخانة بتقول
   «لا توجد بيانات قياس» بنفس الشكل بالظبط.

   الربط: وكيل النشر بينادي
     OMAG.measure.attach({ id, name, kind, summary: function (q) { ... } })
   من غير أي تعديل في الشاشات. الشكل واحد في الحالتين.
   ============================================================ */
window.OMAG = window.OMAG || {};
(function () {
  var T = function (a, e) { return OMAG.T(a, e); };
  var VERSION = '1.0';

  /* الشكل اللي المزوّد بيرجّعه — الحقول الإجبارية والاختيارية */
  var SCHEMA = [
    { k: 'impressions', req: true, type: 'number', d: { ar: 'انطباعات مشاهدة متحققة', en: 'verified impressions' } },
    { k: 'reach', req: false, type: 'number | null', d: { ar: 'وصول فريد', en: 'unique reach' } },
    { k: 'avgRating', req: false, type: 'number | null', d: { ar: 'متوسط نسبة المشاهدة', en: 'average rating' } },
    { k: 'coveragePct', req: false, type: 'number | null', d: { ar: 'نسبة تغطية القياس', en: 'measurement coverage %' } },
    { k: 'measuredAt', req: true, type: 'ISO date', d: { ar: 'وقت القياس', en: 'measured at' } },
    { k: 'source', req: true, type: '{ id, name, kind }', d: { ar: 'المصدر', en: 'source' } },
    { k: 'window', req: true, type: '{ from, to }', d: { ar: 'فترة القياس', en: 'measurement window' } }
  ];

  var api = {
    VERSION: VERSION,
    provider: null,

    state: function () { return api.provider ? 'connected' : 'not_connected'; },
    providerName: function () { return api.provider ? api.provider.name : null; },

    /* الربط: بيتم من وكيل النشر، مش من الشاشة */
    attach: function (p) {
      if (!p || !p.id || typeof p.summary !== 'function') {
        throw new Error('measure provider needs { id, name, summary(query) }');
      }
      api.provider = p;
      if (OMAG.store && OMAG.store.meta) OMAG.store.meta('measurement', { state: 'connected', provider: p.id });
      return api.state();
    },
    detach: function () {
      api.provider = null;
      if (OMAG.store && OMAG.store.meta) OMAG.store.meta('measurement', { state: 'none' });
    },

    /* query: { sponsorId, from, to, placements? } → الشكل المعياري أو null */
    summary: function (q) {
      if (!api.provider) return null;
      var r;
      try { r = api.provider.summary(q || {}); } catch (e) { return null; }
      if (!r || typeof r.impressions !== 'number' || !isFinite(r.impressions)) return null;
      return {
        impressions: r.impressions,
        reach: (typeof r.reach === 'number') ? r.reach : null,
        avgRating: (typeof r.avgRating === 'number') ? r.avgRating : null,
        coveragePct: (typeof r.coveragePct === 'number') ? r.coveragePct : null,
        measuredAt: r.measuredAt || null,
        source: r.source || { id: api.provider.id, name: api.provider.name, kind: api.provider.kind || '' },
        window: r.window || { from: (q || {}).from || null, to: (q || {}).to || null },
        verified: true
      };
    },

    schema: function () { return SCHEMA.slice(); }
  };

  OMAG.measure = api;

  /* ---------- الخانة الواحدة اللي بتعرض القياس ----------
     نفس العنصر ونفس الحجم في الحالتين: «مفيش بيانات» أو أرقام.
     أي شاشة بتعرض قياس لازم تنادي الدالة دي، مفيش نسخة تانية. */
  OMAG.measureSlot = function (o) {
    o = o || {};
    var s = api.summary({ sponsorId: o.sponsorId, from: o.from, to: o.to });
    if (!s) {
      return '<div class="strip warn">' + OMAG.I('warn') + '<span><b>' + T('لا توجد بيانات قياس', 'No measurement data') + '</b> — '
        + T('مفيش مزوّد قياس مربوط، فالتقرير مابيعرضش أي رقم جمهور.', 'no measurement provider is connected, so this report shows no audience figure.')
        + '</span></div>';
    }
    var bits = [T('المصدر', 'source') + ': ' + (s.source && s.source.name ? s.source.name : '—')];
    if (s.measuredAt) bits.push(T('وقت القياس', 'measured at') + ': ' + s.measuredAt);
    if (s.coveragePct != null) bits.push(T('تغطية', 'coverage') + ' ' + s.coveragePct + '%');
    return '<div class="strip ok">' + OMAG.I('check') + '<span><b>' + OMAG.n(s.impressions) + ' '
      + T('انطباع مشاهدة متحقق', 'verified impressions') + '</b> — ' + bits.join(' · ')
      + (s.reach != null ? ' · ' + T('وصول', 'reach') + ' ' + OMAG.n(s.reach) : '')
      + '</span></div>';
  };

  /* وصف العقد كنص — بيتعرض في الشاشة وفي دليل النموذج */
  OMAG.measureContractRows = function () {
    return SCHEMA.map(function (f) {
      return '<tr><td class="lat"><b>' + f.k + '</b></td><td class="lat">' + f.type + '</td><td>'
        + (f.req ? '<span class="badge b-warn">' + T('إجباري', 'required') + '</span>' : '<span class="badge b-mute">' + T('اختياري', 'optional') + '</span>')
        + '</td><td>' + OMAG.L(f.d) + '</td></tr>';
    });
  };
})();
