// OM AGARM — session + permission gate (phase 0)
// Role x module matrix, deny by default. Nothing in the UI reads a permission directly;
// screens ask OMAG.auth.can(module, action) and render the "forbidden" state themselves.
(function () {
  "use strict";

  var SESSION_KEY = "omag-session-v1";

  // Modules follow the admin navigation, plus the gated ones that have no screen yet.
  var MODULES = ["overview", "matches", "leagues", "teams", "players", "content", "notifications",
    "users", "roles", "analytics", "settings", "audit", "ads",
    "sponsors", "assets", "contracts", "financials"];

  // Modules whose data must never reach the viewer app and needs an explicit grant.
  var SENSITIVE = ["sponsors", "assets", "contracts", "financials"];

  var V = "view", E = "edit", A = "approve";

  var ROLES = {
    super_admin: { label: { ar: "مدير النظام", en: "Super admin" }, all: [V, E, A] },
    admin: {
      label: { ar: "أدمن", en: "Admin" },
      map: {
        overview: [V], matches: [V, E], leagues: [V, E], teams: [V, E], players: [V, E],
        content: [V, E, A], notifications: [V, E], users: [V], roles: [V], analytics: [V],
        settings: [V, E], audit: [V], ads: [V, E],
        sponsors: [V], assets: [V], contracts: [V], financials: [V]
      }
    },
    editor: {
      label: { ar: "محرر محتوى", en: "Content editor" },
      map: {
        overview: [V], matches: [V, E], leagues: [V], teams: [V], players: [V],
        content: [V, E], notifications: [V, E], analytics: [V]
      }
    },
    analyst: {
      label: { ar: "محلل بيانات", en: "Analyst" },
      map: { overview: [V], analytics: [V], matches: [V], leagues: [V], teams: [V], players: [V] }
    },
    finance: {
      label: { ar: "مالية", en: "Finance" },
      map: {
        overview: [V], financials: [V, E, A], contracts: [V, E, A], sponsors: [V], assets: [V],
        audit: [V]
      }
    },
    sponsor_manager: {
      label: { ar: "مدير رعاية", en: "Sponsor manager" },
      map: { overview: [V], sponsors: [V, E], assets: [V, E], contracts: [V] }
    }
  };

  function readSession() {
    try { return localStorage.getItem(SESSION_KEY) || null; } catch (e) { return null; }
  }
  function writeSession(id) {
    try { if (id) localStorage.setItem(SESSION_KEY, id); else localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  function db() { return window.OMAG && window.OMAG.db; }

  function user() {
    var id = readSession();
    if (!id || !db()) return null;
    return db().byId("users", id);
  }

  function roleKey() {
    var u = user();
    return (u && u.role) || null;
  }

  // A role record in the store wins over the built-in default, so permissions are data.
  function role() {
    var k = roleKey();
    if (!k) return null;
    var d = db();
    var rec = d ? d.all("roles").filter(function (r) { return r.id === k; })[0] : null;
    if (rec) return { label: rec.name, map: rec.permissions || {}, all: rec.all || null };
    return ROLES[k] || null;
  }

  // Unknown role, unknown module or no session: no.
  function can(module, action) {
    action = action || V;
    if (MODULES.indexOf(module) < 0) return false;
    if ([V, E, A].indexOf(action) < 0) return false;
    var r = role();
    if (!r) return false;
    if (r.all) return r.all.indexOf(action) >= 0;
    var grants = r.map && r.map[module];
    return !!grants && grants.indexOf(action) >= 0;
  }

  // Financials and contracts need an explicit grant, not just an admin role.
  function canSeeFinancials() {
    return can("financials", V) || can("contracts", V);
  }

  function sensitive(module) { return SENSITIVE.indexOf(module) >= 0; }

  // Which modules this role can see at all — used to build the admin nav later.
  function visibleModules() {
    return MODULES.filter(function (m) { return can(m, V); });
  }

  function signIn(userId) {
    if (!db() || !db().byId("users", userId)) return false;
    writeSession(userId);
    return true;
  }
  function signOut() { writeSession(null); }

  window.OMAG = window.OMAG || {};
  window.OMAG.auth = {
    MODULES: MODULES, SENSITIVE: SENSITIVE, ROLES: ROLES,
    user: user, roleKey: roleKey, role: role,
    can: can, canSeeFinancials: canSeeFinancials, sensitive: sensitive,
    visibleModules: visibleModules,
    signIn: signIn, signOut: signOut
  };
})();
