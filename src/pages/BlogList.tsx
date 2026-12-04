import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'

const POSTS = [
  {
    title: 'Train a neural N-body surrogate in an afternoon',
    href: 'gpu-walkthrough/',
    meta: '2026-11-02 · hands-on walkthrough',
    blurb: 'Build a per-body MLP surrogate in PyTorch: simulate, window, train, and evaluate honestly with sliding-window rollout — plus when renting a GPU actually pays off.',
  },
  {
    title: '×5 in the dark: what autoregressive rollout actually costs',
    href: 'compounding-cost/',
    meta: '2026-11-02 · compounding error, N-body surrogates',
    blurb: 'No architecture won long-horizon rollout on my benchmark - every surviving model landed in the same 63–73% error band. The interesting number is the one nobody reports: feedback costs roughly 5–6× accuracy, and that’s a lower bound.',
  },
  {
    title: 'Validate a dynamics surrogate out of distribution',
    href: 'ood-checklist/',
    meta: '2026-11-02 · OOD validation, evaluation checklist',
    blurb: 'A checklist distilled from validating MLP/LSTM/GNN surrogates against real NASA JPL Horizons Solar-System data. Six ways a model looks great in-distribution and fails when pointed at the real sky - and how to catch each one.',
  },
]

export default function BlogList() {
  return (
    <>
      <Nav variant="blog" />
      <section className="list blog-list">
        <h1>Blog</h1>
        <p className="meta">ML for physical dynamics - rollout stability, OOD validation, honest evaluation.</p>
        {/* hierarchy: first post featured large, rest compact; meta as a side rail */}
        {POSTS.map((p, i) => (
          <article key={p.href} className={i === 0 ? 'post--featured' : 'post--compact'}>
            <h2 className="post-title">
              <a className="textlink" href={p.href}>{p.title}</a>
            </h2>
            <p className="post-blurb">{p.blurb}</p>
            <p className="post-meta">{p.meta}</p>
          </article>
        ))}
      </section>
      <Footer variant="blog" />
    </>
  )
}
