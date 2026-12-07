/* ============================================================
   OM AGARM SPORTS — تطبيق المشاهدين
   طبقة البيانات: بتقرا نفس شكل store-export.json، وبتدمج
   state.json بتاع الاستوديو لو متاح على نفس الشبكة.
   مفيش أي رقم مكتوب بالإيد هنا — كل حاجة من الستور.
   ============================================================ */
(function () {
  'use strict';

  var LS_STORE = 'omag-viewer-store-v1';
  var LS_LIVE_URL = 'omag-viewer-live-url-v1';

  /* نفس مسارات الاستوديو على نفس السيرفر، بالترتيب */
  var STORE_URLS = ['../data/store-export.json', './data/store-export.json'];
  var SNAPSHOT_URL = 'assets/data/store-snapshot.json';
  var LIVE_CANDIDATES = ['../data/state.json', './state.json'];

  var S = {
    ready: false,
    store: null,            /* {generatedAt, source, version, collections} */
    storeAt: null,          /* وقت آخر تحميل ناجح للستور */
    storeSource: null,      /* 'network' | 'cache' | 'snapshot' */
    storeError: null,
    live: null,             /* الحالة اللحظية المطبَّعة */
    liveAt: null,
    liveUrl: null,
    liveError: null,
    liveState: 'none',      /* 'none' | 'live' | 'stale' | 'unavailable' */
    online: navigator.onLine,
    idx: {}
  };

  /* ---------------- helpers ---------------- */
  function byId(list, id) {
    if (!list) return null;
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }
  function col(name) {
    return (S.store && S.store.collections && S.store.collections[name]) || [];
  }

  function tz() {
    var g = byId(col('config'), 'general');
    return (g && g.tz) || 'Africa/Cairo';
  }

  function dtf(opts) {
    try {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', Object.assign({ timeZone: tz() }, opts));
    } catch (e) {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', opts);
    }
  }

  function fmtTime(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return dtf({ hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
  }
  function fmtClock(ts) {
    var d = ts instanceof Date ? ts : new Date(ts);
    if (isNaN(d)) return '';
    return dtf({ hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(d);
  }
  function dayKey(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return dtf({ year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return dtf({ day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  function dayLabel(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var now = new Date();
    var a = dayKey(iso), b = dayKey(now.toISOString());
    var t = new Date(now.getTime() + 86400000).toISOString();
    var y = new Date(now.getTime() - 86400000).toISOString();
    if (a === b) return 'اليوم';
    if (a === dayKey(t)) return 'غدًا';
    if (a === dayKey(y)) return 'أمس';
    return dtf({ weekday: 'long', day: 'numeric', month: 'long' }).format(d);
  }
  function dayLabelShort(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return dtf({ weekday: 'long', day: 'numeric', month: 'short' }).format(d);
  }

  /* ---------------- store ---------------- */
  function acceptStore(data, source) {
    if (!data || !data.collections || typeof data.collections !== 'object') return false;
    S.store = data;
    S.storeSource = source;
    if (source === 'network') S.storeAt = new Date();
    if (source === 'cache' && !S.storeAt) S.storeAt = new Date();
    buildIdx();
    return true;
  }

  function buildIdx() {
    S.idx = {};
    ['leagues', 'teams', 'players', 'matches', 'sponsors', 'seasons', 'stages',
      'news', 'highlights', 'ads', 'placements', 'events', 'matchStats'].forEach(function (n) {
      var map = {};
      col(n).forEach(function (r) { if (r && r.id) map[r.id] = r; });
      S.idx[n] = map;
    });
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(LS_STORE);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.data) return null;
      S.storeAt = o.at ? new Date(o.at) : null;
      return o.data;
    } catch (e) { return null; }
  }
  function writeCache(data) {
    try {
      localStorage.setItem(LS_STORE, JSON.stringify({ at: new Date().toISOString(), data: data }));
    } catch (e) { /* الكاش ممتلئ — مش مشكلة، الستور نفسه لسه في الميموري */ }
  }

  function fetchJSON(url, ms) {
    return new Promise(function (resolve, reject) {
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var t = setTimeout(function () { if (ctl) ctl.abort(); reject(new Error('timeout')); }, ms || 7000);
      fetch(url, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (j) { clearTimeout(t); resolve(j); })
        .catch(function (e) { clearTimeout(t); reject(e); });
    });
  }

  function loadStore() {
    var urls = STORE_URLS.slice();
    var i = 0;
    function next() {
      if (i >= urls.length) return Promise.reject(new Error('no store url'));
      var u = urls[i++];
      return fetchJSON(u, 8000).then(function (d) {
        if (acceptStore(d, 'network')) { writeCache(d); return true; }
        throw new Error('bad store shape');
      }).catch(function (e) { S.storeError = String(e && e.message || e); return next(); });
    }
    return next().catch(function () {
      var cached = readCache();
      if (cached && acceptStore(cached, 'cache')) return true;
      return fetchJSON(SNAPSHOT_URL, 6000).then(function (d) {
        if (acceptStore(d, 'snapshot')) return true;
        throw new Error('snapshot bad');
      });
    });
  }

  /* ---------------- live state (studio) ---------------- */
  function liveUrl() {
    var q = null;
    try { q = new URLSearchParams(location.search).get('live'); } catch (e) {}
    if (q) { try { localStorage.setItem(LS_LIVE_URL, q); } catch (e) {} return q; }
    try {
      var saved = localStorage.getItem(LS_LIVE_URL);
      if (saved) return saved;
    } catch (e) {}
    return LIVE_CANDIDATES[0];
  }

  function num(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }

  /* بيقبل: شكل store-export كامل، أو {match}, أو {matches:[…]}، أو مباراة واحدة */
  function normalizeLive(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var matches = [];
    if (raw.collections && Array.isArray(raw.collections.matches)) matches = raw.collections.matches;
    else if (Array.isArray(raw.matches)) matches = raw.matches;
    else if (raw.match && typeof raw.match === 'object') matches = [raw.match];
    else if (raw.matchId || raw.homeScore !== undefined || raw.score !== undefined) matches = [raw];

    var events = [];
    if (raw.collections && Array.isArray(raw.collections.events)) events = raw.collections.events;
    else if (Array.isArray(raw.events)) events = raw.events;
    else if (raw.match && Array.isArray(raw.match.events)) events = raw.match.events;

    var out = { matches: [], events: [], lineup: raw.lineup || null, updatedAt: raw.updatedAt || raw.at || null };
    var single = matches.length === 1 ? matches[0] : null;

    matches.forEach(function (m) {
      if (!m) return;
      var hs = num(m.homeScore), as = num(m.awayScore);
      var scoreArr = Array.isArray(m.score) ? m.score : null;
      if (scoreArr) { hs = num(scoreArr[0]); as = num(scoreArr[1]); }
      var minute = num(m.minute);
      if (minute === null && num(m.clock) !== null) minute = Math.floor(num(m.clock) / 60);
      out.matches.push({
        id: m.id || m.matchId || (single && m.matchId) || null,
        status: m.status || (m.running || m.onAir ? 'live' : null),
        homeScore: hs,
        awayScore: as,
        minute: minute,
        half: num(m.half),
        streamStatus: m.streamStatus || null,
        viewerCount: num(m.viewerCount),
        venue: m.venue || null
      });
    });

    events.forEach(function (e) {
      if (!e) return;
      var minute = num(e.minute);
      if (minute === null && typeof e.m === 'string') minute = parseInt(e.m, 10);
      var kind = e.kind || e.type || 'info';
      var teamId = e.teamId || null;
      if (!teamId && e.team === 'home' && single) teamId = single.homeTeamId || null;
      if (!teamId && e.team === 'away' && single) teamId = single.awayTeamId || null;
      var playerName = e.playerName || (e.p && (e.p.ar || e.p.en)) || null;
      out.events.push({
        id: e.id || null,
        matchId: e.matchId || (single ? (single.id || single.matchId) : null),
        minute: minute,
        half: num(e.half),
        kind: kind,
        teamId: teamId,
        playerId: e.playerId || null,
        playerName: playerName,
        note: e.note || e.desc || null,
        at: e.at || null
      });
    });

    return out;
  }

  function refreshLive() {
    var url = liveUrl();
    S.liveUrl = url;
    return fetchJSON(url, 4000).then(function (raw) {
      var n = normalizeLive(raw);
      if (!n) throw new Error('state.json shape غير معروف');
      S.live = n;
      S.liveAt = new Date();
      S.liveError = null;
      S.liveState = 'live';
      return n;
    }).catch(function (e) {
      S.liveError = String(e && e.message || e);
      S.liveState = S.live ? 'stale' : 'unavailable';
      return null;
    });
  }

  function setLiveUrl(u) {
    try {
      if (u) localStorage.setItem(LS_LIVE_URL, u);
      else localStorage.removeItem(LS_LIVE_URL);
    } catch (e) {}
    S.live = null; S.liveAt = null; S.liveState = 'none';
    return refreshLive();
  }

  /* ---------------- merged view of matches ---------------- */
  function liveFor(matchId) {
    if (!S.live) return null;
    var found = null;
    S.live.matches.forEach(function (m) {
      if (m.id === matchId) found = m;
    });
    if (!found && S.live.matches.length === 1) {
      var only = S.live.matches[0];
      if (!only.id) found = only;
    }
    return found;
  }

  function liveAge() {
    return S.liveAt ? Math.round((Date.now() - S.liveAt.getTime()) / 1000) : null;
  }

  function matches() {
    var list = col('matches').slice();
    list.forEach(function (m) {
      var l = liveFor(m.id);
      m._live = !!l;
      if (l) {
        if (l.homeScore !== null) m.homeScore = l.homeScore;
        if (l.awayScore !== null) m.awayScore = l.awayScore;
        if (l.minute !== null) m.minute = l.minute;
        if (l.half !== null) m.half = l.half;
        if (l.status) m.status = l.status;
        if (l.streamStatus) m.streamStatus = l.streamStatus;
        if (l.viewerCount !== null) m.viewerCount = l.viewerCount;
        if (l.venue) m.venue = l.venue;
      }
    });
    return list;
  }

  function match(id) {
    var base = S.idx.matches[id] || null;
    if (!base) return null;
    var out = Object.assign({}, base);
    var l = liveFor(id);
    out._live = !!l;
    if (l) {
      if (l.homeScore !== null) out.homeScore = l.homeScore;
      if (l.awayScore !== null) out.awayScore = l.awayScore;
      if (l.minute !== null) out.minute = l.minute;
      if (l.half !== null) out.half = l.half;
      if (l.status) out.status = l.status;
      if (l.streamStatus) out.streamStatus = l.streamStatus;
      if (l.viewerCount !== null) out.viewerCount = l.viewerCount;
      if (l.venue) out.venue = l.venue;
    }
    return out;
  }

  function eventsFor(matchId) {
    var list = col('events').filter(function (e) { return e && e.matchId === matchId; }).slice();
    if (S.live && S.live.events.length) {
      S.live.events.forEach(function (e) {
        if (e.matchId && e.matchId !== matchId) return;
        if (!e.matchId && matchId !== currentLiveMatchId()) return;
        if (e.id && byId(list, e.id)) return;
        var dup = list.some(function (x) {
          return x.minute === e.minute && x.kind === e.kind &&
            (x.playerId || '') === (e.playerId || '') && (x.teamId || '') === (e.teamId || '');
        });
        if (!dup) list.push(e);
      });
    }
    list.sort(function (a, b) {
      var ta = a.at ? new Date(a.at).getTime() : 0;
      var tb = b.at ? new Date(b.at).getTime() : 0;
      if (ta && tb && ta !== tb) return ta - tb;
      return (a.minute || 0) - (b.minute || 0);
    });
    return list;
  }

  function currentLiveMatchId() {
    var live = col('matches').filter(function (m) { return m && m.status === 'live'; });
    if (live.length) return live[0].id;
    if (S.live && S.live.matches.length === 1) return S.live.matches[0].id;
    return null;
  }

  function statsFor(matchId) {
    var rows = col('matchStats').filter(function (s) { return s && s.matchId === matchId; });
    return {
      teams: rows.filter(function (s) { return !s.playerId && s.possession !== undefined; }),
      players: rows.filter(function (s) { return !!s.playerId; })
    };
  }

  function team(id) { return S.idx.teams[id] || null; }
  function league(id) { return S.idx.leagues[id] || null; }
  function stage(id) { return S.idx.stages[id] || null; }
  function season(id) { return S.idx.seasons[id] || null; }
  function player(id) { return S.idx.players[id] || null; }

  function squad(teamId) {
    return col('players').filter(function (p) { return p && p.teamId === teamId; })
      .sort(function (a, b) { return (a.number || 99) - (b.number || 99); });
  }

  function lineup(teamId) {
    if (!S.live || !S.live.lineup) return null;
    var L = S.live.lineup;
    if (Array.isArray(L)) {
      var mine = L.filter(function (x) { return x && (!x.teamId || x.teamId === teamId); });
      return mine.length ? { players: mine, formation: null } : null;
    }
    if (L[teamId]) return { players: L[teamId].players || L[teamId], formation: L[teamId].formation || null };
    return null;
  }

  function sponsors() {
    var statusRank = { active: 0, paused: 1, ended: 2 };
    var tierRank = { 'ذهبي': 0, 'فضي': 1, 'برونزي': 2 };
    function r(map, v, dflt) { return map[v] === undefined ? dflt : map[v]; }
    return col('sponsors').slice().sort(function (a, b) {
      var ra = r(statusRank, a.status, 3), rb = r(statusRank, b.status, 3);
      if (ra !== rb) return ra - rb;
      var ta = r(tierRank, a.tier, 9), tb = r(tierRank, b.tier, 9);
      if (ta !== tb) return ta - tb;
      return String(a.name || '').localeCompare(String(b.name || ''), 'ar');
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    window.addEventListener('online', function () { S.online = true; });
    window.addEventListener('offline', function () { S.online = false; });
    return loadStore().then(function () {
      S.ready = true;
      return refreshLive();
    });
  }

  window.OMV = {
    S: S,
    boot: boot,
    refreshLive: refreshLive,
    setLiveUrl: setLiveUrl,
    liveUrl: liveUrl,
    liveAge: liveAge,
    matches: matches,
    match: match,
    eventsFor: eventsFor,
    statsFor: statsFor,
    currentLiveMatchId: currentLiveMatchId,
    team: team,
    league: league,
    stage: stage,
    season: season,
    player: player,
    squad: squad,
    lineup: lineup,
    sponsors: sponsors,
    col: col,
    byId: byId,
    fmtTime: fmtTime,
    fmtClock: fmtClock,
    fmtDate: fmtDate,
    dayLabel: dayLabel,
    dayLabelShort: dayLabelShort,
    tz: tz
  };
})();
