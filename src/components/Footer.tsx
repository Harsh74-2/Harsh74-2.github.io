const HOME_LINKS = [
  { label: 'harshkumarr74@gmail.com', href: 'mailto:harshkumarr74@gmail.com' },
  { label: 'GitHub', href: 'https://github.com/Harsh74-2' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/harsh-kumar-aa55453a2/' },
  { label: 'Benchmark site', href: 'https://harsh74-2.github.io/N-body-surrogates/' },
  { label: 'Projects', href: '#projects' },
]

const BLOG_LINKS = [
  { label: 'Portfolio', href: '/' },
  { label: 'Benchmark site', href: 'https://harsh74-2.github.io/N-body-surrogates/' },
  { label: 'GitHub', href: 'https://github.com/Harsh74-2' },
]

export function Footer({ variant }: { variant: 'home' | 'blog' | 'resume' }) {
  if (variant === 'resume') {
    return (
      <footer className="resume-footer resume-wrap">
        Harsh Kumar &middot; <a href="mailto:harshkumarr74@gmail.com">harshkumarr74@gmail.com</a> &middot;{' '}
        <a href="https://github.com/Harsh74-2">GitHub</a> &middot;{' '}
        <a href="https://www.linkedin.com/in/harsh-kumar-aa55453a2/">LinkedIn</a> &middot;{' '}
        <a href="https://harsh74-2.github.io/N-body-surrogates/">Benchmark</a>
      </footer>
    )
  }
  if (variant === 'blog') {
    return (
      <footer>
        <div className="wrap">
          <div className="links">
            {BLOG_LINKS.map(l => <a key={l.label} href={l.href}>{l.label}</a>)}
            <a href="https://ko-fi.com/harsh40194" className="support">Support this work ↗</a>
          </div>
          <span className="fine">&copy; 2026 Harsh Kumar</span>
        </div>
      </footer>
    )
  }
  return (
    <footer>
      <div className="wrap">
        <div className="links">
          {HOME_LINKS.map(l => <a key={l.label} href={l.href}>{l.label}</a>)}
        </div>
        <span className="fine">Harsh Kumar</span>
      </div>
    </footer>
  )
}
