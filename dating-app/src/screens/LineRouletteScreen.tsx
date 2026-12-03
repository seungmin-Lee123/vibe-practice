import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import { Confetti } from '../components/Confetti'
import { Roulette, type RouletteHandle, type RouletteItem } from '../components/Roulette'
import { TopBar } from '../components/TopBar'
import { GhostButton, LineBadge, PrimaryButton } from '../components/ui'
import { LINES, type LineInfo } from '../data/lines'
import { readableText } from '../lib/color'
import { demoLineIndex } from '../lib/demo'

export function LineRouletteScreen({ onBack, onNext }: { onBack: () => void; onNext: (line: LineInfo) => void }) {
  const wheel = useRef<RouletteHandle>(null)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<number | null>(null)
  const [confetti, setConfetti] = useState(0)

  const items: RouletteItem[] = useMemo(
    () => LINES.map((l) => ({ label: l.name, color: l.color, textColor: readableText(l.color) })),
    [],
  )
  const line = result !== null ? LINES[result] : null

  const spin = () => {
    setResult(null)
    wheel.current?.spin()
  }

  return (
    <div className="relative flex h-full flex-col">
      <TopBar step={0} onBack={onBack} />
      <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto px-5 pb-6">
        <div className="mt-2 text-center">
          <h1 className="text-[25px] font-extrabold tracking-[-0.03em]">먼저 호선을 뽑아볼까요?</h1>
          <p className="mt-1.5 text-[15px] text-sub">룰렛이 오늘 탈 지하철 호선을 정해드려요</p>
        </div>

        <div className="mt-9">
          <Roulette
            ref={wheel}
            items={items}
            maxFontSize={13}
            forcedIndex={demoLineIndex}
            highlightIndex={result}
            onSpinStart={() => setSpinning(true)}
            onResult={(i) => {
              setSpinning(false)
              setResult(i)
              setConfetti((k) => k + 1)
            }}
            center={line ? <LineBadge line={line} size="md" /> : undefined}
          />
        </div>

        <div className="mt-auto pt-8">
          <AnimatePresence mode="wait" initial={false}>
            {line ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex flex-col items-center"
              >
                <motion.div
                  initial={{ scale: 0.4, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 14 }}
                  className="flex items-center gap-3 rounded-full bg-white py-2 pr-6 pl-2 shadow-card"
                >
                  <LineBadge line={line} size="lg" />
                  <span className="text-[26px] font-black tracking-[-0.03em]" style={{ color: line.color === '#BDB092' ? '#8C7F5C' : line.color }}>
                    {line.name} 당첨!
                  </span>
                </motion.div>
                <div className="mt-6 flex w-full flex-col gap-2.5">
                  <PrimaryButton onClick={() => onNext(line)}>역 뽑으러 가기 →</PrimaryButton>
                  <GhostButton onClick={spin}>🔄 다시 뽑기</GhostButton>
                </div>
              </motion.div>
            ) : (
              <motion.div key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <PrimaryButton onClick={spin} disabled={spinning}>
                  {spinning ? '두근두근… 🎲' : '돌리기'}
                </PrimaryButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <Confetti fireKey={confetti} colors={line ? [line.color, '#D6457A', '#F5A3C0', '#FFD166', '#FFB38A'] : undefined} />
    </div>
  )
}
