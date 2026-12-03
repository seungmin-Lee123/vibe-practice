import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import { Confetti } from '../components/Confetti'
import { Roulette, type RouletteHandle, type RouletteItem } from '../components/Roulette'
import { TopBar } from '../components/TopBar'
import { GhostButton, LineBadge, PrimaryButton } from '../components/ui'
import { stationLabel, type LineInfo } from '../data/lines'
import { STATIONS_BY_LINE } from '../data/stations'
import { lineShades, readableText } from '../lib/color'
import { demoStationIndex } from '../lib/demo'

interface Props {
  line: LineInfo
  onBack: () => void
  onNext: (station: string) => void
}

export function StationRouletteScreen({ line, onBack, onNext }: Props) {
  const wheel = useRef<RouletteHandle>(null)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<number | null>(null)
  const [showFinal, setShowFinal] = useState(false)
  const [confetti, setConfetti] = useState(0)

  const stations = STATIONS_BY_LINE[line.id]
  const items: RouletteItem[] = useMemo(() => {
    const colors = lineShades(line.color, stations.length)
    return stations.map((s, i) => ({ label: s, color: colors[i], textColor: readableText(colors[i]) }))
  }, [line.color, stations])

  const station = result !== null ? stations[result] : null
  const confettiColors = [line.color, '#D6457A', '#F5A3C0', '#FFD166', '#FFB38A']

  const spin = () => {
    setShowFinal(false)
    setResult(null)
    // 결과 화면이 닫히는 애니메이션 후 회전
    setTimeout(() => wheel.current?.spin(), showFinal ? 250 : 0)
  }

  return (
    <div className="relative flex h-full flex-col">
      <TopBar step={1} onBack={onBack} />
      <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto px-5 pb-6">
        <div className="mt-2 text-center">
          <div className="flex items-center justify-center gap-2">
            <LineBadge line={line} size="sm" />
            <span className="text-[14px] font-bold text-sub">{line.name} 당첨</span>
          </div>
          <h1 className="mt-2 text-[25px] font-extrabold tracking-[-0.03em]">{line.name}에서 역을 뽑아볼까요?</h1>
          <p className="mt-1.5 text-[15px] text-sub">데이트하기 좋은 역만 골라 담았어요</p>
        </div>

        <div className="mt-8">
          <Roulette
            ref={wheel}
            items={items}
            maxFontSize={12}
            forcedIndex={demoStationIndex(line.id)}
            highlightIndex={result}
            onSpinStart={() => setSpinning(true)}
            onResult={(i) => {
              setSpinning(false)
              setResult(i)
              // 포인터가 멈춘 칸을 잠깐 보여준 뒤 결과 화면
              setTimeout(() => {
                setShowFinal(true)
                setConfetti((k) => k + 1)
              }, 550)
            }}
            center={<LineBadge line={line} size="md" />}
          />
        </div>

        <div className="mt-auto pt-8">
          <PrimaryButton onClick={spin} disabled={spinning || result !== null}>
            {spinning ? '두근두근… 🎲' : result !== null ? `${stationLabel(stations[result])}!` : '돌리기'}
          </PrimaryButton>
        </div>
      </div>

      {/* 최종 결과 화면 */}
      <AnimatePresence>
        {showFinal && station && (
          <motion.div
            key="final"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col bg-blush/95 px-5 pt-6 pb-6 backdrop-blur-md"
          >
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-[18px] font-bold text-sub"
              >
                오늘의 목적지는
              </motion.p>

              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.15 }}
                className="relative mt-5 w-full overflow-hidden rounded-[32px] bg-white px-6 pt-8 pb-7 shadow-pop"
              >
                <div className="absolute inset-x-0 top-0 h-2" style={{ backgroundColor: line.color }} />
                <div className="flex items-center justify-center gap-2">
                  <LineBadge line={line} size="md" />
                  <span className="text-[16px] font-bold" style={{ color: line.color === '#BDB092' ? '#8C7F5C' : line.color }}>
                    {line.name}
                  </span>
                </div>
                <p className="mt-4 text-[clamp(40px,13vw,54px)] leading-[1.05] font-black tracking-[-0.05em] break-keep text-ink">
                  {stationLabel(station)}
                  <span className="text-rose">!</span>
                </p>
                <p className="mt-4 text-[14px] font-medium text-sub">룰렛이 골라준 오늘의 데이트 장소예요 💗</p>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="flex flex-col gap-2.5"
            >
              <PrimaryButton onClick={() => onNext(station)}>✨ 이 역으로 코스 추천받기</PrimaryButton>
              <GhostButton onClick={spin}>🔄 다시 뽑기</GhostButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Confetti fireKey={confetti} colors={confettiColors} />
    </div>
  )
}
