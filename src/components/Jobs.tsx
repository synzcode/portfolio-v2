import { Boxes, Layers3 } from 'lucide-react'
import { experience } from '../data/portfolio'

export function Jobs({ expanded = false }) {
  return (
    <ol className={'jobs' + (expanded ? ' expanded' : '')}>
      {experience.map((job, i) => (
        <li key={job.company}>
          <span className={'company mark' + i} aria-hidden="true">
            {i === 0 ? <Boxes /> : i === 1 ? <div className="loop" /> : <Layers3 />}
          </span>
          <div>
            <strong>{job.role}</strong>
            <span>{job.company}</span>
            <small>{job.period}</small>
            {expanded && <p>{job.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
