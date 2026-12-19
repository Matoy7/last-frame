import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

// The admin screens. They reuse the site's own components, so the preview is the real design.
export default defineConfig({
  root: __dirname,
  base: '/',
  plugins: [react(), svgr()],
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 2000 },
  server: { proxy: { '/api': 'http://localhost:8787' } },
})
