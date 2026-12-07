/* ============================================================
   store-seed.js — لقطة من الستور المشترك (omag-store.js)
   المصدر: data/store-export.json المصدَّر من وكيل النشر.
   اللقطة دي بتخلي النموذج يشتغل أوفلاين ومن file:// مباشرة،
   من غير fetch. المجموعات الرياضية بس: دوريات/مواسم/مجموعات/أدوار/
   فرق/لاعبين/مباريات/إحصاءات/أحداث.
   مجموعات الرعاية (sponsors/assets/contracts/...) مش بتتاخد من هنا:
   شكلها مختلف، وموديول الرعاية بيملك نسخته.
   لو التصدير رجع فاضي، الشاشة بتقول «مش متصل» زي ما هي.
   ============================================================ */
window.OMAG_SHARED_STORE = {
 "source": "https://qawm-nemarraha-app.github.io/om-agarm-sports/data/store-export.json",
 "contract": "https://qawm-nemarraha-app.github.io/om-agarm-sports/data/store-contract.md",
 "generatedAt": "2026-12-07T15:04:27.282Z",
 "exportVersion": 1,
 "collections": {
  "leagues": [
   {
    "id": "LG-01",
    "name": "دوري مراكز الشرقية",
    "level": "مركز",
    "center": "الزقازيق",
    "governorate": "الشرقية",
    "logo": null,
    "color": "#FFB627",
    "seasonId": "SN-01"
   },
   {
    "id": "LG-02",
    "name": "دوري قرى الزقازيق",
    "level": "قرية",
    "center": "الزقازيق",
    "governorate": "الشرقية",
    "logo": null,
    "color": "#17BFA6",
    "seasonId": "SN-02"
   },
   {
    "id": "LG-03",
    "name": "دوري محافظة الشرقية",
    "level": "محافظة",
    "center": "الزقازيق",
    "governorate": "الشرقية",
    "logo": null,
    "color": "#5B8DEF",
    "seasonId": "SN-03"
   }
  ],
  "seasons": [
   {
    "id": "SN-01",
    "leagueId": "LG-01",
    "name": "٢٠٢٥/٢٠٢٦",
    "from": "2025-09-12",
    "to": "2026-05-30"
   },
   {
    "id": "SN-02",
    "leagueId": "LG-02",
    "name": "٢٠٢٥/٢٠٢٦",
    "from": "2025-10-03",
    "to": "2026-04-18"
   },
   {
    "id": "SN-03",
    "leagueId": "LG-03",
    "name": "٢٠٢٥/٢٠٢٦",
    "from": "2025-11-01",
    "to": "2026-06-12"
   }
  ],
  "groups": [
   {
    "id": "GR-01",
    "seasonId": "SN-01",
    "name": "المجموعة أ",
    "order": 1
   },
   {
    "id": "GR-02",
    "seasonId": "SN-01",
    "name": "المجموعة ب",
    "order": 2
   }
  ],
  "stages": [
   {
    "id": "ST-01",
    "seasonId": "SN-01",
    "name": "الدور الأول",
    "order": 1
   },
   {
    "id": "ST-02",
    "seasonId": "SN-01",
    "name": "نصف النهائي",
    "order": 2
   },
   {
    "id": "ST-03",
    "seasonId": "SN-01",
    "name": "النهائي",
    "order": 3
   }
  ],
  "teams": [
   {
    "id": "TM-01",
    "leagueId": "LG-01",
    "name": "شباب كفر الحاج علي",
    "crest": null,
    "colors": [
     "#E30613",
     "#F5F1E8"
    ],
    "village": "كفر الحاج علي",
    "center": "الزقازيق"
   },
   {
    "id": "TM-02",
    "leagueId": "LG-01",
    "name": "اتحاد ميت راضي",
    "crest": null,
    "colors": [
     "#F5F1E8",
     "#0B0F14"
    ],
    "village": "ميت راضي",
    "center": "الزقازيق"
   },
   {
    "id": "TM-03",
    "leagueId": "LG-01",
    "name": "نجوم منيا القمح",
    "crest": null,
    "colors": [
     "#17BFA6",
     "#0B0F14"
    ],
    "village": "منيا القمح",
    "center": "منيا القمح"
   },
   {
    "id": "TM-04",
    "leagueId": "LG-01",
    "name": "أهلي أبو كبير",
    "crest": null,
    "colors": [
     "#FFB627",
     "#0B0F14"
    ],
    "village": "أبو كبير",
    "center": "أبو كبير"
   },
   {
    "id": "TM-05",
    "leagueId": "LG-02",
    "name": "شباب ههيا",
    "crest": null,
    "colors": [
     "#5B8DEF",
     "#F5F1E8"
    ],
    "village": "ههيا",
    "center": "ههيا"
   },
   {
    "id": "TM-06",
    "leagueId": "LG-02",
    "name": "اتحاد ديرب نجم",
    "crest": null,
    "colors": [
     "#8FB6FF",
     "#0B0F14"
    ],
    "village": "ديرب نجم",
    "center": "ديرب نجم"
   },
   {
    "id": "TM-07",
    "leagueId": "LG-02",
    "name": "أولاد أبو حماد",
    "crest": null,
    "colors": [
     "#C9A227",
     "#0B0F14"
    ],
    "village": "أبو حماد",
    "center": "أبو حماد"
   },
   {
    "id": "TM-08",
    "leagueId": "LG-03",
    "name": "منتخب فاقوس",
    "crest": null,
    "colors": [
     "#B9C4D4",
     "#0B0F14"
    ],
    "village": "فاقوس",
    "center": "فاقوس"
   }
  ],
  "players": [
   {
    "id": "PL-01",
    "teamId": "TM-01",
    "seasonId": "SN-01",
    "name": "محمد السيد",
    "number": 9,
    "position": "مهاجم",
    "goals": 14,
    "assists": 3,
    "photo": null
   },
   {
    "id": "PL-02",
    "teamId": "TM-01",
    "seasonId": "SN-01",
    "name": "أحمد فتحي",
    "number": 10,
    "position": "وسط",
    "goals": 6,
    "assists": 11,
    "photo": null
   },
   {
    "id": "PL-03",
    "teamId": "TM-01",
    "seasonId": "SN-01",
    "name": "كريم عبد الله",
    "number": 1,
    "position": "حارس",
    "goals": 0,
    "assists": 0,
    "photo": null
   },
   {
    "id": "PL-04",
    "teamId": "TM-02",
    "seasonId": "SN-01",
    "name": "يوسف رمضان",
    "number": 7,
    "position": "جناح",
    "goals": 9,
    "assists": 5,
    "photo": null
   },
   {
    "id": "PL-05",
    "teamId": "TM-02",
    "seasonId": "SN-01",
    "name": "عمر حسن",
    "number": 4,
    "position": "دفاع",
    "goals": 1,
    "assists": 2,
    "photo": null
   },
   {
    "id": "PL-06",
    "teamId": "TM-03",
    "seasonId": "SN-01",
    "name": "زياد مصطفى",
    "number": 11,
    "position": "جناح",
    "goals": 8,
    "assists": 4,
    "photo": null
   },
   {
    "id": "PL-07",
    "teamId": "TM-04",
    "seasonId": "SN-01",
    "name": "سيف الدين عادل",
    "number": 8,
    "position": "وسط",
    "goals": 5,
    "assists": 7,
    "photo": null
   }
  ],
  "matches": [
   {
    "id": "MT-01",
    "leagueId": "LG-01",
    "seasonId": "SN-01",
    "stageId": "ST-01",
    "round": 6,
    "homeTeamId": "TM-01",
    "awayTeamId": "TM-02",
    "kickoff": "2026-12-07T19:30:00+02:00",
    "venue": "ملعب مركز الزقازيق",
    "status": "live",
    "homeScore": 2,
    "awayScore": 1,
    "minute": 67,
    "half": 2,
    "streamStatus": "on_air",
    "viewerCount": 1284,
    "events": []
   },
   {
    "id": "MT-02",
    "leagueId": "LG-01",
    "seasonId": "SN-01",
    "stageId": "ST-01",
    "round": 6,
    "homeTeamId": "TM-03",
    "awayTeamId": "TM-04",
    "kickoff": "2026-12-07T21:00:00+02:00",
    "venue": "ملعب منيا القمح",
    "status": "scheduled",
    "homeScore": 0,
    "awayScore": 0,
    "minute": 0,
    "half": 0,
    "streamStatus": "off",
    "viewerCount": 0,
    "events": []
   },
   {
    "id": "MT-03",
    "leagueId": "LG-02",
    "seasonId": "SN-02",
    "stageId": "ST-01",
    "round": 4,
    "homeTeamId": "TM-05",
    "awayTeamId": "TM-06",
    "kickoff": "2026-12-06T18:00:00+02:00",
    "venue": "ملعب ههيا",
    "status": "finished",
    "homeScore": 1,
    "awayScore": 1,
    "minute": 90,
    "half": 2,
    "streamStatus": "off",
    "viewerCount": 0,
    "events": []
   }
  ],
  "matchStats": [
   {
    "id": "MS-01",
    "matchId": "MT-01",
    "teamId": "TM-01",
    "possession": 58,
    "shots": 12,
    "shotsOnTarget": 6,
    "corners": 5,
    "fouls": 8,
    "cards": 1,
    "passAccuracy": 84
   },
   {
    "id": "MS-02",
    "matchId": "MT-01",
    "teamId": "TM-02",
    "possession": 42,
    "shots": 7,
    "shotsOnTarget": 3,
    "corners": 2,
    "fouls": 11,
    "cards": 2,
    "passAccuracy": 77
   },
   {
    "id": "MS-03",
    "matchId": "MT-01",
    "playerId": "PL-01",
    "teamId": "TM-01",
    "rating": 8.4,
    "minutes": 67,
    "motm": true
   },
   {
    "id": "MS-04",
    "matchId": "MT-01",
    "playerId": "PL-04",
    "teamId": "TM-02",
    "rating": 7.1,
    "minutes": 67,
    "motm": false
   }
  ],
  "events": [
   {
    "id": "EV-01",
    "matchId": "MT-01",
    "kind": "goal",
    "minute": 23,
    "half": 1,
    "teamId": "TM-01",
    "playerId": "PL-01",
    "note": "تسديدة من داخل المنطقة",
    "at": "2026-12-07T19:53:00+02:00",
    "by": "US-03"
   },
   {
    "id": "EV-02",
    "matchId": "MT-01",
    "kind": "goal",
    "minute": 41,
    "half": 1,
    "teamId": "TM-02",
    "playerId": "PL-04",
    "note": "ركلة جزاء",
    "at": "2026-12-07T20:11:00+02:00",
    "by": "US-03"
   },
   {
    "id": "EV-03",
    "matchId": "MT-01",
    "kind": "yellow",
    "minute": 55,
    "half": 2,
    "teamId": "TM-02",
    "playerId": "PL-05",
    "note": "إنذار",
    "at": "2026-12-07T20:25:00+02:00",
    "by": "US-03"
   },
   {
    "id": "EV-04",
    "matchId": "MT-01",
    "kind": "goal",
    "minute": 62,
    "half": 2,
    "teamId": "TM-01",
    "playerId": "PL-02",
    "note": "رأسية من ركلة ركنية",
    "at": "2026-12-07T20:32:00+02:00",
    "by": "US-03"
   },
   {
    "id": "EV-05",
    "matchId": "MT-01",
    "kind": "correction",
    "minute": 62,
    "half": 2,
    "teamId": "TM-01",
    "playerId": "PL-02",
    "note": "تصحيح: الهدف لصالح كفر الحاج علي",
    "at": "2026-12-07T20:34:00+02:00",
    "by": "US-01"
   }
  ]
 }
};
