import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RotateCcw, Upload } from 'lucide-react';
import { buildAirsusModel, AirsusRig } from '../three/buildAirsusModel';

interface ModelViewer3DProps {
  title: string;
  modelUrl?: string;
  modelName?: string;
  locked?: boolean;
  onModelFileSelected?: (url: string, fileName: string, file?: File) => void;
  onResetModel?: () => void;
  showProceduralFallback?: boolean;
  className?: string;
}

const DEFAULT_CAM_POS = new THREE.Vector3(3.4, 1.3, 7.6);
const DEFAULT_CAM_TARGET = new THREE.Vector3(0, -0.05, 0);

function detectSoftwareGl(): boolean {
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.58)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ModelViewer3D({
  title,
  modelUrl,
  modelName,
  locked = false,
  onModelFileSelected,
  onResetModel,
  showProceduralFallback = true,
  className = 'h-[420px] md:h-[480px]',
}: ModelViewer3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [rideHeight, setRideHeight] = useState(0.58);
  const [explode, setExplode] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [activeLabel, setActiveLabel] = useState<string | null>(modelName || null);

  const targetRideRef = useRef(0.58);
  const targetExplodeRef = useRef(0);
  const loadedUrlRef = useRef<string | null>(null);
  const apiRef = useRef<{
    loadUrl: (url: string, name?: string) => void;
    clearCustom: () => void;
    resetCamera: () => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    targetRideRef.current = rideHeight;
    apiRef.current?.requestRender();
  }, [rideHeight]);

  useEffect(() => {
    targetExplodeRef.current = explode;
    apiRef.current?.requestRender();
  }, [explode]);

  useEffect(() => {
    if (!apiRef.current) return;
    if (modelUrl) {
      if (loadedUrlRef.current !== modelUrl) {
        apiRef.current.loadUrl(modelUrl, modelName);
      }
    } else if (loadedUrlRef.current !== null) {
      apiRef.current.clearCustom();
    }
  }, [modelUrl, modelName]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(container.clientWidth, 1);
    const initH = Math.max(container.clientHeight, 1);
    renderer.setSize(initW, initH);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x101216);
    scene.fog = new THREE.Fog(0x101216, 12, 26);

    const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 100);
    camera.position.copy(DEFAULT_CAM_POS);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xaec4f5, 0x1e2024, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.4);
    keyLight.position.set(5.5, 7.5, 5.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4d7cff, 1.8);
    rimLight.position.set(-6, 3.2, -5.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.6, 4.5, 6);
      softbox.position.set(-4.5, 2.8, 3.5);
      softbox.lookAt(0, 0, 0);
      scene.add(softbox);
    }

    const shadowTex = createContactShadowTexture();
    const shadowPlaneGeo = new THREE.PlaneGeometry(5.8, 5.8);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -2.95, 0);
    scene.add(shadowPlane);

    const ringGeo = new THREE.RingGeometry(1.75, 1.78, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x3b63d9,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const studioRing = new THREE.Mesh(ringGeo, ringMat);
    studioRing.rotation.x = -Math.PI / 2;
    studioRing.position.set(0, -2.93, 0);
    scene.add(studioRing);

    const stagePivot = new THREE.Group();
    stagePivot.scale.setScalar(0.84);
    scene.add(stagePivot);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const airsusRig: AirsusRig = buildAirsusModel(maxAnisotropy);
    // Keep procedural demo hidden right away when a saved/custom modelUrl is about to load
    airsusRig.root.visible = showProceduralFallback && !modelUrl;
    stagePivot.add(airsusRig.root);

    let activeCustomModel: THREE.Object3D | null = null;
    let customActive = false;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.8;
    controls.maxDistance = 13;
    controls.target.copy(DEFAULT_CAM_TARGET);
    controls.update();

    let currentRide = targetRideRef.current;
    let currentExplode = targetExplodeRef.current;
    let camTransitionActive = false;
    const camGoalPos = DEFAULT_CAM_POS.clone();
    const camGoalTarget = DEFAULT_CAM_TARGET.clone();
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let renderBusy = false;
    let renderDirty = false;

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const delta = Math.min((now - lastTime) / 1000, 0.08);
        lastTime = now;

        const prevRide = currentRide;
        const prevExplode = currentExplode;

        currentRide = THREE.MathUtils.damp(currentRide, targetRideRef.current, 9, delta);
        currentExplode = THREE.MathUtils.damp(currentExplode, targetExplodeRef.current, 8, delta);

        if (!customActive && showProceduralFallback) {
          airsusRig.applyKinematics(currentRide, currentExplode);
        }

        let needsMore =
          Math.abs(currentRide - targetRideRef.current) > 0.002 ||
          Math.abs(currentExplode - targetExplodeRef.current) > 0.002 ||
          Math.abs(currentRide - prevRide) > 0.0005 ||
          Math.abs(currentExplode - prevExplode) > 0.0005;

        if (camTransitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, 7, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, 7, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, 7, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, 7, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, 7, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, 7, delta);

          if (camera.position.distanceTo(camGoalPos) < 0.02) {
            camera.position.copy(camGoalPos);
            controls.target.copy(camGoalTarget);
            camTransitionActive = false;
          } else {
            needsMore = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const onControlChange = () => requestRender();
    const onControlStart = () => {
      camTransitionActive = false;
    };
    controls.addEventListener('change', onControlChange);
    controls.addEventListener('start', onControlStart);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    const disposeObjectTree = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
    };

    const gltfLoader = new GLTFLoader();

    const loadUrl = (url: string, name?: string) => {
      loadedUrlRef.current = url;
      setLoading(true);
      setError(null);
      gltfLoader.load(
        url,
        (gltf) => {
          if (disposed) {
            disposeObjectTree(gltf.scene);
            return;
          }
          if (activeCustomModel) {
            stagePivot.remove(activeCustomModel);
            disposeObjectTree(activeCustomModel);
          }

          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const scaleFactor = 4.6 / maxDim;

          model.position.sub(center);
          model.scale.setScalar(scaleFactor);
          model.position.multiplyScalar(scaleFactor);

          model.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          airsusRig.root.visible = false;
          stagePivot.add(model);
          activeCustomModel = model;
          customActive = true;
          setActiveLabel(name || 'Custom 3D Model');
          setLoading(false);
          camGoalPos.copy(DEFAULT_CAM_POS);
          camGoalTarget.copy(DEFAULT_CAM_TARGET);
          camTransitionActive = true;
          requestRender();
        },
        undefined,
        (err) => {
          loadedUrlRef.current = null;
          setLoading(false);
          const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
          setError(`Unable to load 3D model. Make sure it is a valid .glb or .gltf file.${detail}`);
        }
      );
    };

    const clearCustom = () => {
      loadedUrlRef.current = null;
      if (activeCustomModel) {
        stagePivot.remove(activeCustomModel);
        disposeObjectTree(activeCustomModel);
        activeCustomModel = null;
      }
      customActive = false;
      airsusRig.root.visible = showProceduralFallback;
      setActiveLabel(null);
      setError(null);
      requestRender();
    };

    const resetCamera = () => {
      camGoalPos.copy(DEFAULT_CAM_POS);
      camGoalTarget.copy(DEFAULT_CAM_TARGET);
      camTransitionActive = true;
      requestRender();
    };

    apiRef.current = { loadUrl, clearCustom, resetCamera, requestRender };

    if (modelUrl) {
      loadUrl(modelUrl, modelName);
    } else {
      if (!isSoftwareGl) renderer.compile(scene, camera);
      requestRender();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      airsusRig.dispose();
      if (activeCustomModel) disposeObjectTree(activeCustomModel);
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      shadowTex.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
  }, [showProceduralFallback]);

  const handleFilePick = (file: File) => {
    if (locked) return;
    if (!/\.(glb|gltf)$/i.test(file.name)) {
      setError('Please choose a .glb or .gltf 3D model file.');
      return;
    }
    const blobUrl = URL.createObjectURL(file);
    apiRef.current?.loadUrl(blobUrl, file.name);
    onModelFileSelected?.(blobUrl, file.name, file);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (locked) {
      e.target.value = '';
      return;
    }
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) handleFilePick(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (locked) return;
    const file = e.dataTransfer.files?.[0];
    if (file) handleFilePick(file);
  };

  return (
    <div
      className="rounded-2xl overflow-hidden bg-[#101216] border border-[#23262F] flex flex-col"
      onDragOver={(e) => {
        if (locked) return;
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className={`relative w-full ${className}`}>
        <div
          ref={mountRef}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          aria-label={`Interactive 3D viewer for ${title}`}
        />

        {webglUnavailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#101216] text-sm text-[#A8A8A2]">
            WebGL support is required to display the 3D model.
          </div>
        )}

        {isDragging && (
          <div className="pointer-events-none absolute inset-3 rounded-xl border-2 border-dashed border-[#3B82F6] bg-[#101216]/85 flex items-center justify-center">
            <p className="font-display text-lg font-semibold text-white">
              Drop .GLB / .GLTF file here
            </p>
          </div>
        )}

        <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-3">
          <span className="text-xs text-[#C4CAD6]">
            {activeLabel ? `3D Model · ${activeLabel}` : `3D Preview · ${title}`}
          </span>
          {loading && <span className="text-xs text-[#93C5FD]">Loading model...</span>}
        </div>
      </div>

      {/* Clean horizontal control bar below canvas (zero occlusion & zero backdrop-blur over WebGL) */}
      <div className="px-4 py-3 bg-[#14161B] border-t border-white/10 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        {!activeLabel && showProceduralFallback ? (
          <div className="flex flex-wrap items-center gap-5">
            <label className="flex items-center gap-2.5 text-xs text-[#C8CDD8] whitespace-nowrap">
              <span>Height</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={rideHeight}
                onChange={(e) => setRideHeight(parseFloat(e.target.value))}
                className="w-24 accent-[#3B82F6] cursor-pointer"
                aria-label="Adjust ride height"
              />
              <span className="tabular-nums w-8 text-right text-white">
                {Math.round(rideHeight * 100)}%
              </span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-[#C8CDD8] whitespace-nowrap">
              <span>Explode</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                className="w-24 accent-[#3B82F6] cursor-pointer"
                aria-label="Adjust exploded view"
              />
              <span className="tabular-nums w-8 text-right text-white">
                {Math.round(explode * 100)}%
              </span>
            </label>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-xs text-[#C8CDD8] min-w-0">
            <span className="truncate max-w-[220px]">
              {activeLabel ? `Loaded: ${activeLabel}` : 'Drag to orbit · Scroll to zoom'}
            </span>
            {activeLabel && showProceduralFallback && !locked && (
              <button
                type="button"
                onClick={() => {
                  apiRef.current?.clearCustom();
                  onResetModel?.();
                }}
                className="text-[#93C5FD] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Use Airsus Demo
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {!locked && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".glb,.gltf,model/gltf-binary,model/gltf+json,application/octet-stream,*/*"
                onChange={handleInputChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload .GLB</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => apiRef.current?.resetCamera()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E5E7EB] border border-white/15 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            aria-label="Reset camera view"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="px-4 py-2 text-xs text-[#FCA5A5] bg-[#1A1315] border-t border-red-500/20" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
