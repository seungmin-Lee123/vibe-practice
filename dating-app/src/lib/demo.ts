import demoData from '../data/demoCourse.json'
import { DEMO_LINE, DEMO_STATION } from '../data/defaults'
import { LINES } from '../data/lines'
import { STATIONS_BY_LINE } from '../data/stations'
import type { Course } from '../types'

/**
 * 시연 모드: 주소 끝에 ?demo 를 붙이면 켜집니다. (예: http://localhost:5173/?demo)
 * - 호선 룰렛은 항상 DEMO_LINE, 역 룰렛은 항상 DEMO_STATION에 멈춤
 * - 코스는 미리 AI로 만들어 둔 src/data/demoCourse.json을 보여줌 (API 호출 없음, 요금 0원)
 */
export const DEMO_MODE = new URLSearchParams(window.location.search).has('demo')

export const DEMO_COURSE = demoData.course as Course

/** 시연 모드일 때 호선 룰렛이 멈출 칸 (아니면 null = 랜덤) */
export const demoLineIndex: number | null = DEMO_MODE ? LINES.findIndex((l) => l.id === DEMO_LINE) : null

/** 시연 모드이고 고정 호선일 때 역 룰렛이 멈출 칸 (아니면 null = 랜덤) */
export function demoStationIndex(lineId: number): number | null {
  if (!DEMO_MODE || lineId !== DEMO_LINE) return null
  const i = STATIONS_BY_LINE[DEMO_LINE].indexOf(DEMO_STATION)
  return i >= 0 ? i : null
}
