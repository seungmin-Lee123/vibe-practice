import type { StopCategory } from '../types'

/**
 * 앱에서 쓰는 모든 카드 이미지를 이곳에서 관리합니다.
 *
 * 지금은 외부 이미지 없이 그라데이션 + 이모지로 표시합니다.
 * 실제 사진으로 바꾸려면:
 *   1) 사진을 public/images/ 폴더에 넣고
 *   2) 해당 항목의 src에 경로를 적으면 됩니다. 예) src: '/images/hangang.jpg'
 * src가 있으면 사진이, 없으면 그라데이션 + 이모지가 표시됩니다.
 */
export interface CardImage {
  src?: string
  gradient: string
  emoji: string
}

export const IMAGES: Record<'randomCta' | 'recoHangang' | 'recoCafe', CardImage> = {
  // 홈 - 지역 랜덤 뽑기 CTA 배경
  randomCta: {
    gradient: 'linear-gradient(135deg, #E25A8B 0%, #D6457A 45%, #F08A5D 100%)',
    emoji: '🎲',
  },
  // 홈 - "이런 데이트는 어때요?" 카드
  recoHangang: {
    gradient: 'linear-gradient(160deg, #FFB199 0%, #FF8FA3 55%, #C86BFA 100%)',
    emoji: '🌇',
  },
  recoCafe: {
    gradient: 'linear-gradient(160deg, #FFE0C2 0%, #FFB4A2 50%, #F2789F 100%)',
    emoji: '☕️',
  },
}

// 코스 카드의 카테고리별 썸네일
export const CATEGORY_IMAGES: Record<StopCategory, CardImage> = {
  식사: { gradient: 'linear-gradient(135deg, #FFB38A, #FF7E7E)', emoji: '🍝' },
  카페: { gradient: 'linear-gradient(135deg, #FFD6A5, #F7A1B5)', emoji: '☕️' },
  산책: { gradient: 'linear-gradient(135deg, #B8F2C9, #8FD3C1)', emoji: '🌿' },
  전시: { gradient: 'linear-gradient(135deg, #D7C6FF, #F3A6D0)', emoji: '🖼️' },
  쇼핑: { gradient: 'linear-gradient(135deg, #FFC8DD, #FFAFCC)', emoji: '🛍️' },
  액티비티: { gradient: 'linear-gradient(135deg, #A0E7FF, #B9B4FF)', emoji: '🎳' },
}
