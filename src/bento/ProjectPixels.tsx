import {
  siJavascript,
  siNextdotjs,
  siReact,
  siNodedotjs,
  siTailwindcss,
  siPostgresql,
  siMongodb,
  siWordpress,
  siCss3,
  siHtml5,
  siShopify,
} from 'simple-icons'
import { Droplet } from 'lucide-react'
import { Brand } from '../components/Brand'
import { projects } from '../data/portfolio'

function Cat() {
  return (
    <>
      <g fill="#1b2037">
        <path className="tail" d="M19 49H8v-2H5v-3H3v-7h2v-2h5v2h2v6h9z" />
        <path d="M12 47V31h-2V19h2V9h4v2h3v2h3v2h11v-2h3v-2h3V9h4v10h2v16h-2v15h-4v2H15v-2h-3z" />
      </g>
      <path
        fill="currentColor"
        d="M12 29v-9h2v-8h2v2h3v2h3v1h12v-1h3v-2h3v-2h1v8h2v13h-2v2h-3v2H19v-2h-4v-2h-2v-4z"
      />
      <path
        fill="#fff"
        opacity=".32"
        d="M14 20h2v-4h2v2h3v2h-3v2h-4zM36 18h3v-2h1v4h-4zM20 19h13v2H20z"
      />
      <g fill="#fff" className="blink">
        <path d="M20 24h5v7h-5zM34 24h5v7h-5z" />
        <path fill="#161c35" d="M22 26h3v5h-3zM36 26h3v5h-3z" />
      </g>
      <path fill="#1b2037" d="M28 30h3v2h-3zM26 32h2v1h-2zM31 32h2v1h-2z" />
      <path fill="#ffa3a5" d="M16 31h4v2h-4zM39 31h3v2h-3z" />
      <path fill="currentColor" d="M14 36h3v2h4v2h5v9H14z" />
      <path fill="currentColor" d="M23 40h17v9H23z" />
      <path fill="#fff" opacity=".35" d="M22 41h11v8H22z" />
    </>
  )
}
export function Mascot() {
  return (
    <svg className="mascot" viewBox="0 0 60 60" shapeRendering="crispEdges" aria-hidden="true">
      <g fill="currentColor" className="spark">
        <path d="M9 9h2v4h4v2h-4v4H9v-4H5v-2h4zM51 18h2v3h3v2h-3v3h-2v-3h-3v-2h3zM42 5h3v3h-3zM4 26h2v2H4z" />
      </g>
      <Cat />
      <g className="paw">
        <path fill="#1b2037" d="M20 45h2v-2h6v2h2v4H20z" />
        <path fill="currentColor" d="M22 45h5v2h1v1h-6z" />
      </g>
      <path fill="#252a41" d="M20 48h8l3-14h25l-3 14h2v4H20z" />
      <path fill="#d9e1fa" d="M33 36h21l-3 12H30zM22 49h31v1H22z" />
      <path fill="currentColor" d="M39 40h3v1h1v-1h3v3h-1v1h-1v1h-3v-1h-1v-1h-1z" />
    </svg>
  )
}

