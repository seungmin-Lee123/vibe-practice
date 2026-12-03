import { AnimatePresence, motion } from 'framer-motion'
import { useState, type ReactNode } from 'react'
import { PhoneFrame } from './components/PhoneFrame'
import type { LineInfo } from './data/lines'
import { CourseScreen } from './screens/CourseScreen'
import { HomeScreen } from './screens/HomeScreen'
import { LineRouletteScreen } from './screens/LineRouletteScreen'
import { PreferencesScreen } from './screens/PreferencesScreen'
import { DEFAULT_PREFS } from './data/defaults'
import { StationRouletteScreen } from './screens/StationRouletteScreen'
import type { CourseRequest, Preferences } from './types'

/**
 * 화면 흐름: 홈 → 호선 룰렛 → 역 룰렛 → 조건 선택 → AI 코스 추천
 * 시연용이므로 라우터 없이 단계 상태 하나로 관리합니다.
 */
type Step = 'home' | 'line' | 'station' | 'prefs' | 'course'
const ORDER: Step[] = ['home', 'line', 'station', 'prefs', 'course']

export default function App() {
  const [step, setStep] = useState<Step>('home')
  const [direction, setDirection] = useState(1)
  const [line, setLine] = useState<LineInfo | null>(null)
  const [station, setStation] = useState<string | null>(null)
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS)
  const [course, setCourse] = useState<{ id: number; request: CourseRequest } | null>(null)

  const go = (next: Step) => {
    setDirection(ORDER.indexOf(next) >= ORDER.indexOf(step) ? 1 : -1)
    setStep(next)
  }

  let screen: ReactNode = null
  if (step === 'home') {
    screen = <HomeScreen onStart={() => go('line')} />
  } else if (step === 'line') {
    screen = (
      <LineRouletteScreen
        onBack={() => go('home')}
        onNext={(l) => {
          setLine(l)
          go('station')
        }}
      />
    )
  } else if (step === 'station' && line) {
    screen = (
      <StationRouletteScreen
        line={line}
        onBack={() => go('line')}
        onNext={(s) => {
          setStation(s)
          go('prefs')
        }}
      />
    )
  } else if (step === 'prefs' && line && station) {
    screen = (
      <PreferencesScreen
        line={line}
        station={station}
        initial={prefs}
        onBack={() => go('station')}
        onSubmit={(p) => {
          setPrefs(p)
          setCourse((prev) => ({ id: (prev?.id ?? 0) + 1, request: { station, line: line.id, ...p } }))
          go('course')
        }}
      />
    )
  } else if (step === 'course' && line && course) {
    screen = (
      <CourseScreen
        requestId={course.id}
        request={course.request}
        line={line}
        onRestart={() => go('line')}
        onHome={() => go('home')}
      />
    )
  } else {
    // 상태가 어긋난 경우(이론상 없음) 홈으로
    screen = <HomeScreen onStart={() => go('line')} />
  }

  return (
    <PhoneFrame>
      <div className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: 28 * direction }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 * direction }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="absolute inset-0 flex flex-col"
          >
            {screen}
          </motion.div>
        </AnimatePresence>
      </div>
    </PhoneFrame>
  )
}
