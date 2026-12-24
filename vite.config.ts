import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Use relative asset paths so the static bundle works on both GitHub Pages subpaths (/study-tracker/) and root domains
  base: './',
  plugins: [react()],
})
