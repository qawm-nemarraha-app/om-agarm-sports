# عقد حقول الستور المشترك — OM AGARM SPORTS

> ملف ثابت مش API. نفس الشكل اللي في `omag-store.js` (المفتاح `omag-store-v1`).
> التصدير: `data/store-export.json` · تاريخ التوليد: 2026-12-07T15:07:54.472Z

## المجموعات

| المجموعة | عدد السجلات |
|---|---|
| `config` | 3 |
| `leagues` | 3 |
| `seasons` | 3 |
| `groups` | 2 |
| `stages` | 3 |
| `teams` | 8 |
| `players` | 7 |
| `matches` | 3 |
| `matchStats` | 4 |
| `events` | 5 |
| `users` | 4 |
| `roles` | 4 |
| `permissions` | 4 |
| `favorites` | 2 |
| `views` | 2 |
| `news` | 2 |
| `highlights` | 1 |
| `notifications` | 2 |
| `ads` | 3 |
| `placements` | 2 |
| `sponsors` | 5 |
| `assets` | 3 |
| `contracts` | 4 |
| `obligations` | 3 |
| `asRun` | 2 |
| `auditLog` | 1 |

## الحقول لكل مجموعة

### `config` (3)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | general |
| `scope` | string | عام |
| `siteName` | string | OM AGARM SPORTS |
| `lang` | string | ar |
| `tz` | string | Africa/Cairo |
| `currency` | string | EGP |
| `dateFormat` | string | DD/MM/YYYY |
| `provider` | string | RTMP |
| `bitrateKbps` | number | 6200 |
| `targetRes` | string | 1080p50 |
| `latency` | string | low |
| `autoRecord` | boolean | true |
| `dvrMinutes` | number | 120 |
| `twoFactor` | boolean | true |
| `sessionMinutes` | number | 45 |
| `ipAllowlist` | array | [] |
| `passwordPolicy` | string | min12+symbol |

### `leagues` (3)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | LG-01 |
| `name` | string | دوري مراكز الشرقية |
| `en` | string | Sharqia Centres League |
| `level` | string | مركز |
| `center` | string | الزقازيق |
| `governorate` | string | الشرقية |
| `logo` | null | null |
| `color` | string | #FFB627 |
| `seasonId` | string | SN-01 |

### `seasons` (3)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | SN-01 |
| `leagueId` | string | LG-01 |
| `name` | string | ٢٠٢٥/٢٠٢٦ |
| `from` | string | 2025-09-12 |
| `to` | string | 2026-05-30 |

### `groups` (2)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | GR-01 |
| `seasonId` | string | SN-01 |
| `name` | string | المجموعة أ |
| `en` | string | Group A |
| `order` | number | 1 |

### `stages` (3)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | ST-01 |
| `seasonId` | string | SN-01 |
| `name` | string | الدور الأول |
| `order` | number | 1 |

### `teams` (8)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | TM-01 |
| `leagueId` | string | LG-01 |
| `name` | string | شباب كفر الحاج علي |
| `en` | string | Shabab Kafr El-Hag Ali |
| `crest` | null | null |
| `colors` | array<string> | ["#E30613","#F5F1E8"] |
| `village` | string | كفر الحاج علي |
| `center` | string | الزقازيق |

### `players` (7)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | PL-01 |
| `teamId` | string | TM-01 |
| `seasonId` | string | SN-01 |
| `name` | string | محمد السيد |
| `number` | number | 9 |
| `position` | string | مهاجم |
| `goals` | number | 14 |
| `assists` | number | 3 |
| `photo` | null | null |

### `matches` (3)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | MT-01 |
| `leagueId` | string | LG-01 |
| `seasonId` | string | SN-01 |
| `stageId` | string | ST-01 |
| `round` | number | 6 |
| `homeTeamId` | string | TM-01 |
| `awayTeamId` | string | TM-02 |
| `kickoff` | string | 2026-12-07T19:30:00+02:00 |
| `venue` | string | ملعب مركز الزقازيق |
| `status` | string | live |
| `homeScore` | number | 2 |
| `awayScore` | number | 1 |
| `minute` | number | 67 |
| `half` | number | 2 |
| `streamStatus` | string | on_air |
| `viewerCount` | number | 1284 |
| `events` | array | [] |

### `matchStats` (4)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | MS-01 |
| `matchId` | string | MT-01 |
| `teamId` | string | TM-01 |
| `possession` | number | 58 |
| `shots` | number | 12 |
| `shotsOnTarget` | number | 6 |
| `corners` | number | 5 |
| `fouls` | number | 8 |
| `cards` | number | 1 |
| `passAccuracy` | number | 84 |
| `playerId` | string | PL-01 |
| `rating` | number | 8.4 |
| `minutes` | number | 67 |
| `motm` | boolean | true |

### `events` (5)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | EV-01 |
| `matchId` | string | MT-01 |
| `kind` | string | goal |
| `minute` | number | 23 |
| `half` | number | 1 |
| `teamId` | string | TM-01 |
| `playerId` | string | PL-01 |
| `note` | string | تسديدة من داخل المنطقة |
| `at` | string | 2026-12-07T19:53:00+02:00 |
| `by` | string | US-03 |

### `users` (4)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | US-01 |
| `name` | string | محمد الحصري |
| `phone` | string | +201039595136 |
| `email` | string | director@omagarm.test |
| `role` | string | admin |
| `status` | string | active |
| `lastSeen` | string | 2026-12-07T15:40:00+02:00 |
| `avatar` | null | null |

