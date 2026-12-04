import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Relative base so the built site works from any path, e.g. GitHub Pages'
// https://<user>.github.io/revelation-study/
export default defineConfig({
  base: './',
  plugins: [react()],
})
