import { gsap } from 'gsap'
import { MathUtils, Vector3 } from 'three'
import { angle, normal, type Layout, type Package } from './layout'

export function pose(
  pack: Package,
  overview: boolean,
  level: number,
  world: Layout,
  w: number,
  h: number,
  depth: number,
) {
  const center = pack.center.clone().applyAxisAngle(normal, angle)
  const fit = Math.min(
    (w * (level ? 0.92 : 0.89)) / pack.width,
    (h * (level ? 0.779 : 0.745)) / pack.height,
  )
  return {
    x: overview ? 0 : center.x,
    y: overview ? 0 : center.y,
    z: overview ? 10 : center.z + pack.top,
    // Logarithmic distances keep each order of magnification moving at the same perceived speed.
    range: Math.log(overview ? world.distance * (1 + 0.56 * (1 - depth)) : world.focal / fit),
    lens: world.focal,
    tilt: (overview ? world.tilt : level ? 0.085 : 0.17) * depth,
    roll: overview ? 0 : angle + (pack.flipped ? Math.PI : 0),
    bank: 0,
    focus: overview ? 0 : 1,
    micro: level,
    signal: 0,
    hatch: 0,
    heading: 0,
    trigger: 0,
    dock: 0,
    shade: 0,
  }
}

export type View = ReturnType<typeof pose>

function nearestAngle(from: number, to: number) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from))
}

// Limit peak speed through the bends, easing only at launch and arrival.
function cruise(t: number) {
  if (t < 0.2) return 3.125 * t * t
  if (t > 0.8) return 1 - 3.125 * (1 - t) ** 2
  return (t - 0.1) / 0.8
}

function throughCore(
  tl: gsap.core.Timeline,
  view: View,
  target: View,
  world: Layout,
  section: number,
) {
  const { curve, heading, distance } = world.routes[section - 1]
  const center = world.packages[0].center.clone().applyAxisAngle(normal, angle)
  const yaw = nearestAngle(view.roll, heading)
  const wide = world.focal * (world.portrait ? 0.39 : 0.45)
  const fromBoard = view.focus < 0.02
  const approach = fromBoard ? 0 : 0.52
  const launch = approach + 1.87
  const ride = MathUtils.clamp(distance / 223, 1.72, 2.25)
  const finish = launch + ride + 0.53
  // Keep the old cutaway aligned while rising out of an interrupted pass.
  if (view.hatch > 0) {
    tl.to(view, { hatch: 0, trigger: 0, duration: 0.3, ease: 'sine.inOut' }, 0.45)
  } else view.trigger = 0
  tl.set(view, { heading }, approach + 0.47)
  if (!fromBoard) {
    tl.to(
      view,
      { range: Math.log(world.distance * 0.65), tilt: 0.56, duration: 0.82, ease: 'sine.inOut' },
      0,
    )
  }
  tl.to(
    view,
    {
      x: center.x,
      y: center.y,
      z: 40,
      focus: 1,
      shade: 1,
      duration: approach + 0.66,
      ease: 'sine.inOut',
    },
    0,
  )
    .to(
      view,
      { tilt: 0.48, range: Math.log(365), lens: wide, duration: 0.78, ease: 'sine.inOut' },
      approach,
    )
    .to(view, { roll: yaw, bank: 0, duration: 1.13, ease: 'sine.inOut' }, approach + 0.25)
    .to(view, { hatch: 1, duration: 0.52, ease: 'sine.inOut' }, approach + 0.48)
    .to(
      view,
      { range: Math.log(43), tilt: 1.11, z: 6.5, duration: 0.74, ease: 'sine.inOut' },
      approach + 0.78,
    )
    .to(view, { trigger: 1, duration: 0.56, ease: 'sine.inOut' }, approach + 1.4)
    .to(view, { signal: 1, duration: ride, ease: cruise }, launch)
    .to(view, { dock: 1, shade: 0, duration: 0.86, ease: 'sine.inOut' }, finish - 0.86)

  const aim = new Vector3(),
    eye = new Vector3()
  const { lerp, smoothstep } = MathUtils
  // The optical axis points at the signal. Place the eye a short distance
  // behind it *on the same curve*, including through the rear-facing routes.
  tl.eventCallback('onUpdate', () => {
    if (view.signal <= 0) return
    const travelled = view.signal * distance
    const left = distance - travelled
    const run = smoothstep(travelled, 0, 75)
    const lag = lerp(43 * Math.sin(1.11), 43, run)
    // On short portrait routes the eye must clear the last overhead beam
    // before climbing over the destination's pins.
    const rise = 1 - smoothstep(left, 28, Math.min(136, distance * 0.41, distance - lag - 140))
    curve.getPointAt(view.signal, aim)
    if (travelled < lag) {
      curve
        .getTangentAt(0, eye)
        .multiplyScalar(travelled - lag)
        .add(curve.points[0])
    } else curve.getPointAt((travelled - lag) / distance, eye)
    aim.applyAxisAngle(normal, angle)
    eye.applyAxisAngle(normal, angle)
    const dx = aim.x - eye.x,
      dy = aim.y - eye.y
    const lift = lerp(43 * Math.cos(1.11), world.portrait ? 23 : 18, run) + rise * 76
    const direction = nearestAngle(yaw, Math.atan2(-dx, dy))
    const dock = view.dock
    view.x = aim.x
    view.y = aim.y
    view.z = lerp(6.5, 4, run) + (target.z - 4) * rise
    view.roll = lerp(direction, nearestAngle(yaw, target.roll), dock)
    view.tilt = lerp(Math.atan2(Math.hypot(dx, dy), lift), target.tilt, dock)
    view.range = lerp(Math.log(Math.hypot(dx, dy, lift)), target.range, dock)
    view.lens = lerp(wide, target.lens, dock)
    view.hatch = 1 - smoothstep(travelled, distance * 0.85, distance)
  })
}

// A paused GSAP timeline is sampled by the scene's existing render clock.
// That also gives pause, hidden tabs and an interrupted flight one source of time.
export function planFlight(
  view: View,
  target: View,
  world: Layout,
  flat: boolean,
  section: number,
) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut', lazy: false } })
  const start = { ...view }
  const dive = Math.abs(target.micro - start.micro) > 0.01
  view.signal = view.dock = 0
  if (section && target.focus && !flat && !dive) {
    throughCore(tl, view, target, world, section)
  } else if (dive && target.focus === 1) {
    const direction = target.micro > start.micro ? 1 : -1
    const duration = direction === 1 ? 1.58 : 1.18
    tl.to(view, { ...target, duration, ease: 'power1.inOut' }, 0)
    if (!flat) {
      tl.to(
        view,
        {
          tilt: 0.86,
          bank: 0.085 * direction,
          roll: target.roll + 0.42 * direction,
          shade: 0.85,
          duration: duration * 0.46,
          ease: 'sine.inOut',
        },
        0,
      ).to(
        view,
        {
          tilt: target.tilt,
          bank: 0,
          roll: target.roll,
          shade: 0,
          duration: duration * 0.54,
          ease: 'sine.inOut',
        },
        duration * 0.46,
      )
    }
  } else {
    const duration = flat ? 0.85 : 1.6
    // Escape can be pressed below the lid. Rise before retracting the recess.
    const { hatch, heading, ...rest } = target
    tl.to(
      view,
      { ...rest, roll: nearestAngle(view.roll, target.roll), duration, ease: 'power1.inOut' },
      0,
    )
    if (view.hatch) tl.to(view, { hatch, duration: 0.45 }, duration - 0.6)
    tl.set(view, { heading }, duration)
  }
  return tl
}
