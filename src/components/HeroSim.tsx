import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

/*
  Ink-style 3D N-body hero sim (replaces the hero video).
  Velocity-Verlet (leapfrog family) integrator, normalized units
  (G = 1, M_sun = 1, a in AU), Plummer-softened gravity, drawn in the
  paper-and-ink language: ink orbit rings, depth-green trails, paper bodies.
*/
const PAPER = 0xf3f1ea // panel surface (var(--bg-soft))
const INK = 0x191a1c
const GREEN = 0x0a6e46

const G = 1
const EPS2 = 0.0025 // gravitational softening, squared
const DT = 0.004 // sim substep
const STEPS_PER_FRAME = 6 // inner orbit (a=0.45, T~1.9) ≈ 1.3 s per revolution
const TRAIL = 110 // trail points per body
const ORBIT_SEG = 128 // segments per static orbit ring

// [orbit radius a, mass (M_sun), display radius, plane tilt, start phase]
const PLANETS: [number, number, number, number, number][] = [
  [0.45, 0.022, 0.044, 0.05, 1.1],
  [0.63, 0.011, 0.036, -0.11, 2.7],
  [0.82, 0.048, 0.062, 0.13, 5.3],
  [1.06, 0.03, 0.054, -0.05, 0.4],
  [1.31, 0.016, 0.044, 0.17, 3.9],
  [1.58, 0.007, 0.032, -0.14, 5.9],
]

