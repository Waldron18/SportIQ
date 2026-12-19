import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
  },
  build: {
    // vendor-firebase (Firestore + Auth SDKs) is ~560 kB minified on its own and cannot be split further.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks: cached across deploys and shared by the lazy route chunks.
        codeSplitting: {
          groups: [
            // Storage is excluded so its lazy import (utils/imageUpload.ts) stays a separate chunk.
            { name: 'vendor-firebase', test: /node_modules[\\/]@?firebase[\\/](?!storage)/, priority: 30 },
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 20 },
            { name: 'vendor-ui', test: /node_modules[\\/](lucide-react|qrcode\.react|canvas-confetti)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
})
