import { defineConfig, type Plugin, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { ServerResponse } from 'node:http'

/**
 * Serves the files in `api/` the way Vercel does, so `npm run dev` exercises
 * the real handlers instead of a mock. Vite's SSR module loader compiles the
 * TypeScript and hot-reloads it on save; the shim below adds the few helpers
 * Vercel layers on top of Node's req/res (`req.body`, `res.status().json()`)
 * that the handlers are written against.
 */
function vercelApiDev(): Plugin {
  return {
    name: 'vercel-api-dev',
    configureServer(server) {
      const middleware: Connect.NextHandleFunction = async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (!url.pathname.startsWith('/api/')) return next()

        const name = url.pathname.slice('/api/'.length)
        // Underscore-prefixed files are shared helpers, not routes — same
        // convention Vercel uses.
        if (!/^[a-z0-9-]+$/.test(name)) {
          res.statusCode = 404
          return res.end('Not found')
        }

        try {
          const mod = await server.ssrLoadModule(`/api/${name}.ts`)
          await mod.default(await shimRequest(req, url), shimResponse(res))
        } catch (err) {
          if (err instanceof Error && err.message.includes('Failed to load url')) {
            res.statusCode = 404
            return res.end('Not found')
          }
          server.ssrFixStacktrace(err as Error)
          console.error(err)
          res.statusCode = 500
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ error: (err as Error).message }))
        }
      }
      server.middlewares.use(middleware)
    },
  }
}

async function shimRequest(req: Connect.IncomingMessage, url: URL) {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk as Buffer)
  const raw = Buffer.concat(chunks).toString('utf8')
  const query = Object.fromEntries(url.searchParams)
  let body: unknown = undefined
  if (raw.length > 0) {
    try {
      body = JSON.parse(raw)
    } catch {
      body = raw
    }
  }
  return Object.assign(req, { body, query, cookies: {} })
}

function shimResponse(res: ServerResponse) {
  return Object.assign(res, {
    status(code: number) {
      res.statusCode = code
      return this
    },
    json(payload: unknown) {
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify(payload))
      return this
    },
    send(payload: string) {
      res.end(payload)
      return this
    },
  })
}

export default defineConfig({
  plugins: [react(), tailwindcss(), vercelApiDev()],
})
