import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

// GitHub Pages serves the project from /last-frame/. Set BASE_PATH=/ when moving to a custom domain.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/last-frame/',
  plugins: [react(), svgr()],
})
