# 28단계: 껍데기와 피드 (시안 B 「바로 피드」, 2026-12-23 작가 선택)

직접 구현한다. 커밋·push·배포 금지, 새 의존성 금지, `supabase/`·`src/features/push/`·`src/data/supabaseStore.ts`·`src/lib/push.ts` 는 읽지도 고치지도 않는다. 파일은 UTF-8.
같은 폴더에서 다른 작업 둘이 동시에 돈다. **네 파일만 고친다**: `src/App.tsx`, `src/components/BottomNav.tsx`, `src/features/feed/*`(새로), `src/features/archive/{ArchiveScreen,FeedPost,feed,feed.test}`(feed 폴더로 옮기고 지움), `src/styles/feed.css`, `src/features/settings/SettingsScreen.tsx`, `src/features/home/HomeScreen.tsx`, `src/features/home/ModernHome.tsx`(지움), `src/styles/modern.css`(모던 홈 부분만 지움), `src/styles/app.css` 의 `.tabbar` 부분. `src/features/archive/`의 `useNews.ts`·`usePhotoPrefetch.ts` 는 그대로 둔다. `src/features/find/`, `src/features/calendar/`, `src/features/page/` 는 다른 작업이 만지는 중이니 고치지 않는다.
시안: `docs/design/feed-find-20261223/mock.css`·`mock.js` 의 `.b` 부분과 `card()`, `feed()`. 배치·크기는 그대로 따르고 색은 앱 토큰(`--mom-text`, `--dad-text`, `--heart` 는 tokens.css 에 이미 있음).

## 이음새(다른 작업과 약속 — 바꾸지 말 것)
```ts
// BottomNav.tsx
export type Tab = '피드' | '찾기' | '설정' | '풍경';
// find/FindScreen.tsx (다른 작업이 만든다)
FindScreen({ store, snapshot, childId, onChild, hiddenId, openPost, writeOn }: {
  store: DataStore; snapshot: StoreSnapshot; childId: string; onChild(id: string): void; hiddenId?: string;
  openPost(pageId: string): void; writeOn(date: string, childId: string): void })
// PageScreen 에 새 prop(다른 작업이 넣는다): onChild?: (childId: string) => void  — 새 글을 쓰는 중일 때만 넘긴다
```

## 껍데기
- 앱을 열면 첫 화면 = 피드(그림·모던 둘 다). 아래 캡슐 3칸: 피드 · 가운데 ＋(44 원, `--primary`, 접근 이름 「새 기록 쓰기」) · 찾기(`grid` 아이콘). 아이콘만, 고른 칸 옅은 바탕 + `aria-current`. 피드가 아닐 때 새 소식 점은 피드 아이콘에. 지금 고른 탭을 다시 누르면 맨 위로. readOnly 면 ＋ 없음.
- App 의 화면 종류: `shell(tab)`, `post(pageId, openComments?)`, `page(쓰기·고치기)`. post·page 에서 돌아가면 **들어온 화면**으로(찾기→post→고치기→뒤로 = post).  `leavePage`·`onSaved` 도 같다(새 글 게시 뒤에는 피드 맨 위 + 「게시했어요」).
- 알림에서 열기(useOpenFromNotification)는 post 화면으로(댓글 알림이면 댓글 창 열린 채), 뒤로 = 피드.
- ＋ : 오늘·마지막에 쓴 아이(기기에 기억, 없으면 첫 아이)·내 페이지로 PageScreen 을 `startEditing` 으로 연다. **오늘 그 아이에 내가 이미 게시한 장이 있으면 그 장을 덮지 않고 새 장으로** 시작한다. 이 결정은 순수 함수 `src/features/feed/startSheet.ts` 의 `startSheetId(pages, date, childId, authorId, draftId?)` 로 빼고 테스트를 쓴다(게시한 장 없음 → undefined, 기기 초안 있음(`newestSheetDraft`) → 그 초안 id, 게시한 장만 있음 → `newSheetId`). `writeOn(date, childId)` 와 `onChild` 도 같은 길.
- 지우기: 지금 ArchiveScreen 의 「바로 숨기고 5초 뒤 서버에서 지움 + 되돌리기」를 훅 `useDelayedDelete(store)` 로 빼서 App 에서 쓴다(화면을 옮겨도 알림이 남는다). post 화면에서 지우면 들어온 화면으로 돌아간다. 앱이 내려가거나 사라질 때 확정하는 동작은 지금과 같게.
- 설정: 피드 오른쪽 위 톱니로 들어간다. SettingsScreen 에 `onBack`·`onScene` prop. 제목 왼쪽 위 원형 ‹(「피드로」).
- **그림 테마의 풍경 홈(SceneHome)은 지우지 않는다**: 설정 › 화면에서 그림 테마일 때 「풍경 화면 열기」 줄 → 탭 '풍경'. 풍경의 얼굴을 누르면 전처럼 오늘 쓰기, 아래 단추는 기록→피드, 달력→찾기, 설정. 설정의 안내 문장은 풍경에 맞게 고친다. ModernHome 은 지우고 HomeScreen 의 갈림도 없앤다.
- 브라우저 뒤로 기능은 새로 만들지 않는다.

