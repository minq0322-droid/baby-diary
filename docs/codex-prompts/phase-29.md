# 29단계: 찾기 (시안 B — 인스타그램 내 페이지식 3열 격자, 2026-12-23 작가 선택)

직접 구현한다. 커밋·push·배포 금지, 새 의존성 금지, `supabase/`·`src/features/push/`·`src/data/supabaseStore.ts`·`src/lib/push.ts` 는 읽지도 고치지도 않는다. 파일은 UTF-8.
같은 폴더에서 다른 작업 둘이 동시에 돈다(28 껍데기·피드, 30 글쓰기). **네가 고치는 파일만**: `src/features/find/*`(새로), `src/styles/find.css`(새로, FindScreen 이 import), `src/data/tileCache.ts`+테스트(새로), `src/features/calendar/*`·`src/features/archive/{ArchiveListRow,PageCard,SearchPill,archiveView,archiveView.test}`(새 화면으로 대체된 것은 지움). 그 밖은 고치지 않는다. `src/features/archive/` 의 나머지 파일은 28이 만진다.
시안: `docs/design/feed-find-20261223/mock.css`·`mock.js` 의 `.b` 부분, `findHeader`, `find`, `tile`, `calendar`. 배치·크기를 따르고 색은 앱 토큰(`--mom-text`, `--dad-text` 있음, 아이콘 `grid`·`stack`·`calendar`·`search`·`back`·`arrow` 있음).

## 이음새(바꾸지 말 것)
```ts
export function FindScreen({ store, snapshot, childId, onChild, hiddenId, openPost, writeOn }: {
  store: DataStore; snapshot: StoreSnapshot; childId: string; onChild(id: string): void; hiddenId?: string; // 지우는 중이라 숨길 장
  openPost(pageId: string): void; writeOn(date: string, childId: string): void })
// 28 이 만드는 부품: import { AuthorTabs, type AuthorFilter } from '../feed/AuthorTabs'  → <AuthorTabs value={''|'mom'|'dad'} onChange names={{mom:'엄마',dad:'아빠'}} />
```

