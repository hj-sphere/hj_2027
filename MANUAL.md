# hj_2027 메뉴얼

웹 퍼블리셔 김효주의 포트폴리오 사이트입니다.
내용을 고칠 때는 대부분 `app/data/projects.ts` 파일 하나만 바꾸면 됩니다.

## 1. 사용 기술

| 기술 | 버전 | 하는 일 |
|---|---|---|
| Node.js | 24 이상 | 개발 도구를 실행합니다. |
| Vue | 3.5 | 화면을 컴포넌트(작은 조각)로 나눠 만듭니다. |
| Nuxt | 4.7 | Vue 사이트의 폴더 구조, 개발 서버, 빌드를 맡습니다. |
| Vite | 8.4 | Nuxt 안에서 파일을 묶고, 수정한 내용을 바로 보여 줍니다. |
| Tailwind CSS | 4.3 | 클래스 이름으로 스타일을 입힙니다. |
| TypeScript | - | 작업물 데이터의 형식을 정해 둡니다. |
| Pretendard | 1.3 | 본문 글꼴입니다. |
| JetBrains Mono | 5.3 (패키지) | 작업물 아이디에 쓰는 글꼴입니다. |

- 글꼴은 프로젝트에 포함되어 있어 외부 글꼴 서버에 연결하지 않습니다.
- 아이콘은 SVG로 직접 그려 `AppIcon.vue`에 모았습니다.
- Python은 필요 없습니다.

## 2. 실행하기

Node.js 24 이상을 설치하고, 터미널에서 이 프로젝트 폴더를 열어 실행합니다.

```bash
node -v                      # v24 이상인지 확인
npm install                  # 처음 한 번
npm run dev -- --port 3027   # 개발 서버
```

브라우저에서 `http://localhost:3027`을 엽니다.
포트가 이미 사용 중이라면 숫자를 바꿉니다.

### 참고: Windows에서 nvm을 쓰고 기본 버전이 다를 때

Git Bash에서 아래 명령을 먼저 실행하면 그 터미널에서만 Node 24를 씁니다.
`v24.19.0`은 `nvm list`에 나오는 본인의 24 버전으로 바꿉니다.

```bash
export PATH="$(cygpath "$NVM_HOME")/v24.19.0:$PATH"
```

`nvm use 24`도 쓸 수 있지만, PC 전체의 Node 버전이 바뀝니다.

### 명령어

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버를 켭니다. 켜기 전에 빠진 썸네일을 자동으로 캡처합니다. (7번 참고) |
| `npm run thumbs` | 빠진 썸네일만 캡처합니다. `npm run thumbs -- 아이디`는 그 작업물을 다시 찍습니다. |
| `npm run add` | 질문에 답해 작업물을 추가합니다. |
| `npm run generate` | 배포할 정적 파일을 `.output/public`에 만듭니다. |
| `npm run build` | 확인용 서버가 포함된 파일을 만듭니다. |
| `npm run preview` | `build`한 결과를 `http://localhost:3000/hj_2027/`에서 확인합니다. |

`preview`는 `build` 다음에만 쓸 수 있습니다. `generate` 다음에 실행하면 오류가 납니다.
배포 파일을 만들 때는 마지막에 `generate`를 다시 실행합니다.

## 3. 폴더 구조

