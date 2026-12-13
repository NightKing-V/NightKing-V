import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const difyApiUrl = (env.DIFY_API_URL || 'https://api.dify.ai/v1').replace(/\/$/, '')
  const difyApiKey = env.DIFY_API_KEY || ''

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/chat': {
          target: difyApiUrl,
          changeOrigin: true,
          rewrite: () => '/chat-messages',
          headers: difyApiKey ? { Authorization: `Bearer ${difyApiKey}` } : {},
        },
      },
    },
  }
})
