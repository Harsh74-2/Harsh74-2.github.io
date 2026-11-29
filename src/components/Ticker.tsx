const FACTS = [
  <>3 model families under identical training budgets</>,
  <><b>5-6x</b> accuracy cost with autoregressive feedback</>,
  <>7 Solar-System presets from NASA JPL Horizons</>,
  <><b>N = 10..100</b> per-body variable-N surrogates</>,
  <><b>0%</b> task recovery on gpt-oss:120b agent chains</>,
  <>1149 links crawled green on the findings site</>,
]

// benchmark facts, static row (marquee removed: WCAG 2.2.2 pause-control rule)
export function Ticker() {
  return (
    <div className="ticker">
      <div className="track">
        {FACTS.map((f, i) => <span key={i}>{f}</span>)}
      </div>
    </div>
  )
}
