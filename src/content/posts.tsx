import type { ReactNode } from "react";

// Blog post bodies, verbatim from the live Vite site (src/pages/Post*.tsx).
// Metadata lives in src/data/portfolio.ts; this map is rendered by /blog/[slug].
// Text below is the published copy — edit only deliberately.

const gpuWalkthrough: ReactNode = (
  <>
    <h1>Train your own neural surrogate for N-body dynamics in an afternoon</h1>
    <p className="meta">2026-11-02 &middot; Harsh Kumar &middot; hands-on companion to the N-body surrogates work</p>

    <p>You don&apos;t need a datacenter to make a neural network learn gravity. You need a simulation, a sliding window, and a model small enough to train before your coffee cools. This post walks through exactly that: a per-body MLP surrogate you can build this afternoon &mdash; and, more importantly, how to <em>evaluate</em> it without fooling yourself, which is where most attempts quietly fail.</p>

    <p>Everything here scales up: the same skeleton is what my thesis work expanded to LSTM and GNN surrogates trained at body counts up to 100. The full benchmark lives at <a className="textlink" href="https://harsh74-2.github.io/N-body-surrogates/">n-body-surrogates</a>; the code below is the minimal sketch you&apos;d write for yourself.</p>

    <h2>Step 0: what you need</h2>
    <ul>
      <li>Python + PyTorch, any recent version</li>
      <li>A simulator (30 lines: leapfrog integration of N bodies, see any celestial mechanics primer &mdash; or use <code>numpy</code> alone)</li>
      <li>A GPU? Not initially. A small per-body MLP trains in minutes on a laptop CPU. Rent one only when you scale to GNNs or thousands of trajectories &mdash; more in Step 6.</li>
    </ul>

    <h2>Step 1: generate trajectories</h2>

    <p>Train on simulated data. Draw N bodies with masses from a chosen initial mass function, random positions and velocities, integrate with leapfrog at fixed &Delta;t, and store per-timestep states <code>(x, y, z, vx, vy, vz)</code>. Freeze the dataset <em>before</em> you train and never regenerate it against a failing model &mdash; a regenerated dataset is a test set you&apos;ll contaminate without noticing.</p>

    <p>Standardize every feature (positions and velocities separately, per axis). Surrogate training is miserable with unstandardized physics: positions span a parsec, velocities a few km/s, and MSE doesn&apos;t care equally about both.</p>

    <h2>Step 2: sliding windows, not whole trajectories</h2>

    <pre><code>{`# W=5 sliding window: each sample is a (W, n_features) history
def make_windows(traj, W=5):
    xs, ys = [], []
    for t in range(W, len(traj) - 1):
        xs.append(traj[t-W:t])   # history
        ys.append(traj[t+1])     # next state
    return np.array(xs), np.array(ys)`}</code></pre>

    <p>This window shape is load-bearing. It matches deployment: at predict time the model always sees the last W states, whatever their source. Keep it identical between training and rollout, or your eval silently measures a different model than the one you trained.</p>

    <h2>Step 3: a per-body MLP</h2>

    <p>The trick that made the thesis work at variable N: model <em>each body independently</em>. Each body&apos;s network input is its own history plus (optionally) a small pooled summary of the others &mdash; masses, distances, relative vectors. One shared network, applied per body, handles N=10 or N=100 with the same parameters.</p>

    <pre><code>{`class PerBodyMLP(nn.Module):
    def __init__(self, in_features=6*5, hidden=128):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_features, hidden), nn.GELU(),
            nn.Linear(hidden, hidden), nn.GELU(),
            nn.Linear(hidden, 6))          # predicts (x,y,z,vx,vy,vz) delta

    def forward(self, window):             # window: (B, W, 6)
        B, W, F = window.shape
        return self.net(window.flatten(start_dim=1))`}</code></pre>

    <p>Predict the <em>delta</em> to the last known state, not the absolute next state &mdash; residues are small, well-behaved, and the model starts near-correct instead of learning &quot;space is big.&quot;</p>

    <h2>Step 4: train</h2>

    <pre><code>{`model = PerBodyMLP().to DEVICE
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)
loss_fn = nn.MSELoss()
for epoch in range(...):
    for xb, yb in loader:      # windows from MANY different trajectories
        xb, yb = xb.to(DEVICE), yb.to(DEVICE)
        pred = xb[:, -1, :6] + model(xb)     # delta on last state
        loss = loss_fn(pred, yb)
        opt.zero_grad(); loss.backward(); opt.step()`}</code></pre>

    <p>Mine your windows from many unrelated trajectories, not one long clip &mdash; window diversity is what makes the model generalize across systems. A few thousand windows is enough; training is minutes on CPU, seconds on any GPU.</p>

    <h2>Step 5: the evaluation that matters</h2>

    <p>This is the step people skip, and it&apos;s the one that separates a demo from a result (details in my <a className="textlink" href="/blog/compounding-cost/">rollout post</a>):</p>

    <ul>
      <li><strong>Feed predictions back.</strong> Predict state t+1 from your window, append <em>your prediction</em>, slide forward. Teacher forcing (appending ground truth) will flatter the model by &times;5&ndash;6 and tell you nothing about deployment.</li>
      <li><strong>Hold out real systems.</strong> If your training data is synthetic disc configurations, test on initial conditions the model never saw a family of &mdash; in the thesis work, real Solar-System ephemerides.</li>
      <li><strong>Report divergence, not just mean error.</strong> A rollout that explodes is a result, not a to-be-suppressed footnote.</li>
    </ul>

    <h2>Step 6: when does renting a GPU actually pay off?</h2>

    <p>Be honest with yourself about the scaling: an MLP on a few thousand windows is a CPU job. GPU rental earns its cost when you (a) move to GNN surrogates &mdash; my GNN was dramatically better in-distribution at high body counts &mdash; (b) widen your dataset to millions of windows, or (c) run sweep after sweep during experiment search. Then an on-demand GPU by the hour beats owning anything, since a couple of dollars of compute covers a full experiment day at the small end.</p>

    <p>Same honesty applies in reverse: before renting anything, spend the laptop minutes and confirm your pipeline is right. The GPU multiplies velocity, not correctness.</p>

    <p>That&apos;s the whole thing: simulate, window, per-body model, honest rollout. If you build something with it, tell me &mdash; and if your rollout finds a failure mode my benchmark doesn&apos;t show, that&apos;s exactly the data I want next.</p>

    <p><a className="textlink" href="https://github.com/Harsh74-2/n-body-surrogates">Full benchmark source (MIT)</a> &middot; <a className="textlink" href="https://harsh74-2.github.io/N-body-surrogates/">Results &amp; audit tables</a></p>

    {/* RunPod referral: earnings from referred usage; see RunPod referral terms. */}
    <p><a className="textlink" href="https://runpod.io?ref=teim9mzm" rel="sponsored">Renting GPUs for your own scaling experiments? Here&apos;s my RunPod link ↗</a> &middot; <em>referral link &mdash; supports the blog at no extra cost to you.</em></p>

    <p><a className="textlink" href="https://ko-fi.com/harsh40194">Support this work on Ko-fi ↗</a></p>
  </>
);

