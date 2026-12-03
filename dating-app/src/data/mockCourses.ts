import type { Course, CourseRequest, Food, Stop } from '../types'
import { stationLabel } from './lines'

/**
 * AI 호출이 불가능할 때(API 키 없음, 네트워크 오류, 응답 검증 실패 등) 쓰는 목업 코스.
 * 서버와 프론트 양쪽에서 사용되어 어떤 상황에서도 시연이 멈추지 않게 합니다.
 * 비용은 2인 기준(원)입니다.
 */
const MOCK_COURSES: Record<string, Course> = {
  홍대입구: {
    summary:
      '연남동 골목에서 여유롭게 식사하고, 경의선숲길을 걷다가 홍대 특유의 감성 전시와 디저트로 마무리하는 코스예요.',
    totalCost: 70000,
    totalDurationMin: 270,
    stops: [
      { time: '12:00', name: '연남동 골목 파스타', category: '식사', description: '숲길 옆 아늑한 골목 레스토랑에서 시작해요', cost: 42000, walkMinFromPrev: 5 },
      { time: '13:20', name: '경의선숲길 (연트럴파크)', category: '산책', description: '잔디길을 따라 손잡고 천천히 걸어요', cost: 0, walkMinFromPrev: 2 },
      { time: '14:20', name: 'KT&G 상상마당 홍대', category: '전시', description: '인디 감성 전시와 디자인 소품을 구경해요', cost: 10000, walkMinFromPrev: 12 },
      { time: '15:30', name: '홍대 걷고싶은거리 디저트 카페', category: '카페', description: '달콤한 케이크로 오늘 데이트를 마무리해요', cost: 18000, walkMinFromPrev: 6 },
    ],
  },
  성수: {
    summary:
      '요즘 가장 핫한 연무장길에서 브런치와 팝업 구경을 즐기고, 서울숲의 초록으로 쉬어가는 트렌디한 코스예요.',
    totalCost: 69000,
    totalDurationMin: 280,
    stops: [
      { time: '12:00', name: '연무장길 브런치 레스토랑', category: '식사', description: '공장을 개조한 공간에서 여유로운 브런치', cost: 38000, walkMinFromPrev: 6 },
      { time: '13:20', name: '성수 연무장길 팝업스토어', category: '쇼핑', description: '매주 바뀌는 팝업과 편집숍을 함께 구경해요', cost: 15000, walkMinFromPrev: 3 },
      { time: '14:40', name: '서울숲', category: '산책', description: '꽃사슴과 은행나무길이 있는 도심 속 숲', cost: 0, walkMinFromPrev: 14 },
      { time: '16:00', name: '성수동 카페거리', category: '카페', description: '루프탑 카페에서 오늘 찍은 사진 구경하기', cost: 16000, walkMinFromPrev: 10 },
    ],
  },
  강남: {
    summary:
      '맛있는 한식으로 든든하게 시작해서 서점 데이트와 보드게임으로 웃음 가득한 오후를 보내는 활기찬 코스예요.',
    totalCost: 94000,
    totalDurationMin: 270,
    stops: [
      { time: '12:00', name: '강남역 먹자골목 한식당', category: '식사', description: '정갈한 한상차림으로 든든하게 시작해요', cost: 36000, walkMinFromPrev: 4 },
      { time: '13:20', name: '교보문고 강남점', category: '쇼핑', description: '서로에게 어울리는 책 한 권씩 골라주기', cost: 25000, walkMinFromPrev: 7 },
      { time: '14:30', name: '강남역 보드게임카페', category: '액티비티', description: '지는 사람이 디저트 사기 내기 한 판!', cost: 16000, walkMinFromPrev: 5 },
      { time: '16:00', name: '강남대로 루프탑 카페', category: '카페', description: '도시 풍경을 내려다보며 쉬어가요', cost: 17000, walkMinFromPrev: 6 },
    ],
  },
  안국: {
    summary:
      '한옥 골목의 고즈넉함과 현대미술을 함께 즐기는 코스예요. 조용히 이야기 나누기 좋은 장소로만 골랐어요.',
    totalCost: 67000,
    totalDurationMin: 290,
    stops: [
      { time: '12:00', name: '북촌 한옥 한정식', category: '식사', description: '한옥 마루에 앉아 즐기는 정갈한 한 끼', cost: 45000, walkMinFromPrev: 8 },
      { time: '13:20', name: '북촌한옥마을', category: '산책', description: '기와 지붕 너머 서울 풍경이 보이는 골목길', cost: 0, walkMinFromPrev: 7 },
      { time: '14:30', name: '국립현대미술관 서울관', category: '전시', description: '탁 트인 마당과 감각적인 현대미술 전시', cost: 4000, walkMinFromPrev: 10 },
      { time: '16:10', name: '삼청동 한옥 카페', category: '카페', description: '창밖 돌담길을 보며 따뜻한 차 한 잔', cost: 18000, walkMinFromPrev: 6 },
    ],
  },
  이태원: {
    summary:
      '세계 각국의 음식으로 이국적인 분위기를 즐기고, 경리단길과 미술관을 거닐며 감성을 채우는 코스예요.',
    totalCost: 88000,
    totalDurationMin: 280,
    stops: [
      { time: '12:00', name: '이태원 세계음식거리', category: '식사', description: '오늘은 어느 나라 음식? 골라 먹는 재미', cost: 46000, walkMinFromPrev: 3 },
      { time: '13:20', name: '경리단길', category: '산책', description: '아기자기한 가게가 이어지는 언덕길 산책', cost: 0, walkMinFromPrev: 12 },
      { time: '14:30', name: '리움미술관', category: '전시', description: '건축 자체가 작품인 미술관에서 전시 관람', cost: 24000, walkMinFromPrev: 10 },
      { time: '16:00', name: '이태원 앤틱가구거리 카페', category: '카페', description: '빈티지 가구에 둘러싸인 아늑한 카페', cost: 18000, walkMinFromPrev: 10 },
    ],
  },
  잠실: {
    summary:
      '롯데월드몰에서 맛있는 식사와 전시를 즐기고, 석촌호수를 한 바퀴 걸은 뒤 송리단길 카페로 마무리하는 코스예요.',
    totalCost: 96000,
    totalDurationMin: 280,
    stops: [
      { time: '12:00', name: '롯데월드몰 레스토랑', category: '식사', description: '날씨 걱정 없이 즐기는 실내 맛집 탐방', cost: 48000, walkMinFromPrev: 5 },
      { time: '13:20', name: '롯데뮤지엄', category: '전시', description: '타워 안에서 만나는 트렌디한 기획 전시', cost: 30000, walkMinFromPrev: 5 },
      { time: '14:40', name: '석촌호수', category: '산책', description: '호수 둘레길을 따라 걷는 대표 데이트 코스', cost: 0, walkMinFromPrev: 8 },
      { time: '15:40', name: '송리단길 디저트 카페', category: '카페', description: '골목 속 감성 카페에서 달콤한 휴식', cost: 18000, walkMinFromPrev: 10 },
    ],
  },
  여의도: {
    summary:
      '더현대 서울에서 식사와 구경을 즐기고, 한강공원에서 따릉이를 타며 바람 쐬는 여유로운 코스예요.',
    totalCost: 77000,
    totalDurationMin: 270,
    stops: [
      { time: '12:00', name: '더현대 서울 식당가', category: '식사', description: '다양한 맛집이 모인 식당가에서 골라 먹어요', cost: 40000, walkMinFromPrev: 7 },
      { time: '13:20', name: '더현대 서울 사운즈 포레스트', category: '쇼핑', description: '실내 정원과 팝업스토어를 함께 구경해요', cost: 15000, walkMinFromPrev: 1 },
      { time: '14:40', name: '여의도한강공원', category: '산책', description: '따릉이 타고 한강 바람 맞으며 달려요', cost: 4000, walkMinFromPrev: 12 },
      { time: '16:00', name: '여의도 IFC몰 카페', category: '카페', description: '시원한 음료로 오늘 하루 마무리', cost: 18000, walkMinFromPrev: 10 },
    ],
  },
  혜화: {
    summary:
      '대학로의 활기 속에서 소극장 연극을 보고, 낙산공원과 이화동 골목을 걸으며 노을까지 즐기는 코스예요.',
    totalCost: 100000,
    totalDurationMin: 300,
    stops: [
      { time: '12:00', name: '대학로 골목 이탈리안', category: '식사', description: '연극 보기 전 가볍게 즐기는 파스타', cost: 34000, walkMinFromPrev: 4 },
      { time: '13:30', name: '대학로 소극장 연극', category: '액티비티', description: '배우와 눈이 마주치는 가까운 무대', cost: 50000, walkMinFromPrev: 3 },
      { time: '15:30', name: '낙산공원', category: '산책', description: '성곽길을 따라 서울 풍경을 내려다봐요', cost: 0, walkMinFromPrev: 15 },
      { time: '16:20', name: '이화동 벽화마을 카페', category: '카페', description: '알록달록 골목 속 작은 카페에서 쉬어가요', cost: 16000, walkMinFromPrev: 5 },
    ],
  },
}

