import dotenv from 'dotenv'

// .env 로드: 값이 채워진 항목은 시스템 환경변수보다 우선하고,
// 비어 있는 항목(예: ANTHROPIC_API_KEY=)은 기존 환경변수를 그대로 둡니다.
const { parsed } = dotenv.config({ quiet: true })
for (const [key, value] of Object.entries(parsed ?? {})) {
  if (value.trim()) process.env[key] = value.trim()
  else if (process.env[key] === '') delete process.env[key]
}
