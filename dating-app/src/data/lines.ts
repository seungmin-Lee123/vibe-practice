import type { LineId } from '../types'

export interface LineInfo {
  id: LineId
  name: string
  color: string
}

// 서울 지하철 공식 노선 색
export const LINES: LineInfo[] = [
  { id: 1, name: '1호선', color: '#0052A4' },
  { id: 2, name: '2호선', color: '#00A84D' },
  { id: 3, name: '3호선', color: '#EF7C1C' },
  { id: 4, name: '4호선', color: '#00A5DE' },
  { id: 5, name: '5호선', color: '#996CAC' },
  { id: 6, name: '6호선', color: '#CD7C2F' },
  { id: 7, name: '7호선', color: '#747F00' },
  { id: 8, name: '8호선', color: '#E6186C' },
  { id: 9, name: '9호선', color: '#BDB092' },
]

export function getLine(id: LineId): LineInfo {
  return LINES.find((l) => l.id === id)!
}

/** "서울역" 처럼 이미 "역"으로 끝나는 이름에 "역"이 중복되지 않게 */
export function stationLabel(station: string): string {
  return station.endsWith('역') ? station : `${station}역`
}
