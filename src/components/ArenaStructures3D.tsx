"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ARENA_SHRINES, type ArenaShrine } from "@/data/arena";
import {
  buildMonument3D,
  createSharedMonumentMaterials,
  type MonumentBuildResult,
} from "@/lib/monuments3D";

interface ArenaStructures3DProps {
  hoveredId: string | null;
  targetId: string | null;
  visitedIds: Set<string>;
}

interface StructureRig extends MonumentBuildResult {
  shrine: ArenaShrine;
}

interface TreePlacement {
  x: number;
  y: number;
  scale: number;
  biome: "radiant" | "deep" | "dire";
  seed: number;
}

interface TreeRig {
  placement: TreePlacement;
  root: THREE.Group;
  tiers: THREE.Group[];
}

const FOREST_TREES_3D: TreePlacement[] = [
  { x: 4.0, y: 18, scale: 0.96, biome: "deep", seed: 1.1 },
  { x: 5.6, y: 20, scale: 0.72, biome: "radiant", seed: 1.8 },
  { x: 4.5, y: 46, scale: 1.02, biome: "radiant", seed: 2.4 },
  { x: 6.2, y: 49, scale: 0.76, biome: "deep", seed: 2.9 },
  { x: 3.6, y: 53, scale: 0.84, biome: "deep", seed: 3.7 },
  { x: 32.5, y: 12, scale: 0.94, biome: "radiant", seed: 5.1 },
  { x: 34.4, y: 14, scale: 0.72, biome: "deep", seed: 5.7 },
  { x: 37.5, y: 10, scale: 1.0, biome: "deep", seed: 6.3 },
  { x: 24.5, y: 53, scale: 0.92, biome: "radiant", seed: 8.2 },
  { x: 26.2, y: 55.5, scale: 0.76, biome: "deep", seed: 8.9 },
  { x: 23.2, y: 56.5, scale: 0.58, biome: "deep", seed: 9.4 },
  { x: 39.5, y: 68, scale: 0.94, biome: "radiant", seed: 10.4 },
  { x: 41.5, y: 70, scale: 0.74, biome: "deep", seed: 11.1 },
  { x: 38.0, y: 71, scale: 0.58, biome: "radiant", seed: 11.7 },
  { x: 65.5, y: 90, scale: 0.96, biome: "deep", seed: 12.2 },
  { x: 67.6, y: 92, scale: 0.72, biome: "deep", seed: 12.9 },
  { x: 34.5, y: 90, scale: 0.88, biome: "radiant", seed: 14.1 },
  { x: 58.0, y: 20, scale: 0.84, biome: "dire", seed: 15.3 },
  { x: 59.8, y: 22, scale: 0.64, biome: "dire", seed: 15.9 },
  { x: 93.2, y: 40, scale: 0.96, biome: "dire", seed: 16.6 },
  { x: 95.0, y: 44, scale: 0.76, biome: "dire", seed: 17.2 },
  { x: 92.2, y: 87, scale: 0.9, biome: "deep", seed: 18.4 },
];

function createPineFrondGeometry(length: number, width: number) {
  const geo = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    0, 0.05, 0,
    length * 0.42, 0.01, -width * 0.52,
    length, -0.14, 0,
    0, 0.05, 0,
    length, -0.14, 0,
    length * 0.42, 0.01, width * 0.52,
    length * 0.25, 0.02, -width * 0.2,
    length * 0.68, -0.07, -width * 0.48,
    length * 0.82, -0.11, -width * 0.08,
    length * 0.25, 0.02, width * 0.2,
    length * 0.82, -0.11, width * 0.08,
    length * 0.68, -0.07, width * 0.48,
  ]);
  geo.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geo.computeVertexNormals();
  return geo;
}

