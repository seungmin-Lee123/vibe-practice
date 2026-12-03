import dotenv from 'dotenv'
import express from 'express'
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod/v4'
import { getMockCourse } from '../src/data/mockCourses'
import { stationLabel } from '../src/data/lines'
import { STOP_CATEGORIES, type Course, type CourseRequest, type CourseResponse } from '../src/types'

// .env 로드: 값이 채워진 항목은 시스템 환경변수보다 우선하고,
// 비어 있는 항목(예: ANTHROPIC_API_KEY=)은 기존 환경변수를 그대로 둡니다.
const { parsed: envFile } = dotenv.config({ quiet: true })
for (const [key, value] of Object.entries(envFile ?? {})) {
  if (value.trim()) process.env[key] = value.trim()
  else if (process.env[key] === '') delete process.env[key]
}

const PORT = Number(process.env.API_PORT ?? 8787)
const MODEL = process.env.CLAUDE_MODEL?.trim() || 'claude-sonnet-5-5'

// 시연용이므로 응답이 늦어지면 기다리지 않고 목업으로 넘어갑니다.
// (프론트도 25초가 지나면 자체 목업으로 넘어가므로 그보다 짧게 잡습니다.)
const TOTAL_DEADLINE_MS = 22_000
const MIN_RETRY_WINDOW_MS = 6_000

// 거절(refusal) 시 서버 측 대체 모델 라우팅을 지원하는 모델
const SERVER_FALLBACK_MODELS = new Set([
  'claude-sonnet-5-5',
  'claude-opus-5-5',
  'claude-opus-5',
  'claude-fable-5-1',
  'claude-fable-5-2',
])
// output_config.effort를 지원하는 모델 계열 (그 밖의 모델로 바꾸면 effort를 보내지 않음)
const SUPPORTS_EFFORT = /^claude-(sonnet-5|opus-5|fable-5|mythos-5|haiku-5|opus-4-[5-8]|sonnet-4-6)/

// SDK 자체 재시도는 끄고(재시도는 아래에서 1회만), 요청마다 timeout을 따로 줍니다.
const client = new Anthropic({ maxRetries: 0 })

// ---------- 요청/응답 스키마 ----------

const RequestSchema = z.object({
  station: z.string().min(1).max(30),
  line: z.number().int().min(1).max(9),
  budget: z.union([z.literal(50000), z.literal(100000), z.literal(150000)]),
  food: z.enum(['한식', '양식', '일식', '중식', '상관없음']),
  mood: z.enum(['조용한', '활기찬', '감성적인', '상관없음']),
})

// 모델 출력 형식 (구조화 출력으로 강제)
const CourseSchema = z.object({
  summary: z.string(),
  totalCost: z.number(),
  totalDurationMin: z.number(),
  stops: z.array(
    z.object({
      time: z.string(),
      name: z.string(),
      category: z.enum(STOP_CATEGORIES),
      description: z.string(),
      cost: z.number(),
      walkMinFromPrev: z.number(),
    }),
  ),
})

// ---------- 프롬프트 ----------

