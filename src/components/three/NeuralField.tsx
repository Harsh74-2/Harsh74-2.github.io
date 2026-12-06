"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { scrollState, zoneT, smoothstep, projectsVisibility } from "@/lib/scrollState";
import type { Tier } from "./tier";

// Neural field: 3 model-family clusters of nodes on slow orbital drift + pulsing edges.
// Cluster 0/1/2 = LSTM / MLP / GNN. Interactions:
//   • hero — cursor acts as a soft gravity well on the orbits
//   • hover project 0 (N-body) — a subset of nodes lag behind their orbit (autoregressive drift)
//   • hover project 1 (agentdrift) — edges speed up and cross-cluster links brighten (branching graph)

const CLUSTER_COLORS = ["#67e8f9", "#a78bfa", "#7dd3fc"]; // cyan / violet / pale cyan

// deterministic LCG — layout identical across loads (no hydration surprises)
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

interface Node {
  r: number; // orbital radius (xz) around its cluster centre
  angle0: number;
  orbSpeed: number; // rad/s, alternating sign
  x: number; // cluster centre xz
  z: number;
  y: number; // base height (no orbital motion on y, just a slow bob)
  cluster: number;
  phase: number;
  size: number;
}

function NeuralField({
  tier,
  clusters,
  core,
}: {
  tier: Tier;
  clusters: THREE.Vector3[];
  core: THREE.Vector3;
}) {
  const count = tier === "high" ? 180 : 60;

  const { nodes, edgePairs, crossFlags } = useMemo(() => {
    const rnd = lcg(42);
    const ns: Node[] = [];
    for (let c = 0; c < 3; c++) {
      const n = Math.round((count / 3) * (c === 2 ? 1.3 : 0.85)); // GNN cluster denser (flagship)
      for (let i = 0; i < n; i++) {
        const dx = (rnd() - 0.5) * 4.4;
        const dz = (rnd() - 0.5) * 4.4;
        ns.push({
          r: Math.hypot(dz, dx),
          angle0: Math.atan2(dz, dx),
          orbSpeed: (0.025 + rnd() * 0.035) * (rnd() > 0.5 ? 1 : -1),
          x: clusters[c].x,
          z: clusters[c].z,
          y: clusters[c].y + (rnd() - 0.5) * 3.4,
          cluster: c,
          phase: rnd() * Math.PI * 2,
          size: 0.05 + rnd() * 0.1,
        });
      }
    }

    const pairs: Array<[number, number]> = [];
    const cross: number[] = [];
    for (let i = 0; i < ns.length; i++) {
      // ring through own cluster + one extra in-cluster edge
      const same = ns
        .map((n, j) => ({ j, d: Math.hypot(ns[j].x - ns[i].x, ns[j].y - ns[i].y), n: ns[j].cluster }))
        .filter((x) => x.j !== i && x.n === ns[i].cluster)
        .sort((a, b) => a.d - b.d);
      pairs.push([i, same[0]?.j ?? (i + 1) % ns.length]);
      cross.push(0);
      if (same[1]) {
        pairs.push([i, same[1].j]);
        cross.push(0);
      }
      // sparse long links across clusters — the branching-graph carriers
      if (i % 9 === 0) {
        let j = Math.floor(rnd() * ns.length);
        while (j === i || ns[j].cluster === ns[i].cluster) j = (j + 1) % ns.length;
        pairs.push([i, j]);
        cross.push(1);
      }
    }
    return { nodes: ns, edgePairs: pairs, crossFlags: cross };
  }, [count, clusters]);

  const mesh = useRef<THREE.InstancedMesh>(null);
  const lines = useRef<THREE.LineSegments>(null);
  const cloud = useRef<THREE.Group>(null);
  const nodeMat = useRef<THREE.MeshBasicMaterial>(null);
  // drift-lag accumulator (project-0 hover) + branch blend (project-1 hover)
  const lag = useRef(new Float32Array(nodes.length));
  const branch = useRef(0);
  const flow = useRef(0);

  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 12, 12), []);
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(edgePairs.length * 6), 3));
    const phases = new Float32Array(edgePairs.length * 2);
    const crossAttr = new Float32Array(edgePairs.length);
    for (let e = 0; e < edgePairs.length; e++) {
      phases[e * 2] = nodes[edgePairs[e][0]].phase / (Math.PI * 2);
      phases[e * 2 + 1] = nodes[edgePairs[e][1]].phase / (Math.PI * 2);
      crossAttr[e] = crossFlags[e];
    }
    g.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    // per-edge cross-cluster flag — needs to reach the fragment shader via each vertex
    const crossPerVert = new Float32Array(edgePairs.length * 2);
    for (let e = 0; e < edgePairs.length; e++) {
      crossPerVert[e * 2] = crossFlags[e];
      crossPerVert[e * 2 + 1] = crossFlags[e];
    }
    g.setAttribute("aCross", new THREE.BufferAttribute(crossPerVert, 1));
    return g;
  }, [edgePairs, crossFlags, nodes]);

  const lineMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPhase: { value: 0 },
        uBranch: { value: 0 },
        uColorA: { value: new THREE.Color("#67e8f9") },
        uColorB: { value: new THREE.Color("#a78bfa") },
        uOpacity: { value: 0.55 },
      },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        attribute float aCross;
        varying float vPhase;
        varying float vCross;
        void main() {
          vPhase = aPhase;
          vCross = aCross;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uPhase;
        uniform float uBranch;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uOpacity;
        varying float vPhase;
        varying float vCross;
        void main() {
          float flow = 0.5 + 0.5 * sin(uPhase * 1.5 + vPhase * 6.2831853);
          vec3 col = mix(uColorA, uColorB, vPhase);
          float boost = 1.0 + uBranch * vCross * 1.3;   // branching: cross-cluster edges brighten
          gl_FragColor = vec4(col * boost, uOpacity * (0.35 + 0.65 * flow) * (0.8 + 0.5 * uBranch * vCross));
          #include <colorspace_fragment>
        }
      `,
    });
  }, []);

  // per-node current positions, reused by the edge pass
  const posArr = useMemo(() => new Float32Array(nodes.length * 3), [nodes.length]);
  const work = useMemo(() => new THREE.Vector3(), []);
  const well = useMemo(() => new THREE.Vector3(), []);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const posAttr = lineGeo.getAttribute("position") as THREE.BufferAttribute;

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    const { t, zones, mouse, reduced, hover } = scrollState;
    const time = state.clock.elapsedTime;
    const breathe = reduced ? 1 : 1.35;
    const collapse = smoothstep(zoneT(t, zones.contact - 0.05, 1));

    // text-protection envelope: dim the field from capabilities onward (stronger
    // under project cards) so copy always reads over the glow
    const capFade = smoothstep(zoneT(t, zones.caps - 0.12, zones.caps + 0.04));
    const dim = Math.max(0.15, 1 - 0.6 * capFade - 0.15 * projectsVisibility());
    if (nodeMat.current) nodeMat.current.opacity = dim;
    if (lineMat.uniforms.uOpacity) lineMat.uniforms.uOpacity.value = 0.55 * dim;

    // cursor gravity well — hero only, decays entering capabilities
    const grav = reduced ? 0 : 1 - smoothstep(zoneT(t, zones.caps - 0.05, zones.caps + 0.05));
    well.set(mouse.x * 4.5, 0.4 - mouse.y * 2.0, -6);

    // hover interactions
    if (hover === 0 && !reduced) {
      for (let i = 0; i < nodes.length; i += 5) {
        lag.current[i] = Math.min(lag.current[i] + dt * 0.22, 0.55); // drift accumulate
      }
    } else {
      for (let i = 0; i < nodes.length; i += 5) lag.current[i] *= 1 - Math.min(1, dt * 3); // spring back
    }
    branch.current += ((hover === 1 && !reduced ? 1 : 0) - branch.current) * Math.min(1, dt * 4);
    flow.current += dt * (reduced ? 0 : 1 + 1.5 * branch.current);
    lineMat.uniforms.uPhase.value = flow.current;
    lineMat.uniforms.uBranch.value = branch.current;

    if (cloud.current && !reduced) {
      cloud.current.rotation.y += (mouse.x * 0.06 - cloud.current.rotation.y) * 0.05;
      cloud.current.rotation.x += (-mouse.y * 0.04 - cloud.current.rotation.x) * 0.05;
    }

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const s = n.size * (1 + (reduced ? 0 : 0.3 * Math.sin(time * breathe + n.phase)));
      const ang = nodeAngle(n, reduced ? 0 : time) - lag.current[i] * 1.5;
      const x = n.x + Math.cos(ang) * n.r;
      const z = n.z + Math.sin(ang) * n.r;
      const y = n.y + (reduced ? 0 : 0.12 * Math.sin(time * 0.5 + n.phase));
      work.set(x, y, z);
      if (grav > 0) work.lerp(well, 0.06 * grav);
      if (collapse > 0) work.lerp(core, collapse * 0.85);
      posArr[i * 3] = work.x;
      posArr[i * 3 + 1] = work.y;
      posArr[i * 3 + 2] = work.z;
      m4.makeScale(s, s, s);
      m4.setPosition(work);
      mesh.current?.setMatrixAt(i, m4);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;

    // edges follow the (possibly lagging) nodes
    const p = posAttr.array as Float32Array;
    for (let e = 0; e < edgePairs.length; e++) {
      const a = edgePairs[e][0];
      const b = edgePairs[e][1];
      p[e * 6] = posArr[a * 3];
      p[e * 6 + 1] = posArr[a * 3 + 1];
      p[e * 6 + 2] = posArr[a * 3 + 2];
      p[e * 6 + 3] = posArr[b * 3];
      p[e * 6 + 4] = posArr[b * 3 + 1];
      p[e * 6 + 5] = posArr[b * 3 + 2];
    }
    posAttr.needsUpdate = true;
  });

  return (
    <group ref={cloud}>
      <instancedMesh
        ref={(r) => {
          if (r && !mesh.current) {
            mesh.current = r;
            const col = new THREE.Color();
            nodes.forEach((n, i) => r.setColorAt(i, col.set(CLUSTER_COLORS[n.cluster])));
            if (r.instanceColor) r.instanceColor.needsUpdate = true;
          }
        }}
        args={[sphereGeo, undefined, count]}
        frustumCulled={false}
      >
        <meshBasicMaterial ref={nodeMat} toneMapped={false} fog vertexColors={false} transparent opacity={1} />
      </instancedMesh>
      <lineSegments ref={lines} frustumCulled={false}>
        <primitive object={lineGeo} attach="geometry" />
        <primitive object={lineMat} attach="material" />
      </lineSegments>
    </group>
  );
}

function nodeAngle(n: Node, time: number): number {
  return n.angle0 + time * n.orbSpeed;
}

export default NeuralField;