export default function ArenaStructures3D({
  hoveredId,
  targetId,
  visitedIds,
}: ArenaStructures3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({ hoveredId, targetId, visitedIds });
  stateRef.current = { hoveredId, targetId, visitedIds };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 100);
    camera.position.set(0, 0, 30);
    camera.lookAt(0, 0, 0);

    // Rich 3-Point Dota Monument Lighting
    scene.add(new THREE.AmbientLight(0xd4ecff, 1.3));
    const sun = new THREE.DirectionalLight(0xfff0cc, 2.45);
    sun.position.set(12, 18, 22);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x10e5a0, 1.35);
    rim.position.set(-14, -8, 12);
    scene.add(rim);

    const sharedMats = createSharedMonumentMaterials();

    // Dark Spruce Forest Palette
    const matBark = new THREE.MeshStandardMaterial({
      color: 0x261a12,
      metalness: 0.04,
      roughness: 0.94,
    });
    const matDireBark = new THREE.MeshStandardMaterial({
      color: 0x181514,
      metalness: 0.06,
      roughness: 0.94,
    });

    const pineMats = {
      radiant: [
        new THREE.MeshStandardMaterial({ color: 0x0f1c16, roughness: 0.92, metalness: 0.02, side: THREE.DoubleSide, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x182b21, roughness: 0.9, metalness: 0.02, side: THREE.DoubleSide, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x223b2c, roughness: 0.88, metalness: 0.02, side: THREE.DoubleSide, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x2f4d38, roughness: 0.86, metalness: 0.02, side: THREE.DoubleSide, flatShading: true }),
      ],
      deep: [
        new THREE.MeshStandardMaterial({ color: 0x0c1714, roughness: 0.93, metalness: 0.02, side: THREE.DoubleSide, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x14241e, roughness: 0.91, metalness: 0.02, side: THREE.DoubleSide, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x1d332a, roughness: 0.89, metalness: 0.02, side: THREE.DoubleSide, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x284337, roughness: 0.87, metalness: 0.02, side: THREE.DoubleSide, flatShading: true }),
      ],
      dire: [
        new THREE.MeshStandardMaterial({ color: 0x0e1413, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x161f1e, roughness: 0.92, metalness: 0.04, side: THREE.DoubleSide, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x1f2b28, roughness: 0.9, metalness: 0.04, side: THREE.DoubleSide, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0x293834, roughness: 0.88, metalness: 0.04, side: THREE.DoubleSide, flatShading: true }),
      ],
    };

    const tierFrondGeos = [
      createPineFrondGeometry(0.76, 0.44),
      createPineFrondGeometry(0.68, 0.4),
      createPineFrondGeometry(0.58, 0.36),
      createPineFrondGeometry(0.47, 0.31),
      createPineFrondGeometry(0.35, 0.25),
      createPineFrondGeometry(0.24, 0.18),
    ];

    // --- BUILD 22 REALISTIC FEATHERY 3D DOTA SPRUCE TREES ---
    const treeRigs: TreeRig[] = FOREST_TREES_3D.map((placement) => {
      const root = new THREE.Group();
      scene.add(root);

      const iso = new THREE.Group();
      iso.rotation.x = 0.72;
      iso.rotation.y = (placement.seed * 1.9) % (Math.PI * 2);
      iso.scale.setScalar(placement.scale * 0.84);
      root.add(iso);

      const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.68, 16), sharedMats.matShadow);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = -0.02;
      iso.add(shadow);

      const palette = pineMats[placement.biome];
      const bark = placement.biome === "dire" ? matDireBark : matBark;
      const tiers: THREE.Group[] = [];

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.115, 1.85, 6), bark);
      trunk.position.y = 0.92;
      iso.add(trunk);

      const whorlSpecs = [
        { count: 7, dy: 0.42, matIdx: 0 },
        { count: 7, dy: 0.29, matIdx: 1 },
        { count: 6, dy: 0.28, matIdx: 1 },
        { count: 6, dy: 0.26, matIdx: 2 },
        { count: 5, dy: 0.24, matIdx: 2 },
        { count: 5, dy: 0.22, matIdx: 3 },
      ];

      let parentGroup: THREE.Group = iso;
      whorlSpecs.forEach((spec, tIdx) => {
        const pivot = new THREE.Group();
        pivot.position.y = spec.dy;
        parentGroup.add(pivot);

        const frondGeo = tierFrondGeos[tIdx];
        const frondMat = palette[spec.matIdx];

        for (let b = 0; b < spec.count; b++) {
          const angle =
            (b / spec.count) * Math.PI * 2 +
            tIdx * 0.65 +
            Math.sin(placement.seed + b * 2.1) * 0.18;
          const frond = new THREE.Mesh(frondGeo, frondMat);
          frond.rotation.y = angle;
          frond.rotation.z = -0.14 - (tIdx === 0 ? 0.1 : 0) + Math.cos(placement.seed + b) * 0.06;
          frond.rotation.x = Math.sin(placement.seed * 2 + b) * 0.12;
          pivot.add(frond);
        }

        if (tIdx === whorlSpecs.length - 1) {
          const spireTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 5), palette[3]);
          spireTip.position.y = 0.2;
          pivot.add(spireTip);
        }

        tiers.push(pivot);
        parentGroup = pivot;
      });

      return { placement, root, tiers };
    });

    // --- BUILD ALL 6 AAA ANIMATED MONUMENTS FROM SHARED BUILDER ---
    const rigs: StructureRig[] = ARENA_SHRINES.map((shrine) => {
      const built = buildMonument3D(shrine, sharedMats);
      scene.add(built.root);
      return { shrine, ...built };
    });

    // Exact 1:1 coordinate sync
    let viewWidth = 1;
    let viewHeight = 1;
    const syncSize = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;

      const pxPerUnit = Math.max(28, Math.min(44, h / 17.5));
      viewWidth = w / pxPerUnit;
      viewHeight = h / pxPerUnit;
      camera.left = -viewWidth / 2;
      camera.right = viewWidth / 2;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();

      rigs.forEach(({ shrine, root }) => {
        const wx = (shrine.x / 100 - 0.5) * viewWidth;
        const wy = (0.5 - shrine.y / 100) * viewHeight - 0.48;
        root.position.set(wx, wy, 2);
      });

      treeRigs.forEach(({ placement, root }) => {
        const wx = (placement.x / 100 - 0.5) * viewWidth;
        const wy = (0.5 - placement.y / 100) * viewHeight - 0.2;
        root.position.set(wx, wy, -1);
      });
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    let rafId = 0;
    const start = performance.now();

    const renderLoop = (now: number) => {
      const t = (now - start) / 1000;
      const { hoveredId: hId, targetId: tId, visitedIds: vSet } = stateRef.current;

      treeRigs.forEach(({ placement, tiers }) => {
        const spatialPhase = placement.x * 0.065 + placement.y * 0.03;
        const primaryWind = Math.sin(t * 1.45 - spatialPhase);
        const gustPulse = Math.max(0, Math.sin(t * 0.55 - spatialPhase * 0.7)) * 1.15;
        const microFlutter = Math.sin(t * 4.2 + placement.seed * 4.1) * 0.25;
        const windForce = (primaryWind * 0.65 + gustPulse + microFlutter) * 0.065;

        tiers.forEach((tier, idx) => {
          const lag = Math.sin(t * 1.5 - spatialPhase - idx * 0.28) * 0.022;
          const flex = 0.3 + idx * 0.22;
          tier.rotation.z = -(windForce * flex + lag);
          tier.rotation.x = (windForce * 0.45 + lag * 0.5) * flex;
        });
      });

      rigs.forEach((rig) => {
        const isHovered = hId === rig.shrine.id;
        const isTarget = tId === rig.shrine.id;
        const isVisited = vSet.has(rig.shrine.id);
        const boost = isHovered || isTarget ? 1 : 0;

        rig.animate(t, boost);

        rig.outerSeal.rotation.y = t * (0.38 + boost * 0.85);
        rig.innerSeal.rotation.z = -t * (0.72 + boost * 1.2);

        const targetScale = isHovered ? 1.11 : isTarget ? 1.07 : 1.0;
        rig.root.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);

        rig.coreMat.emissiveIntensity =
          isHovered || isTarget
            ? 2.45 + Math.sin(t * 6) * 0.38
            : isVisited
              ? 1.85
              : 1.45;

        rig.sealMat.opacity =
          isHovered || isTarget
            ? 0.94
            : isVisited
              ? 0.65
              : 0.38;

        const sealPulse =
          isHovered || isTarget ? 1.12 + Math.sin(t * 5) * 0.06 : 1.0 + Math.sin(t * 2) * 0.02;
        rig.outerSeal.scale.set(sealPulse, 1, sealPulse);

        rig.beamMat.opacity =
          isHovered || isTarget
            ? 0.24 + Math.sin(t * 5.5) * 0.06
            : isVisited
              ? 0.12 + Math.sin(t * 2.2) * 0.03
              : 0.07 + Math.sin(t * 2.0) * 0.02;
        rig.beam.rotation.y = t * 0.6;
      });

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10"
    />
  );
}
