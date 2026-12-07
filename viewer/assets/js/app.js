/* ============================================================
   OM AGARM SPORTS — تطبيق المشاهدين
   الراوتر، التابات، شريط حالة البيانات، نافذة الإعدادات،
   تسجيل الـservice worker، والتحديث اللحظي من الاستوديو.
   ============================================================ */
(function () {
  'use strict';

  var D = window.OMV;
  var R = window.OMR;

  var view = document.getElementById('view');
  var tabbar = document.getElementById('tabbar');
  var srcbar = document.getElementById('srcbar');
  var srcTxt = document.getElementById('srcbar-txt');
  var hdrSub = document.getElementById('hdr-sub');
  var sheet = document.getElementById('sheet');
  var sheetBody = document.getElementById('sheet-body');

  var installPrompt = null;
  var swState = { registered: false, active: false, error: null };
  var liveTimer = null;
  var storeTimer = null;
  var lastSig = '';

  var TABS = [
    { key: 'matches', label: 'المباريات', icon: 'calendar', href: '#/matches' },
    { key: 'live', label: 'مباشر', icon: 'live', href: '#/live' },
    { key: 'events', label: 'الأحداث', icon: 'events', href: '#/events' },
    { key: 'sponsors', label: 'الرعاة', icon: 'sponsors', href: '#/sponsors' }
  ];

  /* ---------------- routing ---------------- */
  function parse() {
    var h = location.hash || '#/matches';
    var m = h.match(/^#\/([a-z]+)(?:\?(.*))?$/);
    if (!m) return { name: 'matches', params: {} };
    var params = {};
    if (m[2]) {
      m[2].split('&').forEach(function (kv) {
        var i = kv.indexOf('=');
        if (i < 0) return;
        params[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
      });
    }
    return { name: m[1], params: params };
  }

  function activeTab(route) {
    if (route.name === 'match') {
      var m = D.match(route.params.id);
      return m && m.status === 'live' ? 'live' : 'matches';
    }
    if (route.name === 'team' || route.name === 'lineup') return 'matches';
    return route.name;
  }

  function renderTabs(route) {
    var act = activeTab(route);
    tabbar.innerHTML = TABS.map(function (t) {
      var on = t.key === act;
      return '<button type="button" data-href="' + t.href + '"' + (on ? ' aria-current="page"' : '') + '>' +
        R.ico[t.icon] + '<span class="lb">' + R.esc(t.label) + '</span></button>';
    }).join('');
  }

  function screenFor(route) {
    switch (route.name) {
      case 'live': return R.live();
      case 'match': return R.match(route.params.id, route.params.tab);
      case 'lineup': return R.lineup(route.params.id);
      case 'team': return R.team(route.params.id);
      case 'events': return R.events();
      case 'sponsors': return R.sponsors();
      case 'matches':
      default: return R.matches();
    }
  }

  function render(route) {
    route = route || parse();
    if (!D.S.ready) {
      view.innerHTML = '<div class="loading">بيتحمّل بيانات الستور…</div>';
      return;
    }
    view.innerHTML = screenFor(route);
    renderTabs(route);
    paintSrcbar();
    paintHeader(route);
  }

  function paintHeader(route) {
    var siteName = 'OM AGARM';
    var cfg = D.byId(D.col('config'), 'general');
    if (cfg && cfg.siteName) siteName = cfg.siteName;
    if (route.name === 'match' || route.name === 'lineup') {
      var m = D.match(route.params.id);
      var lg = m ? D.league(m.leagueId) : null;
      hdrSub.textContent = lg ? lg.name : 'تفاصيل المباراة';
      return;
    }
    if (route.name === 'team') {
      var t = D.team(route.params.id);
      hdrSub.textContent = t ? t.name : 'صفحة الفريق';
      return;
    }
    hdrSub.textContent = 'تطبيق المشاهدين · ' + siteName;
  }

  /* ---------------- data status strip ---------------- */
  function paintSrcbar() {
    var S = D.S;
    var kind = 'wait';
    var txt = '';

    if (!S.ready) {
      kind = 'wait';
      txt = 'بيتحمّل بيانات الستور…';
    } else if (!S.online) {
      kind = 'offline';
      txt = 'مفيش نت · بنعرض آخر نسخة محفوظة' + (S.storeAt ? ' من ' + D.fmtClock(S.storeAt) : ' من الستور');
    } else if (S.liveState === 'live') {
      var age = D.liveAge();
      kind = 'live';
      txt = 'لحظي من الاستوديو · آخر تحديث ' + D.fmtClock(S.liveAt) + (age !== null && age > 20 ? ' (منذ ' + age + ' ثانية)' : '');
    } else if (S.liveState === 'stale') {
      kind = 'cached';
      txt = 'الاستوديو مش بيرد · آخر حالة لحظية ' + D.fmtClock(S.liveAt);
    } else if (S.storeSource === 'snapshot') {
      kind = 'cached';
      txt = 'نسخة الستور المدمجة' + (S.store && S.store.generatedAt ? ' · تصدير ' + D.fmtDate(S.store.generatedAt) : '');
    } else if (S.storeSource === 'cache') {
      kind = 'cached';
      txt = 'آخر نسخة محفوظة من الستور' + (S.storeAt ? ' · ' + D.fmtClock(S.storeAt) : '');
    } else {
      kind = 'ok';
      txt = 'بيانات الستور محدّثة' + (S.storeAt ? ' · ' + D.fmtClock(S.storeAt) : '') +
        (S.liveState === 'unavailable' ? ' · الاستوديو مش متاح' : '');
    }
    srcbar.setAttribute('data-kind', kind);
    srcTxt.textContent = txt;
  }

  /* ---------------- live + store refresh ---------------- */
  function signature() {
    var S = D.S;
    var parts = [];
    if (S.store && S.store.generatedAt) parts.push(S.store.generatedAt);
    D.matches().forEach(function (m) {
      parts.push([m.id, m.status, m.homeScore, m.awayScore, m.minute, m.half].join('|'));
    });
    parts.push('ev:' + D.col('events').length);
    parts.push('lv:' + (S.liveAt ? S.liveAt.getTime() : 0));
    return parts.join(';');
  }

  function softRender() {
    var sig = signature();
    if (sig === lastSig) { paintSrcbar(); return; }
    lastSig = sig;
    var y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }

  function scheduleLive() {
    if (liveTimer) clearInterval(liveTimer);
    liveTimer = setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      if (!navigator.onLine) { paintSrcbar(); return; }
      D.refreshLive().then(softRender);
    }, 10000);
  }

  function scheduleStore() {
    if (storeTimer) clearInterval(storeTimer);
    storeTimer = setInterval(function () {
      if (document.visibilityState !== 'visible' || !navigator.onLine) return;
      D.boot().then(function () { softRender(); });
    }, 300000);
  }

  /* ---------------- sheet ---------------- */
  function kv(k, v, txt) {
    return '<div class="kv' + (txt ? ' txt' : '') + '"><span>' + R.esc(k) + '</span><span>' + R.esc(v) + '</span></div>';
  }
  /* قيمة لاتينية (رابط أو وقت) بتتعزل عشان ترتيب الحروف العربية ميقلبهاش */
  function kvl(k, v) {
    return '<div class="kv"><span>' + R.esc(k) + '</span><span dir="ltr" style="text-align:end">' + R.esc(v) + '</span></div>';
  }

  function paintSheet() {
    var S = D.S;
    var srcWord = { network: 'شبكة', cache: 'كاش المتصفح', snapshot: 'نسخة مدمجة' };
    var liveWord = { live: 'متصل — بيقرا state.json', stale: 'كان متصل وبعدها وقف', unavailable: 'مش متاح', none: 'لسه ما اتحاولش' };
    var swWord = swState.active ? 'شغال وماسك الصفحة' : (swState.registered ? 'متسجّل' : (swState.error ? 'فشل: ' + swState.error : 'لسه'));

    var html = '';
    html += '<h4>بيانات الستور</h4>';
    html += kv('المصدر', srcWord[S.storeSource] || '—', true);
    html += kv('آخر تحميل', S.storeAt ? D.fmtClock(S.storeAt) : '—');
    html += kv('تاريخ تصدير الستور', S.store && S.store.generatedAt ? D.fmtDate(S.store.generatedAt) : '—');
    html += kv('وقت التصدير', S.store && S.store.generatedAt ? D.fmtTime(S.store.generatedAt) : '—');
    html += kv('المجموعات', D.col('matches').length ? Object.keys(S.store.collections).length : 0);
    html += kv('مباريات', D.col('matches').length);
    html += kv('فرق', D.col('teams').length);
    html += kv('لاعبين', D.col('players').length);
    html += kv('أحداث', D.col('events').length);
    html += kv('رعاة', D.col('sponsors').length);
    html += kv('المنطقة الزمنية', D.tz(), true);

    html += '<h4>الحالة اللحظية من الاستوديو</h4>';
    html += kvl('العنوان', S.liveUrl || '—');
    html += kv('الحالة', liveWord[S.liveState] || S.liveState, true);
    html += kv('آخر نجاح', S.liveAt ? D.fmtClock(S.liveAt) : '—');
    if (S.liveError) html += '<div class="note">آخر خطأ: ' + R.esc(S.liveError) + '</div>';
    html += '<button class="btn ghost" type="button" data-act="retry-live">إعادة المحاولة دلوقتي</button>';

    html += '<h4>مصدر الحالة اللحظية</h4>';
    html += '<div class="note">لو الاستوديو على جهاز تاني في نفس الشبكة، اكتب عنوان state.json بتاعه هنا (أو ضيف <span style="direction:ltr;display:inline-block">?live=URL</span> في آخر رابط التطبيق).</div>';
    html += '<input class="field" id="live-url" type="url" inputmode="url" placeholder="http://192.168.1.20:8080/data/state.json" value="' + R.esc(S.liveUrl || '') + '">';
    html += '<button class="btn" type="button" data-act="save-live">احفظ واقرا من العنوان ده</button>';
    html += '<button class="btn ghost" type="button" data-act="reset-live">رجّع المسار الافتراضي</button>';

    html += '<h4>التطبيق</h4>';
    html += kv('النسخة', APP_VERSION);
    html += kv('service worker', swWord, true);
    html += kv('أوفلاين', S.storeSource ? 'جاهز — الصفحة بتفتح من الكاش' : 'لسه', true);
    html += kv('الستور المحفوظ', cacheSize(), true);
    html += '<button class="btn' + (installPrompt ? '' : ' ghost') + '" type="button" data-act="install"' + (installPrompt ? '' : ' disabled') + '>ثبّت التطبيق على الشاشة الرئيسية</button>';
    if (!installPrompt) {
      html += '<div class="note">لو الزرار مقفول، من قايمة المتصفح: «إضافة إلى الشاشة الرئيسية» / «تثبيت التطبيق».</div>';
    }
    html += '<div class="note">الأرقام كلها بتتقرا من الستور المشترك (store-export.json) — مفيش رقم مكتوب بالإيد في التطبيق.</div>';

    sheetBody.innerHTML = html;
  }

  function cacheSize() {
    try {
      var raw = localStorage.getItem('omag-viewer-store-v1');
      if (!raw) return 'مفيش';
      return Math.round(raw.length / 1024) + ' كيلوبايت';
    } catch (e) { return '—'; }
  }

  function openSheet() {
    paintSheet();
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    var btn = sheet.querySelector('#sheet-close');
    if (btn) btn.focus();
  }
  function closeSheet() {
    sheet.hidden = true;
    document.body.style.overflow = '';
  }

  /* ---------------- events ---------------- */
  var APP_VERSION = '1.0.0';

  document.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-href]');
    if (tab) {
      location.hash = tab.getAttribute('data-href').replace(/^#/, '');
      return;
    }
    var seg = e.target.closest('[data-tab]');
    if (seg) {
      var route = parse();
      location.hash = '#/match?id=' + encodeURIComponent(route.params.id || '') + '&tab=' + seg.getAttribute('data-tab');
      return;
    }
    var back = e.target.closest('[data-back]');
    if (back) {
      if (history.length > 1) history.back();
      else location.hash = '#/matches';
      return;
    }
    var act = e.target.closest('[data-act]');
    if (act) {
      var a = act.getAttribute('data-act');
      if (a === 'retry-live') {
        act.textContent = 'بيحاول…';
        D.refreshLive().then(function () { paintSheet(); softRender(); });
      } else if (a === 'save-live') {
        var el = document.getElementById('live-url');
        var v = (el && el.value || '').trim();
        act.textContent = 'بيحاول…';
        D.setLiveUrl(v || null).then(function () { paintSheet(); softRender(); });
      } else if (a === 'reset-live') {
        D.setLiveUrl(null).then(function () { paintSheet(); softRender(); });
      } else if (a === 'install') {
        if (installPrompt) {
          installPrompt.prompt();
          installPrompt.userChoice.then(function () { installPrompt = null; paintSheet(); });
        }
      }
      return;
    }
    if (e.target.closest('#btn-more')) { openSheet(); return; }
    if (e.target.closest('#sheet-close')) { closeSheet(); return; }
    if (e.target === sheet) { closeSheet(); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) closeSheet();
  });

  window.addEventListener('hashchange', function () {
    render();
    view.scrollTop = 0;
    window.scrollTo(0, 0);
  });

  window.addEventListener('online', function () {
    D.S.online = true;
    D.refreshLive().then(function () { softRender(); });
    paintSrcbar();
  });
  window.addEventListener('offline', function () {
    D.S.online = false;
    paintSrcbar();
  });

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    installPrompt = e;
    if (!sheet.hidden) paintSheet();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      D.refreshLive().then(softRender);
      paintSrcbar();
    }
  });

  /* ---------------- service worker ---------------- */
  function registerSW() {
    if (!('serviceWorker' in navigator)) {
      swState.error = 'المتصفح مش بيدعم service worker';
      return;
    }
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(function (reg) {
      swState.registered = true;
      if (reg.active) swState.active = true;
      if (navigator.serviceWorker.controller) swState.active = true;
      navigator.serviceWorker.addEventListener('controllerchange', function () { swState.active = true; });
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'activated') swState.active = true;
        });
      });
      if (!sheet.hidden) paintSheet();
    }).catch(function (err) {
      swState.error = String(err && err.message || err);
      if (!sheet.hidden) paintSheet();
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    render();
    renderTabs(parse());
    registerSW();
    D.boot().then(function () {
      lastSig = signature();
      render();
      paintSrcbar();
      scheduleLive();
      scheduleStore();
    }).catch(function (err) {
      D.S.ready = true;
      D.S.storeError = String(err && err.message || err);
      render();
      paintSrcbar();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
