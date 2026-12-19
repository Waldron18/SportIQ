import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Indexable routes for sitemap.xml (keep in sync with App.jsx and the Tools/Features slug lists).
const SITEMAP_ROUTES = [
  '/', '/features', '/tools', '/about', '/contact', '/privacy', '/terms',
  ...['knockout', 'groups', 'draws', 'scheduler', 'share'].map((s) => `/features/${s}`),
  ...['coin-toss', 'picker-wheel', 'team-generator', 'budget-calculator'].map((s) => `/tools/${s}`),
]

// Emits robots.txt + sitemap.xml and fills absolute URLs in index.html from VITE_SITE_URL.
function seoPlugin(siteUrl) {
  return {
    name: 'sportiq-seo',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', 'Disallow: /tournament', 'Disallow: /t/', 'Disallow: /create', 'Disallow: /signin']
      if (siteUrl) {
        robots.push(`Sitemap: ${siteUrl}/sitemap.xml`)
        const today = new Date().toISOString().slice(0, 10)
        const urls = SITEMAP_ROUTES.map((r) => `  <url><loc>${siteUrl}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod></url>`).join('\n')
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` })
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') + '\n' })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  if (command === 'build' && mode === 'production' && (!env.VITE_APP_URL || /localhost|127\.0\.0\.1/.test(env.VITE_APP_URL))) {
    console.warn(
      `\n[sportiq] VITE_APP_URL is ${env.VITE_APP_URL ? `"${env.VITE_APP_URL}"` : 'not set'}: ` +
        'organizer links in this production build will point at localhost. Set it to the deployed app_page URL.\n'
    )
  }

  const siteUrl = (env.VITE_SITE_URL || '').replace(/\/$/, '')
  if (command === 'build' && mode === 'production' && !siteUrl) {
    console.warn('[sportiq] VITE_SITE_URL is not set: sitemap.xml is skipped and og:image URLs are relative.\n')
  }

  return {
    plugins: [react(), seoPlugin(siteUrl)],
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
