import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createStudyHandler } from './api/study.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['CLOUDFLARE_', 'VITE_SUPABASE_'])
  const handler = createStudyHandler(env)
  return {
    plugins: [react(), {
      name: 'conceptlab-study-api',
      configureServer(server) {
        server.middlewares.use('/api/study', handler)
      },
      configurePreviewServer(server) {
        server.middlewares.use('/api/study', handler)
      },
    }],
  }
})
