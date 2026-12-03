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
ANTHROPIC_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-sonnet-5-5   # 비워두면 기본값 claude-sonnet-5-5
API_PORT=8787
```

> API 키 대신 `ant auth login`(Anthropic CLI 브라우저 로그인)으로 로그인해도 동작합니다.
> `.env`에 값이 있으면 시스템 환경변수보다 우선하고, 비어 있으면 시스템 환경변수의 `ANTHROPIC_API_KEY`를 사용합니다.

실행 (프론트와 백엔드가 함께 실행됩니다):

```bash
npm run dev
```

- 노트북: http://localhost:5173
- 폰으로 시연: 노트북과 같은 와이파이에 연결한 뒤, 터미널의 `Network:` 주소(예: `http://192.168.0.12:5173`)로 접속

## 시연이 멈추지 않게 하는 장치 (폴백)

| 상황 | 동작 |
|---|---|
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
| 색상·폰트 | `src/index.css`의 `@theme` |
| AI 프롬프트·검증 규칙 | `server/index.ts` |

## 구조

```
dating-app/
├─ server/index.ts            # /api/course: Claude 호출, JSON 검증, 재시도, 폴백
├─ src/
│  ├─ App.tsx                 # 화면 흐름 (home → line → station → prefs → course)
│  ├─ components/
│  │  ├─ Roulette.tsx         # 호선/역 공용 룰렛 (items, onResult props)
│  │  ├─ Confetti.tsx, PhoneFrame.tsx, TabBar.tsx, TopBar.tsx, ui.tsx
│  ├─ screens/                # Home, LineRoulette, StationRoulette, Preferences, Course
│  ├─ data/                   # lines, stations, images, mockCourses
│  └─ lib/                    # api(fetch + 프론트 폴백), color(색 계산·포맷)
└─ .env.example
```

## 참고

- 비용은 모두 **2인 기준** 예상 금액입니다.
- 응답 속도를 위해 Claude 호출은 `effort: low`로 설정되어 있습니다.
- 안전 분류기가 요청을 거절하는 드문 경우를 대비해 서버 측 자동 대체 모델(`fallbacks: "default"`)을 켜 두었습니다. 그래도 실패하면 목업으로 넘어갑니다.
- 로그인, DB, 지도, 저장/마이 페이지는 이 데모의 범위가 아닙니다. 탭바와 검색창, 카테고리 칩은 장식입니다.
