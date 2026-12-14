import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Eye, EyeOff, Pause, Play, RotateCcw } from 'lucide-react';
import { AccumulationYearPoint } from '../math/retirementEngine';
import { CurrencyCode, formatCompactCurrency, formatCurrency } from '../utils/formatters';

interface Wealth3DVisualProps {
  schedule: AccumulationYearPoint[];
  requiredCorpus: number;
  currency: CurrencyCode;
  isSurplus: boolean;
}

interface SampledMilestone {
  yearIndex: number;
  age: number;
  totalContributions: number;
  investmentGrowth: number;
  nominalBalance: number;
  realBalance: number;
}

type CameraPreset = 'iso' | 'side' | 'top';

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  iso: { pos: [11.5, 7.6, 12.2], target: [0, 2.3, 0], label: 'Isometric' },
  side: { pos: [0.2, 4.1, 14.5], target: [0, 2.4, 0], label: 'Growth Curve' },
  top: { pos: [0.1, 16.5, 4.2], target: [0, 1.0, 0], label: 'Top Plan' },
};

function sampleSchedule(schedule: AccumulationYearPoint[], maxBars = 13): SampledMilestone[] {
  if (schedule.length === 0) return [];
  if (schedule.length <= maxBars) {
    return schedule.map((d) => ({
      yearIndex: d.yearIndex,
      age: d.age,
      totalContributions: d.totalContributions,
      investmentGrowth: d.investmentGrowth,
      nominalBalance: d.nominalBalance,
      realBalance: d.realBalance,
    }));
  }
  const picked = new Set<number>([0, schedule.length - 1]);
  const step = (schedule.length - 1) / (maxBars - 1);
  for (let i = 1; i < maxBars - 1; i++) {
    picked.add(Math.round(i * step));
  }
  return Array.from(picked)
    .sort((a, b) => a - b)
    .map((idx) => {
      const d = schedule[idx];
      return {
        yearIndex: d.yearIndex,
        age: d.age,
        totalContributions: d.totalContributions,
        investmentGrowth: d.investmentGrowth,
        nominalBalance: d.nominalBalance,
        realBalance: d.realBalance,
      };
    });
}

function detectSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return false;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

