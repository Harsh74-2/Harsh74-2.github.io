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

export function ProjectRow({ project, reversed }: { project: Project; reversed?: boolean }) {
  return (
    <div className={`project ${reversed ? 'rev' : ''}`}>
      <div>
        <h3>{project.title}</h3>
        <div className="facts">
          {project.facts.map(f => <Badge key={f} variant="outline">{f}</Badge>)}
        </div>
        <p>{project.blurb}</p>
        <a className="textlink" href={project.href}>{project.linkLabel}</a>
      </div>
      <Spotlight className="media">
        {project.media}
      </Spotlight>
    </div>
  )
}

// the three selected-work rows, copy kept byte-identical from the legacy page
export const PROJECTS: Project[] = [
  {
    title: 'N-body ML Surrogates',
    facts: ['PyTorch', 'GNN', 'LSTM', 'MLP', 'NASA JPL Horizons'],
    blurb: 'Bachelor thesis work. Learned surrogates for gravitational N-body dynamics, trained at body counts from 10 to 100, then validated out of distribution on real Solar-System initial conditions. Includes a rollout-stability benchmark comparing autoregressive compounding across architectures.',
    linkLabel: 'Source and benchmark site',
    href: 'https://github.com/Harsh74-2/N-body-surrogates',
    media: (
      <img src="https://harsh74-2.github.io/N-body-surrogates/plots/real_case/N100_gnn_stable/dashboard.png" alt="Evaluation dashboard for the GNN surrogate on the N=100 stable solar-system preset" width={800} height={600} loading="lazy" />
    ),
  },
  {
    title: 'agentdrift',
    facts: ['Python', 'Evaluation', 'LLM agents', 'Zero dependencies'],
    blurb: 'An eval harness for LLM agents: measures how a single bad tool call compounds along a trajectory until the final answer breaks. Onset-based per-step error estimation, recovery rates, amplification against the independent-error baseline. Validated on a deterministic simulation backend; runs against any OpenAI-compatible model.',
    linkLabel: 'Source',
    href: 'https://github.com/Harsh74-2/agentdrift',
    media: (
      <img src="/assets/agentdrift_report.png" alt="agentdrift report: drift curve for gpt-oss:120b, 56% success at 13.4% per-step error, 0% recovery" width={800} height={600} loading="lazy" />
    ),
  },
  {
    title: 'VR Web App',
    facts: ['React', 'A-Frame', 'Express', 'MongoDB', 'AI guide agent'],
    blurb: 'A virtual-reality tour platform in the browser: 360 panorama viewer with hotspots, plus an AI guide agent backed by a local LLM that answers questions about the tour and teleports the camera on request.',
    linkLabel: 'Source',
    href: 'https://github.com/Harsh74-2/VR-WEB-APP',
    media: (
      <img src="/assets/vr_scene.png" alt="360 panorama view of the VR tour app with green hotspot spheres and the AI guide chat panel" width={800} height={600} loading="lazy" />
    ),
  },
]
