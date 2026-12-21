import { createHmac, randomBytes } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { liveWindow } from './address.ts'

// One private site-wide record keeps the ID key and the last-seen times together.
// Conditional writes prevent concurrent check-ins from overwriting each other.
export async function recordVisit(store, address, now = Date.now()) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const previous = await store.getWithMetadata('counter', { type: 'json' })
    const state = previous?.data ?? { secret: randomBytes(32).toString('hex'), seen: {} }
    const token = createHmac('sha256', state.secret).update(address).digest('hex')
    const last = state.seen[token] ?? 0
    if (last < now) {
      state.seen[token] = now
      const condition = previous ? { onlyIfMatch: previous.etag } : { onlyIfNew: true }
      const result = await store.setJSON('counter', state, condition)
      if (!result.modified) {
        await delay(25 * (attempt + 1))
        continue
      }
    }
    const times = Object.values(state.seen)
    return { total: times.length, live: times.filter((t) => t > now - liveWindow).length }
  }
  throw new Error('Concurrent updates prevented a visitor check-in')
}
