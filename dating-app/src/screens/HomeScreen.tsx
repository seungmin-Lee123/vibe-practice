import { motion } from 'framer-motion'
import { useState } from 'react'
import { Chip, ImageBox } from '../components/ui'
import { TabBar } from '../components/TabBar'
import { IMAGES, type CardImage } from '../data/images'
import { LINES } from '../data/lines'

const CATEGORIES = ['전체', '카페', '맛집', '산책', '전시']

const RECOMMENDATIONS: { title: string; place: string; tags: string[]; image: CardImage }[] = [
  { title: '한강 노을 피크닉', place: '여의나루', tags: ['#산책', '#노을'], image: IMAGES.recoHangang },
  { title: '골목 카페 투어', place: '성수', tags: ['#카페', '#감성'], image: IMAGES.recoCafe },
]

export function HomeScreen({ onStart }: { onStart: () => void }) {
  const [category, setCategory] = useState('전체')

  return (
    <>
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-3 pb-6">
        {/* 상단 바 */}
        <header className="flex items-center justify-between">
          <h1 className="flex items-center gap-1 text-[28px] font-black tracking-[-0.04em] text-rose">
            데이루트
            <span className="text-[16px]">♥</span>
          </h1>
          <button
            type="button"
            className="flex h-9 items-center gap-1 rounded-full bg-white px-3.5 text-[14px] font-semibold text-ink shadow-soft"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#D6457A" aria-hidden>
              <path d="M12 22s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12Zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
            </svg>
            서울
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </header>

        {/* 헤드라인 */}
        <section className="mt-6">
          <h2 className="text-[27px] leading-[1.3] font-extrabold tracking-[-0.03em]">
            우리, 오늘
            <br />
            <span className="text-rose">어디 갈까?</span>
          </h2>
          <p className="mt-2 text-[15px] text-sub">함께라서 더 좋은 곳을 발견해보세요.</p>
        </section>

        {/* 검색창 (장식) */}
        <div className="mt-5 flex h-[52px] items-center gap-2.5 rounded-[20px] bg-white px-4 shadow-soft">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B79AA8" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            readOnly
            placeholder="지역, 장소, 분위기를 검색해보세요"
            className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-[#BFA8B4]"
          />
        </div>

        {/* 카테고리 칩 (장식) */}
        <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
          {CATEGORIES.map((c) => (
            <Chip key={c} size="sm" active={c === category} onClick={() => setCategory(c)}>
              {c}
            </Chip>
          ))}
        </div>

        {/* 메인 CTA: 지역 랜덤 뽑기 */}
        <motion.button
          type="button"
          onClick={onStart}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.1 }}
          className="relative mt-6 block w-full overflow-hidden rounded-[28px] p-6 text-left text-white shadow-pop"
          style={{ background: IMAGES.randomCta.src ? undefined : IMAGES.randomCta.gradient }}
        >
          {IMAGES.randomCta.src && <img src={IMAGES.randomCta.src} alt="" className="absolute inset-0 h-full w-full object-cover" />}

          {/* 장식: 천천히 도는 미니 룰렛 */}
          <motion.svg
            viewBox="-50 -50 100 100"
            className="absolute -right-10 -bottom-12 h-48 w-48 opacity-90"
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            aria-hidden
          >
            <circle r="49" fill="rgba(255,255,255,0.25)" />
            {LINES.map((line, i) => {
              const a0 = (i * 40 * Math.PI) / 180
              const a1 = ((i + 1) * 40 * Math.PI) / 180
              return (
                <path
                  key={line.id}
                  d={`M0 0 L${44 * Math.sin(a0)} ${-44 * Math.cos(a0)} A44 44 0 0 1 ${44 * Math.sin(a1)} ${-44 * Math.cos(a1)} Z`}
                  fill={line.color}
                  stroke="#fff"
                  strokeWidth="1.2"
                />
              )
            })}
            <circle r="11" fill="#fff" />
          </motion.svg>

          <div className="relative">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/25 px-3 py-1 text-[12px] font-bold backdrop-blur-sm">
              ✨ 오늘의 데이트 룰렛
            </span>
            <p className="mt-4 text-[26px] leading-tight font-black tracking-[-0.03em] drop-shadow-sm">
              🎲 지역 랜덤 뽑기
            </p>
            <p className="mt-1.5 text-[15px] font-medium text-white/90">어디 갈지, 룰렛이 정해드려요</p>
            <span className="mt-6 inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-bold text-rose shadow-md">
              룰렛 돌리러 가기
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </div>
        </motion.button>

        {/* 추천 섹션 (장식) */}
        <section className="mt-8">
          <div className="flex items-end justify-between">
            <h3 className="text-[19px] font-extrabold tracking-[-0.02em]">이런 데이트는 어때요?</h3>
            <span className="text-[13px] font-semibold text-sub">더보기</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {RECOMMENDATIONS.map((r) => (
              <article key={r.title} className="overflow-hidden rounded-[24px] bg-white shadow-card">
                <div className="relative">
                  <ImageBox image={r.image} className="h-28 w-full" emojiClassName="text-5xl" />
                  <span className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-[15px] text-rose">
                    ♡
                  </span>
                </div>
                <div className="p-3.5">
                  <p className="text-[12px] font-semibold text-sub">📍 {r.place}</p>
                  <p className="mt-0.5 text-[15px] font-bold">{r.title}</p>
                  <p className="mt-1.5 flex gap-1.5 text-[12px] font-semibold text-rose">
                    {r.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
      <TabBar />
    </>
  )
}
