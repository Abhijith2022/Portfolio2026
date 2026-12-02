import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Runs /api/contact locally during `npm run dev` using .env (Vercel executes api/contact.js natively)
function localContactApi() {
  return {
    name: 'local-api-contact',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      for (const [k, v] of Object.entries(env)) {
        if (!process.env[k]) process.env[k] = v
      }

      server.middlewares.use('/api/contact', (req, res) => {
        const wrappedRes = Object.assign(res, {
          status(code) {
            res.statusCode = code
            return wrappedRes
          },
          json(payload) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(payload))
            return wrappedRes
          },
        })

        let raw = ''
        req.on('data', (chunk) => {
          raw += chunk
        })
        req.on('end', async () => {
          req.body = raw
          try {
            const { default: handler } = await import('./api/contact.js')
            await handler(req, wrappedRes)
          } catch (err) {
            wrappedRes.status(500).json({ error: err?.message || 'Local API handler failed.' })
          }
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localContactApi()],
  build: {
    chunkSizeWarningLimit: 1200,
  },
})
