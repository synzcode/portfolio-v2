import { getStore } from '@netlify/blobs'
import { normalize } from '../../server/address.ts'
import { recordVisit } from '../../server/blob-counter.mjs'

export const config = { path: '/api/bento/visitors' }

export default async function visitors(request, context) {
  const headers = { 'Cache-Control': 'no-store' }
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { ...headers, Allow: 'POST' } })
  }
  const source = request.headers.get('sec-fetch-site')
  if (request.headers.get('x-bento-visit') !== '1' || (source && source !== 'same-origin')) {
    return new Response(null, { status: 403, headers })
  }
  const ip = normalize(context.ip || '')
  if (!ip) return new Response(null, { status: 400, headers })
  try {
    const store = getStore({ name: 'portfolio-visitors', consistency: 'strong' })
    return Response.json(await recordVisit(store, ip), { headers })
  } catch {
    console.error('Visitor check-in unavailable')
    return new Response(null, { status: 503, headers })
  }
}
