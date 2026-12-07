/* ============================================================
   store.js — window.OMAG.store
   العقد مشترك ومملوك لوكيل النشر. لو الستور موجود بالفعل،
   الملف ده مابيعملش حاجة وبيستخدمه زي ما هو.
   المفاتيح والمجموعات زي ما هي متفق عليها بالحرف.
   ============================================================ */
window.OMAG = window.OMAG || {};
(function () {
  var KEY = 'omag-store-v1';
  var COLLS = ['leagues', 'seasons', 'teams', 'players', 'matches', 'sponsors', 'assets', 'contracts',
               'obligations', 'asRun', 'placements', 'packages', 'campaigns', 'deliverables', 'audit', 'schedules'];
  var MINE = ['sponsors', 'assets', 'contracts', 'obligations', 'asRun'];

  /* الستور موجود؟ يبقى مش بتاعنا — بنستخدمه زي ما هو */
  if (window.OMAG.store && window.OMAG.store.__contract === KEY) {
    OMAG.store.bindData = OMAG.store.bindData || function () {};
    OMAG.store.bindData();
    return;
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      return (o && o.collections) ? o : null;
    } catch (e) { return null; }
  }

  var db = load();
  if (!db) db = { v: 1, collections: {}, meta: {} };
  var C = db.collections || (db.collections = {});
  if (!db.meta) db.meta = {};
  COLLS.forEach(function (c) { if (!Array.isArray(C[c])) C[c] = []; });

  var listeners = [];

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, collections: C, meta: db.meta })); } catch (e) {}
  }
  function notify(kind, coll, obj) {
    listeners.forEach(function (fn) { try { fn(kind, coll, obj); } catch (e) {} });
  }
  function keyOf(o) { return o ? (o.id != null ? o.id : o.no) : null; }

  var api = {
    __contract: KEY,
    impl: 'local',
    key: KEY,
    collections: COLLS,
    get: function (c) { return C[c] || (C[c] = []); },
    getById: function (c, id) {
      var a = api.get(c);
      for (var i = 0; i < a.length; i++) if (keyOf(a[i]) === id) return a[i];
      return null;
    },
    upsert: function (c, obj) {
      var a = api.get(c), id = keyOf(obj), i;
      for (i = 0; i < a.length; i++) if (keyOf(a[i]) === id) { a[i] = obj; notify('update', c, obj); save(); return obj; }
      a.push(obj); notify('insert', c, obj); save(); return obj;
    },
    remove: function (c, id) {
      var a = api.get(c);
      for (var i = 0; i < a.length; i++) if (keyOf(a[i]) === id) { a.splice(i, 1); notify('remove', c, { id: id }); save(); return true; }
      return false;
    },
    subscribe: function (fn) {
      listeners.push(fn);
      return function () { var i = listeners.indexOf(fn); if (i > -1) listeners.splice(i, 1); };
    },
    meta: function (k, v) {
      if (v === undefined) return db.meta[k];
      db.meta[k] = v; save(); notify('meta', 'meta', { k: k, v: v }); return v;
    },
    flush: save,
    /* حالة الربط — بتتقرأ من الستور نفسه، مش من تخمين */
    hasMatches: function () { return api.get('matches').length > 0; },
    matchById: function (id) { return api.getById('matches', id); },
    matchLabel: function (m) {
      if (!m) return null;
      var h = api.getById('teams', m.homeTeamId), a = api.getById('teams', m.awayTeamId);
      if (h && a) return OMAG.L ? OMAG.L(h.name) + ' × ' + OMAG.L(a.name) : (h.name + ' × ' + a.name);
      return m.label || m.id;
    },
    /* ربط مجموعاتنا ببيانات الشاشات القديمة: نفس المصفوفات، مش نسخة */
    bindData: function () {
      /* كل مجموعة في OMAG.data بتتربط بالستور: نفس المصفوفة، مش نسخة.
         اللي مش موجود في البيانات (leagues/teams/matches) بيفضل فاضي —
         بنستنى وكيل النشر، ومبنخترعش بدايل. */
      var d = OMAG.data || {};
      Object.keys(d).forEach(function (c) {
        if (!Array.isArray(d[c])) return;
        var arr = api.get(c);
        if (!arr.length) { arr.push.apply(arr, d[c]); }
        d[c] = arr;
      });
      MINE.forEach(function (c) { if (OMAG.data && Array.isArray(OMAG.data[c])) OMAG.data[c] = api.get(c); });
      save();
    }
  };

  window.OMAG.store = api;
  api.bindData();

  /* لقطة الستور المشترك (data/store-seed.js): المجموعات الرياضية بس،
     وبس لو المجموعة فاضية. لو التصدير رجع فاضي، مفيش حاجة بتتزرع
     والشاشات بتقول «مش متصل» زي ما هي. */
  (function seedShared() {
    var seed = window.OMAG_SHARED_STORE;
    if (!seed || !seed.collections) return;
    var added = {};
    Object.keys(seed.collections).forEach(function (c) {
      var rows = seed.collections[c];
      if (!Array.isArray(rows) || !rows.length) return;
      var arr = api.get(c);
      if (arr.length) return;
      arr.push.apply(arr, rows);
      added[c] = rows.length;
    });
    db.meta.shared = {
      source: seed.source || null,
      contract: seed.contract || null,
      generatedAt: seed.generatedAt || null,
      mode: 'snapshot',
      counts: added
    };
    save();
  })();

  /* أي تعديل مباشر على المصفوفات من الشاشات القديمة بيتحفظ عند الرسم */
  var pending = false;
  OMAG.store.saveSoon = function () {
    if (pending) return;
    pending = true;
    setTimeout(function () { pending = false; save(); }, 120);
  };
  window.addEventListener('beforeunload', save);
})();
