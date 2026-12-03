const STEPS = ['호선', '역', '조건', '코스']

/** 룰렛~코스 화면 상단: 뒤로가기 + 진행 단계 */
export function TopBar({ step, onBack }: { step: number; onBack: () => void }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 px-4">
      <button
        type="button"
        onClick={onBack}
        aria-label="뒤로"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-soft"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <ol className="flex flex-1 items-center justify-center gap-1.5 pr-10">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-1.5">
            <span
              className={`rounded-full px-2.5 py-1 text-[12px] font-bold transition-colors ${
                i === step ? 'bg-rose text-white' : i < step ? 'bg-rose-soft text-rose' : 'bg-white/70 text-[#C2AEB8]'
              }`}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && <span className={`h-[2px] w-3 rounded ${i < step ? 'bg-rose/50' : 'bg-[#F0D3DD]'}`} />}
          </li>
        ))}
      </ol>
    </header>
  )
}
