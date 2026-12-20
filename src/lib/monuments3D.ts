import * as THREE from "three";
import { ARENA_SHRINES, type ArenaShrine } from "@/data/arena";

export interface SharedMonumentMaterials {
  matStone: THREE.MeshStandardMaterial;
  matObsidian: THREE.MeshStandardMaterial;
  matMarble: THREE.MeshStandardMaterial;
  matGold: THREE.MeshStandardMaterial;
  matCopper: THREE.MeshStandardMaterial;
  matShadow: THREE.MeshBasicMaterial;
}

export interface MonumentBuildResult {
  root: THREE.Group;
  outerSeal: THREE.Group;
  innerSeal: THREE.Mesh;
  sealMat: THREE.MeshBasicMaterial;
  beamMat: THREE.MeshBasicMaterial;
  beam: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  animate: (t: number, boost: number) => void;
}

export function createSharedMonumentMaterials(): SharedMonumentMaterials {
  return {
    matStone: new THREE.MeshStandardMaterial({
      color: 0x262f3e,
      metalness: 0.44,
      roughness: 0.52,
    }),
    matObsidian: new THREE.MeshStandardMaterial({
      color: 0x121824,
      metalness: 0.72,
      roughness: 0.28,
    }),
    matMarble: new THREE.MeshStandardMaterial({
      color: 0xc2ccd6,
      metalness: 0.2,
      roughness: 0.46,
    }),
    matGold: new THREE.MeshStandardMaterial({
      color: 0xe4bf52,
      metalness: 0.88,
      roughness: 0.2,
    }),
    matCopper: new THREE.MeshStandardMaterial({
      color: 0xc87d3b,
      metalness: 0.82,
      roughness: 0.26,
    }),
    matShadow: new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.54,
    }),
  };
}

function createRisingMotes(
  parent: THREE.Group,
  count: number,
  radius: number,
  maxHeight: number,
  colorHex: number
) {
  const moteGeo = new THREE.OctahedronGeometry(0.055, 0);
  const motes: {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    offset: number;
    r: number;
    speed: number;
  }[] = [];

  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
    });
    const mesh = new THREE.Mesh(moteGeo, mat);
    parent.add(mesh);
    motes.push({
      mesh,
      mat,
      offset: i / count,
      r: radius * (0.65 + (i % 3) * 0.2),
      speed: 0.34 + (i % 4) * 0.07,
    });
  }

  return (t: number, boost: number) => {
    const mult = 1 + boost * 1.1;
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const p = (t * m.speed * mult + m.offset) % 1;
      const angle = t * 1.6 * mult + m.offset * Math.PI * 6;
      const rad = m.r * (1 - p * 0.35);
      m.mesh.position.set(
        Math.cos(angle) * rad,
        0.18 + p * maxHeight,
        Math.sin(angle) * rad
      );
      m.mesh.rotation.y = t * 4;
      const fade = Math.sin(p * Math.PI);
      const sc = (0.55 + fade * 0.75) * (1 + boost * 0.25);
      m.mesh.scale.setScalar(sc);
      m.mat.opacity = fade * (0.65 + boost * 0.3);
    }
  };
}

/**
 * Builds the exact 3D Dota 2 Arcane Monument for a given shrine.
 * Shared between the live 3D battlefield and the Q-F skill icon snapshotter so they match 1:1.
 */
