import { NBodyCanvas } from '@/components/NBodyCanvas'
import type { ReactNode } from 'react'

const WORDS = ['Machine', 'learning', 'that', 'obeys', 'gravity.']

export function Hero({ lead, ctas, media }: { lead: string; ctas: ReactNode; media: ReactNode }) {
  return (
    <header className="wrap">
      <div className="hero">
        <NBodyCanvas />
        <div>
          <h1>
            {WORDS.map((w, i) => (
              <span key={i} className={`word ${w === 'gravity.' ? 'accent' : ''}`}>{w}{i < WORDS.length - 1 ? ' ' : ''}</span>
            ))}
          </h1>
          <p className="lead">{lead}</p>
          <div className="ctas">{ctas}</div>
        </div>
        <figure className="media">{media}</figure>
      </div>
    </header>
  )
}
