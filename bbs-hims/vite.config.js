import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    /* Calls to /api go to the Express backend (bbs-hims-api), so pages can use fetch('/api/...') */
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})