import { createHmac, randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { liveWindow, normalize } from './address.ts'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export function clientAddress(req: IncomingMessage, trustedProxy?: string) {
  const peer = normalize(req.socket.remoteAddress ?? '')
  if (peer && trustedProxy && peer === normalize(trustedProxy)) {
    // Only an explicitly configured proxy may supply this single, overwritten header.
    const supplied = req.headers['x-real-ip']
    return typeof supplied === 'string' ? normalize(supplied) : null
  }
  return peer
}

export function counters(filename: string) {
  const db = new DatabaseSync(filename, { timeout: 3000 })
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY, secret BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS visitors (token BLOB PRIMARY KEY, last_seen INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS last_visit ON visitors(last_seen);
  `)
  db.prepare('INSERT OR IGNORE INTO settings VALUES(1, ?)').run(randomBytes(32))
  const key = db.prepare('SELECT secret FROM settings WHERE id=1').get()!.secret as Uint8Array
  const record = db.prepare(`INSERT INTO visitors VALUES (?, ?)
    ON CONFLICT(token) DO UPDATE SET last_seen=max(last_seen,excluded.last_seen)`)
  const stats = db.prepare(`SELECT (SELECT COUNT(*) FROM visitors) AS total,
    (SELECT COUNT(*) FROM visitors WHERE last_seen > ?) AS live`)
  return {
    visit(address: string, now = Date.now()) {
      record.run(createHmac('sha256', key).update(address).digest(), now)
      return stats.get(now - liveWindow)
    },
    close: () => db.close(),
  }
}

export function visitorEndpoint(environment: 'dev' | 'hosted') {
  let store: ReturnType<typeof counters> | undefined
  const handler = (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json')
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      res.writeHead(405).end('{}')
      return
    }
    if (
      req.headers['x-bento-visit'] !== '1' ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    ) {
      res.writeHead(403).end('{}')
      return
    }
    const ip = clientAddress(req, process.env.BENTO_TRUSTED_PROXY)
    if (!ip) {
      res.writeHead(400).end('{}')
      return
    }
    try {
      if (!store) {
        // Keep the key and the database out of Vite's served directory.
        const dir = process.env.BENTO_DATA_DIR || join(homedir(), '.synz-bento')
        mkdirSync(dir, { recursive: true, mode: 0o700 })
        store = counters(join(dir, environment + '.sqlite'))
      }
      res.end(JSON.stringify(store.visit(ip)))
    } catch {
      console.error('Bento visitor database unavailable. Check the data directory and permissions.')
      res.writeHead(503).end('{}')
    }
  }
  return { handler, close: () => store?.close() }
}
