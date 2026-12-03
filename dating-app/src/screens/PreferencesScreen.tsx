import { useState, type ReactNode } from 'react'
import { TopBar } from '../components/TopBar'
import { Chip, GhostButton, LineBadge, PrimaryButton } from '../components/ui'
import { stationLabel, type LineInfo } from '../data/lines'
import type { Budget, Food, Mood, Preferences } from '../types'

export const DEFAULT_PREFS: Preferences = { budget: 100000, food: '상관없음', mood: '상관없음' }

const BUDGETS: { value: Budget; label: string }[] = [
  { value: 50000, label: '5만원' },
  { value: 100000, label: '10만원' },
  { value: 150000, label: '15만원 이상' },
]
const FOODS: Food[] = ['한식', '양식', '일식', '중식', '상관없음']
const MOODS: Mood[] = ['조용한', '활기찬', '감성적인', '상관없음']

interface Props {
  line: LineInfo
  station: string
  initial: Preferences
  onBack: () => void
  onSubmit: (prefs: Preferences) => void
}

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-[24px] bg-white p-5 shadow-card">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[17px] font-extrabold">{title}</h2>
        {hint && <span className="text-[12px] font-medium text-sub">{hint}</span>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </section>
  )
}

export function PreferencesScreen({ line, station, initial, onBack, onSubmit }: Props) {
  const [prefs, setPrefs] = useState<Preferences>(initial)
  const set = <K extends keyof Preferences>(key: K, value: Preferences[K]) => setPrefs((p) => ({ ...p, [key]: value }))

  return (
    <div className="flex h-full flex-col">
      <TopBar step={2} onBack={onBack} />
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-4">
        <div className="mt-2 flex items-center gap-2">
          <LineBadge line={line} size="sm" />
          <span className="text-[15px] font-bold">{stationLabel(station)}</span>
        </div>
        <h1 className="mt-2 text-[25px] font-extrabold tracking-[-0.03em]">어떤 데이트를 원하세요?</h1>
        <p className="mt-1.5 text-[15px] text-sub">고르지 않아도 괜찮아요. 건너뛰면 기본값으로 추천해드려요.</p>

        <div className="mt-6 flex flex-col gap-3">
          <Group title="💰 예산" hint="2인 기준">
            {BUDGETS.map((b) => (
              <Chip key={b.value} active={prefs.budget === b.value} onClick={() => set('budget', b.value)}>
                {b.label}
              </Chip>
            ))}
          </Group>
          <Group title="🍽️ 음식">
            {FOODS.map((f) => (
              <Chip key={f} active={prefs.food === f} onClick={() => set('food', f)}>
                {f}
              </Chip>
            ))}
          </Group>
          <Group title="✨ 분위기">
            {MOODS.map((m) => (
              <Chip key={m} active={prefs.mood === m} onClick={() => set('mood', m)}>
                {m}
              </Chip>
            ))}
          </Group>
        </div>
      </div>

      <div className="flex shrink-0 gap-2.5 px-5 pt-2 pb-[max(20px,env(safe-area-inset-bottom))]">
        <div className="w-[36%] shrink-0">
          <GhostButton onClick={() => onSubmit(DEFAULT_PREFS)}>건너뛰기</GhostButton>
        </div>
        <div className="min-w-0 flex-1">
          <PrimaryButton onClick={() => onSubmit(prefs)}>코스 추천받기 ✨</PrimaryButton>
        </div>
      </div>
    </div>
  )
}
