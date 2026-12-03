/**
 * 시연 모드(?demo)에서 보여줄 코스를 Claude로 한 번 생성해 src/data/demoCourse.json에 저장합니다.
 * 실행: npm run demo:generate   (Claude 1~2회 호출, 약 10~40원)
 *
 * AI_MODE=off여도 이 스크립트는 Claude를 호출합니다. 실패하면 기존 파일을 건드리지 않습니다.
 */
import { writeFileSync } from 'node:fs'
import { DEFAULT_PREFS, DEMO_LINE, DEMO_STATION } from '../src/data/defaults'
import { stationLabel } from '../src/data/lines'
import type { CourseRequest } from '../src/types'
import { MODEL, generateWithClaude } from '../server/course'

const OUT_FILE = 'src/data/demoCourse.json'

const request: CourseRequest = { station: DEMO_STATION, line: DEMO_LINE, ...DEFAULT_PREFS }

console.info(`[demo] ${stationLabel(DEMO_STATION)} (${DEMO_LINE}호선) 시연용 코스 생성 중… (model: ${MODEL})`)

try {
  // 시연 중이 아니므로 응답을 넉넉히 기다림
  const course = await generateWithClaude(request, 90_000)
  const data = { generatedAt: new Date().toISOString(), model: MODEL, request, course }
  writeFileSync(OUT_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8')
  console.info(`[demo] 저장 완료 → ${OUT_FILE}`)
  console.info(JSON.stringify(course, null, 2))
} catch (err) {
  console.error(`[demo] 생성 실패 (기존 ${OUT_FILE}는 그대로 둠):`, err instanceof Error ? err.message : err)
  process.exit(1)
}
