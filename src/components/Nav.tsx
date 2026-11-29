const NAV_LINKS = {
  home: [
    { label: 'Projects', href: '#projects' },
    { label: 'Blog', href: 'blog/' },
    { label: 'About', href: '#about' },
    { label: 'Resume', href: 'resume.html' },
    { label: 'GitHub', href: 'https://github.com/Harsh74-2' },
  ],
  blog: [
    { label: 'Projects', href: '/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'About', href: '/#about' },
    { label: 'Resume', href: '/resume.html' },
    { label: 'GitHub', href: 'https://github.com/Harsh74-2' },
  ],
  resume: [
    { label: 'Projects', href: 'index.html#projects' },
    { label: 'About', href: 'index.html#about' },
    { label: 'GitHub', href: 'https://github.com/Harsh74-2' },
  ],
}

export function Nav({ variant }: { variant: 'home' | 'blog' | 'resume' }) {
  const nameHref = variant === 'resume' ? 'index.html' : '/'
  return (
    <nav className={variant === 'resume' ? 'resume-page' : variant === 'blog' ? 'blog-page' : undefined}>
      <div className="wrap">
        <a className="name" href={nameHref}><b>harsh</b>.kumar</a>
        <div className="links">
          {NAV_LINKS[variant].map(l => (
            <a key={l.label} href={l.href} aria-current={variant === 'blog' && l.label === 'Blog' ? 'page' : undefined} className={variant === 'blog' && l.label === 'Blog' ? 'active' : undefined}>
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  )
}
