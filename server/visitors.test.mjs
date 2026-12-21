import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { counters, clientAddress } from './visitors.ts'
import { normalize } from './address.ts'

import { getStore } from '@netlify/blobs'
import { BlobsServer } from '@netlify/blobs/server'
import { recordVisit } from './blob-counter.mjs'

test('repeat visits update the live window and persist one total per IP', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'bento-test-'))
  const file = join(dir, 'test.sqlite')
  let store = counters(file)
  t.after(() => {
    store.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const hit = (ip, time) => ({ ...store.visit(normalize(ip), time) })
  assert.deepEqual(hit('192.0.2.1', 0), { total: 1, live: 1 })
  assert.deepEqual(hit('::ffff:c000:201', 10_000), { total: 1, live: 1 })
  assert.deepEqual(hit('2001:db8::1', 65_000), { total: 2, live: 2 })
  store.close()
  store = counters(file)
  assert.deepEqual(hit('2001:DB8:0::1', 70_000), { total: 2, live: 1 })
  assert.deepEqual(hit('192.0.2.1', 71_000), { total: 2, live: 2 })
})
test('only trust a configured peer and a single valid client address', () => {
  const req = {
    socket: { remoteAddress: '::ffff:192.0.2.1' },
    headers: { 'x-forwarded-for': '192.0.2.99', 'x-real-ip': '192.0.2.2' },
  }
  assert.equal(clientAddress(req), '192.0.2.1')
  assert.equal(clientAddress(req, '192.0.2.4'), '192.0.2.1')
  assert.equal(clientAddress(req, '192.0.2.1'), '192.0.2.2')
  req.headers['x-real-ip'] = '192.0.2.2, 192.0.2.3'
  assert.equal(clientAddress(req, '192.0.2.1'), null)
})

test('Netlify check-ins survive a retry and only return aggregate counts', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'bento-blobs-'))
  const server = new BlobsServer({ directory: dir, token: 'test' })
  const { port } = await server.start()
  t.after(async () => {
    await server.stop()
    rmSync(dir, { recursive: true, force: true })
  })
  const store = getStore({
    name: 'portfolio-visitors',
    apiURL: 'http://127.0.0.1:' + port,
    siteID: 'local',
    token: 'test',
    consistency: 'strong',
  })
  const hit = (address, now) => recordVisit(store, address, now)
  assert.deepEqual(await hit('192.0.2.1', 1000), { total: 1, live: 1 })
  assert.deepEqual(await hit('192.0.2.1', 5000), { total: 1, live: 1 })
  let racing = true
  const conflict = {
    getWithMetadata: store.getWithMetadata.bind(store),
    async setJSON(...args) {
      if (racing) {
        racing = false
        await hit('192.0.2.2', 9000)
      }
      return store.setJSON(...args)
    },
  }
  assert.deepEqual(await recordVisit(conflict, '192.0.2.3', 10000), { total: 3, live: 3 })
  assert.deepEqual(await hit('192.0.2.1', 69000), { total: 3, live: 2 })
  assert.doesNotMatch(await store.get('counter'), /192\.0\.2\./)
})
