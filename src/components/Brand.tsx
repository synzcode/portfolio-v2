import type { SimpleIcon } from 'simple-icons'

export function Brand({ icon }: { icon: SimpleIcon }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d={icon.path} />
    </svg>
  )
}
