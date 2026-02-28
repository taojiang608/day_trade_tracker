import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function yahooProxyPlugin() {
  return {
    name: 'yahoo-proxy',
    configureServer(server) {
      server.middlewares.use('/api/yahoo', async (req, res) => {
        const url = `https://query2.finance.yahoo.com${req.url}`
        try {
          const response = await fetch(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
          })
          const data = await response.text()
          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Access-Control-Allow-Origin', '*')
          res.statusCode = response.status
          res.end(data)
        } catch (err) {
          res.statusCode = 502
          res.end(JSON.stringify({ error: err.message }))
        }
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
