import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Activity,
  ArrowUpRight,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  CodeXml,
  Download,
  Eye,
  Flame,
  Folder,
  Globe2,
  Grid2X2,
  Mail,
  Moon,
  Palette,
  RotateCcw,
  Settings2,
  Sun,
  X,
  ChartNoAxesColumn,
  GitCommitHorizontal,
  Star,
} from 'lucide-react'
import {
  siGithub,
  siJavascript,
  siReact,
  siNodedotjs,
  siExpress,
  siTailwindcss,
  siMongodb,
  siPostgresql,
  siWordpress,
  siShopify,
} from 'simple-icons'
import { Brand } from '../components/Brand'
import { profile, projects, stack, experience } from '../data/portfolio'
import data from './bento-data.json'
import { Mascot, ProjectScene, ProjectStack } from './ProjectPixels'
import { useVisitors } from './useVisitors'
import brandSvg from './bento-mark.svg?raw'
import './bento.css'

const icons = [
  siJavascript,
  siReact,
  siNodedotjs,
  siExpress,
  siTailwindcss,
  siMongodb,
  siPostgresql,
  siWordpress,
  siShopify,
]
const themes = [
  { name: 'Cobalt', accent: '#4361ef', paper: '#f2f3f6', dark: false },
  { name: 'Orchid', accent: '#9354db', paper: '#f3eff8', dark: false },
  { name: 'Grove', accent: '#128768', paper: '#eaf2eb', dark: false },
  { name: 'Ember', accent: '#ed652d', paper: '#faf0e7', dark: false },
  { name: 'Midnight', accent: '#94a5ff', paper: '#101119', dark: true },
  { name: 'Carbon', accent: '#e3ec8c', paper: '#191a18', dark: true },
]
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)')
const defaults = { ...themes[0], radius: 26, gap: 16, motion: !systemMotion.matches }
type Style = typeof defaults
function get<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('synz.bento.' + key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem('synz.bento.' + key, JSON.stringify(value))
  } catch {
    /* In-memory state still works. */
  }
}
const days: Record<string, number[]> = data.days
const dates = Object.keys(days)
const first = dates[0],
  last = dates.at(-1)!
const stamp = (d: string) => new Date(d + 'T00:00:00Z')
const format = (d: string, options: Intl.DateTimeFormatOptions) =>
  stamp(d).toLocaleDateString('en-US', { timeZone: 'UTC', ...options })
const label = (d: string) => format(d, { month: 'short', day: 'numeric', year: 'numeric' })
const iso = (d: Date) => d.toISOString().slice(0, 10)
const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: profile.timeZone }).format(new Date())
const count = (d: string) => days[d]?.[0] ?? 0
const sum = (list: string[]) => list.reduce((s, d) => s + count(d), 0)
const total = sum(dates)
let best = 0,
  current = 0,
  bestEnd = ''
for (const d of dates) {
  current = count(d) ? current + 1 : 0
  if (current > best) {
    best = current
    bestEnd = d
  }
}
const bestStart = dates[dates.indexOf(bestEnd) - best + 1]
const github = 'https://github.com/' + data.login
const titles = ['FS Deluxe', 'ByteHive', 'YT Clone', 'WordPress', 'Shopify']
const views = ['Overview', 'Projects', 'Activity']
const keys = ['A', 'B', 'C']
const newView = () =>
  Math.max(0, keys.indexOf(new URL(location.href).searchParams.get('variant') ?? 'A'))
type Panel =
  | 'studio'
  | 'notifications'
  | 'stack'
  | 'streak'
  | 'views'
  | 'day'
  | 'about'
  | 'stats'
  | number
  | null
