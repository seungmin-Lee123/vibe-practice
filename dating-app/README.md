# 사이 · 데이트 코스 AI 추천 (피치덱 시연용 데모)

홈 → **지역 랜덤 뽑기** → 호선 룰렛 → 역 룰렛 → 조건 선택 → **AI가 그 역 주변 데이트 코스 추천**

- 프론트: Vite + React + TypeScript + Tailwind CSS + Framer Motion
- 백엔드: Express (`POST /api/course`) → Anthropic SDK로 Claude 호출 (API 키는 서버에만 있음)

## 실행 방법

Node.js 20 이상이 필요합니다.

```bash
cd dating-app
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

`.env`를 열어 API 키를 넣습니다.

```env
AI_MODE=on                       # off로 두면 AI를 부르지 않고 항상 목업 코스 (요금 0원)
ANTHROPIC_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-sonnet-5-5   # 비워두면 기본값 claude-sonnet-5-5
API_PORT=8787
```

> `.env`를 바꾼 뒤에는 `npm run dev`를 껐다가 다시 켜야 적용됩니다.

> API 키 대신 `ant auth login`(Anthropic CLI 브라우저 로그인)으로 로그인해도 동작합니다.
> `.env`에 값이 있으면 시스템 환경변수보다 우선하고, 비어 있으면 시스템 환경변수의 `ANTHROPIC_API_KEY`를 사용합니다.

실행 (프론트와 백엔드가 함께 실행됩니다):

```bash
npm run dev
```

- 노트북: http://localhost:5173
- 폰으로 시연: 노트북과 같은 와이파이에 연결한 뒤, 터미널의 `Network:` 주소(예: `http://192.168.0.12:5173`)로 접속

## 시연 모드 (결과 고정, 요금 0원)

주소 끝에 `?demo`를 붙여 접속하면 시연 모드가 켜집니다: **http://localhost:5173/?demo**

- 호선 룰렛은 항상 **2호선**, 역 룰렛은 항상 **홍대입구역**에 멈춥니다. (돌아가는 모습과 멈추는 위치는 매번 조금씩 달라 자연스럽게 보입니다)
- 코스는 미리 AI로 한 번 생성해 저장해 둔 `src/data/demoCourse.json`을 보여줍니다. **API를 전혀 호출하지 않으므로 요금이 없고, 인터넷이 끊겨도 동작합니다.**
- 저장된 코스는 기본 조건(예산 10만원·음식 상관없음·분위기 상관없음)으로 만든 것이라, 시연 중 조건 화면에서는 **[건너뛰기]**를 누르는 것을 추천합니다. (다른 조건을 골라도 같은 코스가 나옵니다)
- `?demo` 없이 접속하면 지금까지처럼 진짜 랜덤으로 동작합니다.

고정할 역이나 코스를 바꾸려면:

1. `src/data/defaults.ts`의 `DEMO_LINE`, `DEMO_STATION` 수정 (역은 `stations.ts`에 있는 이름이어야 함)
2. `npm run demo:generate` 실행 → Claude를 1회 호출(약 10원)해 `src/data/demoCourse.json`을 새로 만듦
   - 코스 문구를 직접 다듬고 싶으면 `demoCourse.json`을 손으로 고쳐도 됩니다. (현재 파일은 AI 생성 후 카페 순서·비용을 손으로 고친 상태이므로, `demo:generate`를 다시 실행하면 이 수정이 덮어써집니다)
   - 손으로 고칠 때는 `totalCost`가 각 장소 `cost`의 합과 같도록 맞춰 주세요.

## 웹 배포 (GitHub Pages)

- 일반: https://seungmin-lee123.github.io/vibe-practice/sai/
- 시연 모드: https://seungmin-lee123.github.io/vibe-practice/sai/?demo

GitHub Pages는 백엔드를 실행할 수 없으므로, 배포판은 **AI를 호출하지 않는 정적 버전**입니다.
시연 모드는 저장된 코스를, 일반 모드는 목업 코스를 보여주며 API 요금은 발생하지 않습니다.

