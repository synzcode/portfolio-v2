import { CatmullRomCurve3, Vector3 } from 'three'

export const chapters = [
  ['hero', 'Board'],
  ['about', 'About Me'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['contact', 'Contact'],
] as const

export const angle = -Math.PI / 4
export const normal = new Vector3(0, 0, 1)
export const coreSize = 310
export type Package = {
  center: Vector3
  width: number
  height: number
  top: number
  flipped?: boolean
}

// Unproject the overview map onto the circuit plane once on resize. All subsequent
// camera poses, the copper paths and the interactive labels share these positions.
export function layout(w: number, h: number) {
  const portrait = w / h < 0.94
  const tilt = portrait ? 0.73 : 0.91
  const scale = Math.min(w / (portrait ? 640 : 1190), h / (portrait ? 930 : 730))
  const focal = Math.max(w, h) * 1.42
  const distance = focal / scale
  const spread = Math.min(w * 0.294, h * 0.58)
  const coords = portrait
    ? [
        [0, 0.023],
        [-w * 0.24, 0.25],
        [w * 0.24, 0.25],
        [-w * 0.27, -0.16],
        [w * 0.27, -0.16],
        [0, h < 700 ? -0.3 : -0.323],
      ]
    : [
        [0, 0],
        [-spread, 0.19],
        [spread, 0.19],
        [-spread * 0.95, -0.19],
        [spread * 0.95, -0.19],
        [0, -0.3],
      ]
  const centers = coords.map(([x, v]) => {
    const y = (v * h) / (scale * Math.cos(tilt) - (v * h * Math.sin(tilt)) / distance)
    const perspective = 1 + (y * Math.sin(tilt)) / distance
    const center = new Vector3((x * perspective) / scale, y, 0).applyAxisAngle(normal, -angle)
    return { center, perspective }
  })
  const packages: Package[] = centers.map(({ center, perspective }, i) => {
    const side = (portrait ? 102 : 116) * perspective
    const aspect = portrait ? 0.83 : 1.32
    return {
      center,
      width: i ? side * Math.sqrt(aspect) : coreSize,
      height: i ? side / Math.sqrt(aspect) : coreSize,
      top: i ? 22 : 40,
      // Read a rear-facing package from its near edge instead of orbiting
      // halfway around it to align the text on arrival.
      flipped: i > 0 && center.y < centers[0].center.y,
    }
  })
  // The etched lanes, travelling light and camera share one centreline in board space.
  const routes = packages.slice(1).map(({ center }, i) => {
    const origin = packages[0].center
    const forward = center.clone().sub(origin)
    const length = forward.length()
    forward.normalize()
    const side = new Vector3(forward.y, -forward.x, 0)
    const heading = angle + Math.atan2(-forward.x, forward.y)
    const exit = coreSize / 2 / Math.max(Math.abs(forward.x), Math.abs(forward.y))
    // Keep the first stretch aligned with the chamber. Bend before reaching
    // the outer pins, even on Contact's short diagonal route.
    const bend = Math.min(55, (length - 150) * 0.19) * (i % 2 ? -1 : 1)
    const points = Array.from({ length: 49 }, (_, j) => {
      const d = (length * j) / 48
      const t = Math.max(0, Math.min(1, (d - 104) / (length - 130)))
      return origin
        .clone()
        .addScaledVector(forward, d)
        .addScaledVector(side, bend * Math.sin(t * Math.PI) ** 2)
    })
    const curve = new CatmullRomCurve3(points)
    return { curve, heading, exit, distance: curve.getLength() }
  })
  return { packages, routes, tilt, distance, focal, portrait, scale }
}
export type Layout = ReturnType<typeof layout>

export type DieSite = { x: number; y: number }

// Each drill-down stays within the selected package, including on portrait screens.
export function innerDie(parent: Package, site: DieSite): Package {
  const center = parent.center.clone()
  const direction = parent.flipped ? -1 : 1
  center.x += direction * site.x * parent.width
  center.y += direction * site.y * parent.height
  center.z += parent.top + parent.width * 0.005
  return {
    center,
    flipped: parent.flipped,
    width: parent.width * 0.155,
    height: parent.height * 0.155,
    top: parent.width * 0.016,
  }
}