```
hj_2027
├─ .github/workflows/deploy.yml  자동 빌드, 배포 순서
├─ app
│  ├─ app.vue                    전체 화면 배치
│  ├─ assets/css/main.css        색상, 글꼴, 공통 스타일
│  ├─ components
│  │  ├─ ProjectCard.vue         작업물 카드
│  │  ├─ ProjectDetail.vue       작업물 상세
│  │  ├─ ProjectThumb.vue        썸네일 (없으면 비공개는 자물쇠, 공개는 "썸네일 없음")
│  │  ├─ ProfilePanel.vue        연락처
│  │  ├─ HistoryTimeline.vue     경력 (스크롤 연출)
│  │  ├─ VisibilityBadge.vue     공개/비공개 표시
│  │  ├─ SelectionHandles.vue    선택 테두리의 네 모서리 점
│  │  └─ AppIcon.vue             아이콘
│  ├─ composables/usePortfolio.ts   검색, 필터, 선택 상태
│  └─ data
│     ├─ projects.ts             작업물과 소개 내용
│     └─ history.ts              경력 (회사, 작업물이 아닌 일. 작업물은 자동으로 들어감)
├─ scripts
│  ├─ add.mjs                    작업물 추가 (npm run add)
│  └─ thumbs.mjs                 썸네일 자동 캡처 (npm run thumbs)
├─ public
│  ├─ thumbs                     썸네일 이미지
│  └─ favicon.svg                브라우저 탭 아이콘
├─ nuxt.config.ts                Nuxt 설정
└─ package.json                  패키지와 명령어
```

`node_modules`, `.nuxt`, `.output`, `dist`는 자동으로 생기는 폴더입니다. 직접 고치지 않습니다.

## 4. 화면 구성

Figma 편집 화면의 배치에 GitHub식 아이디, 공개 표시, 기술 태그를 더했습니다.

| 화면 너비 | 왼쪽 목록 | 작업물 상세 | 소개·연락처 |
|---|---|---|---|
| 1280px 이상 | 보임 | 오른쪽 패널 | 오른쪽 패널 |
| 1024 - 1279px | 보임 | 아래에서 올라오는 창 | 페이지 맨 아래 |
| 1023px 이하 | 숨김 | 아래에서 올라오는 창 | 페이지 맨 아래 |

### 숨겨 둔 영역

`app/app.vue` 위쪽의 `show`에서 `false`를 `true`로 바꾸면 다시 보입니다.

| 이름 | 영역 |
|---|---|
| `cards` | 가운데 작업물 카드 목록 (필터, 검색 포함) |
| `history` | 경력 모양. `'gantt'` 가로 막대형(`HistoryGantt.vue`), `'calendar'` 세로 달력형(`HistoryCalendar.vue`), `'timeline'` 처음 만든 타임라인형(`HistoryTimeline.vue`) |

왼쪽 목록에서 작업을 누르면 카드 목록을 보여 줘도 경력 쪽으로 스크롤합니다.

## 5. 작동 방식

1. `projects.ts`에 작업물 정보를 적습니다.
2. `usePortfolio.ts`가 검색어와 필터에 맞는 작업물을 고릅니다.
3. 왼쪽 목록이 그 결과를 보여 줍니다. (가운데 카드 목록은 지금 숨겨 두었습니다.)
4. 왼쪽 목록이나 경력의 작업을 누르면 작업물 아이디가 선택값으로 저장되고 상세가 열립니다.

- **검색:** 제목, 아이디, 설명, 연도, 기술에서 찾습니다.
- **링크:** `url`이 있을 때만 버튼이 나옵니다. 비공개 작업물에는 `url`을 넣지 않습니다.
- **경력:** 2015년 10월 26일부터 계산합니다. 빌드할 때 정해지므로, 해가 바뀌면 다시 빌드합니다.
- **다크 모드:** 처음에는 어두운 화면입니다. 버튼으로 바꾸면 브라우저에 저장되고, 다음에 와도 그 화면으로 보입니다.
- **접근성:** 키보드로 조작할 수 있고, `Esc`로 상세를 닫습니다. 움직임 줄이기 설정도 따릅니다.

## 6. 내용 고치기

### 작업물 추가

터미널에서 `npm run add`를 실행하고 질문에 답하면 목록 맨 위에 추가됩니다. 썸네일을 비워 두면 공개 작업물은 바로 캡처합니다. 직접 적어 넣었을 때는 다음에 `npm run dev`를 켤 때 캡처합니다. (7번 참고)

직접 적을 때는 `app/data/projects.ts`의 `projects`에 추가합니다. **적은 순서대로** 나오므로 최신 작업을 맨 위에 둡니다.

