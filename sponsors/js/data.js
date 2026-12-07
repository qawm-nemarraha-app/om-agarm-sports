/* ============================================================
   data.js — بيانات عينة (Sample data)
   كل الأرقام هنا عينة تصميمية، مش بيانات إنتاج.
   ============================================================ */
window.OMAG = window.OMAG || {};
OMAG.data = {
  org: { name: { ar: 'OM AGARM SPORTS', en: 'OM AGARM SPORTS' }, season: { ar: 'موسم 2026/27', en: 'Season 2026/27' },
    gov: { ar: 'محافظة الشرقية', en: 'Sharqia governorate' },
    center: { ar: 'مركز الزقازيق', en: 'Zagazig center' },
    level: { ar: 'دوري مركز', en: 'Center league' } },

  sponsors: [
    { id: 'SP-041', name: { ar: 'نايل تيليكوم', en: 'Nile Telecom' }, mark: 'NT', cat: { ar: 'اتصالات', en: 'Telecom' }, level: 'platinum',
      status: 'active', contracts: 2, placements: 6, value: 4500000, since: '2024', last: { ar: 'منذ ساعتين', en: '2h ago' },
      contact: { ar: 'هدى سامي — مديرة الشراكات', en: 'Hoda Samy — Partnerships Lead' }, phone: '+20 100 234 8890',
      mail: 'hoda@niletelecom.example', web: 'niletelecom.example',
      desc: { ar: 'مشغّل اتصالات مصري، راعي رسمي للمسابقة منذ 2024.', en: 'Egyptian telecom operator, official competition sponsor since 2024.' } },
    { id: 'SP-038', name: { ar: 'أوريكس موتورز', en: 'Oryx Motors' }, mark: 'OM', cat: { ar: 'سيارات', en: 'Automotive' }, level: 'platinum',
      status: 'active', contracts: 3, placements: 8, value: 3200000, since: '2023', last: { ar: 'أمس', en: 'Yesterday' },
      contact: { ar: 'كريم فؤاد — مدير التسويق', en: 'Karim Fouad — Marketing Manager' }, phone: '+20 101 887 4412',
      mail: 'karim@oryxmotors.example', web: 'oryxmotors.example',
      desc: { ar: 'وكيل سيارات، الراعي الرئيسي للموسم.', en: 'Vehicle distributor, main season sponsor.' } },
    { id: 'SP-044', name: { ar: 'دلتا للمياه', en: 'Delta Water' }, mark: 'DW', cat: { ar: 'مشروبات', en: 'Beverages' }, level: 'gold',
      status: 'active', contracts: 1, placements: 4, value: 1950000, since: '2025', last: { ar: 'منذ 3 أيام', en: '3 days ago' },
      contact: { ar: 'سارة منصور — مسؤولة العلامة', en: 'Sara Mansour — Brand Lead' }, phone: '+20 102 556 7710',
      mail: 'sara@deltawater.example', web: 'deltawater.example',
      desc: { ar: 'مياه معبأة، راعي ذهبي لفئة المشروبات.', en: 'Bottled water, gold sponsor for beverages.' } },
    { id: 'SP-047', name: { ar: 'سما للطيران', en: 'Sama Airlines' }, mark: 'SA', cat: { ar: 'طيران', en: 'Aviation' }, level: 'gold',
      status: 'active', contracts: 2, placements: 5, value: 1950000, since: '2025', last: { ar: 'منذ 5 أيام', en: '5 days ago' },
      contact: { ar: 'عمرو لطفي — الشراكات', en: 'Amr Lotfy — Partnerships' }, phone: '+20 106 443 2210',
      mail: 'amr@samaair.example', web: 'samaair.example',
      desc: { ar: 'شركة طيران، راعي السفر الرسمي للفريق.', en: 'Airline, official team travel sponsor.' } },
    { id: 'SP-050', name: { ar: 'تكنو موبايل', en: 'Techno Mobile' }, mark: 'TM', cat: { ar: 'إلكترونيات', en: 'Electronics' }, level: 'gold',
      status: 'pending', contracts: 1, placements: 3, value: 1150000, since: '2026', last: { ar: 'منذ 6 ساعات', en: '6h ago' },
      contact: { ar: 'محمد الشريف — تجاري', en: 'Mohamed ElSherif — Commercial' }, phone: '+20 109 118 6655',
      mail: 'm.sherif@technomobile.example', web: 'technomobile.example',
      desc: { ar: 'هواتف وأجهزة، عقد جديد بانتظار التوقيع.', en: 'Phones and devices, new contract awaiting signature.' } },
    { id: 'SP-029', name: { ar: 'حلاوة الشرق', en: 'Halawa El Sharq' }, mark: 'HS', cat: { ar: 'أغذية', en: 'Food' }, level: 'bronze',
      status: 'ended', contracts: 1, placements: 2, value: 520000, since: '2026', last: { ar: 'منذ أسبوعين', en: '2 weeks ago' },
      contact: { ar: 'نيفين عادل — تسويق', en: 'Nevine Adel — Marketing' }, phone: '+20 111 220 3344',
      mail: 'nevine@halawa.example', web: 'halawa.example',
      desc: { ar: 'حلويات، عقد منتهي في 30 نوفمبر 2026.', en: 'Confectionery, contract ended 30 Nov 2026.' } },
    { id: 'SP-046', name: { ar: 'فارما لايف', en: 'Pharma Life' }, mark: 'PL', cat: { ar: 'أدوية', en: 'Pharma' }, level: 'silver',
      status: 'active', contracts: 1, placements: 3, value: 560000, since: '2025', last: { ar: 'اليوم 11:20', en: 'Today 11:20' },
      contact: { ar: 'د. منى رأفت — الشؤون العلمية', en: 'Dr. Mona Raafat — Medical Affairs' }, phone: '+20 100 777 8899',
      mail: 'mona@pharmalife.example', web: 'pharmalife.example',
      desc: { ar: 'مستحضرات دوائية، راعي صحة الرياضي.', en: 'Pharmaceuticals, athlete health sponsor.' } },
    { id: 'SP-052', name: { ar: 'بيت التمويل', en: 'Beit Tamweel' }, mark: 'BT', cat: { ar: 'بنوك', en: 'Banking' }, level: 'silver',
      status: 'pending', contracts: 1, placements: 4, value: 1150000, since: '2026', last: { ar: 'منذ يومين', en: '2 days ago' },
      contact: { ar: 'أحمد صلاح — علاقات', en: 'Ahmed Salah — Relations' }, phone: '+20 115 330 1122',
      mail: 'a.salah@beittamweel.example', web: 'beittamweel.example',
      desc: { ar: 'تمويل مصرفي، عقد بانتظار اعتماد مالي.', en: 'Consumer finance, contract awaiting finance approval.' } },
    { id: 'SP-031', name: { ar: 'ستار إينرجي', en: 'Star Energy' }, mark: 'SE', cat: { ar: 'طاقة', en: 'Energy' }, level: 'silver',
      status: 'expiring', contracts: 1, placements: 2, value: 640000, since: '2025', last: { ar: 'منذ 9 أيام', en: '9 days ago' },
      contact: { ar: 'طارق حسني — تجاري', en: 'Tarek Hosny — Commercial' }, phone: '+20 122 445 6677',
      mail: 'tarek@starenergy.example', web: 'starenergy.example',
      desc: { ar: 'طاقة متجددة، العقد ينتهي 31 ديسمبر 2026.', en: 'Renewables, contract ends 31 Dec 2026.' } },
    { id: 'SP-053', name: { ar: 'ميدان للتطوير', en: 'Maydan Development' }, mark: 'MD', cat: { ar: 'عقارات', en: 'Real estate' }, level: 'gold',
      status: 'active', contracts: 1, placements: 3, value: 1200000, since: '2026', last: { ar: 'منذ 4 ساعات', en: '4h ago' },
      contact: { ar: 'ليلى فتحي — تسويق', en: 'Laila Fathy — Marketing' }, phone: '+20 128 909 3344',
      mail: 'laila@maydan.example', web: 'maydan.example',
      desc: { ar: 'تطوير عقاري، راعي استوديو التحليل.', en: 'Real estate developer, analysis studio sponsor.' } },
    { id: 'SP-055', name: { ar: 'أجرو مصر', en: 'Agro Masr' }, mark: 'AM', cat: { ar: 'زراعة', en: 'Agriculture' }, level: 'bronze',
      status: 'pending', contracts: 0, placements: 0, value: 240000, since: '2026', last: { ar: 'منذ 3 ساعات', en: '3h ago' },
      contact: { ar: 'حسام الدين — مبيعات', en: 'Hossam Eldin — Sales' }, phone: '+20 120 556 7788',
      mail: 'hossam@agromasr.example', web: 'agromasr.example',
      desc: { ar: 'مستلزمات زراعية، ملف جديد بدون عقد.', en: 'Agricultural supplies, new profile without a contract.' } },
    { id: 'SP-056', name: { ar: 'كايرو للتأمين', en: 'Cairo Insurance' }, mark: 'CI', cat: { ar: 'تأمين', en: 'Insurance' }, level: 'bronze',
      status: 'pending', contracts: 0, placements: 0, value: 180000, since: '2026', last: { ar: 'منذ يوم', en: '1 day ago' },
      contact: { ar: 'رامي جابر — أعمال', en: 'Ramy Gaber — Business' }, phone: '+20 100 663 2244',
      mail: 'ramy@cairoins.example', web: 'cairoins.example',
      desc: { ar: 'تأمين، ملف بانتظار مراجعة قانونية.', en: 'Insurance, profile awaiting legal review.' } }
  ],

  packages: [
    { id: 'PKG-01', name: { ar: 'الراعي الرسمي للمسابقة', en: 'Official Tournament Sponsor' }, level: 'platinum', price: 4500000,
      placements: 8, deliverables: 24, exclusive: true, using: 1, status: 'active',
      items: [{ ar: 'لوحة LED المحيطية', en: 'Pitch LED boards' }, { ar: 'شريط البث السفلي', en: 'Broadcast lower bar' },
              { ar: 'بطاقة ما قبل المباراة', en: 'Pre-match bumper' }, { ar: 'خلفية المؤتمر الصحفي', en: 'Press backdrop' },
              { ar: 'شارة التطبيق', en: 'In-app badge' }, { ar: 'شاشة الملعب', en: 'Big screen' }] },
    { id: 'PKG-02', name: { ar: 'الراعي الرئيسي', en: 'Main Sponsor' }, level: 'platinum', price: 3200000,
      placements: 6, deliverables: 18, exclusive: true, using: 1, status: 'active',
      items: [{ ar: 'لوحة LED المحيطية', en: 'Pitch LED boards' }, { ar: 'شريط البث السفلي', en: 'Broadcast lower bar' },
              { ar: 'استوديو التحليل', en: 'Analysis studio' }, { ar: 'شارة التطبيق', en: 'In-app badge' }] },
    { id: 'PKG-03', name: { ar: 'ذهبي', en: 'Gold' }, level: 'gold', price: 1950000,
      placements: 5, deliverables: 14, exclusive: false, using: 4, status: 'active',
      items: [{ ar: 'لوحة LED المحيطية', en: 'Pitch LED boards' }, { ar: 'فاصل الشوط', en: 'Half-time bumper' },
              { ar: 'خلفية المؤتمر الصحفي', en: 'Press backdrop' }] },
    { id: 'PKG-04', name: { ar: 'فضي', en: 'Silver' }, level: 'silver', price: 1150000,
      placements: 3, deliverables: 9, exclusive: false, using: 3, status: 'active',
      items: [{ ar: 'راعي الإعادة', en: 'Replay bumper' }, { ar: 'شارة التطبيق', en: 'In-app badge' }] },
    { id: 'PKG-05', name: { ar: 'برونزي', en: 'Bronze' }, level: 'bronze', price: 520000,
      placements: 2, deliverables: 6, exclusive: false, using: 3, status: 'active',
      items: [{ ar: 'إشعار الموبايل', en: 'Mobile notification' }] },
    { id: 'PKG-06', name: { ar: 'باقة مخصصة', en: 'Custom package' }, level: 'custom', price: 0,
      placements: 0, deliverables: 0, exclusive: false, using: 2, status: 'draft',
      items: [{ ar: 'بتتبني حسب الاتفاق', en: 'Built per agreement' }] }
  ],

  placements: [
    { id: 'PL-01', name: { ar: 'لوحة LED المحيطية', en: 'Pitch LED boards' }, type: { ar: 'ملعب', en: 'Stadium' }, exclusive: true,
      slots: 12, booked: 8, unit: 180000, state: 'open', spec: '1920×360 · MP4 / PNG · 15s' },
    { id: 'PL-02', name: { ar: 'شريط البث السفلي', en: 'Broadcast lower bar' }, type: { ar: 'بث', en: 'Broadcast' }, exclusive: true,
      slots: 8, booked: 8, unit: 240000, state: 'conflict', spec: '1920×180 · PNG · 10s' },
    { id: 'PL-03', name: { ar: 'بطاقة ما قبل المباراة', en: 'Pre-match bumper' }, type: { ar: 'بث', en: 'Broadcast' }, exclusive: false,
      slots: 8, booked: 4, unit: 150000, state: 'open', spec: '1920×1080 · MP4 · 8s' },
    { id: 'PL-04', name: { ar: 'خلفية المؤتمر الصحفي', en: 'Press backdrop' }, type: { ar: 'فعالية', en: 'Event' }, exclusive: true,
      slots: 4, booked: 2, unit: 90000, state: 'open', spec: { ar: '3000×2000 · PDF · طباعة', en: '3000×2000 · PDF · print' } },
    { id: 'PL-05', name: { ar: 'شارة الراعي في التطبيق', en: 'In-app sponsor badge' }, type: { ar: 'تطبيق', en: 'App' }, exclusive: false,
      slots: 10, booked: 5, unit: 120000, state: 'open', spec: { ar: '750×220 · PNG · ثابت', en: '750×220 · PNG · static' } },
    { id: 'PL-06', name: { ar: 'استوديو التحليل', en: 'Analysis studio' }, type: { ar: 'بث', en: 'Broadcast' }, exclusive: true,
      slots: 6, booked: 3, unit: 160000, state: 'open', spec: { ar: '1920×1080 · PNG · ثابت', en: '1920×1080 · PNG · static' } },
    { id: 'PL-07', name: { ar: 'شاشة الملعب العملاقة', en: 'Big screen' }, type: { ar: 'ملعب', en: 'Stadium' }, exclusive: false,
      slots: 6, booked: 2, unit: 130000, state: 'open', spec: '1280×720 · MP4 · 10s' },
    { id: 'PL-08', name: { ar: 'إشعار الموبايل', en: 'Mobile notification' }, type: { ar: 'تطبيق', en: 'App' }, exclusive: false,
      slots: 12, booked: 1, unit: 45000, state: 'open', spec: { ar: 'نص + أيقونة · 90 حرف', en: 'Text + icon · 90 characters' } },
    { id: 'PL-09', name: { ar: 'فاصل الشوط', en: 'Half-time bumper' }, type: { ar: 'بث', en: 'Broadcast' }, exclusive: false,
      slots: 8, booked: 3, unit: 110000, state: 'open', spec: '1920×1080 · MP4 · 6s' },
    { id: 'PL-10', name: { ar: 'راعي الإعادة', en: 'Replay bumper' }, type: { ar: 'بث', en: 'Broadcast' }, exclusive: false,
      slots: 8, booked: 4, unit: 95000, state: 'open', spec: '1280×720 · MP4 · 4s' }
  ],

  campaigns: [
    { id: 'CMP-112', name: { ar: 'بداية الموسم', en: 'Season kickoff' }, sponsor: 'SP-041', placements: 4, from: '15 Sep 2026', to: '30 Nov 2026',
      status: 'active', exec: 82, alert: null },
    { id: 'CMP-118', name: { ar: 'طريق الأبطال', en: 'Road to the title' }, sponsor: 'SP-038', placements: 6, from: '01 Oct 2026', to: '31 Jan 2027',
      status: 'active', exec: 64, alert: null },
    { id: 'CMP-104', name: { ar: 'صيف دلتا', en: 'Delta summer' }, sponsor: 'SP-044', placements: 2, from: '01 Jun 2026', to: '30 Sep 2026',
      status: 'ended', exec: 100, alert: null },
    { id: 'CMP-121', name: { ar: 'السفر مع الفريق', en: 'Travel with the team' }, sponsor: 'SP-047', placements: 3, from: '01 Nov 2026', to: '31 May 2027',
      status: 'active', exec: 48, alert: null },
    { id: 'CMP-126', name: { ar: 'تكنو كل مباراة', en: 'Techno every match' }, sponsor: 'SP-050', placements: 2, from: '15 Dec 2026', to: '30 Jun 2027',
      status: 'scheduled', exec: 0, alert: null },
    { id: 'CMP-128', name: { ar: 'حلاوة الشرق — رمضان', en: 'Halawa — Ramadan' }, sponsor: 'SP-029', placements: 2, from: '01 Mar 2027', to: '10 Apr 2027',
      status: 'scheduled', exec: 0, alert: null },
    { id: 'CMP-115', name: { ar: 'صحة الرياضي', en: 'Athlete health' }, sponsor: 'SP-046', placements: 3, from: '01 Oct 2026', to: '30 Apr 2027',
      status: 'active', exec: 71, alert: null },
    { id: 'CMP-109', name: { ar: 'الشراكة المصرفية', en: 'Banking partnership' }, sponsor: 'SP-052', placements: 4, from: '01 Nov 2026', to: '31 Jul 2027',
      status: 'paused', exec: 36, alert: { ar: 'موقوفة: تعارض حصرية على شريط البث', en: 'Paused: exclusivity conflict on lower bar' } }
  ],

  contracts: [
    { no: 'SP-2026-041', sponsor: 'SP-041', pkg: 'PKG-01', from: '01 Sep 2026', to: '31 May 2027', value: 4500000, pay: 'partial', status: 'active', deliverables: 24, done: 16 },
    { no: 'SP-2026-038', sponsor: 'SP-038', pkg: 'PKG-02', from: '15 Aug 2026', to: '30 Jun 2027', value: 3200000, pay: 'paid', status: 'active', deliverables: 18, done: 12 },
    { no: 'SP-2026-044', sponsor: 'SP-044', pkg: 'PKG-03', from: '01 Oct 2026', to: '30 Apr 2027', value: 1950000, pay: 'paid', status: 'active', deliverables: 14, done: 9 },
    { no: 'SP-2026-047', sponsor: 'SP-047', pkg: 'PKG-03', from: '01 Nov 2026', to: '31 May 2027', value: 1950000, pay: 'partial', status: 'active', deliverables: 14, done: 6 },
    { no: 'SP-2026-050', sponsor: 'SP-050', pkg: 'PKG-04', from: '01 Dec 2026', to: '30 Jun 2027', value: 1150000, pay: 'unpaid', status: 'pending', deliverables: 9, done: 0 },
    { no: 'SP-2026-031', sponsor: 'SP-031', pkg: 'PKG-04', from: '01 Jul 2026', to: '31 Dec 2026', value: 640000, pay: 'partial', status: 'expiring', deliverables: 9, done: 7 },
    { no: 'SP-2026-029', sponsor: 'SP-029', pkg: 'PKG-05', from: '01 Jun 2026', to: '30 Nov 2026', value: 520000, pay: 'paid', status: 'ended', deliverables: 6, done: 6 },
    { no: 'SP-2026-052', sponsor: 'SP-052', pkg: 'PKG-04', from: '01 Dec 2026', to: '31 Jul 2027', value: 1150000, pay: 'unpaid', status: 'pending', deliverables: 9, done: 0 }
  ],

  deliverables: [
    { id: 'DL-901', name: { ar: 'لوحة LED — 8 مباريات', en: 'LED boards — 8 matches' }, sponsor: 'SP-041', due: '12 Dec 2026', state: 'scheduled', src: null },
    { id: 'DL-902', name: { ar: 'شريط البث — 12 ظهور', en: 'Lower bar — 12 appearances' }, sponsor: 'SP-041', due: '20 Dec 2026', state: 'running', src: { ar: 'استوديو 2 · 4 ظهور', en: 'Studio 2 · 4 appearances' } },
    { id: 'DL-903', name: { ar: 'خلفية مؤتمر صحفي', en: 'Press backdrop' }, sponsor: 'SP-038', due: '10 Dec 2026', state: 'pending', src: null },
    { id: 'DL-904', name: { ar: 'فاصل الشوط — 6 مرات', en: 'Half-time bumper — 6x' }, sponsor: 'SP-044', due: '18 Dec 2026', state: 'delivered', src: { ar: 'تسجيل تشغيل · 6/6', en: 'Playout recording · 6/6' } },
    { id: 'DL-905', name: { ar: 'شارة التطبيق — شهر', en: 'In-app badge — 1 month' }, sponsor: 'SP-050', due: '31 Dec 2026', state: 'pending', src: null },
    { id: 'DL-906', name: { ar: 'استوديو التحليل — 4 حلقات', en: 'Analysis studio — 4 episodes' }, sponsor: 'SP-053', due: '22 Dec 2026', state: 'running', src: { ar: 'حلقتان مسجلتان', en: 'Two episodes recorded' } },
    { id: 'DL-907', name: { ar: 'راعي الإعادة — 8 مرات', en: 'Replay bumper — 8x' }, sponsor: 'SP-046', due: '05 Dec 2026', state: 'verified', src: { ar: 'تحقق مالي · 8/8', en: 'Finance verification · 8/8' } },
    { id: 'DL-908', name: { ar: 'إشعار موبايل — 4 حملات', en: 'Mobile notification — 4 pushes' }, sponsor: 'SP-052', due: '15 Dec 2026', state: 'scheduled', src: null },
    { id: 'DL-909', name: { ar: 'لوحة LED — 4 مباريات', en: 'LED boards — 4 matches' }, sponsor: 'SP-038', due: '28 Nov 2026', state: 'verified', src: { ar: 'تسجيل تشغيل · 4/4', en: 'Playout recording · 4/4' } },
    { id: 'DL-910', name: { ar: 'شعار على القميص', en: 'Shirt logo' }, sponsor: 'SP-038', due: '30 Nov 2026', state: 'verified', src: { ar: 'صور المباراة · 3', en: 'Match photos · 3' } },
    { id: 'DL-911', name: { ar: 'فاصل الشوط — 3 مرات', en: 'Half-time bumper — 3x' }, sponsor: 'SP-029', due: '25 Nov 2026', state: 'delivered', src: { ar: 'تسجيل تشغيل · 2/3', en: 'Playout recording · 2/3' } },
    { id: 'DL-912', name: { ar: 'شارة التطبيق', en: 'In-app badge' }, sponsor: 'SP-031', due: '20 Nov 2026', state: 'rejected', src: { ar: 'أصل غير معتمد', en: 'Unapproved asset' } },
    { id: 'DL-913', name: { ar: 'خلفية المؤتمر — نسخة ثانية', en: 'Press backdrop v2' }, sponsor: 'SP-047', due: '19 Dec 2026', state: 'scheduled', src: null },
    { id: 'DL-914', name: { ar: 'لوحة LED — الجولة 9', en: 'LED boards — round 9' }, sponsor: 'SP-041', due: '08 Dec 2026', state: 'delivered', src: { ar: 'تسجيل تشغيل · 90 ثانية', en: 'Playout recording · 90 seconds' } },
    { id: 'DL-915', name: { ar: 'راعي الإعادة — 4 مرات', en: 'Replay bumper — 4x' }, sponsor: 'SP-047', due: '26 Dec 2026', state: 'pending', src: null },
    { id: 'DL-916', name: { ar: 'إشعار موبايل — حملة التصفيات', en: 'Mobile notification — playoffs' }, sponsor: 'SP-044', due: '02 Dec 2026', state: 'verified', src: { ar: 'تحقق مالي · 4/4', en: 'Finance verification · 4/4' } }
  ],

  assets: [
    { id: 'AS-201', name: { ar: 'لوحة نايل تيليكوم', en: 'Nile Telecom board' }, sponsor: 'SP-041', dims: '1920×360', fmt: 'PNG', state: 'approved', by: 'كريم فؤاد', at: '02 Dec 2026' },
    { id: 'AS-202', name: { ar: 'شعار أوريكس على القميص', en: 'Oryx shirt logo' }, sponsor: 'SP-038', dims: '1200×1200', fmt: 'SVG', state: 'approved', by: 'كريم فؤاد', at: '28 Nov 2026' },
    { id: 'AS-203', name: { ar: 'خلفية المؤتمر الصحفي', en: 'Press conference backdrop' }, sponsor: 'SP-047', dims: '3000×2000', fmt: 'PDF', state: 'pending', by: 'عمرو لطفي', at: '05 Dec 2026' },
    { id: 'AS-204', name: { ar: 'شريط دلتا السفلي', en: 'Delta lower bar' }, sponsor: 'SP-044', dims: '1920×180', fmt: 'PNG', state: 'approved', by: 'سارة منصور', at: '30 Nov 2026' },
    { id: 'AS-205', name: { ar: 'بانر تكنو في التطبيق', en: 'Techno in-app banner' }, sponsor: 'SP-050', dims: '750×220', fmt: 'PNG', state: 'pending', by: 'محمد الشريف', at: '06 Dec 2026' },
    { id: 'AS-206', name: { ar: 'فاصل سما', en: 'Sama bumper' }, sponsor: 'SP-047', dims: '1920×1080', fmt: 'MP4', state: 'rejected', by: 'عمرو لطفي', at: '04 Dec 2026' },
    { id: 'AS-207', name: { ar: 'شارة بيت التمويل', en: 'Beit Tamweel badge' }, sponsor: 'SP-052', dims: '750×220', fmt: 'PNG', state: 'approved', by: 'أحمد صلاح', at: '01 Dec 2026' },
    { id: 'AS-208', name: { ar: 'جرافيك حلاوة الشرق', en: 'Halawa graphic' }, sponsor: 'SP-029', dims: '1920×1080', fmt: 'MP4', state: 'expired', by: 'نيفين عادل', at: '12 Oct 2026' },
    { id: 'AS-209', name: { ar: 'لوحة استوديو فارما', en: 'Pharma studio board' }, sponsor: 'SP-046', dims: '1920×1080', fmt: 'PNG', state: 'approved', by: 'د. منى رأفت', at: '22 Nov 2026' },
    { id: 'AS-210', name: { ar: 'لوحة نايل — نسخة نوفمبر', en: 'Nile board — November cut' }, sponsor: 'SP-041', dims: '1920×360', fmt: 'PNG', state: 'expired', by: 'هدى سامي', at: '30 Nov 2026' }
  ],

  audit: [
    { at: '14:12', who: { ar: 'سارة منصور', en: 'Sara Mansour' }, what: { ar: 'عدّلت سعر الباقة الذهبية من 1,800,000 إلى 1,950,000 ج.م', en: 'Changed Gold package price from 1,800,000 to 1,950,000 EGP' }, tag: 'package' },
    { at: '13:40', who: { ar: 'كريم فؤاد', en: 'Karim Fouad' }, what: { ar: 'اعتمد أصل «لوحة نايل تيليكوم» للبث', en: 'Approved "Nile Telecom board" for broadcast' }, tag: 'asset' },
    { at: '12:05', who: { ar: 'محمد الشريف', en: 'Mohamed ElSherif' }, what: { ar: 'أنشأ عقد SP-2026-052 لبيت التمويل', en: 'Created contract SP-2026-052 for Beit Tamweel' }, tag: 'contract' },
    { at: '11:20', who: { ar: 'النظام', en: 'System' }, what: { ar: 'أوقف حملة «الشراكة المصرفية» لتعارض حصرية', en: 'Paused "Banking partnership" campaign for exclusivity conflict' }, tag: 'campaign' },
    { at: '10:48', who: { ar: 'هدى سامي', en: 'Hoda Samy' }, what: { ar: 'حدّثت موضع شريط البث السفلي (سعة 8)', en: 'Updated lower bar placement (capacity 8)' }, tag: 'placement' },
    { at: '09:30', who: { ar: 'النظام', en: 'System' }, what: { ar: 'انتهت صلاحية أصل «جرافيك حلاوة الشرق»', en: 'Asset "Halawa graphic" expired' }, tag: 'asset' }
  ],

  opLog: [
    { at: '20:14:22', who: { ar: 'مشغّل 1', en: 'Operator 1' }, what: { ar: 'بث لوحة نايل تيليكوم على PREVIEW', en: 'Sent Nile Telecom board to PREVIEW' }, tone: 'ok' },
    { at: '20:13:58', who: { ar: 'مشغّل 1', en: 'Operator 1' }, what: { ar: 'فعّل شريط دلتا السفلي — 10 ثوانٍ', en: 'Activated Delta lower bar — 10s' }, tone: 'ok' },
    { at: '20:12:31', who: { ar: 'النظام', en: 'System' }, what: { ar: 'رفض أصل غير معتمد «بانر تكنو»', en: 'Blocked unapproved asset "Techno banner"' }, tone: 'live' },
    { at: '20:10:07', who: { ar: 'مشغّل 2', en: 'Operator 2' }, what: { ar: 'أوقف الدوران التلقائي مؤقتًا', en: 'Paused auto-rotation' }, tone: 'warn' },
    { at: '20:08:44', who: { ar: 'مشغّل 1', en: 'Operator 1' }, what: { ar: 'بدأ الحملة CMP-112 على ملعب مركز الزقازيق', en: 'Started campaign CMP-112 at Zagazig center pitch' }, tone: 'ok' }
  ],

  studioSchedule: [
    { time: '20:15', sponsor: 'SP-041', placement: { ar: 'شريط البث السفلي', en: 'Broadcast lower bar' }, dur: '10s', state: 'live' },
    { time: '20:22', sponsor: 'SP-044', placement: { ar: 'لوحة LED المحيطية', en: 'Pitch LED boards' }, dur: '15s', state: 'next' },
    { time: '20:30', sponsor: 'SP-038', placement: { ar: 'فاصل الشوط', en: 'Half-time bumper' }, dur: '6s', state: 'queued' },
    { time: '20:41', sponsor: 'SP-046', placement: { ar: 'راعي الإعادة', en: 'Replay bumper' }, dur: '4s', state: 'queued' }
  ],

  /* ============================================================
     الالتزامات التعاقدية — كل التزام برقم مستهدف بيتقاس
     من سجل الظهور المتحقق فقط. مفيش تقدير.
     ============================================================ */
  obligations: [
    { id: 'OB-041-1', contract: 'SP-2026-041', sponsor: 'SP-041', placement: 'PL-02', kind: 'appearances', target: 12, unitSeconds: 10, from: '2026-09-01', to: '2027-05-31' },
    { id: 'OB-041-2', contract: 'SP-2026-041', sponsor: 'SP-041', placement: 'PL-01', kind: 'appearances', target: 8, unitSeconds: 15, from: '2026-09-01', to: '2027-05-31' },
    { id: 'OB-041-3', contract: 'SP-2026-041', sponsor: 'SP-041', placement: 'PL-02', kind: 'seconds', target: 240, unitSeconds: 10, from: '2026-09-01', to: '2027-05-31' },
    { id: 'OB-038-1', contract: 'SP-2026-038', sponsor: 'SP-038', placement: 'PL-01', kind: 'appearances', target: 8, unitSeconds: 15, from: '2026-08-15', to: '2027-06-30' },
    { id: 'OB-038-2', contract: 'SP-2026-038', sponsor: 'SP-038', placement: 'PL-06', kind: 'appearances', target: 4, unitSeconds: 8, from: '2026-08-15', to: '2027-06-30' },
    { id: 'OB-044-1', contract: 'SP-2026-044', sponsor: 'SP-044', placement: 'PL-09', kind: 'appearances', target: 6, unitSeconds: 6, from: '2026-10-01', to: '2027-04-30' },
    { id: 'OB-044-2', contract: 'SP-2026-044', sponsor: 'SP-044', placement: 'PL-05', kind: 'appearances', target: 4, unitSeconds: 0, from: '2026-10-01', to: '2027-04-30' },
    { id: 'OB-047-1', contract: 'SP-2026-047', sponsor: 'SP-047', placement: 'PL-10', kind: 'appearances', target: 8, unitSeconds: 4, from: '2026-11-01', to: '2027-05-31' },
    { id: 'OB-031-1', contract: 'SP-2026-031', sponsor: 'SP-031', placement: 'PL-05', kind: 'appearances', target: 4, unitSeconds: 0, from: '2026-07-01', to: '2026-12-31' },
    { id: 'OB-046-1', contract: 'SP-2026-046', sponsor: 'SP-046', placement: 'PL-10', kind: 'appearances', target: 8, unitSeconds: 4, from: '2026-10-01', to: '2027-04-30' },
    { id: 'OB-052-1', contract: 'SP-2026-052', sponsor: 'SP-052', placement: 'PL-08', kind: 'appearances', target: 4, unitSeconds: 0, from: '2026-12-01', to: '2027-07-31' },
    { id: 'OB-029-1', contract: 'SP-2026-029', sponsor: 'SP-029', placement: 'PL-09', kind: 'appearances', target: 3, unitSeconds: 6, from: '2026-06-01', to: '2026-11-30' }
  ],

  /* ============================================================
     سجل الظهور في البث (As-run)
     المصدر الوحيد لعدّ الظهور. كل سطر = مادة على الهواء فعلًا.
     matchSnapshot لقطة نصية وقت البث — الكيان نفسه في الستور المشترك.
     ============================================================ */
  asRun: (function () {
    var M = [
      { id: 'M-26-109', l: 'شباب كفر أبو حسين × نجوم ميت غمر', le: 'Kafr Abu Hussein Youth × Mit Ghamr Stars', v: 'ملعب كفر أبو حسين', ve: 'Kafr Abu Hussein pitch', r: 'الجولة 9', k: '2026-12-07' },
      { id: 'M-26-110', l: 'أهلي منيا القمح × اتحاد بلبيس', le: 'Ahlia Minya al-Qamh × Bilbeis Union', v: 'ملعب منيا القمح', ve: 'Minya al-Qamh pitch', r: 'الجولة 9', k: '2026-12-05' },
      { id: 'M-26-098', l: 'نجوم ديرب نجم × شباب أبو حماد', le: 'Diyarb Negm Stars × Abu Hammad Youth', v: 'ملعب ديرب نجم', ve: 'Diyarb Negm pitch', r: 'الجولة 8', k: '2026-11-30' },
      { id: 'M-26-099', l: 'اتحاد فاقوس × شباب ههيا', le: 'Faqous Union × Hihya Youth', v: 'ملعب فاقوس', ve: 'Faqous pitch', r: 'الجولة 8', k: '2026-11-28' },
      { id: 'M-26-087', l: 'شباب الزقازيق × نجوم أولاد صقر', le: 'Zagazig Youth × Awlad Saqr Stars', v: 'ملعب الزقازيق', ve: 'Zagazig pitch', r: 'الجولة 7', k: '2026-11-21' }
    ];
    var out = [], seq = 0;
    function add(sponsorId, position, assetId, mi, clock, duration, verified, operator, evidence) {
      seq++;
      var m = M[mi % M.length];
      var start = m.k + 'T' + clock;
      out.push({
        id: 'AR-' + ('000' + seq).slice(-4), matchId: m.id,
        matchSnapshot: { label: { ar: m.l, en: m.le }, venue: { ar: m.v, en: m.ve }, round: m.r, date: m.k },
        position: position, assetId: assetId, sponsorId: sponsorId,
        enteredAt: start, exitedAt: start, duration: duration, operator: operator,
        verified: !!verified, verifiedBy: verified ? 'محمد الشريف' : null,
        verifiedAt: verified ? '2026-12-07' : null, evidence: verified ? evidence : null
      });
    }
    var LB = ['20:14:22', '20:22:10', '19:58:02', '20:41:33', '20:05:12', '20:33:44', '21:02:19', '19:47:55', '20:51:08'];
    var LED = ['20:11:05', '20:38:40', '19:52:18', '20:47:02', '21:06:31'];
    /* SP-041 · شريط البث السفلي — 9 ظهور متحقق */
    for (var i = 0; i < 9; i++) add('SP-041', 'PL-02', 'AS-201', i, LB[i], 10, true, 'مشغّل 1', 'تسجيل تشغيل');
    /* SP-041 · شريط البث — ظهوران لسه مش متحققين */
    add('SP-041', 'PL-02', 'AS-201', 1, '20:58:12', 10, false, 'مشغّل 2', null);
    add('SP-041', 'PL-02', 'AS-201', 3, '21:09:44', 10, false, 'مشغّل 2', null);
    /* SP-041 · لوحة LED — 5 ظهور */
    for (i = 0; i < 5; i++) add('SP-041', 'PL-01', 'AS-201', i + 1, LED[i], 15, true, 'مشغّل 1', 'تسجيل تشغيل');
    /* SP-038 · لوحة LED — 2 */
    add('SP-038', 'PL-01', 'AS-202', 2, '20:19:31', 15, true, 'مشغّل 3', 'لقطة شاشة');
    add('SP-038', 'PL-01', 'AS-202', 4, '20:44:07', 15, true, 'مشغّل 3', 'لقطة شاشة');
    /* SP-038 · استوديو التحليل — 4 */
    add('SP-038', 'PL-06', 'AS-202', 0, '18:30:00', 8, true, 'مشغّل 1', 'تسجيل تشغيل');
    add('SP-038', 'PL-06', 'AS-202', 2, '18:30:00', 8, true, 'مشغّل 1', 'تسجيل تشغيل');
    add('SP-038', 'PL-06', 'AS-202', 3, '18:30:00', 8, true, 'مشغّل 1', 'تسجيل تشغيل');
    add('SP-038', 'PL-06', 'AS-202', 4, '18:30:00', 8, true, 'مشغّل 1', 'تسجيل تشغيل');
    /* SP-044 · فاصل الشوط — 6 */
    for (i = 0; i < 6; i++) add('SP-044', 'PL-09', 'AS-204', i, '20:45:00', 6, true, 'مشغّل 2', 'تسجيل تشغيل');
    /* SP-044 · شارة التطبيق — 1 */
    add('SP-044', 'PL-05', 'AS-204', 1, '12:00:00', 0, true, 'النظام', 'سجل النشر');
    /* SP-047 · راعي الإعادة — سطر غير متحقق */
    add('SP-047', 'PL-10', 'AS-206', 3, '20:37:55', 4, false, 'مشغّل 3', null);
    /* SP-031 · شارة التطبيق — 3 */
    add('SP-031', 'PL-05', 'AS-207', 2, '12:00:00', 0, true, 'النظام', 'سجل النشر');
    add('SP-031', 'PL-05', 'AS-207', 3, '12:00:00', 0, true, 'النظام', 'سجل النشر');
    add('SP-031', 'PL-05', 'AS-207', 4, '12:00:00', 0, true, 'النظام', 'سجل النشر');
    /* SP-046 · راعي الإعادة — 6 */
    for (i = 0; i < 6; i++) add('SP-046', 'PL-10', 'AS-209', i + 1, '20:52:00', 4, true, 'مشغّل 1', 'تسجيل تشغيل');
    /* SP-029 · فاصل الشوط — 2 من 3 */
    add('SP-029', 'PL-09', 'AS-208', 2, '20:45:00', 6, true, 'مشغّل 2', 'تسجيل تشغيل');
    add('SP-029', 'PL-09', 'AS-208', 3, '20:45:00', 6, true, 'مشغّل 2', 'تسجيل تشغيل');
    return out;
  })()
};
