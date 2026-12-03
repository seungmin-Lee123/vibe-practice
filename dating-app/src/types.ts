// 프론트엔드와 백엔드(server/)가 함께 쓰는 타입

export type LineId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export type Budget = 50000 | 100000 | 150000
export type Food = '한식' | '양식' | '일식' | '중식' | '상관없음'
export type Mood = '조용한' | '활기찬' | '감성적인' | '상관없음'

export const STOP_CATEGORIES = ['식사', '카페', '산책', '전시', '쇼핑', '액티비티'] as const
export type StopCategory = (typeof STOP_CATEGORIES)[number]

export interface Preferences {
  budget: Budget
  food: Food
  mood: Mood
}

export interface CourseRequest extends Preferences {
  /** 역 이름 ("역" 접미사 없이, 예: "홍대입구", "서울역") */
  station: string
  line: LineId
}

export interface Stop {
  time: string
  name: string
  category: StopCategory
  description: string
  /** 2인 기준 예상 비용 (원) */
  cost: number
  walkMinFromPrev: number
}

export interface Course {
  summary: string
  totalCost: number
  totalDurationMin: number
  stops: Stop[]
}

export interface CourseResponse {
  course: Course
  /** 'mock'이면 AI 대신 목업 데이터가 쓰인 것 (화면에는 표시하지 않음) */
  source: 'ai' | 'mock'
  reason?: string
}