export const Wealth3DVisual: React.FC<Wealth3DVisualProps> = ({
  schedule,
  requiredCorpus,
  currency,
  isSurplus,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPreset>('iso');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const milestones = useMemo(() => sampleSchedule(schedule, 13), [schedule]);
  const selectedMilestone =
    hoveredIdx !== null && milestones[hoveredIdx]
      ? milestones[hoveredIdx]
      : milestones[milestones.length - 1] ?? null;

  const latestRef = useRef({
    milestones,
    requiredCorpus,
    autoRotate,
  });
  latestRef.current = { milestones, requiredCorpus, autoRotate };

  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const sceneSyncRef = useRef<(() => void) | null>(null);

  const applyPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    const p = CAMERA_PRESETS[preset];
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...p.pos),
      target: new THREE.Vector3(...p.target),
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement('canvas');
      const gl2 = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl2) {
        setWebglError(true);
        return;
      }
      const isSoftwareGl = detectSoftwareRenderer(gl2);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 380);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xf1f5f9);
      scene.fog = new THREE.Fog(0xf1f5f9, 22, 46);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(
        40,
        (container.clientWidth || 640) / Math.max(1, container.clientHeight || 380),
        0.1,
        100
      );
      camera.position.set(...CAMERA_PRESETS.iso.pos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minDistance = 7;
      controls.maxDistance = 26;
      controls.maxPolarAngle = Math.PI * 0.48;
      controls.target.set(...CAMERA_PRESETS.iso.target);
      controls.autoRotate = latestRef.current.autoRotate;
      controls.autoRotateSpeed = 0.55;

      // Cancel camera preset glide on user interaction
      const onControlStart = () => {
        cameraGoalRef.current = null;
      };
      controls.addEventListener('start', onControlStart);

      // Lighting
      const hemi = new THREE.HemisphereLight(0xe0f2fe, 0xcbd5e1, 0.85);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.9);
      keyLight.position.set(10, 14, 9);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 36;
      keyLight.shadow.camera.left = -10;
      keyLight.shadow.camera.right = 10;
      keyLight.shadow.camera.top = 10;
      keyLight.shadow.camera.bottom = -10;
      keyLight.shadow.bias = -0.0005;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x99f6e4, 0.65);
      rimLight.position.set(-9, 6, -8);
      scene.add(rimLight);

      // Architectural Grounded Plinth & Coordinate Grid
      const stageGroup = new THREE.Group();
      scene.add(stageGroup);

      const plinthGeo = new THREE.BoxGeometry(15.2, 0.34, 6.2);
      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.45,
        metalness: 0.05,
      });
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.set(0, -0.17, 0);
      plinth.receiveShadow = !isSoftwareGl;
      stageGroup.add(plinth);

      const trimGeo = new THREE.BoxGeometry(15.32, 0.08, 6.32);
      const trimMat = new THREE.MeshStandardMaterial({
        color: 0x1e3a8a,
        roughness: 0.32,
        metalness: 0.5,
      });
      const trim = new THREE.Mesh(trimGeo, trimMat);
      trim.position.set(0, -0.34, 0);
      stageGroup.add(trim);

      const grid = new THREE.GridHelper(16, 16, 0x94a3b8, 0xdbeafe);
      grid.position.y = 0.004;
      stageGroup.add(grid);

      // Materials for dynamic pillars
      const principalMat = new THREE.MeshStandardMaterial({
        color: 0x1e3a8a,
        roughness: 0.28,
        metalness: 0.35,
      });
      const growthMat = new THREE.MeshPhysicalMaterial({
        color: 0x0d9488,
        roughness: 0.16,
        metalness: 0.12,
        clearcoat: 0.85,
        clearcoatRoughness: 0.15,
      });
      const capMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.25,
        metalness: 0.72,
      });
      const realBarMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.3,
        metalness: 0.2,
      });
      const highlightPrincipalMat = new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        roughness: 0.2,
        metalness: 0.4,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.25,
      });
      const highlightGrowthMat = new THREE.MeshPhysicalMaterial({
        color: 0x14b8a6,
        roughness: 0.12,
        metalness: 0.15,
        clearcoat: 0.9,
        emissive: 0x0d9488,
        emissiveIntensity: 0.22,
      });

      const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
      const capGeo = new THREE.BoxGeometry(0.68, 0.06, 0.68);
      const plinthRingGeo = new THREE.BoxGeometry(0.74, 0.05, 0.74);

      const MAX_BARS = 13;
      const pillarsGroup = new THREE.Group();
      scene.add(pillarsGroup);

      interface PillarSlot {
        root: THREE.Group;
        principalMesh: THREE.Mesh;
        growthMesh: THREE.Mesh;
        capMesh: THREE.Mesh;
        realMesh: THREE.Mesh;
        targetPrinH: number;
        targetGrowthH: number;
        targetRealH: number;
        currentPrinH: number;
        currentGrowthH: number;
        currentRealH: number;
        active: boolean;
      }

      const slots: PillarSlot[] = [];
      const interactiveMeshes: THREE.Object3D[] = [];

      for (let idx = 0; idx < MAX_BARS; idx++) {
        const root = new THREE.Group();

        const baseRing = new THREE.Mesh(plinthRingGeo, trimMat);
        baseRing.position.y = 0.025;
        root.add(baseRing);

        const principalMesh = new THREE.Mesh(unitBoxGeo, principalMat);
        principalMesh.scale.set(0.62, 1, 0.62);
        principalMesh.castShadow = !isSoftwareGl;
        principalMesh.receiveShadow = !isSoftwareGl;
        principalMesh.userData = { pillarIndex: idx };
        root.add(principalMesh);
        interactiveMeshes.push(principalMesh);

        const growthMesh = new THREE.Mesh(unitBoxGeo, growthMat);
        growthMesh.scale.set(0.58, 1, 0.58);
        growthMesh.castShadow = !isSoftwareGl;
        growthMesh.receiveShadow = !isSoftwareGl;
        growthMesh.userData = { pillarIndex: idx };
        root.add(growthMesh);
        interactiveMeshes.push(growthMesh);

        const capMesh = new THREE.Mesh(capGeo, capMat);
        root.add(capMesh);

        // Secondary rear mini-bar showing Inflation-Adjusted Purchasing Power
        const realMesh = new THREE.Mesh(unitBoxGeo, realBarMat);
        realMesh.scale.set(0.32, 1, 0.32);
        realMesh.position.set(0, 0.5, -1.05);
        realMesh.castShadow = !isSoftwareGl;
        realMesh.userData = { pillarIndex: idx };
        root.add(realMesh);
        interactiveMeshes.push(realMesh);

        pillarsGroup.add(root);
        slots.push({
          root,
          principalMesh,
          growthMesh,
          capMesh,
          realMesh,
          targetPrinH: 0.2,
          targetGrowthH: 0.2,
          targetRealH: 0.2,
          currentPrinH: 0.05,
          currentGrowthH: 0.05,
          currentRealH: 0.05,
          active: false,
        });
      }

      // Target Required Corpus Horizontal Frame (Amber-Gold)
      const targetGroup = new THREE.Group();
      scene.add(targetGroup);
      const targetPlaneGeo = new THREE.BoxGeometry(13.6, 0.03, 3.6);
      const targetPlaneMat = new THREE.MeshBasicMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0.12,
      });
      const targetPlane = new THREE.Mesh(targetPlaneGeo, targetPlaneMat);
      targetPlane.position.set(0, 0, -0.35);
      targetGroup.add(targetPlane);

      const targetEdgeGeo = new THREE.EdgesGeometry(targetPlaneGeo);
      const targetEdgeMat = new THREE.LineBasicMaterial({ color: 0xb45309 });
      const targetEdge = new THREE.LineSegments(targetEdgeGeo, targetEdgeMat);
      targetEdge.position.copy(targetPlane.position);
      targetGroup.add(targetEdge);

      let targetHeightGoal = 3.0;

      // Exponential trajectory tube connecting top peaks
      const curveMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.25,
        metalness: 0.75,
      });
      let curveMesh: THREE.Mesh | null = null;

      const rebuildTargets = () => {
        const { milestones: ms, requiredCorpus: req } = latestRef.current;
        const count = Math.min(ms.length, MAX_BARS);
        const maxNom = Math.max(
          ...ms.map((m) => m.nominalBalance),
          req * 1.05,
          1
        );
        const maxSceneH = 5.4;

        targetHeightGoal = Math.max(0.25, Math.min(5.9, (req / maxNom) * maxSceneH));

        const spanX = 11.4;
        const peakPoints: THREE.Vector3[] = [];

        for (let idx = 0; idx < MAX_BARS; idx++) {
          const slot = slots[idx];
          if (idx < count) {
            const item = ms[idx];
            slot.active = true;
            slot.root.visible = true;
            const x = count === 1 ? 0 : -spanX / 2 + (idx / (count - 1)) * spanX;
            slot.root.position.set(x, 0, 0.35);

            const prinH = Math.max(0.08, (item.totalContributions / maxNom) * maxSceneH);
            const growH = Math.max(0.04, (item.investmentGrowth / maxNom) * maxSceneH);
            const realH = Math.max(0.08, (item.realBalance / maxNom) * maxSceneH);

            slot.targetPrinH = prinH;
            slot.targetGrowthH = growH;
            slot.targetRealH = realH;

            peakPoints.push(new THREE.Vector3(x, prinH + growH + 0.14, 0.35));
          } else {
            slot.active = false;
            slot.root.visible = false;
          }
        }

        if (curveMesh) {
          scene.remove(curveMesh);
          curveMesh.geometry.dispose();
          curveMesh = null;
        }
        if (peakPoints.length >= 2) {
          const spline = new THREE.CatmullRomCurve3(peakPoints);
          const tubeGeo = new THREE.TubeGeometry(spline, 48, 0.045, 8, false);
          curveMesh = new THREE.Mesh(tubeGeo, curveMat);
          scene.add(curveMesh);
        }
      };

      sceneSyncRef.current = rebuildTargets;
      rebuildTargets();

      // Raycasting for interactive pillar selection
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let activeHoverIndex: number | null = null;

      const onPointerMove = (e: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        const nextIdx =
          hits.length > 0 && typeof hits[0].object.userData?.pillarIndex === 'number'
            ? (hits[0].object.userData.pillarIndex as number)
            : null;
        if (nextIdx !== activeHoverIndex) {
          activeHoverIndex = nextIdx;
          setHoveredIdx(nextIdx);
          renderer.domElement.style.cursor = nextIdx !== null ? 'pointer' : 'grab';
        }
      };
      const onPointerLeave = () => {
        if (activeHoverIndex !== null) {
          activeHoverIndex = null;
          setHoveredIdx(null);
          renderer.domElement.style.cursor = 'grab';
        }
      };

      renderer.domElement.style.cursor = 'grab';
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerleave', onPointerLeave);

      // ResizeObserver
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = Math.max(240, Math.floor(entry.contentRect.width));
          const h = Math.max(260, Math.floor(entry.contentRect.height));
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      });
      resizeObserver.observe(container);

      // WebGL context loss safety
      const onContextLost = (ev: Event) => {
        ev.preventDefault();
        setWebglError(true);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);

      // Animation Loop with Software-WebGL Pacing
      let disposed = false;
      let rafId = 0;
      let timerId = 0;
      let lastTime = performance.now();

      const rawGl = renderer.getContext() as WebGL2RenderingContext;
      const canFence = !!(isSoftwareGl && typeof rawGl?.fenceSync === 'function');

      const tick = () => {
        if (disposed) return;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        controls.autoRotate = latestRef.current.autoRotate;

        if (cameraGoalRef.current) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraGoalRef.current.pos.x, 6, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraGoalRef.current.pos.y, 6, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraGoalRef.current.pos.z, 6, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, cameraGoalRef.current.target.x, 6, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, cameraGoalRef.current.target.y, 6, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, cameraGoalRef.current.target.z, 6, dt);
          if (camera.position.distanceTo(cameraGoalRef.current.pos) < 0.03) {
            cameraGoalRef.current = null;
          }
        }

        // Smoothly damp bar heights & target frame
        targetGroup.position.y = THREE.MathUtils.damp(targetGroup.position.y, targetHeightGoal, 7, dt);

        for (let idx = 0; idx < slots.length; idx++) {
          const s = slots[idx];
          if (!s.active) continue;
          s.currentPrinH = THREE.MathUtils.damp(s.currentPrinH, s.targetPrinH, 8, dt);
          s.currentGrowthH = THREE.MathUtils.damp(s.currentGrowthH, s.targetGrowthH, 8, dt);
          s.currentRealH = THREE.MathUtils.damp(s.currentRealH, s.targetRealH, 8, dt);

          s.principalMesh.scale.y = s.currentPrinH;
          s.principalMesh.position.y = 0.05 + s.currentPrinH / 2;

          s.growthMesh.scale.y = s.currentGrowthH;
          s.growthMesh.position.y = 0.05 + s.currentPrinH + s.currentGrowthH / 2;

          s.capMesh.position.y = 0.05 + s.currentPrinH + s.currentGrowthH + 0.03;

          s.realMesh.scale.y = s.currentRealH;
          s.realMesh.position.y = 0.05 + s.currentRealH / 2;

          const isHov = activeHoverIndex === idx;
          s.principalMesh.material = isHov ? highlightPrincipalMat : principalMat;
          s.growthMesh.material = isHov ? highlightGrowthMat : growthMat;
        }

        controls.update();
        renderer.render(scene, camera);

        if (isSoftwareGl) {
          if (canFence) {
            const sync = rawGl.fenceSync(rawGl.SYNC_GPU_COMMANDS_COMPLETE, 0);
            rawGl.flush();
            if (sync) rawGl.deleteSync(sync);
          }
          timerId = window.setTimeout(tick, 24);
        } else {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      if (isSoftwareGl) {
        timerId = window.setTimeout(tick, 0);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }

      return () => {
        disposed = true;
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(timerId);
        resizeObserver.disconnect();
        controls.removeEventListener('start', onControlStart);
        controls.dispose();
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

        plinthGeo.dispose();
        plinthMat.dispose();
        trimGeo.dispose();
        trimMat.dispose();
        unitBoxGeo.dispose();
        capGeo.dispose();
        plinthRingGeo.dispose();
        targetPlaneGeo.dispose();
        targetPlaneMat.dispose();
        targetEdgeGeo.dispose();
        targetEdgeMat.dispose();
        principalMat.dispose();
        growthMat.dispose();
        capMat.dispose();
        realBarMat.dispose();
        highlightPrincipalMat.dispose();
        highlightGrowthMat.dispose();
        curveMat.dispose();
        if (curveMesh) curveMesh.geometry.dispose();
        envRT.dispose();
        renderer.dispose();
      };
    } catch {
      setWebglError(true);
    }
  }, []);

  // Trigger scene geometry target update whenever inputs recalculate
  useEffect(() => {
    sceneSyncRef.current?.();
  }, [milestones, requiredCorpus]);

  if (webglError) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-2">
        <div className="text-sm font-semibold text-slate-900">
          3D Wealth Staircase Visualization
        </div>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Interactive 3D WebGL preview is unavailable on this browser context. All 2D SVG charts
          and mathematical schedules below remain fully active.
        </p>
      </div>
    );
  }

  return (
    <section
      aria-label="Interactive 3D Compound Wealth Staircase"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
    >
      {/* Top Strip Header */}
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Interactive 3D Wealth Staircase &amp; Compound Growth Curve
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Drag to orbit · Scroll to zoom · Hover any pillar to inspect exact values at that age
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#1e3a8a]" />
            Personal Principal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0d9488]" />
            Compound Growth
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-400" />
            Real Purchasing Power
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-amber-600" />
            Required Corpus Plane
          </span>
        </div>
      </div>

      {/* 3D Viewport Stage */}
      <div className="relative w-full h-[360px] sm:h-[400px] bg-slate-100">
        <div ref={mountRef} className="w-full h-full" />

        {/* Unobtrusive Top-Left Live Milestone Readout */}
        {selectedMilestone && (
          <div className="pointer-events-none absolute top-3 left-3 bg-white/95 border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-sm max-w-[280px]">
            <div className="flex items-center justify-between gap-3 text-[11px] font-semibold text-slate-500">
              <span>
                {hoveredIdx !== null ? 'Inspected Pillar' : 'Final Retirement Target'}
              </span>
              <span className="font-mono text-[#1e3a8a]">Age {selectedMilestone.age}</span>
            </div>
            <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900">
              {formatCurrency(selectedMilestone.nominalBalance, currency)}
            </div>
            <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10.5px] text-slate-600 font-mono tabular-nums">
              <span>Principal:</span>
              <span className="text-right text-[#1e3a8a]">
                {formatCompactCurrency(selectedMilestone.totalContributions, currency)}
              </span>
              <span>Growth:</span>
              <span className="text-right text-teal-700 font-semibold">
                +{formatCompactCurrency(selectedMilestone.investmentGrowth, currency)}
              </span>
              <span>Today&apos;s Value:</span>
              <span className="text-right text-sky-700">
                {formatCompactCurrency(selectedMilestone.realBalance, currency)}
              </span>
            </div>
          </div>
        )}

        {/* Top-Right Status Tag */}
        <div className="pointer-events-none absolute top-3 right-3 bg-white/95 border border-slate-200 rounded-lg px-3 py-1.5 text-[11px] font-mono tabular-nums shadow-sm">
          <span className="text-slate-500">Target Plane: </span>
          <span className={isSurplus ? 'font-bold text-emerald-700' : 'font-bold text-amber-700'}>
            {formatCompactCurrency(requiredCorpus, currency)}
          </span>
        </div>

        {/* Clean Bottom Control Dock (Compact & Collapsible) */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2 py-1.5 shadow-sm">
          {showControls && (
            <>
              {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    activePreset === preset
                      ? 'bg-[#1e3a8a] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {CAMERA_PRESETS[preset].label}
                </button>
              ))}
              <span className="h-4 w-px bg-slate-200 mx-0.5" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                title={autoRotate ? 'Pause 3D rotation' : 'Resume 3D rotation'}
              >
                {autoRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {autoRotate ? 'Pause' : 'Rotate'}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('iso')}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Reset 3D camera"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <span className="h-4 w-px bg-slate-200 mx-0.5" aria-hidden="true" />
            </>
          )}
          <button
            type="button"
            onClick={() => setShowControls((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
          >
            {showControls ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            {showControls ? 'Hide Dock' : '3D Controls'}
          </button>
        </div>
      </div>
    </section>
  );
};
