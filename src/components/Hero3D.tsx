"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface Hero3DProps {
  /** Target yaw in radians from Math.atan2(dx, dy) where 0 = facing down/south */
  yaw: number;
  isMoving: boolean;
  blinkPhase: "idle" | "out" | "in";
}

/**
 * Evaluates an authentic human / Dota 2 stride phase p in [0, 2*PI).
 * - p = 0:      Heel strike (leg extended forward, knee almost straight, toe lifted)
 * - p = PI/2:   Mid-stance (foot planted flat directly beneath hip, supporting weight)
 * - p = PI:     Toe-off push (leg extended behind, heel lifting off ground)
 * - p = 3*PI/2: Mid-swing (knee bent sharply back, foot clearing ground swinging forward)
 */
function sampleHumanLeg(phase: number) {
  const p = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

  // Smooth hip angle: negative = thigh forward (+Z), positive = thigh backward (-Z)
  // Using -cos(p) gives forward peak at p=0, vertical at p=PI/2 & 3PI/2, backward peak at p=PI
  const hipX = -Math.cos(p) * 0.64 - 0.04;

  // Knee bend (always >= 0, bending shin backward like a real human knee):
  // - Small cushion bend just after heel strike (p ~ 0.35)
  // - High swing clearance bend during swing phase (p ~ 1.38 * PI)
  const impactFlex = Math.exp(-Math.pow((p - 0.45) / 0.45, 2)) * 0.24;
  const swingFlex = Math.exp(-Math.pow((p - Math.PI * 1.38) / 0.68, 2)) * 1.18;
  const kneeX = 0.06 + impactFlex + swingFlex;

  // Ankle pitch:
  // - Slightly dorsiflexed (toe up, negative) at heel strike (p ~ 0)
  // - Flat during mid-stance (p ~ PI/2)
  // - Plantarflexed (pushing off toes, positive) at toe-off (p ~ PI)
  const heelStrikeAnkle = -Math.exp(-Math.pow(Math.min(p, Math.PI * 2 - p) / 0.55, 2)) * 0.28;
  const toeOffAnkle = Math.exp(-Math.pow((p - Math.PI * 1.02) / 0.55, 2)) * 0.45;
  const ankleX = heelStrikeAnkle + toeOffAnkle;

  return { hipX, kneeX, ankleX };
}