```ts
{
  repo: 'my-project',
  title: '프로젝트 이름',
  desc: '짧은 설명',
  year: 2027,
  period: '2027.01.05 - 2027.03.20',
  publishing: '2027.02.01 - 2027.03.10',
  type: '하이브리드 앱',
  stack: ['Vue', 'SCSS'],
  isPublic: true,
  hidden: false,
  url: pages('my-project/'),
  thumb: 'my-project',
},
```

| 항목 | 필수 | 내용 |
|---|---|---|
| `repo` | 예 | 작업물 아이디(영문). 서로 겹치면 안 됩니다. 저장소가 있으면 저장소 이름을 쓰고, 없어도 됩니다. |
| `title`, `desc` | 예 | 제목과 설명 |
| `year` | 예 | 연도 |
| `type` | 아니요 | 분류 (하이브리드 앱, CMS 등). 상세에 "분류"로 보입니다. |
| `stack` | 아니요 | 기술·솔루션 (gulp, Vue, WISA 등). 상세에 "기술·솔루션"으로 보입니다. |
| `isPublic` | 예 | `true`면 공개, `false`면 비공개로 표시합니다. 저장소 공개 여부와는 상관없습니다. |
| `hidden` | 아니요 | `true`면 사이트에 보이지 않습니다. |
| `period` | 아니요 | 수행 기간. 적으면 시작한 달에 다니던 회사의 **경력에 자동으로 들어갑니다.** (`hidden` 작업물은 빠집니다) |
| `kind` | 아니요 | 경력에 보일 종류. 없으면 `build`(구축)입니다. 값은 아래 "경력 고치기"의 `kind`와 같습니다. |
| `outsource` | 아니요 | 다니던 회사가 아닌 곳에서 받은 일이면 그 업체 이름. 경력에 "외주 · 업체 이름"이 붙습니다. |
| `publishing` | 아니요 | 퍼블리싱 기간 |
| `fromCommits` | 아니요 | `true`면 `period`의 이름이 "저장소 작업 기간"으로 바뀝니다. |
| `url` | 아니요 | "작업물 보기" 버튼 링크. 없으면 버튼이 나오지 않습니다. `pages()`가 GitHub Pages 앞 주소를 붙여 줍니다. |
| `site` | 아니요 | "운영 사이트" 버튼 링크. 없으면 버튼이 나오지 않습니다. |
| `thumb` | 아니요 | 썸네일 파일 이름 (`.webp` 제외). 비워 두면 공개 작업물은 자동으로 캡처해서 채웁니다. |
| `preview` | 아니요 | 썸네일로 찍을 화면 주소. 자동으로 고른 화면이 마음에 안 들 때만 적습니다. |

작업물 수와 필터 숫자는 자동으로 바뀝니다.

### 경력 고치기

작업물은 `projects.ts`에 `period`만 적으면 경력에 자동으로 들어가므로 여기에 다시 적지 않습니다.

`app/data/history.ts`의 `companies`에는 **회사 정보**와 **작업물 페이지가 없는 일**(유지보수, 웹 접근성 인증 등)만 적습니다. 회사는 최신순으로 적고, 회사 안의 일은 시작한 달 기준으로 자동 정렬됩니다.

```ts
{
  company: '회사 이름',
  period: '2027.01 - 현재',
  type: '정직원',          // 또는 '프리랜서'
  current: true,          // 지금 다니는 곳만. 점이 깜빡이고 "재직 중"이 붙습니다.
  note: '한 줄 설명',      // 없으면 빼도 됩니다.
  items: [
    { date: '2027.01 - 현재', title: '운영 묶음', kind: 'operation', group: ['사이트 A', '사이트 B'] },
  ],
},
```

| 항목 | 내용 |
|---|---|
| `kind` | `build` 구축, `operation` 유지보수, `accessibility` 웹 접근성, `prototype` 프로토타입. 종류마다 색이 다릅니다. 여러 개면 `['build', 'operation']`처럼 적습니다. |
| `group` | 여러 곳을 한 줄로 묶습니다. 누르면 목록이 펼쳐집니다. |
| `outsource` | 다니던 회사가 아닌 곳에서 받은 일이면 그 업체 이름을 적습니다. 제목 옆에 "외주 · 업체 이름"이 붙습니다. |

