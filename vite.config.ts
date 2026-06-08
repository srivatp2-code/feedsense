import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Project site served from https://<user>.github.io/feedsense/
  base: '/feedsense/',
  plugins: [react()],
  server: { port: 5173, host: true },
})
