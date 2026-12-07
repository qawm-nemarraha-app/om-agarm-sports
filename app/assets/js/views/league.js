// Viewer — league page (tabs: teams / fixtures / standings / results)
// Reads only from window.OMAG.store. No local copy of leagues, teams or matches.
(function () {
  "use strict";

  var S = {
    ar: {
      teams: "الفرق", fixtures: "الجدول", table: "الترتيب", results: "النتائج",
      village: "دوري قرية", center: "دوري مركز", governorate: "دوري محافظة", cup: "كأس",
      teamsCount: "فريقًا", matchesCount: "مباراة", round: "الجولة",
      follow: "متابعة", following: "متابَع",
      noTeams: "مفيش فرق مسجلة في الدوري ده", noFixtures: "مفيش مباريات قادمة",
      noResults: "مفيش نتائج مسجلة", noTable: "الترتيب بيتحسب بعد أول مباراة",
      upcoming: "قادمة", finished: "منتهية", live: "مباشر",
      p: "لعب", w: "ف", d: "ت", l: "خ", gd: "+/-", pts: "نقاط",
      emptyHint: "جرّب دوري تاني من قائمة الدوريات",
      levelLabel: "المستوى", breadcrumb: "قرية ← مركز ← محافظة",
      storeDown: "بيانات الدوري مش متاحة دلوقتي", retry: "إعادة المحاولة",
      season: "الموسم", village2: "قرية", center2: "مركز", gov2: "محافظة"
    },
    en: {
      teams: "Teams", fixtures: "Fixtures", table: "Table", results: "Results",
      village: "Village league", center: "Center league", governorate: "Governorate league", cup: "Cup",
      teamsCount: "teams", matchesCount: "matches", round: "Round",
      follow: "Follow", following: "Following",
      noTeams: "No teams registered in this league", noFixtures: "No upcoming matches",
      noResults: "No results yet", noTable: "The table fills after the first match",
      upcoming: "Upcoming", finished: "Finished", live: "Live",
      p: "P", w: "W", d: "D", l: "L", gd: "+/-", pts: "Pts",
      emptyHint: "Try another league from the leagues list",
      levelLabel: "Level", breadcrumb: "Village ← Center ← Governorate",
      storeDown: "League data is not available right now", retry: "Retry",
      season: "Season", village2: "Village", center2: "Center", gov2: "Governorate"
    }
  };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function initials(name) {
    var parts = String(name || "").trim().split(/\s+/);
    var arabic = /[\u0600-\u06FF]/.test(parts[0] || "");
    if (arabic) return (parts[0] || "").slice(0, 2);
    if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
    return (parts[0][0] + parts[1][0] + (parts[2] ? parts[2][0] : "")).toUpperCase();
  }

  function crest(team, size) {
    var col = (team && team.color) || "#3B7BFF";
    var dark = (team && team.colorDark) || "#122F6E";
    return "<div class='crest' style='width:" + size + "px;height:" + size + "px;font-size:" +
      Math.round(size * 0.32) + "px;color:#fff;background:linear-gradient(150deg," + col + "," + dark + ")'>" +
      "<span>" + esc(initials(team && team.name)) + "</span></div>";
  }

  function fmtDate(iso, lang) {
    try {
      var d = new Date(iso);
      var loc = lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
      return d.toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" }) + " · " +
        d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
    } catch (e) { return esc(iso); }
  }

  function levelChip(league, t) {
    var map = { village: t.village, center: t.center, governorate: t.governorate, cup: t.cup };
    var txt = map[league.level] || t.center;
    return "<span class='tag lime' style='height:24px'>" + esc(txt) + "</span>";
  }

  function emptyState(t, title, hint) {
    return "<div class='card' style='padding:30px 18px;text-align:center'>" +
      "<div style='font-size:12.5px;font-weight:600'>" + esc(title) + "</div>" +
      "<div style='font-size:10.5px;color:var(--muted);margin-top:6px;line-height:1.8'>" +
      esc(hint || t.emptyHint) + "</div></div>";
  }

  function standings(matches, teams) {
    var rows = {};
    teams.forEach(function (tm) {
      rows[tm.id] = { id: tm.id, team: tm, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
    });
    matches.forEach(function (m) {
      if (m.status !== "finished" && m.status !== "live") return;
      if (m.homeScore == null || m.awayScore == null) return;
      var h = rows[m.homeTeamId], a = rows[m.awayTeamId];
      if (!h || !a) return;
      h.p++; a.p++; h.gf += m.homeScore; h.ga += m.awayScore;
      a.gf += m.awayScore; a.ga += m.homeScore;
      if (m.homeScore > m.awayScore) { h.w++; a.l++; h.pts += 3; }
      else if (m.homeScore < m.awayScore) { a.w++; h.l++; a.pts += 3; }
      else { h.d++; a.d++; h.pts++; a.pts++; }
    });
    return Object.keys(rows).map(function (k) { return rows[k]; })
      .sort(function (x, y) { return y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf; });
  }

  window.OMAG_VIEWS = window.OMAG_VIEWS || {};

  // tab: "teams" | "fixtures" | "table" | "results"
  window.OMAG_VIEWS.league = function (store, leagueId, lang, tab) {
    var t = S[lang] || S.ar;
    tab = tab || "teams";
    // screens never touch window.OMAG.store directly; they go through the data layer
    var db = window.OMAG && window.OMAG.db;
    store = (db && db.available()) ? {
      get: function (c) { return db.all(c); },
      getById: function (c, i) { return db.byId(c, i); }
    } : null;
    var all = store ? store.get("leagues") || [] : [];
    var league = null;
    if (store && leagueId) {
      if (String(leagueId).indexOf("__idx:") === 0) league = all[parseInt(String(leagueId).slice(6), 10)] || null;
      else league = store.getById ? store.getById("leagues", leagueId) : null;
    }
    if (!league) league = all[0];
    if (!store || !league) {
      return "<div class='scr'><div class='scr-body'>" +
        "<div class='topbar'><div class='iconbtn' data-go='leagues'>" + chev(lang) + "</div>" +
        "<div style='flex:1;text-align:center'><div class='tb-title'>" +
        esc(lang === "ar" ? "صفحة الدوري" : "League page") + "</div></div><div style='width:38px'></div></div>" +
        "<div style='height:32px'></div>" +
        "<div class='card' style='padding:26px 18px;text-align:center'>" +
        "<div style='font-size:13px;font-weight:600'>" + esc(t.storeDown) + "</div>" +
        "<div style='font-size:10.5px;color:var(--muted);margin-top:8px'>OMAG.store</div>" +
        "<button class='chip on' style='height:32px;margin-top:14px' data-retry='1'>" + esc(t.retry) + "</button>" +
        "</div></div>" + tabbar(lang) + "</div>";
    }

    var teams = (store.get("teams") || []).filter(function (x) { return x.leagueId === league.id; });
    var matches = (store.get("matches") || []).filter(function (x) { return x.leagueId === league.id; });
    var season = (store.get("seasons") || []).filter(function (s) { return s.id === league.seasonId; })[0];
    var upcoming = matches.filter(function (m) { return m.status === "scheduled" || m.status === "live"; })
      .sort(function (a, b) { return new Date(a.kickoff) - new Date(b.kickoff); });
    var done = matches.filter(function (m) { return m.status === "finished"; })
      .sort(function (a, b) { return new Date(b.kickoff) - new Date(a.kickoff); });

    var tabs = [["teams", t.teams], ["fixtures", t.fixtures], ["table", t.table], ["results", t.results]];
    var tabsHtml = "<div class='row g6' style='margin:14px 0 4px'>" + tabs.map(function (x) {
      return "<button class='chip" + (x[0] === tab ? " on" : "") + "' data-league-tab='" + x[0] +
        "' style='flex:1;justify-content:center;height:34px'>" + esc(x[1]) + "</button>";
    }).join("") + "</div>";

    var head = "<div class='topbar' style='padding-top:2px'>" +
      "<div class='iconbtn' data-go='leagues'>" + chev(lang) + "</div>" +
      "<div style='flex:1;text-align:center'><div class='tb-title'>" + esc(league.name) + "</div>" +
      "<div style='font-size:9.5px;color:var(--muted);margin-top:2px'>" +
      esc((season && season.name) || "") + (season ? " · " : "") +
      teams.length + " " + t.teamsCount + " · " + matches.length + " " + t.matchesCount + "</div></div>" +
      "<div class='iconbtn'>" + share() + "</div></div>";

    var crumbs = lang === "ar"
      ? { village: "<b style='color:var(--ink)'>قرية</b> ← مركز ← محافظة",
          center: "قرية ← <b style='color:var(--ink)'>مركز</b> ← محافظة",
          governorate: "قرية ← مركز ← <b style='color:var(--ink)'>محافظة</b>",
          cup: "<b style='color:var(--ink)'>كأس</b> · قرية ← مركز ← محافظة" }
      : { village: "<b style='color:var(--ink)'>Village</b> ← Center ← Governorate",
          center: "Village ← <b style='color:var(--ink)'>Center</b> ← Governorate",
          governorate: "Village ← Center ← <b style='color:var(--ink)'>Governorate</b>",
          cup: "<b style='color:var(--ink)'>Cup</b> · Village ← Center ← Governorate" };
    var levelBar = "<div class='card' style='padding:10px 12px;display:flex;align-items:center;gap:8px;font-size:10px;color:var(--muted)'>" +
      levelChip(league, t) + "<span>" + esc(t.levelLabel) + ":</span>" +
      "<span style='color:var(--muted-2)'>" + (crumbs[league.level] || crumbs.center) + "</span></div>";

    var body = "";
    if (tab === "teams") {
      body = teams.length ? "<div class='card' style='padding:0 14px'>" + teams.map(function (tm) {
        return "<div class='lrow' style='padding-inline:0'>" + crest(tm, 38) +
          "<div class='txt'><div class='t1'>" + esc(tm.name) + "</div>" +
          "<div class='t2'>" + esc((tm.level === "center" ? (lang === "ar" ? "مركز" : "Center") : (lang === "ar" ? "قرية" : "Village")) +
            (tm.center ? " · " + tm.center : "")) + "</div></div>" +
          "<span class='tag'>" + esc(t.follow) + "</span></div>";
      }).join("") + "</div>" : emptyState(t, t.noTeams);
    } else if (tab === "fixtures") {
      body = upcoming.length ? upcoming.map(function (m) {
        var h = store.getById("teams", m.homeTeamId), a = store.getById("teams", m.awayTeamId);
        return "<div class='card' style='padding:12px 14px;margin-bottom:9px'>" +
          "<div class='between' style='font-size:9.5px;color:var(--muted-2);margin-bottom:8px'>" +
          "<span>" + esc(m.venue || "") + "</span><span>" + esc(fmtDate(m.kickoff, lang)) + "</span></div>" +
          "<div class='between'><div class='row g8' style='flex:1'>" + crest(h, 30) +
          "<span style='font-size:12px;font-weight:600'>" + esc(h ? h.name : "") + "</span></div>" +
          "<span class='tag" + (m.status === "live" ? " live" : "") + "'>" +
          esc(m.status === "live" ? t.live + " " + (m.minute || "") + "'" : t.upcoming) + "</span>" +
          "<div class='row g8' style='flex:1;justify-content:flex-end'>" +
          "<span style='font-size:12px;font-weight:600'>" + esc(a ? a.name : "") + "</span>" + crest(a, 30) + "</div></div></div>";
      }).join("") : emptyState(t, t.noFixtures);
    } else if (tab === "results") {
      body = done.length ? done.map(function (m) {
        var h = store.getById("teams", m.homeTeamId), a = store.getById("teams", m.awayTeamId);
        return "<div class='card' style='padding:12px 14px;margin-bottom:9px'>" +
          "<div class='between'><div class='row g8' style='flex:1'>" + crest(h, 32) +
          "<span style='font-size:12px;font-weight:600'>" + esc(h ? h.name : "") + "</span></div>" +
          "<div style='text-align:center'><div class='num' style='font-size:22px;font-weight:600'>" +
          m.homeScore + " - " + m.awayScore + "</div><div style='font-size:8.5px;color:var(--muted-2)'>" +
          esc(t.finished) + "</div></div>" +
          "<div class='row g8' style='flex:1;justify-content:flex-end'>" +
          "<span style='font-size:12px;font-weight:600'>" + esc(a ? a.name : "") + "</span>" + crest(a, 32) + "</div></div>" +
          "<div class='between' style='margin-top:10px;border-top:1px solid var(--line);padding-top:8px'>" +
          "<span style='font-size:9.5px;color:var(--muted-2)'>" + esc(fmtDate(m.kickoff, lang)) + "</span>" +
          "<span style='font-size:9.5px;color:var(--muted)'>" + esc(m.venue || "") + "</span></div></div>";
      }).join("") : emptyState(t, t.noResults);
    } else {
      var rows = standings(matches, teams);
      var hasData = rows.some(function (r) { return r.p > 0; });
      body = hasData ? "<div class='card' style='padding:4px 12px 6px'><table class='mtable'><thead><tr style='border-bottom:1px solid var(--line)'>" +
        "<th></th><th style='text-align:start'>" + esc(lang === "ar" ? "الفريق" : "Team") + "</th>" +
        "<th>" + esc(t.p) + "</th><th>" + esc(t.w) + "</th><th>" + esc(t.d) + "</th><th>" + esc(t.l) + "</th>" +
        "<th>" + esc(t.gd) + "</th><th>" + esc(t.pts) + "</th></tr></thead><tbody>" +
        rows.map(function (r, i) {
          var gd = r.gf - r.ga;
          return "<tr style='border-top:1px solid rgba(var(--line-rgb),.55)'><td class='pos' style='width:20px'>" + (i + 1) + "</td>" +
            "<td class='nm'><div class='row g6'>" + crest(r.team, 22) + "<span>" + esc(r.team.name) + "</span></div></td>" +
            "<td class='num'>" + r.p + "</td><td class='num'>" + r.w + "</td><td class='num'>" + r.d + "</td>" +
            "<td class='num'>" + r.l + "</td><td class='num' style='color:" + (gd > 0 ? "var(--lime)" : gd < 0 ? "var(--live)" : "var(--muted)") + "'>" +
            (gd > 0 ? "+" : "") + gd + "</td><td class='num' style='font-weight:600'>" + r.pts + "</td></tr>";
        }).join("") + "</tbody></table></div>" : emptyState(t, t.noTable);
    }

    return "<div class='scr'><div class='scr-body'>" + head + levelBar + tabsHtml +
      "<div style='height:10px'></div>" + body + "</div>" + tabbar(lang) + "</div>";
  };

  function chev(lang) {
    return "<svg style='width:18px;height:18px;" + (lang === "ar" ? "" : "transform:scaleX(-1)") +
      "' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" +
      "<path d='M9.5 6.5 15 12l-5.5 5.5'/></svg>";
  }
  function share() {
    return "<svg style='width:18px;height:18px' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.9' " +
      "stroke-linecap='round' stroke-linejoin='round'><path d='M12 15.4V4.2M8.4 7.6 12 4l3.6 3.6'/>" +
      "<path d='M5.4 13.4v5.2a1.4 1.4 0 0 0 1.4 1.4h10.4a1.4 1.4 0 0 0 1.4-1.4v-5.2'/></svg>";
  }
  function tabbar(lang) {
    var items = lang === "ar"
      ? [["home", "الرئيسية"], ["live", "مباشر"], ["leagues", "الدوريات"], ["favs", "مفضلة"], ["profile", "حسابي"]]
      : [["home", "Home"], ["live", "Live"], ["leagues", "Leagues"], ["favs", "Favorites"], ["profile", "Profile"]];
    return "<div class='tabbar'>" + items.map(function (it) {
      var on = it[0] === "leagues" ? " on" : "";
      return "<div class='tab" + on + "' data-go='" + it[0] + "'><span class='lb' style='font-size:10px'>" +
        esc(it[1]) + "</span></div>";
    }).join("") + "</div>";
  }
})();