const compoundingCost: ReactNode = (
  <>
    <h1>&times;5 in the dark: what autoregressive rollout actually costs</h1>
    <p className="meta">2026-11-02 &middot; Harsh Kumar &middot; part of the N-body surrogates work</p>

    <p>My bachelor thesis trained neural surrogates - MLP, LSTM, and a graph neural network - to predict gravitational N-body dynamics. The models are good. Test MSE in-distribution sits at 1e-8 to 2e-7 for the MLP and LSTM. If you read only those numbers, you&apos;d conclude the problem is solved.</p>

    <p>It isn&apos;t, and the gap between the two headlines is one number: <strong>autoregressive feedback costs roughly 5&ndash;6&times; in accuracy</strong> - measured, and almost certainly a lower bound.</p>

    <h2>What the models are asked to do</h2>

    <p>Predictions are made one step at a time: the model sees a window of recent states and predicts the next one, which is fed back into the next window. That&apos;s how any real deployment works - the ground truth of the future isn&apos;t available while predicting it. The alternative, rebuilding each window from the reference trajectory, is teacher forcing: it flatters the model, because every step starts from a clean state.</p>

    <p>I measured both, on the same trained checkpoints, across body counts N = 10, 25, 50, 100. The models were trained on a frozen disc initial mass function dataset; the evaluation set is real: seven Solar-System presets built from NASA JPL Horizons ephemerides, with a leapfrog integrator as reference.</p>

    <p>Without feedback (reference-rebuilt windows), checkpoints average about 11&ndash;14% error. With autoregressive feedback, errors compound by a factor of ~4.7&ndash;6.3&times;.</p>

    <div className="note">That factor is a <strong>lower bound</strong>. Rollouts that diverged are excluded from the mean - the full Solar-System preset diverged for <em>every</em> model at <em>every</em> body count. Including them, the picture is worse.</div>

    <h2>No winner, and that was the result</h2>

    <p>Out-of-distribution rollout, averaged over presets with survivors, errors are reported as a percentage of each preset&apos;s characteristic scale length L:</p>

    <table>
      <tr><th>Model</th><th>N=10</th><th>N=25</th><th>N=50</th><th>N=100</th></tr>
      <tr><td>MLP</td><td>66.6%</td><td>68.9%</td><td>64.6%</td><td>65.6%</td></tr>
      <tr><td>LSTM</td><td>64.7%</td><td>70.8%</td><td>64.0%</td><td>diverged</td></tr>
      <tr><td>GNN</td><td>69.3%</td><td>66.7%</td><td>73.0%</td><td>72.2%</td></tr>
    </table>

    <p>Nearly every cell lands in a 63&ndash;73% band. Architecture doesn&apos;t matter. Body count doesn&apos;t matter. The task under feedback is essentially <em>fail-or-plateau</em>: either the rollout holds together for a while, or it comes apart entirely - and while it holds, error accumulates toward roughly two-thirds of the system scale regardless of how carefully the model was built. The N=100 LSTM is the cautionary tale: it diverged outright, and even the &ldquo;stable&rdquo; variant hit 97.9% error on the single preset that survived.</p>

    <p>The GNN does win in-distribution long-horizon drift at high N (8.91e-04 vs much worse for the MLP/LSTM at K=50 rollout steps) - but pays for it in latency, scaling from ~2 ms at N=10 to 33&ndash;68 ms per step at N=100, against the MLP&apos;s ~0.25 ms. And none of that in-distribution advantage survived contact with the real Solar System under feedback.</p>

    <h2>The gotcha that quietly ruins your evaluation</h2>

    <p>One implementation detail cost me a full re-run. My GNN wraps recurrence inside a <code>model.step()</code> method - stateful, convenient, and wrong for out-of-distribution evaluation: it carries internal state across calls in a way that doesn&apos;t match the training-time distribution. The correct protocol is a stateless <strong>sliding window</strong> (W=5 in my setup): always feed the model the last 5 states, take the prediction, append it, slide forward. If your rollout numbers look suspiciously good, check whether the model is leaking internal state that training didn&apos;t teach it.</p>

    <h2>What I&apos;d tell anyone building this</h2>

    <ul>
      <li><strong>Report the compounding factor, not just endpoint error.</strong> &ldquo;11% error&rdquo; and &ldquo;65% error&rdquo; are the same model, with and without feedback. A paper that reports only one is describing deployment conditions it isn&apos;t honest about.</li>
      <li><strong>Report diverged cells.</strong> Excluding the full Solar-System row because &ldquo;everything diverged&rdquo; turns a 6&times; penalty into an optimistic summary. Divergence <em>is</em> the result.</li>
      <li><strong>Teacher forcing is a different experiment.</strong> Fine for diagnosing the model, misleading for estimating deployment accuracy.</li>
      <li><strong>Architectural complexity buys nothing under feedback.</strong> Three very different inductive biases converged to the same plateau. If feedback compounding is the bottleneck, the next dollar goes into the training objective (e.g. rollout/energy-aware losses) or error correction - not a bigger network.</li>
    </ul>

    <p>Full audit: <a className="textlink" href="https://harsh74-2.github.io/N-body-surrogates/">the benchmark pages</a> and <a className="textlink" href="https://github.com/Harsh74-2/n-body-surrogates">source</a>. Numbers above come straight from the result files, post-retrain 2026-09-22.</p>

    <p><em>If this was useful, the best support is building something with the audit methodology and telling me what breaks. Code is MIT-licensed.</em></p>

    <p><a className="textlink" href="https://ko-fi.com/harsh40194">Support this work on Ko-fi ↗</a></p>
  </>
);

