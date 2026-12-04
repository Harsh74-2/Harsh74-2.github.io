import { Suspense, lazy } from 'react'
import { Button } from '@/components/ui/button'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/Hero'
import { Ticker } from '@/components/Ticker'
import { ProjectRow, PROJECTS } from '@/components/ProjectRow'
import { Reveal } from '@/components/Reveal'

// three.js is ~142 kB gz; code-split it off the initial hero payload
const HeroSim = lazy(() => import('@/components/HeroSim').then((m) => ({ default: m.HeroSim })))

const STACK = ['Python', 'PyTorch', 'Graph Neural Networks', 'NumPy', 'JavaScript', 'Three.js / WebGL', 'Git', 'Linux / WSL2']

export default function Home() {
  return (
    <>
      <Nav variant="home" />

      <Hero
        lead="I train neural networks against real orbital physics and publish exactly where they break."
        ctas={
          <>
            <Button asChild><a href="#projects">See projects</a></Button>
            <Button variant="ghost" asChild><a href="https://harsh74-2.github.io/N-body-surrogates/">Benchmark results</a></Button>
          </>
        }
        media={
          <Suspense fallback={null}>
            <HeroSim />
          </Suspense>
        }
      />

      <Ticker />

      <section id="projects" className="wrap">
        <Reveal as="h2">Selected work</Reveal>
        <Reveal as="p" delay=".08s" className="sub">
          Three open projects. Every number on the benchmark pages comes from a held-out test split, read straight from the result files.
        </Reveal>
        <ProjectRow project={PROJECTS[0]} variant="flagship" />
        <ProjectRow project={PROJECTS[1]} variant="text" />
        <ProjectRow project={PROJECTS[2]} variant="media" />
      </section>

      <section id="about" className="wrap about">
        <Reveal as="h2">About</Reveal>
        <Reveal as="p" delay=".08s">
          I study computer science at IU International University of Applied Sciences, where my bachelor thesis compared neural surrogates against a leapfrog gravitational integrator. The part I care most about is honest evaluation: held-out test splits, out-of-distribution checks on real ephemeris data, and knowing when a model compounds its own errors.
        </Reveal>
        <Reveal as="p" delay=".14s">
          Currently building agent-evaluation tooling and sharpening the same evaluation discipline on smaller research questions.
        </Reveal>
        <Reveal delay=".2s" className="toolset">
          <p>{STACK.join(', ')}</p>
        </Reveal>
      </section>

      <Footer variant="home" />
    </>
  )
}
