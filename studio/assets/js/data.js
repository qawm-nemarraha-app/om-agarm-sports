/* sample data + mutable state (all local, no network) */
const AHL={ar:'شباب كفر الحاج علي',en:'Kafr El-Hag Ali Youth',short:'KHA',color:'#E30613'};
const ZAM={ar:'اتحاد ميت راضي',en:'Mit Rady Union',short:'MRU',color:'#F5F7EE'};
const P={};
P.p1={ar:'محمود عبد اللطيف',en:'Mahmoud Abdellatif'};
P.p2={ar:'أحمد فتحي',en:'Ahmed Fathy'};
P.p3={ar:'كريم السيد',en:'Karim El-Sayed'};
P.p4={ar:'مصطفى إبراهيم',en:'Mostafa Ibrahim'};
P.p5={ar:'حسام الدين رجب',en:'Hossam Eldin Ragab'};
P.p6={ar:'عمرو حسن',en:'Amr Hassan'};
P.p7={ar:'سيد الطيب',en:'Sayed El-Tayeb'};
P.p8={ar:'يوسف سالم',en:'Youssef Salem'};

window.S = {
  lang:'ar', screen:'dash', onAir:true, running:true, level:'center',
  clock:67*60+12, half:2, home:AHL, away:ZAM, score:[2,1],
  preview:'CAM 02', program:'CAM 01', transition:'cut',
  gfxTab:'score', matchTab:'quick', cfgSection:'general', cfgDirty:false,
  camTab:'sources', roleIdx:3, clipSeq:4,
  states:{events:'ok', clips:'ok', conn:'ok', log:'ok'},
  gfx:{score:true,ticker:true,lineup:false,stats:false,bug:true,next:true,red:false},
  events:[
    {m:'67:04',type:'sub',team:'home',p:P.p2,inp:P.p3},
    {m:'62:41',type:'yellow',team:'away',p:P.p4},
    {m:'51:18',type:'goal',team:'home',p:P.p6},
    {m:'39:02',type:'goal',team:'away',p:P.p5},
    {m:'23:37',type:'goal',team:'home',p:P.p1},
    {m:'21:05',type:'yellow',team:'home',p:P.p7},
    {m:'00:00',type:'kick',team:'home',p:null},
  ],
  cams:[
    {id:'CAM 01',name:{ar:'الكاميرا الرئيسية',en:'Main camera'},res:'1080p50',st:'live',iso:true},
    {id:'CAM 02',name:{ar:'كاميرا الجزاء',en:'Penalty box'},res:'1080p50',st:'live',iso:true},
    {id:'CAM 03',name:{ar:'كاميرا المدرجات',en:'Stands'},res:'1080p50',st:'live',iso:false},
    {id:'CAM 04',name:{ar:'كاميرا المرمى',en:'Goal cam'},res:'1080p50',st:'standby',iso:false},
    {id:'CAM 05',name:{ar:'كاميرا المدربين',en:'Bench'},res:'1080p50',st:'off',iso:false},
    {id:'CAM 06',name:{ar:'كاميرا الطيران',en:'Aerial'},res:'1080p50',st:'off',iso:false},
  ],
  clips:[
    {id:1,name:{ar:'هدف كفر الحاج علي الأول — 23\'',en:"KHA 1st goal — 23'"},dur:'00:09.0',cam:'CAM 02',st:'ok'},
    {id:2,name:{ar:'هدف ميت راضي — 39\'',en:"Mit Rady goal — 39'"},dur:'00:12.4',cam:'CAM 04',st:'ok'},
    {id:3,name:{ar:'هدف كفر الحاج علي الثاني — 51\'',en:"KHA 2nd goal — 51'"},dur:'00:11.2',cam:'CAM 01',st:'idle'},
  ],
  chans:[
    {id:'c1',n:{ar:'تعليق ١',en:'Commentary 1'},db:-6.2,lvl:78,vol:72,mute:false},
    {id:'c2',n:{ar:'تعليق ٢',en:'Commentary 2'},db:-18.4,lvl:26,vol:34,mute:false},
    {id:'c3',n:{ar:'استاد ١',en:'Stadium 1'},db:-9.8,lvl:52,vol:58,mute:false},
    {id:'c4',n:{ar:'استاد ٢',en:'Stadium 2'},db:-12.1,lvl:44,vol:46,mute:false},
    {id:'c5',n:{ar:'ميك ٣',en:'Mic 3'},db:null,lvl:3,vol:50,mute:true},
    {id:'c6',n:{ar:'موسيقى',en:'Music'},db:-24.0,lvl:16,vol:26,mute:false},
  ],
  dests:[
    {id:'app',code:'OA',n:{ar:'تطبيق OM AGARM',en:'OM AGARM app'},res:'1080p50 · H.264',br:'6.2 Mbps',st:'on'},
    {id:'yt',code:'YT',n:{ar:'يوتيوب',en:'YouTube'},res:'1080p50 · H.264',br:'6.0 Mbps',st:'on'},
    {id:'fb',code:'FB',n:{ar:'فيسبوك',en:'Facebook'},res:'720p50 · H.264',br:'3.1 Mbps',st:'warn'},
    {id:'tt',code:'TT',n:{ar:'تيك توك',en:'TikTok'},res:'—',br:'—',st:'off'},
  ],
  log:[
    {t:'20:41:12',m:{ar:'CAM 05 — إشارة منقطعة',en:'CAM 05 — signal lost'},k:'err'},
    {t:'20:38:40',m:{ar:'فيسبوك — بت ريت نزل لـ3.1 Mbps',en:'Facebook — bitrate dropped to 3.1 Mbps'},k:'warn'},
    {t:'20:35:02',m:{ar:'تم حفظ كليب «هدف كفر الحاج علي الثاني»',en:'Clip saved: KHA 2nd goal'},k:'ok'},
    {t:'20:31:55',m:{ar:'جرافيكس «الشريط الإخباري» على الهواء',en:'Graphics "News ticker" on air'},k:'ok'},
  ],
  notes:'',
  roles:[
    {ar:'مدير النظام',en:'System admin'},{ar:'مدير البث',en:'Stream manager'},{ar:'مشغّل كاميرا',en:'Camera op'},
    {ar:'مشغّل جرافيكس',en:'Graphics op'},{ar:'مشغّل صوت',en:'Audio op'},{ar:'مشغّل ريبلاي',en:'Replay op'},
    {ar:'مشغّل مباراة',en:'Match op'},{ar:'مدير إنتاج',en:'Production manager'},
  ],
  permMods:[
    {ar:'لوحة التحكم',en:'Dashboard'},{ar:'المخرج المباشر',en:'Live Director'},{ar:'الكاميرات',en:'Cameras'},
    {ar:'الجرافيكس',en:'Graphics'},{ar:'إدارة المباراة',en:'Match ops'},{ar:'الريبلاي',en:'Replay'},
    {ar:'الصوت',en:'Audio'},{ar:'البث المتعدد',en:'Multistream'},{ar:'إعدادات الإنتاج',en:'Production config'},
    {ar:'الأدوار والمستخدمين',en:'Roles & users'},
  ],
  perms:[
    [1,1,.5,.5,.5,.5,.5,1],[1,1,.5,0,0,0,0,.5],[1,1,1,0,0,.5,0,1],[1,1,0,1,0,0,.5,.5],
    [1,.5,0,.5,0,0,1,.5],[1,1,0,0,0,1,.5,.5],[1,.5,.5,0,1,0,0,.5],[1,1,0,0,0,0,0,.5],
    [1,.5,0,0,0,0,0,1],[1,0,0,0,0,0,0,.5],
  ],
};
