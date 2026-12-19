import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CodeXml,
  Copy,
  FileText,
  LayoutTemplate,
  Mail,
  Printer,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react'
import { siGithub } from 'simple-icons'
import { profile, projects, specialties, stack } from '../data/portfolio'
import { Brand } from './Brand'
import { Jobs } from './Jobs'
import { StackList } from './StackList'
import type { Detail, Open } from './details'

const skillIcons = [CodeXml, LayoutTemplate, ShoppingBag]

function Expertise({ open }: { open: Open }) {
  return (
    <>
      <h2>Expertise</h2>
      {specialties.map(({ name }, i) => {
        const Icon = skillIcons[i] ?? Sparkles
        return (
          <button className="skill" key={name} onClick={() => open({ skill: i })}>
            <Icon />
            {name}
            <ChevronRight />
          </button>
        )
      })}
    </>
  )
}

function Contact() {
  const [message, setMessage] = useState('Copy email')
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setMessage('Copied')
    } catch {
      setMessage('Select the address to copy it')
    }
  }
  return (
    <>
      <p>Have a project in mind? Send me a little about what you’re building.</p>
      <div className="email">{profile.email}</div>
      <div className="actions">
        <a className="primary" href={'mailto:' + profile.email}>
          <Mail />
          Write email
        </a>
        <button className="secondary" aria-live="polite" onClick={copy}>
          {message === 'Copied' ? <Check /> : <Copy />}
          {message}
        </button>
      </div>
      <a className="external" href={profile.github} target="_blank" rel="noreferrer">
        <Brand icon={siGithub} />
        GitHub
        <ArrowUpRight />
      </a>
    </>
  )
}

function Details({ detail, open }: { detail: Detail; open: Open }) {
  if (detail === 'expertise') return <Expertise open={open} />
  if (detail === 'resume')
    return (
      <>
        <h2>
          {profile.name} · {profile.role}
        </h2>
        <p>
          {profile.location} · {profile.email}
        </p>
        <p>{profile.bio}</p>
        <h3>Experience</h3>
        <Jobs expanded />
        <h3>Tech Stack</h3>
        <p>{stack.map((item) => item[0]).join(' · ')}</p>
        <div className="actions">
          <a className="primary" href={profile.resume} target="_blank" rel="noreferrer">
            <FileText />
            Open résumé PDF
          </a>
          <button className="secondary" onClick={() => window.print()}>
            <Printer />
            Print this view
          </button>
        </div>
      </>
    )
  if (detail === 'contact')
    return (
      <>
        <h2>Let’s talk</h2>
        <Contact />
      </>
    )
  if (detail === 'stack')
    return (
      <>
        <h2>Tech Stack</h2>
        <StackList />
      </>
    )
  if (detail === 'experience')
    return (
      <>
        <h2>Experience</h2>
        <Jobs expanded />
      </>
    )
  if (detail === 'projects')
    return (
      <>
        <h2>All Projects</h2>
        {projects.map((p, i) => (
          <button key={p.name} className="project-row" onClick={() => open({ project: i })}>
            <img src={p.art} alt="" />
            <span>
              <strong>{p.name}</strong>
              {p.category}
            </span>
            <ChevronRight />
          </button>
        ))}
      </>
    )
  if ('skill' in detail) {
    const skill = specialties[detail.skill]
    return (
      <>
        <h2>{skill.name}</h2>
        <p>{skill.text}</p>
        <button className="secondary" onClick={() => open({ project: skill.project })}>
          Explore {projects[skill.project].name}
          <ArrowRight />
        </button>
      </>
    )
  }
  const p = projects[detail.project]
  return (
    <>
      <img className="cover" alt="" src={p.art} />
      <h2>{p.name}</h2>
      <strong>{p.category}</strong>
      <p>{p.description}</p>
      <ul className="tags">
        {p.tools.map((tool) => (
          <li key={tool}>{tool}</li>
        ))}
      </ul>
      {(p.url || p.repoUrl) && (
        <div className="actions">
          {p.url && (
            <a className="primary" href={p.url} target="_blank" rel="noreferrer">
              Visit project
              <ArrowUpRight />
            </a>
          )}
          {p.repoUrl && (
            <a className="secondary" href={p.repoUrl} target="_blank" rel="noreferrer">
              <Brand icon={siGithub} />
              Source code
            </a>
          )}
        </div>
      )}
    </>
  )
}

export function DetailSurface({
  detail,
  open,
  back,
}: {
  detail: Detail
  open: Open
  back: () => void
}) {
  return (
    <section className="die-face">
      <button className="close" aria-label="Close" onClick={back}>
        <X />
      </button>
      <div className="detail" tabIndex={0}>
        <Details detail={detail} open={open} />
      </div>
    </section>
  )
}

export function PrintResume() {
  return (
    <div className="print-resume detail">
      <Details detail="resume" open={() => {}} />
    </div>
  )
}
