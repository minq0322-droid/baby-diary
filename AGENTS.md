# 육아 일기 — 작업 규칙

2026-11-14: 코드는 Claude 가 직접 쓴다(「코덱스가 코드를 쓴다」 규칙 삭제). 구조·배포는 공통 스킬 app-structure.

A couple (아빠/엄마) keeps a diary for their two kids: **one or more sheets per child per day per parent** (엄마의 페이지 and 아빠의 페이지 are separate), with a drawing/photo area on top and handwritten-style text below. Mobile-first web app (PWA build + claude.ai Artifact build; an app-store release via a native wrapper is planned, so keep everything web-standard and backend-agnostic), Korean UI only. The pages may become a printed book: drawings and exports must stay high-resolution.
Do only the phase you are asked to do. Keep changes minimal and focused; do not refactor other phases' code.

## Kids (seed data)
| id | name | nickname | birth_date | due_date | default page color |
|---|---|---|---|---|---|
| `kid1` | 조비안 | 조이 | null (set in 설정) | null | 벚꽃 `#F4B9B8` |
| `kid2` | 또이 | 또이 | null — **not born yet** | null (set in 설정) | 박하 `#CDEFE2` |

Age label (`lib/date.ts#ageLabel`, already implemented):
- birth_date set → `N개월` (<24 months), `N년 M개월` (≥24), `생후 N일` (<1 month).
- no birth_date, due_date set → `출산 예정 D-N` (or `D-day`, or `출산 예정일 지남`).
- neither → `출산 전` for kid2, nothing for kid1.

## Stack (do not add other runtime deps)
- Vite + React 18 + TypeScript (strict), `vite-plugin-pwa`, `date-fns` (ko locale), `@supabase/supabase-js`, `vitest`, plus `jspdf` and `jszip` for book export (lazy-loaded with dynamic import). Gaegu is self-hosted in the PWA build.
- **Plain CSS, no Tailwind, no CSS-in-JS.** Styles in `src/styles/`.
- No router library: view state in React state.

