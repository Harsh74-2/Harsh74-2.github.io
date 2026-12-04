import { Badge } from '@/components/ui/badge'
import { Spotlight } from '@/components/Spotlight'

export interface Project {
  title: string
  facts: string[]
  blurb: string
  linkLabel: string
  href: string
  media: React.ReactNode
}

// three deliberately different compositions: flagship (interactive, wide),
// text-forward (no glare, quiet lift), media-first (media leads)
export type ProjectVariant = 'flagship' | 'text' | 'media'

export function ProjectRow({ project, variant }: { project: Project; variant?: ProjectVariant }) {
  const v: ProjectVariant = variant ?? 'text'
  const cls = `project project--${v}`
  const body = (
    <>
      <div>
        <h3>{project.title}</h3>
        <div className="facts">
          {project.facts.map(f => <Badge key={f} variant="outline">{f}</Badge>)}
        </div>
        <p>{project.blurb}</p>
        <a className="textlink" href={project.href}>{project.linkLabel}</a>
      </div>
      {v === 'flagship'
        ? <Spotlight className="media">{project.media}</Spotlight>
        : <figure className="media">{project.media}</figure>}
    </>
  )
  return <div className={cls}>{body}</div>
}

// the three selected-work rows, copy kept byte-identical from the legacy page
export const PROJECTS: Project[] = [
  {
    title: 'N-body ML Surrogates',
    facts: ['PyTorch', 'GNN', 'LSTM', 'MLP', 'NASA JPL Horizons'],
    blurb: 'Bachelor thesis work. Built per-body MLP, LSTM and GNN surrogates in PyTorch for gravitational N-body dynamics at body counts 10–100, then validated them out of distribution on 7 real Solar-System presets from NASA JPL Horizons ephemerides. Measured result: autoregressive feedback costs 5–6× in accuracy — a lower bound, since diverged rollouts were excluded.',
    linkLabel: 'Source and benchmark site',
    href: 'https://github.com/Harsh74-2/N-body-surrogates',
    media: (
      <img src="/assets/n100_dashboard.png" alt="Evaluation dashboard for the GNN surrogate on the N=100 stable solar-system preset" width={800} height={600} loading="lazy" />
    ),
  },
  {
    title: 'agentdrift',
    facts: ['Python', 'Evaluation', 'LLM agents', 'Zero dependencies'],
    blurb: 'Built an eval harness measuring how a single bad tool call compounds along an LLM-agent trajectory until the final answer breaks — onset-based per-step error estimation, recovery rates, amplification against the independent-error baseline. Measured on gpt-oss:120b: 56% task success at 13.4% per-step error with 0% recovery — the model never corrects its first mistake. Pure stdlib Python; runs against any OpenAI-compatible model.',
    linkLabel: 'Source',
    href: 'https://github.com/Harsh74-2/agentdrift',
    media: (
      <img src="/assets/agentdrift_report.png" alt="agentdrift report: drift curve for gpt-oss:120b, 56% success at 13.4% per-step error, 0% recovery" width={800} height={600} loading="lazy" />
    ),
  },
  {
    title: 'VR Web App',
    facts: ['React', 'A-Frame', 'Express', 'MongoDB', 'AI guide agent'],
    blurb: 'Built end to end and deployed in the browser (React, A-Frame, Express, MongoDB — no native install): a 360-panorama VR tour platform with hotspots, plus an AI guide agent backed by a local LLM that answers questions about the tour and teleports the camera on request.',
    linkLabel: 'Source',
    href: 'https://github.com/Harsh74-2/VR-WEB-APP',
    media: (
      <img src="/assets/vr_scene.png" alt="360 panorama view of the VR tour app with green hotspot spheres and the AI guide chat panel" width={800} height={600} loading="lazy" />
    ),
  },
]