export function buildMonument3D(
  shrine: ArenaShrine,
  mats: SharedMonumentMaterials,
  options?: { isoTilt?: boolean; scaleOverride?: number }
): MonumentBuildResult {
  const { matStone, matObsidian, matMarble, matGold, matCopper, matShadow } = mats;
  const accentColor = new THREE.Color(shrine.accent);
  const accentHex = accentColor.getHex();
  const hotCoreHex = accentColor.clone().lerp(new THREE.Color(0xffffff), 0.55).getHex();

  const coreMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.75,
    metalness: 0.2,
    roughness: 0.12,
  });

  const hotCoreMat = new THREE.MeshStandardMaterial({
    color: hotCoreHex,
    emissive: hotCoreHex,
    emissiveIntensity: 2.2,
    metalness: 0.1,
    roughness: 0.08,
  });

  const wireMat = new THREE.MeshBasicMaterial({
    color: hotCoreHex,
    wireframe: true,
    transparent: true,
    opacity: 0.45,
  });

  const root = new THREE.Group();
  const iso = new THREE.Group();
  if (options?.isoTilt !== false) {
    iso.rotation.x = 0.72;
    iso.rotation.y = 0.28;
  }
  root.add(iso);

  const scaleFactor =
    options?.scaleOverride ?? (shrine.isFeatured ? 1.2 : 1.05);
  iso.scale.setScalar(scaleFactor);

  // Ground shadow
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.18, 28), matShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  iso.add(shadow);

  // Dual counter-rotating carved arcane ground seals
  const sealMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });

  const outerSeal = new THREE.Group();
  outerSeal.position.y = 0.03;
  iso.add(outerSeal);

  const outerRingMesh = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.12, 32), sealMat);
  outerRingMesh.rotation.x = -Math.PI / 2;
  outerSeal.add(outerRingMesh);

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.045), matGold);
    tick.position.set(Math.cos(a) * 1.08, 0.01, Math.sin(a) * 1.08);
    tick.rotation.y = -a;
    outerSeal.add(tick);
  }

  const innerSeal = new THREE.Mesh(new THREE.RingGeometry(0.84, 0.9, 6), sealMat);
  innerSeal.rotation.x = -Math.PI / 2;
  innerSeal.position.y = 0.035;
  iso.add(innerSeal);

  // Translucent vertical light-beam
  const beamMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.65, 2.5, 16, 1, true),
    beamMat
  );
  beam.position.y = 1.25;
  iso.add(beam);

  const animateMotes = createRisingMotes(iso, 8, 0.85, 2.25, hotCoreHex);
  let animateCustom: (t: number, boost: number) => void = () => {};

  if (shrine.icon === "fountain") {
    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.08, 0.2, 8), matStone);
    base1.position.y = 0.1;
    iso.add(base1);

    const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.89, 0.16, 8), matMarble);
    base2.position.y = 0.28;
    iso.add(base2);

    const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 24), coreMat);
    pool.position.y = 0.36;
    iso.add(pool);

    const waterRipples: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
    for (let i = 0; i < 3; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: hotCoreHex,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      });
      const rMesh = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.22, 24), rMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.y = 0.4;
      iso.add(rMesh);
      waterRipples.push({ mesh: rMesh, mat: rMat });
    }

    const flames: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.105, 0.88, 8), matMarble);
      col.position.set(Math.cos(a) * 0.68, 0.78, Math.sin(a) * 0.68);
      iso.add(col);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.24), matGold);
      cap.position.set(Math.cos(a) * 0.68, 1.24, Math.sin(a) * 0.68);
      iso.add(cap);

      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), hotCoreMat);
      flame.scale.set(0.75, 1.45, 0.75);
      flame.position.set(Math.cos(a) * 0.68, 1.4, Math.sin(a) * 0.68);
      iso.add(flame);
      flames.push(flame);
    }

    const halo1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 8, 24), matGold);
    halo1.rotation.x = Math.PI / 2;
    halo1.position.y = 1.26;
    iso.add(halo1);

    const halo2 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 8, 20), hotCoreMat);
    halo2.position.y = 1.15;
    iso.add(halo2);

    const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), coreMat);
    heart.scale.set(0.85, 1.4, 0.85);
    heart.position.y = 1.05;
    iso.add(heart);

    const heartCage = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), wireMat);
    heartCage.position.y = 1.05;
    iso.add(heartCage);

    animateCustom = (t, boost) => {
      const sp = 1 + boost * 1.4;
      heart.rotation.y = t * 1.9 * sp;
      heart.position.y = 1.05 + Math.sin(t * 2.8) * 0.1;
      heartCage.rotation.y = -t * 1.3 * sp;
      heartCage.rotation.z = t * 0.7;
      heartCage.position.y = heart.position.y;
      halo1.rotation.z = t * 0.6 * sp;
      halo2.rotation.x = Math.PI / 2 + Math.sin(t * 1.8) * 0.35;
      halo2.rotation.y = t * 1.4 * sp;

      flames.forEach((f, idx) => {
        f.rotation.y = t * 3.5 + idx;
        const fl = 0.85 + Math.sin(t * 7.5 + idx * 1.6) * 0.25;
        f.scale.set(0.75, 1.35 * fl, 0.75);
      });

      waterRipples.forEach((wr, idx) => {
        const p = (t * 0.55 * sp + idx / 3) % 1;
        const s = 0.7 + p * 2.4;
        wr.mesh.scale.set(s, s, 1);
        wr.mat.opacity = Math.sin(p * Math.PI) * 0.65;
      });
    };
  } else if (shrine.icon === "incident") {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.96, 0.26, 8), matStone);
    plinth.position.y = 0.13;
    iso.add(plinth);

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.58, 1.24, 8), matObsidian);
    spire.position.y = 0.84;
    iso.add(spire);

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.34), matStone);
      buttress.position.set(Math.cos(a) * 0.52, 0.56, Math.sin(a) * 0.52);
      buttress.rotation.y = -a + Math.PI / 2;
      buttress.rotation.x = 0.22;
      iso.add(buttress);

      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.08), coreMat);
      vent.position.set(Math.cos(a) * 0.44, 0.82, Math.sin(a) * 0.44);
      vent.rotation.y = -a;
      iso.add(vent);
    }

    const crownGroup = new THREE.Group();
    crownGroup.position.y = 1.44;
    iso.add(crownGroup);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.065, 8, 12), matGold);
    collar.rotation.x = Math.PI / 2;
    crownGroup.add(collar);

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const prong = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.13), matGold);
      prong.position.set(Math.cos(a) * 0.38, 0.24, Math.sin(a) * 0.38);
      prong.rotation.z = -Math.cos(a) * 0.28;
      prong.rotation.x = Math.sin(a) * 0.28;
      crownGroup.add(prong);
    }

    const innerOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), hotCoreMat);
    innerOrb.position.y = 1.82;
    iso.add(innerOrb);

    const outerCage = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 0), wireMat);
    outerCage.position.y = 1.82;
    iso.add(outerCage);

    const sentinelOrbit = new THREE.Group();
    sentinelOrbit.position.y = 1.82;
    iso.add(sentinelOrbit);

    const satellite = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), matGold);
    satellite.position.set(0.64, 0, 0);
    sentinelOrbit.add(satellite);

    const scanMat = new THREE.MeshBasicMaterial({
      color: hotCoreHex,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    const scanRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.48, 24), scanMat);
    scanRing.rotation.x = -Math.PI / 2;
    scanRing.position.y = 1.82;
    iso.add(scanRing);

    animateCustom = (t, boost) => {
      const sp = 1 + boost * 1.8;
      crownGroup.rotation.y = t * 0.75 * sp;
      innerOrb.rotation.y = t * 2.4 * sp;
      innerOrb.position.y = 1.82 + Math.sin(t * 3.2) * 0.09;
      outerCage.rotation.y = -t * 1.7 * sp;
      outerCage.rotation.x = t * 1.1;
      outerCage.position.y = innerOrb.position.y;
      sentinelOrbit.rotation.y = t * 2.8 * sp;
      sentinelOrbit.rotation.z = Math.sin(t * 1.8) * 0.3;

      const p = (t * 0.6 * sp) % 1;
      const sc = 0.85 + p * 1.7;
      scanRing.scale.set(sc, sc, 1);
      scanMat.opacity = (1 - p) * (0.55 + boost * 0.35);
    };
  } else if (shrine.icon === "iam") {
    const vaultBase = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.98, 0.3, 6), matObsidian);
    vaultBase.position.y = 0.15;
    iso.add(vaultBase);

    const trimHex = new THREE.Mesh(new THREE.CylinderGeometry(0.91, 0.91, 0.08, 6), matGold);
    trimHex.position.y = 0.32;
    iso.add(trimHex);

    const pylonMats: THREE.MeshStandardMaterial[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.44, 6), matStone);
      pylon.position.set(Math.cos(a) * 0.78, 0.52, Math.sin(a) * 0.78);
      iso.add(pylon);

      const pMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 1.4,
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), pMat);
      gem.position.set(Math.cos(a) * 0.78, 0.8, Math.sin(a) * 0.78);
      iso.add(gem);
      pylonMats.push(pMat);
    }

    const innerPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.52, 0.5, 6), matStone);
    innerPedestal.position.y = 0.58;
    iso.add(innerPedestal);

    const gyro1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.052, 8, 28), matGold);
    gyro1.position.y = 1.38;
    iso.add(gyro1);

    const gyro2 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.044, 8, 24), coreMat);
    gyro2.position.y = 1.38;
    iso.add(gyro2);

    const gyro3 = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.032, 8, 20), hotCoreMat);
    gyro3.position.y = 1.38;
    iso.add(gyro3);

    const keyCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), hotCoreMat);
    keyCore.scale.set(0.8, 1.5, 0.8);
    keyCore.position.y = 1.38;
    iso.add(keyCore);

    const lockShell = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), wireMat);
    lockShell.position.y = 1.38;
    iso.add(lockShell);

    animateCustom = (t, boost) => {
      const sp = 1 + boost * 1.9;
      gyro1.rotation.x = t * 1.0 * sp;
      gyro1.rotation.y = t * 0.7 * sp;
      gyro2.rotation.y = -t * 1.6 * sp;
      gyro2.rotation.z = t * 1.2 * sp;
      gyro3.rotation.x = -t * 2.1 * sp;
      gyro3.rotation.z = -t * 1.4 * sp;

      keyCore.rotation.y = t * 2.4 * sp;
      keyCore.position.y = 1.38 + Math.sin(t * 2.8) * 0.08;
      lockShell.rotation.y = -t * 1.5 * sp;
      lockShell.position.y = keyCore.position.y;
      const lockScale = 1 + boost * 0.18 + Math.sin(t * 4) * 0.04;
      lockShell.scale.setScalar(lockScale);

      pylonMats.forEach((pm, idx) => {
        const wave = Math.sin(t * 4.5 * sp - idx * (Math.PI / 3));
        pm.emissiveIntensity = 0.8 + Math.max(0, wave) * (2.2 + boost * 1.4);
      });
    };
  } else if (shrine.icon === "network") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.96, 0.28, 8), matStone);
    base.position.y = 0.14;
    iso.add(base);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.44, 1.52, 8), matObsidian);
    mast.position.y = 0.98;
    iso.add(mast);

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.42, 0.1), matCopper);
      rib.position.set(Math.cos(a) * 0.34, 0.95, Math.sin(a) * 0.34);
      rib.rotation.y = -a;
      rib.rotation.z = -Math.cos(a) * 0.12;
      rib.rotation.x = Math.sin(a) * 0.12;
      iso.add(rib);
    }

    const waveRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
    for (let i = 0; i < 4; i++) {
      const wMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? accentHex : hotCoreHex,
        transparent: true,
        opacity: 0.85,
      });
      const wMesh = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.036, 8, 24), wMat);
      wMesh.rotation.x = Math.PI / 2;
      iso.add(wMesh);
      waveRings.push({ mesh: wMesh, mat: wMat });
    }

    const arcGroup = new THREE.Group();
    arcGroup.position.y = 1.84;
    iso.add(arcGroup);

    const arcs: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.022, 6, 12, Math.PI * 0.75),
        hotCoreMat
      );
      arc.rotation.set(i * 1.1, i * 1.8, i * 0.9);
      arcGroup.add(arc);
      arcs.push(arc);
    }

    const beacon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), coreMat);
    beacon.position.y = 1.86;
    iso.add(beacon);

    animateCustom = (t, boost) => {
      const sp = 1 + boost * 1.6;
      beacon.rotation.y = t * 2.6 * sp;
      beacon.rotation.x = t * 1.3 * sp;

      waveRings.forEach((wr, idx) => {
        const p = (t * 0.65 * sp + idx / 4) % 1;
        wr.mesh.position.y = 0.42 + p * 1.48;
        const radiusScale = 1.25 - p * 0.55 + Math.sin(p * Math.PI) * 0.25;
        wr.mesh.scale.set(radiusScale, radiusScale, 1);
        wr.mat.opacity = Math.sin(p * Math.PI) * (0.85 + boost * 0.15);
      });

      arcGroup.rotation.y = t * 4.2 * sp;
      arcs.forEach((arc, idx) => {
        arc.rotation.x = t * (3.5 + idx) * sp;
        arc.rotation.z = -t * (2.4 + idx * 0.8) * sp;
        const jitter = 0.88 + Math.abs(Math.sin(t * 14 + idx * 2.1)) * 0.3;
        arc.scale.setScalar(jitter);
      });
    };
  } else if (shrine.icon === "lippoland") {
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.14, 0.24, 8), matObsidian);
    tier1.position.y = 0.12;
    iso.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 0.22, 8), matStone);
    tier2.position.y = 0.35;
    iso.add(tier2);

    const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.64, 0.18, 8), matObsidian);
    tier3.position.y = 0.55;
    iso.add(tier3);

    const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.055, 6, 8), matGold);
    goldTrim.rotation.x = Math.PI / 2;
    goldTrim.position.y = 0.46;
    iso.add(goldTrim);

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const conduit = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.45), coreMat);
      conduit.position.set(Math.cos(a) * 0.72, 0.34, Math.sin(a) * 0.72);
      conduit.rotation.y = -a + Math.PI / 2;
      conduit.rotation.x = 0.55;
      iso.add(conduit);
    }

    const monolithCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), hotCoreMat);
    monolithCore.scale.set(0.85, 1.65, 0.85);
    monolithCore.position.y = 1.42;
    iso.add(monolithCore);

    const shellGroup = new THREE.Group();
    shellGroup.position.y = 1.42;
    iso.add(shellGroup);

    const shellPlates: { mesh: THREE.Mesh; angle: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.76, 0.07), matGold);
      plate.rotation.y = -a + Math.PI / 2;
      shellGroup.add(plate);
      shellPlates.push({ mesh: plate, angle: a });
    }

    const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.036, 8, 28), matGold);
    compassRing.position.y = 1.38;
    iso.add(compassRing);

    const shardGroup = new THREE.Group();
    shardGroup.position.y = 1.42;
    iso.add(shardGroup);

    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        i % 2 === 0 ? matGold : coreMat
      );
      shard.scale.set(0.68, 1.6, 0.68);
      shard.position.set(Math.cos(a) * 0.88, Math.sin(i * 1.4) * 0.18, Math.sin(a) * 0.88);
      shardGroup.add(shard);
    }

    animateCustom = (t, boost) => {
      const sp = 1 + boost * 1.9;
      const hoverY = 1.42 + Math.sin(t * 2.5) * 0.12;
      monolithCore.position.y = hoverY;
      monolithCore.rotation.y = t * 1.6 * sp;

      shellGroup.position.y = hoverY;
      shellGroup.rotation.y = -t * 0.95 * sp;
      const breatheDist = 0.44 + Math.sin(t * 3.1) * 0.08 + boost * 0.1;
      shellPlates.forEach(({ mesh, angle }) => {
        mesh.position.set(Math.cos(angle) * breatheDist, 0, Math.sin(angle) * breatheDist);
      });

      compassRing.rotation.x = Math.PI / 2 + Math.sin(t * 1.3) * 0.42;
      compassRing.rotation.y = t * 1.1 * sp;

      shardGroup.position.y = hoverY;
      shardGroup.rotation.y = t * 1.8 * sp;
      shardGroup.rotation.z = Math.cos(t * 1.4) * 0.22;
    };
  } else {
    const altar = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.98, 0.24, 12), matStone);
    altar.position.y = 0.12;
    iso.add(altar);

    [-1, 1].forEach((side) => {
      const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.92, 6), matObsidian);
      obelisk.position.set(side * 0.88, 0.56, 0);
      iso.add(obelisk);
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), hotCoreMat);
      finial.position.set(side * 0.88, 1.12, 0);
      iso.add(finial);
    });

    const outerGate = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.11, 10, 28), matObsidian);
    outerGate.position.y = 1.08;
    iso.add(outerGate);

    const goldGate = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.042, 8, 28), matGold);
    goldGate.position.set(0, 1.08, 0.075);
    iso.add(goldGate);

    const chevronMats: THREE.MeshStandardMaterial[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const cMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 1.5,
      });
      const chev = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), cMat);
      chev.position.set(Math.cos(a) * 0.72, 1.08 + Math.sin(a) * 0.72, 0.08);
      iso.add(chev);
      chevronMats.push(cMat);
    }

    const vortexMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.45,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const vortex = new THREE.Mesh(new THREE.CircleGeometry(0.59, 24), vortexMat);
    vortex.position.y = 1.08;
    iso.add(vortex);

    const swirl1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.028, 8, 20, Math.PI * 1.45),
      matGold
    );
    swirl1.position.set(0, 1.08, 0.045);
    iso.add(swirl1);

    const swirl2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.026, 8, 18, Math.PI * 1.35),
      hotCoreMat
    );
    swirl2.position.set(0, 1.08, 0.06);
    iso.add(swirl2);

    const swirlCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), hotCoreMat);
    swirlCore.position.set(0, 1.08, 0.06);
    iso.add(swirlCore);

    animateCustom = (t, boost) => {
      const sp = 1 + boost * 2.0;
      swirl1.rotation.z = t * 2.1 * sp;
      swirl2.rotation.z = -t * 3.4 * sp;
      swirlCore.rotation.z = t * 4.5 * sp;
      swirlCore.rotation.y = t * 2.2 * sp;
      goldGate.rotation.z = -t * 0.5 * sp;

      const pulse = 0.92 + Math.sin(t * 3.8) * 0.08;
      vortex.scale.set(pulse, pulse, 1);
      vortexMat.opacity = 0.62 + Math.sin(t * 4.2) * 0.14 + boost * 0.15;

      chevronMats.forEach((cm, idx) => {
        const wave = Math.sin(t * 5.0 * sp - idx * (Math.PI / 3));
        cm.emissiveIntensity = 0.8 + Math.max(0, wave) * (2.4 + boost * 1.5);
      });
    };
  }

  return {
    root,
    outerSeal,
    innerSeal,
    sealMat,
    beamMat,
    beam,
    coreMat,
    animate: (t, boost) => {
      animateMotes(t, boost);
      animateCustom(t, boost);
    },
  };
}

