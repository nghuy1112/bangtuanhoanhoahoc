import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CATEGORY_META, ELEMENTS, type ChemicalElement, type ElementCategory } from '../../data/elements';
import { easeOutCubic } from './threeUtils';

export type SpatialFormation = 'table' | 'helix' | 'sphere' | 'lattice';

interface PeriodicTable3DStageProps {
  formation: SpatialFormation;
  activeCategory: ElementCategory | 'all';
  searchQuery: string;
  onSelectElement: (el: ChemicalElement) => void;
  onHoverElement: (el: ChemicalElement | null) => void;
}

function createTileTexture(el: ChemicalElement): THREE.CanvasTexture {
  const w = 256;
  const h = 300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const meta = CATEGORY_META[el.category];

  // Dark optical specimen card with high-contrast mineral pigment edge
  ctx.fillStyle = '#141b25';
  ctx.fillRect(0, 0, w, h);

  // Top pigment strip
  ctx.fillStyle = meta.color;
  ctx.fillRect(0, 0, w, 14);

  // Subtle crisp border
  ctx.strokeStyle = meta.color;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  // Atomic Number
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 30px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(String(el.number), 18, 52);

  // Block tag
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(el.block, w - 18, 48);

  // Large Element Symbol
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 94px "Bricolage Grotesque", "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(el.symbol, w / 2, 162);

  // Vietnamese Name
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 26px "Be Vietnam Pro", sans-serif';
  ctx.fillText(el.nameVi.slice(0, 14), w / 2, 214);

  // Atomic Mass
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(String(el.atomicMass), w / 2, 254);

  // Bottom shells summary
  ctx.fillStyle = meta.color;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(el.shells.join('·'), w / 2, 282);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface TargetPose {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
}

function computeFormations(): Record<SpatialFormation, TargetPose[]> {
  const table: TargetPose[] = [];
  const helix: TargetPose[] = [];
  const sphere: TargetPose[] = [];
  const lattice: TargetPose[] = [];

  const dummy = new THREE.Object3D();
  const total = ELEMENTS.length;

  ELEMENTS.forEach((el, i) => {
    // 1. Flat 3D Periodic Table
    const tx = (el.xpos - 9.5) * 1.48;
    const ty = -(el.ypos - 5.2) * 1.72;
    const tz = el.ypos >= 9 ? 0.6 : 0;
    dummy.position.set(tx, ty, tz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    table.push({ pos: dummy.position.clone(), quat: dummy.quaternion.clone() });

    // 2. Cylindrical Helix
    const theta = i * 0.215 + Math.PI;
    const radiusH = 10.6;
    const hy = -(i * 0.145) + 8.4;
    dummy.position.set(Math.sin(theta) * radiusH, hy, Math.cos(theta) * radiusH);
    dummy.lookAt(Math.sin(theta) * (radiusH * 2), hy, Math.cos(theta) * (radiusH * 2));
    helix.push({ pos: dummy.position.clone(), quat: dummy.quaternion.clone() });

    // 3. Fibonacci Sphere
    const phi = Math.acos(-1 + (2 * i + 1) / total);
    const thetaS = Math.sqrt(total * Math.PI) * phi;
    const radiusS = 10.5;
    const sx = radiusS * Math.cos(thetaS) * Math.sin(phi);
    const sy = radiusS * Math.cos(phi);
    const sz = radiusS * Math.sin(thetaS) * Math.sin(phi);
    dummy.position.set(sx, sy, sz);
    dummy.lookAt(sx * 2, sy * 2, sz * 2);
    sphere.push({ pos: dummy.position.clone(), quat: dummy.quaternion.clone() });

    // 4. 3D Crystal Lattice (6 x 5 x 4)
    const lx = ((i % 6) - 2.5) * 2.8;
    const ly = (Math.floor(i / 6) % 5 - 2) * 2.8;
    const lz = (Math.floor(i / 30) - 1.5) * 4.2;
    dummy.position.set(lx, -ly, lz);
    dummy.rotation.set(0, 0, 0);
    lattice.push({ pos: dummy.position.clone(), quat: dummy.quaternion.clone() });
  });

  return { table, helix, sphere, lattice };
}

export function PeriodicTable3DStage({
  formation,
  activeCategory,
  searchQuery,
  onSelectElement,
  onHoverElement,
}: PeriodicTable3DStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const formationRef = useRef<SpatialFormation>(formation);
  const morphStartRef = useRef<number>(0);
  const startPosesRef = useRef<TargetPose[]>([]);
  const filterRef = useRef({ activeCategory, searchQuery });
  const callbacksRef = useRef({ onSelectElement, onHoverElement });
  const meshesRef = useRef<THREE.Mesh[]>([]);
  const cameraResetRef = useRef<THREE.Vector3 | null>(null);

  filterRef.current = { activeCategory, searchQuery };
  callbacksRef.current = { onSelectElement, onHoverElement };

  useEffect(() => {
    formationRef.current = formation;
    morphStartRef.current = performance.now();
    startPosesRef.current = meshesRef.current.map((m) => ({
      pos: m.position.clone(),
      quat: m.quaternion.clone(),
    }));
    cameraResetRef.current =
      formation === 'table'
        ? new THREE.Vector3(0, 0.5, 24.5)
        : formation === 'lattice'
        ? new THREE.Vector3(14, 9, 23)
        : new THREE.Vector3(0, 3.2, 26);
  }, [formation]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1219);
    scene.fog = new THREE.FogExp2(0x0d1219, 0.011);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 160);
    camera.position.set(0, 0.5, 24.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 8;
    controls.maxDistance = 54;

    const onControlStart = () => {
      cameraResetRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    // Subtle spatial reference grid
    const grid = new THREE.GridHelper(48, 24, 0x263344, 0x18212e);
    grid.position.y = -11.5;
    scene.add(grid);

    const formations = computeFormations();
    const tileGeo = new THREE.BoxGeometry(1.32, 1.54, 0.08);
    const sideMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });

    const meshes: THREE.Mesh[] = [];
    const textures: THREE.CanvasTexture[] = [];
    const materials: THREE.MeshBasicMaterial[] = [];

    ELEMENTS.forEach((el, idx) => {
      const tex = createTileTexture(el);
      textures.push(tex);
      const faceMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 1,
      });
      materials.push(faceMat);

      const mesh = new THREE.Mesh(tileGeo, [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]);
      const initPose = formations[formationRef.current][idx];
      mesh.position.copy(initPose.pos);
      mesh.quaternion.copy(initPose.quat);
      mesh.userData = { element: el, index: idx };
      scene.add(mesh);
      meshes.push(mesh);
    });

    meshesRef.current = meshes;
    startPosesRef.current = meshes.map((m) => ({
      pos: m.position.clone(),
      quat: m.quaternion.clone(),
    }));

    // Raycaster for crisp hover & click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);
    let hoveredIndex = -1;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (ev: PointerEvent) => {
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.index as number;
        if (idx !== hoveredIndex) {
          hoveredIndex = idx;
          renderer.domElement.style.cursor = 'pointer';
          callbacksRef.current.onHoverElement(ELEMENTS[idx]);
        }
      } else if (hoveredIndex !== -1) {
        hoveredIndex = -1;
        renderer.domElement.style.cursor = 'grab';
        callbacksRef.current.onHoverElement(null);
      }
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev: PointerEvent) => {
      const moved = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (moved > 6) return; // User was orbiting, not clicking
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const el = hits[0].object.userData.element as ChemicalElement;
        callbacksRef.current.onSelectElement(el);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      const now = performance.now();
      const rawT = Math.min(1, (now - morphStartRef.current) / 920);
      const easeT = easeOutCubic(rawT);
      const targetList = formations[formationRef.current];
      const { activeCategory: cat, searchQuery: qRaw } = filterRef.current;
      const q = qRaw.trim().toLowerCase();

      if (cameraResetRef.current) {
        camera.position.lerp(cameraResetRef.current, 0.065);
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.065);
        if (camera.position.distanceTo(cameraResetRef.current) < 0.08) {
          cameraResetRef.current = null;
        }
      }

      for (let i = 0; i < meshes.length; i++) {
        const mesh = meshes[i];
        const target = targetList[i];
        const start = startPosesRef.current[i] || target;

        if (rawT < 1) {
          mesh.position.lerpVectors(start.pos, target.pos, easeT);
          mesh.quaternion.slerpQuaternions(start.quat, target.quat, easeT);
        } else {
          mesh.position.copy(target.pos);
          mesh.quaternion.copy(target.quat);
        }

        const el = ELEMENTS[i];
        const matchesCat = cat === 'all' || el.category === cat;
        const matchesSearch =
          !q ||
          el.symbol.toLowerCase().includes(q) ||
          el.nameVi.toLowerCase().includes(q) ||
          el.nameEn.toLowerCase().includes(q) ||
          String(el.number) === q;
        const matched = matchesCat && matchesSearch;

        const targetScale = hoveredIndex === i ? 1.18 : matched ? 1.0 : 0.86;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.16);

        const targetOpacity = matched ? 1.0 : 0.16;
        materials[i].opacity += (targetOpacity - materials[i].opacity) * 0.14;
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
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      tileGeo.dispose();
      sideMat.dispose();
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return <div ref={hostRef} style={{ width: '100%', height: '100%' }} />;
}
