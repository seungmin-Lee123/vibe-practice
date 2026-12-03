import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'

const DEFAULT_COLORS = ['#D6457A', '#F5A3C0', '#FFB38A', '#FFD166', '#FF8FA3', '#C86BFA']

interface Piece {
  id: number
  x: number
  peak: number
  fall: number
  rotate: number
  delay: number
  duration: number
  color: string
  shape: 'rect' | 'circle' | 'heart'
  size: number
}

function makePieces(count: number, colors: string[]): Piece[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 380,
    peak: -(80 + Math.random() * 200),
    fall: 380 + Math.random() * 280,
    rotate: (Math.random() - 0.5) * 900,
    delay: Math.random() * 0.15,
    duration: 1.8 + Math.random() * 1.0,
    color: colors[i % colors.length],
    shape: i % 7 === 0 ? 'heart' : i % 3 === 0 ? 'circle' : 'rect',
    size: 6 + Math.random() * 6,
  }))
}

/**
 * 짧은 축하 효과. fireKey가 바뀔 때마다 한 번 터집니다 (0이면 아무것도 안 함).
 * 부모 요소(relative) 안에서 화면 위에 겹쳐 그려집니다.
 */
export function Confetti({ fireKey, colors = DEFAULT_COLORS }: { fireKey: number; colors?: string[] }) {
  const [visibleKey, setVisibleKey] = useState(0)
  const colorKey = colors.join(',')
  const pieces = useMemo(() => makePieces(70, colors), [fireKey, colorKey])

  useEffect(() => {
    if (!fireKey) return
    setVisibleKey(fireKey)
    const t = setTimeout(() => setVisibleKey(0), 3200)
    return () => clearTimeout(t)
  }, [fireKey])

  if (!visibleKey) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden" aria-hidden key={visibleKey}>
      <div className="absolute top-[34%] left-1/2">
        {pieces.map((p) => (
          <motion.span
            key={p.id}
            className="absolute block"
            style={{
              width: p.shape === 'heart' ? undefined : p.size,
              height: p.shape === 'heart' ? undefined : p.shape === 'rect' ? p.size * 1.5 : p.size,
              backgroundColor: p.shape === 'heart' ? undefined : p.color,
              borderRadius: p.shape === 'circle' ? '9999px' : p.shape === 'rect' ? 2 : undefined,
              color: p.color,
              fontSize: p.size * 2,
              lineHeight: 1,
            }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
            animate={{
              x: [0, p.x * 0.8, p.x],
              y: [0, p.peak, p.fall],
              rotate: p.rotate,
              opacity: [1, 1, 0],
              scale: 1,
            }}
            transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut', times: [0, 0.3, 1] }}
          >
            {p.shape === 'heart' ? '♥' : null}
          </motion.span>
        ))}
      </div>
    </div>
  )
}