/*
  ponytail: fixed substeps per frame, so a slow frame runs slightly slow
  (decoration, not measurement). Upgrade path: accumulator with a substep cap.
  Trail fade is color-toward-paper, not per-vertex alpha: LineBasicMaterial
  has no alpha attribute and this reads identically on the flat paper panel.
*/
export function HeroSim() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
      return // no WebGL: the panel stays a quiet paper square
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(PAPER, 0) // page paper shows through, never a dark panel

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 50)
    camera.position.set(1.3, 2.6, 4.2).setLength(5)
    camera.lookAt(0, 0, 0)

    scene.add(new THREE.AmbientLight(0xffffff, 0.9))
    const key = new THREE.DirectionalLight(0xffffff, 3)
    key.position.set(2.5, 3.5, 2)
    scene.add(key)

    // ---------- physics state ----------
    const N = PLANETS.length + 1
    const mass = new Float64Array(N)
    const rad = new Float64Array(N)
    mass[0] = 1
    rad[0] = 0.13 // the sun, ink-dark, the only ink body
    PLANETS.forEach(([, m, r], i) => {
      mass[i + 1] = m
      rad[i + 1] = r
    })

    const px = new Float64Array(N); const py = new Float64Array(N); const pz = new Float64Array(N)
    const vx = new Float64Array(N); const vy = new Float64Array(N); const vz = new Float64Array(N)
    const plane = new THREE.Matrix4()
    const v = new THREE.Vector3()
    PLANETS.forEach(([a, , , inc, ph], i) => {
      const j = i + 1
      mass[j] = PLANETS[i][1]; rad[j] = PLANETS[i][2]
      plane.makeRotationX(inc)
      px[j] = v.set(a * Math.cos(ph), 0, a * Math.sin(ph)).applyMatrix4(plane).x
      py[j] = v.y; pz[j] = v.z
      const speed = Math.sqrt(G * (mass[0] + mass[j]) / a)
      v.set(-Math.sin(ph), 0, Math.cos(ph)).applyMatrix4(plane).multiplyScalar(speed)
      vx[j] = v.x; vy[j] = v.y; vz[j] = v.z
    })
    // cancel net momentum so the barycenter (≈ the sun) stays put
    for (let i = 1; i < N; i++) {
      vx[0] -= mass[i] * vx[i] / mass[0]
      vy[0] -= mass[i] * vy[i] / mass[0]
      vz[0] -= mass[i] * vz[i] / mass[0]
    }

    // acceleration (symmetric pairs, softened) into the *temp* set
    const axA = new Float64Array(N); const ayA = new Float64Array(N); const azA = new Float64Array(N)
    const axB = new Float64Array(N); const ayB = new Float64Array(N); const azB = new Float64Array(N)
    let ax = axA; let ay = ayA; let az = azA
    let tx = axB; let ty = ayB; let tz = azB
    const accel = () => {
      tx.fill(0); ty.fill(0); tz.fill(0)
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = px[j] - px[i]; const dy = py[j] - py[i]; const dz = pz[j] - pz[i]
          const r2 = dx * dx + dy * dy + dz * dz + EPS2
          const inv = G / (r2 * Math.sqrt(r2))
          tx[i] += inv * mass[j] * dx; ty[i] += inv * mass[j] * dy; tz[i] += inv * mass[j] * dz
          tx[j] -= inv * mass[i] * dx; ty[j] -= inv * mass[i] * dy; tz[j] -= inv * mass[i] * dz
        }
      }
    }
    // leapfrog / velocity-Verlet, kick-drift-kick with a half-step kick each side
    const h = 0.5 * DT
    accel(); [ax, tx] = [tx, ax]; [ay, ty] = [ty, ay]; [az, tz] = [tz, az]
    const step = () => {
      for (let i = 0; i < N; i++) {
        vx[i] += ax[i] * h; vy[i] += ay[i] * h; vz[i] += az[i] * h
        px[i] += vx[i] * DT
        py[i] += vy[i] * DT
        pz[i] += vz[i] * DT
      }
      accel()
      for (let i = 0; i < N; i++) {
        vx[i] += tx[i] * h; vy[i] += ty[i] * h; vz[i] += tz[i] * h
      }
      ;[ax, tx] = [tx, ax]; [ay, ty] = [ty, ay]; [az, tz] = [tz, az]
    }

    // ---------- scene: ink rings, green trails, paper bodies ----------
    const disposables: { dispose(): void }[] = []
    const planets = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xe9e5d8, roughness: 0.8 }),
      PLANETS.length,
    )
    planets.frustumCulled = false
    scene.add(planets)
    disposables.push(planets.geometry, planets.material)

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(rad[0], 28, 20),
      new THREE.MeshStandardMaterial({ color: INK, roughness: 0.95 }),
    )
    sun.frustumCulled = false
    scene.add(sun)
    disposables.push(sun.geometry, sun.material)

    // static orbit rings, hairline ink
    const orbitVerts = PLANETS.length * (ORBIT_SEG + 1)
    const orbitPos = new Float32Array(orbitVerts * 3)
    const orbitIdx = new Uint16Array(PLANETS.length * ORBIT_SEG * 2)
    let w = 0; let k = 0
    PLANETS.forEach(([a, , , inc, ph], b) => {
      const base = b * (ORBIT_SEG + 1)
      plane.makeRotationX(inc)
      for (let s = 0; s <= ORBIT_SEG; s++) {
        const th = ph + (s / ORBIT_SEG) * Math.PI * 2
        v.set(a * Math.cos(th), 0, a * Math.sin(th)).applyMatrix4(plane)
        orbitPos[w++] = v.x; orbitPos[w++] = v.y; orbitPos[w++] = v.z
      }
      for (let s = 0; s < ORBIT_SEG; s++) {
        orbitIdx[k++] = base + s; orbitIdx[k++] = base + s + 1
      }
    })
    const orbitGeo = new THREE.BufferGeometry()
    orbitGeo.setIndex(new THREE.BufferAttribute(orbitIdx, 1))
    orbitGeo.setAttribute('position', new THREE.BufferAttribute(orbitPos, 3))
    const orbits = new THREE.LineSegments(
      orbitGeo,
      new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.18 }),
    )
    orbits.frustumCulled = false
    scene.add(orbits)
    disposables.push(orbitGeo, orbits.material)

    // trails: one merged LineSegments, vertices ring-shift per body,
    // color lerps ink-green -> paper with age (reads as fading)
    const trailVerts = N * TRAIL
    const trailPos = new Float32Array(trailVerts * 3)
    const trailCol = new Float32Array(trailVerts * 3)
    const trailIdx = new Uint16Array(N * (TRAIL - 1) * 2)
    k = 0
    for (let i = 0; i < N; i++) {
      const base3 = i * TRAIL * 3
      for (let p = 0; p < TRAIL; p++) {
        trailPos[base3 + p * 3] = px[i]; trailPos[base3 + p * 3 + 1] = py[i]; trailPos[base3 + p * 3 + 2] = pz[i]
      }
      const first = i * TRAIL
      for (let p = 0; p < TRAIL - 1; p++) {
        trailIdx[k++] = first + p; trailIdx[k++] = first + p + 1
      }
    }
    const cNew = new THREE.Color(GREEN)
    const cOld = new THREE.Color(PAPER)
    const cMix = new THREE.Color()
    for (let p = 0; p < TRAIL; p++) {
      cMix.copy(cOld).lerp(cNew, Math.pow(p / (TRAIL - 1), 1.4))
      for (let i = 0; i < N; i++) {
        const o = (i * TRAIL + p) * 3
        trailCol[o] = cMix.r; trailCol[o + 1] = cMix.g; trailCol[o + 2] = cMix.b
      }
    }
    const trailGeo = new THREE.BufferGeometry()
    trailGeo.setIndex(new THREE.BufferAttribute(trailIdx, 1))
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3))
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3))
    const trails = new THREE.LineSegments(
      trailGeo,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }),
    )
    trails.frustumCulled = false
    scene.add(trails)
    disposables.push(trailGeo, trails.material)

    const m4 = new THREE.Matrix4()
    const updateBodies = () => {
      for (let i = 0; i < N; i++) {
        if (i > 0) {
          m4.makeScale(rad[i], rad[i], rad[i]).setPosition(px[i], py[i], pz[i])
          planets.setMatrixAt(i - 1, m4)
        }
      }
      planets.instanceMatrix.needsUpdate = true
      sun.position.set(px[0], py[0], pz[0])
    }
    const updateTrails = () => {
      for (let i = 0; i < N; i++) {
        const base = i * TRAIL * 3
        trailPos.copyWithin(base, base + 3, base + TRAIL * 3)
        trailPos[base + (TRAIL - 1) * 3] = px[i]
        trailPos[base + (TRAIL - 1) * 3 + 1] = py[i]
        trailPos[base + (TRAIL - 1) * 3 + 2] = pz[i]
      }
      trailGeo.getAttribute('position').needsUpdate = true
    }

    const controls = new OrbitControls(camera, canvas)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.minDistance = 2
    controls.maxDistance = 8
    controls.minPolarAngle = 0.15
    controls.maxPolarAngle = Math.PI - 0.15
    controls.rotateSpeed = 0.8
    controls.zoomSpeed = 0.7
    // dev-only handle for automated checks (azimuth, draw calls); tree-shaken from prod
    if (import.meta.env.DEV) {
      ;(window as unknown as Record<string, unknown>).__heroSim = { controls, renderer }
    }

    // canvas-sized, DPR-clamped; ResizeObserver, not a window listener
    const resize = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (!w || !h) return
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      if (reduced) renderer.render(scene, camera)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    if (reduced) {
      // static ink drawing: orbits + bodies + a frozen trail, no loop, no damping
      controls.enableDamping = false
      for (let i = 0; i < 320; i++) { step(); if (i % 4 === 0) updateTrails() }
      updateBodies()
      renderer.render(scene, camera)
      controls.addEventListener('change', () => renderer.render(scene, camera))
      return () => {
        ro.disconnect()
        controls.dispose()
        for (const d of disposables) d.dispose()
        renderer.dispose()
        renderer.forceContextLoss()
      }
    }

    const timer = new THREE.Timer()
    timer.connect(document) // freezes the delta while the tab is hidden
    let visible = true
    let shown = false
    const animate = () => {
      timer.update()
      controls.update(Math.min(timer.getDelta(), 0.05))
      for (let s = 0; s < STEPS_PER_FRAME; s++) step()
      updateBodies()
      updateTrails()
      renderer.render(scene, camera)
    }
    const sync = () => {
      const want = visible && !document.hidden
      if (want === shown) return
      shown = want
      if (want) timer.reset()
      renderer.setAnimationLoop(want ? animate : null)
    }
    const io = new IntersectionObserver((es) => {
      visible = es[0]?.isIntersecting ?? true
      sync()
    }, { threshold: 0 })
    io.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    sync()

    return () => {
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      timer.dispose()
      controls.dispose()
      renderer.setAnimationLoop(null)
      for (const d of disposables) d.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }, [])

  return <canvas ref={ref} className="sim" aria-hidden="true" />
}
