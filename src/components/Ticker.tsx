const FACTS = [
  <>3 model families under identical training budgets</>,
  <><b>5-6x</b> accuracy cost with autoregressive feedback</>,
  <>7 Solar-System presets from NASA JPL Horizons</>,
  <><b>N = 10..100</b> per-body variable-N surrogates</>,
  <><b>0%</b> task recovery on gpt-oss:120b agent chains</>,
  <>1149 links crawled green on the findings site</>,
]

// kinetic fact marquee - the only one on the page
export function Ticker() {
  const items = [...FACTS, ...FACTS]
  return (
    <div className="ticker" aria-hidden="true">
      <div className="track">
        {items.map((f, i) => <span key={i}>{f}</span>)}
      </div>
    </div>
  )
}