const oodChecklist: ReactNode = (
  <>
    <h1>Validating a dynamics surrogate out of distribution (without fooling yourself)</h1>
    <p className="meta">2026-11-02 &middot; Harsh Kumar &middot; distilled from the N-body surrogates audit</p>

    <p>My surrogates scored test MSE of 1e-8 to 2e-7 in-distribution. Pointed at the real Solar System, full-system rollouts diverged for <em>every</em> model I trained, at every body count. Nothing about the in-distribution score predicted that.</p>

    <p>This post is the checklist that gap forced me to build. It&apos;s specific to dynamical-system surrogates (physics, time series, control), but most of it transfers to any model that will see data unlike its training set. Test data comes from seven Solar-System presets built from NASA JPL Horizons ephemerides; training was a synthetic frozen-disc dataset. Every number below is from the public <a className="textlink" href="https://harsh74-2.github.io/N-body-surrogates/">benchmark pages</a>.</p>

    <h2>1. Evaluate in deployment mode, not training mode</h2>

    <p>Training feeds ground-truth history. Deployment feeds the model its own predictions. For my checkpoints the difference was a measured 4.7&ndash;6.3&times; error penalty, and it&apos;s a lower bound because diverged rollouts were excluded from the mean. If your eval loop imports anything from the training loop, audit it - mine had a recurrence hidden inside <code>model.step()</code> that silently mismatched the sliding-window protocol (W=5) the models were actually trained for.</p>

    <h2>2. Use real initial conditions, not resampled training data</h2>

    <p>Held-out test splits of a synthetic dataset measure interpolation, not generalization. Pull real initial states from an independent source - JPL Horizons gives ephemerides for free. The distribution shift this exposes is exactly the one production will see. In my case, OOD single-step error ranged from ~0.3% (best model, solar-system-extended preset) to 25&ndash;30% (inner-planets and sun-earth-only presets) - a spread invisible from in-distribution metrics, which all sat near 1e-8.</p>

    <h2>3. Normalize error by the system&apos;s own scale</h2>

    <p>Raw MSE across systems of different sizes is meaningless: an Earth-and-Sun system has a smaller characteristic length than the full Solar System, so the same absolute error is a different physical failure. I report every error as a percentage of the preset&apos;s scale length L. Deciding which presets are comparable becomes honest instead of decorative.</p>

    <h2>4. Define divergence and count it as data</h2>

    <p>&ldquo;Diverged&rdquo; must be a defined event - mine is error exceeding 100% of L during rollout - and it belongs in the result table, not a footnote. The full Solar-System preset diverged for every model at every N. Suppressing that row would have turned my summary from &ldquo;a 5&ndash;6&times; penalty with complete failure on the hardest preset&rdquo; into a much happier-sounding number that describes nothing a user would experience.</p>

    <h2>5. Beware survivor bias in the mean</h2>

    <p>Most presets kept only two surviving presets (inner planets, sun-earth-only). Averaged over survivors only, the OOD rollout mean looks like a tidy 63&ndash;73% plateau. But the N=100 LSTM-stable averaged 97.9% over a single surviving preset - its &ldquo;mean&rdquo; is one near-death rollout, while the standard variant diverged outright. Always report, per cell, how many presets survived before you read the average.</p>

    <h2>6. Check scaling claims at both ends</h2>

    <p>The model that generalizes best might be the one you can&apos;t afford. My GNN had the best in-distribution long-horizon drift at N=100 (8.91e-04) but per-step latency grew from ~2 ms at N=10 to 33&ndash;68 ms at N=100, against the MLP&apos;s ~0.25 ms flat. If your deployment has a wall clock, latency-at-scale is part of the evaluation, not an implementation footnote.</p>

    <h2>The one-line summary</h2>

    <p>In-distribution scores measure the model. Out-of-distribution rollout measures the <em>system</em> - model plus feedback loop plus data distribution. Only the second number is the product.</p>

    <ul>
      <li><a className="textlink" href="https://harsh74-2.github.io/N-body-surrogates/">Benchmark pages</a> - full rollout and single-step audits</li>
      <li><a className="textlink" href="https://github.com/Harsh74-2/n-body-surrogates">Source code</a> - MIT licensed; the eval harness is reusable on your own dynamics data</li>
      <li><a className="textlink" href="/blog/compounding-cost/">Companion post</a> - what autoregressive feedback costs, measured</li>
    </ul>

    <p><a className="textlink" href="https://ko-fi.com/harsh40194">Support this work on Ko-fi ↗</a></p>
  </>
);

