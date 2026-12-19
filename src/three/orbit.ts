import { MathUtils } from 'three'
import { angle, type Layout } from './layout'

const { clamp, smoothstep } = MathUtils
const idleDelay = 5
const secondsPerTurn = 72

export function createOrbit() {
  let idle = 0
  let yaw = 0
  let framing = 0
  let returning: { from: number; framing: number; elapsed: number } | null = null
  function wake() {
    idle = 0
  }
  function clear() {
    wake()
    yaw = framing = 0
    returning = null
  }
  return {
    wake,
    clear,
    get framing() {
      return framing
    },
    reset() {
      wake()
      returning = { from: yaw, framing, elapsed: 0 }
    },
    advance(dt: number, running: boolean, motion: boolean) {
      if (returning) {
        returning.elapsed += dt
        const remaining = 1 - smoothstep(returning.elapsed, 0, 0.95)
        yaw = returning.from * remaining
        framing = returning.framing * remaining
        if (!motion || !remaining) clear()
      } else if (running && motion) {
        idle += dt
        const speed = smoothstep(idle, idleDelay, idleDelay + 1.25)
        yaw += (dt * speed * 2 * Math.PI) / secondsPerTurn
        // Do not shift labels back to their starting positions every lap.
        framing = Math.max(framing, smoothstep(Math.abs(yaw), 0, 0.34))
        if (yaw > Math.PI) yaw -= 2 * Math.PI
      } else wake()
      return yaw
    },
  }
}

// Fit the five packages at their current bearing, including the perspective
// enlargement on the near side. A tall phone needs more room at quarter turns.
export function orbitDistance(world: Layout, w: number, h: number, yaw: number, tilt: number) {
  const cos = Math.cos(tilt),
    sin = Math.sin(tilt)
  const c = Math.cos(angle - yaw),
    s = Math.sin(angle - yaw)
  const halfWidth = w / 2 - (world.portrait ? 10 : Math.min(94, w * 0.07))
  let distance = world.distance
  for (const p of world.packages) {
    const x = p.center.x * c - p.center.y * s
    const y = p.center.x * s + p.center.y * c
    const radius = Math.hypot(p.width, p.height) / 2
    const projectedY = y * cos + (p.top - 10) * sin
    const fit = Math.max(
      (Math.abs(x) + radius) / halfWidth,
      (Math.abs(projectedY) + radius * cos) / (h * (projectedY > 0 ? 0.345 : 0.395)),
    )
    distance = Math.max(distance, world.focal * fit - y * sin + (p.top - 10) * cos)
  }
  return distance
}

// Keep the text outside the processors. On a phone the tags need a taller
// ellipse than the foreshortened board, particularly at quarter turns.
export function placeTag(
  link: HTMLButtonElement,
  size: ResizeObserverSize,
  x: number,
  y: number,
  radius: number,
  rise: number,
  w: number,
  h: number,
  tilt: number,
  mix: number,
) {
  const halfW = size.inlineSize / 2,
    halfH = size.blockSize / 2
  const portrait = w / h < 0.94
  const dx = x - w / 2,
    dy = y - h * (portrait ? 0.489 : 0.46)
  const len = Math.max(1, Math.hypot(dx, dy))
  const margin = clamp(h * 0.1, 50, 92)
  let tx = x + (dx / len) * (radius + halfW + 12)
  let ty = y + (dy / len) * (rise + halfH + 16)
  if (portrait) {
    const vertical = dy / Math.cos(tilt)
    const distance = Math.max(1, Math.hypot(dx, vertical))
    tx = w / 2 + (dx / distance) * w * 0.61
    const height = Math.min(0.36 * h, Math.max(0.33 * h, Math.abs(vertical) + rise + halfH + 16))
    ty = h / 2 + (vertical / distance) * height
  }
  const offsetX = (clamp(tx, halfW + 8, w - halfW - 8) - x) * mix
  const offsetY = (clamp(ty, margin + halfH, h - margin - halfH) - y) * mix
  link.style.setProperty('--label-x', offsetX + 'px')
  link.style.setProperty('--label-y', offsetY + 'px')
  const line = Math.hypot(offsetX, offsetY)
  const start = Math.min(
    line,
    (Math.hypot(radius * offsetX, rise * offsetY) / Math.max(1, line)) * 0.66,
  )
  link.style.setProperty('--line-start', start + 'px')
  link.style.setProperty('--line-length', line - start + 'px')
  link.style.setProperty('--line-direction', Math.atan2(offsetY, offsetX) + 'rad')
}