### `roles` (4)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | RL-01 |
| `name` | string | مدير النظام |
| `matrix` | object | {"dashboard":{"view":true,"edit":true,"approve":true},"match |

### `permissions` (4)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | PM-01 |
| `module` | string | dashboard |
| `action` | string | view |
| `roles` | array<string> | ["RL-01","RL-02","RL-03","RL-04"] |

### `favorites` (2)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | FV-01 |
| `userId` | string | US-01 |
| `teamId` | string | TM-01 |

### `views` (2)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | VW-01 |
| `userId` | string | US-01 |
| `matchId` | string | MT-01 |
| `at` | string | 2026-12-07T19:31:00+02:00 |
| `minutesWatched` | number | 52 |

### `news` (2)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | NW-01 |
| `title` | string | انطلاق دوري مراكز الشرقية الجمعة |
| `body` | string | تنطلق الجمعة أولى مباريات دوري مراكز الشرقية على ملعب مركز الزقازيق. |
| `image` | null | null |
| `date` | string | 2026-12-05 |
| `author` | string | US-01 |
| `tags` | array<string> | ["الدوري","الشرقية"] |
| `status` | string | published |

### `highlights` (1)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | HL-01 |
| `matchId` | string | MT-03 |
| `duration` | number | 95 |
| `views` | number | 3120 |
| `thumb` | null | null |
| `videoRef` | string | HL-MT-03-01 |

### `notifications` (2)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | NT-01 |
| `userId` | string | US-01 |
| `type` | string | match_started |
| `read` | boolean | false |
| `link` | string | #/match?id=MT-01 |
| `at` | string | 2026-12-07T19:30:00+02:00 |

### `ads` (3)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | AD-01 |
| `name` | string | نايل تيليكوم — بانر رئيسي |
| `slot` | string | home_top |
| `active` | boolean | true |

### `placements` (2)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | PL-AC-01 |
| `adId` | string | AD-01 |
| `slot` | string | home_top |
| `impressions` | number | 41200 |
| `clicks` | number | 1180 |
| `from` | string | 2026-11-01 |
| `to` | string | 2026-12-31 |

### `sponsors` (5)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | SP-041 |
| `name` | string | نايل تيليكوم |
| `category` | string | اتصالات |
| `tier` | string | ذهبي |
| `status` | string | active |
| `logo` | null | null |
| `since` | string | 2025-11-01 |

### `assets` (3)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | AS-01 |
| `name` | string | بانر رئيسي — 1920×600 |
| `type` | string | banner |
| `sponsorId` | string | SP-041 |
| `url` | null | null |
| `sizeKb` | number | 420 |
| `status` | string | approved |

### `contracts` (4)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | CT-01 |
| `sponsorId` | string | SP-041 |
| `tier` | string | ذهبي |
| `value` | number | 480000 |
| `currency` | string | EGP |
| `from` | string | 2025-11-01 |
| `to` | string | 2026-10-31 |
| `status` | string | active |
| `signedAt` | string | 2025-10-20 |

### `obligations` (3)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | OB-01 |
| `contractId` | string | CT-01 |
| `kind` | string | بانر |
| `qty` | number | 12 |
| `delivered` | number | 9 |
| `due` | string | 2026-12-31 |
| `status` | string | on_track |

### `asRun` (2)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | AR-01 |
| `matchId` | string | MT-01 |
| `position` | number | 1 |
| `assetId` | string | AS-01 |
| `sponsorId` | string | SP-041 |
| `enteredAt` | string | 2026-12-07T19:28:10+02:00 |
| `exitedAt` | string | 2026-12-07T19:28:40+02:00 |
| `duration` | number | 30 |
| `operator` | string | US-03 |
| `verified` | boolean | true |
| `verifiedBy` | string | US-02 |
| `verifiedAt` | string | 2026-12-07T19:29:05+02:00 |
| `closedReason` | string | completed |

### `auditLog` (1)

| الحقل | النوع | مثال |
|---|---|---|
| `id` | string | AU-01 |
| `at` | string | 2026-12-07T19:28:10+02:00 |
| `actor` | string | US-03 |
| `action` | string | asRun.upsert |
| `target` | string | AR-01 |
| `note` | string | إدخال بانر نايل تيليكوم |


## حقل `en` — الاسم الإنجليزي

`leagues.en` · `groups.en` · `teams.en`: نص إنجليزي مكتوب بالإيد (نقل صوتي للأسماء المصرية، مش ترجمة آلية). تطبيق المشاهدين بيقراه في الوضع الإنجليزي.

- `teams.name` عربي للعرض، `teams.en` إنجليزي للعرض، والاتنين لنفس السجل بنفس `id`.
- مفيش أي اسم فريق مكتوب بالإيد في الشاشات: أي شاشة بتعرض فريق بتقرا من `teams` (بالـ`id`) وبتختار `name` أو `en` حسب اللغة.
- لو اتضاف فريق جديد، لازم يتضاف معاه `en` في `omag-store.js` الأول.

## العلاقات

- `seasons.leagueId` → `leagues.id`
- `groups.leagueId` → `leagues.id`
- `teams.groupId` → `groups.id`
- `matches.leagueId` → `leagues.id`
- `matches.homeTeamId` / `matches.awayTeamId` → `teams.id`
- `matches.stageId` → `stages.id`
- `players.teamId` → `teams.id`

_أي علاقة مش موجودة في التصدير تتأكد من `omag-store.js` قبل الاستخدام._