const SYSTEM_PROMPT = `당신은 서울 지하철역 주변 데이트 코스를 짜 주는 큐레이터입니다.
커플이 룰렛으로 뽑은 역 하나와 취향 조건을 받으면, 그 역 주변에서 반나절 동안 즐길 데이트 코스를 만듭니다.

규칙:
- 모든 장소는 해당 역에서 도보 15분 이내여야 합니다. 다른 동네로 이동하는 장소는 넣지 마세요.
- 가능한 한 실제로 존재하는, 잘 알려진 장소(공원, 거리, 미술관, 시장, 유명 가게 등)의 실제 이름을 쓰세요. 실제 가게 이름이 확실하지 않다면 지어내지 말고 "○○동 골목 파스타집"처럼 지역과 종류로 표현하세요.
- 장소는 3~4곳이며, 식사 → 산책/활동 → 카페처럼 자연스러운 순서로 배치합니다.
- cost는 2인 기준 예상 비용(원, 정수)이고, 모든 cost의 합이 예산 이내가 되도록 계산하세요. totalCost는 cost의 합과 같아야 합니다.
- time은 24시간제 "HH:MM" 형식이며, 첫 장소는 12:00 전후에 시작합니다. 각 장소에서 머무는 시간과 이동 시간을 고려해 시간을 배치하세요.
- walkMinFromPrev는 이전 장소에서 걸어서 걸리는 시간(분)입니다. 첫 장소는 역에서부터의 도보 시간입니다.
- totalDurationMin은 첫 장소 도착부터 마지막 장소를 떠날 때까지의 총 소요 시간(분)입니다.
- category는 식사, 카페, 산책, 전시, 쇼핑, 액티비티 중 하나입니다.
- description은 35자 이내의 친근한 존댓말(~해요) 한 줄입니다.
- summary는 "왜 이 코스인가"를 한두 문장으로 설명합니다.
- 반드시 지정된 JSON 형식으로만 응답하고, 다른 텍스트는 포함하지 마세요.`

function budgetText(budget: number): string {
  return budget >= 150000 ? '15만원 이상 (넉넉하게, 최대 30만원 이내)' : `${budget / 10000}만원 이내`
}

function budgetCap(budget: number): number {
  return budget >= 150000 ? 300000 : budget
}

function userPrompt(req: CourseRequest): string {
  return [
    `역: ${stationLabel(req.station)} (${req.line}호선)`,
    `예산(2인): ${budgetText(req.budget)}`,
    `음식 취향: ${req.food}`,
    `분위기: ${req.mood}`,
    '',
    '이 조건으로 데이트 코스를 짜 주세요.',
  ].join('\n')
}

// ---------- 검증 ----------

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

/** 구조화 출력은 형식을 보장하지만, 내용 규칙(장소 수, 예산 등)은 직접 검사합니다. */
function validateCourse(raw: z.infer<typeof CourseSchema>, req: CourseRequest): Course {
  const { stops } = raw
  if (stops.length < 3 || stops.length > 4) throw new Error(`장소 수가 3~4개가 아님 (${stops.length}개)`)
  for (const s of stops) {
    if (!TIME_RE.test(s.time)) throw new Error(`시간 형식 오류: ${s.time}`)
    if (!s.name.trim()) throw new Error('장소명이 비어 있음')
    if (!Number.isFinite(s.cost) || s.cost < 0) throw new Error(`비용 오류: ${s.cost}`)
    if (!Number.isFinite(s.walkMinFromPrev) || s.walkMinFromPrev < 0 || s.walkMinFromPrev > 20) {
      throw new Error(`도보 시간 오류: ${s.walkMinFromPrev}`)
    }
  }
  const cleanStops = stops.map((s) => ({
    ...s,
    cost: Math.round(s.cost),
    walkMinFromPrev: Math.round(s.walkMinFromPrev),
  }))
  // 합계는 모델 값 대신 직접 계산해 화면 숫자가 항상 맞게 합니다.
  const totalCost = cleanStops.reduce((acc, s) => acc + s.cost, 0)
  if (totalCost > budgetCap(req.budget)) throw new Error(`예산 초과: ${totalCost}원`)
  const totalDurationMin = Math.round(raw.totalDurationMin)
  if (!(totalDurationMin > 0 && totalDurationMin < 12 * 60)) throw new Error(`소요 시간 오류: ${raw.totalDurationMin}`)
  if (!raw.summary.trim()) throw new Error('요약이 비어 있음')

  return { summary: raw.summary.trim(), totalCost, totalDurationMin, stops: cleanStops }
}

// ---------- Claude 호출 ----------

