import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'

export function PostShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav variant="blog" />
      <article className="post">{children}</article>
      <Footer variant="blog" />
    </>
  )
}
