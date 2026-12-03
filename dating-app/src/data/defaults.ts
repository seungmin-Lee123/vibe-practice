import type { LineId, Preferences } from '../types'

/** 조건 화면의 기본값 ([건너뛰기]를 누르면 이 값으로 추천) */
export const DEFAULT_PREFS: Preferences = { budget: 100000, food: '상관없음', mood: '상관없음' }

/**
 * 시연 모드(주소 끝에 ?demo)에서 룰렛이 항상 멈출 호선과 역.
 * 바꾸면 `npm run demo:generate`로 시연용 코스(src/data/demoCourse.json)도 다시 만들어야 합니다.
 */
export const DEMO_LINE: LineId = 2
export const DEMO_STATION = '홍대입구'
