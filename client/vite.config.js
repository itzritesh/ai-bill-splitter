import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 7054,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5069',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5069',
        changeOrigin: true,
      }
    }
  }
})
