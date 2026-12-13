import { RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface HeroSanctuary3DProps {
  darkMode: boolean;
}

// Reusable math scratch objects (zero per-frame allocations)
const _vec3 = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _targetBg = new THREE.Color();

const LIGHT_BG = new THREE.Color('#EFECE5');
const DARK_BG = new THREE.Color('#091326');

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    grad.addColorStop(0, 'rgba(10, 34, 70, 0.34)');
    grad.addColorStop(0.55, 'rgba(13, 110, 102, 0.12)');
    grad.addColorStop(1, 'rgba(10, 34, 70, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArchShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-0.34, -1.25);
  shape.quadraticCurveTo(-1.38, -0.45, -1.28, 0.55);
  shape.quadraticCurveTo(-1.12, 1.32, -0.34, 1.48);
  shape.quadraticCurveTo(-0.78, 0.92, -0.82, 0.12);
  shape.quadraticCurveTo(-0.84, -0.68, -0.34, -1.25);
  return shape;
}

export function HeroSanctuary3D({ darkMode }: HeroSanctuary3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const darkRef = useRef(darkMode);
  const explodedRef = useRef(false);
  const resetViewFnRef = useRef<(() => void) | null>(null);
  const syncThemeFnRef = useRef<(() => void) | null>(null);

  const [exploded, setExploded] = useState(false);

  useEffect(() => {
    darkRef.current = darkMode;
    syncThemeFnRef.current?.();
  }, [darkMode]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL detection via renderer string
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 320);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialColor = darkRef.current ? DARK_BG.clone() : LIGHT_BG.clone();
    scene.background = initialColor;
    scene.fog = new THREE.FogExp2(initialColor.getHex(), 0.048);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 0.45, 6.4);
    camera.lookAt(0, 0, 0);

    // 2. Mandatory Studio Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3. 3-Point Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x9be7de, 0x0a2246, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    keyLight.position.set(4.5, 6, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 1.2);
    rimLight.position.set(-5, 2.5, -4);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(0xe3b562, 1.6, 8, 2);
    coreLight.position.set(0, 0.1, 0);
    scene.add(coreLight);

    // 4. Composite Multi-Part Procedural Sculpture ("Prisme Këru Soutura")
    const sculptureRoot = new THREE.Group();
    scene.add(sculptureRoot);

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];
    const texturesToDispose: THREE.Texture[] = [];

    // Part 1: Inner faceted radiant gold seed core
    const innerSeedGeo = new THREE.OctahedronGeometry(0.46, 0);
    geometriesToDispose.push(innerSeedGeo);
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd49a3a,
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      emissive: 0x3d2405,
      emissiveIntensity: 0.35,
    });
    materialsToDispose.push(goldMat);
    const innerSeed = new THREE.Mesh(innerSeedGeo, goldMat);
    innerSeed.castShadow = !isSoftwareGl;
    sculptureRoot.add(innerSeed);

    // Part 2: Outer sculpted optical sea-teal crystal vessel
    const crystalGeo = new THREE.IcosahedronGeometry(0.95, 1);
    geometriesToDispose.push(crystalGeo);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x14b8a6,
      metalness: 0.04,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.9,
      transparent: true,
      opacity: isSoftwareGl ? 0.5 : 1,
      ior: 1.54,
      thickness: 1.5,
      attenuationColor: new THREE.Color(0x0d6e66),
      attenuationDistance: 1.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    });
    materialsToDispose.push(crystalMat);
    const crystalShell = new THREE.Mesh(crystalGeo, crystalMat);
    crystalShell.renderOrder = 2;
    sculptureRoot.add(crystalShell);

    // Parts 3 & 4: Opposing Extruded Sanctuary Arches (Protective Wings)
    const archShape = createArchShape();
    const archGeo = new THREE.ExtrudeGeometry(archShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 4,
      curveSegments: 24,
    });
    archGeo.center();
    geometriesToDispose.push(archGeo);

    const navyGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x164e78,
      metalness: 0.15,
      roughness: 0.16,
      transmission: isSoftwareGl ? 0 : 0.65,
      transparent: true,
      opacity: isSoftwareGl ? 0.72 : 0.94,
      ior: 1.48,
      thickness: 0.8,
      clearcoat: 0.95,
    });
    materialsToDispose.push(navyGlassMat);

    const leftArch = new THREE.Mesh(archGeo, goldMat);
    leftArch.position.set(-0.92, 0.05, 0);
    leftArch.castShadow = !isSoftwareGl;
    sculptureRoot.add(leftArch);

    const rightArch = new THREE.Mesh(archGeo, navyGlassMat);
    rightArch.position.set(0.92, 0.05, 0);
    rightArch.rotation.y = Math.PI;
    rightArch.castShadow = !isSoftwareGl;
    sculptureRoot.add(rightArch);

    // Parts 5, 6, 7: 3 Orbital Gyroscopic Protection Rings
    const ringGeo1 = new THREE.TorusGeometry(1.48, 0.022, 16, 96);
    const ringGeo2 = new THREE.TorusGeometry(1.72, 0.018, 16, 96);
    const ringGeo3 = new THREE.TorusGeometry(1.24, 0.016, 16, 84);
    geometriesToDispose.push(ringGeo1, ringGeo2, ringGeo3);

    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.6,
      roughness: 0.28,
    });
    const tealMetalMat = new THREE.MeshStandardMaterial({
      color: 0x0d6e66,
      metalness: 0.75,
      roughness: 0.25,
    });
    materialsToDispose.push(pearlMat, tealMetalMat);

    const ring1 = new THREE.Mesh(ringGeo1, goldMat);
    ring1.rotation.set(0.55, 0.35, 0);
    const ring2 = new THREE.Mesh(ringGeo2, pearlMat);
    ring2.rotation.set(-0.65, 0.4, 0.3);
    const ring3 = new THREE.Mesh(ringGeo3, tealMetalMat);
    ring3.rotation.set(1.1, -0.5, 0.2);
    sculptureRoot.add(ring1, ring2, ring3);

    // Part 8: 26 Floating Faceted Crystal Prisms via InstancedMesh
    const shardCount = 26;
    const shardGeo = new THREE.OctahedronGeometry(0.068, 0);
    geometriesToDispose.push(shardGeo);
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.2,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    materialsToDispose.push(shardMat);

    const shardsMesh = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
    shardsMesh.frustumCulled = false;

    const shardColors = [
      new THREE.Color(0x2dd4bf),
      new THREE.Color(0xe3b562),
      new THREE.Color(0x93c5fd),
    ];
    const shardSpecs = Array.from({ length: shardCount }, (_, i) => {
      shardsMesh.setColorAt(i, shardColors[i % shardColors.length]);
      return {
        angle: (i / shardCount) * Math.PI * 2,
        radius: 1.75 + (i % 5) * 0.26,
        yBase: -0.9 + ((i * 7) % 13) * 0.15,
        speed: 0.16 + (i % 4) * 0.055,
        scale: 0.7 + (i % 3) * 0.32,
        phase: i * 0.65,
      };
    });
    if (shardsMesh.instanceColor) shardsMesh.instanceColor.needsUpdate = true;
    shardsMesh.computeBoundingSphere();
    sculptureRoot.add(shardsMesh);

    // 5. Contact Grounding Halo & Soft Radial Shadow
    const shadowTex = createContactShadowTexture();
    texturesToDispose.push(shadowTex);
    const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
    geometriesToDispose.push(shadowGeo);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    });
    materialsToDispose.push(shadowMat);
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.78;
    scene.add(shadowPlane);

    const haloGeo = new THREE.RingGeometry(1.18, 1.24, 64);
    geometriesToDispose.push(haloGeo);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xc58b2a,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    materialsToDispose.push(haloMat);
    const haloRing = new THREE.Mesh(haloGeo, haloMat);
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.position.y = -1.76;
    scene.add(haloRing);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 6. Interactive Pointer Orbit + Parallax State
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = 0.22;
    let targetRotX = 0.08;
    let curRotY = 0.22;
    let curRotX = 0.08;
    let hoverX = 0;
    let hoverY = 0;
    let explodeFactor = 0;

    resetViewFnRef.current = () => {
      targetRotY = 0.22;
      targetRotX = 0.08;
      setExploded(false);
    };

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'pan-y';
    canvas.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      hoverX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.26;
      hoverY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.16;

      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY += dx * 0.008;
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.006, -0.55, 0.55);
    };

    const onPointerUp = () => {
      dragging = false;
      canvas.style.cursor = 'grab';
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 7. Animation Loop with Software-WebGL Pacing
    let disposed = false;
    let frameId = 0;
    const startMs = performance.now();
    let lastMs = startMs;
    let lastDarkState = darkRef.current;

    const applyThemeNow = (instant: boolean, delta: number) => {
      _targetBg.copy(darkRef.current ? DARK_BG : LIGHT_BG);
      if (scene.background instanceof THREE.Color) {
        if (instant || isSoftwareGl) {
          scene.background.copy(_targetBg);
        } else {
          scene.background.lerp(_targetBg, 1 - Math.exp(-12 * delta));
        }
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(scene.background);
        }
      }
      shadowMat.opacity = darkRef.current ? 0.34 : 0.72;
      haloMat.opacity = darkRef.current ? 0.56 : 0.35;
      rimLight.intensity = darkRef.current ? 1.75 : 1.2;
      coreLight.intensity = darkRef.current ? 2.15 : 1.6;
    };

    syncThemeFnRef.current = () => {
      if (disposed) return;
      applyThemeNow(true, 0);
      renderer.render(scene, camera);
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const nowMs = performance.now();
      const delta = Math.min(Math.max((nowMs - lastMs) / 1000, 0.001), 0.1);
      const elapsed = (nowMs - startMs) / 1000;
      lastMs = nowMs;

      const themeChanged = lastDarkState !== darkRef.current;
      lastDarkState = darkRef.current;
      applyThemeNow(themeChanged, delta);

      // Damped interactive orbit + gentle ambient auto-rotation
      if (!dragging) {
        targetRotY += delta * 0.2;
      }
      curRotY = THREE.MathUtils.damp(curRotY, targetRotY + hoverX, 6, delta);
      curRotX = THREE.MathUtils.damp(curRotX, targetRotX + hoverY, 6, delta);

      sculptureRoot.rotation.y = curRotY;
      sculptureRoot.rotation.x = curRotX;
      sculptureRoot.position.y = Math.sin(elapsed * 1.15) * 0.09;

      // Exploded / unfolded glass sanctuary expansion
      const targetExplode = explodedRef.current ? 1 : 0;
      explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 5.5, delta);

      leftArch.position.x = -0.92 - explodeFactor * 0.42;
      rightArch.position.x = 0.92 + explodeFactor * 0.42;
      crystalShell.scale.setScalar(1 + explodeFactor * 0.12);

      // Core & orbital rings harmonic kinematics
      innerSeed.rotation.y = -elapsed * 0.65;
      innerSeed.rotation.z = Math.sin(elapsed * 0.8) * 0.25;
      crystalShell.rotation.y = elapsed * 0.18;

      ring1.rotation.z = elapsed * 0.24;
      ring2.rotation.x = -0.65 + Math.sin(elapsed * 0.4) * 0.14;
      ring2.rotation.z = -elapsed * 0.19;
      ring3.rotation.y = -0.5 + elapsed * 0.28;

      // Update floating instanced shards (zero GC)
      for (let i = 0; i < shardCount; i++) {
        const spec = shardSpecs[i];
        const a = spec.angle + elapsed * spec.speed;
        const r = spec.radius + explodeFactor * 0.38;
        _vec3.set(
          Math.cos(a) * r,
          spec.yBase + Math.sin(elapsed * 1.2 + spec.phase) * 0.24,
          Math.sin(a) * r,
        );
        _euler.set(elapsed * 0.6 + spec.phase, a, elapsed * 0.4);
        _quat.setFromEuler(_euler);
        _scale.setScalar(spec.scale);
        _mat4.compose(_vec3, _quat, _scale);
        shardsMesh.setMatrixAt(i, _mat4);
      }
      shardsMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);

      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      className={`relative h-full min-h-[360px] lg:min-h-[450px] rounded-3xl overflow-hidden border transition-colors duration-300 shadow-2xl ${
        darkMode
          ? 'border-white/15 bg-[#091326] shadow-black/50'
          : 'border-white/80 bg-[#EFECE5] shadow-[#0A2246]/12'
      }`}
    >
      {/* Dedicated WebGL mount container (isolated from React HUD siblings) */}
      <div
        ref={mountRef}
        aria-label="Sculpture 3D interactive en verre et or représentant le refuge Këru Soutura"
        className="w-full h-full min-h-[360px] lg:min-h-[450px]"
      />

      {/* Non-occluding bottom translucent control dock (solid rgba, zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3">
        <div
          className={`pointer-events-auto rounded-2xl px-4 py-2.5 border ${
            darkMode
              ? 'bg-[#071122]/88 border-white/15 text-slate-100'
              : 'bg-[#0A2246]/88 border-white/20 text-white'
          }`}
        >
          <p className="text-[11px] uppercase tracking-widest text-[#E3B562] font-semibold">
            Sanctuaire 3D · Dakar
          </p>
          <p className="text-xs text-stone-200 mt-0.5">
            Glissez pour orienter le prisme en verre
          </p>
        </div>

        <div
          className={`pointer-events-auto inline-flex items-center gap-1.5 p-1 rounded-full border ${
            darkMode
              ? 'bg-[#071122]/88 border-white/15'
              : 'bg-[#0A2246]/88 border-white/20'
          }`}
        >
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
              exploded
                ? 'bg-[#0D6E66] text-white'
                : 'text-stone-100 hover:bg-white/12'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E3B562]" />
            <span>{exploded ? 'Refermer' : 'Déployer'}</span>
          </button>

          <button
            type="button"
            onClick={() => resetViewFnRef.current?.()}
            aria-label="Réinitialiser la vue 3D"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-200 hover:text-white rounded-full hover:bg-white/12 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
