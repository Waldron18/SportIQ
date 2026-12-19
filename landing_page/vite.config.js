import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  if (command === 'build' && mode === 'production' && (!env.VITE_APP_URL || /localhost|127\.0\.0\.1/.test(env.VITE_APP_URL))) {
    console.warn(
      `\n[sportiq] VITE_APP_URL is ${env.VITE_APP_URL ? `"${env.VITE_APP_URL}"` : 'not set'}: ` +
        'organizer links in this production build will point at localhost. Set it to the deployed app_page URL.\n'
    )
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
    },
    build: {
      // vendor-firebase is loaded asynchronously (see context/AuthContext.jsx) and cannot be split further.
      chunkSizeWarningLimit: 650,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'vendor-firebase', test: /node_modules[\\/]@?firebase[\\/]/, priority: 30 },
              { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|cookie|set-cookie-parser)[\\/]/, priority: 20 },
            ],
          },
        },
      },
    },
  }
})
