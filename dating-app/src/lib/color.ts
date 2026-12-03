function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
}

/** amount > 0 이면 흰색 쪽으로, < 0 이면 검정 쪽으로 섞음 (-1 ~ 1) */
export function shade(hex: string, amount: number): string {
  const rgb = hexToRgb(hex)
  const target = amount >= 0 ? 255 : 0
  const t = Math.abs(amount)
  return rgbToHex(rgb.map((v) => v + (target - v) * t) as [number, number, number])
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** 배경색 위에서 잘 읽히는 글자색 */
export function readableText(bg: string): string {
  return luminance(bg) > 0.42 ? '#3A2A33' : '#FFFFFF'
}

/** 같은 호선 색을 명도 차이로 n칸에 나눠 칠하기 (이웃한 칸끼리 겹치지 않게) */
export function lineShades(base: string, n: number): string[] {
  const light = luminance(base) > 0.4
  // 밝은 색(9호선 등)은 더 어둡게, 진한 색은 더 밝게 변주
  const steps = light ? [0, -0.14, -0.26] : [0, 0.2, -0.16]
  const cycle = n % 3 === 1 ? 2 : 3
  return Array.from({ length: n }, (_, i) => shade(base, steps[i % cycle]))
}

/** 원 단위 금액 → "42,000원" */
export function won(n: number): string {
  return `${n.toLocaleString('ko-KR')}원`
}

/** 분 → "4시간 30분" */
export function duration(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h === 0) return `${m}분`
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`
}
