import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  Box,
  LayoutGrid,
  ArrowRight,
  ArrowLeft,
  Mouse,
  Cpu,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react'
import { PrintResume } from './components/DetailSurface'
import type { DieSite } from './three/layout'
import { Header } from './components/Header'
import { Panels } from './components/Panels'
import type { Detail } from './components/details'
import { profile } from './data/portfolio'
import { chapters } from './three/layout'
import { createScene, makePanels } from './three/scene'

const media = matchMedia('(max-aspect-ratio: 0.94)')
function subscribe(sync: () => void) {
  media.addEventListener('change', sync)
  return () => media.removeEventListener('change', sync)
}

function App() {
  const host = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [panels] = useState(makePanels)
  const [motion, setMotion] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [flat, setFlat] = useState(false)
  const scene = useRef<ReturnType<typeof createScene> | null>(null)
  const [path, setPath] = useState<(DieSite & { detail: Detail })[]>([])
  const origin = useRef<HTMLElement | null>(null)
  const back = () => setPath((p) => p.slice(0, -1))
  function open(detail: Detail) {
    // Capture the projected position of the chosen control on the live chip.
    const button = origin.current
    const plate = button?.closest('.surface')?.getBoundingClientRect()
    const bounds = button?.getBoundingClientRect()
    const limit = (n: number) => Math.max(-0.28, Math.min(0.28, n))
    const x =
      plate && bounds ? limit((bounds.left + bounds.width / 2 - plate.left) / plate.width - 0.5) : 0
    const y =
      plate && bounds ? limit(0.5 - (bounds.top + bounds.height / 2 - plate.top) / plate.height) : 0
    setPath((p) => (p.length < panels.length - chapters.length ? [...p, { detail, x, y }] : p))
  }
  useLayoutEffect(() => {
    scene.current?.inspect(path)
  }, [path])
  const compact = useSyncExternalStore(subscribe, () => media.matches)
  const settings = useRef({ flat, motion })
  function go(index: number) {
    setPath([])
    const section = document.getElementById(chapters[index][0])!
    section.scrollIntoView({ behavior: 'instant', block: 'start' })
  }
  useLayoutEffect(() => {
    const restore = history.scrollRestoration
    history.scrollRestoration = 'manual'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => {
      history.scrollRestoration = restore
    }
  }, [])
  useEffect(() => {
    function navigate(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return
      if (path.length) {
        if (e.key === 'Escape') {
          e.preventDefault()
          back()
        }
        return
      }
      const current = Math.round(
        window.scrollY / document.getElementById('hero')!.getBoundingClientRect().height,
      )
      const last = chapters.length - 1
      let index
      if (e.key === 'Home' || e.key === 'Escape') index = 0
      else if (e.key === 'End') index = last
      else if (e.key === 'PageDown' || e.key === 'ArrowDown' || e.key === 'ArrowRight')
        index = Math.min(last, current + 1)
      else if (e.key === 'PageUp' || e.key === 'ArrowUp' || e.key === 'ArrowLeft')
        index = Math.max(0, current - 1)
      else return
      e.preventDefault()
      go(index)
    }
    // Group trackpad inertia into the same gesture. Leave touch panning,
    // browser zoom and scrolling inside detail views to the browser.
    let previous = 0,
      total = 0,
      handled = false
    function wheel(e: WheelEvent) {
      if (
        path.length ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        !e.cancelable ||
        Math.abs(e.deltaY) <= Math.abs(e.deltaX)
      )
        return
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)
      if (e.timeStamp - previous > 190 || total * delta < 0) {
        total = 0
        handled = false
      }
      previous = e.timeStamp
      e.preventDefault()
      total += delta
      if (handled || Math.abs(total) < 36) return
      handled = true
      const next =
        Math.round(
          window.scrollY / document.getElementById('hero')!.getBoundingClientRect().height,
        ) + Math.sign(total)
      if (next >= 0 && next < chapters.length) go(next)
    }
    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', navigate)
    return () => {
      window.removeEventListener('keydown', navigate)
      window.removeEventListener('wheel', wheel)
    }
  }, [path])
  useLayoutEffect(() => {
    settings.current = { flat, motion }
    scene.current?.setMode(flat, motion)
  }, [flat, motion])
  useLayoutEffect(() => {
    scene.current = createScene(
      host.current!,
      panels,
      settings.current.motion,
      settings.current.flat,
      setActive,
    )
    return () => {
      scene.current?.destroy()
    }
  }, [panels])
  return (
    <div
      data-motion={motion}
      className={'app ' + (compact ? 'compact' : flat ? 'flat' : 'spatial')}
    >
      <Header go={go} />
      <div className="board" ref={host}>
        <nav aria-label="Chip navigation">
          <button className="core" aria-label={'About ' + profile.name} onClick={() => go(1)} />
          {chapters.slice(1).map(([id, label], i) => (
            <button key={id} className="node" onClick={() => go(i + 1)} aria-controls={id}>
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
      <main
        onClickCapture={(e) => {
          origin.current = (e.target as Element).closest('button')
        }}
      >
        <Panels panels={panels} open={open} back={back} path={path} />
      </main>
      <footer>
        {path.length > 0 ? (
          <button className="hint" onClick={back}>
            <ArrowLeft /> {path.length === 1 ? 'Back to ' + chapters[active][1] : 'Back'}
          </button>
        ) : active === 0 ? (
          <button className="hint" onClick={() => go(1)}>
            <Mouse /> Scroll to explore
          </button>
        ) : (
          <button className="hint" onClick={() => go(0)}>
            <Cpu /> Back to board
          </button>
        )}
        {path.length > 0 ? null : active !== 0 ? (
          <div className="pager">
            <button aria-label="Previous section" onClick={() => go(active - 1)}>
              <ArrowLeft />
            </button>
            <span aria-live="polite">0{active} / 05</span>
            <button
              aria-label={active === 5 ? 'Return to board' : 'Next section'}
              onClick={() => go((active + 1) % 6)}
            >
              <ArrowRight />
            </button>
          </div>
        ) : (
          !compact && (
            <div className="dock" role="group" aria-label="Portfolio view">
              <button aria-pressed={!flat} onClick={() => setFlat(false)}>
                <Box />
                3D View
              </button>
              <button aria-pressed={flat} onClick={() => setFlat(true)}>
                <LayoutGrid />
                2D View
              </button>
              <button
                className="reset"
                aria-label="Reset view"
                disabled={flat}
                title="Reset view"
                onClick={() => scene.current?.reset()}
              >
                <RotateCcw />
              </button>
            </div>
          )
        )}
        <button
          className="motion"
          aria-pressed={motion}
          aria-label="Motion"
          onClick={() => setMotion((v) => !v)}
        >
          {motion ? <Pause /> : <Play />}
          {motion ? 'Pause motion' : 'Play motion'}
        </button>
      </footer>
      {path.at(-1)?.detail === 'resume' && <PrintResume />}
    </div>
  )
}
export default App
