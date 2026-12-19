import { chamber } from './chamber'
import {
  DirectionalLight,
  FogExp2,
  Group,
  HemisphereLight,
  InstancedMesh,
  Material,
  Mesh,
  MeshBasicMaterial,
  Scene,
  WebGLRenderer,
} from 'three'
import { circuit, processor, makeDie } from './chip'
import { angle, type Layout } from './layout'

function dispose(group: Group) {
  const materials = new Set<Material>()
  group.traverse((obj) => {
    if (obj instanceof Mesh) {
      if (obj instanceof InstancedMesh) obj.dispose()
      obj.geometry.dispose()
      materials.add(obj.material)
    }
  })
  for (const mat of materials) {
    if (mat instanceof MeshBasicMaterial) mat.map?.dispose()
    mat.dispose()
  }
}

export function createObjects(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) return null
  const renderer = new WebGLRenderer({ canvas, context, antialias: true })
  renderer.localClippingEnabled = true
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  renderer.setClearColor(0x08111c)
  const scene = new Scene()
  scene.fog = new FogExp2(0x061020, 0.00013)
  scene.add(new HemisphereLight(0xc8e7ff, 0x765542, 1.2))
  const key = new DirectionalLight(0xb5deff, 2.45)
  key.position.set(-480, 730, 630)
  const rim = new DirectionalLight(0xff9857, 1.24)
  rim.position.set(240, -500, 130)
  scene.add(key, rim)
  const board = new Group()
  board.rotation.z = angle
  scene.add(board)
  return {
    renderer,
    scene,
    assemble(layout: Layout) {
      dispose(board)
      board.clear()
      const animate = circuit(board, layout)
      const chips = layout.packages.map((pack, i) => processor(board, pack, i))
      return {
        animate,
        chips,
        chamber: chamber(board, chips[0].group, layout),
        die: (level: number) => makeDie(board, layout.portrait, level),
      }
    },
    dispose() {
      dispose(board)
      renderer.dispose()
    },
  }
}
