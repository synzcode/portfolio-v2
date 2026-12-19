import { useEffect, useRef, useState } from 'react'
import { Globe2, Maximize, Minimize, Volume2, VolumeX } from 'lucide-react'
import { profile } from '../data/portfolio'

function Sound() {
  const [on, setOn] = useState(false)
  const context = useRef<AudioContext | null>(null)
  useEffect(
    () => () => {
      void context.current?.close()
      context.current = null
    },
    [],
  )
  async function toggle() {
    if (!context.current) {
      const audio = new AudioContext()
      context.current = audio
      // Each voice slowly swells at a different rate.
      const notes = [146.83, 220, 277.18, 329.63, 440, 554.37]
      notes.forEach((n, i) => {
        const tone = audio.createOscillator(),
          gain = audio.createGain()
        const lfo = audio.createOscillator(),
          depth = audio.createGain()
        tone.frequency.value = n
        gain.gain.value = 0.026 / (1 + i * 0.55)
        lfo.frequency.value = 0.05 + i * 0.009
        depth.gain.value = gain.gain.value * 0.95
        lfo.connect(depth).connect(gain.gain)
        tone.connect(gain).connect(audio.destination)
        lfo.start()
        tone.start()
      })
    }
    if (on) await context.current.suspend()
    else await context.current.resume()
    setOn(!on)
  }
  return (
    <button
      className="round"
      aria-pressed={on}
      title={on ? 'Mute ambience' : 'Play ambience'}
      aria-label="Ambient sound"
      onClick={toggle}
    >
      {on ? <Volume2 /> : <VolumeX />}
    </button>
  )
}

function LocalTime() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="time">
      <Globe2 />
      {profile.location}
      <time>{time.toLocaleTimeString('en-GB', { timeZone: profile.timeZone })}</time>
    </div>
  )
}

export function Header({ go }: { go: (index: number) => void }) {
  const [full, setFull] = useState(false)
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  return (
    <header>
      <button
        className="logo"
        aria-label="Synz.dev, back to hero"
        onClick={() => go(0)}
      >
        <img alt="" src="/favicon.svg" />
        Synz
        <span>.dev</span>
      </button>
      {profile.available && (
        <div className="availability">
          <i />
          Available for work
        </div>
      )}
      <div className="utilities">
        <LocalTime />
        {'AudioContext' in window && <Sound />}
        {document.fullscreenEnabled && (
          <button
            className="round full"
            title={full ? 'Exit fullscreen' : 'Fullscreen'}
            aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() =>
              full ? document.exitFullscreen() : document.documentElement.requestFullscreen()
            }
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        )}
      </div>
    </header>
  )
}