async function callClaude(req: CourseRequest, timeoutMs: number): Promise<Course> {
  const useServerFallback = SERVER_FALLBACK_MODELS.has(MODEL)
  const response = await client.beta.messages.parse(
    {
      model: MODEL,
      max_tokens: 16000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt(req) }],
      output_config: {
        format: betaZodOutputFormat(CourseSchema),
        // 시연 중 대기 시간을 줄이기 위해 낮은 effort 사용
        ...(SUPPORTS_EFFORT.test(MODEL) ? { effort: 'low' as const } : {}),
      },
      // 안전 분류기가 요청을 거절하면 서버에서 다른 모델로 자동 재시도
      ...(useServerFallback
        ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
        : {}),
    },
    { timeout: timeoutMs },
  )

  if (response.stop_reason === 'refusal') throw new Error('모델이 요청을 거절함 (refusal)')
  if (response.stop_reason === 'max_tokens') throw new Error('응답이 max_tokens에서 잘림')
  if (!response.parsed_output) throw new Error('JSON 파싱 실패')
  return validateCourse(response.parsed_output, req)
}

function describeError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return '인증 실패 (API 키 확인 필요)'
  if (err instanceof Anthropic.RateLimitError) return '요청 한도 초과 (429)'
  if (err instanceof Anthropic.APIConnectionTimeoutError) return '응답 시간 초과'
  if (err instanceof Anthropic.APIConnectionError) return `네트워크 오류: ${err.message}`
  if (err instanceof Anthropic.APIError) return `API 오류 ${err.status}: ${err.message}`
  return err instanceof Error ? err.message : String(err)
}

async function generateCourse(req: CourseRequest): Promise<CourseResponse> {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    // ant auth login 프로필로도 동작할 수 있으므로 일단 시도하되, 실패하면 바로 목업으로 갑니다.
    console.info('[course] ANTHROPIC_API_KEY 없음 → 저장된 자격 증명으로 시도, 실패 시 목업 사용')
  }

  const startedAt = Date.now()
  const errors: string[] = []

  for (let attempt = 1; attempt <= 2; attempt++) {
    const remaining = TOTAL_DEADLINE_MS - (Date.now() - startedAt)
    if (attempt > 1 && remaining < MIN_RETRY_WINDOW_MS) break
    try {
      const course = await callClaude(req, remaining)
      console.info(`[course] AI 코스 생성 성공 (${stationLabel(req.station)}, ${attempt}회차, ${Date.now() - startedAt}ms)`)
      return { course, source: 'ai' }
    } catch (err) {
      const msg = describeError(err)
      errors.push(`${attempt}회차: ${msg}`)
      console.warn(`[course] AI 호출 실패 (${attempt}회차): ${msg}`)
      // 인증 실패나 자격 증명 없음은 재시도해도 같으므로 바로 폴백
      if (err instanceof Anthropic.AuthenticationError) break
      if (!(err instanceof Anthropic.APIError) && /credential|api key|apiKey|authToken/i.test(msg)) break
    }
  }

  const reason = errors.join(' / ') || '알 수 없는 오류'
  console.warn(`[course] 폴백: 목업 코스 사용 (${stationLabel(req.station)}) — ${reason}`)
  return { course: getMockCourse(req), source: 'mock', reason }
}

// ---------- 서버 ----------

const app = express()
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: MODEL, hasApiKey: Boolean(process.env.ANTHROPIC_API_KEY) })
})

app.post('/api/course', async (req, res) => {
  const parsed = RequestSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: '잘못된 요청', issues: parsed.error.issues })
    return
  }
  const courseReq = parsed.data as CourseRequest
  try {
    res.json(await generateCourse(courseReq))
  } catch (err) {
    // 어떤 경우에도 시연이 멈추지 않도록 마지막 안전망
    console.error('[course] 예상치 못한 오류 → 목업 사용', err)
    res.json({ course: getMockCourse(courseReq), source: 'mock', reason: 'unexpected' } satisfies CourseResponse)
  }
})

app.listen(PORT, () => {
  console.info(`[api] http://localhost:${PORT} (model: ${MODEL}, API 키: ${process.env.ANTHROPIC_API_KEY ? '있음' : '없음 → 목업 폴백'})`)
})
