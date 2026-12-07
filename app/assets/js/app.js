// OM AGARM SPORTS — interactive prototype shell
// Handles: product switching, screen navigation, AR/EN direction, modals, states, responsive fit.
(function () {
  "use strict";

  var state = { prod: "viewer", screen: "home", lang: "ar", state: "normal", leagueIdx: 0, leagueTab: "teams" };

  var phone = document.getElementById("phone");
  var nav = document.getElementById("navlist");
  var adminStage = document.getElementById("admin-stage");
  var adminInner = document.getElementById("admin-inner");
  var phoneStage = document.getElementById("phone-stage");
  var curTitle = document.getElementById("cur-title");
  var curSub = document.getElementById("cur-sub");
  var langBtn = document.getElementById("langbtn");
  var themeBtn = document.getElementById("themebtn");
  var THEME_KEY = "omag-theme-v1";
  var canvas = document.getElementById("canvas");

  var NAV = {
    viewer: [
      ["home", "الرئيسية", "Home"], ["live", "المباريات المباشرة", "Live matches"],
      ["player", "مشغل المباراة", "Match player"], ["details", "تفاصيل المباراة", "Match details"],
      ["stats", "الإحصائيات", "Statistics"], ["leagues", "الدوريات", "Leagues"],
      ["league", "صفحة الدوري", "League page"],
      ["teams", "الفرق", "Teams"], ["team", "صفحة الفريق", "Team page"], ["players", "اللاعبون", "Players"],
      ["fixtures", "الجدول", "Fixtures"], ["results", "النتائج", "Results"],
      ["standings", "الترتيب", "Standings"], ["scorers", "الهدافون", "Top scorers"],
      ["highlights", "الملخصات", "Highlights"], ["news", "الأخبار", "News"],
      ["notifs", "الإشعارات", "Notifications"], ["search", "البحث", "Search"],
      ["profile", "الملف الشخصي", "Profile"], ["favs", "المفضلة", "Favorites"],
      ["settings", "الإعدادات", "Settings"]
    ],
    admin: [
      ["a-ov", "نظرة عامة", "Overview"], ["a-ma", "المباريات", "Matches"],
      ["a-me", "تعديل مباراة", "Edit match"], ["a-lg", "الدوريات", "Leagues"],
      ["a-tm", "الفرق", "Teams"], ["a-pl", "اللاعبون", "Players"],
      ["a-ct", "المحتوى", "Content"], ["a-us", "المستخدمون والأدوار", "Users & roles"],
      ["a-an", "التحليلات", "Analytics"], ["a-st", "إعدادات النظام", "System settings"],
      ["a-au", "سجل التدقيق", "Audit log"]
    ]
  };

  function label(key) {
    var all = NAV.viewer.concat(NAV.admin);
    for (var i = 0; i < all.length; i++) if (all[i][0] === key) return all[i][state.lang === "ar" ? 1 : 2];
    return "";
  }

  function renderNav() {
    var list = state.prod === "admin" ? NAV.admin : NAV.viewer;
    var html = "";
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      html += "<button data-go='" + it[0] + "'" + (it[0] === state.screen ? " class='on'" : "") +
        "><span>" + it[state.lang === "ar" ? 1 : 2] + "</span><span class='n'>" +
        String(i + 1).padStart(2, "0") + "</span></button>";
    }
    nav.innerHTML = html;
  }

  var dynLeague = null;

  function store() { return (window.OMAG && window.OMAG.store) || null; }

  function renderLeague() {
    if (!dynLeague || !window.OMAG_VIEWS || !window.OMAG_VIEWS.league) return;
    dynLeague.setAttribute("data-lang", state.lang);
    dynLeague.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");
    dynLeague.innerHTML = window.OMAG_VIEWS.league(store(), "__idx:" + state.leagueIdx, state.lang, state.leagueTab);
  }

  var AR_D = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  var EN_D = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  var AR_M = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var EN_M = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // Relative dates are computed from the device clock, never baked into the data.
  function fillRel() {
    var els = document.querySelectorAll(".rel[data-rel]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i], iso = el.getAttribute("data-rel");
      var lang = el.getAttribute("data-lang") || "ar";
      var d = new Date(iso);
      if (isNaN(d.getTime())) { el.textContent = ""; continue; }
      var now = new Date();
      var dd = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) -
        new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
      var pre = dd === 0 ? (lang === "ar" ? "اليوم" : "Today")
        : dd === 1 ? (lang === "ar" ? "أمس" : "Yesterday")
        : dd === -1 ? (lang === "ar" ? "غدًا" : "Tomorrow") : "";
      var wd = (lang === "ar" ? AR_D : EN_D)[d.getDay()];
      var mo = (lang === "ar" ? AR_M : EN_M)[d.getMonth()];
      el.textContent = (pre ? pre + " · " : "") + wd + " " + d.getDate() + " " + mo;
    }
  }

  function syncSegLabels() {
    var sb = document.querySelectorAll("#state-seg button");
    for (var i = 0; i < sb.length; i++) {
      var b = sb[i], t = b.getAttribute(state.lang === "ar" ? "data-ar" : "data-en");
      if (t) b.textContent = t;
    }
  }

  function show(key) {
    state.screen = key;
    syncSegLabels();
    syncState("normal");
    if (window.OMAG && window.OMAG.db) {
      window.OMAG.db.setScope(key.indexOf("a-") === 0 ? "admin" : "viewer");
    }
    if (key === "league") renderLeague();
    state.prod = key.indexOf("a-") === 0 ? "admin" : "viewer";

    if (state.prod === "admin") {
      phoneStage.style.display = "none";
      adminStage.style.display = "block";
      var as = adminStage.querySelectorAll(".ascreen");
      for (var i = 0; i < as.length; i++) as[i].classList.toggle("active", as[i].dataset.s === key);
      curSub.textContent = state.lang === "ar" ? "لوحة الإدارة · 1440×900" : "Admin dashboard · 1440×900";
    } else {
      phoneStage.style.display = "block";
      adminStage.style.display = "none";
      var ss = phone.querySelectorAll(".screen");
      for (var j = 0; j < ss.length; j++)
        ss[j].classList.toggle("active", ss[j].dataset.s === key && ss[j].dataset.lang === state.lang);
      curSub.textContent = state.lang === "ar" ? "تطبيق المشاهدة · 390×844" : "Viewer app · 390×844";
    }

    curTitle.textContent = label(key);
    var pb = document.querySelectorAll(".prod button");
    for (var k = 0; k < pb.length; k++) pb[k].classList.toggle("on", pb[k].dataset.prod === state.prod);
    renderNav();
    fillRel();
    fit();
    canvas.scrollTop = 0;
  }

  function fit() {
    var av = canvas.clientHeight - 56;
    var aw = canvas.clientWidth - 48;
    if (state.prod === "viewer") {
      var s = Math.min(1, av / 890, aw / 430);
      phoneStage.style.transform = "scale(" + s.toFixed(3) + ")";
      phoneStage.style.height = Math.round(890 * s) + "px";
    } else {
      var s2 = Math.min(1, av / 900, aw / 1440);
      adminInner.style.transform = "scale(" + s2.toFixed(3) + ")";
      adminStage.style.width = Math.round(1440 * s2) + "px";
      adminStage.style.height = Math.round(900 * s2) + "px";
    }
  }

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    if (themeBtn) {
      var ar = state.lang === "ar";
      themeBtn.textContent = t === "dark" ? (ar ? "☀ فاتح" : "☀ Light") : (ar ? "☾ غامق" : "☾ Dark");
      themeBtn.setAttribute("data-theme-mode", t);
    }
  }
  function currentTheme() { return document.documentElement.dataset.theme || "light"; }

  function setLang(lang) {
    state.lang = lang;
    var dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    phone.dir = dir;
    langBtn.textContent = lang === "ar" ? "English" : "العربية";
    applyTheme(currentTheme());
    show(state.screen);
    if (state.screen === "league") renderLeague();
  }

  function closeModals() {
    var m = document.querySelectorAll(".modal");
    for (var i = 0; i < m.length; i++) m[i].classList.remove("open");
  }

  function syncState(s) {
    state.state = s;
    phone.dataset.state = s;
    var sb = document.querySelectorAll("#state-seg button");
    for (var i = 0; i < sb.length; i++) sb[i].classList.toggle("on", sb[i].dataset.setstate === s);
  }

  document.addEventListener("click", function (e) {
    var lg = e.target.closest("[data-league-idx]");
    if (lg) { state.leagueIdx = parseInt(lg.dataset.leagueIdx, 10) || 0; state.leagueTab = "teams"; show("league"); return; }

    var ltab = e.target.closest("[data-league-tab]");
    if (ltab) { state.leagueTab = ltab.dataset.leagueTab; renderLeague(); return; }

    if (e.target.closest("[data-retry]")) { renderLeague(); return; }

    var go = e.target.closest("[data-go]");
    if (go) { show(go.dataset.go); return; }

    var prod = e.target.closest("[data-prod]");
    if (prod) { show(prod.dataset.prod === "admin" ? "a-ov" : "home"); return; }

    var st = e.target.closest("[data-setstate]");
    if (st) { syncState(st.dataset.setstate); return; }

    if (e.target.closest("[data-close]")) { closeModals(); return; }

    var mo = e.target.closest("[data-modal]");
    if (mo) { document.getElementById("modal-" + mo.dataset.modal).classList.add("open"); return; }

    var q = e.target.closest("#qlist .qopt");
    if (q) {
      var rows = document.querySelectorAll("#qlist .qopt");
      for (var r = 0; r < rows.length; r++) rows[r].classList.remove("sel");
      q.classList.add("sel");
      return;
    }

    var tab = e.target.closest("[data-tab]");
    if (tab) {
      var group = tab.parentElement;
      var items = group.querySelectorAll("[data-tab]");
      for (var t = 0; t < items.length; t++) items[t].classList.toggle("on", items[t] === tab);
    }
  });

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModals(); });
  langBtn.addEventListener("click", function () { setLang(state.lang === "ar" ? "en" : "ar"); });
  if (themeBtn) themeBtn.addEventListener("click", function () {
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
  });
  window.addEventListener("resize", fit);
  document.querySelectorAll(".modal").forEach(function (m) {
    m.addEventListener("click", function (e) { if (e.target === m) closeModals(); });
  });


  var STATE_HTML = "" +
    "<div class='state loading'><div class='sk' style='width:70%'></div><div class='sk' style='width:90%'></div>" +
    "<div class='sk' style='width:55%'></div><div class='sk' style='width:80%'></div>" +
    "<div class='tt' style='margin-top:8px'>جاري تحميل البيانات…</div></div>" +
    "<div class='state empty'><div style='color:var(--muted)'>◷</div><div class='tt'>مفيش حاجة هنا</div>" +
    "<div class='dd'>مفيش مباريات في اليوم المختار. جرّب يوم تاني أو شيل الفلتر.</div>" +
    "<button class='chip on' style='height:32px' data-go='live'>شوف المباريات</button></div>" +
    "<div class='state error'><div style='color:var(--live)'>⚡</div><div class='tt'>تعذّر تحميل البيانات</div>" +
    "<div class='dd'>الاتصال بالخادم انقطع. جرّب تاني بعد لحظات.</div>" +
    "<button class='chip on' style='height:32px' data-go='home'>إعادة المحاولة</button></div>";

  var SVG = {
    weak: "<svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round'><path d='M2 8.5a15 15 0 0 1 6-3.4M22 8.5a15 15 0 0 0-6-3.4'/><path d='M5.5 12a10 10 0 0 1 3-1.6M18.5 12a10 10 0 0 0-3-1.6'/><path d='M8.8 15.4a5 5 0 0 1 6.4 0'/><circle cx='12' cy='18.6' r='1.1' fill='currentColor' stroke='none'/><path d='M3 3l18 18'/></svg>",
    fail: "<svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round'><rect x='2.5' y='5.5' width='19' height='13' rx='2.5'/><path d='M10 9.6l4.4 2.6-4.4 2.6z' fill='currentColor' stroke='none'/><path d='M3.4 3.4l17.2 17.2'/></svg>",
    success: "<svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M4.5 12.5l5 5 10-11'/></svg>",
    forbidden: "<svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round'><rect x='4.5' y='10.5' width='15' height='9.5' rx='2'/><path d='M8 10.5V8a4 4 0 0 1 8 0v2.5'/></svg>"
  };

  var STATE4 =
    "<div class='state weak'><div class='lbl'>نت ضعيف</div><div class='ring'>" + SVG.weak + "</div>" +
    "<div class='tt'>الإنترنت ضعيف</div>" +
    "<div class='dd'>خفّضنا الجودة لـ 480p عشان المباراة تكمل. الصورة ممكن تتقطع لحظات.</div>" +
    "<div class='acts'><button class='chip on' style='height:32px' data-go='player'>شوف المشغل</button>" +
    "<button class='chip' style='height:32px' data-setstate='normal'>جرّب تاني</button></div></div>" +
    "<div class='state fail'><div class='lbl'>فشل البث</div><div class='ring'>" + SVG.fail + "</div>" +
    "<div class='tt'>البث اتقطع</div>" +
    "<div class='dd'>المصدر وقف الإرسال. جرّب تاني، أو شوف الملخص بعد المباراة.</div>" +
    "<div class='acts'><button class='chip on' style='height:32px' data-setstate='normal'>إعادة المحاولة</button>" +
    "<button class='chip' style='height:32px' data-go='details'>تفاصيل المباراة</button></div></div>" +
    "<div class='state success'><div class='lbl'>نجاح</div><div class='ring'>" + SVG.success + "</div>" +
    "<div class='tt'>تم الحفظ</div>" +
    "<div class='dd'>التغييرات اتسجلت في سجل التدقيق بالفاعل والوقت.</div>" +
    "<div class='acts'><button class='chip on' style='height:32px' data-go='home'>رجوع</button></div></div>" +
    "<div class='state forbidden'><div class='lbl'>ممنوع</div><div class='ring'>" + SVG.forbidden + "</div>" +
    "<div class='tt'>مش مسموح</div>" +
    "<div class='dd'>الشاشة دي متاحة لدور «مالية» أو «مدير النظام» بس. كلّف مدير النظام يفتحلك الصلاحية.</div>" +
    "<div class='acts'><button class='chip' style='height:32px' data-go='profile'>رجوع</button></div></div>";

  function mount() {
    var html = "";
    ["ar", "en"].forEach(function (lang) {
      var set = window.OM_SCREENS[lang];
      Object.keys(set).forEach(function (k) {
        html += "<section class='screen' data-s='" + k + "' data-lang='" + lang + "' dir='" +
          (lang === "ar" ? "rtl" : "ltr") + "'>" + set[k] + "</section>";
      });
    });
    phone.insertAdjacentHTML("beforeend", html + STATE_HTML + STATE4);
    phone.insertAdjacentHTML("beforeend",
      "<section class='screen' data-s='league' data-lang='ar' dir='rtl' id='dyn-league'></section>");
    dynLeague = document.getElementById("dyn-league");
    // any image that fails to load becomes a labelled placeholder, never an empty box
    document.querySelectorAll(".img img, .rcard img, .card img").forEach(function (im) {
      var mark = function () { if (im.parentNode) im.parentNode.classList.add("ph"); };
      im.addEventListener("error", mark);
      if (im.complete && im.naturalWidth === 0) mark();
    });
    var adm = "";
    Object.keys(window.OM_ADMIN).forEach(function (k) {
      adm += "<section class='ascreen' data-s='a-" + k + "'>" + window.OM_ADMIN[k] + "</section>";
    });
    adminInner.innerHTML = adm;
  }

  mount();

  var qs = new URLSearchParams(location.search);
  if (qs.get("lang") === "en") setLang("en");
  if (qs.get("league")) state.leagueIdx = parseInt(qs.get("league"), 10) || 0;
  if (qs.get("tab")) state.leagueTab = qs.get("tab");
  if (qs.get("theme") === "dark" || qs.get("theme") === "light") applyTheme(qs.get("theme"));
  else applyTheme(currentTheme());
  show(qs.get("screen") || "home");
  if (qs.get("state")) syncState(qs.get("state"));
  setTimeout(fit, 80);
})();