## Design specs (user approved)
1. **Home** = `docs/design/home-c1-moon.html` (night style 달) and `docs/design/home-c3-lantern.html` (night style 풍등); the user picks the night style on Home (default 달). Day (light theme): select 노을 언덕 (default, `docs/design/home-day-sunset.html`) or 민들레 (`docs/design/home-day-dandelion.html`) on Home. Sunset suns have 30 ridge wildflowers (bloom/bud), with periodic bird flocks; dandelion heads have 30 seeds (fluffy/faint), with drifting background seeds and soft meadow grass. Stems end above navigation. Night (dark theme): starfield with twinkle + shooting stars, faces as moons with a 30-star crown, or as sky-lanterns with 30 beads. The 30 marks = the last 30 days; a day counts as written if EITHER parent saved a page for that child. No names on the home; accessible labels carry name + summary. Long-press a face → "최근 30일 중 N일 기록". All four styles wander smoothly across the whole safe scene below the date and above navigation (12?20 px/s on mobile, faster on desktop), with gentle tilt/bob, soft face separation, and steering away from the scene switcher. One shared animation clock pauses when hidden. Dandelion stems stretch/bend from fixed ground roots; sunset suns float freely while their 30 flowers slide horizontally along the hill below. After long-press, moving over 6px picks up the face and its marks; release flings it within safe scene bounds above navigation, with friction and edge/circle bounces; wandering resumes where the fling settles without springing home. A fling never opens a page. Reduced motion is static and drag returns directly home. Lanterns must not overlap each other's bead strings. Scene selection lives in one artwork object placed naturally per scene, with face steering avoiding its own area: sunset has a small 30px orange-rose setting sun half-occluded by the actual far ridge toward the right (6s breathing halo, faint rim shimmer, 14s gentle sinking); dandelion keeps the ladybug on its drifting seed; moon has a quiet warm-white thin four-point glint only slightly larger than background stars (4.5s subtle twinkle, soft flare every 12s); lantern has a small dim distant lantern (8s rise/sway plus flicker). Object motion shares the paused-when-hidden scene clock; all objects are static with reduced motion. Each is an accessible button named 장면 바꾸기 with an invisible ≥44px hit area and keyboard-only focus ring, behind faces and never a collision body. First three device-local Home visits shimmer once after 1.5s (no reduced-motion animation). A frosted strip groups four SVG scene thumbnails under 낮/밤; choosing persists the corresponding HomePreferences style and explicit light/dark theme, crossfades for 400ms (instant with reduced motion), and closes. Outside tap, Esc and back also close it. 설정 › 화면 keeps only 시스템/라이트/다크 and the hint 홈의 작은 집·무당벌레·별·풍등을 누르면 장면을 바꿀 수 있어요.
2. **App shell** (archive list, calendar, settings, sheets): `docs/design/mockup-v3.html` — system UI font `--font-ui` (was Pretendard until 2026-12-01, user found it dated), clean cards, dark filled pills/buttons, soft navy-violet dark mode. Intuitive = on every screen the thing to choose and the most important info are obvious at a glance.
3. **Diary page** (one sheet for one child, one day, one parent): full-bleed page color, Gaegu handwriting, hand-drawn ink. NO visible borders/frames between the drawing and writing areas; the drawing area spans the full screen width edge to edge. ONLY: top bar (← back, date with ‹ ›, ONE badge icon), a small "엄마의 페이지 · 아빠의 페이지" switch (swipe or tap), a quiet fixed-height sheet-number row with ＋ to add a sheet when the current own sheet is saved, drawing, writing, bottom (💬 comments, big oval 저장/수정).
- Flow: Home → tap a face → that child's page for today, opened on the current writer's own page → 저장 → back to Home with toast "저장했어요". Reaching Home's archive/calendar/settings: small, quiet icons at the bottom of Home (not competing with the faces).
- **Current writer**: use store.getCurrentMemberId() (first-visit full-screen picker / settings). No per-page writer choice. The current writer's paragraph is editable, with a small author initial beside each paragraph. Save requires text, drawing, or photo.
- Page palette: shared ColorPicker with 3 recommended colors (벚꽃 #F4B9B8, 박하 #CDEFE2, 귤 #F59157), up to 5 viewer-local recent colors, and a frozen 40-swatch pastel grid (10 rainbow hue families × 4 tones), including all 16 legacy named colors. Normalize old colors to the nearest grid color on load. Pen colors are separate: auto ink plus 8 deeper crayons, stored per Stroke.color; `ink` means auto ink. Display colors mix 90% page color + 10% #262638 in dark mode. Auto ink chooses #1E2326 or #F5F0E1 by highest WCAG contrast against the displayed color.
- Light + dark via `prefers-color-scheme`, overridable with `data-theme` on `<html>`. Touch ≥ 44px. Respect `prefers-reduced-motion`. Safe-area insets on fixed/sticky edges.
- Korean IME: never act on Enter while `isComposing`. Use `word-break: keep-all` for Korean labels (mockup bug to avoid: "기록 완료 · 아/빠" wrapping).

For the diary sheet row, `＋ 한 장 더` is always visible on the current writer's own page (including blank and unsaved pages), and is inactive until the current blank page has content.

## Themes and saving (2026-11-14, user)
- Settings › 화면 offers 그림 (the illustrated design above, with 시스템/라이트/다크) · 모던 낮 · 모던 밤. Modern = `html[data-look="modern"]` (`src/lib/look.ts`, `src/styles/modern.css`): Pretendard, paper fixed to the theme colour (`--paper`), card home (`ModernHome`) with a 30-day ring. Stored page colours are kept.
- Feed (2026-11-15): 기록 tab = Instagram-like feed (`src/features/archive/{ArchiveScreen,FeedPost,feed}.ts*`, `src/styles/feed.css`): day headers, full-bleed paper, double-tap heart, comments sheet, 1년 전 오늘, infinite scroll, scroll kept when coming back from a page. Bottom tabs are a floating icon-only capsule 홈·기록·달력·설정.
- App icon (2026-11-15): 설정 › 앱 아이콘 picks one of three logos (`public/icons/{book,moon,heart}`, `src/lib/appIcon.ts`); it swaps `apple-touch-icon` for iPhone 「홈 화면에 추가」. The manifest keeps the book icon.
- Push (2026-12-01): 설정 › 알림 turns on Web Push per device (new page 2 min after it settles, comment, like; never your own). Server: `supabase/migrations/20261201000000_push.sql` + `supabase/functions/push` (wording in `message.ts`, title = sender like KakaoTalk). SW part: `public/push-sw.js`. Tapping opens the page (`?open=`).
- Design pass (2026-12-01): red news dot on 기록 icon + fresh feed cards (`src/lib/news.ts`, device-local seen time); one-time 「알림 받기」 sheet after the first save (`features/push/PushInvite.tsx`); always-visible save state on own page (`features/page/saveState.ts`); chat-style comment bubbles (mine right); 1년 전 오늘 push at 08:30 Seoul (`migrations/20261201010000_push_memories.sql`); modern theme colours live in `tokens.css`; dark surfaces ≥ 1.25:1.
- Photos (2026-12-01): screens load a 1280px copy (`<family>/thumbs/<id>.jpg`) kept in Cache Storage (`src/data/photoCache.ts`); originals stay 2560px for print. Pick up to 10 at once. Modern look shows photos as a full-width swipe carousel (`components/PhotoCarousel.tsx`) instead of taped polaroids; the drawing is the last slide in the feed.
- Publish model (2026-12-01, replaces 'pages save themselves'): a page reaches the family only on 「게시」 (and the new-page push goes out at that moment). Before that it lives in 임시 보관함: device draft (`src/lib/draft.ts`, every change) + the writer's own server box `page_drafts` (30 s after typing stops, when the app hides, and on 「임시 저장」). Leaving unpublished asks 임시 저장 / 버리기 (Instagram). Drafts list sits above the feed (`src/features/drafts`). Comments/hearts only on published pages; comments post with one 「게시」 tap and can be edited (수정됨).
- Feed first + Find (2026-12-23, 작가가 시안 B 「바로 피드」 선택; `docs/design/feed-find-20261223/`): replaces the card home, the 기록·달력 tabs and the day headers above. The app opens on 피드 (`src/features/feed`). Bottom capsule = 피드 · ＋ · 찾기 (icons only); 설정 is the gear on the feed. 모두·엄마·아빠 filters by writer; each card names the writer in their colour (`--mom-text`/`--dad-text`) next to the child. Hearts/comments show an icon and a bare number, nothing when 0. 찾기 (`src/features/find`) = one child's 3-column square photo grid ⇄ photo calendar (sharing the month being viewed) + text search across both kids; tiles use 360px copies (`src/data/tileCache.ts`, iPhone memory); opening a tile shows one post and back returns to the same spot. ＋ never reopens a page already published today: it starts a new sheet (`startSheet.ts`). Writing puts photos and text first; drawing is a small tool icon, stored drawings always stay visible. The scenes of spec 1 live on under 설정 › 화면 › 풍경 화면 열기 (그림 theme only).

## Data model (`src/data/types.ts`)
```ts
Child    { id; name; nickname?; birthDate?; dueDate?; color: 'kid1'|'kid2'; pageColor: string; sortOrder;
           photo?: ProfilePhoto; photoHistory: ProfilePhoto[] }   // history kept until the user deletes an item
ProfilePhoto { id; src: string /* asset url */; createdAt }       // already cropped to a 1024px circle-ready square
Member   { id: 'dad'|'mom'; displayName; color: 'dad'|'mom'; fontAssetId?: string }   // own handwriting font later
Tag      { id; label; emoji; tone; sortOrder; preset; hidden? }                        // "배지" in the UI
Page     { id: `${date}__${childId}__${authorId}` /* first sheet; additional sheets append __ + 8 random [a-z0-9] characters */; childId; date: 'YYYY-MM-DD'; authorId: 'dad'|'mom';
           color?: string /* only when the author picked one; otherwise the child's pageColor applies */;
           drawing: Stroke[]; photos: Photo[]; text: string; tagIds: string[]; createdAt; updatedAt }
Stroke   { color: string; width: 2|5|14 (eraser = 14 with color 'erase'); points: number[] /* x,y pairs normalized 0..1, 3 decimals */ }
Photo    { id; src: string /* asset url or data URL */; x; y; w; rotation }            // normalized 0..1 placement
Note     { id; authorId: 'dad'|'mom'; text; createdAt; updatedAt }                      // paragraphs, each with its author
Comment  { id; pageId; content; authorId; createdAt; updatedAt }
Reaction { pageId; memberId; emoji: '❤️' }
```
Page size budget: keep a page JSON under ~150 KB (simplify strokes; photos are stored outside the page as assets/URLs — never inline a full-size photo).
Dates are Asia/Seoul calendar dates; never use `toISOString()` for a date key.

## Data access
All UI talks to `DataStore` (`src/data/DataStore.ts`). Stores: `LocalStore` (no setup), `ArtifactStore` (claude.ai db), `SupabaseStore`. Writes are optimistic, but a failed write must NEVER silently switch the app to read-only: keep the edit, show a visible retry banner with the reason, and retry automatically. Only `revoked`/`not_granted` disable writing.
ArtifactStore layout: `meta/config` (children incl. profile photos, tags, members, memberByUser); `index/<YYYY-MM>` (small per-month summaries: pageId → {date, childId, authorId, color?, firstLine, tagIds, hasDrawing, photoCount, updatedAt, deletedAt?} + comments/reactions); `pages/<pageId>` (one full page per document, ≤ 200 KB enforced before writing — simplify strokes further or refuse with a clear message). Photos and profile photos go to the `assets` capability, never inline.

## Definition of done (every phase)
- `npx tsc -b` passes. In this sandbox `vite build`/`vitest` may fail with "Access is denied" (esbuild spawn) — expected; the reviewer runs them.
- Readable code: Prettier-style formatting, one statement per line, small components.
- No `console.log`, no unused files. Old v1 UI files that a phase replaces are deleted in that phase.
- End your reply with: files changed, anything not done, what the reviewer should check.
