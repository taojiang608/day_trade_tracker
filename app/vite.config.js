import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import https from 'node:https'

function yahooProxyPlugin() {
  return {
    name: 'yahoo-proxy',
    configureServer(server) {
      server.middlewares.use('/api/yahoo', (req, res) => {
        const options = {
          hostname: 'query2.finance.yahoo.com',
          path: req.url,
          method: 'GET',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'application/json',
          },
          rejectUnauthorized: false, // bypass corporate TLS inspection proxy
        }

        const proxyReq = https.request(options, (proxyRes) => {
          res.writeHead(proxyRes.statusCode, {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          })
          proxyRes.pipe(res)
        })

        proxyReq.on('error', (err) => {
          console.error('Yahoo proxy error:', err.message)
          res.writeHead(502, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: err.message }))
        })

        proxyReq.end()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), yahooProxyPlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
})
