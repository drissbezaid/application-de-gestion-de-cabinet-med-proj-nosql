import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  // Les appels /api/* partent vers le serveur Express
  server: { proxy: { '/api': 'http://localhost:5000' } },
})
