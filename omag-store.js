/* ============================================================
   OM AGARM SPORTS — shared store
   One model for every product. Nothing else keeps its own data.

     window.OMAG.store.get(collection)
     window.OMAG.store.getById(collection, id)
     window.OMAG.store.upsert(collection, obj)
     window.OMAG.store.remove(collection, id)
     window.OMAG.store.subscribe(fn)     -> unsubscribe()

   Persistence: localStorage key "omag-store-v1", seeded once from SEED.
   Every mutation appends to auditLog and notifies subscribers.

   Rule from the brief: a product never invents a field. If something is
   missing here it goes back to the spec, not into a screen.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'omag-store-v1';
  var VERSION = 1;

  /* ---------- seed ---------- */

  var SEED = {
    config: [
      { id: 'general', scope: 'عام', siteName: 'OM AGARM SPORTS', lang: 'ar', tz: 'Africa/Cairo', currency: 'EGP', dateFormat: 'DD/MM/YYYY' },
      { id: 'stream', scope: 'بث', provider: 'RTMP', bitrateKbps: 6200, targetRes: '1080p50', latency: 'low', autoRecord: true, dvrMinutes: 120 },
      { id: 'security', scope: 'أمان', twoFactor: true, sessionMinutes: 45, ipAllowlist: [], passwordPolicy: 'min12+symbol' }
    ],

    leagues: [
      { id: 'LG-01', name: 'دوري مراكز الشرقية', en: 'Sharqia Centres League', level: 'مركز', center: 'الزقازيق', governorate: 'الشرقية', logo: null, color: '#FFB627', seasonId: 'SN-01' },
      { id: 'LG-02', name: 'دوري قرى الزقازيق', en: 'Zagazig Villages League', level: 'قرية', center: 'الزقازيق', governorate: 'الشرقية', logo: null, color: '#17BFA6', seasonId: 'SN-02' },
      { id: 'LG-03', name: 'دوري محافظة الشرقية', en: 'Sharqia Governorate League', level: 'محافظة', center: 'الزقازيق', governorate: 'الشرقية', logo: null, color: '#5B8DEF', seasonId: 'SN-03' }
    ],

    seasons: [
      { id: 'SN-01', leagueId: 'LG-01', name: '٢٠٢٥/٢٠٢٦', from: '2025-09-12', to: '2026-05-30' },
      { id: 'SN-02', leagueId: 'LG-02', name: '٢٠٢٥/٢٠٢٦', from: '2025-10-03', to: '2026-04-18' },
      { id: 'SN-03', leagueId: 'LG-03', name: '٢٠٢٥/٢٠٢٦', from: '2025-11-01', to: '2026-06-12' }
    ],

    groups: [
      { id: 'GR-01', seasonId: 'SN-01', name: 'المجموعة أ', en: 'Group A', order: 1 },
      { id: 'GR-02', seasonId: 'SN-01', name: 'المجموعة ب', en: 'Group B', order: 2 }
    ],

    stages: [
      { id: 'ST-01', seasonId: 'SN-01', name: 'الدور الأول', order: 1 },
      { id: 'ST-02', seasonId: 'SN-01', name: 'نصف النهائي', order: 2 },
      { id: 'ST-03', seasonId: 'SN-01', name: 'النهائي', order: 3 }
    ],

    teams: [
      { id: 'TM-01', leagueId: 'LG-01', name: 'شباب كفر الحاج علي', en: 'Shabab Kafr El-Hag Ali', crest: null, colors: ['#E30613', '#F5F1E8'], village: 'كفر الحاج علي', center: 'الزقازيق' },
      { id: 'TM-02', leagueId: 'LG-01', name: 'اتحاد ميت راضي', en: 'Ittihad Mit Rady', crest: null, colors: ['#F5F1E8', '#0B0F14'], village: 'ميت راضي', center: 'الزقازيق' },
      { id: 'TM-03', leagueId: 'LG-01', name: 'نجوم منيا القمح', en: 'Nogoom Minya El-Qamh', crest: null, colors: ['#17BFA6', '#0B0F14'], village: 'منيا القمح', center: 'منيا القمح' },
      { id: 'TM-04', leagueId: 'LG-01', name: 'أهلي أبو كبير', en: 'Ahly Abu Kebir', crest: null, colors: ['#FFB627', '#0B0F14'], village: 'أبو كبير', center: 'أبو كبير' },
      { id: 'TM-05', leagueId: 'LG-02', name: 'شباب ههيا', en: 'Shabab Hehya', crest: null, colors: ['#5B8DEF', '#F5F1E8'], village: 'ههيا', center: 'ههيا' },
      { id: 'TM-06', leagueId: 'LG-02', name: 'اتحاد ديرب نجم', en: 'Ittihad Diarb Negm', crest: null, colors: ['#8FB6FF', '#0B0F14'], village: 'ديرب نجم', center: 'ديرب نجم' },
      { id: 'TM-07', leagueId: 'LG-02', name: 'أولاد أبو حماد', en: 'Awlad Abu Hammad', crest: null, colors: ['#C9A227', '#0B0F14'], village: 'أبو حماد', center: 'أبو حماد' },
      { id: 'TM-08', leagueId: 'LG-03', name: 'منتخب فاقوس', en: 'Faqous Select', crest: null, colors: ['#B9C4D4', '#0B0F14'], village: 'فاقوس', center: 'فاقوس' }
    ],

    players: [
      { id: 'PL-01', teamId: 'TM-01', seasonId: 'SN-01', name: 'محمد السيد', number: 9, position: 'مهاجم', goals: 14, assists: 3, photo: null },
      { id: 'PL-02', teamId: 'TM-01', seasonId: 'SN-01', name: 'أحمد فتحي', number: 10, position: 'وسط', goals: 6, assists: 11, photo: null },
      { id: 'PL-03', teamId: 'TM-01', seasonId: 'SN-01', name: 'كريم عبد الله', number: 1, position: 'حارس', goals: 0, assists: 0, photo: null },
      { id: 'PL-04', teamId: 'TM-02', seasonId: 'SN-01', name: 'يوسف رمضان', number: 7, position: 'جناح', goals: 9, assists: 5, photo: null },
      { id: 'PL-05', teamId: 'TM-02', seasonId: 'SN-01', name: 'عمر حسن', number: 4, position: 'دفاع', goals: 1, assists: 2, photo: null },
      { id: 'PL-06', teamId: 'TM-03', seasonId: 'SN-01', name: 'زياد مصطفى', number: 11, position: 'جناح', goals: 8, assists: 4, photo: null },
      { id: 'PL-07', teamId: 'TM-04', seasonId: 'SN-01', name: 'سيف الدين عادل', number: 8, position: 'وسط', goals: 5, assists: 7, photo: null }
    ],

    /* matches.status (scheduled|live|finished|postponed|cancelled) and
       matches.streamStatus (off|on_air|paused|ended) move independently:
       starting a match is not starting the stream. */
    matches: [
      { id: 'MT-01', leagueId: 'LG-01', seasonId: 'SN-01', stageId: 'ST-01', round: 6, homeTeamId: 'TM-01', awayTeamId: 'TM-02', kickoff: '2026-12-07T16:00:00+02:00', venue: 'ملعب مركز الزقازيق', status: 'live', homeScore: 2, awayScore: 1, minute: 67, half: 2, streamStatus: 'on_air', viewerCount: 1284, events: [] },
      { id: 'MT-02', leagueId: 'LG-01', seasonId: 'SN-01', stageId: 'ST-01', round: 6, homeTeamId: 'TM-03', awayTeamId: 'TM-04', kickoff: '2026-12-07T21:00:00+02:00', venue: 'ملعب منيا القمح', status: 'scheduled', homeScore: 0, awayScore: 0, minute: 0, half: 0, streamStatus: 'off', viewerCount: 0, events: [] },
      { id: 'MT-03', leagueId: 'LG-02', seasonId: 'SN-02', stageId: 'ST-01', round: 4, homeTeamId: 'TM-05', awayTeamId: 'TM-06', kickoff: '2026-12-06T18:00:00+02:00', venue: 'ملعب ههيا', status: 'finished', homeScore: 1, awayScore: 1, minute: 90, half: 2, streamStatus: 'off', viewerCount: 0, events: [] }
    ],

    matchStats: [
      { id: 'MS-01', matchId: 'MT-01', teamId: 'TM-01', possession: 58, shots: 12, shotsOnTarget: 6, corners: 5, fouls: 8, cards: 1, passAccuracy: 84 },
      { id: 'MS-02', matchId: 'MT-01', teamId: 'TM-02', possession: 42, shots: 7, shotsOnTarget: 3, corners: 2, fouls: 11, cards: 2, passAccuracy: 77 },
      { id: 'MS-03', matchId: 'MT-01', playerId: 'PL-01', teamId: 'TM-01', rating: 8.4, minutes: 67, motm: true },
      { id: 'MS-04', matchId: 'MT-01', playerId: 'PL-04', teamId: 'TM-02', rating: 7.1, minutes: 67, motm: false }
    ],

    events: [
      { id: 'EV-01', matchId: 'MT-01', kind: 'goal', minute: 23, half: 1, teamId: 'TM-01', playerId: 'PL-01', note: 'تسديدة من داخل المنطقة', at: '2026-12-07T16:23:00+02:00', by: 'US-03' },
      { id: 'EV-02', matchId: 'MT-01', kind: 'goal', minute: 41, half: 1, teamId: 'TM-02', playerId: 'PL-04', note: 'ركلة جزاء', at: '2026-12-07T16:41:00+02:00', by: 'US-03' },
      { id: 'EV-03', matchId: 'MT-01', kind: 'yellow', minute: 55, half: 2, teamId: 'TM-02', playerId: 'PL-05', note: 'إنذار', at: '2026-12-07T17:10:00+02:00', by: 'US-03' },
      { id: 'EV-04', matchId: 'MT-01', kind: 'goal', minute: 62, half: 2, teamId: 'TM-01', playerId: 'PL-02', note: 'رأسية من ركلة ركنية', at: '2026-12-07T17:17:00+02:00', by: 'US-03' },
      { id: 'EV-05', matchId: 'MT-01', kind: 'correction', minute: 62, half: 2, teamId: 'TM-01', playerId: 'PL-02', note: 'تصحيح: الهدف لصالح كفر الحاج علي', at: '2026-12-07T17:18:00+02:00', by: 'US-01' }
    ],

    users: [
      { id: 'US-01', name: 'محمد الحصري', phone: '+201039595136', email: null, role: 'admin', status: 'active', lastSeen: '2026-12-07T15:40:00+02:00', avatar: null },
      { id: 'US-02', name: 'محمود عبد الحميد', phone: null, email: 'director@omagarm.test', role: 'director', status: 'active', lastSeen: '2026-12-07T15:12:00+02:00', avatar: null },
      { id: 'US-03', name: 'هشام كمال', phone: null, email: 'operator@omagarm.test', role: 'operator', status: 'active', lastSeen: '2026-12-07T14:58:00+02:00', avatar: null },
      { id: 'US-04', name: 'سارة منصور', phone: null, email: 'sponsor@omagarm.test', role: 'sponsor_manager', status: 'active', lastSeen: '2026-12-07T13:20:00+02:00', avatar: null }
    ],

    roles: [
      { id: 'RL-01', name: 'مدير النظام', matrix: { dashboard: { view: true, edit: true, approve: true }, matches: { view: true, edit: true, approve: true }, sponsors: { view: true, edit: true, approve: true }, studio: { view: true, edit: true, approve: true }, users: { view: true, edit: true, approve: true } } },
      { id: 'RL-02', name: 'مدير الاستوديو', matrix: { dashboard: { view: true, edit: false, approve: false }, matches: { view: true, edit: true, approve: false }, sponsors: { view: true, edit: false, approve: false }, studio: { view: true, edit: true, approve: true }, users: { view: false, edit: false, approve: false } } },
      { id: 'RL-03', name: 'مشغّل', matrix: { dashboard: { view: true, edit: false, approve: false }, matches: { view: true, edit: true, approve: false }, sponsors: { view: false, edit: false, approve: false }, studio: { view: true, edit: false, approve: false }, users: { view: false, edit: false, approve: false } } },
      { id: 'RL-04', name: 'مسؤول رعاية', matrix: { dashboard: { view: true, edit: false, approve: false }, matches: { view: true, edit: false, approve: false }, sponsors: { view: true, edit: true, approve: true }, studio: { view: false, edit: false, approve: false }, users: { view: false, edit: false, approve: false } } }
    ],

    permissions: [
      { id: 'PM-01', module: 'dashboard', action: 'view', roles: ['RL-01', 'RL-02', 'RL-03', 'RL-04'] },
      { id: 'PM-02', module: 'matches', action: 'edit', roles: ['RL-01', 'RL-02', 'RL-03'] },
      { id: 'PM-03', module: 'sponsors', action: 'approve', roles: ['RL-01', 'RL-04'] },
      { id: 'PM-04', module: 'users', action: 'edit', roles: ['RL-01'] }
    ],

    favorites: [
      { id: 'FV-01', userId: 'US-01', teamId: 'TM-01' },
      { id: 'FV-02', userId: 'US-01', teamId: 'TM-03' }
    ],

    views: [
      { id: 'VW-01', userId: 'US-01', matchId: 'MT-01', at: '2026-12-07T16:01:00+02:00', minutesWatched: 52 },
      { id: 'VW-02', userId: 'US-03', matchId: 'MT-03', at: '2026-12-06T18:02:00+02:00', minutesWatched: 88 }
    ],

    news: [
      { id: 'NW-01', title: 'انطلاق دوري مراكز الشرقية الجمعة', body: 'تنطلق الجمعة أولى مباريات دوري مراكز الشرقية على ملعب مركز الزقازيق.', image: null, date: '2026-12-05', author: 'US-01', tags: ['الدوري', 'الشرقية'], status: 'published' },
      { id: 'NW-02', title: 'نايل تيليكوم راعٍ رسمي للموسم', body: 'أعلنت المنصة عن شراكة مع نايل تيليكوم كراعٍ رسمي للموسم الحالي.', image: null, date: '2026-12-03', author: 'US-04', tags: ['رعاية'], status: 'published' }
    ],

    /* highlights = what viewers can watch. Studio working files never enter the store. */
    highlights: [
      { id: 'HL-01', matchId: 'MT-03', duration: 95, views: 3120, thumb: null, videoRef: 'HL-MT-03-01' }
    ],

    notifications: [
      { id: 'NT-01', userId: 'US-01', type: 'match_started', read: false, link: '#/match?id=MT-01', at: '2026-12-07T16:00:00+02:00' },
      { id: 'NT-02', userId: 'US-01', type: 'contract_expiring', read: false, link: '#/contract?id=CT-02', at: '2026-12-07T09:00:00+02:00' }
    ],

    ads: [
      { id: 'AD-01', name: 'نايل تيليكوم — بانر رئيسي', slot: 'home_top', active: true },
      { id: 'AD-02', name: 'جهينة — فواصل المباريات', slot: 'match_break', active: true },
      { id: 'AD-03', name: 'ببسي — شريط المشاهدة', slot: 'player_overlay', active: false }
    ],

    placements: [
      { id: 'PL-AC-01', adId: 'AD-01', slot: 'home_top', impressions: 41200, clicks: 1180, from: '2026-11-01', to: '2026-12-31' },
      { id: 'PL-AC-02', adId: 'AD-02', slot: 'match_break', impressions: 18700, clicks: 640, from: '2026-11-15', to: '2027-01-15' }
    ],

    sponsors: [
      { id: 'SP-041', name: 'نايل تيليكوم', category: 'اتصالات', tier: 'ذهبي', status: 'active', logo: null, since: '2025-11-01' },
      { id: 'SP-042', name: 'جهينة', category: 'مشروبات وأغذية', tier: 'فضي', status: 'active', logo: null, since: '2025-12-01' },
      { id: 'SP-043', name: 'ببسي', category: 'مشروبات وأغذية', tier: 'برونزي', status: 'paused', logo: null, since: '2026-01-10' },
      { id: 'SP-044', name: 'طلعت مصطفى', category: 'عقارات', tier: 'ذهبي', status: 'active', logo: null, since: '2026-02-01' },
      { id: 'SP-045', name: 'إتصالات مصر', category: 'اتصالات', tier: 'فضي', status: 'ended', logo: null, since: '2025-06-01' }
    ],

    assets: [
      { id: 'AS-01', name: 'بانر رئيسي — 1920×600', type: 'banner', sponsorId: 'SP-041', url: null, sizeKb: 420, status: 'approved' },
      { id: 'AS-02', name: 'فواصل — 1080×1920', type: 'break', sponsorId: 'SP-042', url: null, sizeKb: 310, status: 'approved' },
      { id: 'AS-03', name: 'شعار شريط المشاهدة', type: 'bug', sponsorId: 'SP-041', url: null, sizeKb: 42, status: 'review' }
    ],

    contracts: [
      { id: 'CT-01', sponsorId: 'SP-041', tier: 'ذهبي', value: 480000, currency: 'EGP', from: '2025-11-01', to: '2026-10-31', status: 'active', signedAt: '2025-10-20' },
      { id: 'CT-02', sponsorId: 'SP-042', tier: 'فضي', value: 220000, currency: 'EGP', from: '2025-12-01', to: '2026-12-15', status: 'expiring', signedAt: '2025-11-25' },
      { id: 'CT-03', sponsorId: 'SP-043', tier: 'برونزي', value: 90000, currency: 'EGP', from: '2026-01-10', to: '2026-07-10', status: 'paused', signedAt: '2026-01-05' },
      { id: 'CT-04', sponsorId: 'SP-045', tier: 'فضي', value: 150000, currency: 'EGP', from: '2025-06-01', to: '2026-05-31', status: 'ended', signedAt: '2025-05-18' }
    ],

    obligations: [
      { id: 'OB-01', contractId: 'CT-01', kind: 'بانر', qty: 12, delivered: 9, due: '2026-12-31', status: 'on_track' },
      { id: 'OB-02', contractId: 'CT-01', kind: 'ذكر في البث', qty: 24, delivered: 18, due: '2026-12-31', status: 'on_track' },
      { id: 'OB-03', contractId: 'CT-02', kind: 'فواصل', qty: 8, delivered: 2, due: '2026-12-15', status: 'at_risk' }
    ],

    asRun: [
      { id: 'AR-01', matchId: 'MT-01', position: 1, assetId: 'AS-01', sponsorId: 'SP-041', enteredAt: '2026-12-07T15:58:10+02:00', exitedAt: '2026-12-07T15:58:40+02:00', duration: 30, operator: 'US-03', verified: true, verifiedBy: 'US-02', verifiedAt: '2026-12-07T15:59:05+02:00', closedReason: 'completed' },
      { id: 'AR-02', matchId: 'MT-01', position: 2, assetId: 'AS-02', sponsorId: 'SP-042', enteredAt: '2026-12-07T16:15:00+02:00', exitedAt: '2026-12-07T16:15:15+02:00', duration: 15, operator: 'US-03', verified: false, verifiedBy: null, verifiedAt: null, closedReason: 'pending' }
    ],

    auditLog: [
      { id: 'AU-01', at: '2026-12-07T15:58:10+02:00', actor: 'US-03', action: 'asRun.upsert', target: 'AR-01', note: 'إدخال بانر نايل تيليكوم' }
    ]
  };

  /* ---------- state ---------- */

  var COLLECTIONS = Object.keys(SEED);
  var state = null;
  var subs = [];

  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }

  function seedState() {
    var s = {};
    COLLECTIONS.forEach(function (c) { s[c] = clone(SEED[c]); });
    return s;
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version === VERSION && parsed.data) {
          // a collection added after the visitor's first visit is filled from the seed
          COLLECTIONS.forEach(function (c) {
            if (!parsed.data[c]) parsed.data[c] = clone(SEED[c]);
          });
          return parsed.data;
        }
      }
    } catch (e) { /* private mode, quota, bad json: fall through to the seed */ }
    return seedState();
  }

  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ version: VERSION, savedAt: new Date().toISOString(), data: state }));
    } catch (e) { /* storage unavailable: the session still works in memory */ }
  }

  function notify(reason, detail) {
    var snap = clone(state);
    subs.slice().forEach(function (fn) {
      try { fn(snap, reason, detail); } catch (e) { if (window.console) console.error('OMAG.store subscriber failed', e); }
    });
  }

  function ensure(collection) {
    if (COLLECTIONS.indexOf(collection) === -1) {
      throw new Error('OMAG.store: unknown collection "' + collection + '"');
    }
    return state[collection];
  }

  function nextId(collection) {
    var list = state[collection];
    // keep the id shape the seed already uses (MT-01, SP-041, ...)
    var sample = list.length ? String(list[list.length - 1].id) : '';
    var prefix = sample.indexOf('-') > 0 ? sample.split('-')[0] : collection.slice(0, 2).toUpperCase();
    var widest = 2;
    list.forEach(function (r) {
      var tail = String(r.id).split('-')[1];
      if (tail && tail.length > widest) widest = tail.length;
    });
    var n = list.length + 1;
    var id;
    do { id = prefix + '-' + String(n).padStart(widest, '0'); n++; } while (list.some(function (r) { return r.id === id; }));
    return id;
  }

  function log(actor, action, target, note) {
    state.auditLog.unshift({
      id: 'AU-' + String(state.auditLog.length + 1).padStart(3, '0'),
      at: new Date().toISOString(),
      actor: actor || 'system',
      action: action,
      target: target,
      note: note || ''
    });
  }

  /* ---------- public API ---------- */

  var api = {
    version: VERSION,
    collections: COLLECTIONS.slice(),
    key: KEY,

    get: function (collection) { return clone(ensure(collection)); },

    getById: function (collection, id) {
      var hit = ensure(collection).filter(function (r) { return r.id === id; })[0];
      return hit ? clone(hit) : null;
    },

    upsert: function (collection, obj) {
      if (!obj || typeof obj !== 'object') throw new Error('OMAG.store.upsert: object required');
      var list = ensure(collection);
      var rec = clone(obj);
      if (!rec.id) rec.id = nextId(collection);
      var i = list.findIndex(function (r) { return r.id === rec.id; });
      if (i === -1) { list.push(rec); } else { list[i] = Object.assign({}, list[i], rec); }
      log(rec.updatedBy || rec.actor, collection + '.upsert', rec.id, rec.name || rec.title || '');
      save(); notify('upsert', { collection: collection, id: rec.id });
      return clone(list.filter(function (r) { return r.id === rec.id; })[0]);
    },

    remove: function (collection, id) {
      var list = ensure(collection);
      var i = list.findIndex(function (r) { return r.id === id; });
      if (i === -1) return false;
      list.splice(i, 1);
      log(null, collection + '.remove', id, '');
      save(); notify('remove', { collection: collection, id: id });
      return true;
    },

    subscribe: function (fn) {
      if (typeof fn !== 'function') throw new Error('OMAG.store.subscribe: function required');
      subs.push(fn);
      return function () { subs = subs.filter(function (f) { return f !== fn; }); };
    },

    /* helpers the shell uses; they keep every product on the same shape */
    matchById: function (id) { return api.getById('matches', id); },
    teamName: function (id) { var t = api.getById('teams', id); return t ? t.name : ''; },
    leagueName: function (id) { var l = api.getById('leagues', id); return l ? l.name : ''; },
    eventsFor: function (matchId) { return api.get('events').filter(function (e) { return e.matchId === matchId; }); },
    statsFor: function (matchId) { return api.get('matchStats').filter(function (s) { return s.matchId === matchId; }); },

    reset: function () { state = seedState(); save(); notify('reset', null); return true; },
    exportJSON: function () { return JSON.stringify({ version: VERSION, data: state }, null, 2); }
  };

  state = load();
  window.OMAG = window.OMAG || {};
  window.OMAG.store = api;
})();
