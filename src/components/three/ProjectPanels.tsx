"use client";

import * as THREE from "three";
import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { scrollState, projectsVisibility } from "@/lib/scrollState";
import { projects } from "@/data/portfolio";

export const PANEL_POSITIONS = [
  new THREE.Vector3(4, 0.6, -2), // flagship right — camera slides right→left
  new THREE.Vector3(0, 0.6, -2),
  new THREE.Vector3(-4, 0.6, -2),
  new THREE.Vector3(-6.5, 0.6, -2), // 4th slot (Acknow) continues the right→left slide
];

// Faux-glass shader: fresnel rim + faint vertical fill, tinted per project accent.
// Chosen over MeshPhysicalMaterial.transmission deliberately: transmission needs an
// environment map (we ship zero external assets) and costs 3x. This reads the same.
const GLASS_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const GLASS_FRAG = /* glsl */ `
  uniform vec3 uAccent;
  uniform float uStrength;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec2 vUv;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.2);
    vec3 col = mix(vec3(0.61, 0.91, 0.87) * 0.05, uAccent, uStrength * 0.55);
    col += uAccent * f * (0.6 + uStrength);
    float fill = mix(0.16, 0.4, uStrength) * (0.4 + 0.6 * (1.0 - vUv.y));
    gl_FragColor = vec4(col, fill + f * (0.25 + 0.45 * uStrength));
    #include <colorspace_fragment>
  }
`;

const ACCENTS: Record<string, string> = { cyan: "#67e8f9", violet: "#a78bfa", amber: "#fbbf24" };

const PANEL_W = 3.4;
const PANEL_H = 2.2;

// Text/interactive overlay elements "shield" the panels: hovering or clicking copy
// never triggers panel hover or navigation — only unobstructed positions do.
function blocked3d(el: EventTarget | null): boolean {
  if (!(el instanceof Element)) return true;
  return !!el.closest("[data-stop3d],a,button,p,h1,h2,h3,h4,li,td,th,figure,figcaption");
}

function Panel({ index }: { index: number }) {
  const project = projects[index];
  const [hovered, setHovered] = useState(false);
  const group = useRef<THREE.Group>(null);
  const frameMat = useRef<THREE.LineBasicMaterial>(null);
  const barMat = useRef<THREE.MeshBasicMaterial>(null);
  const strength = useRef(0);

  const uniforms = useMemo(
    () => ({ uAccent: { value: new THREE.Color(ACCENTS[project.accent]) }, uStrength: { value: 0 } }),
    [project.accent],
  );

  useFrame((state, dt) => {
    const vis = projectsVisibility();
    // glow when the pointer is over the 3D panel OR the matching HTML card
    const active = hovered || scrollState.hover === index;
    const target = active ? 1 : 0;
    strength.current += (target - strength.current) * Math.min(1, dt * 7);
    uniforms.uStrength.value = strength.current * vis;
    if (frameMat.current) frameMat.current.opacity = (active ? 0.95 : 0.55) * vis;
    if (barMat.current) barMat.current.opacity = 0.7 * vis;
    if (group.current) {
      group.current.visible = vis > 0.01;
      if (!scrollState.reduced) {
        group.current.position.y = PANEL_POSITIONS[index].y + 0.08 * Math.sin(state.clock.elapsedTime * 0.9 + index * 2.1);
      }
    }
  });

  return (
    <group
      ref={group}
      position={[PANEL_POSITIONS[index].x, PANEL_POSITIONS[index].y, PANEL_POSITIONS[index].z]}
      visible={false}
      onPointerOver={(e) => {
        if (blocked3d(e.nativeEvent.target)) return;
        e.stopPropagation();
        setHovered(true);
        scrollState.hover = index;
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        if (scrollState.hover === index) scrollState.hover = null;
        document.body.style.cursor = "auto";
      }}
      onPointerUp={(e) => {
        // ignore clicks that started on overlay UI — cards/links sit in front of the panel
        if (blocked3d(e.nativeEvent.target)) return;
        window.open(project.href, "_blank", "noopener,noreferrer");
      }}
    >
      <mesh>
        <planeGeometry args={[PANEL_W, PANEL_H]} />
        <shaderMaterial
          vertexShader={GLASS_VERT}
          fragmentShader={GLASS_FRAG}
          uniforms={uniforms}
          transparent
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      {/* glowing frame — the bloom carrier */}
      <lineLoop>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[
              new Float32Array([
                -PANEL_W / 2, -PANEL_H / 2, 0,
                PANEL_W / 2, -PANEL_H / 2, 0,
                PANEL_W / 2, PANEL_H / 2, 0,
                -PANEL_W / 2, PANEL_H / 2, 0,
              ]),
              3,
            ]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          ref={frameMat}
          color={ACCENTS[project.accent]}
          transparent
          opacity={0.55}
          toneMapped={false}
        />
      </lineLoop>
      {index === 0 && (
        <mesh position={[0, PANEL_H / 2 + 0.25, 0]}>
          <planeGeometry args={[1.9, 0.06]} />
          <meshBasicMaterial ref={barMat} color={ACCENTS[project.accent]} toneMapped={false} transparent opacity={0.7} />
        </mesh>
      )}
    </group>
  );
}

// NOTE: panels ship the same (cheap) glass shader on both tiers — the glass shader
// is unlit single-pass; tiering affects node/particle counts and postprocessing only.
export default function ProjectPanels() {
  return (
    <group>
      {projects.map((_, i) => (
        <Panel key={i} index={i} />
      ))}
    </group>
  );
}
