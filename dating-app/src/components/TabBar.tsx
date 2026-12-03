const TABS = [
  {
    key: 'home',
    label: '홈',
    icon: (
      <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.5Z" />
    ),
  },
  {
    key: 'map',
    label: '지도',
    icon: (
      <>
        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
        <circle cx="12" cy="10" r="2.4" />
      </>
    ),
  },
  {
    key: 'saved',
    label: '저장',
    icon: (
      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" />
    ),
  },
  {
    key: 'my',
    label: '마이',
    icon: (
      <>
        <circle cx="12" cy="8.5" r="3.8" />
        <path d="M4.5 20c.8-3.8 3.9-6 7.5-6s6.7 2.2 7.5 6" />
      </>
    ),
  },
] as const

/** 하단 탭바 (홈만 활성, 나머지는 시연용 장식) */
export function TabBar() {
  return (
    <nav className="shrink-0 border-t border-[#F6DCE5] bg-white/95 px-4 pt-2 pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur">
      <ul className="flex items-center justify-around">
        {TABS.map((tab) => {
          const active = tab.key === 'home'
          return (
            <li key={tab.key}>
              <button
                type="button"
                className={`flex w-16 flex-col items-center gap-1 py-1 text-[11px] font-semibold ${
                  active ? 'text-rose' : 'text-[#BBA7B1]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill={active ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  {tab.icon}
                </svg>
                {tab.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
