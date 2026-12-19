import { Boxes } from 'lucide-react'
import {
  siExpress,
  siJavascript,
  siMongodb,
  siNodedotjs,
  siPostgresql,
  siReact,
  siShopify,
  siTailwindcss,
  siWordpress,
  type SimpleIcon,
} from 'simple-icons'
import { stack } from '../data/portfolio'
import { Brand } from './Brand'
import type { Open } from './details'

const icons: Record<string, SimpleIcon> = {
  JavaScript: siJavascript,
  'React / Next.js': siReact,
  'Node.js': siNodedotjs,
  'Express.js': siExpress,
  'Tailwind CSS': siTailwindcss,
  MongoDB: siMongodb,
  PostgreSQL: siPostgresql,
  WordPress: siWordpress,
  Shopify: siShopify,
}

export function StackList({ open }: { open?: Open }) {
  return (
    <ul className={open ? 'tools' : 'stack-details'}>
      {stack.map(([name, desc], i) => {
        const icon = icons[name]
        const label = (
          <>
            {icon ? <Brand icon={icon} /> : <Boxes />}
            <span>
              {name}
              {!open && <small>{desc}</small>}
            </span>
          </>
        )
        return (
          <li key={name}>
            {open ? (
              <button data-key={i} onClick={() => open('stack')}>
                {label}
              </button>
            ) : (
              label
            )}
          </li>
        )
      })}
    </ul>
  )
}
