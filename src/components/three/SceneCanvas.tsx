"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { scrollState, zoneT, smoothstep } from "@/lib/scrollState";
import { detectTier, BUDGET, type Tier } from "./tier";
import NeuralField from "./NeuralField";
import ProjectPanels, { PANEL_POSITIONS } from "./ProjectPanels";

// ── world layout ─────────────────────────────────────────────────────────────
const CORE = new THREE.Vector3(0, -0.2, -6); // gravity core (contact zone)
const CLUSTERS = [
  new THREE.Vector3(-4.5, 0.3, -6), // LSTM
  new THREE.Vector3(0, 0.4, -6), // MLP
  new THREE.Vector3(4.5, 0.3, -6), // GNN (flagship)
];

export { CLUSTERS };
export { PANEL_POSITIONS };

type Pose = { p: THREE.Vector3; l: THREE.Vector3 };
const pose = (px: number, py: number, pz: number, lx: number, ly: number, lz: number): Pose => ({
  p: new THREE.Vector3(px, py, pz),
  l: new THREE.Vector3(lx, ly, lz),
});

// Camera path: hero dive → arc around cluster line → slide along panels → pull back to core.
// Poses are shared at zone boundaries, so interpolation across zones stays continuous.
const HERO_A = pose(0, 0.6, 13.5, 0, 0.4, -5);
const HERO_B = pose(0, -0.3, 9, 0, 0.4, -6);
const CAPS_A = HERO_B;
const CAPS_B = pose(3.5, 0.9, 5.5, 4.5, 0.4, -6);
const PROJ_A = CAPS_B;
const PROJ_B = pose(-3.5, 0.9, 5.5, -4.5, 0.6, -3);
const CONTACT_A = PROJ_B;
const CONTACT_B = pose(0, 2.8, 15, 0, -0.2, -6);

function CameraRig() {
  const cur = useRef({ p: new THREE.Vector3(0, 0.6, 13.5), l: new THREE.Vector3(0, 0.4, -5) });
  const lookAt = useRef(new THREE.Vector3(0, 0.4, -5));

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    const { t, zones, mouse, reduced } = scrollState;

    // zone-local eased progress
    const pick = (a: Pose, b: Pose, u: number): void => {
      const e = smoothstep(u);
      cur.current.p.lerpVectors(a.p, b.p, e);
      cur.current.l.lerpVectors(a.l, b.l, e);
    };
    if (t < zones.caps) pick(HERO_A, HERO_B, zoneT(t, 0, zones.caps));
    else if (t < zones.projects) pick(CAPS_A, CAPS_B, zoneT(t, zones.caps, zones.projects));
    else if (t < zones.contact) pick(PROJ_A, PROJ_B, zoneT(t, zones.projects, zones.contact));
    else pick(CONTACT_A, CONTACT_B, smoothstep(zoneT(t, zones.contact, 1)));

    // mouse parallax (offset, never control)
    if (!reduced) {
      cur.current.p.x += mouse.x * 0.7;
      cur.current.p.y -= mouse.y * 0.4;
    }

    const damp = 1 - Math.exp(-5 * dt);
    state.camera.position.lerp(cur.current.p, damp);
    lookAt.current.lerp(cur.current.l, damp);
    state.camera.lookAt(lookAt.current);
  });
  return null;
}

function Core() {
  const ref = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Sprite>(null);
  const texture = useMemo(() => haloTexture(), []);

  useFrame((state) => {
    const k = smoothstep(zoneT(scrollState.t, scrollState.zones.contact - 0.06, 1));
    const pulse = 1 + 0.06 * Math.sin(state.clock.elapsedTime * 2);
    const scale = (scrollState.reduced ? 1 : pulse) * (0.001 + k);
    if (ref.current) ref.current.scale.setScalar(scale);
    if (halo.current) {
      halo.current.scale.setScalar(6.5 * Math.max(scale, 0.35));
      (halo.current.material as THREE.SpriteMaterial).opacity = 0.1 + 0.3 * k;
    }
  });

  return (
    <group position={CORE}>
      <mesh ref={ref}>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshBasicMaterial color="#fbbf24" toneMapped={false} />
      </mesh>
      <sprite ref={halo} scale={6.5}>
        <spriteMaterial map={texture} color="#fbbf24" transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
}

function haloTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function Stars({ tier }: { tier: Tier }) {
  const geo = useMemo(() => {
    const n = BUDGET.particles[tier];
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // deterministic pseudo-galaxy spread
      const r = 9 + ((i * 7919) % 97) / 97 * 12;
      const th = ((i * 104729) % 1000) / 1000 * Math.PI * 2;
      const ph = Math.acos(2 * (((i * 15485863) % 997) / 996) - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = (r * Math.cos(ph)) * 0.6;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 4;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [tier]);

  return (
    <points geometry={geo}>
      <pointsMaterial size={0.045} color="#8ea9ff" transparent opacity={0.5} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

export default function SceneCanvas({
  eventSource,
  eventPrefix,
}: {
  eventSource?: React.RefObject<HTMLElement | null>;
  eventPrefix?: "client" | "page" | "offset" | "layer" | "screen";
}) {
  const tier = useMemo(detectTier, []);
  const high = tier === "high";
  // hard pause when the tab is hidden (rAF also stops, this makes it explicit)
  const [frameloop, setFrameloop] = useState<"always" | "never">("always");
  useEffect(() => {
    const onVis = () => setFrameloop(document.hidden ? "never" : "always");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        eventSource={eventSource as never}
        eventPrefix={eventPrefix}
        frameloop={frameloop}
        camera={{ position: [0, 0.6, 13.5], fov: 42, near: 0.1, far: 60 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ scene, gl }) => {
          scene.fog = new THREE.FogExp2(0x04060f, 0.033);
          scene.background = new THREE.Color(0x04060f);
          gl.toneMapping = THREE.NoToneMapping;
        }}
      >
        <CameraRig />
        <NeuralField tier={tier} clusters={CLUSTERS} core={CORE} />
        <ProjectPanels />
        <Core />
        <Stars tier={tier} />
        {high && (
          <EffectComposer>
            <Bloom intensity={0.9} luminanceThreshold={0.22} luminanceSmoothing={0.2} mipmapBlur radius={0.6} />
            <Vignette darkness={0.72} offset={0.32} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