let cachedIcons: Record<string, string> | null = null;

/**
 * Renders crisp 192x192 studio portraits of the EXACT 6 3D monuments on a single
 * temporary WebGLRenderer (disposed immediately after) so every Q-F skill icon
 * matches the real 3D monuments on the battlefield 1:1.
 */
export function captureMonumentSkillIcons(): Record<string, string> {
  if (cachedIcons) return cachedIcons;
  if (typeof window === "undefined") return {};

  const result: Record<string, string> = {};
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
  } catch {
    return result;
  }

  const size = 192;
  renderer.setPixelRatio(1);
  renderer.setSize(size, size);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const mats = createSharedMonumentMaterials();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
  camera.position.set(0.35, 3.05, 4.15);
  camera.lookAt(0, 0.98, 0);

  for (const shrine of ARENA_SHRINES) {
    const scene = new THREE.Scene();
    const accent = new THREE.Color(shrine.accent);
    const bgHex = accent.clone().multiplyScalar(0.14).add(new THREE.Color(0x070a0f));
    scene.background = bgHex;

    scene.add(new THREE.AmbientLight(0xd4ecff, 1.35));
    const key = new THREE.DirectionalLight(0xfff1cc, 2.5);
    key.position.set(3.5, 6.2, 4.4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(accent.getHex(), 2.1);
    rim.position.set(-4.0, 3.0, -3.0);
    scene.add(rim);

    const built = buildMonument3D(shrine, mats, { isoTilt: false, scaleOverride: 1.05 });
    built.root.rotation.y = 0.35;
    // Pose at an iconic mid-animation frame with vibrant glow
    built.animate(1.75, 0.45);
    built.sealMat.opacity = 0.82;
    built.beamMat.opacity = 0.2;
    built.coreMat.emissiveIntensity = 2.0;
    scene.add(built.root);

    renderer.render(scene, camera);
    result[shrine.id] = renderer.domElement.toDataURL("image/png");

    // Dispose per-shrine meshes cleanly
    built.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const m = obj.material;
        const isShared = Object.values(mats).includes(m as THREE.MeshStandardMaterial);
        if (!isShared) {
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m.dispose();
        }
      }
    });
  }

  Object.values(mats).forEach((m) => m.dispose());
  renderer.dispose();

  cachedIcons = result;
  return result;
}
