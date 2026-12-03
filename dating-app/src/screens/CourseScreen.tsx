import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ImageBox, LineBadge } from '../components/ui'
import { CATEGORY_IMAGES } from '../data/images'
import { stationLabel, type LineInfo } from '../data/lines'
import { fetchCourse } from '../lib/api'
import { duration, won } from '../lib/color'
import type { Course, CourseRequest } from '../types'

// 결과가 빨리 와도 "AI가 고민하는" 연출을 위해 최소한 이만큼은 로딩 화면을 보여줌
const MIN_LOADING_MS = 2600

const LOADING_STEPS = ['주변 맛집 찾는 중', '도보 동선 계산 중', '예산 맞춰보는 중', '분위기 맞춰보는 중']

interface Props {
  requestId: number
  request: CourseRequest
  line: LineInfo
  onRestart: () => void
  onHome: () => void
}

export function CourseScreen({ requestId, request, line, onRestart, onHome }: Props) {
  const [course, setCourse] = useState<Course | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let alive = true
    const minDelay = new Promise((r) => setTimeout(r, MIN_LOADING_MS))
    Promise.all([fetchCourse(requestId, request), minDelay]).then(([c]) => {
      if (alive) setCourse(c)
    })
    return () => {
      alive = false
    }
  }, [requestId, request])

  return (
    <div className="flex h-full flex-col">
      <AnimatePresence mode="wait">
        {course ? (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex min-h-0 flex-1 flex-col">
            <CourseResult course={course} line={line} station={request.station} />
            <div className="flex shrink-0 gap-2 border-t border-[#F6DCE5] bg-white/90 px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] backdrop-blur">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setSaved((s) => !s)}
                aria-pressed={saved}
                className={`flex h-[52px] flex-[1.1] items-center justify-center gap-1.5 rounded-[20px] text-[15px] font-bold transition-colors ${
                  saved ? 'bg-rose text-white shadow-pop' : 'bg-rose-soft text-rose'
                }`}
              >
                <motion.span key={String(saved)} initial={{ scale: 0.4 }} animate={{ scale: [1.5, 1] }} transition={{ duration: 0.35 }}>
                  {saved ? '💗' : '🤍'}
                </motion.span>
                {saved ? '저장됨' : '저장'}
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onRestart}
                className="h-[52px] flex-1 rounded-[20px] bg-white text-[15px] font-bold text-ink ring-1 ring-[#F3D5DF]"
              >
                다시 뽑기
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onHome}
                className="h-[52px] flex-1 rounded-[20px] bg-white text-[15px] font-bold text-ink ring-1 ring-[#F3D5DF]"
              >
                홈으로
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="loading" exit={{ opacity: 0 }} className="flex min-h-0 flex-1 flex-col">
            <Loading station={request.station} line={line} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Loading({ station, line }: { station: string; line: LineInfo }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % LOADING_STEPS.length), 900)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-6 pb-6">
      <div className="flex flex-col items-center text-center">
        <motion.div
          animate={{ scale: [1, 1.15, 1], rotate: [0, -6, 6, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[30px] shadow-pop"
        >
          💗
        </motion.div>
        <div className="mt-4 flex items-center gap-1.5">
          <LineBadge line={line} size="sm" />
          <span className="text-[14px] font-bold text-sub">{stationLabel(station)}</span>
        </div>
        <h1 className="mt-2 text-[21px] leading-snug font-extrabold tracking-[-0.03em]">
          AI가 {stationLabel(station)} 주변
          <br />
          데이트 코스를 짜는 중
          <motion.span animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity }}>
            ...
          </motion.span>
        </h1>
        <div className="mt-2 h-6 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={step}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              className="text-[14px] font-semibold text-rose"
            >
              {LOADING_STEPS[step]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-3">
        <div className="h-[118px] animate-pulse rounded-[24px] bg-white/80" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex animate-pulse gap-3 rounded-[24px] bg-white/80 p-4" style={{ animationDelay: `${i * 150}ms` }}>
            <div className="h-14 w-14 shrink-0 rounded-2xl bg-rose-soft/70" />
            <div className="flex flex-1 flex-col gap-2 pt-1">
              <div className="h-3 w-1/3 rounded-full bg-rose-soft/70" />
              <div className="h-4 w-2/3 rounded-full bg-rose-soft/90" />
              <div className="h-3 w-5/6 rounded-full bg-rose-soft/60" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CourseResult({ course, line, station }: { course: Course; line: LineInfo; station: string }) {
  return (
    <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-4 pb-6">
      <div className="flex items-center gap-2">
        <LineBadge line={line} size="sm" />
        <span className="text-[14px] font-bold text-sub">{stationLabel(station)} 데이트 코스</span>
      </div>
      <h1 className="mt-1.5 text-[25px] font-extrabold tracking-[-0.03em]">오늘은 이렇게 놀아요 💕</h1>

      {/* 요약 */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 overflow-hidden rounded-[26px] p-5 text-white shadow-pop"
        style={{ background: 'linear-gradient(135deg, #E25A8B 0%, #D6457A 55%, #EE7F62 100%)' }}
      >
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat label="예상 비용 (2인)" value={won(course.totalCost)} />
          <Stat label="총 소요 시간" value={duration(course.totalDurationMin)} />
          <Stat label="장소" value={`${course.stops.length}곳`} />
        </div>
        <div className="mt-4 rounded-[18px] bg-white/20 p-3.5 backdrop-blur-sm">
          <p className="text-[12px] font-bold text-white/80">💡 왜 이 코스인가요?</p>
          <p className="mt-1 text-[14px] leading-relaxed font-medium">{course.summary}</p>
        </div>
      </motion.section>

      {/* 타임라인 */}
      <ol className="mt-6">
        {course.stops.map((stop, i) => {
          const image = CATEGORY_IMAGES[stop.category] ?? CATEGORY_IMAGES['산책']
          const last = i === course.stops.length - 1
          return (
            <motion.li
              key={`${stop.time}-${stop.name}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.12, type: 'spring', stiffness: 260, damping: 24 }}
              className="relative pb-3 pl-7"
            >
              {/* 세로선 + 점 */}
              <span className={`absolute top-0 left-[7px] w-[2px] bg-rose-soft ${last ? 'h-8' : 'h-full'}`} />
              <span className="absolute top-[26px] left-0 h-4 w-4 rounded-full border-[3px] border-white bg-rose shadow-soft" />

              {/* 이동 시간 */}
              <p className="flex h-7 items-center text-[12px] font-semibold text-sub">
                🚶 {i === 0 ? '역에서' : '이전 장소에서'} 도보 {stop.walkMinFromPrev}분
              </p>

              <article className="flex gap-3 rounded-[24px] bg-white p-4 shadow-card">
                <ImageBox image={image} className="h-14 w-14 shrink-0 rounded-2xl" emojiClassName="text-[26px]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] font-extrabold text-rose">{stop.time}</span>
                    <span className="rounded-full bg-rose-soft/70 px-2 py-0.5 text-[11px] font-bold text-rose">{stop.category}</span>
                  </div>
                  <h3 className="mt-1 text-[16px] leading-snug font-extrabold">{stop.name}</h3>
                  <p className="mt-0.5 text-[13px] leading-snug text-sub">{stop.description}</p>
                  <p className="mt-1.5 text-[13px] font-bold text-ink">{stop.cost > 0 ? `약 ${won(stop.cost)}` : '무료'}</p>
                </div>
              </article>
            </motion.li>
          )
        })}
      </ol>

      <p className="mt-2 text-center text-[11px] leading-relaxed text-[#B29CA8]">
        AI 생성 예시 코스입니다. 영업 여부는 실제 방문 전 확인이 필요해요.
      </p>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold text-white/80">{label}</p>
      <p className="mt-1 text-[16px] font-extrabold tracking-[-0.02em]">{value}</p>
    </div>
  )
}