종류별 색은 `main.css`의 `--k-build`, `--k-operation`, `--k-accessibility`, `--k-prototype`에서 바꿉니다.

### 그 밖의 수정

| 고칠 내용 | 파일 |
|---|---|
| 이름, 이메일, 일하는 방식, 기술 | `projects.ts`의 `profile` |
| 상단 이름, 첫 화면 문구 | `app/app.vue` |
| 색상 | `main.css`의 `:root`(밝은 화면), `.dark`(어두운 화면) |
| 탭 제목, 검색용 설명 | `nuxt.config.ts` |

## 7. 썸네일 만드는 방식

`scripts/thumbs.mjs`가 썸네일을 자동으로 캡처합니다. `npm run dev`를 켤 때와 `npm run add` 끝에 저절로 실행되고, `npm run thumbs`로 직접 실행할 수도 있습니다.

**캡처하는 작업물**

- 공개 작업물(`isPublic: true`) 중 `thumb`가 비어 있고 `public/thumbs/아이디.webp` 파일도 없는 것만 캡처합니다.
- 이미 썸네일이 있는 작업물은 건드리지 않습니다.
- 비공개 작업물은 링크가 있어도 캡처하지 않습니다. 공개로 바꾸면 다음 실행 때 캡처합니다.

**찍는 화면 (앞의 것이 우선)**

1. `preview`: 직접 지정한 화면
2. `url`: 작업물 링크. 파일 목록 화면이면 그 안의 `index.html`(없으면 `main.html`)로 들어가서 찍습니다.
3. `site`: 운영 사이트

셋 다 없거나 열리지 않으면 "썸네일 없음"으로 표시합니다.

**캡처 순서**

1. Chrome을 자동으로 조작하는 `puppeteer-core`로 1440×900 크기로 열고 5초 기다립니다.
2. "닫기" 버튼을 눌러 팝업을 닫고 캡처합니다.
3. 1120×700(16:10) WebP로 줄여 `public/thumbs/아이디.webp`에 저장하고, `projects.ts`에 `thumb`를 적습니다.

- Chrome은 기본 설치 경로에서 찾습니다. 다른 곳에 있으면 `CHROME_PATH` 환경 변수에 경로를 넣습니다. Chrome이 없으면 캡처만 건너뛰고 개발 서버는 그대로 켜집니다.
- 자동으로 고른 화면이 마음에 안 들면 `preview`에 주소를 적고 `npm run thumbs -- 아이디`로 다시 찍습니다.
- 직접 만든 이미지를 쓰려면 **16:10 비율 WebP**로 `public/thumbs`에 넣고 `thumb`에 파일 이름을 적습니다.

**지금 썸네일의 출처**

- 대부분 GitHub Pages 작업물 화면을 캡처했습니다. 화면이 잘리는 `11st`는 1680×1050으로 찍었습니다.
- Pages가 없는 `kchipsrnd`는 복사본을 빌드해서 캡처했습니다.
- `hy`는 운영 사이트(`site`) 화면을 캡처했습니다.
- `scipia`, `dwHomeplusOrderApp`, `prolighting`은 이전 포트폴리오 썸네일(400×250으로 자름)을 썼습니다.
- `liveSeoul`은 `liveSeoul_Live` 썸네일을 함께 씁니다.

## 8. 작업 순서

1. 개발 서버를 켜고 수정합니다.
2. 375px, 1024px, 1600px 너비에서 확인합니다.
3. 밝은 화면과 어두운 화면을 모두 확인합니다.
4. 링크, 검색, 필터, 상세 열기와 닫기를 확인합니다.
5. `npm run generate`로 오류 없이 빌드되는지 확인합니다.
6. commit, push하고 Actions 탭에서 배포가 성공했는지 확인합니다.

