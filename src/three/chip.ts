import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  MirroredRepeatWrapping,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  MathUtils,
  PlaneGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Layout, Package } from './layout'

export type Part = [number, number, number, number, number, number, number]
const gold = 0xff862b
const copper = 0xc2844e

export function batch(parent: Group, list: Part[], lit = false) {
  const mesh = new InstancedMesh(
    new BoxGeometry(),
    lit ? new MeshBasicMaterial() : new MeshPhongMaterial({ specular: 0x405874, shininess: 38 }),
    list.length,
  )
  const matrix = new Matrix4()
  const tone = new Color()
  list.forEach(([x, y, z, w, h, d, color], i) => {
    mesh.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, y, z))
    mesh.setColorAt(i, tone.setHex(color))
  })
  parent.add(mesh)
  return mesh
}

function texture(el: HTMLCanvasElement) {
  const map = new CanvasTexture(el)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return map
}

// An etched substrate, bright signal traces and their contacts. Heights and
// cast shadows are generated together to keep the board inexpensive to draw.
export function circuit(parent: Group, layout: Layout) {
  let seed = 803
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const { packages, portrait, routes } = layout
  const board = document.createElement('canvas')
  board.width = board.height = portrait ? 2048 : 3072
  const c = board.getContext('2d')!
  const span = Math.max(2900, Math.max(...packages.map((p) => p.center.length())) * 2 + 1300)
  c.translate(board.width / 2, board.height / 2)
  c.scale(board.width / span, -board.height / span)
  c.fillStyle = '#0b1623'
  c.fillRect(-span / 2, -span / 2, span, span)
  const parts: Part[] = [],
    pins: Part[] = [],
    signals: Part[] = []
  function wire(points: Vector3[], hot = false) {
    c.beginPath()
    points.forEach((p) => c.lineTo(p.x, p.y))
    c.strokeStyle = hot ? '#de5114' : '#263e52'
    c.lineWidth = hot ? 3 : 1
    if (hot) {
      c.shadowBlur = 16
      c.shadowColor = '#ff5d04'
      c.stroke()
      c.strokeStyle = '#ffad4d'
      c.lineWidth = 1.25
    }
    c.stroke()
    c.shadowBlur = 0
  }
  for (let i = 0; i < 1100; i++) {
    const x = (random() - 0.5) * span,
      y = (random() - 0.5) * span
    const direction = random() < 0.5 ? 1 : -1
    const len = random() * 210 + 15
    const turn = random() * 60
    const hot = random() < 0.032
    for (let j = 0; j < 3; j++) {
      const a = y + j * 5
      wire(
        [
          new Vector3(x, a),
          new Vector3(x + len, a),
          new Vector3(x + len + turn, a + direction * turn),
          new Vector3(x + len + turn * 2, a + direction * turn),
        ],
        hot && j === 0,
      )
    }
    c.fillStyle = '#466078'
    c.fillRect(x - 2, y - 2, 4, 4)
  }

  const lanes = routes.map(({ curve }) => curve.getSpacedPoints(96))
  const limit = portrait ? 20 : 26
  for (let ix = -limit; ix <= limit; ix++)
    for (let iy = -limit; iy <= limit; iy++) {
      const x = ix * 41,
        y = iy * 41
      if (
        packages.some(
          (p) =>
            Math.abs(p.center.x - x) < p.width / 2 + 40 &&
            Math.abs(p.center.y - y) < p.height / 2 + 40,
        )
      )
        continue
      if (lanes.some((path) => path.some((p) => (x - p.x) ** 2 + (y - p.y) ** 2 < 38 ** 2)))
        continue
      if (random() < 0.31) continue
      const tone = random()
      const w = 8 + random() * 25,
        h = 9 + random() * 24,
        d = 4 + random() * 14
      c.fillStyle = '#030508c9'
      c.shadowColor = 'black'
      c.shadowBlur = 8
      c.fillRect(x - w / 2 + 4, y - h / 2 - 4, w, h)
      c.shadowBlur = 0
      if (tone < 0.37) {
        parts.push([x, y, d / 2, w, h, d, tone < 0.15 ? 0x111a26 : 0x1d3042])
        for (let j = -2; j <= 2; j++)
          for (const sign of [-1, 1])
            pins.push([x + (sign * w) / 2, y + h * 0.17 * j, 1.6, 6, 1.5, 3, 0x798896])
        parts.push([x - w * 0.3, y + h * 0.31, d, 2, 2, 1, 0x567082])
      } else {
        const count = tone > 0.7 ? 3 : 1
        for (let j = 0; j < count; j++) {
          const px = x + (j - (count - 1) / 2) * 10
          const size = count === 3 ? 6 : w * 0.56
          parts.push([px, y, d * 0.32, size, h * 0.75, d * 0.64, 0x1a2935])
          for (const sign of [-1, 1])
            pins.push([px, y + sign * h * 0.38, d * 0.32, size + 1, 4, d * 0.65, 0x697887])
        }
      }
      if (random() < 0.24) {
        signals.push([x + 15, y + 16, 3, 3.4, 3.4, 4, gold])
        c.shadowBlur = 14
        c.shadowColor = '#ff6300'
        c.fillStyle = '#ff6710'
        c.fillRect(x + 12, y + 13, 6, 6)
        c.shadowBlur = 0
      }
    }
  packages.forEach(({ center, width, height }, i) => {
    c.save()
    c.translate(center.x, center.y)
    for (let side = 0; side < 4; side++) {
      const w = side % 2 ? height : width,
        h = side % 2 ? width : height
      for (let j = -Math.floor(w / 10); j <= Math.floor(w / 10); j++) {
        const a = j * 4.6
        const b = a * 1.65
        const turn = h * 0.5 + 18 + random() * 26
        const end = turn + Math.abs(b - a) + 18 + random() * (i ? 48 : 85)
        wire(
          [
            new Vector3(a, h / 2),
            new Vector3(a, turn),
            new Vector3(b, turn + Math.abs(b - a)),
            new Vector3(b, end),
          ],
          j % 7 === 0,
        )
        c.fillStyle = j % 7 === 0 ? '#ffce74' : '#52738a'
        c.fillRect(b - 1.6, end - 1.6, 3.2, 3.2)
      }
      c.rotate(Math.PI / 2)
    }
    c.shadowColor = '#ff6005'
    c.shadowBlur = i ? 26 : 45
    c.fillStyle = '#ff6400'
    for (let n = 0; n < 3; n++) c.fillRect(-width / 2, -height / 2, width, height)
    c.restore()
  })
  // The underside of the main processor becomes visible through the hatch.
  const core = packages[0]
  c.fillStyle = '#0b1623'
  c.shadowBlur = 0
  c.fillRect(
    core.center.x - core.width / 2,
    core.center.y - core.height / 2,
    core.width,
    core.height,
  )
  lanes.forEach((path) => {
    const sides = path.map((p, i) => {
      const tangent = (path[i + 1] ?? p)
        .clone()
        .sub(path[i - 1] ?? p)
        .normalize()
      return new Vector3(tangent.y, -tangent.x, 0)
    })
    for (let j = -5; j <= 5; j++) {
      const lane = path.map((p, i) => p.clone().addScaledVector(sides[i], j * 5))
      wire(lane, j % 4 === 0)
    }
  })
  // The distant components in wide shots are printed into the substrate,
  // keeping the existing instance count even at a phone's widest angle.
  const edge = Math.ceil(span / 82)
  for (let ix = -edge; ix <= edge; ix++)
    for (let iy = -edge; iy <= edge; iy++) {
      if (Math.max(Math.abs(ix), Math.abs(iy)) <= limit || random() < 0.36) continue
      const x = ix * 41,
        y = iy * 41
      const w = 10 + random() * 20,
        h = 10 + random() * 20
      c.fillStyle = '#030a14'
      c.fillRect(x - w / 2, y - h / 2 - 5, w + 4, h + 5)
      c.fillStyle = random() < 0.55 ? '#1d3754' : '#12273d'
      c.fillRect(x - w / 2, y - h / 2, w, h)
      c.fillStyle = '#426482'
      for (let pin = -1; pin <= 1; pin++) {
        c.fillRect(x - w / 2 - 3, y + pin * 5, 3, 2)
        c.fillRect(x + w / 2, y + pin * 5, 3, 2)
      }
      if (random() < 0.22) {
        c.fillStyle = '#fb8538'
        c.fillRect(x + 14, y + 15, 4, 4)
      }
    }
  const tracks = routes.map(({ curve }) => {
    const mesh = new Mesh(
      new TubeGeometry(curve, 96, 0.85, 6),
      new MeshBasicMaterial({ color: 0xffc165 }),
    )
    mesh.position.z = 1.2
    mesh.visible = false
    parent.add(mesh)
    return mesh
  })
  // Wider orbital shots can see beyond the original square at the corners.
  const laminate = texture(board)
  laminate.wrapS = laminate.wrapT = MirroredRepeatWrapping
  laminate.repeat.set(3, 3)
  laminate.offset.set(-1, -1)
  const substrate = new Mesh(
    new PlaneGeometry(span * 3, span * 3),
    new MeshBasicMaterial({ map: laminate }),
  )
  parent.add(substrate)
  batch(parent, parts)
  batch(parent, pins)
  batch(parent, signals, true)
  // Halo quads give the LEDs a soft spill without a full-screen bloom pass.
  const bulb = document.createElement('canvas')
  bulb.width = bulb.height = 64
  const paint = bulb.getContext('2d')!
  const bloom = paint.createRadialGradient(32, 32, 0, 32, 32, 32)
  bloom.addColorStop(0, '#fff9d7')
  bloom.addColorStop(0.11, '#ff9c43f0')
  bloom.addColorStop(0.32, '#ff4d0050')
  bloom.addColorStop(1, '#ff390000')
  paint.fillStyle = bloom
  paint.fillRect(0, 0, 64, 64)
  const bulbs = new InstancedMesh(
    new PlaneGeometry(34, 34),
    new MeshBasicMaterial({
      map: texture(bulb),
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
    signals.length,
  )
  const led = new Matrix4()
  signals.forEach(([x, y], i) => bulbs.setMatrixAt(i, led.makeTranslation(x, y, 5.1)))
  parent.add(bulbs)

  const pulses = batch(
    parent,
    routes.flatMap(() => Array.from({ length: 10 }, (): Part => [0, 0, 0, 1, 1, 1, gold])),
    true,
  )
  pulses.frustumCulled = false
  const transform = new Matrix4(),
    pos = new Vector3(),
    color = new Color()
  const beacon = new InstancedMesh(new PlaneGeometry(1, 1), bulbs.material, 14)
  beacon.frustumCulled = false
  parent.add(beacon)
  return (time: number, hover: number, destination: number, signal: number) => {
    beacon.visible = !!destination && signal > 0 && signal < 1
    if (beacon.visible) {
      const { curve, distance } = routes[destination - 1]
      for (let j = 0; j < beacon.count; j++) {
        const d = Math.max(0, signal * distance - j * 1.3)
        const z = 6.5 - 2.5 * MathUtils.smoothstep(d, 0, 75)
        curve.getPointAt(d / distance, pos)
        const radius = j === 0 ? 34 : 16 - j
        beacon.setMatrixAt(j, transform.makeScale(radius, radius, 1).setPosition(pos.x, pos.y, z))
      }
      beacon.instanceMatrix.needsUpdate = true
    }
    routes.forEach(({ curve, exit, distance }, i) => {
      const chasing = beacon.visible && i + 1 === destination
      tracks[i].visible = chasing
      if (chasing) tracks[i].geometry.setDrawRange(0, 36 * Math.ceil(96 * signal))
      for (let j = 0; j < 10; j++) {
        const progress = (time * 0.47 + i * 0.23 + 1 - j * 0.009) % 1
        curve.getPointAt(progress, pos)
        const s =
          chasing || progress * distance < exit ? 0 : (hover === i + 1 ? 6 : 4) * (1 - j * 0.08)
        transform.makeScale(s, s, 1.7).setPosition(pos.x, pos.y, 2.5)
        pulses.setMatrixAt(i * 10 + j, transform)
        pulses.setColorAt(i * 10 + j, color.setRGB(1, 0.68 - j * 0.06, 0.12))
      }
    })
    pulses.instanceMatrix.needsUpdate = true
    pulses.instanceColor!.needsUpdate = true
  }
}

// The rim has actual depth so the camera can skim it from any of the five paths.
function rimDetail(group: Group, w: number, h: number, top: number, index: number) {
  const parts: Part[] = [],
    lamps: Part[] = []
  for (let side = 0; side < 4; side++) {
    const length = (side % 2 ? h : w) - 12
    const edge = (side % 2 ? w : h) / 2
    const sign = side < 2 ? 1 : -1
    function add(
      list: Part[],
      x: number,
      y: number,
      z: number,
      a: number,
      b: number,
      d: number,
      tint: number,
    ) {
      list.push(side % 2 ? [sign * y, x, z, b, a, d, tint] : [x, sign * y, z, a, b, d, tint])
    }
    const n = Math.floor(length / 5)
    for (let j = 0; j < n; j++) {
      const x = (j - (n - 1) / 2) * 5
      add(parts, x, edge + 11, 1, 3.6, 5, 1.6, 0x8799a8)
      add(parts, x, edge + 4, 5.5, 2.7, 6, 2.6, 0xf7c17b)
      add(parts, x, edge + 0.25, top * 0.45, 3.2, 1, top * 0.17, 0x0b1522)
      if (j % 5 === index % 5) add(lamps, x, edge + 0.9, top * 0.45, 2.1, 0.5, 1.25, gold)
      add(parts, x, edge - 3.1, top * 0.83, 2, 1.1, top * 0.17, 0x112033)
    }
    add(parts, 0, edge - 0.05, top * 0.56, length, 0.75, 0.5, 0x718897)
    for (const s of [-1, 1]) {
      add(parts, s * (length / 2 - 4), edge - 3, top * 0.78, 7, 1, top * 0.29, copper)
      add(parts, s * (length / 2 - 4), edge - 3, top * 0.78, 4, 1.2, top * 0.2, 0x263547)
    }
  }
  batch(group, parts)
  batch(group, lamps, true)
}

function engraving(ctx: CanvasRenderingContext2D, index: number) {
  ctx.save()
  // Fine edge vias, stepped die traces, registration marks and pin numbers.
  for (let side = 0; side < 4; side++) {
    for (let j = 0; j < 48; j++) {
      const x = 105 + j * 17.3
      ctx.fillStyle = j % 8 === 0 ? '#e2ae72' : '#91bbd477'
      ctx.fillRect(x, 21, 8, j % 8 === 0 ? 10 : 5)
    }
    for (const dir of [-1, 1]) {
      ctx.save()
      if (dir === -1) {
        ctx.translate(1024, 0)
        ctx.scale(-1, 1)
      }
      for (let j = 0; j < (index === 0 ? 10 : 5); j++) {
        const start = 62 + j * 7
        const end = (index === 0 ? 202 : 111) - j * 6
        ctx.strokeStyle = j % 4 === 0 ? '#e59c5766' : '#83cffe44'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(start, 32)
        ctx.lineTo(start, 46 + j * 3)
        ctx.lineTo(start + 16, 62 + j * 3)
        ctx.lineTo(end + 105, 62 + j * 3)
        ctx.stroke()
        ctx.fillStyle = j % 4 === 0 ? '#e59c57' : '#83cffe66'
        ctx.fillRect(end + 105, 60 + j * 3, 4, 4)
      }
      ctx.restore()
    }
    ctx.fillStyle = '#07121e'
    ctx.beginPath()
    ctx.arc(39, 39, 12, 0, 2 * Math.PI)
    ctx.fill()
    ctx.strokeStyle = '#94aeba'
    ctx.stroke()
    ctx.fillStyle = '#8ca3b4'
    ctx.fillRect(32, 38, 14, 2)
    ctx.translate(1024, 0)
    ctx.rotate(Math.PI / 2)
  }
  if (index === 0) {
    ctx.strokeStyle = '#9cc6e42e'
    for (let j = 0; j < 3; j++) {
      ctx.beginPath()
      ctx.roundRect(146 + j * 8, 146 + j * 8, 732 - j * 16, 732 - j * 16, 36)
      ctx.stroke()
    }
    ctx.font = '17px monospace'
    ctx.fillStyle = '#a7c0d4'
    ctx.fillText('SY  /  CORE   •   A01', 368, 62)
    for (let x = 0; x < 18; x++)
      for (let y = 0; y < 18; y++) {
        if ((x * y + 3 * x + y) % 7 < 3) ctx.fillRect(773 + x * 4, 182 + y * 4, 3, 3)
      }
  }
  ctx.restore()
}

export function processor(parent: Group, pack: Package, index: number) {
  const { width: w, height: h, top, center } = pack
  const group = new Group()
  parent.add(group)
  group.position.copy(center)
  function layer(width: number, height: number, z: number, d: number, color: number, lit = false) {
    const mesh = new Mesh(
      new RoundedBoxGeometry(width, height, d, 2, Math.min(3, d * 0.38)),
      lit
        ? new MeshBasicMaterial({ color })
        : new MeshPhongMaterial({ color, specular: 0x688dae, shininess: 34 }),
    )
    mesh.position.z = z
    group.add(mesh)
    return mesh
  }
  layer(w + 5, h + 5, top * 0.13, top * 0.25, 0x111923)
  const seam = layer(w + 3, h + 3, top * 0.285, top * 0.08, gold, true)
  layer(w, h, top * 0.46, top * 0.28, 0x344559)
  layer(w - 4, h - 4, top * 0.63, top * 0.11, 0x090e13)
  layer(w - 6, h - 6, top * 0.84, top * 0.32, 0x293d50)
  const pins: Part[] = []
  for (const side of [-1, 1]) {
    for (let x = -w / 2 + 6; x < w / 2 - 3; x += 5)
      pins.push([x, side * (h / 2 + 6), 3, 2.8, 13, 6, copper])
    for (let y = -h / 2 + 6; y < h / 2 - 3; y += 5)
      pins.push([side * (w / 2 + 6), y, 3, 13, 2.8, 6, copper])
  }
  batch(group, pins)
  rimDetail(group, w, h, top, index)

  const plate = document.createElement('canvas')
  plate.width = plate.height = 1024
  const ctx = plate.getContext('2d')!
  const metal = ctx.createLinearGradient(0, 0, 1024, 1024)
  metal.addColorStop(0, '#314e64')
  metal.addColorStop(0.46, '#192d40')
  metal.addColorStop(1, '#0b1621')
  ctx.fillStyle = metal
  ctx.fillRect(0, 0, 1024, 1024)
  for (let y = 0; y < 1024; y += 2) {
    ctx.fillStyle = 'rgba(180,215,255,' + (0.013 + 0.012 * Math.cos(y * 73)) + ')'
    ctx.fillRect(0, y, 1024, 1)
  }
  ctx.strokeStyle = '#93d3ff60'
  ctx.lineWidth = 2
  ctx.strokeRect(16, 16, 992, 992)
  ctx.strokeStyle = '#eea55d'
  ctx.lineWidth = 4
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(16, 64)
    ctx.lineTo(16, 16)
    ctx.lineTo(64, 16)
    ctx.stroke()
    ctx.translate(1024, 0)
    ctx.rotate(Math.PI / 2)
  }
  engraving(ctx, index)
  ctx.fillStyle = '#ffa753'
  ctx.beginPath()
  ctx.arc(326, 978, 8, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#9bb3c4'
  ctx.font = '20px monospace'
  ctx.fillText('SYNZ   /   0' + index, 350, 984)
  for (let i = 0; i < 32; i++) ctx.fillRect(568 + 4.8 * i, 966, 1 + (i % 3), 20)
  const cover = new Mesh(
    new PlaneGeometry(w - 9, h - 9),
    new MeshBasicMaterial({ map: texture(plate) }),
  )
  cover.rotation.z = pack.flipped ? Math.PI : 0
  cover.position.z = top + 0.36
  group.add(cover)
  const glow = document.createElement('canvas')
  glow.width = glow.height = 256
  const c = glow.getContext('2d')!
  c.shadowColor = '#ff6400'
  c.shadowBlur = 20
  c.strokeStyle = '#ff8022'
  c.lineWidth = 6
  c.strokeRect(38, 38, 180, 180)
  const halo = new Mesh(
    new PlaneGeometry(w * 1.42, h * 1.42),
    new MeshBasicMaterial({
      map: texture(glow),
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  )
  halo.position.z = top * 0.3
  group.add(halo)
  return { group, halo, seam }
}

// A second-scale die mounted directly on the selected face. Its dimensions are
// normalized here, then scaled to the actual parent by the camera controller.
export function makeDie(board: Group, portrait: boolean, level: number) {
  const group = new Group()
  board.add(group)
  const width = 140,
    height = width / (portrait ? 0.83 : 1.32)
  const top = (width * 0.016) / 0.155
  processor(group, { center: new Vector3(), width, height, top }, level + 6)
  // Etched interconnects around the die appear as the parent surface opens.
  const substrate = document.createElement('canvas')
  substrate.width = substrate.height = 1024
  const c = substrate.getContext('2d')!
  c.translate(512, 512)
  const tint = c.createRadialGradient(0, 0, 170, 0, 0, 510)
  tint.addColorStop(0, '#071721')
  tint.addColorStop(0.62, '#091525ee')
  tint.addColorStop(1, '#09152500')
  c.fillStyle = tint
  c.fillRect(-512, -512, 1024, 1024)
  for (let side = 0; side < 4; side++) {
    const offset = (side % 2 ? width : height) * 1.3
    for (let j = -20; j <= 20; j++) {
      const line = j * 6
      const bend = offset + 80 + Math.abs(j % 6) * 11
      c.strokeStyle = j % 7 === 0 ? '#fa7829aa' : '#5580a8a0'
      c.lineWidth = j % 7 === 0 ? 2.6 : 1.5
      c.beginPath()
      c.moveTo(line, offset - 20)
      c.lineTo(line, bend)
      c.lineTo(line * 1.6, bend + Math.abs(line) * 0.6)
      c.lineTo(line * 1.6, 398 - Math.abs(j % 4) * 9)
      c.stroke()
      c.fillStyle = '#bd9775'
      c.fillRect(line * 1.6 - 2, 396 - Math.abs(j % 4) * 9, 4, 4)
      if (j % 5 === 0) {
        c.fillStyle = '#ffc775'
        c.shadowBlur = 18
        c.shadowColor = '#ff6000'
        c.fillRect(line - 3, bend - 3, 6, 6)
        c.shadowBlur = 0
      }
    }
    c.rotate(Math.PI / 2)
  }
  const deck = new Mesh(
    new PlaneGeometry(390, 390),
    new MeshBasicMaterial({ map: texture(substrate), transparent: true, depthWrite: false }),
  )
  deck.position.z = 0.12
  group.add(deck)
  const traces: Part[] = [],
    pins: Part[] = [],
    lanes: Part[] = []
  for (const s of [-1, 1]) {
    for (let j = -13; j <= 13; j++) {
      const x = j * 4.6
      const y = (j * (height - 14)) / 26
      const tint = j % 5 === 0 ? 0xff9237 : 0x44607a
      lanes.push([x, s * (height / 2 + 48), 0.35, 0.65, 96, 0.5, tint])
      lanes.push([s * (width / 2 + 48), y, 0.35, 96, 0.65, 0.5, tint])
      if (j % 2 === 0) {
        const len = 19 + Math.abs(j % 5) * 4
        traces.push([x, s * (height / 2 + len), 1, 3, 6, 2, 0x57758a])
        traces.push([s * (width / 2 + len), y, 1, 6, 2.4, 2, copper])
      }
    }
    for (const v of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const x = s * (width / 2 + 12 + j * 9)
        for (let k = 0; k < 5; k++) {
          const y = v * (height / 2 + 12 + k * 12)
          traces.push([x, y, 2, 6, 9, 4, 0x101e2a])
          pins.push([x, y - 4, 2.2, 6, 2, 4.4, 0x879db4], [x, y + 4, 2.2, 6, 2, 4.4, copper])
        }
      }
    }
  }
  batch(group, traces)
  batch(group, pins)
  batch(group, lanes, true)
  return group
}
