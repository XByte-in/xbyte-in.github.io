import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// The site is served from the root of https://xbyte-in.github.io/, so the base path is "/".
export default defineConfig({
  base: '/',
  plugins: [react()],
  // Read by scripts/prerender.mjs, which then deletes it.
  build: { manifest: true },
  test: { environment: 'node' },
})
