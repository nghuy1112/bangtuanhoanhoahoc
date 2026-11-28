import * as THREE from 'three';

/**
 * Creates a procedural studio PMREM environment texture so physical metallic/ceramic
 * materials reflect crisp softboxes without loading external HDRI assets.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b1018);

  const addPanel = (
    color: number,
    intensity: number,
    w: number,
    h: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // Overhead cool-white lab softbox
  addPanel(0xf8fafc, 2.4, 14, 14, [0, 12, 2]);
  // Warm side rim panel (highlights vermilion protons)
  addPanel(0xffedd5, 2.0, 10, 8, [12, 4, 8]);
  // Cool cyan fill panel (highlights titanium neutrons & electrons)
  addPanel(0xbae6fd, 1.8, 10, 8, [-12, 2, 6]);
  // Subtle bottom bounce
  addPanel(0x334155, 0.9, 16, 16, [0, -12, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

/**
 * Creates a soft radial glow disc texture for quantum clouds and electron halos.
 */
export function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.18)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export interface NucleonLayout {
  protons: THREE.Vector3[];
  neutrons: THREE.Vector3[];
  nucleonRadius: number;
  clusterRadius: number;
}

/**
 * Deterministic golden-angle layered packing + short spring relaxation
 * so every element from Z=1 (H) to Z=118 (Og, 294 nucleons) forms a tight,
 * physically realistic, well-interleaved spherical nucleus.
 */
export function packNucleons(protonCount: number, neutronCount: number): NucleonLayout {
  const total = protonCount + neutronCount;
  // Scale nucleon radius gently so heavy nuclei stay cohesive inside inner K shell
  const nucleonRadius = total <= 4 ? 0.25 : total <= 24 ? 0.21 : total <= 90 ? 0.175 : 0.145;

  if (total === 1) {
    return {
      protons: [new THREE.Vector3(0, 0, 0)],
      neutrons: [],
      nucleonRadius: 0.29,
      clusterRadius: 0.29,
    };
  }

  const pts: THREE.Vector3[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const spacing = nucleonRadius * 1.72;

  for (let i = 0; i < total; i++) {
    // Volume-uniform radial distribution inside a sphere
    const t = (i + 0.5) / total;
    const r = Math.cbrt(t) * Math.cbrt(total) * nucleonRadius * 1.12;
    const y = 1 - 2 * ((i * 0.61803398875) % 1);
    const radialXZ = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * radialXZ * r, y * r, Math.sin(theta) * radialXZ * r));
  }

  // Brief deterministic relaxation to prevent overlaps and keep dense sphere
  const iterations = total > 140 ? 10 : 18;
  const minDist = spacing;
  const minDistSq = minDist * minDist;

  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < total; i++) {
      const pi = pts[i];
      // Gentle central attraction (strong nuclear force)
      pi.multiplyScalar(0.955);
      for (let j = i + 1; j < total; j++) {
        const pj = pts[j];
        const dx = pi.x - pj.x;
        const dy = pi.y - pj.y;
        const dz = pi.z - pj.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < minDistSq && dSq > 1e-6) {
          const d = Math.sqrt(dSq);
          const push = ((minDist - d) / d) * 0.36;
          pi.x += dx * push;
          pi.y += dy * push;
          pi.z += dz * push;
          pj.x -= dx * push;
          pj.y -= dy * push;
          pj.z -= dz * push;
        }
      }
    }
  }

  // Re-center exact centroid to (0,0,0)
  const center = new THREE.Vector3();
  pts.forEach((p) => center.add(p));
  center.divideScalar(total);
  let maxR = nucleonRadius;
  pts.forEach((p) => {
    p.sub(center);
    maxR = Math.max(maxR, p.length() + nucleonRadius);
  });

  // Interleave protons & neutrons evenly across radial shells
  const indexed = pts.map((p, idx) => ({ p, idx })).sort((a, b) => a.p.lengthSq() - b.p.lengthSq());
  const protons: THREE.Vector3[] = [];
  const neutrons: THREE.Vector3[] = [];
  let pRem = protonCount;
  let nRem = neutronCount;

  for (let i = 0; i < indexed.length; i++) {
    const ratio = pRem / (pRem + nRem);
    // Deterministic balanced interleave
    const pickProton = pRem > 0 && (nRem === 0 || (i * 0.61803398875) % 1 < ratio);
    if (pickProton) {
      protons.push(indexed[i].p);
      pRem--;
    } else {
      neutrons.push(indexed[i].p);
      nRem--;
    }
  }

  return { protons, neutrons, nucleonRadius, clusterRadius: maxR };
}

