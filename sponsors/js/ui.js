/* ============================================================
   ui.js — kit الواجهة: أيقونات، مكوّنات، نوافذ، تنبيهات، حالات
   ============================================================ */
window.OMAG = window.OMAG || {};
(function () {
  var ICONS = {
    grid:'<path d="M3 3h5v5H3zM10 3h5v5h-5zM3 10h5v5H3zM10 10h5v5h-5z"/>',
    users:'<circle cx="6.5" cy="6" r="2.6"/><path d="M2.5 15c0-2.4 1.8-4 4-4s4 1.6 4 4"/><path d="M11.5 4.2a2.6 2.6 0 010 5M12.5 11.4c1.6.4 2.7 1.8 2.7 3.6"/>',
    tag:'<path d="M2.5 8.5V3.5a1 1 0 011-1h5l6.5 6.5-6 6L2.5 8.5z"/><circle cx="6" cy="6" r="1.1"/>',
    layers:'<path d="M9 2.5l6.5 3.6L9 9.7 2.5 6.1 9 2.5z"/><path d="M2.5 10.2L9 13.8l6.5-3.6"/>',
    cal:'<rect x="2.5" y="3.5" width="13" height="12" rx="2"/><path d="M2.5 7h13M6 2v3M12 2v3"/>',
    sliders:'<path d="M4 2.5v11M9 2.5v11M14 2.5v11"/><circle cx="4" cy="6" r="1.5"/><circle cx="9" cy="11" r="1.5"/><circle cx="14" cy="5" r="1.5"/>',
    file:'<path d="M4 2.5h6l4 4v9H4z"/><path d="M10 2.5v4h4"/>',
    check:'<path d="M3.5 9.5l3 3 6-7"/>',
    chart:'<path d="M3 15V3M3 15h12"/><path d="M6 12v-3M9 12V6M12 12V8"/>',
    doc:'<rect x="3" y="2.5" width="12" height="13" rx="1.5"/><path d="M6 6h6M6 9h6M6 12h4"/>',
    img:'<rect x="2.5" y="3.5" width="13" height="11" rx="2"/><circle cx="6.5" cy="7.5" r="1.3"/><path d="M3 12.5l4-3.5 3 2.5 2-1.8 3 2.8"/>',
    cast:'<circle cx="9" cy="9" r="1.8"/><path d="M5.4 5.4a5 5 0 000 7.2M12.6 5.4a5 5 0 010 7.2"/><path d="M2.8 2.8a8.6 8.6 0 000 12.4M15.2 2.8a8.6 8.6 0 010 12.4"/>',
    gear:'<circle cx="9" cy="9" r="2.6"/><path d="M9 1.8v2M9 14.2v2M1.8 9h2M14.2 9h2M4.1 4.1l1.4 1.4M12.5 12.5l1.4 1.4M13.9 4.1l-1.4 1.4M5.5 12.5l-1.4 1.4"/>',
    lock:'<rect x="3.5" y="7.5" width="11" height="8" rx="2"/><path d="M6 7.5V5.5a3 3 0 016 0v2"/>',
    clock:'<circle cx="9" cy="9" r="6.5"/><path d="M9 5.5V9l2.5 1.6"/>',
    search:'<circle cx="8" cy="8" r="4.5"/><path d="M11.5 11.5l3 3"/>',
    bell:'<path d="M4.5 12.5V8a4.5 4.5 0 019 0v4.5l1.2 1.5H3.3l1.2-1.5z"/><path d="M7.5 15.5a1.6 1.6 0 003 0"/>',
    plus:'<path d="M9 3.5v11M3.5 9h11"/>',
    chev:'<path d="M11 7l-4 4-4-4"/>',
    warn:'<path d="M9 2.5l7 12.5H2L9 2.5z"/><path d="M9 7v3.5M9 13v.6"/>',
    play:'<path d="M5.5 3.5l8 5.5-8 5.5z"/>',
    stop:'<rect x="4.5" y="4.5" width="9" height="9" rx="1.5"/>',
    eye:'<path d="M1.5 9S4.5 4 9 4s7.5 5 7.5 5-3 5-7.5 5S1.5 9 1.5 9z"/><circle cx="9" cy="9" r="2"/>',
    refresh:'<path d="M15 9a6 6 0 11-2-4.5"/><path d="M15.5 2.5V6H12"/>',
    shield:'<path d="M9 2l6 2.2v5.4c0 3.6-2.6 5.9-6 6.9-3.4-1-6-3.3-6-6.9V4.2L9 2z"/>',
    audit:'<path d="M4 2.5h10v13H4z"/><path d="M6.5 6h5M6.5 9h5M6.5 12h3"/>',
    close:'<path d="M4.5 4.5l9 9M13.5 4.5l-9 9"/>',
    filter:'<path d="M2.5 4h13l-5 6v5l-3 1.5v-6.5l-5-6z"/>',
    down:'<path d="M9 3v10M5 9.5l4 4 4-4"/>',
    edit:'<path d="M12.5 2.5l3 3L6 15H3v-3l9.5-9.5z"/>',
    trash:'<path d="M3.5 5h11M7 5V3h4v2M5 5l.8 10h6.4L13 5"/>',
    phone:'<rect x="5" y="2" width="8" height="14" rx="2"/><path d="M8 13.5h2"/>',
    more:'<circle cx="4" cy="9" r="1.2"/><circle cx="9" cy="9" r="1.2"/><circle cx="14" cy="9" r="1.2"/>',
    arrow:'<path d="M11 4l-5 5 5 5"/>',
    star:'<path d="M9 2.5l2 4.2 4.5.6-3.3 3.2.8 4.5-4-2.2-4 2.2.8-4.5L2.5 7.3l4.5-.6 2-4.2z"/>'
  };
  OMAG.I = function (n, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';
  };

  OMAG.LOGO = '<svg viewBox="0 0 32 36" width="22" height="25" fill="none" aria-hidden="true">'
    + '<path d="M16 1.6 30.2 6.2v13.2c0 8-6.2 13.1-14.2 15.1C8 32.5 1.8 27.4 1.8 19.4V6.2L16 1.6Z" stroke="#C8FF3D" stroke-width="2.1"/>'
    + '<path d="M9.6 24.2 16 10.4l6.4 13.8M12.6 19.4h6.8" stroke="#C8FF3D" stroke-width="2.1" stroke-linecap="round"/></svg>';

  /* ---------- language ---------- */
  OMAG.T = function (ar, en) { return (OMAG.state && OMAG.state.lang === 'en') ? en : ar; };
  OMAG.L = function (o) { return o ? (o[(OMAG.state && OMAG.state.lang) || 'ar'] || o.ar || '') : ''; };
  OMAG.dir = function () { return (OMAG.state && OMAG.state.lang === 'en') ? 'ltr' : 'rtl'; };

  /* ---------- numbers & money ---------- */
  OMAG.n = function (v) { return (v == null) ? '—' : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  OMAG.canSeeMoney = function () { return OMAG.state.role === 'finance'; };
  OMAG.money = function (v, opts) {
    opts = opts || {};
    if (!OMAG.canSeeMoney()) {
      return '<span class="money-locked" title="' + OMAG.T('قيم العقود والمدفوعات تظهر لدور المالية فقط', 'Contract and payment values are visible to the Finance role only') + '">'
        + OMAG.I('lock') + '<span class="lat">•••••</span></span>';
    }
    return '<span class="money">' + OMAG.n(v) + ' <span class="cur">' + OMAG.T('ج.م', 'EGP') + '</span></span>';
  };
  OMAG.moneyNote = function () {
    if (OMAG.canSeeMoney()) return '';
    return '<div class="gate-note">' + OMAG.I('lock') + '<span>' + OMAG.T('القيم المالية مقفولة — تظهر لدور «مالية» فقط. غيّر الدور من الشريط العلوي للتجربة.', 'Financial values are masked — visible to the Finance role only. Switch role in the top bar to try it.') + '</span></div>';
  };

  /* ---------- atoms ---------- */
  var LVL = { platinum: ['b-plat', { ar: 'بلاتيني', en: 'Platinum' }], gold: ['b-gold', { ar: 'ذهبي', en: 'Gold' }],
              silver: ['b-silver', { ar: 'فضي', en: 'Silver' }], bronze: ['b-bronze', { ar: 'برونزي', en: 'Bronze' }],
              custom: ['b-mute', { ar: 'مخصص', en: 'Custom' }] };
  OMAG.levelBadge = function (lvl) {
    var m = LVL[lvl] || LVL.custom;
    return '<span class="badge ' + m[0] + '">' + OMAG.L(m[1]) + '</span>';
  };
  var ST = {
    active: ['b-ok', { ar: 'نشط', en: 'Active' }], pending: ['b-warn', { ar: 'بانتظار', en: 'Pending' }],
    expiring: ['b-warn', { ar: 'قارب على الانتهاء', en: 'Expiring' }], ended: ['b-mute', { ar: 'منتهي', en: 'Ended' }],
    scheduled: ['b-gate', { ar: 'مجدول', en: 'Scheduled' }], paused: ['b-live', { ar: 'موقوف', en: 'Paused' }],
    running: ['b-gate', { ar: 'جاري', en: 'Running' }], delivered: ['b-gold', { ar: 'اتسلّم', en: 'Delivered' }],
    verified: ['b-ok', { ar: 'اتحقق', en: 'Verified' }], rejected: ['b-live', { ar: 'مرفوض', en: 'Rejected' }],
    approved: ['b-ok', { ar: 'معتمد', en: 'Approved' }], expired: ['b-mute', { ar: 'منتهي الصلاحية', en: 'Expired' }],
    paid: ['b-ok', { ar: 'مدفوع', en: 'Paid' }], partial: ['b-warn', { ar: 'جزئي', en: 'Partial' }], unpaid: ['b-live', { ar: 'غير مدفوع', en: 'Unpaid' }],
    open: ['b-ok', { ar: 'متاح', en: 'Available' }], conflict: ['b-live', { ar: 'تعارض', en: 'Conflict' }],
    live: ['b-live', { ar: 'على الهواء', en: 'On air' }], next: ['b-ok', { ar: 'التالي', en: 'Next' }], queued: ['b-mute', { ar: 'في الانتظار', en: 'Queued' }],
    draft: ['b-mute', { ar: 'مسودة', en: 'Draft' }]
  };
  OMAG.badge = function (key, extra) {
    var m = ST[key]; if (!m) return '';
    return '<span class="badge ' + m[0] + '">' + (extra ? extra : '') + OMAG.L(m[1]) + '</span>';
  };
  OMAG.btn = function (label, o) {
    o = o || {};
    var cls = 'btn' + (o.v ? ' ' + o.v : '');
    if (o.dis) cls += ' is-disabled';
    var attrs = '';
    if (o.onclick) attrs += ' onclick="' + o.onclick + '"';
    if (o.id) attrs += ' id="' + o.id + '"';
    if (o.dis) attrs += ' aria-disabled="true"';
    if (o.title) attrs += ' title="' + o.title + '"';
    if (o.attrs) attrs += ' ' + o.attrs;
    return '<button type="button" class="' + cls + '"' + attrs + '>' + (o.icon ? OMAG.I(o.icon) : '') + '<span>' + label + '</span></button>';
  };
  OMAG.card = function (o) {
    o = o || {};
    var hd = '';
    if (o.title || o.actions) {
      hd = '<div class="card-hd"><div class="card-ttl">' + (o.title || '') + (o.sub ? '<span class="card-sub">' + o.sub + '</span>' : '') + '</div>'
        + '<div class="card-acts">' + (o.actions || '') + '</div></div>';
    }
    return '<section class="card' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + '>' + hd
      + '<div class="card-bd' + (o.bdCls ? ' ' + o.bdCls : '') + '">' + (o.body || '') + '</div>'
      + (o.foot ? '<div class="card-ft">' + o.foot + '</div>' : '') + '</section>';
  };
  OMAG.kpi = function (o) {
    return '<div class="kpi' + (o.tone ? ' tone-' + o.tone : '') + '">'
      + '<div class="kpi-l">' + (o.icon ? OMAG.I(o.icon) : '') + '<span>' + o.label + '</span></div>'
      + '<div class="kpi-v">' + o.value + (o.unit ? '<small>' + o.unit + '</small>' : '') + '</div>'
      + (o.delta ? '<div class="kpi-d">' + o.delta + '</div>' : '') + '</div>';
  };
  OMAG.meter = function (pct, tone) {
    return '<div class="meter"><i class="' + (tone || '') + '" style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>';
  };
  OMAG.donut = function (segs, size) {
    var total = segs.reduce(function (a, s) { return a + s.v; }, 0) || 1, acc = 0;
    var stops = segs.map(function (s) {
      var from = acc / total * 100; acc += s.v; var to = acc / total * 100;
      return s.c + ' ' + from.toFixed(2) + '% ' + to.toFixed(2) + '%';
    }).join(',');
    return '<div class="donut" style="--size:' + (size || 132) + 'px;background:conic-gradient(' + stops + ')"><div class="donut-hole">'
      + '<b class="num">' + OMAG.n(total) + '</b><span>' + OMAG.T('إجمالي', 'total') + '</span></div></div>';
  };
  OMAG.bars = function (rows, max) {
    var m = max || Math.max.apply(null, rows.map(function (r) { return r.v; }));
    return '<div class="bars">' + rows.map(function (r) {
      return '<div class="bar-row"><span class="bar-l">' + r.l + '</span><div class="meter"><i class="' + (r.tone || '') + '" style="width:' + (r.v / m * 100) + '%"></i></div><b class="num bar-v">' + (r.txt || OMAG.n(r.v)) + '</b></div>';
    }).join('') + '</div>';
  };
  OMAG.tbl = function (cols, rows, o) {
    o = o || {};
    return '<div class="tbl-wrap"><table class="tbl' + (o.cls ? ' ' + o.cls : '') + '"><thead><tr>'
      + cols.map(function (c) { return '<th' + (c.cls ? ' class="' + c.cls + '"' : '') + '>' + (c.t || c) + '</th>'; }).join('')
      + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  };
  OMAG.avatar = function (mark, tone) {
    return '<span class="tile ' + (tone || '') + '">' + mark + '</span>';
  };
  OMAG.field = function (o) {
    o = o || {};
    var id = o.id || ('f-' + Math.random().toString(36).slice(2, 8));
    var v = o.value || '';
    var inner;
    if (o.type === 'select') {
      inner = '<select id="' + id + '"' + (o.onchange ? ' onchange="' + o.onchange + '"' : '') + '>'
        + (o.options || []).map(function (op) {
          return '<option value="' + (op.v != null ? op.v : op) + '"' + ((op.v === v || op === v) ? ' selected' : '') + '>' + (op.t || op) + '</option>';
        }).join('') + '</select>';
    } else if (o.type === 'textarea') {
      inner = '<textarea id="' + id + '" rows="' + (o.rows || 3) + '" placeholder="' + (o.ph || '') + '">' + v + '</textarea>';
    } else {
      inner = '<input id="' + id + '" type="' + (o.type || 'text') + '" value="' + v + '" placeholder="' + (o.ph || '') + '"'
        + (o.dir ? ' dir="' + o.dir + '"' : '') + '>';
    }
    return '<label class="field' + (o.locked ? ' is-locked' : '') + '">'
      + '<span class="field-l">' + o.label + (o.locked ? ' ' + OMAG.I('lock') : '') + (o.hint ? '<i>' + o.hint + '</i>' : '') + '</span>'
      + inner + '</label>';
  };
  OMAG.tabs = function (items, active, cb) {
    return '<div class="tabs" role="tablist">' + items.map(function (it) {
      return '<button type="button" role="tab" class="tab' + (it.k === active ? ' on' : '') + '" aria-selected="' + (it.k === active) + '" onclick="' + cb + '(\'' + it.k + '\')">' + it.t + (it.c ? '<span class="tab-c">' + it.c + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  };
  OMAG.chips = function (items, active, cb) {
    return '<div class="chips">' + items.map(function (it) {
      return '<button type="button" class="chip' + (it.k === active ? ' on' : '') + '" onclick="' + cb + '(\'' + it.k + '\')">' + it.t + (it.c != null ? ' <b class="num">' + it.c + '</b>' : '') + '</button>';
    }).join('') + '</div>';
  };

  /* ---------- states ---------- */
  OMAG.stateBlock = function (kind) {
    if (kind === 'loading') {
      return '<div class="skel-wrap" aria-busy="true" aria-label="' + OMAG.T('جاري التحميل', 'Loading') + '">'
        + '<div class="skel-row">' + '<div class="skel h64"></div>'.repeat(4) + '</div>'
        + '<div class="skel-row"><div class="skel h220"></div><div class="skel h220 w2"></div></div>'
        + '<div class="skel h140"></div></div>';
    }
    if (kind === 'empty') {
      return '<div class="state-box"><div class="state-ic">' + OMAG.I('users') + '</div>'
        + '<h3>' + OMAG.T('مفيش رعاة في الفلتر الحالي', 'No sponsors match this filter') + '</h3>'
        + '<p>' + OMAG.T('جرّب تشيل فلتر أو تضيف راعي جديد.', 'Clear a filter or add a new sponsor.') + '</p>'
        + '<div class="row gap8">' + OMAG.btn(OMAG.T('امسح الفلاتر', 'Clear filters'), { v: 'ghost', icon: 'refresh', onclick: "OMAG.resetFilters()" })
        + OMAG.btn(OMAG.T('إضافة راعي', 'Add sponsor'), { v: 'primary', icon: 'plus', onclick: "OMAG.openAddSponsor()" }) + '</div></div>';
    }
    if (kind === 'error') {
      return '<div class="state-box err"><div class="state-ic">' + OMAG.I('warn') + '</div>'
        + '<h3>' + OMAG.T('مش قادرين نجيب البيانات', 'Could not load the data') + '</h3>'
        + '<p>' + OMAG.T('الخدمة مردّتش. البيانات اللي على الشاشة ممكن تكون قديمة.', 'The service did not respond. Data on screen may be stale.') + '</p>'
        + '<div class="row gap8">' + OMAG.btn(OMAG.T('إعادة المحاولة', 'Retry'), { v: 'primary', icon: 'refresh', onclick: "OMAG.retry()" })
        + OMAG.btn(OMAG.T('عرض آخر نسخة', 'Show last copy'), { v: 'ghost', onclick: "OMAG.setDemo('data')" }) + '</div></div>';
    }
    return '';
  };

  /* ---------- modal ---------- */
  OMAG.modal = function (o) {
    o = o || {};
    var host = document.getElementById('modal-host');
    if (!host) return;
    var acts = (o.actions || []).map(function (a) {
      return OMAG.btn(a.label, { v: a.v, icon: a.icon, onclick: a.onclick || 'OMAG.closeModal()', dis: a.dis });
    }).join('');
    host.innerHTML = '<div class="modal-backdrop" onclick="if(event.target===this)OMAG.closeModal()">'
      + '<div class="modal' + (o.wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + (o.title || '') + '">'
      + '<div class="modal-hd"><div><h3>' + (o.title || '') + '</h3>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div>'
      + '<button type="button" class="icon-btn" onclick="OMAG.closeModal()" aria-label="' + OMAG.T('إغلاق', 'Close') + '">' + OMAG.I('close') + '</button></div>'
      + '<div class="modal-bd">' + (o.body || '') + '</div>'
      + (acts ? '<div class="modal-ft">' + acts + '</div>' : '') + '</div></div>';
    host.classList.add('on');
    document.body.classList.add('modal-open');
    var f = host.querySelector('input,select,textarea,button.btn');
    if (f) setTimeout(function () { try { f.focus(); } catch (e) {} }, 30);
  };
  OMAG.closeModal = function () {
    var host = document.getElementById('modal-host');
    if (host) { host.classList.remove('on'); host.innerHTML = ''; }
    document.body.classList.remove('modal-open');
  };

  /* ---------- toast ---------- */
  OMAG.toast = function (msg, tone) {
    var host = document.getElementById('toast-host');
    if (!host) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (tone || 'ok');
    el.innerHTML = OMAG.I(tone === 'live' ? 'warn' : tone === 'warn' ? 'warn' : 'check') + '<span>' + msg + '</span>';
    host.appendChild(el);
    setTimeout(function () { el.classList.add('in'); }, 10);
    setTimeout(function () { el.classList.remove('in'); setTimeout(function () { el.remove(); }, 250); }, 3600);
  };
})();
