import { Euler, type Group, MathUtils, PerspectiveCamera, Scene, Vector3 } from 'three'
import { CSS3DObject, CSS3DRenderer } from 'three/addons/renderers/CSS3DRenderer.js'
import { createObjects } from './models'
import { angle, chapters, layout, normal, innerDie, type DieSite, type Package } from './layout'
import { createOrbit, orbitDistance, placeTag } from './orbit'
import { planFlight, pose, type View } from './flight'

const { clamp, lerp, smoothstep } = MathUtils
export function makePanels() {
  // The deepest route is Expertise → specialty → example project.
  return Array.from({ length: chapters.length + 3 }, () => {
    const panel = document.createElement('div')
    panel.className = 'surface'
    return panel
  })
}

export function createScene(
  host: HTMLElement,
  panels: HTMLElement[],
  animate: boolean,
  initialFlat: boolean,
  onSection: (index: number) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const models = createObjects(canvas)
  host.classList.toggle('fallback', !models)
  const labels = new CSS3DRenderer()
  const scene = new Scene()
  const camera = new PerspectiveCamera(45, 1, 28, 30000)
  host.prepend(canvas, labels.domElement)
  const links = Array.from(host.querySelectorAll<HTMLButtonElement>('.node'))
  // Measure only when the font or screen changes. Reading widths inside the
  // animation loop would force layout between every pair of chip transforms.
  const tagSizes = new Map<Element, ResizeObserverSize>()
  const tags = new ResizeObserver((entries) => {
    for (const entry of entries) tagSizes.set(entry.target.parentElement!, entry.borderBoxSize[0])
    request()
  })
  links.forEach((link) => tags.observe(link.firstElementChild!))
  const core = host.querySelector<HTMLButtonElement>('.core')!
  const density = devicePixelRatio < 1.5 ? 2 : 1
  const surfaces = panels.map((el) => {
    const wrap = document.createElement('div')
    el.style.zoom = String(density)
    wrap.append(el)
    const obj = new CSS3DObject(wrap)
    scene.add(obj)
    return obj
  })
  let width = 0,
    height = 0,
    frame = 0,
    t = 0,
    last = 0,
    active = -1
  let motion = animate,
    flat = initialFlat,
    depth = flat ? 0 : 1
  let world: ReturnType<typeof layout>
  let hardware: ReturnType<NonNullable<typeof models>['assemble']> | undefined
  let hover = -1,
    tx = 0,
    ty = 0,
    dx = 0,
    dy = 0
  const orbit = createOrbit()
  const lifts = chapters.map(() => 0)
  let view: View
  let flight: ReturnType<typeof planFlight> | null = null
  let sites: DieSite[] = []
  let level = 0
  let previousLevel = 0
  const dies: Group[] = []
  const packages: Package[] = []
  function destination(index: number, depthIndex = 0) {
    const pkg = depthIndex ? packages[depthIndex - 1] : world.packages[index]
    return pose(pkg, index === 0, depthIndex, world, width, height, depth)
  }
  function mountDies() {
    let parent = world.packages[active]
    sites.forEach((site, i) => {
      const pack = innerDie(parent, site)
      packages[i] = pack
      if (hardware) {
        const die = (dies[i] ??= hardware.die(i))
        die.position.copy(pack.center)
        die.rotation.z = pack.flipped ? Math.PI : 0
      }
      parent = pack
    })
  }
  function fly(target: View) {
    flight?.kill()
    flight = null
    if (!motion) Object.assign(view, target)
    else flight = planFlight(view, target, world, flat || !hardware, active)
  }
  const anchor = new Vector3()
  const orientation = new Euler(0, 0, 0, 'ZXY')
  function request() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw)
  }

  function draw(now: number) {
    frame = 0
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
    last = now
    if (motion) t += dt
    const ease = motion ? 1 - Math.exp(-dt * 7) : 1
    const settle = (a: number, b: number) => (Math.abs(a - b) < 0.0001 ? b : lerp(a, b, ease))
    depth = settle(depth, flat ? 0 : 1)
    dx = settle(dx, tx)
    dy = settle(dy, ty)
    const progress = clamp(window.scrollY / height, 0, chapters.length - 1)
    // A native swipe reports fractional positions. Wait for the snap point
    // before launching, so touch follows the same path as clicks and wheel.
    const snapped = Math.abs(progress - Math.round(progress)) < 0.002
    const index = snapped || active < 0 ? Math.round(progress) : active
    const changed = index !== active
    if (changed) {
      const initial = active < 0
      if (index === 0) orbit.clear()
      active = index
      onSection(index)
      hover = -1
      tx = ty = 0
      if (!initial && !sites.length) fly(destination(index))
    }
    if (level !== sites.length) {
      previousLevel = level
      level = sites.length
      mountDies()
      fly(destination(index, level))
    }
    if (!motion) {
      flight?.kill()
      flight = null
    }
    const target = destination(index, level)
    const onBoard = !flight && index === 0
    const yaw = orbit.advance(
      dt,
      onBoard && !!models && !flat && !drag && snapped && !keyFocus,
      motion,
    )
    const framing = orbit.framing
    if (onBoard) {
      // Write the bearing into the flight's starting pose. Selecting a chip
      // from the far side then continues from the actual camera position.
      target.roll = view.roll = yaw
      if (framing) {
        const fit = orbitDistance(world, width, height, yaw + dx * depth, target.tilt + dy * depth)
        target.range = lerp(target.range, Math.max(target.range, Math.log(fit)), framing)
      }
    }
    host.style.setProperty('--circle', String(framing))
    host.classList.toggle('circling', framing > 0)
    if (flight) {
      flight.time(flight.time() + dt, false)
      if (flight.progress() >= 1) {
        flight.kill()
        flight = null
        Object.assign(view, target)
      }
    } else {
      for (const k of Object.keys(target) as (keyof View)[]) view[k] = settle(view[k], target[k])
    }
    const dragWeight = (1 - view.focus) * depth
    orientation.set(view.tilt + dy * dragWeight, 0, view.roll + dx * dragWeight, 'ZXY')
    const distance = Math.exp(view.range)
    camera.near = distance * 0.022
    camera.far = Math.max(distance * 8, 3000)
    camera.fov = MathUtils.radToDeg(2 * Math.atan(height / (2 * view.lens)))
    camera.setViewOffset(
      width,
      height,
      0,
      height * (world.portrait ? 0.011 : 0.04) * (1 - view.focus),
      width,
      height,
    )
    camera.rotation.copy(orientation)
    camera.rotateZ(view.bank)
    camera.position.set(0, 0, distance).applyEuler(orientation)
    camera.position.x += view.x
    camera.position.y += view.y
    camera.position.z += view.z
    camera.updateMatrixWorld()
    host.parentElement!.style.setProperty('--cinema', String(view.shade))
    const overview = 1 - smoothstep(view.focus, 0, 0.38)
    const showMap = active === 0 && !flight && overview > 0.5
    host.style.setProperty('--overview', String(overview))
    host.classList.toggle('exploring', !showMap)
    if (core.disabled === showMap) {
      core.disabled = !showMap
      links.forEach((btn) => {
        btn.disabled = !showMap
      })
    }
    dies.forEach((die, i) => {
      const reveal = smoothstep(view.micro - i, 0.065, 0.42)
      die.visible = reveal > 0
      die.scale.setScalar((packages[i].width / 140) * reveal)
    })
    const timeLeft = flight ? flight.duration() - flight.time() : 0
    const arrive = 1 - smoothstep(timeLeft, 0, 0.32)
    let focusDetail = false
    surfaces.forEach((obj, i) => {
      const stage = Math.max(0, i - chapters.length + 1)
      const pack = stage ? packages[stage - 1] : world.packages[i]
      const selected = stage ? stage === level : !level && i === active
      const leaving =
        flight && previousLevel === stage && level > stage && (stage > 0 || i === active)
      obj.visible =
        !!pack &&
        (stage
          ? (selected && arrive > 0) || !!leaving
          : view.micro < 0.25 && (!!flight || view.focus < 0.999 || i === active))
      if (!obj.visible) {
        panels[i].inert = true
        return
      }
      const chip = hardware?.chips[i]
      if (i === 0) obj.element.style.opacity = String(1 - smoothstep(view.hatch, 0, 0.34))
      if (chip) {
        lifts[i] = settle(lifts[i], showMap && hover === i ? 5 : 0)
        chip.group.position.z = lifts[i]
        chip.halo.material.opacity =
          0.46 + lifts[i] * 0.1 + 0.14 * Math.sin(t * 2 + i) + (active === i ? view.shade * 0.7 : 0)
        chip.seam.material.color.setHex(lifts[i] > 0.5 ? 0xffca77 : 0xff7421)
      }
      obj.position.copy(pack.center).applyAxisAngle(normal, angle)
      obj.position.z += pack.top + (lifts[i] ?? 0) + (stage ? pack.width * 0.003 : 0.42)
      const eyeDistance = -anchor.copy(obj.position).applyMatrix4(camera.matrixWorldInverse).z
      if (eyeDistance < camera.near) {
        obj.visible = false
        return
      }
      obj.rotation.z = i || !models ? angle + (pack.flipped ? Math.PI : 0) : view.roll
      if (i && !stage) panels[i].style.setProperty('--facing', obj.rotation.z - view.roll + 'rad')
      const unit = i ? (world.portrait ? 410 : 690) : 670
      obj.scale.setScalar(pack.width / unit / density)
      const panel = panels[i]
      const focus = leaving
        ? 1 - smoothstep(view.micro - stage, 0, 0.09)
        : selected && i !== 0
          ? arrive * smoothstep(view.focus, 0.55, 1)
          : 0
      const enabled = selected && focus > 0.9 && snapped
      const inspecting = level > 0 || view.micro > 0
      panels[i].style.setProperty(
        '--icon',
        String(inspecting && i === active ? 0 : 1 - smoothstep(focus, 0, 0.45)),
      )
      if (panel.inert !== (!!i && !enabled)) {
        panel.inert = !!i && !enabled
        if (stage && enabled) focusDetail = true
      }
      panel.style.setProperty('--focus', String(focus))
      obj.element.style.pointerEvents = enabled ? 'auto' : 'none'
      if (stage || !overview) return
      anchor.copy(obj.position).project(camera)
      const link = i ? links[i - 1] : core
      const x = (anchor.x + 1) * width * 0.5,
        y = (1 - anchor.y) * height * 0.5
      const diameter = (Math.hypot(pack.width, pack.height) * view.lens) / eyeDistance
      // A transform here would isolate each label under the next button's
      // transparent hit area as they pass one another on narrow screens.
      const rise = Math.max(20, diameter * 0.5 * Math.cos(orientation.x))
      link.style.left = x - diameter * 0.5 + 'px'
      link.style.top = y - rise + 'px'
      link.style.setProperty('--radius', diameter * 0.5 + 'px')
      link.style.setProperty('--rise', rise + 'px')
      const size = tagSizes.get(link)
      if (framing && size)
        placeTag(link, size, x, y, diameter / 2, rise, width, height, orientation.x, framing)
    })
    if (models) {
      hardware?.chamber(view.heading, view.hatch, view.trigger, t)
      hardware?.animate(t, hover, active, view.signal)
      models.renderer.render(models.scene, camera)
    }
    labels.render(scene, camera)
    if (focusDetail)
      panels[chapters.length + level - 1]
        .querySelector<HTMLElement>('.detail')
        ?.focus({ preventScroll: true })
    if (
      motion &&
      (flight ||
        view.focus < 0.99999 ||
        Math.hypot(view.x - target.x, view.y - target.y) > 0.001 ||
        Math.abs(view.range - target.range) > 0.0001)
    )
      request()
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h || (w === width && h === height)) return
    width = w
    height = h
    world = layout(w, h)
    hardware = models?.assemble(world)
    dies.length = 0
    mountDies()
    camera.aspect = w / h
    camera.fov = MathUtils.radToDeg(2 * Math.atan(h / (2 * world.focal)))
    camera.updateProjectionMatrix()
    panels.forEach((panel, i) => {
      const pack = world.packages[i] ?? world.packages[1]
      const unit = i ? (world.portrait ? 410 : 690) : 670
      panel.style.width = unit + 'px'
      panel.style.height = (unit * pack.height) / pack.width + 'px'
    })
    flight?.kill()
    flight = null
    view = destination(Math.max(0, active), level)
    models?.renderer.setSize(w, h)
    labels.setSize(w, h)
    request()
  }
  // Avoid rebuilding the PCB on every intermediate frame of a window resize.
  let timer = 0
  const watcher = new ResizeObserver(() => {
    clearTimeout(timer)
    timer = window.setTimeout(resize, 100)
  })
  watcher.observe(host)
  resize()
  const events = new AbortController()
  const options = { signal: events.signal }
  let keyFocus = false
  for (const event of ['pointermove', 'pointerdown', 'pointerup', 'keydown', 'wheel', 'scroll']) {
    window.addEventListener(event, orbit.wake, { ...options, passive: true })
  }
  window.addEventListener('scroll', request, { ...options, passive: true })
  document.addEventListener(
    'visibilitychange',
    () => {
      last = 0
      orbit.wake()
      request()
    },
    options,
  )
  ;[core, ...links].forEach((link, i) => {
    const enter = () => {
      hover = i
      request()
    }
    const leave = () => {
      hover = -1
      request()
    }
    link.addEventListener('pointerenter', enter, options)
    link.addEventListener(
      'focus',
      () => {
        keyFocus = true
        enter()
      },
      options,
    )
    link.addEventListener('pointerleave', leave, options)
    link.addEventListener(
      'blur',
      () => {
        keyFocus = false
        leave()
      },
      options,
    )
  })
  let drag: { x: number; y: number } | null = null
  host.addEventListener(
    'pointerdown',
    (e) => {
      if (
        active ||
        flat ||
        e.button !== 0 ||
        e.pointerType === 'touch' ||
        (e.target as HTMLElement).closest('button')
      )
        return
      drag = { x: e.clientX, y: e.clientY }
      host.setPointerCapture(e.pointerId)
    },
    options,
  )
  host.addEventListener(
    'pointermove',
    (e) => {
      if (!drag) return
      tx = clamp(tx + (e.clientX - drag.x) / width, -0.125, 0.125)
      ty = clamp(ty + (e.clientY - drag.y) / height, -0.12, 0.12)
      drag.x = e.clientX
      drag.y = e.clientY
      request()
    },
    options,
  )
  host.addEventListener('lostpointercapture', () => (drag = null), options)
  return {
    inspect(path: DieSite[]) {
      sites = path
      request()
    },
    reset() {
      orbit.reset()
      tx = ty = 0
      request()
    },
    setMode(isFlat: boolean, enabled: boolean) {
      orbit.wake()
      if (flat !== isFlat) orbit.reset()
      flat = isFlat
      motion = enabled
      request()
    },
    destroy() {
      flight?.kill()
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      watcher.disconnect()
      tags.disconnect()
      events.abort()
      models?.dispose()
      canvas.remove()
      labels.domElement.remove()
      panels.forEach((p) => {
        p.inert = false
        p.removeAttribute('style')
      })
    },
  }
}