type Open = (v: Panel) => void
const ext = { target: '_blank', rel: 'noreferrer' }
function Clock() {
  const [now, set] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => set(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="clock">
      <Globe2 />
      Manila{' '}
      <b>
        {now.toLocaleTimeString('en-US', {
          timeZone: profile.timeZone,
          hour: '2-digit',
          minute: '2-digit',
        })}
      </b>
    </span>
  )
}
function Intro({ open }: { open: Open }) {
  return (
    <article className="intro tile">
      <span className="available">
        <i />
        Available for work
      </span>
      <h1>
        <span>
          Hey, I’m {profile.name}
          <em>.</em>
        </span>
      </h1>
      <button className="about" onClick={() => open('about')}>
        Full-stack developer <ArrowUpRight />
      </button>
      <Mascot />
      <div className="actions">
        <a className="primary" href={'mailto:' + profile.email}>
          <Mail />
          Contact me
        </a>
        <a className="secondary" {...ext} href={profile.resume}>
          <Download />
          Résumé
        </a>
      </div>
    </article>
  )
}
function Heatmap({ pick }: { pick: (d: string) => void }) {
  const [hover, set] = useState('')
  const blanks = stamp(first).getUTCDay()
  const cols = Math.ceil((dates.length + blanks) / 7)
  const months = dates.filter((d, i) => stamp(d).getUTCDate() === 1 && i < dates.length - 12)
  const idx = (d: string) => Math.floor((dates.indexOf(d) + blanks) / 7) + 1
  return (
    <article className="tile heat">
      <div className="head">
        <h2>
          <Brand icon={siGithub} />
          GitHub activity
        </h2>
        <a href={github} {...ext}>
          @{data.login} <ArrowUpRight />
        </a>
      </div>
      <div className="calendarScroll">
        <div
          className="heatgrid"
          style={{ gridTemplateColumns: 'repeat(' + cols + ',minmax(0,1fr))' }}
        >
          {months.map((d) => (
            <span key={d} style={{ gridColumn: idx(d), gridRow: 1 }}>
              {format(d, { month: 'short' })}
            </span>
          ))}
          {dates.map((d, i) => (
            <button
              type="button"
              key={d}
              tabIndex={d === last ? 0 : -1}
              className={'level l' + days[d][1]}
              style={{ gridColumn: idx(d), gridRow: 2 + ((i + blanks) % 7) }}
              onFocus={() => set(d)}
              onBlur={() => set('')}
              onKeyDown={(e) => {
                const move = (
                  { ArrowUp: -1, ArrowDown: 1, ArrowRight: 7, ArrowLeft: -7 } as Record<
                    string,
                    number
                  >
                )[e.key]
                if (move) {
                  e.preventDefault()
                  e.stopPropagation()
                  e.currentTarget.parentElement!.querySelectorAll('button')[i + move]?.focus()
                }
              }}
              aria-label={label(d) + ' · ' + count(d) + ' contributions'}
              onMouseEnter={() => set(d)}
              onMouseLeave={() => set('')}
              onClick={() => pick(d)}
            />
          ))}
        </div>
      </div>
      <div className="heatFoot">
        {hover ? (
          <span>
            {label(hover)} · {count(hover)} contribution{count(hover) === 1 ? '' : 's'}
          </span>
        ) : (
          <span>
            <b>{total}</b> contributions in the last year
          </span>
        )}
        <div>
          Less{' '}
          {[0, 1, 2, 3, 4].map((n) => (
            <i key={n} className={'level l' + n} />
          ))}{' '}
          More
        </div>
      </div>
    </article>
  )
}
function Feature({ open }: { open: Open }) {
  const order = [1, 0, 4, 3, 2]
  const [index, set] = useState(0)
  const id = order[index]
  return (
    <article className={'tile feature project-' + id}>
      <div className="head">
        <h2>
          <Folder />
          Featured work
        </h2>
        <button className="circle" onClick={() => open(id)} aria-label="Open featured project">
          <ArrowUpRight />
        </button>
      </div>
      <button className="featureMain" onClick={() => open(id)} key={id}>
        <span className="projectTitle">
          <strong>{titles[id]}</strong>
          <span>{projects[id].category}</span>
        </span>
        <ProjectScene id={id} />
      </button>
      <div className="featureFoot">
        <ProjectStack id={id} compact />
        <div className="dots">
          {order.map((n, i) => (
            <button
              key={n}
              aria-label={'Show ' + titles[n]}
              aria-pressed={i === index}
              onClick={() => set(i)}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}
function Calendar({ pick }: { pick: (day: string) => void }) {
  const [month, set] = useState(last.slice(0, 7) + '-01')
  const start = stamp(month)
  const move = (n: number) =>
    iso(new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + n, 1)))
  const length = stamp(iso(new Date(+stamp(move(1)) - 86400000))).getUTCDate()
  return (
    <article className="tile calendar">
      <div className="head">
        <h2>{format(month, { month: 'long', year: 'numeric' })}</h2>
        <div>
          <button
            aria-label="Previous month"
            disabled={month.slice(0, 7) <= first.slice(0, 7)}
            onClick={() => set(move(-1))}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Next month"
            disabled={month.slice(0, 7) >= last.slice(0, 7)}
            onClick={() => set(move(1))}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="month" key={month}>
        {Array.from('SMTWTFS').map((d, i) => (
          <span key={i}>{d}</span>
        ))}
        {Array.from({ length }, (_, i) => {
          const d = month.slice(0, 8) + String(i + 1).padStart(2, '0')
          return (
            <button
              key={d}
              disabled={!days[d]}
              aria-label={label(d)}
              onClick={() => pick(d)}
              style={{ gridColumn: i ? undefined : start.getUTCDay() + 1 }}
              className={(d === today() ? 'today ' : '') + (count(d) ? 'has' : '')}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
    </article>
  )
}
const months = Array.from(new Set(dates.map((d) => d.slice(0, 7)))).slice(-12)
function Stats({ open }: { open: Open }) {
  const [period, set] = useState<number | null>(null)
  const totals = months.map((m) => sum(dates.filter((d) => d.startsWith(m))))
  const points = totals.map((v, i) => [i * 30, 73 - (v * 63) / Math.max(1, ...totals)])
  const curve = points
    .map(([x, y], i) =>
      i
        ? 'C' + (x - 15) + ' ' + points[i - 1][1] + ' ' + (x - 15) + ' ' + y + ' ' + x + ' ' + y
        : 'M0 ' + y,
    )
    .join(' ')
  return (
    <article className="tile stats">
      <div className="head">
        <h2>
          <ChartNoAxesColumn />
          Statistics
        </h2>
        <button onClick={() => open('stats')} aria-label="All statistics">
          <ArrowUpRight />
        </button>
      </div>
      <div className="figures">
        <div>
          <strong>{data.repos}</strong>Public repos
        </div>
        <div>
          <strong>{data.followers}</strong>Followers
        </div>
        <div>
          <strong>{dates.filter((d) => count(d)).length}</strong>Active days
        </div>
      </div>
      <div className="chart" onMouseLeave={() => set(null)}>
        <svg
          viewBox="-2 0 334 82"
          preserveAspectRatio="none"
          aria-label="Monthly GitHub contributions"
        >
          <defs>
            <linearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".35" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={curve + 'V82H0Z'} fill="url(#shade)" />
          <path
            d={curve}
            stroke="currentColor"
            fill="none"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
          {period !== null && (
            <circle cx={points[period][0]} cy={points[period][1]} r="4" fill="currentColor" />
          )}
        </svg>
        <div>
          {totals.map((n, i) => (
            <button
              key={i}
              aria-label={months[i] + ' · ' + n + ' contributions'}
              onFocus={() => set(i)}
              onBlur={() => set(null)}
              onMouseEnter={() => set(i)}
              onClick={() => set(i)}
            />
          ))}
        </div>
      </div>
      <small>
        {period !== null
          ? format(months[period] + '-01', { month: 'long', year: 'numeric' }) +
            ' · ' +
            totals[period] +
            ' contributions'
          : 'Contributions · Last 12 months'}
      </small>
    </article>
  )
}
function Tech({ open }: { open: Open }) {
  return (
    <article className="tile tech">
      <div className="head">
        <h2>
          <CodeXml />
          Tech stack
        </h2>
        <button onClick={() => open('stack')}>
          View all <ArrowUpRight />
        </button>
      </div>
      <div className="brands">
        {icons.map((icon, i) => (
          <button
            key={icon.title}
            title={stack[i][0]}
            aria-label={stack[i][0]}
            style={{ color: '#' + icon.hex }}
            onClick={() => open('stack')}
          >
            <Brand icon={icon} />
          </button>
        ))}
      </div>
    </article>
  )
}
function Swatches({ style, apply }: { style: Style; apply: (t: Style) => void }) {
  return (
    <div className="swatches">
      {themes.map((t) => (
        <button
          key={t.name}
          title={t.name}
          aria-label={t.name}
          aria-pressed={style.name === t.name}
          style={{ background: t.dark ? t.paper : t.accent, color: t.dark ? t.accent : 'white' }}
          onClick={() => apply({ ...style, ...t })}
        >
          {style.name === t.name ? <Check /> : t.dark ? <Moon /> : null}
        </button>
      ))}
    </div>
  )
}
function Studio({ style, apply }: { style: Style; apply: (s: Style) => void }) {
  function patch(v: Partial<Style>) {
    apply({ ...style, ...v })
  }
  return (
    <div className="studio">
      <h2>Theme studio</h2>
      <p>Presets</p>
      <Swatches style={style} apply={apply} />
      <div className="studioPreview">
        <Mascot />
        <span className="brand-mark" aria-hidden="true" />
        <strong>{style.name}</strong>
      </div>
      <label>
        Dark mode
        <input type="checkbox" checked={style.dark} onChange={() => apply(mode(style))} />
      </label>
      <label>
        Accent
        <input
          type="color"
          value={style.accent}
          onChange={(e) => patch({ accent: e.target.value, name: 'Custom' })}
        />
      </label>
      <label>
        Page background
        <input
          type="color"
          value={style.paper}
          onChange={(e) => patch({ paper: e.target.value, name: 'Custom' })}
        />
      </label>
      <label>
        Corner radius{' '}
        <input
          type="range"
          min="8"
          max="38"
          value={style.radius}
          onChange={(e) => patch({ radius: +e.target.value })}
        />
        {style.radius}px
      </label>
      <label>
        Spacing
        <input
          type="range"
          min="8"
          max="24"
          value={style.gap}
          onChange={(e) => patch({ gap: +e.target.value })}
        />
        {style.gap}px
      </label>
      <label>
        Smooth motion
        <input
          type="checkbox"
          checked={style.motion}
          onChange={() => patch({ motion: !style.motion })}
        />
      </label>
      <button
        className="secondary"
        onClick={() => apply({ ...defaults, motion: !systemMotion.matches })}
      >
        <RotateCcw />
        Reset to defaults
      </button>
    </div>
  )
}
function mode(s: Style) {
  return { ...s, name: 'Custom', dark: !s.dark, paper: s.dark ? themes[0].paper : themes[4].paper }
}
const actions: Record<string, string> = {
  PushEvent: 'Pushed to',
  WatchEvent: 'Starred',
  ForkEvent: 'Forked',
  PullRequestEvent: 'Pull request in',
}
function Feed({ read, mark }: { read: string[]; mark: (ids: string[]) => void }) {
  return (
    <div className="feed">
      <div className="head">
        <h2>Notifications</h2>
        <button
          disabled={read.length === data.events.length}
          onClick={() => mark(data.events.map((e) => e.id))}
        >
          Mark all read
        </button>
      </div>
      {data.events.map((e) => (
        <a
          key={e.id}
          {...ext}
          onClick={() => mark([...new Set([...read, e.id])])}
          href={'https://github.com/' + e.repo}
        >
          {e.kind === 'WatchEvent' ? <Star /> : <GitCommitHorizontal />}
          <span>
            {actions[e.kind]} <b>{e.repo}</b>
            <small>{label(e.date)}</small>
          </span>
          {!read.includes(e.id) && <i />}
        </a>
      ))}
      <small>Public GitHub activity · {label(last)}</small>
    </div>
  )
}
function Modal({
  children,
  close,
  studio,
}: {
  children: ReactNode
  close: () => void
  studio: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      aria-label={studio ? 'Theme studio' : 'Portfolio details'}
      className={studio ? 'drawer' : ''}
      ref={ref}
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close()
      }}
    >
      <div className="inside">
        <button className="close circle" aria-label="Close" onClick={() => ref.current?.close()}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function VisitorDetails({ visitors }: { visitors: ReturnType<typeof useVisitors> }) {
  return (
    <>
      <h2>Portfolio visitors</h2>
      {visitors ? (
        <>
          <p>
            <b>{visitors.total.toLocaleString()}</b> unique IPs since tracking began
          </p>
          <p>
            <b>{visitors.live.toLocaleString()}</b> active in the last 60 seconds
          </p>
        </>
      ) : (
        <p>
          {location.protocol === 'file:'
            ? 'Open the hosted portfolio for live visitor counts.'
            : 'The server count is currently unavailable.'}
        </p>
      )}
      <p>
        Visible tabs check in every 20 seconds. Opening extra tabs or reloading on the same IP
        counts once.
      </p>
      <p>
        Shared networks can group people together. Switching networks can count someone again. The
        counter stores a keyed identifier and the last visit time instead of the raw IP.
      </p>
    </>
  )
}

function Detail({ panel, day }: { panel: Panel; day: string }) {
  if (typeof panel === 'number') {
    const p = projects[panel]
    return (
      <>
        <ProjectScene id={panel} />
        <small>{p.category}</small>
        <h2>{titles[panel]}</h2>
        <p>{p.description}</p>
        <h3>Tech stack</h3>
        <ProjectStack id={panel} />
      </>
    )
  }
  if (panel === 'stack')
    return (
      <>
        <h2>Tech stack</h2>
        {stack.map(([t, d], i) => (
          <div className="tool" key={t}>
            <Brand icon={icons[i]} />
            <span>
              {t}
              <small>{d}</small>
            </span>
          </div>
        ))}
      </>
    )
  if (panel === 'about')
    return (
      <>
        <h2>Hi, I’m Dave.</h2>
        <p>{profile.bio}</p>
        <h3>
          {experience[0].role} at {experience[0].company}
        </h3>
        <small>{experience[0].period}</small>
        <p>{experience[0].detail}</p>
        <a className="primary" href={'mailto:' + profile.email}>
          <Mail />
          Contact me
        </a>
      </>
    )
  return (
    <>
      {panel === 'day' ? (
        <>
          <h2>{label(day)}</h2>
          <p>
            {count(day)} GitHub contribution{count(day) === 1 ? '' : 's'} ·{' '}
            {sum(dates.filter((d) => d.startsWith(day.slice(0, 7))))} in{' '}
            {format(day, { month: 'long' })}
          </p>
        </>
      ) : panel === 'streak' ? (
        <>
          <h2>Contribution streaks</h2>
          <p>Current streak · {current} days</p>
          <p>
            Longest streak · {best} days
            <br />
            {bestStart && label(bestStart)} – {bestEnd && label(bestEnd)}
          </p>
          <small>A streak counts consecutive dates with at least one GitHub contribution.</small>
        </>
      ) : (
        <>
          <h2>GitHub statistics</h2>
          <p>
            {total} contributions across {dates.filter((d) => count(d)).length} active days.
          </p>
          <p>
            {data.repos} public repositories · {data.followers} followers
          </p>
          {months
            .slice()
            .reverse()
            .map((m) => (
              <div className="statline" key={m}>
                {format(m + '-01', { month: 'long', year: 'numeric' })}
                <b>{sum(dates.filter((d) => d.startsWith(m)))}</b>
              </div>
            ))}
        </>
      )}
      <p>
        <small>
          Snapshot · {label(first)} – {label(last)}
        </small>
      </p>
      <a className="primary" href={github} {...ext}>
        <Brand icon={siGithub} />@{data.login}
        <ArrowUpRight />
      </a>
    </>
  )
}
function Work({ open }: { open: Open }) {
  return (
    <div className="workGrid">
      {[1, 0, 4, 3, 2].map((i) => (
        <button key={i} className="tile work" onClick={() => open(i)}>
          <ProjectScene id={i} />
          <div className="workBody">
            <h2>
              {titles[i]} <ArrowUpRight />
            </h2>
            <p>{projects[i].description}</p>
            <ProjectStack id={i} />
          </div>
        </button>
      ))}
      <Tech open={open} />
    </div>
  )
}
function Nav({ index, choose }: { index: number; choose: (n: number) => void }) {
  return (
    <nav aria-label="Bento views">
      <button className="step" aria-label="Previous view" onClick={() => choose((index + 2) % 3)}>
        <ChevronLeft />
      </button>
      {[Grid2X2, Folder, Activity].map((Icon, n) => (
        <button key={n} aria-current={index === n ? 'page' : undefined} onClick={() => choose(n)}>
          <Icon />
          {views[n]}
        </button>
      ))}
      <button className="step" aria-label="Next view" onClick={() => choose((index + 1) % 3)}>
        <ChevronRight />
      </button>
    </nav>
  )
}
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function Bento() {
  const [view, setView] = useState(newView)
  const visitors = useVisitors()
  const [style, apply] = useState<Style>(() => ({
    ...defaults,
    ...get('style', {}),
    ...(systemMotion.matches ? { motion: false } : {}),
  }))
  const [panel, open] = useState<Panel>(null)
  const [day, setDay] = useState(last)
  const [read, mark] = useState<string[]>(() =>
    get<string[]>('read', []).filter((id) => data.events.some((e) => e.id === id)),
  )
  function pick(d: string) {
    setDay(d)
    open('day')
  }
  function choose(n: number) {
    const url = new URL(location.href)
    url.searchParams.set('variant', keys[n])
    history.replaceState(null, '', url)
    setView(n)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  useEffect(() => {
    save('style', style)
  }, [style])
  useEffect(() => {
    save('read', read)
  }, [read])
  useEffect(() => {
    function motion() {
      apply((s) => ({ ...s, motion: !systemMotion.matches }))
    }
    systemMotion.addEventListener('change', motion)
    return () => systemMotion.removeEventListener('change', motion)
  }, [])
  useEffect(() => {
    function cycle(e: KeyboardEvent) {
      if (
        panel !== null ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        (e.target as HTMLElement).closest('input,textarea,[contenteditable]')
      )
        return
      if (e.key === 'ArrowRight') choose((view + 1) % 3)
      if (e.key === 'ArrowLeft') choose((view + 2) % 3)
    }
    window.addEventListener('keydown', cycle)
    return () => window.removeEventListener('keydown', cycle)
  })
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (icon) {
      const svg = brandSvg.replace('currentColor', style.accent)
      icon.href = 'data:image/svg+xml,' + encodeURIComponent(svg)
    }
  }, [style.accent])
  const settings = {
    '--accent': style.accent,
    '--paper': style.paper,
    '--radius': style.radius + 'px',
    '--gap': style.gap + 'px',
    '--on': luminance(style.accent) > 0.18 ? '#101116' : 'white',
    '--outside': luminance(style.paper) > 0.18 ? '#17181e' : '#fff',
  } as CSSProperties
  return (
    <div
      className={'app ' + (style.dark ? 'dark ' : '') + (style.motion ? '' : 'still')}
      style={settings}
    >
      <div className="wrap">
        <header>
          <button className="brand" onClick={() => choose(0)}>
            <span className="brand-mark" aria-hidden="true" />
            <span className="brand-text">
              <strong>{data.name || data.login}</strong>
              <span>{data.login}</span>
            </span>
          </button>
          <div className="controls">
            <Clock />
            <button
              className="circle"
              aria-label={'Notifications, ' + (data.events.length - read.length) + ' unread'}
              title="Notifications"
              onClick={() => open('notifications')}
            >
              <Bell />
              {read.length < data.events.length && <i />}
            </button>
            <button
              className="circle"
              aria-label="Switch light and dark mode"
              title="Toggle appearance"
              onClick={() => apply(mode(style))}
            >
              {style.dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="circle"
              title="Theme studio"
              aria-label="Theme studio"
              onClick={() => open('studio')}
            >
              <Settings2 />
            </button>
          </div>
        </header>
        <main key={view} className={'view' + view}>
          {view === 1 ? (
            <Work open={open} />
          ) : (
            <>
              {view === 0 && <Intro open={open} />}
              <Heatmap pick={pick} />
              {view === 0 && <Feature open={open} />}
              <button className="tile metric streak" onClick={() => open('streak')}>
                <h2>
                  <Flame />
                  Streak
                </h2>
                <strong>
                  {current}
                  <small> days</small>
                </strong>
                <small>Best · {best} days</small>
              </button>
              <button className="tile metric views" onClick={() => open('views')}>
                <h2>
                  <Eye />
                  Visitors
                </h2>
                <strong>{visitors?.total.toLocaleString() ?? '—'}</strong>
                <small className={visitors ? 'live' : ''}>
                  {visitors
                    ? visitors.live.toLocaleString() + ' online now'
                    : location.protocol === 'file:'
                      ? 'Offline preview'
                      : visitors === null
                        ? 'Unavailable'
                        : 'Connecting…'}
                </small>
              </button>
              <Calendar pick={pick} />
              <Stats open={open} />
              {view === 0 ? (
                <>
                  <Tech open={open} />
                  <article className="tile palette">
                    <div className="head">
                      <h2>
                        <Palette />
                        Themes
                      </h2>
                      <button aria-label="Open theme studio" onClick={() => open('studio')}>
                        Studio <ArrowUpRight />
                      </button>
                    </div>
                    <Swatches style={style} apply={apply} />
                  </article>
                </>
              ) : (
                <article className="tile timeline">
                  <Feed read={read} mark={mark} />
                </article>
              )}
            </>
          )}
        </main>
        <footer>
          <span>GitHub snapshot · {label(last)}</span>
          <a href="/v2/">
            3D portfolio <ArrowUpRight />
          </a>
          <a href={github} {...ext}>
            <Brand icon={siGithub} />@{data.login} <ArrowUpRight />
          </a>
        </footer>
      </div>
      <Nav index={view} choose={choose} />
      {panel !== null && (
        <Modal studio={panel === 'studio'} close={() => open(null)}>
          {panel === 'views' ? (
            <VisitorDetails visitors={visitors} />
          ) : panel === 'studio' ? (
            <Studio style={style} apply={apply} />
          ) : panel === 'notifications' ? (
            <Feed read={read} mark={mark} />
          ) : (
            <Detail panel={panel} day={day} />
          )}
        </Modal>
      )}
    </div>
  )
}
