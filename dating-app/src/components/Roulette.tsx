import { animate, motion, useAnimationControls, useMotionValue, useMotionValueEvent } from 'framer-motion'
import { useImperativeHandle, useRef, type ReactNode, type Ref } from 'react'

export interface RouletteItem {
  label: string
  color: string
  textColor: string
}

export interface RouletteHandle {
  /** 룰렛을 돌립니다. 이미 돌고 있으면 무시합니다. */
  spin: () => void
}

interface RouletteProps {
  items: RouletteItem[]
  /** 멈췄을 때 포인터가 가리키는 칸의 인덱스 */
  onResult: (index: number) => void
  onSpinStart?: () => void
  /** 결과 칸을 강조(나머지는 흐리게) */
  highlightIndex?: number | null
  /** 가운데 원에 표시할 내용 */
  center?: ReactNode
  /** 칸 글자 최대 크기 (SVG 단위) */
  maxFontSize?: number
  spinDurationSec?: number
  /** 지정하면 랜덤 대신 항상 이 칸에 멈춤 (시연 모드용). null/undefined면 진짜 랜덤 */
  forcedIndex?: number | null
  ref?: Ref<RouletteHandle>
}

const R = 88 // 원판 반지름 (viewBox -100 ~ 100)
const HUB_R = 24 // 가운데 원 반지름

function point(r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180
  return [r * Math.sin(rad), -r * Math.cos(rad)]
}

function slicePath(startDeg: number, endDeg: number): string {
  const [x0, y0] = point(R, startDeg)
  const [x1, y1] = point(R, endDeg)
  const largeArc = endDeg - startDeg > 180 ? 1 : 0
  return `M0 0 L${x0.toFixed(3)} ${y0.toFixed(3)} A${R} ${R} 0 ${largeArc} 1 ${x1.toFixed(3)} ${y1.toFixed(3)} Z`
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m
}

/** Math.random보다 고른 암호학적 난수 [0, 1) */
function random(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32
}

/**
 * 호선/역 공용 원형 룰렛.
 * 결과 칸을 먼저 무작위로 고른 뒤, 그 칸에서 멈추도록 회전 각도를 계산해 감속 애니메이션합니다.
 */
