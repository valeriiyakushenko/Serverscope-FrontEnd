import { defineConfig, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'

// Design draft only: made-up answer of a route the API does not have yet. Never part of the build
const sampleData = {
  name: 'sample-data',
  configureServer(server: ViteDevServer) {
    server.middlewares.use('/api/games/fast-growing', (_req, res) => {
      res.setHeader('Content-Type', 'application/json')
      res.end(readFileSync('sample/fast-growing.json'))
    })
  }
}

export default defineConfig({
  plugins: [react(), sampleData],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }, 
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/_variables.scss" as *;`
      }
    }
  },
  resolve: {
    alias: {
      '@': '/src'
    }
  }
})
