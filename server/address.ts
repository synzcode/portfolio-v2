import { isIP, SocketAddress } from 'node:net'

export const liveWindow = 60_000

export function normalize(address: string) {
  if (isIP(address) === 4) return address
  if (isIP(address) !== 6) return null
  const canonical = new SocketAddress({ address, family: 'ipv6' }).address
  return canonical.replace(/^::ffff:(?=\d+\.)/, '')
}