const tools: Record<string, typeof siReact> = {
  React: siReact,
  'Next.js': siNextdotjs,
  JavaScript: siJavascript,
  'Node.js': siNodedotjs,
  'Tailwind CSS': siTailwindcss,
  PostgreSQL: siPostgresql,
  MongoDB: siMongodb,
  WordPress: siWordpress,
  Shopify: siShopify,
  HTML: siHtml5,
  CSS: siCss3,
}
export function ProjectStack({ id, compact = false }: { id: number; compact?: boolean }) {
  const names = projects[id].tools.flatMap((t) => t.split(' / '))
  // Additional languages explicitly mentioned in the project descriptions.
  if (id === 3) names.push('CSS')
  if (id === 4) names.push('Liquid', 'HTML', 'CSS', 'JavaScript')
  return (
    <span
      className={'projectStack' + (compact ? ' compact' : '')}
      aria-label={'Tech stack: ' + names.join(', ')}
    >
      {names.map((t) => {
        const icon = tools[t]
        return (
          <span
            className="techItem"
            key={t}
            title={t}
            style={
              {
                '--tech': t === 'Next.js' ? 'var(--ink)' : icon ? '#' + icon.hex : '#41a47b',
              } as React.CSSProperties
            }
          >
            {icon ? <Brand icon={icon} /> : <Droplet />}
            {!compact && t}
          </span>
        )
      })}
    </span>
  )
}
function Forum() {
  return (
    <>
      <g transform="translate(25 9)">
        <Cat />
      </g>
      <g className="question">
        <path
          fill="#fff"
          stroke="#1b2037"
          strokeWidth="2"
          d="M6 7h23v3h3v14h-3v3h-5v5h-3v-3h-3v-2H6v-3H3V10h3Z"
        />
        <path
          fill="currentColor"
          d="M13 12h9v2h2v4h-2v2h-3v2h-3v-4h3v-2h2v-2h-6v2h-3v-3h1zM16 23h3v2h-3z"
        />
      </g>
      <g className="reply">
        <path
          fill="currentColor"
          stroke="#1b2037"
          strokeWidth="2"
          d="M62 2h24v3h3v14h-3v3H74v3h-4v2h-2v-5h-6v-3h-3V5h3z"
        />
        {[66, 73, 80].map((x, i) => (
          <rect
            key={x}
            className="dot"
            x={x}
            y="10"
            width="3"
            height="4"
            fill="white"
            style={{ animationDelay: i * 0.24 + 's' }}
          />
        ))}
      </g>
      <path d="M63 44h21v2h2v12h-2v2H57V46h2v-2z" fill="#fff" stroke="#1b2037" strokeWidth="2" />
      <path fill="#fa6981" d="M66 49h4v2h2v-2h4v5h-2v2h-2v2h-2v-2h-2v-2h-2z" />
    </>
  )
}
function Orders() {
  return (
    <>
      <g transform="translate(7 9)">
        <Cat />
      </g>
      <g fill="white" stroke="#1b2037" strokeWidth="2">
        <path d="M56 8h32v24H56z" />
      </g>
      <path d="M60 13h10" stroke="#1b2037" strokeWidth="2" />
      {[6, 10, 8, 15].map((n, i) => (
        <rect
          key={i}
          x={61 + 6 * i}
          y={28 - n}
          width="4"
          height={n}
          fill="currentColor"
          className="bar"
          style={{ animationDelay: i * 0.28 + 's' }}
        />
      ))}
      {[0, 1].map((n) => (
        <g
          key={n}
          transform={n ? 'translate(38 41)' : 'translate(62 38)'}
          className={n ? '' : 'parcel'}
        >
          <rect
            x="0"
            y="0"
            width="24"
            height={n ? 19 : 22}
            fill="#e99846"
            stroke="#1b2037"
            strokeWidth="2"
          />
          <path fill="#ffd992" d="M1 1h22v5H1z" />
          <path fill="#fff" d="M9 1h6v10H9z" />
          <path fill="#713819" d="M3 14h5v2H3z" />
        </g>
      ))}
    </>
  )
}
function Video() {
  return (
    <>
      <g transform="translate(0 6)">
        <Cat />
        <path fill="#363f64" stroke="#1b2037" strokeWidth="2" d="M6 23h6v12H6zM43 23h6v12h-6z" />
        <path d="M8 25V13h4V9h5V6h22v3h5v4h3v11" fill="none" stroke="#1b2037" strokeWidth="3" />
      </g>
      <path fill="#242942" d="M41 25h46v34H41z" />
      <path fill="currentColor" d="M44 28h40v23H44z" />
      <path fill="white" d="M60 33h3v2h3v2h3v2h2v2h-2v2h-3v2h-3v2h-3z" />
      <path fill="#8990ae" d="M44 54h40v2H44z" />
      <rect className="playback" x="44" y="54" width="40" height="2" fill="#ff6371" />
      <path className="question" fill="#1b2037" d="M68 7h11v11h-5v-4h3V9h-7v10h-5v-4h3z" />
    </>
  )
}
function Editor() {
  return (
    <>
      <g transform="translate(0 9)">
        <Cat />
      </g>
      <path stroke="#1b2037" strokeWidth="2" fill="white" d="M41 18h46v40H41z" />
      <path fill="currentColor" d="M42 19h44v7H42zM46 31h14v12H46z" />
      <path
        fill="#1b2037"
        d="M45 21h2v2h-2zM49 21h2v2h-2zM53 21h2v2h-2zM64 31h15v3H64zM64 37h18v2H64zM64 41h11v2H64z"
      />
      <path fill="#b6ccde" d="M46 47h35v2H46zM46 51h20v2H46z" />
      <g className="cursor">
        <path
          fill="#1b2037"
          d="M68 41v17h3v-2h2v-2h2v3h2v3h4v-4h-2v-4h5v-2h-3v-2h-3v-2h-3v-2h-3v-3z"
        />
        <path fill="white" d="M70 45v8h2v-2h5v-2h-3v-2h-2v-2z" />
      </g>
    </>
  )
}
function Shop() {
  return (
    <>
      <path fill="#fff" stroke="#1b2037" strokeWidth="2" d="M14 16h65v43H14z" />
      <g transform="translate(11 13) scale(.85)">
        <Cat />
      </g>
      <path fill="#1b2037" d="M13 5h67v5h3v6h3v7h-3v3H10v-3H7v-7h3v-6h3z" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path
          key={i}
          transform={'translate(' + (11 + i * 10) + ' 7)'}
          fill={i % 2 ? '#fff' : 'currentColor'}
          d="M2 0h8v7h1v8H9v2H2v-2H0V7h2z"
        />
      ))}
      <path fill="#ffda8b" stroke="#1b2037" strokeWidth="2" d="M10 51h72v9H10z" />
      <g className="bag">
        <path fill="none" stroke="#1b2037" strokeWidth="3" d="M60 41v-7h3v-3h7v3h3v7" />
        <path stroke="#1b2037" strokeWidth="2" fill="currentColor" d="M56 39h21v3h2v16H54V42h2z" />
        <path fill="white" d="M61 46h4v2h3v-2h4v5h-2v2h-2v2h-3v-2h-2v-2h-2z" />
      </g>
    </>
  )
}
const scenes = [Orders, Forum, Video, Editor, Shop]
export function ProjectScene({ id }: { id: number }) {
  const Scene = scenes[id]
  return (
    <span className={'projectScene project-' + id} aria-hidden="true">
      <svg viewBox="0 0 94 68" shapeRendering="crispEdges">
        <path opacity=".15" fill="currentColor" d="M10 59h75v3H10zM16 62h60v2H16z" />
        <path
          className="spark"
          fill="currentColor"
          d="M3 35h2v3h3v2H5v3H3v-3H0v-2h3zM47 1h2v3h3v2h-3v3h-2V6h-3V4h3zM89 33h2v2h2v2h-2v2h-2v-2h-2v-2h2z"
        />
        <Scene />
      </svg>
    </span>
  )
}
