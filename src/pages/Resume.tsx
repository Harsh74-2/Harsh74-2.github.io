import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'

export default function Resume() {
  // legacy behaviour: stagger [data-reveal] siblings by index as they enter
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]')
    els.forEach((el, i) => (el as HTMLElement).style.setProperty('--d', (i % 4) * 0.07 + 's'))
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }, { threshold: 0.12 })
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <>
      <div className="aurora" aria-hidden="true" />
      <Nav variant="resume" />

      <div className="resume-wrap">
        <header className="resume-top">
          <h1>Harsh Kumar</h1>
          <p className="tagline">Machine learning engineer (graduating Nov 2026). Deep learning, rigorous evaluation, simulation. I build models against real physics and measure exactly where they break.</p>
          <div className="contact">
            <a href="mailto:harshkumarr74@gmail.com">harshkumarr74@gmail.com</a>
            <a href="tel:+917988048320">+91 79880 48320</a>
            <a href="https://github.com/Harsh74-2">github.com/Harsh74-2</a>
            <a href="https://www.linkedin.com/in/harsh-kumar-aa55453a2/">linkedin/in/harsh-kumar</a>
            <a href="mailto:harshkumarr74@gmail.com" className="dim">India, open to relocation</a>
          </div>
          <div className="no-print">
            <Button asChild className="no-print"><a href="/resume.pdf" download>Download PDF</a></Button>
            <Button variant="ghost" asChild><a href="index.html">Portfolio</a></Button>
          </div>
          <p className="statline">3 model families &middot; 7 OOD presets &middot; 5-6x feedback penalty &middot; N 10-100</p>
        </header>
      </div>

      <div className="resume-wrap resume-page">
        <section id="education" data-reveal>
          <h2>Education</h2>
          <div className="entry">
            <div className="entry-head">
              <h3>B.Sc. Computer Science</h3>
              <span className="when">Expected November 2026</span>
            </div>
            <div className="where">IU International University of Applied Sciences, Germany</div>
            <ul>
              <li>Coursework focus: machine learning, algorithms, software engineering, mathematics.</li>
            </ul>
          </div>
        </section>

        <section id="thesis" data-reveal>
          <h2>Bachelor Thesis</h2>
          <div className="entry">
            <div className="entry-head">
              <h3>Accelerating Spatial Universe Simulations: A Performance Analysis of Neural Network Surrogates vs. Traditional Algorithmic Models in Python</h3>
              <span className="when">Submitted 25 Sep 2026</span>
            </div>
            <div className="where">IU International University of Applied Sciences, Germany</div>
            <ul>
              <li>Built per-body, <b>variable-N surrogate pipelines in PyTorch</b> (MLP, LSTM, graph neural networks) for 3D gravitational N-body simulation, trained at body counts N = 10, 25, 50 and 100.</li>
              <li>Validated all three architectures <b>out of distribution</b> on real Solar-System initial conditions from <b>NASA JPL Horizons</b> ephemerides across 7 presets.</li>
              <li>Designed the evaluation methodology: held-out test splits, unified metrics across model types, and a rollout-stability benchmark quantifying autoregressive error compounding (~5x higher error with feedback loops).</li>
              <li>Published all results, animations and dashboards as a public benchmark site: <a className="textlink" href="https://harsh74-2.github.io/N-body-surrogates/">harsh74-2.github.io/N-body-surrogates</a>.</li>
            </ul>
          </div>
        </section>

        <section id="projects" data-reveal>
          <h2>Projects</h2>
          <div className="entry">
            <div className="entry-head">
              <h3><a href="https://github.com/Harsh74-2/agentdrift">agentdrift</a></h3>
              <span className="when">github.com/Harsh74-2/agentdrift</span>
            </div>
            <ul>
              <li>Eval harness for LLM agents: measures how single bad tool calls compound along a trajectory until the final answer breaks. Onset-based per-step error estimation, recovery rates, amplification against independent-error baseline. Pure stdlib Python.</li>
              <li><b>Measured</b> gpt-oss:120b at 56% task success with 13.4% per-step error and 0% recovery: the model never corrects its first mistake.</li>
            </ul>
          </div>
          <div className="entry">
            <div className="entry-head">
              <h3><a href="https://github.com/Harsh74-2/N-body-surrogates">N-body-surrogates</a></h3>
              <span className="when">github.com/Harsh74-2/N-body-surrogates</span>
            </div>
            <ul>
              <li>Open benchmark: MLP, LSTM and GNN compared under identical data pipelines, training budgets and unified evaluation, with per-N result pages and animation galleries.</li>
            </ul>
          </div>
          <div className="entry">
            <div className="entry-head">
              <h3><a href="https://github.com/Harsh74-2/VR-WEB-APP">VR Web App</a></h3>
              <span className="when">github.com/Harsh74-2/VR-WEB-APP</span>
            </div>
            <ul>
              <li>Built a VR tour platform end to end (React + A-Frame + Express + MongoDB) that runs entirely in the browser: 360 panorama viewer with hotspots, plus an AI guide agent backed by a local LLM that answers questions and teleports the camera.</li>
            </ul>
          </div>
        </section>

        <section id="skills">
          <h2>Skills</h2>
          <div className="skills">
            <div className="row"><b>ML / DL</b><span>PyTorch, graph neural networks, LSTM / RNN, MLP, training pipelines, OOD validation</span></div>
            <div className="row"><b>Python</b><span>NumPy, data pipelines (npz / json), matplotlib, testing</span></div>
            <div className="row"><b>Engineering</b><span>Git, Linux (WSL2), reproducible experiments, code review</span></div>
            <div className="row"><b>Web</b><span>JavaScript, Three.js / WebGL</span></div>
          </div>
        </section>
      </div>

      <Footer variant="resume" />
    </>
  )
}