## 9. 배포하기 (GitHub Actions)

- 저장소: `https://github.com/hj-sphere/hj_2027`
- 사이트: `https://hj-sphere.github.io/hj_2027/`

**작업 소스를 commit하고 push하면, GitHub Actions가 빌드와 배포를 자동으로 합니다.**
배포 파일(`.output`)은 직접 만들어 올리지 않아도 됩니다.

```bash
git add .
git commit -m "작업물 추가"
git push
```

### 자동으로 일어나는 일

`master` 브랜치에 push하면 GitHub Actions가 `.github/workflows/deploy.yml`에 적힌 순서대로 실행합니다.

1. GitHub의 컴퓨터에 소스를 받습니다.
2. `.nvmrc`에 적힌 Node 24를 준비합니다.
3. `npm ci`로 `package-lock.json`과 같은 버전의 패키지를 설치합니다.
4. `npm run generate`로 배포 파일을 만듭니다.
5. `.output/public`을 Pages에 배포합니다.

보통 1-2분 걸립니다. 진행 상황은 저장소의 **Actions** 탭에서 봅니다.

- **성공:** 초록색 체크. 사이트에 바로 반영됩니다. 안 보이면 새로고침(`Ctrl + F5`)합니다.
- **실패:** 빨간색 X. 이전 사이트가 그대로 남습니다. 실패한 기록을 눌러 어느 단계에서 왜 멈췄는지 확인합니다.
- **다시 배포:** Actions 탭 > Deploy to GitHub Pages > **Run workflow** 버튼을 누르면 push 없이 다시 배포합니다.

### 알아둘 점

- **push하면 바로 공개됩니다.** 저장소와 사이트 모두 public입니다. push 전에 `npm run dev`로 화면을 확인하고, `npm run generate`로 오류가 없는지 확인합니다.
- **`package-lock.json`도 함께 commit합니다.** 패키지를 설치하거나 업데이트해서 이 파일이 바뀌었을 때도 같이 올립니다.
- **올라가지 않는 파일:** `node_modules`, `.nuxt`, `.output`, `dist`, `.vscode`는 `.gitignore`에 있어 자동으로 빠집니다.
- **Pages 설정:** 저장소 Settings > Pages > Source가 **GitHub Actions**여야 합니다. 이미 설정해 두었습니다.
- **주소:** 빌드하면 주소 앞에 `/hj_2027/`이 자동으로 붙습니다. 저장소 이름을 바꾸면 `nuxt.config.ts`의 `baseURL`도 바꿉니다.
- **`.nojekyll`:** Actions로 배포하면 필요 없습니다. 브랜치에 배포 파일을 직접 올리는 방식으로 바꿀 때만 넣습니다. 없으면 GitHub Pages가 `_nuxt` 폴더를 빼서 화면이 깨집니다.

## 10. 문제가 생겼을 때

| 증상 | 해결 |
|---|---|
| Node 버전 경고나 오류 | `node -v`가 24인지 확인합니다. |
| 타입이나 자동 완성 오류 | `npx nuxt prepare`를 실행합니다. |
| 썸네일이 안 보임 | `thumb` 값과 파일 이름의 대소문자가 같은지 확인합니다. |
| 자물쇠 그림이 나옴 | 비공개 작업물에 `thumb`가 비어 있습니다. 비공개는 자동 캡처하지 않습니다. |
| "썸네일 없음"이 나옴 | 공개 작업물인데 `url`, `site`, `preview`가 없거나 화면이 열리지 않았습니다. 링크를 넣고 `npm run thumbs`를 실행합니다. |
| 배포 후 스타일이 안 나옴 | `nuxt.config.ts`의 `baseURL`이 저장소 이름과 같은지 확인합니다. |
| Actions가 `npm ci`에서 실패 | `package-lock.json`을 commit했는지 확인합니다. |
| push했는데 사이트가 그대로 | Actions 탭에서 성공했는지 보고, `Ctrl + F5`로 새로고침합니다. |
