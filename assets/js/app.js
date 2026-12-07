// OM AGARM SPORTS — interactive prototype shell
// Handles: product switching, screen navigation, AR/EN direction, modals, states, responsive fit.
(function () {
  "use strict";

  var state = { prod: "viewer", screen: "home", lang: "ar", state: "normal" };

  var phone = document.getElementById("phone");
  var nav = document.getElementById("navlist");
  var adminStage = document.getElementById("admin-stage");
  var adminInner = document.getElementById("admin-inner");
  var phoneStage = document.getElementById("phone-stage");
  var curTitle = document.getElementById("cur-title");
  var curSub = document.getElementById("cur-sub");
  var langBtn = document.getElementById("langbtn");
  var canvas = document.getElementById("canvas");

  var NAV = {
    viewer: [
      ["home", "الرئيسية", "Home"], ["live", "المباريات المباشرة", "Live matches"],
      ["player", "مشغل المباراة", "Match player"], ["details", "تفاصيل المباراة", "Match details"],
      ["stats", "الإحصائيات", "Statistics"], ["leagues", "الدوريات", "Leagues"],
      ["teams", "الفرق", "Teams"], ["players", "اللاعبون", "Players"],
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

  function show(key) {
    state.screen = key;
    state.prod = key.indexOf("a-") === 0 ? "admin" : "viewer";

    if (state.prod === "admin") {
      phoneStage.style.display = "none";
      adminStage.style.display = "block";
      var as = adminStage.querySelectorAll(".ascreen");
      for (var i = 0; i < as.length; i++) as[i].classList.toggle("active", as[i].dataset.s === key);
      curSub.textContent = state.lang === "ar" ? "لوحة الإدارة · 1440×900" : "Admin dashboard · 1440×900";
    } else {
      phoneStage.style.display = "block";
      canvas.style.justifyContent = "center";
      canvas.style.direction = "";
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
      var s2 = Math.max(0.3, Math.min(1, av / 900, aw / 1440));
      adminInner.style.transform = "scale(" + s2.toFixed(3) + ")";
      adminInner.style.width = "1440px";
      adminStage.style.width = Math.round(1440 * s2) + "px";
      adminStage.style.height = Math.round(900 * s2) + "px";
    }
  }

  function setLang(lang) {
    state.lang = lang;
    var dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    phone.dir = dir;
    langBtn.textContent = lang === "ar" ? "English" : "العربية";
    show(state.screen);
  }

  function closeModals() {
    var m = document.querySelectorAll(".modal");
    for (var i = 0; i < m.length; i++) m[i].classList.remove("open");
  }

  document.addEventListener("click", function (e) {
    var go = e.target.closest("[data-go]");
    if (go) { show(go.dataset.go); return; }

    var prod = e.target.closest("[data-prod]");
    if (prod) { show(prod.dataset.prod === "admin" ? "a-ov" : "home"); return; }

    var st = e.target.closest("[data-setstate]");
    if (st) {
      state.state = st.dataset.setstate;
      phone.dataset.state = state.state;
      var sb = document.querySelectorAll("#state-seg button");
      for (var i = 0; i < sb.length; i++) sb[i].classList.toggle("on", sb[i] === st);
      return;
    }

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

  function mount() {
    var html = "";
    ["ar", "en"].forEach(function (lang) {
      var set = window.OM_SCREENS[lang];
      Object.keys(set).forEach(function (k) {
        html += "<section class='screen' data-s='" + k + "' data-lang='" + lang + "' dir='" +
          (lang === "ar" ? "rtl" : "ltr") + "'>" + set[k] + "</section>";
      });
    });
    phone.insertAdjacentHTML("beforeend", html + STATE_HTML);
    var adm = "";
    Object.keys(window.OM_ADMIN).forEach(function (k) {
      adm += "<section class='ascreen' data-s='a-" + k + "'>" + window.OM_ADMIN[k] + "</section>";
    });
    adminInner.innerHTML = adm;
  }

  mount();

  var qs = new URLSearchParams(location.search);
  if (qs.get("lang") === "en") setLang("en");
  var first = qs.get("screen") || (qs.get("product") === "admin" ? "a-ov" : "home");
  show(first);
  setTimeout(fit, 80);
})();
