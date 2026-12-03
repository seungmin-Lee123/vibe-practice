import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // .env의 API_PORT를 읽어 백엔드 프록시 대상을 맞춤 (VITE_ 접두사가 없으므로 브라우저에는 노출되지 않음)
  const env = loadEnv(mode, process.cwd(), '')
  const apiPort = Number(env.API_PORT || 8787)

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // 같은 와이파이의 폰으로도 시연할 수 있게 LAN에 노출
      host: true,
      proxy: {
        '/api': `http://localhost:${apiPort}`,
      },
    },
  }
})
