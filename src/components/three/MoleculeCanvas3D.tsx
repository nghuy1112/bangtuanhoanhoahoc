import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { MoleculeModel } from '../../data/molecules';
import { createStudioEnvironment, easeOutExpo } from './threeUtils';

export type MoleculeRenderStyle = 'ball-stick' | 'space-fill';

interface MoleculeCanvas3DProps {
  molecule: MoleculeModel;
  styleMode: MoleculeRenderStyle;
  explode: boolean;
  autoRotate: boolean;
}

export function MoleculeCanvas3D({
  molecule,
  styleMode,
  explode,
  autoRotate,
}: MoleculeCanvas3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const stateRef = useRef({ styleMode, explode, autoRotate });
  stateRef.current = { styleMode, explode, autoRotate };

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 240);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0e131a);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 7.2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      setWebglUnavailable(false);
    } catch {
      setWebglUnavailable(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', `Mô hình 3D của ${molecule.nameVi} (${molecule.formula})`);
    container.appendChild(renderer.domElement);

    const envTex = createStudioEnvironment(renderer, 64);
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 2.6;
    controls.maxDistance = 18;

    scene.add(new THREE.AmbientLight(0xe2e8f0, 0.5));
    const dir1 = new THREE.DirectionalLight(0xffffff, 1.8);
    dir1.position.set(7, 9, 8);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0x7dd3fc, 1.1);
    dir2.position.set(-8, -4, -6);
    scene.add(dir2);

    const root = new THREE.Group();
    scene.add(root);

    // Build atoms
    const atomMeshes: { mesh: THREE.Mesh; basePos: THREE.Vector3; baseRadius: number }[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    molecule.atoms.forEach((a) => {
      const geo = new THREE.SphereGeometry(a.radius, 32, 32);
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(a.color),
        roughness: 0.22,
        metalness: 0.1,
        clearcoat: 0.78,
        clearcoatRoughness: 0.16,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const basePos = new THREE.Vector3(...a.position);
      mesh.position.copy(basePos);
      root.add(mesh);
      atomMeshes.push({ mesh, basePos, baseRadius: a.radius });
      geometries.push(geo);
      materials.push(mat);
    });

    // Build bonds (single, double, ionic)
    const bondGroup = new THREE.Group();
    root.add(bondGroup);
    const bondCylGeo = new THREE.CylinderGeometry(0.072, 0.072, 1, 16);
    geometries.push(bondCylGeo);
    const covalentMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      roughness: 0.32,
      metalness: 0.25,
      clearcoat: 0.4,
    });
    const ionicMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.48,
      roughness: 0.4,
    });
    materials.push(covalentMat, ionicMat);

    const up = new THREE.Vector3(0, 1, 0);

    molecule.bonds.forEach((b) => {
      const p1 = new THREE.Vector3(...molecule.atoms[b.from].position);
      const p2 = new THREE.Vector3(...molecule.atoms[b.to].position);
      const dir = new THREE.Vector3().subVectors(p2, p1);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());

      const mat = b.type === 'ionic' ? ionicMat : covalentMat;

      if (b.order === 2 || b.order === 3) {
        const perp = new THREE.Vector3(0, 0, 1);
        if (Math.abs(dir.clone().normalize().dot(perp)) > 0.9) perp.set(0, 1, 0);
        perp.crossVectors(dir, perp).normalize().multiplyScalar(0.11);

        const offsets = b.order === 3 ? [-1.45, 0, 1.45] : [-1, 1];
        offsets.forEach((side) => {
          const m = new THREE.Mesh(bondCylGeo, mat);
          m.position.copy(mid).addScaledVector(perp, side);
          m.quaternion.copy(quat);
          m.scale.set(0.82, len, 0.82);
          bondGroup.add(m);
        });
      } else {
        const m = new THREE.Mesh(bondCylGeo, mat);
        m.position.copy(mid);
        m.quaternion.copy(quat);
        m.scale.set(b.type === 'ionic' ? 0.55 : 1, len, b.type === 'ionic' ? 0.55 : 1);
        bondGroup.add(m);
      }
    });

    // Center bounding box
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3()).length();
    camera.position.set(0, size * 0.35, Math.max(5.4, size * 1.45));
    controls.update();

    const clock = new THREE.Clock();
    let entranceT = 0;
    let currentExplode = 0;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      entranceT = Math.min(1, entranceT + dt * 1.6);
      const eased = easeOutExpo(entranceT);

      const st = stateRef.current;
      const targetExplode = st.explode ? 1 : 0;
      currentExplode += (targetExplode - currentExplode) * Math.min(1, dt * 8);

      const isSpaceFill = st.styleMode === 'space-fill';
      bondGroup.visible = !isSpaceFill && currentExplode < 0.7;

      atomMeshes.forEach(({ mesh, basePos }) => {
        const expFactor = 1 + currentExplode * 0.72;
        mesh.position.copy(basePos).multiplyScalar(expFactor * (0.25 + 0.75 * eased));
        const targetScale = (isSpaceFill ? 2.15 : 1.0) * eased;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.16);
      });

      if (st.autoRotate) {
        root.rotation.y += dt * 0.42;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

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
      ro.disconnect();
      controls.dispose();
      envTex.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [molecule.id]);

  return (
    <>
      <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
      {webglUnavailable && <p className="molecule-webgl-message" role="status">Trình duyệt hiện không dùng được WebGL để hiển thị mô hình 3D.</p>}
    </>
  );
}
