import { getMockCourse } from '../data/mockCourses'
import type { Course, CourseRequest, CourseResponse } from '../types'
import { DEMO_COURSE, DEMO_MODE } from './demo'

/** npm run build:pages로 만든 정적 배포판인지 (.env.pages의 VITE_STATIC) */
const STATIC_BUILD = import.meta.env.VITE_STATIC === 'true'

// 서버가 22초 안에 응답(또는 서버 측 폴백)하므로, 그보다 조금 길게 기다립니다.
const CLIENT_TIMEOUT_MS = 25_000

function looksLikeCourse(c: unknown): c is Course {
  const course = c as Course
  return (
    !!course &&
    typeof course.summary === 'string' &&
    typeof course.totalCost === 'number' &&
    typeof course.totalDurationMin === 'number' &&
    Array.isArray(course.stops) &&
    course.stops.length > 0
  )
}

async function requestCourse(req: CourseRequest): Promise<Course> {
  if (DEMO_MODE) {
    // 시연 모드: 서버/AI를 부르지 않고 미리 만들어 둔 코스를 사용 (요금 0원, 오프라인에서도 동작)
    console.info('[사이] 시연 모드: 미리 생성해 둔 AI 코스를 사용합니다. (API 호출 없음)')
    return { ...DEMO_COURSE, stops: DEMO_COURSE.stops.map((s) => ({ ...s })) }
  }

  if (STATIC_BUILD) {
    // 정적 배포(GitHub Pages)에는 백엔드가 없으므로 목업 코스를 바로 사용
    console.info('[사이] 정적 배포판: 백엔드 없이 목업 코스를 사용합니다.')
    return getMockCourse(req)
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS)
  try {
    const res = await fetch('/api/course', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as CourseResponse
    if (!looksLikeCourse(data.course)) throw new Error('응답 형식이 올바르지 않음')
    if (data.source === 'mock') {
      console.info('[사이] AI 대신 목업 코스를 사용했어요 (서버 폴백):', data.reason)
    } else {
      console.info('[사이] AI가 생성한 코스입니다.')
    }
    return data.course
  } catch (err) {
    // 서버가 꺼져 있거나 응답이 너무 늦어도 시연은 계속되어야 하므로 프론트에서 목업을 사용
    console.warn('[사이] 코스 API 호출 실패 → 프론트 목업 코스 사용:', err)
    return getMockCourse(req)
  } finally {
    clearTimeout(timer)
  }
}

// 같은 요청이 두 번 나가지 않도록 (React StrictMode의 이중 실행 대비) 진행 중인 요청을 재사용
const inflight = new Map<number, Promise<Course>>()

export function fetchCourse(requestId: number, req: CourseRequest): Promise<Course> {
  let p = inflight.get(requestId)
  if (!p) {
    p = requestCourse(req)
    inflight.set(requestId, p)
  }
  return p
}
