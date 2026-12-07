/* ============================================================
   OM AGARM SPORTS — تطبيق المشاهدين
   الشاشات: جدول المباريات · تفاصيل المباراة · الفريقين والتشكيل ·
   آخر الأحداث · الرعاة. كل رقم من الستور، وكل نص من الستور.
   ============================================================ */
(function () {
  'use strict';

  var D = window.OMV;

  /* ---------------- utils ---------------- */
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function lum(hex) {
    if (!hex || typeof hex !== 'string') return 1;
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return 1;
    var r = parseInt(h.slice(0, 2), 16) / 255;
    var g = parseInt(h.slice(2, 4), 16) / 255;
    var b = parseInt(h.slice(4, 6), 16) / 255;
    function f(c) { return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '؟';
    if (parts.length === 1) return parts[0].slice(0, 2);
    return parts[0].slice(0, 1) + parts[1].slice(0, 1);
  }

  function crest(teamObj, size) {
    var t = teamObj || {};
    var colors = Array.isArray(t.colors) ? t.colors : (typeof t.colors === 'string' ? [t.colors] : []);
    var bg = colors[0] || null;
    var fg = bg ? (lum(bg) > 0.55 ? 'var(--ink)' : 'var(--on-primary)') : 'var(--ink-2)';
    var style = bg ? 'background:' + esc(bg) + ';color:' + fg : 'background:var(--surface-2);color:var(--ink-2)';
    var cls = 'crest crest-' + (size || 38);
    return '<div class="' + cls + '" style="' + style + '" aria-hidden="true">' + esc(initials(t.name)) + '</div>';
  }

  function statusWord(m) {
    if (!m) return '';
    if (m.status === 'live') return 'مباشر';
    if (m.status === 'finished') return 'انتهت';
    if (m.status === 'scheduled') return 'لم تبدأ';
    return esc(m.status || '—');
  }

  function statusBadge(m) {
    if (m.status === 'live') {
      return '<span class="badge badge-live"><i class="d"></i>مباشر</span>';
    }
    if (m.status === 'finished') return '<span class="badge badge-done">انتهت</span>';
    return '<span class="badge badge-sched">لم تبدأ</span>';
  }

  function scoreText(m) {
    if (m.status === 'scheduled') {
      return '<span class="sc">' + esc(D.fmtTime(m.kickoff)) + '</span>';
    }
    var h = m.homeScore === null || m.homeScore === undefined ? '–' : m.homeScore;
    var a = m.awayScore === null || m.awayScore === undefined ? '–' : m.awayScore;
    return '<span class="sc">' + esc(h) + ' <small>-</small> ' + esc(a) + '</span>';
  }

  function matchLine(m) {
    var lg = D.league(m.leagueId);
    var home = D.team(m.homeTeamId);
    var away = D.team(m.awayTeamId);
    var st = D.stage(m.stageId);
    var bits = [];
    if (lg) bits.push(lg.name);
    if (m.round) bits.push('الجولة ' + m.round);
    if (st) bits.push(st.name);
    var foot = [];
    if (m.venue) foot.push('<span class="ven">' + esc(m.venue) + '</span>');
    foot.push('<span class="tm">' + esc(D.dayLabel(m.kickoff)) + '</span>');
    if (m.status === 'live' && m.minute) foot.push('<span class="tm num">' + esc(m.minute) + "'</span>");
    if (m._live) foot.push('<span class="tm">لحظي</span>');

    return '' +
      '<a class="card card-link" href="#/match?id=' + encodeURIComponent(m.id) + '">' +
        '<div class="mrow-hd">' +
          '<span class="lg">' + esc(bits.join(' · ')) + '</span>' +
          statusBadge(m) +
        '</div>' +
        '<div class="mrow">' +
          '<div class="side">' + crest(home, 38) + '<span class="nm">' + esc(home ? home.name : '—') + '</span></div>' +
          scoreText(m) +
          '<div class="side end"><span class="nm">' + esc(away ? away.name : '—') + '</span>' + crest(away, 38) + '</div>' +
        '</div>' +
        (foot.length ? '<div class="mrow-ft">' + foot.join('') + '</div>' : '') +
      '</a>';
  }

  function emptyState(opts) {
    return '' +
      '<div class="empty">' +
        '<div class="ic">' + (opts.icon || ico.calendar) + '</div>' +
        '<h3>' + esc(opts.title) + '</h3>' +
        '<p>' + esc(opts.body || '') + '</p>' +
        (opts.hint ? '<div class="hint">' + esc(opts.hint) + '</div>' : '') +
      '</div>';
  }

  /* ---------------- icons ---------------- */
  var ico = {
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.4" y="5.2" width="17.2" height="15.4" rx="2"/><path d="M3.4 10h17.2M8 3.4v3.4M16 3.4v3.4"/></svg>',
    live: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 16.2a6 6 0 0 0 0-8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 19.1a10 10 0 0 0 0-14.2"/></svg>',
    events: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/></svg>',
    sponsors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 3.6H20v7.5l-8.6 8.6a1.6 1.6 0 0 1-2.3 0l-5.2-5.2a1.6 1.6 0 0 1 0-2.3z"/><circle cx="16.4" cy="7.2" r="1.3"/></svg>',
    ball: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6l3.4 2.5-1.3 4h-4.2l-1.3-4z"/><path d="M12 3.6v4M20.4 12l-4.4 0M15.6 20.2 13 16.2M8.4 20.2 11 16.2M3.6 12H8"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s6.4-6 6.4-10.6A6.4 6.4 0 0 0 5.6 10.4C5.6 15 12 21 12 21z"/><circle cx="12" cy="10.2" r="2.2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.2 2"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 12S6 6.4 12 6.4 21.4 12 21.4 12 18 17.6 12 17.6 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.6"/></svg>',
    shirt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.6 4 4 6.4l1.6 4L7.4 10v9.4h9.2V10l1.8.4 1.6-4L15.4 4a3.6 3.6 0 0 1-6.8 0z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6.5 15 12l-5.5 5.5"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.4" r="3.4"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0"/><path d="M16 5.2a3.4 3.4 0 0 1 0 6.5M17.6 14.4A6.2 6.2 0 0 1 21.2 20"/></svg>',
    wifiOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l20 20"/><path d="M8.6 15.6a4.8 4.8 0 0 1 6.8 0"/><path d="M5 12.2a9.6 9.6 0 0 1 3-1.9M19 12.2a9.6 9.6 0 0 0-4.6-2.3"/><path d="M2.4 8.6a14 14 0 0 1 4.2-2.3M21.6 8.6a14 14 0 0 0-8.2-3"/><circle cx="12" cy="19.2" r="1.1"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V4M4 20h16"/><rect x="7.4" y="12" width="3" height="5" rx="1"/><rect x="12.6" y="8.4" width="3" height="8.6" rx="1"/><rect x="17.8" y="10.6" width="3" height="6.4" rx="1"/></svg>'
  };

  /* ---------------- screens ---------------- */
  function screenMatches() {
    var all = D.matches();
    if (!all.length) {
      return pageHead('جدول المباريات', '') + emptyState({
        title: 'مفيش مباريات في الستور',
        body: 'الستور مفيهوش أي مباراة مسجّلة دلوقتي. أول ما الاستوديو يضيف مباراة، هتظهر هنا.',
        hint: 'البيانات بتتقرا من store-export.json'
      });
    }
    var live = all.filter(function (m) { return m.status === 'live'; });
    var sched = all.filter(function (m) { return m.status === 'scheduled'; })
      .sort(function (a, b) { return new Date(a.kickoff) - new Date(b.kickoff); });
    var done = all.filter(function (m) { return m.status === 'finished'; })
      .sort(function (a, b) { return new Date(b.kickoff) - new Date(a.kickoff); });

    var leagues = D.col('leagues').length;
    var sub = leagues + (leagues === 1 ? ' دوري' : ' دوريات') + ' · ' + all.length + (all.length === 1 ? ' مباراة' : ' مباريات');

    var html = pageHead('جدول المباريات', sub);
    if (live.length) {
      html += section('مباشر الآن', live.length, live.map(matchLine).join(''));
    }
    if (sched.length) {
      html += section('قادمة', sched.length, sched.map(matchLine).join(''));
    }
    if (done.length) {
      html += section('منتهية', done.length, done.map(matchLine).join(''));
    }
    return html;
  }

  function screenLive() {
    var all = D.matches();
    var live = all.filter(function (m) { return m.status === 'live'; });
    if (!live.length) {
      var next = all.filter(function (m) { return m.status === 'scheduled'; })
        .sort(function (a, b) { return new Date(a.kickoff) - new Date(b.kickoff); })[0];
      return pageHead('مباشر', 'النتيجة اللحظية') + emptyState({
        title: 'مفيش مباراة مباشرة دلوقتي',
        body: next
          ? 'أقرب مباراة: ' + (D.team(next.homeTeamId) || {}).name + ' × ' + (D.team(next.awayTeamId) || {}).name + ' — ' + D.dayLabel(next.kickoff) + ' الساعة ' + D.fmtTime(next.kickoff) + '.'
          : 'الستور مفيهوش مباراة مجدولة.',
        hint: 'لما الاستوديو يبدأ البث، الحالة هتتغيّر هنا أوتوماتيك.',
        icon: ico.live
      });
    }
    return pageHead('مباشر', 'النتيجة اللحظية') +
      '<div class="hero">' + heroInner(live[0]) + '</div>' +
      '<div class="section">' + section('آخر الأحداث', D.eventsFor(live[0].id).length, timeline(D.eventsFor(live[0].id), live[0], 4)) + '</div>' +
      '<div class="section"><a class="btn ghost" href="#/match?id=' + encodeURIComponent(live[0].id) + '">تفاصيل المباراة</a></div>';
  }

  function heroInner(m) {
    var lg = D.league(m.leagueId);
    var home = D.team(m.homeTeamId);
    var away = D.team(m.awayTeamId);
    var minute = m.status === 'live' && m.minute ? '<div class="min num">' + esc(m.minute) + "'</div>" : '';
    var half = m.half === 2 ? 'الشوط الثاني' : (m.half === 1 ? 'الشوط الأول' : '');
    var h = m.homeScore === null || m.homeScore === undefined ? '–' : m.homeScore;
    var a = m.awayScore === null || m.awayScore === undefined ? '–' : m.awayScore;
    var viewers = (m.status === 'live' && m.viewerCount) ? '<div class="mrow-ft"><span class="ven">' + ico.eye + ' ' + esc(m.viewerCount) + ' مشاهد</span></div>' : '';
    return '' +
      '<div class="hero-hd">' +
        '<span class="lg">' + esc(lg ? lg.name : '') + (m.round ? ' · الجولة ' + esc(m.round) : '') + '</span>' +
        statusBadge(m) +
      '</div>' +
      '<div class="teams">' +
        '<div class="tm">' + crest(home, 52) + '<div class="nm">' + esc(home ? home.name : '—') + '</div></div>' +
        '<div class="mid">' +
          '<div class="score-xl">' + esc(h) + '<span class="sep"> - </span>' + esc(a) + '</div>' +
          minute +
          (half ? '<div class="mrow-ft" style="margin:0">' + esc(half) + '</div>' : '') +
        '</div>' +
        '<div class="tm">' + crest(away, 52) + '<div class="nm">' + esc(away ? away.name : '—') + '</div></div>' +
      '</div>' +
      viewers;
  }

  function kindLabel(kind) {
    var map = {
      goal: 'هدف', yellow: 'إنذار', red: 'طرد', sub: 'تبديل',
      correction: 'تصحيح', penalty: 'ركلة جزاء', own_goal: 'هدف عكسي',
      info: 'حدث', start: 'انطلاق', end: 'نهاية', half: 'نهاية الشوط'
    };
    return map[kind] || String(kind || 'حدث');
  }

  function timeline(events, m, limit) {
    if (!events || !events.length) {
      return emptyState({
        title: m && m.status === 'scheduled' ? 'المباراة لسه مبدأتش' : 'مفيش أحداث مسجّلة',
        body: m && m.status === 'scheduled'
          ? 'الأحداث هتظهر هنا أول ما الاستوديو يبدأ المباراة.'
          : 'الستور مفيهوش أحداث للمباراة دي. أي حدث بيدخله الاستوديو بيظهر هنا على طول.',
        icon: ico.events
      });
    }
    var list = events.slice();
    if (limit) list = list.slice(-limit);
    return '<div class="tl">' + list.map(function (e) {
      var t = D.team(e.teamId);
      var p = e.playerId ? D.player(e.playerId) : null;
      var who = kindLabel(e.kind);
      var line = [];
      if (p && p.name) line.push(p.name);
      else if (e.playerName) line.push(e.playerName);
      if (e.note) line.push(e.note);
      if (t && !p && !e.playerName) line.push(t.name);
      var mn = e.minute === null || e.minute === undefined ? '' : e.minute + "'";
      return '' +
        '<div class="ev" data-kind="' + esc(e.kind) + '">' +
          '<div class="mn">' + esc(mn) + '</div>' +
          '<div>' +
            '<div class="who">' + esc(who) +
              (t ? '<span class="tag">' + esc(t.name) + '</span>' : '') +
            '</div>' +
            (line.length ? '<div class="what">' + esc(line.join(' — ')) + '</div>' : '') +
          '</div>' +
        '</div>';
    }).join('') + '</div>';
  }

  function screenMatch(id, tab) {
    var m = D.match(id);
    if (!m) {
      return pageHead('تفاصيل المباراة', '') + emptyState({
        title: 'المباراة مش موجودة في الستور',
        body: 'مفيش مباراة بالمعرّف ' + id + ' في بيانات الستور الحالية.',
        icon: ico.ball
      });
    }
    tab = tab || 'events';
    var home = D.team(m.homeTeamId);
    var away = D.team(m.awayTeamId);
    var lg = D.league(m.leagueId);
    var st = D.stage(m.stageId);
    var h = m.homeScore === null || m.homeScore === undefined ? '–' : m.homeScore;
    var a = m.awayScore === null || m.awayScore === undefined ? '–' : m.awayScore;

    var meta = [];
    if (m.venue) meta.push('<span>' + ico.pin + esc(m.venue) + '</span>');
    meta.push('<span>' + ico.clock + esc(D.dayLabel(m.kickoff)) + ' · ' + esc(D.fmtTime(m.kickoff)) + '</span>');
    if (m.status === 'live' && m.viewerCount) meta.push('<span>' + ico.eye + esc(m.viewerCount) + ' مشاهد</span>');

    var mid = '';
    if (m.status === 'live') {
      mid = '<div class="score-xl">' + esc(h) + '<span class="sep"> - </span>' + esc(a) + '</div>' +
        (m.minute ? '<div class="min num">' + esc(m.minute) + "'</div>" : '');
    } else if (m.status === 'finished') {
      mid = '<div class="score-xl">' + esc(h) + '<span class="sep"> - </span>' + esc(a) + '</div>' +
        '<div class="min min-quiet">انتهت</div>';
    } else {
      mid = '<div class="score-xl num">' + esc(D.fmtTime(m.kickoff)) + '</div>' +
        '<div class="min min-quiet">' + esc(D.dayLabel(m.kickoff)) + '</div>';
    }

    var seg = '' +
      '<div class="seg" role="tablist" aria-label="أقسام المباراة">' +
        segBtn('events', 'الأحداث', tab) +
        segBtn('stats', 'الإحصائيات', tab) +
        segBtn('lineup', 'التشكيل', tab) +
      '</div>';

    var body = '';
    if (tab === 'events') {
      body = timeline(D.eventsFor(m.id), m);
    } else if (tab === 'stats') {
      body = statsBlock(m.id, home, away);
    } else {
      body = '<div class="card" style="margin-top:12px">' +
        '<div class="note" style="margin-top:0">التشكيل الأساسي والصفوف جوه شاشة «الفريقين والتشكيل».</div>' +
        '<a class="btn" href="#/lineup?id=' + encodeURIComponent(m.id) + '">افتح الفريقين والتشكيل</a>' +
        '</div>';
    }

    return '' +
      '<button class="backbtn" type="button" data-back="1">' + ico.back + ' رجوع</button>' +
      '<div class="dscore">' +
        '<div class="mrow-hd">' +
          '<span class="lg">' + esc(lg ? lg.name : '') + (st ? ' · ' + esc(st.name) : '') + (m.round ? ' · الجولة ' + esc(m.round) : '') + '</span>' +
          statusBadge(m) +
        '</div>' +
        '<div class="teams">' +
          '<div class="tm">' + crest(home, 64) + '<div class="nm">' + esc(home ? home.name : '—') + '</div></div>' +
          '<div class="mid">' + mid + '</div>' +
          '<div class="tm">' + crest(away, 64) + '<div class="nm">' + esc(away ? away.name : '—') + '</div></div>' +
        '</div>' +
        '<div class="dmeta">' + meta.join('') + '</div>' +
      '</div>' +
      seg + body;
  }

  function segBtn(key, label, active) {
    return '<button type="button" role="tab" aria-selected="' + (key === active ? 'true' : 'false') + '" data-tab="' + key + '">' + esc(label) + '</button>';
  }

  function statsBlock(matchId, home, away) {
    var st = D.statsFor(matchId);
    if (!st.teams.length && !st.players.length) {
      return '<div style="margin-top:12px">' + emptyState({
        title: 'مفيش إحصائيات للمباراة دي',
        body: 'الستور مفيهوش صفوف إحصائيات مرتبطة بالمباراة. الأرقام بتظهر أول ما الاستوديو يسجلها.',
        icon: ico.chart
      }) + '</div>';
    }
    var rows = [
      ['possession', 'الاستحواذ', '%'],
      ['shots', 'التسديدات', ''],
      ['shotsOnTarget', 'على المرمى', ''],
      ['corners', 'الركنيات', ''],
      ['fouls', 'الأخطاء', ''],
      ['cards', 'البطاقات', ''],
      ['passAccuracy', 'دقة التمرير', '%']
    ];
    var h = st.teams.filter(function (t) { return t.teamId === (home || {}).id; })[0] || null;
    var a = st.teams.filter(function (t) { return t.teamId === (away || {}).id; })[0] || null;

    var html = '<div class="card" style="margin-top:12px">';
    if (h && a) {
      html += '<div class="stat-names"><span>' + esc((home || {}).name || '') + '</span><span>' + esc((away || {}).name || '') + '</span></div>';
      rows.forEach(function (r) {
        var vh = h[r[0]], va = a[r[0]];
        if (vh === undefined && va === undefined) return;
        var nh = Number(vh) || 0, na = Number(va) || 0;
        var total = nh + na;
        var ph = total > 0 ? Math.round(nh / total * 100) : 50;
        var pa = total > 0 ? 100 - ph : 50;
        html += '' +
          '<div class="stat">' +
            '<div class="stat-hd"><b>' + esc(nh) + (r[2] || '') + '</b><span>' + esc(r[1]) + '</span><b>' + esc(na) + (r[2] || '') + '</b></div>' +
            '<div class="bars">' +
              '<div class="bar b1"><i style="width:' + ph + '%"></i></div>' +
              '<div class="bar b2"><i style="width:' + pa + '%"></i></div>' +
            '</div>' +
          '</div>';
      });
      html += '</div>';
    } else {
      html += '<div class="note" style="margin-top:0">إحصائيات الفريقين مش مكتملة في الستور للمباراة دي.</div></div>';
    }

    if (st.players.length) {
      html += '<div class="section"><div class="sec-hd"><h2>تقييم اللاعبين</h2></div><div class="card pl-stats">';
      st.players.forEach(function (p) {
        var pl = D.player(p.playerId);
        var t = D.team(p.teamId);
        html += '' +
          '<div class="pl-row">' +
            '<span class="nm">' + esc(pl ? pl.name : p.playerId) + (t ? ' <span class="st" style="color:var(--ink-3);font-size:10.5px">· ' + esc(t.name) + '</span>' : '') + '</span>' +
            (p.motm ? '<span class="motm">أفضل لاعب</span>' : '') +
            (p.minutes !== undefined ? '<span class="mins num">' + esc(p.minutes) + "'</span>" : '') +
            (p.rating !== undefined ? '<span class="rt num">' + esc(p.rating) + '</span>' : '') +
          '</div>';
      });
      html += '</div></div>';
    }
    return html;
  }

  function screenLineup(id) {
    var m = D.match(id);
    if (!m) {
      return pageHead('الفريقين والتشكيل', '') + emptyState({
        title: 'المباراة مش موجودة في الستور',
        body: 'مفيش مباراة بالمعرّف ' + id + ' في بيانات الستور الحالية.',
        icon: ico.users
      });
    }
    var home = D.team(m.homeTeamId);
    var away = D.team(m.awayTeamId);
    var html = '' +
      '<button class="backbtn" type="button" data-back="1">' + ico.back + ' تفاصيل المباراة</button>' +
      pageHead('الفريقين والتشكيل', (home ? home.name : '') + ' × ' + (away ? away.name : ''));

    var lh = home ? D.lineup(home.id) : null;
    var la = away ? D.lineup(away.id) : null;

    if (lh || la) {
      html += '<div class="pitch">' +
        '<div class="half"><h4>' + esc((home || {}).name || '') + (lh && lh.formation ? ' · ' + esc(lh.formation) : '') + '</h4>' +
          (lh ? lh.players.map(function (p) {
            var pl = p.playerId ? D.player(p.playerId) : null;
            return '<div class="slot"><span class="jn num">' + esc(pl && pl.number !== undefined ? pl.number : (p.number || '')) + '</span><span class="nm">' + esc(pl ? pl.name : (p.name || '')) + '</span></div>';
          }).join('') : '') +
        '</div>' +
        '<div class="half"><h4>' + esc((away || {}).name || '') + (la && la.formation ? ' · ' + esc(la.formation) : '') + '</h4>' +
          (la ? la.players.map(function (p) {
            var pl = p.playerId ? D.player(p.playerId) : null;
            return '<div class="slot"><span class="jn num">' + esc(pl && pl.number !== undefined ? pl.number : (p.number || '')) + '</span><span class="nm">' + esc(pl ? pl.name : (p.name || '')) + '</span></div>';
          }).join('') : '') +
        '</div>' +
      '</div>';
    } else {
      html += emptyState({
        title: 'التشكيل مش منشور',
        body: 'الستور مفيهوش تشكيل أساسي للمباراة دي. اللي تحت هو صفوف الفريقين المسجّلة في الستور — الأرقام والمراكز زي ما هي.',
        hint: 'لما الاستوديو ينشر التشكيل في state.json، هيظهر هنا على طول.',
        icon: ico.shirt
      });
    }

    [home, away].forEach(function (t) {
      if (!t) return;
      var sq = D.squad(t.id);
      html += '<div class="section">' +
        '<div class="sec-hd"><h2>' + esc(t.name) + '</h2><span class="count">' + sq.length + ' لاعب</span></div>' +
        '<div class="card">' +
          (t.village || t.center
            ? '<div class="note" style="margin-top:0">' + esc([t.village, t.center].filter(Boolean).join(' · ')) + '</div>'
            : '') +
          (sq.length ? squadList(sq) : '<div class="note">مفيش لاعبين مسجّلين للفريق ده في الستور.</div>') +
        '</div>' +
        '<a class="btn ghost" href="#/team?id=' + encodeURIComponent(t.id) + '">صفحة الفريق</a>' +
      '</div>';
    });
    return html;
  }

  function squadList(sq) {
    var groups = {};
    sq.forEach(function (p) {
      var pos = p.position || 'غير محدد';
      (groups[pos] = groups[pos] || []).push(p);
    });
    return Object.keys(groups).map(function (pos) {
      return '<div class="pos-grp"><div class="ph">' + esc(pos) + '</div>' +
        groups[pos].map(function (p) {
          return '<div class="pl-line"><span class="jn num">' + esc(p.number !== undefined ? p.number : '') + '</span>' +
            '<span class="nm">' + esc(p.name) + '</span>' +
            '<span class="st num">' + esc(p.goals || 0) + ' هدف</span></div>';
        }).join('') + '</div>';
    }).join('');
  }

  function screenTeam(id) {
    var t = D.team(id);
    if (!t) {
      return pageHead('الفريق', '') + emptyState({
        title: 'الفريق مش موجود في الستور',
        body: 'مفيش فريق بالمعرّف ' + id + ' في بيانات الستور الحالية.',
        icon: ico.users
      });
    }
    var lg = D.league(t.leagueId);
    var sq = D.squad(t.id);
    var goals = sq.reduce(function (s, p) { return s + (Number(p.goals) || 0); }, 0);
    var assists = sq.reduce(function (s, p) { return s + (Number(p.assists) || 0); }, 0);
    return '' +
      '<button class="backbtn" type="button" data-back="1">' + ico.back + ' رجوع</button>' +
      '<div class="team-hd">' + crest(t, 64) +
        '<div class="tt"><h1>' + esc(t.name) + '</h1>' +
          '<div class="meta">' + esc([lg ? lg.name : '', t.village, t.center].filter(Boolean).join(' · ')) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="stat"><div class="stat-hd"><b class="num">' + esc(sq.length) + '</b><span>لاعبين مسجّلين في الستور</span></div></div>' +
        '<div class="stat"><div class="stat-hd"><b class="num">' + esc(goals) + '</b><span>أهداف اللاعبين</span></div></div>' +
        '<div class="stat"><div class="stat-hd"><b class="num">' + esc(assists) + '</b><span>صناعة أهداف</span></div></div>' +
      '</div>' +
      '<div class="section">' +
        '<div class="sec-hd"><h2>الصفوف</h2><span class="count">' + sq.length + ' لاعب</span></div>' +
        '<div class="card">' + (sq.length ? squadList(sq) : '<div class="note">مفيش لاعبين مسجّلين للفريق ده في الستور.</div>') + '</div>' +
      '</div>';
  }

  function screenEvents() {
    var all = D.matches();
    var ids = all.map(function (m) { return m.id; });
    var rows = [];
    ids.forEach(function (id) {
      D.eventsFor(id).forEach(function (e) { rows.push({ e: e, m: D.match(id) }); });
    });
    rows.sort(function (a, b) {
      var ta = a.e.at ? new Date(a.e.at).getTime() : 0;
      var tb = b.e.at ? new Date(b.e.at).getTime() : 0;
      if (ta !== tb) return tb - ta;
      return (b.e.minute || 0) - (a.e.minute || 0);
    });

    if (!rows.length) {
      return pageHead('آخر الأحداث', '') + emptyState({
        title: 'مفيش أحداث في الستور',
        body: 'مجموعة الأحداث فاضية. كل حدث بيسجّله الاستوديو بيظهر هنا بالدقيقة والفريق واللاعب.',
        icon: ico.events
      });
    }

    var html = pageHead('آخر الأحداث', rows.length + ' ' + (rows.length === 1 ? 'حدث' : 'أحداث') + ' من الستور');
    var byMatch = {};
    rows.forEach(function (r) {
      (byMatch[r.m.id] = byMatch[r.m.id] || []).push(r);
    });
    Object.keys(byMatch).forEach(function (mid) {
      var m = byMatch[mid][0].m;
      var home = D.team(m.homeTeamId), away = D.team(m.awayTeamId);
      html += '<div class="section">' +
        '<a class="card card-link" href="#/match?id=' + encodeURIComponent(m.id) + '">' +
          '<div class="mrow-hd"><span class="lg">' + esc((home ? home.name : '') + ' × ' + (away ? away.name : '')) + '</span>' + statusBadge(m) + '</div>' +
          '<div class="mrow-ft" style="margin-top:0"><span class="ven">' + esc(D.dayLabel(m.kickoff) + ' · ' + D.fmtTime(m.kickoff)) + '</span>' +
            '<span class="tm num">' + esc(m.homeScore) + ' - ' + esc(m.awayScore) + '</span></div>' +
        '</a>' +
        '<div class="card" style="margin-top:8px">' + timeline(byMatch[mid].map(function (r) { return r.e; }), m) + '</div>' +
      '</div>';
    });
    return html;
  }

  function screenSponsors() {
    var list = D.sponsors();
    if (!list.length) {
      return pageHead('الرعاة', '') + emptyState({
        title: 'مفيش رعاة مسجّلين',
        body: 'مجموعة الرعاة فاضية في الستور. أول ما الاستوديو يضيف راعي، هيظهر هنا.',
        icon: ico.sponsors
      });
    }
    var active = list.filter(function (s) { return s.status === 'active'; });
    var other = list.filter(function (s) { return s.status !== 'active'; });
    var stateWord = { active: 'راعي نشط', paused: 'متوقف مؤقتًا', ended: 'انتهى' };

    var html = pageHead('الرعاة', active.length + ' راعي نشط من ' + list.length);
    html += '<div class="section"><div class="sec-hd"><h2>رعاة نشطين</h2><span class="count">' + active.length + '</span></div>' +
      (active.length ? active.map(function (s) { return sponsorCard(s, stateWord); }).join('') : '<div class="card"><div class="note" style="margin-top:0">مفيش راعي بحالة نشط دلوقتي.</div></div>') +
      '</div>';
    if (other.length) {
      html += '<div class="section"><div class="sec-hd"><h2>رعاة تانيين</h2><span class="count">' + other.length + '</span></div>' +
        other.map(function (s) { return sponsorCard(s, stateWord); }).join('') + '</div>';
    }
    return html;
  }

  function sponsorCard(s, stateWord) {
    var st = s.status || 'unknown';
    var word = stateWord[st] || String(st);
    return '' +
      '<div class="card">' +
        '<div class="sp-card">' +
          '<div class="sp-logo" aria-hidden="true">' + esc(String(s.name || '؟').slice(0, 1)) + '</div>' +
          '<div class="body">' +
            '<div class="nm">' + esc(s.name) + '</div>' +
            '<div class="cat">' + esc(s.category || '') + '</div>' +
            '<div class="sp-state" data-s="' + esc(st) + '"><i class="d"></i>' + esc(word) +
              (s.since ? ' · من ' + esc(D.fmtDate(s.since)) : '') +
            '</div>' +
          '</div>' +
          (s.tier ? '<span class="tier">' + esc(s.tier) + '</span>' : '') +
        '</div>' +
      '</div>';
  }

  function pageHead(title, sub) {
    return '<div class="page-hd"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div>';
  }

  function section(title, count, inner) {
    return '<div class="section"><div class="sec-hd"><h2>' + esc(title) + '</h2>' +
      (count !== undefined && count !== null ? '<span class="count">' + esc(count) + '</span>' : '') +
      '</div>' + inner + '</div>';
  }

  window.OMR = {
    esc: esc,
    ico: ico,
    crest: crest,
    matches: screenMatches,
    live: screenLive,
    match: screenMatch,
    lineup: screenLineup,
    team: screenTeam,
    events: screenEvents,
    sponsors: screenSponsors,
    emptyState: emptyState,
    pageHead: pageHead
  };
})();
