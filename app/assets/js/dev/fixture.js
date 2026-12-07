// PREVIEW HARNESS ONLY — not part of the product.
// Loads only when the page is opened with ?fixture=1 AND no real OMAG.store is present,
// so the league page can be reviewed before the publishing agent's store.js lands.
// Delete this file (and its script tag) as soon as the shared store is wired in.
(function () {
  "use strict";
  if (!/[?&]fixture=1/.test(location.search)) return;
  if (window.OMAG && window.OMAG.store) return;

  var leagues = [
    { id: "L1", name: "دوري قرية نجع الحاج علي", level: "village", seasonId: "S1", center: "مركز الزقازيق", governorate: "الشرقية" },
    { id: "L2", name: "دوري مركز الزقازيق", level: "center", seasonId: "S1", center: "مركز الزقازيق", governorate: "الشرقية" },
    { id: "L3", name: "دوري مركز منيا القمح", level: "center", seasonId: "S2", center: "مركز منيا القمح", governorate: "الشرقية" },
    { id: "L4", name: "دوري محافظة الشرقية", level: "governorate", seasonId: "S2", center: "الزقازيق", governorate: "الشرقية" },
    { id: "L5", name: "كأس القرية", level: "cup", seasonId: "S1", center: "مركز الزقازيق", governorate: "الشرقية" }
  ];
  var seasons = [
    { id: "S1", name: "موسم 2026/2027", leagueId: "L1" },
    { id: "S2", name: "موسم 2026/2027", leagueId: "L3" }
  ];

  var clubs = [
    ["نجع الحاج علي", "T1", "village", "#C8FF3D", "#4B7A0F"],
    ["كفر أبو زيد", "T2", "village", "#3B7BFF", "#122F6E"],
    ["ميت راضي", "T3", "village", "#F2C230", "#7A5A05"],
    ["سندبيس", "T4", "village", "#E24B33", "#6E1B10"],
    ["كفر الشرفا", "T5", "village", "#7C5CFF", "#2A1B6E"],
    ["أبو طوالة", "T6", "village", "#25C2A0", "#0C4C3F"],
    ["شبرا النخلة", "T7", "village", "#FF8A3D", "#6E3410"],
    ["منشأة الكرام", "T8", "village", "#5AC8FA", "#0B3E52"],
    ["ديرب", "T9", "center", "#C8FF3D", "#3E6A0C"],
    ["كفور الرمل", "T10", "center", "#FF6B9A", "#6E1030"],
    ["تل بني تميم", "T11", "center", "#B4E33D", "#3E5A0C"],
    ["الحسينية", "T12", "center", "#4D7CFF", "#132F6E"],
    ["شباب القنايات", "T13", "center", "#F2C230", "#6E5205"],
    ["منيا القمح", "T14", "center", "#E24B33", "#5E170D"],
    ["هرية رزنة", "T15", "center", "#25C2A0", "#0A4235"]
  ];
  var teams = clubs.map(function (c, i) {
    var leagueId = i < 8 ? "L1" : (i < 13 ? "L2" : "L3");
    return { id: c[1], name: c[0], village: c[0], center: "مركز الزقازيق", governorate: "الشرقية",
      leagueId: leagueId, color: c[3], colorDark: c[4], level: c[2] };
  });

  // deterministic sample matches for L1 (8 teams, round robin part-way)
  var pairs = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,3],[1,2],[4,7],[5,6],
               [0,4],[1,5],[2,6],[3,7],[0,5],[1,4],[2,7],[3,6]];
  var scores = [[2,1],[0,0],[3,2],[1,1],[4,1],[2,2],[1,0],[0,3],[2,0],[1,1],[3,3],[2,1],
                [1,2],[0,1],[2,2],[1,0],[3,1],[0,0],[2,1],[1,3]];
  var matches = [];
  pairs.forEach(function (p, i) {
    var d = new Date("2026-11-06T15:30:00+02:00");
    d.setDate(d.getDate() + Math.floor(i / 4) * 7 + (i % 4));
    var finished = i < 14;
    matches.push({
      id: "M" + (i + 1), leagueId: "L1",
      homeTeamId: teams[p[0]].id, awayTeamId: teams[p[1]].id,
      kickoff: d.toISOString(), venue: "ملعب " + teams[p[0]].name,
      status: finished ? "finished" : (i === 14 ? "live" : "scheduled"),
      homeScore: finished || i === 14 ? scores[i][0] : null,
      awayScore: finished || i === 14 ? scores[i][1] : null,
      minute: i === 14 ? 63 : null, half: i === 14 ? 2 : null,
      events: []
    });
  });

  var groups = [
    { id: "G1", leagueId: "L1", name: "المجموعة أ" },
    { id: "G2", leagueId: "L1", name: "المجموعة ب" }
  ];
  var stages = [
    { id: "ST1", leagueId: "L1", name: "دور المجموعات", order: 1, type: "groups" },
    { id: "ST2", leagueId: "L1", name: "نصف النهائي", order: 2, type: "knockout" }
  ];
  var players = [
    { id: "P1", name: "أحمد فتحي", teamId: "T1", seasonId: "S1", number: 10, position: "مهاجم", goals: 11, assists: 4, photo: "" },
    { id: "P2", name: "محمود شريف", teamId: "T3", seasonId: "S1", number: 9, position: "مهاجم", goals: 9, assists: 6, photo: "" },
    { id: "P3", name: "يوسف الشاذلي", teamId: "T2", seasonId: "S1", number: 7, position: "جناح", goals: 8, assists: 2, photo: "" },
    { id: "P4", name: "كريم منصور", teamId: "T4", seasonId: "S1", number: 11, position: "مهاجم", goals: 7, assists: 3, photo: "" },
    { id: "P5", name: "عمر الحسيني", teamId: "T6", seasonId: "S1", number: 23, position: "وسط", goals: 6, assists: 5, photo: "" }
  ];
  var matchStats = [
    { id: "MS1", matchId: "M1",
      home: { possession: 58, shots: 12, onTarget: 7, corners: 3, fouls: 14, cards: 1, passAccuracy: 87 },
      away: { possession: 42, shots: 7, onTarget: 5, corners: 9, fouls: 9, cards: 2, passAccuracy: 79 },
      motm: "P1", ratings: [{ playerId: "P1", rating: 8.9, minutes: 90 }] }
  ];
  var users = [
    { id: "U1", name: "محمد الحسيني", email: "mohamed@omagarm.tv", phone: "+201000000000", role: "super_admin", status: "active", lastActive: "2026-12-07T15:40:00+02:00" },
    { id: "U2", name: "سارة عبد الرحمن", email: "sara@omagarm.tv", phone: "+201000000001", role: "editor", status: "active", lastActive: "2026-12-07T14:10:00+02:00" },
    { id: "U3", name: "خالد السيد", email: "khaled@omagarm.tv", phone: "+201000000002", role: "finance", status: "active", lastActive: "2026-12-06T19:00:00+02:00" },
    { id: "U4", name: "منى فؤاد", email: "mona@omagarm.tv", phone: "+201000000003", role: "analyst", status: "invited", lastActive: null }
  ];
  var roles = [
    { id: "super_admin", name: "مدير النظام", all: ["view", "edit", "approve"] },
    { id: "editor", name: "محرر محتوى", permissions: { overview: ["view"], matches: ["view", "edit"], leagues: ["view"], teams: ["view"], players: ["view"], content: ["view", "edit"], notifications: ["view", "edit"], analytics: ["view"] } },
    { id: "finance", name: "مالية", permissions: { overview: ["view"], financials: ["view", "edit", "approve"], contracts: ["view", "edit", "approve"], sponsors: ["view"], assets: ["view"], audit: ["view"] } },
    { id: "analyst", name: "محلل بيانات", permissions: { overview: ["view"], analytics: ["view"], matches: ["view"], leagues: ["view"], teams: ["view"], players: ["view"] } }
  ];
  var favorites = [
    { id: "fav-U1-team-T1", userId: "U1", kind: "team", refId: "T1" },
    { id: "fav-U1-team-T2", userId: "U1", kind: "team", refId: "T2" },
    { id: "fav-U1-team-T3", userId: "U1", kind: "team", refId: "T3" }
  ];
  var views = [
    { id: "V1", userId: "U1", matchId: "M1", watchedAt: "2026-12-05T18:00:00+02:00" },
    { id: "V2", userId: "U1", matchId: "M2", watchedAt: "2026-12-06T20:00:00+02:00" }
  ];
  var news = [
    { id: "N1", title: "نجع الحاج علي يخطف الصدارة", body: "بيان المباراة…", cover: "", date: "2026-12-06T21:00:00+02:00", author: "U2", tags: ["الدوري"], status: "published" },
    { id: "N2", title: "تأجيل مباراة ديرب وكفور الرمل", body: "لأسباب أمنية…", cover: "", date: "2026-12-05T12:00:00+02:00", author: "U2", tags: ["تأجيلات"], status: "published" }
  ];
  var highlights = [
    { id: "H1", matchId: "M1", title: "ملخص نجع الحاج علي × كفر أبو زيد", duration: 492, views: 12000, thumbnail: "", videoRef: "asset-hl-1" }
  ];
  var notifications = [
    { id: "NT1", userId: "U1", type: "goal", title: "هدف! نجع الحاج علي 2-1 كفر أبو زيد", body: "الدقيقة 62 · أحمد فتحي", read: false, deepLink: "match:M1", ts: "2026-12-07T15:20:00+02:00" },
    { id: "NT2", userId: "U1", type: "kickoff", title: "مباراة ميت راضي تبدأ بعد 15 دقيقة", body: "دوري مركز الزقازيق", read: true, deepLink: "match:M3", ts: "2026-12-07T14:45:00+02:00" }
  ];
  var auditLog = [
    { id: "AL1", actor: "U2", action: "content.publish", target: "N1", ts: "2026-12-06T21:02:00+02:00", ip: "10.0.0.4" },
    { id: "AL2", actor: "U1", action: "match.update", target: "M1", ts: "2026-12-06T20:55:00+02:00", ip: "10.0.0.2" }
  ];
  var config = [{ id: "cfg", general: { platformName: "OM AGARM" }, broadcast: { allowEmbed: false }, security: { sessionMinutes: 60 } }];
  var ads = [{ id: "AD1", name: "بنر الصفحة الرئيسية", placement: "home-top", active: true }];
  var sponsors = [{ id: "SP1", name: "راعي رسمي", tier: "gold", active: true }];
  var assets = [{ id: "AS1", sponsorId: "SP1", type: "video", name: "فواصل البث" }];
  var contracts = [{ id: "C1", sponsorId: "SP1", value: 250000, currency: "EGP", from: "2026-01-01", to: "2026-12-31", status: "signed" }];
  var obligations = [{ id: "O1", contractId: "C1", type: "logo-on-stream", count: 12, done: 7 }];
  var asRun = [{ id: "R1", assetId: "AS1", matchId: "M1", airedAt: "2026-12-06T20:30:00+02:00" }];

  var DB = { leagues: leagues, seasons: seasons, groups: groups, stages: stages, teams: teams,
    players: players, matches: matches, matchStats: matchStats, users: users, roles: roles,
    favorites: favorites, views: views, news: news, highlights: highlights,
    notifications: notifications, auditLog: auditLog, config: config, ads: ads,
    sponsors: sponsors, assets: assets, contracts: contracts, obligations: obligations, asRun: asRun };

  window.OMAG = window.OMAG || {};
  window.OMAG.__fixture = true;
  window.OMAG.store = {
    get: function (col) { return (DB[col] || []).slice(); },
    getById: function (col, id) {
      var hit = (DB[col] || []).filter(function (x) { return x.id === id; })[0];
      return hit || null;
    },
    upsert: function (col, rec) {
      var list = DB[col] || (DB[col] = []);
      var i = list.findIndex(function (x) { return x.id === rec.id; });
      if (i < 0) list.push(rec); else list[i] = rec;
      return rec;
    },
    remove: function (col, id) {
      DB[col] = (DB[col] || []).filter(function (x) { return x.id !== id; });
    },
    subscribe: function () { return function () {}; }
  };
})();