배포판 갱신 방법 (앱을 수정한 뒤):

```bash
npm run build:pages     # 저장소 루트의 sai/ 폴더에 정적 파일 생성
cd ..
git add sai dating-app
git commit -m "chore: 배포판 갱신"
git push origin main    # 1~2분 뒤 위 주소에 반영
```

## 시연이 멈추지 않게 하는 장치 (폴백)

| 상황 | 동작 |
|---|---|
| `AI_MODE=off` | 항상 목업 코스 표시 (요금 0원) |
| API 키 없음 / 인증 실패 | 즉시 목업 코스 표시 |
| AI 응답이 형식·규칙 검증 실패 (장소 수, 예산 초과 등) | 1회 재시도 → 그래도 실패하면 목업 |
| AI 응답이 22초 이상 지연 | 목업 |
| 백엔드 서버가 꺼져 있음 / 네트워크 끊김 | 프론트가 직접 목업 표시 (25초 제한) |

폴백이 쓰여도 화면에는 티가 나지 않습니다. 대신 **서버 터미널**(`[course] 폴백: ...`)과 **브라우저 개발자도구 콘솔**(`[사이] AI 대신 목업 코스를 사용했어요`)에 로그가 남습니다.
목업 코스는 대표 역 8곳(홍대입구·성수·강남·안국·이태원·잠실·여의도·혜화)에 맞춰 만들어져 있고, 그 밖의 역은 역 이름을 넣은 범용 코스를 사용합니다.

> 💡 발표 전에 `npm run dev`로 한 번 끝까지 돌려 보고, 서버 터미널에 `AI 코스 생성 성공`이 찍히는지 확인하세요.
> 발표장 네트워크가 불안하면 `.env`의 키를 비워 목업만으로 시연할 수도 있습니다.

## 자주 바꾸는 곳

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 호선별 역 목록 (룰렛 칸) | `src/data/stations.ts` |
| 카드 이미지 → 실제 사진 | `src/data/images.ts` (사진은 `public/images/`에 넣고 `src`에 경로 지정) |
| 목업(폴백) 코스 | `src/data/mockCourses.ts` |
| 시연 모드 고정 호선·역 / 시연용 코스 | `src/data/defaults.ts` / `src/data/demoCourse.json` |
| 색상·폰트 | `src/index.css`의 `@theme` |
| AI 프롬프트·검증 규칙 | `server/index.ts` |

## 구조

```
dating-app/
├─ server/
│  ├─ index.ts                # Express 서버, /api/course
│  ├─ course.ts               # Claude 호출, JSON 검증, 재시도, 폴백, AI_MODE
│  └─ env.ts                  # .env 로드
├─ scripts/generate-demo-course.ts  # 시연용 코스 1회 생성 (npm run demo:generate)
├─ src/
│  ├─ App.tsx                 # 화면 흐름 (home → line → station → prefs → course)
│  ├─ components/
│  │  ├─ Roulette.tsx         # 호선/역 공용 룰렛 (items, onResult props)
│  │  ├─ Confetti.tsx, PhoneFrame.tsx, TabBar.tsx, TopBar.tsx, ui.tsx
│  ├─ screens/                # Home, LineRoulette, StationRoulette, Preferences, Course
│  ├─ data/                   # lines, stations, images, mockCourses, defaults, demoCourse.json
│  └─ lib/                    # api(fetch + 프론트 폴백), demo(시연 모드), color(색 계산·포맷)
└─ .env.example
```

## 참고

- 비용은 모두 **2인 기준** 예상 금액입니다.
- 응답 속도를 위해 Claude 호출은 `effort: low`로 설정되어 있습니다.
- 안전 분류기가 요청을 거절하는 드문 경우를 대비해 서버 측 자동 대체 모델(`fallbacks: "default"`)을 켜 두었습니다. 그래도 실패하면 목업으로 넘어갑니다.
- 로그인, DB, 지도, 저장/마이 페이지는 이 데모의 범위가 아닙니다. 탭바와 검색창, 카테고리 칩은 장식입니다.