/**
 * Generates a realistic 3D quantum probability density cloud using analytical
 * Spherical Harmonics for s, p, d, and f valence orbitals with +/- phase sign.
 */
export function generateQuantumCloud(
  block: string,
  period: number,
  maxRadius: number,
  pointCount = 3800
): { positions: Float32Array; colors: Float32Array; basePositions: Float32Array } {
  const positions = new Float32Array(pointCount * 3);
  const basePositions = new Float32Array(pointCount * 3);
  const colors = new Float32Array(pointCount * 3);

  const posColor = new THREE.Color(0x38bdf8); // Positive wavefunction phase (+)
  const negColor = new THREE.Color(0xf59e0b); // Negative wavefunction phase (-)

  // Deterministic PRNG so each element looks crisp and repeatable
  let seed = (period * 7919 + block.charCodeAt(0) * 104729) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  let accepted = 0;
  let guard = 0;
  const maxAttempts = pointCount * 45;

  while (accepted < pointCount && guard < maxAttempts) {
    guard++;
    const x = (rand() * 2 - 1) * maxRadius;
    const y = (rand() * 2 - 1) * maxRadius;
    const z = (rand() * 2 - 1) * maxRadius;
    const r = Math.sqrt(x * x + y * y + z * z);
    if (r < 0.35 || r > maxRadius) continue;

    const rn = r / maxRadius;
    const cosTheta = y / r;
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
    const phi = Math.atan2(z, x);

    let psi = 0;
    const radialEnv = Math.exp(-2.6 * rn) * Math.pow(rn, block === 's' ? 0.3 : block === 'p' ? 0.9 : 1.3);

    if (block === 's') {
      // Spherical s-orbital with radial nodes matching period
      const nodeWave = Math.cos(Math.min(period, 4) * Math.PI * rn * 0.85);
      psi = radialEnv * nodeWave;
    } else if (block === 'p') {
      // Classic 3D p-orbital dumbbells (superposition along principal axis + subtle cross)
      const pz = cosTheta;
      const px = sinTheta * Math.cos(phi) * 0.42;
      psi = radialEnv * (Math.abs(pz) > Math.abs(px) ? pz : px) * 2.1;
    } else if (block === 'd') {
      // Classic d_{z^2} + d_{x^2-y^2} cloverleaf & toroidal ring
      const dz2 = 0.5 * (3 * cosTheta * cosTheta - 1);
      const dxy = sinTheta * sinTheta * Math.sin(2 * phi);
      psi = radialEnv * (Math.abs(dz2) > Math.abs(dxy) * 0.85 ? dz2 * 1.9 : dxy * 1.7);
    } else {
      // f-orbital octupolar 8-lobe symmetry
      const fxyz = sinTheta * sinTheta * cosTheta * Math.sin(2 * phi);
      const fz3 = cosTheta * (5 * cosTheta * cosTheta - 3) * 0.45;
      psi = radialEnv * (Math.abs(fxyz) > Math.abs(fz3) ? fxyz * 4.2 : fz3 * 2.2);
    }

    const prob = Math.min(1, psi * psi * 18);
    if (rand() < prob) {
      const i3 = accepted * 3;
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
      basePositions[i3] = x;
      basePositions[i3 + 1] = y;
      basePositions[i3 + 2] = z;

      const c = psi >= 0 ? posColor : negColor;
      const brightness = 0.65 + 0.35 * (1 - rn);
      colors[i3] = c.r * brightness;
      colors[i3 + 1] = c.g * brightness;
      colors[i3 + 2] = c.b * brightness;
      accepted++;
    }
  }

  return { positions, colors, basePositions };
}

export function easeOutExpo(x: number): number {
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
}