export default function Hero3D({ yaw, isMoving, blinkPhase }: Hero3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({ yaw, isMoving, blinkPhase });
  stateRef.current = { yaw, isMoving, blinkPhase };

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
      setWebglFailed(true);
      return;
    }

    const size = 116;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Slightly lower 38-degree Dota 2 isometric camera so BOTH legs & stepping boots read unmistakably!
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    camera.position.set(0, 2.95, 4.45);
    camera.lookAt(0, 1.02, 0);

    // 3-Point Studio Dota Lighting
    const ambient = new THREE.AmbientLight(0xd4ecff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1cc, 2.5);
    keyLight.position.set(3.4, 6.2, 4.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x10e5a0, 1.85);
    rimLight.position.set(-4.2, 3.6, -3.4);
    scene.add(rimLight);

    const bladeLight = new THREE.PointLight(0x10e5a0, 2.4, 4.6);
    bladeLight.position.set(0.8, 1.35, 0.8);
    scene.add(bladeLight);

    // PBR Materials
    const matArmor = new THREE.MeshStandardMaterial({
      color: 0x1b2638,
      metalness: 0.72,
      roughness: 0.28,
    });
    const matCloak = new THREE.MeshStandardMaterial({
      color: 0x0e1724,
      metalness: 0.18,
      roughness: 0.75,
      side: THREE.DoubleSide,
    });
    const matCowlDark = new THREE.MeshStandardMaterial({
      color: 0x05070b,
      metalness: 0.1,
      roughness: 0.9,
    });
    const matGold = new THREE.MeshStandardMaterial({
      color: 0xe6c35c,
      metalness: 0.88,
      roughness: 0.2,
    });
    const matBlade = new THREE.MeshStandardMaterial({
      color: 0x22f5b4,
      emissive: 0x10e5a0,
      emissiveIntensity: 1.9,
      metalness: 0.3,
      roughness: 0.1,
    });
    const matBladeCore = new THREE.MeshStandardMaterial({
      color: 0xe6fff7,
      emissive: 0x7affd6,
      emissiveIntensity: 2.2,
      metalness: 0.1,
      roughness: 0.08,
    });
    const matRune = new THREE.MeshStandardMaterial({
      color: 0x10e5a0,
      emissive: 0x10e5a0,
      emissiveIntensity: 1.7,
      metalness: 0.2,
      roughness: 0.15,
    });

    const heroRoot = new THREE.Group();
    heroRoot.scale.setScalar(0.92);
    scene.add(heroRoot);

    // Grounded soft shadow disc under boots
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.76, 24),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.5,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    heroRoot.add(shadowDisc);

    // Pelvis root (drives human vertical bounce, lateral weight shift & hip twist)
    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.92, 0);
    heroRoot.add(pelvis);

    const pelvisBlock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.22, 0.18, 8),
      matArmor
    );
    pelvis.add(pelvisBlock);

    // --- 3-JOINT ARTICULATED HUMAN LEGS (Hip -> Knee -> Ankle/Boot) ---
    const createLeg = (side: -1 | 1) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.21, -0.02, 0);
      pelvis.add(hip);

      const thigh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.118, 0.098, 0.44, 10),
        matArmor
      );
      thigh.position.y = -0.22;
      hip.add(thigh);

      const thighGuard = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.28, 0.06),
        matGold
      );
      thighGuard.position.set(0, -0.2, 0.1);
      hip.add(thighGuard);

      // Knee joint
      const knee = new THREE.Group();
      knee.position.set(0, -0.44, 0);
      hip.add(knee);

      const kneeCap = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), matGold);
      kneeCap.position.set(0, 0, 0.085);
      knee.add(kneeCap);

      const shin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.098, 0.082, 0.4, 10),
        matArmor
      );
      shin.position.y = -0.2;
      knee.add(shin);

      // Glowing emerald shin-band so each leg stride pops cleanly against dark grass
      const shinRune = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.02, 6, 12),
        matRune
      );
      shinRune.rotation.x = Math.PI / 2;
      shinRune.position.y = -0.24;
      knee.add(shinRune);

      // Ankle & articulated armored boot (distinct gold toe + emerald heel)
      const ankle = new THREE.Group();
      ankle.position.set(0, -0.4, 0);
      knee.add(ankle);

      const bootBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.19, 0.13, 0.34),
        matGold
      );
      bootBody.position.set(0, -0.04, 0.08);
      ankle.add(bootBody);

      const bootSole = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.045, 0.36),
        matArmor
      );
      bootSole.position.set(0, -0.1, 0.08);
      ankle.add(bootSole);

      return { hip, knee, ankle };
    };

    const leftLeg = createLeg(-1);
    const rightLeg = createLeg(1);

    // --- UPPER TORSO (Counter-rotates against pelvis during walk!) ---
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.42, 0);
    pelvis.add(torsoGroup);

    const cuirass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.24, 0.72, 8),
      matArmor
    );
    torsoGroup.add(cuirass);

    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.27, 0.11, 10),
      matGold
    );
    belt.position.y = -0.34;
    torsoGroup.add(belt);

    // Gold V-chest crest + glowing emerald core
    const chestTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.38, 0.08), matGold);
    chestTrimL.position.set(-0.13, 0.1, 0.28);
    chestTrimL.rotation.z = 0.42;
    torsoGroup.add(chestTrimL);

    const chestTrimR = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.38, 0.08), matGold);
    chestTrimR.position.set(0.13, 0.1, 0.28);
    chestTrimR.rotation.z = -0.42;
    torsoGroup.add(chestTrimR);

    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), matRune);
    chestCore.position.set(0, 0.12, 0.32);
    chestCore.scale.set(0.95, 1.35, 0.45);
    torsoGroup.add(chestCore);

    // Tiered Spiked Antique-Gold Shoulder Pauldrons
    [-1, 1].forEach((side) => {
      const pauldronGroup = new THREE.Group();
      pauldronGroup.position.set(side * 0.44, 0.27, 0);
      pauldronGroup.rotation.z = side * -0.35;
      torsoGroup.add(pauldronGroup);

      const mainShell = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
        matArmor
      );
      pauldronGroup.add(mainShell);

      const goldRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.21, 0.038, 6, 16),
        matGold
      );
      goldRim.rotation.x = Math.PI / 2;
      goldRim.position.y = -0.02;
      pauldronGroup.add(goldRim);

      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.32, 4), matGold);
      fin.position.set(side * 0.08, 0.2, 0);
      fin.rotation.z = side * -0.45;
      pauldronGroup.add(fin);

      const shoulderRune = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), matRune);
      shoulderRune.position.set(side * 0.02, 0.07, 0.19);
      pauldronGroup.add(shoulderRune);
    });

    // --- SLEEK SPLIT BATTLE-SCARF / HALF-CAPE (keeps BOTH stepping legs 100% visible!) ---
    const capeLeft = new THREE.Group();
    capeLeft.position.set(-0.18, 0.34, -0.24);
    torsoGroup.add(capeLeft);

    const capeTailGeo = new THREE.PlaneGeometry(0.28, 0.84, 1, 2);
    capeTailGeo.translate(0, -0.42, 0);
    const tailL = new THREE.Mesh(capeTailGeo, matCloak);
    capeLeft.add(tailL);
    const tailLTrim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.02), matGold);
    tailLTrim.position.y = -0.82;
    capeLeft.add(tailLTrim);

    const capeRight = new THREE.Group();
    capeRight.position.set(0.18, 0.34, -0.24);
    torsoGroup.add(capeRight);

    const tailR = new THREE.Mesh(capeTailGeo, matCloak);
    capeRight.add(tailR);
    const tailRTrim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.02), matGold);
    tailRTrim.position.y = -0.82;
    capeRight.add(tailRTrim);

    // --- HOODED BATTLE-MAGE HEAD & GLOWING VISOR ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.54, 0.02);
    torsoGroup.add(headGroup);

    const innerHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 14, 12),
      matCowlDark
    );
    headGroup.add(innerHead);

    const visorBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.065, 0.06),
      matBladeCore
    );
    visorBand.position.set(0, 0.02, 0.185);
    headGroup.add(visorBand);

    const hoodDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.295, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.72),
      matCloak
    );
    hoodDome.position.set(0, 0.04, -0.02);
    hoodDome.rotation.x = -0.32;
    headGroup.add(hoodDome);

    const hoodTail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 8), matCloak);
    hoodTail.position.set(0, 0.15, -0.23);
    hoodTail.rotation.x = -1.1;
    headGroup.add(hoodTail);

    const hoodGoldTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.03, 8, 20, Math.PI * 1.25),
      matGold
    );
    hoodGoldTrim.position.set(0, 0.03, 0.14);
    hoodGoldTrim.rotation.z = -0.38;
    headGroup.add(hoodGoldTrim);

    // --- 2-JOINT ARTICULATED LEFT ARM (Shoulder -> Elbow + Floating Arcane Sigil) ---
    const leftShoulder = new THREE.Group();
    leftShoulder.position.set(-0.46, 0.2, 0);
    torsoGroup.add(leftShoulder);

    const leftBicep = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.078, 0.3, 10),
      matArmor
    );
    leftBicep.position.y = -0.15;
    leftShoulder.add(leftBicep);

    const leftElbow = new THREE.Group();
    leftElbow.position.set(0, -0.3, 0);
    leftShoulder.add(leftElbow);

    const leftForearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.072, 0.28, 10),
      matGold
    );
    leftForearm.position.y = -0.14;
    leftElbow.add(leftForearm);

    const offhandSigil = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.02, 6, 18),
      matRune
    );
    offhandSigil.position.set(-0.06, -0.3, 0.14);
    leftElbow.add(offhandSigil);

    // --- 2-JOINT ARTICULATED RIGHT ARM + GLOWING RADIANT RUNEBLADE ---
    const rightShoulder = new THREE.Group();
    rightShoulder.position.set(0.46, 0.2, 0);
    torsoGroup.add(rightShoulder);

    const rightBicep = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.078, 0.3, 10),
      matArmor
    );
    rightBicep.position.y = -0.15;
    rightShoulder.add(rightBicep);

    const rightElbow = new THREE.Group();
    rightElbow.position.set(0, -0.3, 0);
    rightShoulder.add(rightElbow);

    const rightForearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.072, 0.28, 10),
      matGold
    );
    rightForearm.position.y = -0.14;
    rightElbow.add(rightForearm);

    const swordGroup = new THREE.Group();
    swordGroup.position.set(0.04, -0.3, 0.12);
    swordGroup.rotation.x = 1.15;
    swordGroup.rotation.z = -0.14;
    rightElbow.add(swordGroup);

    const hilt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.32, 8),
      matArmor
    );
    hilt.position.y = -0.08;
    swordGroup.add(hilt);

    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), matGold);
    pommel.position.y = -0.25;
    swordGroup.add(pommel);

    const crossguard = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.07, 0.085),
      matGold
    );
    crossguard.position.y = 0.08;
    swordGroup.add(crossguard);

    const bladeMain = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 1.32, 0.045),
      matBlade
    );
    bladeMain.position.y = 0.76;
    swordGroup.add(bladeMain);

    const bladeCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 1.18, 0.058),
      matBladeCore
    );
    bladeCore.position.y = 0.74;
    swordGroup.add(bladeCore);

    const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.3, 4), matBlade);
    bladeTip.rotation.y = Math.PI / 4;
    bladeTip.position.y = 1.56;
    swordGroup.add(bladeTip);

    // 60fps True Human Biomechanical Walk & Idle Loop
    let rafId = 0;
    let lastTime = performance.now();
    let currentYaw = stateRef.current.yaw;
    let walkPhase = 0;
    let walkBlend = 0; // Smooth 0 -> 1 acceleration & deceleration blend (no snapping!)
    let idleTime = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      idleTime += dt;

      const { yaw: targetYaw, isMoving: moving } = stateRef.current;

      // Smooth 360-degree turning
      let diff = targetYaw - currentYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      currentYaw += diff * Math.min(1, dt * 10.5);
      heroRoot.rotation.y = currentYaw;

      // Smoothly ramp walk energy in & out so starting/stopping a step feels weighty & real
      const targetBlend = moving ? 1 : 0;
      walkBlend = THREE.MathUtils.lerp(walkBlend, targetBlend, Math.min(1, dt * 11));

      if (walkBlend > 0.01) {
        // ~1.55 full left+right cycles/sec (~3.1 crisp individual footsteps/sec matched to HERO_WALK_SPEED=31)
        walkPhase += dt * 9.8 * walkBlend;
      }

      // Sample exact human 3-joint leg angles (180 degrees out of phase: left step, then right step!)
      const l = sampleHumanLeg(walkPhase);
      const r = sampleHumanLeg(walkPhase + Math.PI);

      const breath = Math.sin(idleTime * 2.2);

      // Blend legs between grounded heroic idle stance and true human walking cycle
      leftLeg.hip.rotation.x = THREE.MathUtils.lerp(-0.08, l.hipX, walkBlend);
      leftLeg.knee.rotation.x = THREE.MathUtils.lerp(0.1, l.kneeX, walkBlend);
      leftLeg.ankle.rotation.x = THREE.MathUtils.lerp(-0.02, l.ankleX, walkBlend);

      rightLeg.hip.rotation.x = THREE.MathUtils.lerp(0.1, r.hipX, walkBlend);
      rightLeg.knee.rotation.x = THREE.MathUtils.lerp(0.08, r.kneeX, walkBlend);
      rightLeg.ankle.rotation.x = THREE.MathUtils.lerp(0.0, r.ankleX, walkBlend);

      // Authentic human double-bounce & lateral weight shift over the planted foot
      const verticalArc = -Math.cos(walkPhase * 2) * 0.065; // Low on heel-strike, high on mid-stance!
      const lateralSway = Math.sin(walkPhase) * 0.05;
      const pelvicTiltZ = -Math.sin(walkPhase) * 0.065;
      const pelvicTwistY = Math.cos(walkPhase) * 0.16;

      pelvis.position.y = THREE.MathUtils.lerp(0.92 + breath * 0.018, 0.91 + verticalArc, walkBlend);
      pelvis.position.x = THREE.MathUtils.lerp(0, lateralSway, walkBlend);
      pelvis.rotation.z = THREE.MathUtils.lerp(0, pelvicTiltZ, walkBlend);
      pelvis.rotation.y = THREE.MathUtils.lerp(0, pelvicTwistY, walkBlend);

      // Counter-rotating upper torso & head stabilization (classic human biomechanics!)
      torsoGroup.rotation.y = THREE.MathUtils.lerp(
        Math.sin(idleTime * 1.1) * 0.05,
        -Math.cos(walkPhase) * 0.24,
        walkBlend
      );
      torsoGroup.rotation.x = THREE.MathUtils.lerp(0.03, 0.16, walkBlend);
      headGroup.rotation.y = THREE.MathUtils.lerp(0, Math.cos(walkPhase) * 0.1, walkBlend);

      // Natural 2-joint opposite arm swing (left arm goes forward when right leg steps forward!)
      const leftArmSwing = -r.hipX * 0.78;
      const rightArmSwing = -l.hipX * 0.55;

      leftShoulder.rotation.x = THREE.MathUtils.lerp(-0.12 + breath * 0.04, leftArmSwing, walkBlend);
      leftElbow.rotation.x = THREE.MathUtils.lerp(
        -0.32,
        -0.35 - Math.max(0, -leftArmSwing) * 0.65,
        walkBlend
      );

      rightShoulder.rotation.x = THREE.MathUtils.lerp(-0.08 + breath * 0.04, rightArmSwing + 0.08, walkBlend);
      rightElbow.rotation.x = THREE.MathUtils.lerp(
        -0.38,
        -0.42 - Math.max(0, -rightArmSwing) * 0.45,
        walkBlend
      );
      swordGroup.rotation.x = THREE.MathUtils.lerp(1.06 + breath * 0.04, 1.24 + Math.cos(walkPhase) * 0.12, walkBlend);

      // Alternating split cloak tails flutter behind each stride
      capeLeft.rotation.x = THREE.MathUtils.lerp(
        0.14 + Math.sin(idleTime * 2) * 0.04,
        0.44 + Math.sin(walkPhase) * 0.18,
        walkBlend
      );
      capeRight.rotation.x = THREE.MathUtils.lerp(
        0.14 + Math.cos(idleTime * 2) * 0.04,
        0.44 - Math.sin(walkPhase) * 0.18,
        walkBlend
      );

      // Living arcane glows
      offhandSigil.rotation.z = idleTime * 2.6;
      offhandSigil.rotation.x = Math.sin(idleTime * 1.8) * 0.45;
      chestCore.rotation.y = idleTime * 1.8;
      matBlade.emissiveIntensity = 1.75 + Math.sin(idleTime * 4.5) * 0.3;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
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

  if (webglFailed) {
    return (
      <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#F5D68E] bg-[#0D1117] font-mono text-xs font-bold text-signal">
        YFP
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="pointer-events-none h-[116px] w-[116px] -mb-3 -mt-6 drop-shadow-[0_10px_14px_rgba(0,0,0,0.85)]"
    />
  );
}
