"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { scrollState, zoneT, smoothstep, projectsVisibility } from "@/lib/scrollState";
import type { Tier } from "./tier";

// Neural field: 3 model-family clusters of nodes + pulsing edges.
// Cluster 0/1/2 = LSTM / MLP / GNN. GNN cluster sits center-right (flagship, visited last).

interface Node {
  base: THREE.Vector3;
  cluster: number;
  phase: number;
  size: number;
}

const CLUSTER_COLORS = ["#67e8f9", "#a78bfa", "#7dd3fc"]; // cyan / violet / pale cyan

// deterministic LCG — layout identical across loads (no hydration surprises)
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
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

  const { nodes, edgePairs } = useMemo(() => {
    const rnd = lcg(42);
    const ns: Node[] = [];
    for (let c = 0; c < 3; c++) {
      const n = Math.round((count / 3) * (c === 2 ? 1.3 : 0.85)); // GNN cluster denser (flagship)
      for (let i = 0; i < n; i++) {
        ns.push({
          base: new THREE.Vector3(
            clusters[c].x + (rnd() - 0.5) * 4.4,
            clusters[c].y + (rnd() - 0.5) * 3.4,
            clusters[c].z + (rnd() - 0.5) * 4.4,
          ),
          cluster: c,
          phase: rnd() * Math.PI * 2,
          size: 0.05 + rnd() * 0.1,
        });
      }
    }

    const pairs: Array<[number, number]> = [];
    for (let i = 0; i < ns.length; i++) {
      // ring through own cluster + one extra in-cluster edge
      const same = ns.map((n, j) => ({ j, d: n.base.distanceToSquared(ns[i].base), n: n.cluster }))
        .filter((x) => x.j !== i && x.n === ns[i].cluster)
        .sort((a, b) => a.d - b.d);
      pairs.push([i, same[0]?.j ?? (i + 1) % ns.length]);
      if (same[1]) pairs.push([i, same[1].j]);
      // sparse long links across clusters
      if (i % 9 === 0) {
        let j = Math.floor(rnd() * ns.length);
        while (j === i || ns[j].cluster === ns[i].cluster) j = (j + 1) % ns.length;
        pairs.push([i, j]);
      }
    }
    return { nodes: ns, edgePairs: pairs };
  }, [count, clusters]);

  const mesh = useRef<THREE.InstancedMesh>(null);
  const lines = useRef<THREE.LineSegments>(null);
  const cloud = useRef<THREE.Group>(null);
  const nodeMat = useRef<THREE.MeshBasicMaterial>(null);

  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 12, 12), []);
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(edgePairs.length * 6);
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [edgePairs]);

  const lineMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color("#67e8f9") },
        uColorB: { value: new THREE.Color("#a78bfa") },
        uOpacity: { value: 0.55 },
      },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        varying float vPhase;
        void main() {
          vPhase = aPhase;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uOpacity;
        varying float vPhase;
        void main() {
          float flow = 0.5 + 0.5 * sin(uTime * 1.5 + vPhase * 6.2831853);
          vec3 col = mix(uColorA, uColorB, vPhase);
          gl_FragColor = vec4(col, uOpacity * (0.35 + 0.65 * flow));
          #include <colorspace_fragment>
        }
      `,
    });
  }, []);

  // set aPhase per edge endpoint
  useMemo(() => {
    const phases = new Float32Array(edgePairs.length * 2);
    for (let e = 0; e < edgePairs.length; e++) {
      phases[e * 2] = nodes[edgePairs[e][0]].phase / (Math.PI * 2);
      phases[e * 2 + 1] = nodes[edgePairs[e][1]].phase / (Math.PI * 2);
    }
    lineGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  }, [lineGeo, edgePairs, nodes]);

  // current node positions (base + breathing + collapse), reused per frame
  const work = useMemo(() => new THREE.Vector3(), []);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const posAttr = lineGeo.getAttribute("position") as THREE.BufferAttribute;

  useFrame((state) => {
    const { t, zones, mouse, reduced } = scrollState;
    const time = state.clock.elapsedTime;
    const breathe = reduced ? 1 : 1.35;
    const collapse = smoothstep(zoneT(t, zones.contact - 0.05, 1));
    // text-protection envelope: dim the field from capabilities onward (stronger
    // under project cards) so copy always reads over the glow
    const capFade = smoothstep(zoneT(t, zones.caps - 0.12, zones.caps + 0.04));
    const dim = Math.max(0.15, 1 - 0.6 * capFade - 0.15 * projectsVisibility());
    if (nodeMat.current) nodeMat.current.opacity = dim;
    if (lineMat.uniforms.uOpacity) lineMat.uniforms.uOpacity.value = 0.55 * dim;

    if (cloud.current && !reduced && scrollState.mouse.x !== undefined) {
      cloud.current.rotation.y += (mouse.x * 0.06 - cloud.current.rotation.y) * 0.05;
      cloud.current.rotation.x += (-mouse.y * 0.04 - cloud.current.rotation.x) * 0.05;
    }

    nodes.forEach((n, i) => {
      const s = n.size * (1 + (reduced ? 0 : 0.3 * Math.sin(time * breathe + n.phase)));
      work.copy(n.base);
      if (collapse > 0) work.lerp(core, collapse * 0.85);
      m4.makeScale(s, s, s);
      m4.setPosition(work);
      mesh.current?.setMatrixAt(i, m4);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;

    // follow edges
    for (let e = 0; e < edgePairs.length; e++) {
      const a = nodes[edgePairs[e][0]];
      const b = nodes[edgePairs[e][1]];
      work.copy(a.base);
      if (collapse > 0) work.lerp(core, collapse * 0.85);
      posAttr.setXYZ(e * 2, work.x, work.y, work.z);
      work.copy(b.base);
      if (collapse > 0) work.lerp(core, collapse * 0.85);
      posAttr.setXYZ(e * 2 + 1, work.x, work.y, work.z);
    }
    posAttr.needsUpdate = true;
    if (lineMat.uniforms.uTime) lineMat.uniforms.uTime.value = reduced ? 0 : time;
  });

  // fog + instancing; colors set after mount via the useMemo above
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

export default NeuralField;
