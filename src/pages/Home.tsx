import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/Hero'
import { Ticker } from '@/components/Ticker'
import { ProjectRow, PROJECTS } from '@/components/ProjectRow'
import { Reveal } from '@/components/Reveal'

const STACK = ['Python', 'PyTorch', 'Graph Neural Networks', 'NumPy', 'JavaScript', 'Three.js / WebGL', 'Git', 'Linux / WSL2']

export default function Home() {
  return (
    <>
      <div className="aurora" aria-hidden="true" />
      <Nav variant="home" />

      <Hero
        lead="I train neural networks against real orbital physics and publish exactly where they break."
        ctas={
          <>
            <Button asChild><a href="#projects">See projects</a></Button>
            <Button variant="ghost" asChild><a href="https://harsh74-2.github.io/N-body-surrogates/">Benchmark results</a></Button>
            <Button variant="ghost" asChild><a href="https://harsh74-2.github.io/storefront/">I build creator portfolios - see the offer</a></Button>
          </>
        }
        media={
          <video autoPlay muted loop playsInline preload="metadata" aria-hidden="true" src="https://harsh74-2.github.io/N-body-surrogates/animations/N100_gnn_stable_sun_planets_moon/preset_sun_planets_moon_gnn_stable_3d.mp4" />
        }
      />

      <Ticker />

      <section id="projects" className="wrap">
        <Reveal as="h2">Selected work</Reveal>
        <Reveal as="p" delay=".08s" className="sub">
          Three open projects. Every number on the benchmark pages comes from a held-out test split, read straight from the result files.
        </Reveal>
        {PROJECTS.map(p => <ProjectRow key={p.title} project={p} />)}
      </section>

      <section id="about" className="wrap about">
        <Reveal as="h2">About</Reveal>
        <Reveal as="p" delay=".08s">
          I study computer science at IU International University of Applied Sciences, where my bachelor thesis compared neural surrogates against a leapfrog gravitational integrator. The part I care most about is honest evaluation: held-out test splits, out-of-distribution checks on real ephemeris data, and knowing when a model compounds its own errors.
        </Reveal>
        <Reveal as="p" delay=".14s">
          Currently building agent-evaluation tooling and sharpening the same evaluation discipline on smaller research questions.
        </Reveal>
        <Reveal delay=".2s" className="stack">
          {STACK.map(s => <Badge key={s} variant="stack">{s}</Badge>)}
        </Reveal>
      </section>

      <Footer variant="home" />
    </>
  )
}
