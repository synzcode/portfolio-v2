import { createPortal } from 'react-dom'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  FolderOpen,
  Layers3,
  Mail,
  UserRound,
} from 'lucide-react'
import { profile, projects } from '../data/portfolio'
import { chapters } from '../three/layout'
import { Jobs } from './Jobs'
import { StackList } from './StackList'
import type { Open, Detail } from './details'
import { DetailSurface } from './DetailSurface'

const icons = [UserRound, FolderOpen, Layers3, BriefcaseBusiness, Mail]
export function Panels({
  panels,
  open,
  back,
  path,
}: {
  panels: HTMLElement[]
  open: Open
  back: () => void
  path: { detail: Detail }[]
}) {
  const resume = (
    <button className="secondary" onClick={() => open('resume')}>
      <FileText />
      Resume
    </button>
  )
  const content = [
    <>
      <p>{profile.bio}</p>
      <div className="actions">
        <button className="primary" onClick={() => open('expertise')}>
          Expertise
          <ArrowUpRight />
        </button>
        {resume}
      </div>
    </>,
    <>
      <div className="gallery">
        {projects.slice(0, 3).map((p, i) => (
          <button className="project" key={p.name} onClick={() => open({ project: i })}>
            <img src={p.art} alt="" />
            <span>
              <strong>{p.name}</strong>
              {p.category}
            </span>
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <button className="secondary" onClick={() => open('projects')}>
        View all projects
        <ArrowUpRight />
      </button>
    </>,
    <StackList key="skills" open={open} />,
    <>
      <Jobs />
      <div className="actions">
        <button className="primary" onClick={() => open('experience')}>
          Work history
          <ArrowUpRight />
        </button>
        {resume}
      </div>
    </>,
    <>
      <p>Have a project in mind? Tell me what you’re working on.</p>
      <div className="actions">
        <button className="primary" onClick={() => open('contact')}>
          <Mail />
          {profile.email}
        </button>
      </div>
    </>,
  ]
  return (
    <>
      {chapters.map(([id, label], i) => {
        const Icon = icons[i - 1]
        return (
          <div className="stop" key={id} id={id}>
            {createPortal(
              i === 0 ? (
                <h1 className="identity">
                  {profile.name}
                  <span>{profile.role}</span>
                </h1>
              ) : (
                <>
                  <Icon className="etch" aria-hidden />
                  <section className="panel" aria-labelledby={id + '-title'}>
                    <h2 id={id + '-title'}>
                      <Icon />
                      {label}
                    </h2>
                    {content[i - 1]}
                  </section>
                </>
              ),
              panels[i],
            )}
          </div>
        )
      })}
      {path.map(({ detail }, i) =>
        createPortal(
          <DetailSurface detail={detail} open={open} back={back} />,
          panels[chapters.length + i],
          String(i),
        ),
      )}
    </>
  )
}
