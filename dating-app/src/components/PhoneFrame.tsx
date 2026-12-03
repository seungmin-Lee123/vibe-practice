import type { ReactNode } from 'react'

/**
 * 모바일: 화면 전체(최대 430px)를 사용
 * 데스크톱(640px 이상): 가운데에 폰 프레임으로 표시
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full items-center justify-center sm:p-6">
      <div className="relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-blush sm:h-[min(880px,calc(100dvh-48px))] sm:rounded-[52px] sm:border-[10px] sm:border-[#2B1F26] sm:shadow-[0_50px_100px_-30px_rgba(90,30,60,0.55)]">
        <StatusBar />
        {children}
      </div>
    </div>
  )
}

/** 데스크톱 프레임에서만 보이는 가짜 상태 표시줄 */
function StatusBar() {
  return (
    <div className="relative hidden h-9 shrink-0 items-center justify-between px-7 pt-1 text-[13px] font-semibold text-ink sm:flex">
      <span>9:41</span>
      <div className="absolute top-2 left-1/2 h-[22px] w-[96px] -translate-x-1/2 rounded-full bg-[#2B1F26]" />
      <div className="flex items-center gap-1.5">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden>
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
        <svg width="24" height="11" viewBox="0 0 24 11" fill="none" aria-hidden>
          <rect x="0.5" y="0.5" width="20" height="10" rx="3" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="15" height="7" rx="1.6" fill="currentColor" />
          <rect x="21.5" y="3.5" width="1.5" height="4" rx="0.7" fill="currentColor" opacity="0.4" />
        </svg>
      </div>
    </div>
  )
}
