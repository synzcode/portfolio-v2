import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite'
import { visitorEndpoint } from './server/visitors.ts'

function routes(server: ViteDevServer | PreviewServer, mode: 'dev' | 'hosted') {
  const endpoint = visitorEndpoint(mode)
  server.middlewares.use('/api/bento/visitors', endpoint.handler)
  server.httpServer?.once('close', endpoint.close)
  server.middlewares.use((req, res, next) => {
    if (req.url?.split('?')[0] === '/v2') {
      res.writeHead(308, { Location: req.url.replace('/v2', '/v2/') }).end()
      return
    }
    next()
  })
}

export default defineConfig({
  appType: 'mpa',
  plugins: [
    react(),
    {
      name: 'portfolio-routes',
      configurePreviewServer(server) {
        routes(server, 'hosted')
      },
      configureServer(server) {
        routes(server, 'dev')
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        v2: resolve(import.meta.dirname, 'v2/index.html'),
      },
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\/build\/three\.core\.js/ },
            { name: 'three-renderer', test: /three\/build\/three\.module\.js/ },
          ],
        },
      },
    },
  },
})
