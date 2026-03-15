import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/info': 'http://localhost:8000',
      '/download': 'http://localhost:8000',
      '/status': 'http://localhost:8000',
      '/downloads': 'http://localhost:8000',
    }
  }
})