const acknowLaunch: ReactNode = (
  <>
    <h1>Launching Acknow: proof of delivery, without holding anyone&apos;s money</h1>
    <p className="meta">2026-12-15 &middot; Harsh Kumar &middot; the launch post for <a className="textlink" href="https://acknow.dev">acknow.dev</a></p>

    <p>Every freelancer knows the ending of this story: the file is delivered, the client goes quiet, and weeks later the question &ldquo;did you even send it?&rdquo; has no receipt to answer with. Acknow (<a className="textlink" href="https://acknow.dev">acknow.dev</a>) closes that gap. You send the work as a watermarked preview link, the client confirms with one click, and a PDF certificate binds the acknowledgment to the exact bytes you delivered.</p>

    <h2>The part I refuse to do</h2>

    <p>Acknow never touches the money. Payments run entirely on the creator&apos;s own connected Stripe or Razorpay account (bring your own keys); a manual rail records settlements that happened off-platform; and a free track hands over the deliverable with no payment rail at all. I am not becoming a payment intermediary &mdash; in my jurisdiction that would put the product in the payment-aggregator register, and more importantly, custody is where small platforms die. The tool verifies delivery. Money is your business.</p>

    <h2>What the certificate is worth</h2>

    <p>The certificate is a hash, not an opinion. It records the sha256 of the original file together with the acknowledgment, so &ldquo;client X acknowledged this work on this date&rdquo; becomes a checkable claim instead of a screenshot of an email thread. Every acknowledgment link is a one-time HMAC token, hashed at mint and consumed once.</p>

    <h2>Security posture, stated plainly</h2>

    <p>I built this like the answer to &ldquo;what would an auditor look for?&rdquo;</p>

    <ul>
      <li>Postgres row-level security everywhere; only the service role writes sensitive tables, the authenticated user reads only their own rows</li>
      <li>Per-request Content-Security-Policy nonces under <code>strict-dynamic</code> &mdash; no inline script is ever trusted</li>
      <li>Fail-closed webhook verification for three payment providers: an unverified claim does not change state</li>
      <li>Eight adversarial audit rounds, each finding reconciled against source with file-and-line evidence before any fix landed</li>
      <li>338 tests, gated to run in a Docker sandbox</li>
      <li>Sessions capped at three days; the retention sweep deletes client-side data on schedule</li>
    </ul>

    <h2>Design in one sentence</h2>

    <p>Client-facing surfaces are deliberately calm: watermarked previews, one visible action at a time, honest dead-end states. If a link expired or was superseded, the page says exactly that instead of a vague error. The certificate is the brand object: paper and ink over a dark base, no decorative noise.</p>

    <h2>The stack</h2>

    <p>Next.js 16 (App Router, TypeScript strict), Supabase (Postgres RLS, auth, storage) on Vercel, Resend for magic links, BYOK Stripe and Razorpay. No analytics, no tracking cookies &mdash; the storage notice on the site is short because the list of what is stored is short.</p>

    <h2>What is next</h2>

    <p>The product is live now. Launch week is onboarding: the first creators through the flow, every confusion becoming a task, and outreach to agencies that need acknowledgment trails for every handoff. If you want to be one of the first five, start at <a className="textlink" href="https://acknow.dev">acknow.dev</a> or write to support@acknow.dev.</p>

    <p><a className="textlink" href="https://github.com/Harsh74-2">GitHub</a> &middot; <a className="textlink" href="https://harsh74-2.github.io/">Portfolio</a> &middot; <a className="textlink" href="https://ko-fi.com/harsh40194">Support this work on Ko-fi ↗</a></p>
  </>
);

export const POST_BODY: Record<string, ReactNode> = {
  "acknow-launch": acknowLaunch,
  "gpu-walkthrough": gpuWalkthrough,
  "compounding-cost": compoundingCost,
  "ood-checklist": oodChecklist,
};
