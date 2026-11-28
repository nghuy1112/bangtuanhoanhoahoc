import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ChemicalElement } from '../../data/elements';
import {
  createSoftGlowTexture,
  createStudioEnvironment,
  easeOutCubic,
  easeOutExpo,
  generateQuantumCloud,
  packNucleons,
} from './threeUtils';

export type AtomModelMode = 'bohr' | 'quantum';

export interface AtomCanvas3DProps {
  element: ChemicalElement;
  mode?: AtomModelMode;
  explode?: number; // 0 to 1
  nucleusZoom?: boolean;
  showQuarks?: boolean;
  paused?: boolean;
  speed?: number; // 0.3 to 2.5
  highlightedShell?: number | null;
  assemblyTrigger?: number; // increment to replay dramatic assembly entrance
  compact?: boolean;
  interactive?: boolean;
  className?: string;
}

interface ShellGroupData {
  index: number;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshStandardMaterial;
  electrons: THREE.Mesh[];
  electronAngles: number[];
  baseRadius: number;
  baseRotX: number;
  baseRotZ: number;
  angularSpeed: number;
  isValence: boolean;
}

export function AtomCanvas3D({
  element,
  mode = 'bohr',
  explode = 0,
  nucleusZoom = false,
  showQuarks = false,
  paused = false,
  speed = 1,
  highlightedShell = null,
  assemblyTrigger = 0,
  compact = false,
  interactive = true,
  className = '',
}: AtomCanvas3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  // Live reactive ref so Three.js loop reads prop changes smoothly without recreating WebGL context!
  const stateRef = useRef({
    mode,
    explode,
    nucleusZoom,
    showQuarks,
    paused,
    speed,
    highlightedShell,
  });

  stateRef.current = {
    mode,
    explode,
    nucleusZoom,
    showQuarks,
    paused,
    speed,
    highlightedShell,
  };

  // Trigger camera transition when nucleusZoom toggles
  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; active: boolean }>({
    pos: new THREE.Vector3(0, 3.2, 11),
    target: new THREE.Vector3(0, 0, 0),
    active: false,
  });

  const baseCameraDistRef = useRef(11);

  useEffect(() => {
    const dist = baseCameraDistRef.current;
    if (nucleusZoom) {
      cameraGoalRef.current = {
        pos: new THREE.Vector3(0.45, 0.65, showQuarks ? 2.15 : 2.65),
        target: new THREE.Vector3(0, 0, 0),
        active: true,
      };
    } else {
      cameraGoalRef.current = {
        pos: new THREE.Vector3(0, dist * 0.32, dist),
        target: new THREE.Vector3(0, 0, 0),
        active: true,
      };
    }
  }, [nucleusZoom, showQuarks]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(container.clientWidth, 160);
    const height = Math.max(container.clientHeight, 160);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0e131a);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.08, 160);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.enabled = interactive;
    controls.minDistance = 1.25;
    controls.maxDistance = 32;

    // Cancel auto-fly if user manually grabs the camera
    const onControlStart = () => {
      cameraGoalRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Calibrated optical lighting rig
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    keyLight.position.set(8, 10, 9);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.25);
    rimLight.position.set(-9, -4, -7);
    scene.add(rimLight);

    const nucleusGlowLight = new THREE.PointLight(0xe85a32, 1.4, 9, 1.8);
    scene.add(nucleusGlowLight);

    // Subtle precision optical calibration reticle beneath atom (full inspector only)
    let reticleGroup: THREE.Group | null = null;
    if (!compact) {
      reticleGroup = new THREE.Group();
      const outerReticleGeo = new THREE.RingGeometry(5.6, 5.64, 96);
      const reticleMat = new THREE.MeshBasicMaterial({
        color: 0x334155,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.32,
      });
      const ring1 = new THREE.Mesh(outerReticleGeo, reticleMat);
      ring1.rotation.x = -Math.PI / 2;
      reticleGroup.add(ring1);

      const innerReticleGeo = new THREE.RingGeometry(2.8, 2.83, 72);
      const ring2 = new THREE.Mesh(innerReticleGeo, reticleMat.clone());
      ring2.rotation.x = -Math.PI / 2;
      reticleGroup.add(ring2);

      // Tick marks along measurement ring
      const tickPts: number[] = [];
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const inner = i % 3 === 0 ? 5.32 : 5.46;
        tickPts.push(Math.cos(a) * inner, 0, Math.sin(a) * inner);
        tickPts.push(Math.cos(a) * 5.64, 0, Math.sin(a) * 5.64);
      }
      const tickGeo = new THREE.BufferGeometry();
      tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPts, 3));
      const tickLines = new THREE.LineSegments(
        tickGeo,
        new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.35 })
      );
      reticleGroup.add(tickLines);
      reticleGroup.position.y = -4.2;
      scene.add(reticleGroup);
    }

    // =========================================================================
    // 1. NUCLEUS (Instanced Protons & Neutrons for 60 FPS up to Z=118 Og-294)
    // =========================================================================
    const atomRoot = new THREE.Group();
    scene.add(atomRoot);

    const nucleusGroup = new THREE.Group();
    atomRoot.add(nucleusGroup);

    const layout = packNucleons(element.protons, element.neutrons);
    const nucleonGeo = new THREE.SphereGeometry(layout.nucleonRadius, compact ? 14 : 22, compact ? 14 : 22);

    const protonMat = new THREE.MeshPhysicalMaterial({
      color: 0xdf4b24,
      emissive: 0x521506,
      emissiveIntensity: 0.38,
      roughness: 0.24,
      metalness: 0.14,
      clearcoat: 0.72,
      clearcoatRoughness: 0.2,
    });

    const neutronMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      emissive: 0x1e293b,
      emissiveIntensity: 0.2,
      roughness: 0.3,
      metalness: 0.22,
      clearcoat: 0.55,
      clearcoatRoughness: 0.28,
    });

    const protonInst = new THREE.InstancedMesh(nucleonGeo, protonMat, Math.max(1, layout.protons.length));
    const neutronInst =
      layout.neutrons.length > 0
        ? new THREE.InstancedMesh(nucleonGeo, neutronMat, layout.neutrons.length)
        : null;

    nucleusGroup.add(protonInst);
    if (neutronInst) nucleusGroup.add(neutronInst);

    // Precompute deterministic entrance scatter vectors for assembly animation
    const protonScatter = layout.protons.map((v, i) => {
      const dir = v.lengthSq() > 1e-5 ? v.clone().normalize() : new THREE.Vector3(Math.cos(i), Math.sin(i * 1.7), Math.sin(i)).normalize();
      return dir.multiplyScalar(3.2 + (i % 5) * 0.45);
    });
    const neutronScatter = layout.neutrons.map((v, i) => {
      const dir = v.lengthSq() > 1e-5 ? v.clone().normalize() : new THREE.Vector3(Math.sin(i * 1.3), Math.cos(i), Math.cos(i * 2.1)).normalize();
      return dir.multiplyScalar(3.4 + (i % 5) * 0.42);
    });

    // =========================================================================
    // 2. SUB-ATOMIC QUARK INSPECTOR (Proton u-u-d & Neutron u-d-d inside core)
    // =========================================================================
    const quarkGroup = new THREE.Group();
    quarkGroup.visible = false;
    atomRoot.add(quarkGroup);

    const buildHadronShowcase = (type: 'proton' | 'neutron', offsetX: number) => {
      const hadron = new THREE.Group();
      hadron.position.x = offsetX;

      // Translucent containment membrane
      const shellGeo = new THREE.SphereGeometry(0.56, 28, 28);
      const shellMat = new THREE.MeshPhysicalMaterial({
        color: type === 'proton' ? 0xf97316 : 0x94a3b8,
        transparent: true,
        opacity: 0.16,
        roughness: 0.15,
        metalness: 0.05,
        depthWrite: false,
      });
      hadron.add(new THREE.Mesh(shellGeo, shellMat));

      // Equatorial wireframe ring around hadron
      const wireGeo = new THREE.TorusGeometry(0.56, 0.008, 10, 48);
      const wireMat = new THREE.MeshBasicMaterial({
        color: type === 'proton' ? 0xfb923c : 0xcbd5e1,
        transparent: true,
        opacity: 0.45,
      });
      hadron.add(new THREE.Mesh(wireGeo, wireMat));

      // 3 Quarks (u-u-d for Proton, u-d-d for Neutron)
      const quarkKinds = type === 'proton' ? ['u', 'u', 'd'] : ['u', 'd', 'd'];
      const quarkPos = [
        new THREE.Vector3(0, 0.25, 0.06),
        new THREE.Vector3(-0.22, -0.15, 0.14),
        new THREE.Vector3(0.22, -0.15, -0.16),
      ];
      const qGeo = new THREE.SphereGeometry(0.115, 20, 20);
      const qMeshes: THREE.Mesh[] = [];

      quarkKinds.forEach((kind, idx) => {
        const qMat = new THREE.MeshPhysicalMaterial({
          color: kind === 'u' ? 0xfbbf24 : 0x22d3ee,
          emissive: kind === 'u' ? 0xb45309 : 0x0e7490,
          emissiveIntensity: 0.75,
          roughness: 0.15,
          clearcoat: 0.9,
        });
        const m = new THREE.Mesh(qGeo, qMat);
        m.position.copy(quarkPos[idx]);
        hadron.add(m);
        qMeshes.push(m);
      });

      // Gluon strong-force flux tubes connecting the 3 quarks in a dynamic triangle
      const gluonPairs: [number, number][] = [
        [0, 1],
        [1, 2],
        [2, 0],
      ];
      const gluonLines: THREE.Line[] = [];
      gluonPairs.forEach(() => {
        const gGeo = new THREE.BufferGeometry();
        gGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18 * 3), 3));
        const gMat = new THREE.LineBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.85,
        });
        const line = new THREE.Line(gGeo, gMat);
        hadron.add(line);
        gluonLines.push(line);
      });

      return { hadron, qMeshes, basePos: quarkPos, gluonLines, gluonPairs };
    };

    const showNeutronInQuark = element.neutrons > 0;
    const protonQuarkRig = buildHadronShowcase('proton', showNeutronInQuark ? -0.68 : 0);
    quarkGroup.add(protonQuarkRig.hadron);
    const neutronQuarkRig = showNeutronInQuark ? buildHadronShowcase('neutron', 0.68) : null;
    if (neutronQuarkRig) quarkGroup.add(neutronQuarkRig.hadron);

    // =========================================================================
    // 3. BOHR 3D ELECTRON SHELLS (K, L, M, N, O, P, Q)
    // =========================================================================
    const bohrRoot = new THREE.Group();
    atomRoot.add(bohrRoot);

    const shellGroups: ShellGroupData[] = [];
    const shellCount = element.shells.length;
    const firstShellRadius = Math.max(layout.clusterRadius + 0.85, 1.45);
    const shellStep = shellCount <= 3 ? 0.92 : shellCount <= 5 ? 0.78 : 0.68;

    const electronGeo = new THREE.SphereGeometry(compact ? 0.115 : 0.095, 16, 16);
    const coreElectronMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.95,
      roughness: 0.15,
      clearcoat: 0.9,
    });
    const valenceElectronMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 1.0,
      roughness: 0.12,
      clearcoat: 1.0,
    });

    const glowTex = createSoftGlowTexture();

    // Vertical optical axis line visible during Exploded stratification
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -4.5, 0),
      new THREE.Vector3(0, 4.5, 0),
    ]);
    const axisMat = new THREE.LineBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0,
    });
    const explodeAxisLine = new THREE.Line(axisGeo, axisMat);
    bohrRoot.add(explodeAxisLine);

    element.shells.forEach((electronCount, sIdx) => {
      const isValence = sIdx === shellCount - 1;
      const radius = firstShellRadius + sIdx * shellStep;
      const sGroup = new THREE.Group();

      // Balanced 3D orbital planes (clean geometric inclination for each shell)
      const tiltPatterns = [
        [0.32, 0.18],
        [-0.52, 0.62],
        [0.74, -0.44],
        [-0.36, -0.82],
        [0.92, 0.35],
        [-0.78, 0.25],
        [0.48, -0.72],
      ];
      const [baseRotX, baseRotZ] = tiltPatterns[sIdx % tiltPatterns.length];
      sGroup.rotation.set(baseRotX, 0, baseRotZ);

      const ringGeo = new THREE.TorusGeometry(radius, isValence ? 0.022 : 0.016, 10, 120);
      const ringMat = new THREE.MeshStandardMaterial({
        color: isValence ? 0xfbbf24 : 0x7dd3fc,
        emissive: isValence ? 0xb45309 : 0x0369a1,
        emissiveIntensity: isValence ? 0.65 : 0.42,
        roughness: 0.35,
        transparent: true,
        opacity: isValence ? 0.88 : 0.58,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      sGroup.add(ringMesh);

      const electrons: THREE.Mesh[] = [];
      const electronAngles: number[] = [];

      for (let eIdx = 0; eIdx < electronCount; eIdx++) {
        const angle = (eIdx / electronCount) * Math.PI * 2 + sIdx * 0.7;
        const eMesh = new THREE.Mesh(electronGeo, isValence ? valenceElectronMat : coreElectronMat);
        eMesh.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);

        // Crisp subtle halo sprite around each electron
        const haloMat = new THREE.SpriteMaterial({
          map: glowTex,
          color: isValence ? 0xfcd34d : 0x38bdf8,
          transparent: true,
          opacity: 0.74,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const halo = new THREE.Sprite(haloMat);
        halo.scale.setScalar(compact ? 0.48 : 0.44);
        eMesh.add(halo);

        sGroup.add(eMesh);
        electrons.push(eMesh);
        electronAngles.push(angle);
      }

      bohrRoot.add(sGroup);
      shellGroups.push({
        index: sIdx,
        group: sGroup,
        ringMesh,
        ringMat,
        electrons,
        electronAngles,
        baseRadius: radius,
        baseRotX,
        baseRotZ,
        angularSpeed: (1.15 / (1 + sIdx * 0.42)) * (sIdx % 2 === 0 ? 1 : -1),
        isValence,
      });
    });

    // =========================================================================
    // 4. QUANTUM ORBITAL PROBABILITY CLOUD (Spherical Harmonics s / p / d / f)
    // =========================================================================
    const maxAtomRadius = firstShellRadius + (shellCount - 1) * shellStep + 0.6;
    const cloudData = generateQuantumCloud(
      element.block,
      element.period,
      Math.max(3.4, maxAtomRadius * 0.92),
      compact ? 1400 : 3800
    );
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudData.positions, 3));
    cloudGeo.setAttribute('color', new THREE.BufferAttribute(cloudData.colors, 3));

    const cloudMat = new THREE.PointsMaterial({
      size: compact ? 0.22 : 0.19,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const quantumPoints = new THREE.Points(cloudGeo, cloudMat);
    quantumPoints.visible = stateRef.current.mode === 'quantum';
    atomRoot.add(quantumPoints);

    // Position camera cleanly to frame the whole atom (including heavy 6-7 shell atoms when exploded)
    const idealDist = Math.max(5.8, maxAtomRadius * (compact ? 3.05 : 3.12));
    baseCameraDistRef.current = idealDist;
    if (stateRef.current.nucleusZoom) {
      camera.position.set(0.45, 0.65, stateRef.current.showQuarks ? 2.15 : 2.65);
    } else {
      camera.position.set(0, idealDist * 0.32, idealDist);
    }
    camera.lookAt(0, 0, 0);
    controls.update();

    // =========================================================================
    // ANIMATION LOOP (Assembly Entrance + Exploded Stratification + Quarks)
    // =========================================================================
    const dummy = new THREE.Object3D();
    const clock = new THREE.Clock();
    let elapsedSim = 0;
    let currentExplode = stateRef.current.explode;
    let entranceTime = prefersReducedMotion ? 2.0 : 0;
    let rafId = 0;
    let isVisible = true;

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const updateHadron = (
      rig: ReturnType<typeof buildHadronShowcase>,
      t: number,
      phaseOffset: number
    ) => {
      rig.qMeshes.forEach((m, idx) => {
        const bp = rig.basePos[idx];
        const a = t * 2.1 + idx * 2.09 + phaseOffset;
        m.position.set(
          bp.x + Math.cos(a) * 0.06,
          bp.y + Math.sin(a * 1.3) * 0.06,
          bp.z + Math.sin(a * 0.8) * 0.06
        );
      });
      rig.gluonPairs.forEach(([aIdx, bIdx], lIdx) => {
        const line = rig.gluonLines[lIdx];
        const posAttr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
        const pA = rig.qMeshes[aIdx].position;
        const pB = rig.qMeshes[bIdx].position;
        const dir = new THREE.Vector3().subVectors(pB, pA);
        const perp = new THREE.Vector3(-dir.y, dir.x, dir.z * 0.5).normalize();
        const perp2 = new THREE.Vector3().crossVectors(dir, perp).normalize();

        for (let k = 0; k < 18; k++) {
          const u = k / 17;
          const wave = Math.sin(u * Math.PI) * 0.032;
          const coilAngle = u * Math.PI * 8 - t * 9 + lIdx;
          const px = pA.x + dir.x * u + (perp.x * Math.cos(coilAngle) + perp2.x * Math.sin(coilAngle)) * wave;
          const py = pA.y + dir.y * u + (perp.y * Math.cos(coilAngle) + perp2.y * Math.sin(coilAngle)) * wave;
          const pz = pA.z + dir.z * u + (perp.z * Math.cos(coilAngle) + perp2.z * Math.sin(coilAngle)) * wave;
          posAttr.setXYZ(k, px, py, pz);
        }
        posAttr.needsUpdate = true;
      });
      rig.hadron.rotation.y = t * 0.35 + phaseOffset;
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;

      if (!st.paused && !prefersReducedMotion) {
        elapsedSim += dt * st.speed;
      }

      // Smooth assembly entrance progression (0 -> 1.15s)
      entranceTime = Math.min(1.3, entranceTime + dt);
      const nuclearAssemble = easeOutExpo(Math.min(1, entranceTime / 0.58));

      // Smooth damped interpolation for Exploded Disassembly (0 -> 1)
      currentExplode += (st.explode - currentExplode) * Math.min(1, dt * 8.5);

      // Smooth programmatic camera tween (Nucleus Zoom <-> Overview)
      if (cameraGoalRef.current.active) {
        const lerpAlpha = prefersReducedMotion ? 1 : Math.min(1, dt * 6.5);
        camera.position.lerp(cameraGoalRef.current.pos, lerpAlpha);
        controls.target.lerp(cameraGoalRef.current.target, lerpAlpha);
        if (camera.position.distanceTo(cameraGoalRef.current.pos) < 0.03) {
          cameraGoalRef.current.active = false;
        }
      }

      // Toggle Quark Sub-atomic View vs Full Nucleus
      const showQuarkNow = st.showQuarks && !compact;
      quarkGroup.visible = showQuarkNow;
      nucleusGroup.visible = !showQuarkNow;

      if (showQuarkNow) {
        updateHadron(protonQuarkRig, elapsedSim, 0);
        if (neutronQuarkRig) updateHadron(neutronQuarkRig, elapsedSim, 1.8);
      } else {
        // Update instanced Protons & Neutrons with assembly convergence + explode expansion + micro-jitter
        const explodeScale = 1 + currentExplode * 1.45;
        const jitterAmp = prefersReducedMotion ? 0 : 0.014 * (1 - currentExplode * 0.5);

        for (let i = 0; i < layout.protons.length; i++) {
          const base = layout.protons[i];
          const scatter = protonScatter[i];
          const jx = Math.sin(elapsedSim * 4.2 + i * 1.9) * jitterAmp;
          const jy = Math.cos(elapsedSim * 3.7 + i * 2.3) * jitterAmp;
          const jz = Math.sin(elapsedSim * 4.6 + i * 1.1) * jitterAmp;

          dummy.position.set(
            THREE.MathUtils.lerp(scatter.x, base.x * explodeScale, nuclearAssemble) + jx,
            THREE.MathUtils.lerp(scatter.y, base.y * explodeScale, nuclearAssemble) + jy,
            THREE.MathUtils.lerp(scatter.z, base.z * explodeScale, nuclearAssemble) + jz
          );
          const s = (0.3 + 0.7 * nuclearAssemble) * (1 - currentExplode * 0.1);
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          protonInst.setMatrixAt(i, dummy.matrix);
        }
        protonInst.instanceMatrix.needsUpdate = true;

        if (neutronInst) {
          for (let i = 0; i < layout.neutrons.length; i++) {
            const base = layout.neutrons[i];
            const scatter = neutronScatter[i];
            const jx = Math.cos(elapsedSim * 3.9 + i * 2.1) * jitterAmp;
            const jy = Math.sin(elapsedSim * 4.3 + i * 1.5) * jitterAmp;
            const jz = Math.cos(elapsedSim * 3.5 + i * 2.7) * jitterAmp;

            dummy.position.set(
              THREE.MathUtils.lerp(scatter.x, base.x * explodeScale, nuclearAssemble) + jx,
              THREE.MathUtils.lerp(scatter.y, base.y * explodeScale, nuclearAssemble) + jy,
              THREE.MathUtils.lerp(scatter.z, base.z * explodeScale, nuclearAssemble) + jz
            );
            const s = (0.3 + 0.7 * nuclearAssemble) * (1 - currentExplode * 0.1);
            dummy.scale.setScalar(s);
            dummy.updateMatrix();
            neutronInst.setMatrixAt(i, dummy.matrix);
          }
          neutronInst.instanceMatrix.needsUpdate = true;
        }

        if (!prefersReducedMotion) {
          nucleusGroup.rotation.y = elapsedSim * 0.24;
          nucleusGroup.rotation.x = Math.sin(elapsedSim * 0.18) * 0.15;
        }
      }

      // Toggle Bohr vs Quantum Cloud
      const isQuantum = st.mode === 'quantum';
      bohrRoot.visible = !isQuantum;
      quantumPoints.visible = isQuantum;

      if (!isQuantum) {
        axisMat.opacity = currentExplode * 0.45;
        const zoomFade = st.nucleusZoom ? 0.18 : 1;

        shellGroups.forEach((sg, idx) => {
          // Staggered outward bloom during assembly entrance
          const shellStart = 0.22 + idx * 0.085;
          const shellProgress = easeOutCubic(Math.min(1, Math.max(0, (entranceTime - shellStart) / 0.55)));

          // Exploded view stratifies shells vertically like an architectural CAD blueprint!
          const centeredOffset = idx - (shellCount - 1) / 2;
          const stepY = shellCount >= 6 ? 0.88 : 1.08;
          const targetY = centeredOffset * stepY * currentExplode;
          sg.group.position.y = targetY;

          // Flatten tilt smoothly toward horizontal planes as explode increases so shells stack crisply
          sg.group.rotation.x = THREE.MathUtils.lerp(sg.baseRotX, 0.06, currentExplode);
          sg.group.rotation.z = THREE.MathUtils.lerp(sg.baseRotZ, 0, currentExplode);

          const scale = Math.max(0.001, shellProgress * (1 + currentExplode * 0.03));
          sg.group.scale.setScalar(scale);

          const isHighlighted = st.highlightedShell === null || st.highlightedShell === idx;
          const baseOpacity = sg.isValence ? 0.9 : 0.6;
          sg.ringMat.opacity =
            baseOpacity * zoomFade * (isHighlighted ? 1 : 0.14) * shellProgress;

          // Orbit electrons along each shell
          sg.electrons.forEach((eMesh, eIdx) => {
            const angle = sg.electronAngles[eIdx] + elapsedSim * sg.angularSpeed;
            eMesh.position.set(
              Math.cos(angle) * sg.baseRadius,
              0,
              Math.sin(angle) * sg.baseRadius
            );
            eMesh.visible = !st.nucleusZoom || !st.showQuarks;
            eMesh.scale.setScalar(isHighlighted ? 1 : 0.55);
          });
        });
      } else {
        // Quantum Cloud animation + exploded expansion
        const cloudProgress = easeOutExpo(Math.min(1, Math.max(0, (entranceTime - 0.18) / 0.72)));
        const cloudScale = cloudProgress * (1 + currentExplode * 0.45);
        quantumPoints.scale.setScalar(Math.max(0.001, cloudScale));
        cloudMat.opacity = (st.nucleusZoom ? 0.18 : 0.84) * cloudProgress;
        if (!prefersReducedMotion) {
          quantumPoints.rotation.y = elapsedSim * 0.22;
          quantumPoints.rotation.z = Math.sin(elapsedSim * 0.16) * 0.12;
        }
      }

      if (reticleGroup) {
        reticleGroup.visible = !st.nucleusZoom;
        reticleGroup.position.y = -Math.max(3.6, maxAtomRadius * 0.88);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // Responsive ResizeObserver
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      envTex.dispose();
      glowTex.dispose();
      nucleonGeo.dispose();
      protonMat.dispose();
      neutronMat.dispose();
      electronGeo.dispose();
      coreElectronMat.dispose();
      valenceElectronMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      axisGeo.dispose();
      axisMat.dispose();
      shellGroups.forEach((sg) => {
        sg.ringMesh.geometry.dispose();
        sg.ringMat.dispose();
      });
      renderer.dispose();
    };
  }, [element.number, assemblyTrigger, compact, interactive]);

  return <div ref={hostRef} className={className} style={{ width: '100%', height: '100%' }} />;
}