const FOOD_WORD: Record<Food, string> = {
  한식: '한식당',
  양식: '파스타',
  일식: '초밥집',
  중식: '중식당',
  상관없음: '동네 맛집',
}

/** 목업에 없는 역을 위한 범용 코스 */
function genericCourse(station: string, food: Food): Course {
  const label = stationLabel(station)
  const stops: Stop[] = [
    { time: '12:00', name: `${label} 골목 ${FOOD_WORD[food]}`, category: '식사', description: '동네 사람들이 아끼는 숨은 맛집에서 시작해요', cost: 40000, walkMinFromPrev: 5 },
    { time: '13:20', name: `${label} 주변 산책길`, category: '산책', description: '소화도 시킬 겸 동네 골목을 천천히 걸어요', cost: 0, walkMinFromPrev: 8 },
    { time: '14:20', name: `${label} 소품숍 골목`, category: '쇼핑', description: '서로에게 작은 선물 하나씩 골라주기', cost: 15000, walkMinFromPrev: 6 },
    { time: '15:20', name: `${label} 감성 카페`, category: '카페', description: '창가 자리에 앉아 오늘 이야기를 나눠요', cost: 16000, walkMinFromPrev: 5 },
  ]
  return {
    summary: `${label} 근처에서 맛있게 먹고, 천천히 걷고, 카페에서 마무리하는 부담 없는 코스예요.`,
    totalCost: 71000,
    totalDurationMin: 240,
    stops,
  }
}

/** 예산을 넘으면 비용을 비율대로 줄여 예산 안에 맞춤 (1,000원 단위) */
function fitBudget(course: Course, budget: number): Course {
  const sum = course.stops.reduce((acc, s) => acc + s.cost, 0)
  if (budget >= 150000 || sum <= budget) return { ...course, totalCost: sum }
  const factor = (budget * 0.95) / sum
  const stops = course.stops.map((s) => ({ ...s, cost: Math.floor((s.cost * factor) / 1000) * 1000 }))
  return { ...course, stops, totalCost: stops.reduce((acc, s) => acc + s.cost, 0) }
}

export function getMockCourse(req: CourseRequest): Course {
  const base = MOCK_COURSES[req.station] ?? genericCourse(req.station, req.food)
  // 원본이 바뀌지 않도록 복사
  const copy: Course = { ...base, stops: base.stops.map((s) => ({ ...s })) }
  return fitBudget(copy, req.budget)
}
