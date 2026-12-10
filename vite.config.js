import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
    proxy: {
      // Forward API + image requests to the Express backend during development.
      '/api': { target: 'http://localhost:4000', changeOrigin: true },
      '/images': { target: 'http://localhost:4000', changeOrigin: true }
    }
  }
})
