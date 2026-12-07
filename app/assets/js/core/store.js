// OM AGARM — data layer (phase 0)
// One read/write surface over window.OMAG.store. Screens never touch the store directly,
// and never carry their own copy of leagues/teams/players/matches.
//
// Contract: window.OMAG.store = { get(col), getById(col,id), upsert(col,rec), remove(col,id), subscribe(fn) }
// Collections: leagues seasons groups stages teams players matches sponsors assets contracts
//              obligations asRun users roles news highlights notifications matchStats
//              auditLog favorites views config ads
(function () {
  "use strict";

  var PUBLIC = ["leagues", "seasons", "groups", "stages", "teams", "players", "matches",
    "matchStats", "news", "highlights", "notifications"];
  // Never readable from the viewer product, whatever the store holds.
  var PRIVATE = ["sponsors", "assets", "contracts", "obligations", "asRun", "users", "roles",
    "auditLog", "config", "ads"];

  var listeners = [];
  var scope = "admin";           // "viewer" | "admin"
  var unsub = null;

  function raw() { return (window.OMAG && window.OMAG.store) || null; }

  function available() { return !!raw(); }

  function allowed(col) {
    if (scope === "viewer") return PUBLIC.indexOf(col) >= 0;
    return true;
  }

  function all(col) {
    if (!allowed(col)) return [];
    var s = raw();
    if (!s || typeof s.get !== "function") return [];
    var v = s.get(col);
    return Array.isArray(v) ? v : [];
  }

  function byId(col, id) {
    if (!allowed(col)) return null;
    var s = raw();
    if (!s || typeof s.getById !== "function") return null;
    return s.getById(col, id) || null;
  }

  function upsert(col, rec) {
    if (scope !== "admin" || !allowed(col) || !rec || !rec.id) return null;
    var s = raw();
    if (!s || typeof s.upsert !== "function") return null;
    var out = s.upsert(col, rec);
    fire({ type: "write", col: col, id: rec.id });
    return out || rec;
  }

  function remove(col, id) {
    if (scope !== "admin" || !allowed(col)) return false;
    var s = raw();
    if (!s || typeof s.remove !== "function") return false;
    s.remove(col, id);
    fire({ type: "write", col: col, id: id, removed: true });
    return true;
  }

  function fire(ev) {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](ev); } catch (e) { /* one bad subscriber must not break the rest */ }
    }
  }

  // Subscribe to store changes. Re-broadcasts the shared store's own notifications,
  // and fires for every local write through this layer.
  function on(fn) {
    if (typeof fn !== "function") return function () {};
    listeners.push(fn);
    if (!unsub) {
      var s = raw();
      if (s && typeof s.subscribe === "function") {
        unsub = s.subscribe(function (col) { fire({ type: "store", col: col }); });
      }
    }
    return function () {
      listeners = listeners.filter(function (f) { return f !== fn; });
    };
  }

  // ---------------------------------------------------------------- selectors

  function teamsOf(leagueId) {
    return all("teams").filter(function (t) { return !leagueId || t.leagueId === leagueId; });
  }

  function playersOf(teamId) {
    return all("players").filter(function (p) { return !teamId || p.teamId === teamId; });
  }

  function matchesOf(leagueId, opts) {
    opts = opts || {};
    return all("matches").filter(function (m) {
      if (leagueId && m.leagueId !== leagueId) return false;
      if (opts.groupId && m.groupId !== opts.groupId) return false;
      if (opts.stageId && m.stageId !== opts.stageId) return false;
      if (opts.status && m.status !== opts.status) return false;
      return true;
    });
  }

  function upcoming(leagueId) {
    return matchesOf(leagueId).filter(function (m) { return m.status === "scheduled" || m.status === "live"; })
      .sort(function (a, b) { return new Date(a.kickoff) - new Date(b.kickoff); });
  }

  function finished(leagueId) {
    return matchesOf(leagueId).filter(function (m) { return m.status === "finished"; })
      .sort(function (a, b) { return new Date(b.kickoff) - new Date(a.kickoff); });
  }

  function live() {
    return all("matches").filter(function (m) { return m.status === "live"; });
  }

  // Table from results. Optional groupId narrows to one group of a staged competition.
  function standings(leagueId, groupId) {
    var teams = teamsOf(leagueId).filter(function (t) { return !groupId || t.groupId === groupId; });
    var rows = {};
    teams.forEach(function (t) {
      rows[t.id] = { teamId: t.id, team: t, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 };
    });
    matchesOf(leagueId, { groupId: groupId }).forEach(function (m) {
      if (m.status !== "finished" && m.status !== "live") return;
      if (m.homeScore == null || m.awayScore == null) return;
      var h = rows[m.homeTeamId], a = rows[m.awayTeamId];
      if (!h || !a) return;
      h.played++; a.played++;
      h.gf += m.homeScore; h.ga += m.awayScore;
      a.gf += m.awayScore; a.ga += m.homeScore;
      if (m.homeScore > m.awayScore) { h.won++; a.lost++; h.points += 3; }
      else if (m.homeScore < m.awayScore) { a.won++; h.lost++; a.points += 3; }
      else { h.drawn++; a.drawn++; h.points++; a.points++; }
    });
    return Object.keys(rows).map(function (k) {
      rows[k].gd = rows[k].gf - rows[k].ga;
      return rows[k];
    }).sort(function (x, y) {
      return y.points - x.points || y.gd - x.gd || y.gf - x.gf || String(x.team.name).localeCompare(String(y.team.name));
    });
  }

  function scorers(leagueId, seasonId) {
    var teamIds = teamsOf(leagueId).map(function (t) { return t.id; });
    return all("players").filter(function (p) {
      if (leagueId && teamIds.indexOf(p.teamId) < 0) return false;
      if (seasonId && p.seasonId && p.seasonId !== seasonId) return false;
      return (p.goals || 0) > 0;
    }).sort(function (a, b) { return (b.goals || 0) - (a.goals || 0) || (b.assists || 0) - (a.assists || 0); });
  }

  function statsFor(matchId) {
    var hit = all("matchStats").filter(function (s) { return s.matchId === matchId; })[0];
    return hit || null;
  }

  function eventsOf(matchId) {
    var m = byId("matches", matchId);
    return (m && Array.isArray(m.events)) ? m.events.slice().sort(function (a, b) {
      return (a.minute || 0) - (b.minute || 0);
    }) : [];
  }

  function favoritesOf(userId) {
    var u = byId("users", userId);
    var f = all("favorites").filter(function (x) { return x.userId === userId; });
    if (!f.length && u && Array.isArray(u.favorites)) f = u.favorites;
    return f;
  }

  function isFavorite(userId, kind, refId) {
    return favoritesOf(userId).some(function (f) { return f.kind === kind && f.refId === refId; });
  }

  function toggleFavorite(userId, kind, refId) {
    var hit = all("favorites").filter(function (f) {
      return f.userId === userId && f.kind === kind && f.refId === refId;
    })[0];
    if (hit) { remove("favorites", hit.id); return false; }
    upsert("favorites", { id: "fav-" + userId + "-" + kind + "-" + refId, userId: userId, kind: kind, refId: refId });
    return true;
  }

  function viewsFor(userId) {
    return all("views").filter(function (v) { return v.userId === userId; });
  }

  function setScope(s) { scope = s === "viewer" ? "viewer" : "admin"; }

  window.OMAG = window.OMAG || {};
  window.OMAG.db = {
    available: available, scope: function () { return scope; }, setScope: setScope,
    all: all, byId: byId, upsert: upsert, remove: remove, on: on,
    teamsOf: teamsOf, playersOf: playersOf, matchesOf: matchesOf,
    upcoming: upcoming, finished: finished, live: live,
    standings: standings, scorers: scorers, statsFor: statsFor, eventsOf: eventsOf,
    favoritesOf: favoritesOf, isFavorite: isFavorite, toggleFavorite: toggleFavorite,
    viewsFor: viewsFor,
    PUBLIC: PUBLIC, PRIVATE: PRIVATE
  };
})();
