import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/* global process */
export default defineConfig(({ command }) => ({
  // Use /Abhipray/ for GitHub project pages.
  // Use / when deploying to a custom domain.
  base: command === 'build'
    ? (process.env.GITHUB_PAGES === 'true' ? '/Abhipray/' : '/')
    : '/',

  plugins: [
    react(),
    tailwindcss(),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
}))
