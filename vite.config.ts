import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Same-origin proxy: avoids CORS preflight caused by the X-Params header.
      '/eia': {
        target: 'https://api.eia.gov',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/eia/, ''),
      },
    },
  },
})