export function Roulette({
  items,
  onResult,
  onSpinStart,
  highlightIndex = null,
  center,
  maxFontSize = 12,
  spinDurationSec = 4.2,
  forcedIndex = null,
  ref,
}: RouletteProps) {
  const n = items.length
  const seg = 360 / n
  const rotation = useMotionValue(0)
  const spinning = useRef(false)
  const pointer = useAnimationControls()
  const lastTick = useRef(0)

  // 최신 콜백을 참조 (애니메이션 도중 props가 바뀌어도 안전)
  const callbacks = useRef({ onResult, onSpinStart })
  callbacks.current = { onResult, onSpinStart }

  // 칸 경계가 포인터를 지날 때마다 포인터가 살짝 튕기는 효과
  useMotionValueEvent(rotation, 'change', (v) => {
    const tick = Math.floor(v / seg)
    if (tick !== lastTick.current) {
      lastTick.current = tick
      pointer.start({ rotate: [-16, 0], transition: { duration: 0.16, ease: 'easeOut' } })
    }
  })

  useImperativeHandle(ref, () => ({
    spin() {
      if (spinning.current) return
      spinning.current = true
      callbacks.current.onSpinStart?.()

      const index =
        forcedIndex !== null && forcedIndex >= 0 && forcedIndex < n ? forcedIndex : Math.floor(random() * n)
      // 칸 안에서 정중앙이 아닌 곳에 멈춰야 자연스러움 (경계 근처는 피함)
      const jitter = (random() - 0.5) * seg * 0.7
      const targetMod = mod(-((index + 0.5) * seg + jitter), 360)
      const current = rotation.get()
      const delta = mod(targetMod - mod(current, 360), 360)
      const fullTurns = 5 + Math.floor(random() * 2)
      const target = current + fullTurns * 360 + delta

      animate(rotation, target, {
        duration: spinDurationSec,
        ease: [0.12, 0.75, 0.2, 1], // 빠르게 출발해 천천히 감속
        onComplete: () => {
          spinning.current = false
          callbacks.current.onResult(index)
        },
      })
    },
  }))

  const longest = Math.max(...items.map((it) => it.label.length))
  const labelR = (R + HUB_R) / 2 + 2
  // 가장 긴 이름이 칸 안에 들어가도록 글자 크기 결정
  const fontSize = Math.min(maxFontSize, (R - HUB_R - 8) / (longest * 0.98))

  return (
    <div className="relative mx-auto aspect-square w-[82%] max-w-[340px]">
      {/* 바깥 테두리 + 전구 장식 */}
      <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full drop-shadow-[0_18px_30px_rgba(214,69,122,0.35)]" aria-hidden>
        <circle r="98" fill="#FFFFFF" />
        <circle r="98" fill="none" stroke="#F7C9D8" strokeWidth="1.5" />
        {Array.from({ length: 24 }, (_, i) => {
          const [x, y] = point(94, i * 15)
          return <circle key={i} cx={x} cy={y} r="1.9" fill={i % 2 ? '#F5A3C0' : '#D6457A'} />
        })}
      </svg>

      {/* 회전하는 원판 */}
      <motion.div className="absolute inset-[5%]" style={{ rotate: rotation }}>
        <svg viewBox="-100 -100 200 200" className="h-full w-full" role="img" aria-label="룰렛">
          <g transform={`scale(${100 / R})`}>
            {items.map((item, i) => {
              const dim = highlightIndex !== null && highlightIndex !== i
              return (
                <path
                  key={`${item.label}-${i}`}
                  d={slicePath(i * seg, (i + 1) * seg)}
                  fill={item.color}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  style={{ opacity: dim ? 0.35 : 1, transition: 'opacity 0.4s' }}
                />
              )
            })}
            {items.map((item, i) => {
              const mid = (i + 0.5) * seg
              const [x, y] = point(labelR, mid)
              // 오른쪽 절반은 바깥쪽으로, 왼쪽 절반은 안쪽으로 읽히게 해서 글자가 뒤집히지 않게
              const angle = mid <= 180 ? mid - 90 : mid + 90
              const dim = highlightIndex !== null && highlightIndex !== i
              return (
                <text
                  key={`t-${item.label}-${i}`}
                  x={x}
                  y={y}
                  transform={`rotate(${angle} ${x} ${y})`}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={item.textColor}
                  fontSize={fontSize}
                  fontWeight={800}
                  style={{ opacity: dim ? 0.45 : 1, transition: 'opacity 0.4s', letterSpacing: '-0.02em' }}
                >
                  {item.label}
                </text>
              )
            })}
          </g>
        </svg>
      </motion.div>

      {/* 가운데 원 (회전하지 않음) */}
      <div className="absolute top-1/2 left-1/2 flex h-[25%] w-[25%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-rose shadow-[0_6px_18px_-4px_rgba(122,40,75,0.35)] ring-4 ring-rose-soft">
        {center ?? <span className="text-[15px] font-black tracking-tight">데이루트</span>}
      </div>

      {/* 위쪽 고정 포인터 */}
      <motion.div
        animate={pointer}
        className="absolute -top-[5%] left-1/2 z-10 -ml-[18px] origin-[50%_30%]"
        aria-hidden
      >
        <svg width="36" height="46" viewBox="0 0 36 46">
          <defs>
            <filter id="pin-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#7A284B" floodOpacity="0.35" />
            </filter>
          </defs>
          <path d="M18 44 L5 18 A14 14 0 1 1 31 18 Z" fill="#D6457A" stroke="#fff" strokeWidth="3" strokeLinejoin="round" filter="url(#pin-shadow)" />
          <circle cx="18" cy="15" r="5" fill="#fff" />
        </svg>
      </motion.div>
    </div>
  )
}