## 화면
- 위 막대 52: 「찾기」 20/800 + 원형 돋보기 44.
- 아이 머리: 지금 아이 동그라미 80(ProfilePortrait) + 이름 20/800 + 회색 12 「기록 31 · 사진 42」, 오른쪽에 다른 아이 동그라미 44 + 이름(누르면 onChild). 아이가 셋 이상이어도 깨지지 않게 나머지를 늘어놓는다. 큰 동그라미를 누르면 시트: `dayCounter` · 「최근 30일 중 N일 기록」(`home/history.ts#writtenDays`) + 「프로필 사진 바꾸기」 → `home/ProfilePhotoSheet`(ModernHome 의 메뉴를 옮겨 온 것, readOnly 면 단추 비활성).
- 그 아래 AuthorTabs(왼쪽), 그 아래 아이콘 두 칸 탭(격자 / 달력, 고른 것 밑줄, `role="tablist"`). 두 칸 탭은 위에 붙는다(safe-area 아래).
- **격자**: 3열 정사각, 간격 2, 화면 폭 가득(PC 는 최대 600 가운데). 최신 날짜 먼저(같은 날은 나중에 쓴 장 먼저). 칸: 첫 사진 정사각 채움 / 사진 여러 장이면 오른쪽 위 `stack` 18 / 사진 없고 그림 있으면 종이색 면에 StrokePreview / 글만이면 아이 색을 옅게 깐 면에 글 앞부분 14, 4줄 + 아래 12 「12.18 엄마」(엄마·아빠는 색 글자). 달이 바뀌는 첫 칸 왼쪽 위에 「11월」(해가 바뀌면 「2025년 12월」). 칸은 button, aria-label 「12월 23일, 조이, 엄마, 공원에서…」.
- 누르면 `openPost(id)`. **돌아오면 같은 자리**: 스크롤·불러온 개수·사람·보기·검색어를 모듈 변수에 기억(지금 ArchiveScreen 의 memory 방식 참고, 칸 높이가 일정하니 스크롤 값만으로 충분). 아이를 바꾸거나 사람을 바꾸면 맨 위로.
- 60칸씩 IntersectionObserver 로 늘린다.
- **작은 사진(중요 — 아이폰 메모리)**: 1280px 사본 수십 장을 그대로 깔면 홈 화면 앱이 죽는다. `src/data/tileCache.ts` 의 `tileThumb(store, src)` 가 `store.resolvePhotoThumb ?? resolvePhotoSrc ?? src` 로 받은 그림을 짧은 변 360px 정사각 가운데 자르기 JPEG(0.8)로 줄여 `cachedThumb('tile/' + src, …)`(photoCache.ts)로 기기에 남기고 그 주소를 준다. 동시에 3장까지만 줄이고(작은 대기열, 순수 함수로 빼서 테스트), `createImageBitmap` 이 없거나 실패하면 원래 주소로 물러난다. 그림 칸은 화면 근처(rootMargin 600px)에 왔을 때 시작하고, 읽는 중에는 `--field` 면, 실패하면 옅은 면에 날짜 글자. 가로·세로 정사각 자르기 계산도 순수 함수+테스트.
- **달력**: ‹ 2026년 12월 › (다음 달은 이번 달까지), 7열, 날 칸(가로:세로 = 0.8, 모서리 12, 간격 3)에 그날 첫 사진이 채워지고 왼쪽 위 숫자, 글·그림만 있으면 아이 색 옅은 면, 없으면 숫자만, 오늘 숫자는 굵게, 고른 날 2px 테두리. 아래에 고른 날 「12월 23일 수요일」 + 그날 장 목록(작은 정사각 44 + 「엄마」 + 글 한 줄, 누르면 openPost), 맨 아래 「이 날 기록 쓰기」 → `writeOn(date, childId)`(readOnly·미래 날짜면 없음). 아이·사람 고르기가 함께 걸린다.
- 격자와 달력은 **보던 달을 함께 쓴다**: 달력에서 달을 옮기고 격자로 가면 그 달 첫 칸으로 이동(그만큼 칸을 먼저 늘린다), 격자를 내려보다 달력으로 가면 보던 달이 열린다.
- **글 검색**: 돋보기 → 위가 원형 ‹(「찾기로」) + 입력 칸(16px, 자리글 「기억나는 말」, 자동 초점)으로 바뀌고 그 아래 `함께 · 아이 이름들` 글자 탭과 AuthorTabs 한 줄. 검색은 두 아이 모두가 기본. 글과 배지 이름(tags label)에서 찾는다. 결과도 같은 격자이되 글이 걸린 칸은 찾은 말 주변이 보이게 하고 그 말을 `<mark>`(굵게, 바탕 없음). 입력 전에는 안내 없이 비워 둔다. 없으면 「찾는 글이 담긴 기록이 없어요」. 한글 조합 중에도 자연스럽게(Enter 로 아무 일도 하지 않는다).
- 비었을 때: 「조이의 기록이 아직 없어요」 / 사람을 골랐으면 「아빠가 쓴 조이의 기록이 아직 없어요」.
- 계산(거르기, 달 이름표, 검색 발췌, 달력 칸)은 `src/features/find/find.ts` 에 순수 함수로, `find.test.ts` 로 검사한다. 쓸모가 남은 calendar.ts 계산은 여기로 옮기고 원래 것은 지운다.
- 파일은 화면 하나 300줄 안쪽: `FindScreen`, `FindHeader`, `PhotoGrid`(칸 포함), `FindCalendar`, `FindSearch`.

## 꾸밈
글자 12·14·16·20, 터치 44(달력 날 칸 폭 제외), 그림·모던 × 라이트·다크 넷 다 토큰으로, 다크에서 글 칸 바탕은 아이 색 8~14% 섞기, 글자 대비 4.5:1, 포커스 링, `prefers-reduced-motion`, safe-area, 아래 캡슐에 가리지 않게 끝 여백 100. CSS 는 여러 줄로 읽기 쉽게, `!important` 금지.

끝나면 `npx tsc -b` 한 번(다른 작업 폴더의 오류는 무시하고 적기만). 결과는 바꾼 파일·못 한 것·확인할 점 10줄 안.
