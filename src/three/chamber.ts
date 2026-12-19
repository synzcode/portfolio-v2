import {
  AdditiveBlending,
  CanvasTexture,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Plane,
  PlaneGeometry,
  RingGeometry,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { batch, type Part } from './chip'
import { angle, normal, type Layout } from './layout'

const gold = 0xff9136

// Only the central package is cut away. The recess and exit rotate together
// so that the open gate always leads directly to the chosen signal lane.
export function chamber(board: Group, shell: Group, layout: Layout) {
  const center = layout.packages[0].center
  const origin = center.clone().applyAxisAngle(normal, angle)
  const planes = Array.from({ length: 4 }, () => new Plane())
  shell.traverse((child) => {
    if (child instanceof Mesh) {
      child.material.clippingPlanes = planes
      child.material.clipIntersection = true
    }
  })
  const room = new Group()
  room.visible = false
  room.position.copy(center)
  board.add(room)
  const metal: Part[] = []
  const lamps: Part[] = []
  for (const side of [-1, 1]) {
    // Inner heat sinks, stacked copper rails and status lights.
    for (let i = 0; i < 20; i++) {
      const y = -57 + i * 10
      metal.push(
        [side * 58, y, 18, 5, 9, 36, 0x1c3449],
        [side * 54, y, 19, 4, 7, 30, 0x385674],
        [side * 50, y, 9, 7, 6, 16, 0xb77949],
        [side * 51, y, 26, 3, 4, 5, 0x101c2a],
      )
      lamps.push([side * 49, y, 26, 1.4, 2.5, 2.5, i % 3 ? gold : 0xa2e4ff])
    }
    for (const z of [4, 18, 35]) {
      metal.push([side * 53, 36, z, 10, 194, 2.6, 0x122439])
      lamps.push([side * 47.8, 36, z, 1, 194, 0.6, gold])
    }
  }
  for (let y = 56; y <= 132; y += 19) {
    metal.push([0, y, 36, 110, 5, 6, 0x29465e], [0, y, 39, 76, 4, 1, 0xab7445])
    lamps.push([0, y, 32.8, 68, 1.6, 0.55, 0x9bdcff])
    for (const s of [-1, 1]) {
      metal.push([s * 39, y, 18, 6, 5, 36, 0x365269], [s * 39, y, 18, 7, 3, 27, 0x152836])
      lamps.push([s * 35, y, 17, 1, 2, 29, gold], [s * 39, y - 2.6, 28, 4, 1, 4, gold])
    }
  }
  batch(room, metal)
  batch(room, lamps, true)

  const shutters = [-1, 1].map((side) => {
    const gate = new Group()
    room.add(gate)
    const slats: Part[] = []
    for (let j = 0; j < 9; j++) slats.push([side * 18, 0, 2 + j * 3.5, 36, 3, 3.3, 0x2c485d])
    batch(gate, slats)
    batch(
      gate,
      [
        [side, -1.7, 16, 1, 1, 31, gold],
        [side * 18, -1.7, 16, 35, 1, 0.6, gold],
      ],
      true,
    )
    return { side, gate }
  })

  // A ring of contacts surrounds the die. The centre flashes and sends a
  // circular wave across the contacts as the two shutters slide apart.
  const dial = new Group()
  room.add(dial)
  const face = document.createElement('canvas')
  face.width = face.height = 512
  const c = face.getContext('2d')!
  c.translate(256, 256)
  c.beginPath()
  c.arc(0, 0, 252, 0, 2 * Math.PI)
  c.fillStyle = '#091522'
  c.fill()
  for (const r of [76, 98, 123, 182, 206, 242]) {
    c.strokeStyle = r === 182 ? '#ff952f' : '#5b809f'
    c.lineWidth = r === 182 ? 5 : 2
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * Math.PI)
    c.stroke()
  }
  for (let i = 0; i < 96; i++) {
    c.rotate(Math.PI / 48)
    c.fillStyle = i % 4 ? '#7295aa' : '#ffad5d'
    c.fillRect(-3, 210, 6, i % 4 ? 12 : 26)
    c.fillStyle = i % 3 ? '#274059' : '#bc733a'
    c.fillRect(-3, 128, 6, 42)
    if (i % 4 === 0) c.fillRect(-3, 80, 6, 32)
  }
  const map = new CanvasTexture(face)
  map.colorSpace = SRGBColorSpace
  const plate = new Mesh(new PlaneGeometry(78, 78), new MeshBasicMaterial({ map, alphaTest: 0.5 }))
  plate.position.z = 1.5
  dial.add(plate)
  const contacts: Part[] = []
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18
    contacts.push([24 * Math.sin(a), 24 * Math.cos(a), 2.5, 2.4, 2.4, 2.8, 0xd59657])
  }
  batch(dial, contacts)
  batch(room, [
    [0, 0, 3, 19, 19, 3, 0xa07855],
    [0, 0, 5, 17, 17, 2, 0x182e43],
  ])
  const die = batch(room, [[0, 0, 6.1, 12, 12, 0.6, gold]], true)
  const wave = new Mesh(
    new RingGeometry(0.95, 1, 96),
    new MeshBasicMaterial({
      color: 0xffaf47,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  )
  wave.position.z = 6.6
  room.add(wave)
  const glow = document.createElement('canvas')
  glow.width = glow.height = 128
  const g = glow.getContext('2d')!
  const spill = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  spill.addColorStop(0, '#fffada')
  spill.addColorStop(0.18, '#ffbe4e')
  spill.addColorStop(0.45, '#ff650185')
  spill.addColorStop(1, '#ff520000')
  g.fillStyle = spill
  g.fillRect(0, 0, 128, 128)
  const flare = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({
      map: new CanvasTexture(glow),
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  )
  flare.position.z = 6.7
  room.add(flare)
  const forward = new Vector3(),
    right = new Vector3()
  function cut(plane: Plane, axis: Vector3, sign: number, extent: number) {
    plane.normal.copy(axis).multiplyScalar(sign)
    plane.constant = -plane.normal.dot(origin) - extent
  }
  return (heading: number, open: number, trigger: number, time: number) => {
    room.visible = open > 0
    room.rotation.z = heading - angle
    forward.set(-Math.sin(heading), Math.cos(heading), 0)
    right.set(forward.y, -forward.x, 0)
    cut(planes[0], right, 1, 60 * open)
    cut(planes[1], right, -1, 60 * open)
    cut(planes[2], forward, -1, 66 * open)
    const unlock = MathUtils.smoothstep(trigger, 0.23, 0.95)
    cut(planes[3], forward, 1, open * (60 + 210 * unlock))
    if (!room.visible) return
    for (const { side, gate } of shutters) gate.position.set(side * 42 * unlock, 59, 0)
    dial.rotation.z = time * 0.22 + trigger * 1.25
    const pulse = Math.sin(Math.PI * trigger)
    die.material.color.setScalar(0.65 + pulse * 2)
    wave.scale.setScalar(6 + trigger * 48)
    wave.material.opacity = pulse
    flare.scale.setScalar(19 + 85 * pulse)
    flare.material.opacity = 0.55 + 0.45 * pulse
  }
}
