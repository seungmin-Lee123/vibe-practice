import './env'
import express from 'express'
import { getMockCourse } from '../src/data/mockCourses'
import type { CourseRequest, CourseResponse } from '../src/types'
import { AI_ENABLED, MODEL, RequestSchema, generateCourse } from './course'

const PORT = Number(process.env.API_PORT ?? 8787)

const app = express()
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: MODEL, aiEnabled: AI_ENABLED, hasApiKey: Boolean(process.env.ANTHROPIC_API_KEY) })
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
  const ai = AI_ENABLED
    ? `AI 켜짐 (model: ${MODEL}, API 키: ${process.env.ANTHROPIC_API_KEY ? '있음' : '없음 → 목업 폴백'})`
    : 'AI 꺼짐 (AI_MODE=off → 항상 목업, 요금 0원)'
  console.info(`[api] http://localhost:${PORT} · ${ai}`)
})
