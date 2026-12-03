import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import type { CardImage } from '../data/images'
import type { LineInfo } from '../data/lines'

type ButtonProps = HTMLMotionProps<'button'> & { children: ReactNode }

export function PrimaryButton({ className = '', children, ...rest }: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-[22px] bg-rose text-[17px] font-bold text-white shadow-pop transition-colors hover:bg-rose-dark disabled:bg-[#E59AB5] disabled:shadow-none ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

export function GhostButton({ className = '', children, ...rest }: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-[22px] bg-white text-[16px] font-semibold text-ink shadow-soft transition-colors hover:bg-[#FFF6F9] ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

export function Chip({
  active,
  children,
  onClick,
  size = 'md',
}: {
  active?: boolean
  children: ReactNode
  onClick?: () => void
  size?: 'sm' | 'md'
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full font-semibold transition-colors ${
        size === 'sm' ? 'h-9 px-4 text-[14px]' : 'h-11 px-5 text-[15px]'
      } ${active ? 'bg-rose text-white shadow-soft' : 'bg-white text-ink ring-1 ring-[#F3D5DF] hover:bg-[#FFF6F9]'}`}
    >
      {children}
    </motion.button>
  )
}

/** 서울 지하철 스타일의 호선 배지 (원 안에 숫자) */
export function LineBadge({ line, size = 'md' }: { line: LineInfo; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const dims = { sm: 'h-6 w-6 text-[13px]', md: 'h-8 w-8 text-[16px]', lg: 'h-14 w-14 text-[28px]', xl: 'h-24 w-24 text-[48px]' }[size]
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-extrabold text-white ${dims}`}
      style={{ backgroundColor: line.color, boxShadow: `0 6px 16px -6px ${line.color}` }}
    >
      {line.id}
    </span>
  )
}

/** images.ts의 항목을 그리는 컴포넌트: src가 있으면 사진, 없으면 그라데이션 + 이모지 */
export function ImageBox({
  image,
  className = '',
  emojiClassName = 'text-4xl',
}: {
  image: CardImage
  className?: string
  emojiClassName?: string
}) {
  if (image.src) {
    return <img src={image.src} alt="" className={`object-cover ${className}`} />
  }
  return (
    <div className={`flex items-center justify-center ${className}`} style={{ background: image.gradient }}>
      <span className={`drop-shadow-sm ${emojiClassName}`}>{image.emoji}</span>
    </div>
  )
}