## 피드 (`src/features/feed/FeedScreen.tsx`)
- 위 막대 52(붙음): 「육아 기록」 20/800, 가운데~오른쪽 `모두 · 엄마 · 아빠` 글자 탭(14, 고른 것 600+밑줄, 엄마·아빠는 자기 색, `aria-pressed`, 44px), 톱니 44. 부품 `AuthorTabs.tsx`({value, onChange, names}) 로 빼서 export — 찾기 작업이 `../feed/AuthorTabs` 로 가져다 쓴다. 타입 `AuthorFilter = '' | 'mom' | 'dad'`. **이 파일을 가장 먼저 만든다.**
- 아이 줄 88: 동그라미 60(ProfilePortrait) 둘레 고리 = 오른쪽 반 엄마 색(오늘 엄마가 썼으면)·왼쪽 반 아빠 색(아니면 `--line`), 옆 이름 14/600 + `dayCounter` 12 회색. 누르면 그 아이로 찾기. aria-label 「조이 D+620, 오늘 엄마 씀, 기록 찾기」 처럼.
- 임시 보관함 한 줄(있을 때만), 이어서 기록. 1년 전 오늘은 오늘 기록들 다음(오늘 기록이 없으면 맨 앞)에 낮은 한 줄, 누르면 post. 날짜 머리 줄·장수·칩·위쪽 돋보기·떠 있는 ＋ 는 없앤다.
- 고른 사람 글이 없으면 「아빠가 쓴 글이 아직 없어요」. 기록이 하나도 없으면 지금처럼 한 줄 + 「오늘 기록 쓰기」.
- 무한 스크롤, 돌아왔을 때 같은 자리(지금 memory 방식 유지, 고른 사람도 기억), 새 글 점은 그대로.
- 순수 함수는 `feed.ts` 에: 사람 거르기, `whenLabel(page, today)` = 오늘 「오늘 오전 10:20」 / 어제 「어제」 / 올해 「12월 21일」 / 다른 해 「2025년 12월 21일」. 테스트 추가, 안 쓰게 된 groupByDay 는 지운다.

## 카드 (`FeedPost.tsx`)
1. 머리 48: 아이 동그라미 32(ProfilePortrait) + 오른쪽 아래 쓴 사람 색 점 10 · 아이 이름 16/600 · 「엄마」/「아빠」(member.displayName) 14/600 색 글자 · 회색 12 `whenLabel` · 새 소식 점. 내 글이면 오른쪽 ⋯ 44 → 「고치기」「지우기」(지금 메뉴 모양).
2. 사진: 그림·모던 모두 PhotoCarousel 화면 폭 가득(그림이 있으면 마지막 장으로 지금처럼). 두 번 톡 = 하트. **한 번 누르면 아무 일 없음**(페이지로 넘어가지 않는다). 키보드로도 하트는 아래 단추로 되니 사진에 별도 단추 역할을 주지 않는다.
3. 동작 줄 44: [하트 아이콘+숫자] [말풍선+숫자] 가 각각 한 단추. 간격 5, 숫자 14/600 tabular-nums, 0 이면 숫자 없음, 「하트」 글자 없음. aria-label 「하트 1개, 누르기」/「하트 1개, 취소」/「댓글 3개, 보기」. 눌린 하트 `--heart`. 배지 이름은 오른쪽 끝 회색 12 글자(·로 이음).
4. 글 16/1.55, 3줄 + 실제로 넘칠 때만 「더 보기」(누르면 그 자리에서 펼침, `접기` 없음). `expanded` prop 이면 처음부터 전부. 사진 없는 글은 모던 20/1.5 상자 없이 6줄까지, 그림 테마는 종이색(`page-color`, `paperStyle`) 면 위 손글씨(`${authorId}-writing`, 20). 사진 없는 그림은 종이 면에 가운데 작은 5:4 그림. 줄임이 종이 여백 아래로 다음 줄을 비치지 않게 할 것.
5. 댓글: 가장 최근 1개 한 줄(이름은 그 사람 색 600), 2개 이상이면 「댓글 3개 모두 보기」. 둘 다 댓글 창을 연다.
- 글쓴이가 아닌 `reader` 구성원·readOnly 에서도 깨지지 않게.

## post 화면 (`PostScreen.tsx`)
위 막대: 원형 ‹(aria-label 「찾기로」/「피드로」 — `backLabel` prop) + 날짜 「12월 23일 수요일」(다른 해면 연도). 아래 FeedPost 하나(`expanded`), 댓글 창은 피드와 같은 CommentsSheet. 장이 없으면 「기록을 찾을 수 없어요」 한 줄. 열면 맨 위.

## 꾸밈
좌우 16, 글자 12·14·16·20, 터치 44, 다크·`data-look='modern'`·그림 넷 다, `prefers-reduced-motion`, 포커스 링, safe-area. PC(700px 이상)는 지금처럼 가운데 600. CSS 는 여러 줄로 읽기 쉽게, `!important` 금지, 안 쓰게 된 규칙은 지운다.

끝나면 `npx tsc -b` 한 번(다른 작업 폴더의 오류는 무시하고 적기만). 결과는 바꾼 파일·못 한 것·확인할 점 10줄 안.
