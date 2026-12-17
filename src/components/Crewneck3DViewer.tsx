import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';
import type { ColorVariant } from '../types/store';

interface Crewneck3DViewerProps {
  variant: ColorVariant;
}

type CameraPreset = 'front' | 'quarter' | 'side' | 'back';

const PRESET_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  front: [0, 0.04, 3.85],
  quarter: [2.05, 0.22, 3.25],
  side: [3.85, 0.1, 0.2],
  back: [0, 0.06, -3.85],
};

function createFleeceBumpTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const knit =
          Math.sin(x * 1.1) * 12 +
          Math.cos(y * 1.6) * 10 +
          (((x * 37 + y * 91) % 27) - 13);
        const val = Math.max(0, Math.min(255, 128 + knit));
        data[idx] = val;
        data[idx + 1] = val;
        data[idx + 2] = val;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 7);
  return tex;
}

function createRibBumpTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let x = 0; x < 128; x++) {
      const v = Math.round(128 + Math.sin((x / 128) * Math.PI * 32) * 68);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, 0, 1, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 2);
  return tex;
}

function createWordmarkTexture(logoHex: string, maxAniso: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = logoHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 138px "Cairo", "Arial", sans-serif';
    ctx.fillText('آصيل', 256, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createNeckTagTexture(maxAniso: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#121214';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#E6DCCA';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, 240, 112);
    ctx.fillStyle = '#E6DCCA';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 38px "Cairo", sans-serif';
    ctx.fillText('آصيل', 128, 46);
    ctx.font = '600 20px "Georgia", serif';
    ctx.fillText('A S I L  ·  460 GSM', 128, 88);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createShadowDiscTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0,0,0,0.68)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Smoothly evaluates neck rim height as a function of angle theta (0 = front, PI = back). */
function getNeckY(theta: number): number {
  const c = Math.cos(theta);
  // Front dips lower (0.60), sides curve up (0.76), back sits high (0.81)
  return 0.72 - 0.105 * c - 0.035 * c * c + 0.045;
}

/** Evaluates a point on the sculpted crewneck torso surface.
 * v in [0, 1]: 0 = bottom hem seam (-0.70), 0.78 = chest/dropped armhole ridge, 1 = neck rim.
 */
function sampleTorsoPoint(v: number, theta: number): THREE.Vector3 {
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  // Softly squared-oval superellipse cross-section for natural tailored fleece drape
  const sqSin = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.86);
  const sqCos = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.92);

  let rx: number;
  let rz: number;
  let y: number;

  if (v <= 0.76) {
    const t = v / 0.76; // 0 (bottom) -> 1 (dropped armhole line)
    rx = THREE.MathUtils.lerp(0.55, 0.64, Math.pow(t, 0.75));
    const chestFullness = Math.sin(t * Math.PI * 0.82) * 0.032;
    rz = THREE.MathUtils.lerp(0.165, 0.21, t) + chestFullness;
    y = THREE.MathUtils.lerp(-0.69, 0.49, t);
  } else {
    const s = (v - 0.76) / 0.24; // 0 (chest/armhole) -> 1 (collar rim)
    const smoothS = s * s * (3 - 2 * s);
    rx = THREE.MathUtils.lerp(0.64, 0.225, smoothS);
    rz = THREE.MathUtils.lerp(0.21, 0.125, smoothS);
    const shoulderEdgeY = 0.54 + 0.04 * (1 - Math.abs(cosT));
    const neckEdgeY = getNeckY(theta);
    y = THREE.MathUtils.lerp(shoulderEdgeY, neckEdgeY, Math.pow(s, 0.88));
  }

  // Slight front chest contour vs flatter back, plus subtle natural vertical drape folds
  const frontBoost = cosT > 0 ? cosT * 0.024 * Math.sin(Math.min(v / 0.85, 1) * Math.PI) : 0;
  const foldRipple =
    Math.sin(theta * 5.0 + 0.4) * 0.008 * (1 - v) * (0.4 + 0.6 * Math.abs(cosT));

  const x = rx * sqSin;
  const z = rz * sqCos + frontBoost + foldRipple;

  return new THREE.Vector3(x, y, z);
}

function buildLoftedGridGeometry(
  vSteps: number,
  uSteps: number,
  evalFn: (vFrac: number, theta: number) => THREE.Vector3,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSteps; iv++) {
    const vFrac = iv / vSteps;
    for (let iu = 0; iu <= uSteps; iu++) {
      const uFrac = iu / uSteps;
      const theta = uFrac * Math.PI * 2;
      const p = evalFn(vFrac, theta);
      positions.push(p.x, p.y, p.z);
      uvs.push(uFrac * 2, vFrac * 2);
    }
  }

  const rowStride = uSteps + 1;
  for (let iv = 0; iv < vSteps; iv++) {
    for (let iu = 0; iu < uSteps; iu++) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = (iv + 1) * rowStride + iu;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildSculptedSleeveGeometry(side: -1 | 1, isCuff: boolean): THREE.BufferGeometry {
  // Natural hanging dropped-shoulder sleeve curve going outward then hanging down beside torso
  const curve = isCuff
    ? new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.855, -0.585, 0.03),
        new THREE.Vector3(side * 0.865, -0.715, 0.035),
      ])
    : new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.45, 0.43, 0.0),
        new THREE.Vector3(side * 0.65, 0.36, 0.008),
        new THREE.Vector3(side * 0.77, 0.1, 0.022),
        new THREE.Vector3(side * 0.835, -0.25, 0.032),
        new THREE.Vector3(side * 0.858, -0.59, 0.03),
      ]);

  const tubularSegments = isCuff ? 8 : 26;
  const radialSegments = 24;
  const refZ = new THREE.Vector3(0, 0, 1);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const N = new THREE.Vector3().crossVectors(refZ, tangent).normalize();
    const B = new THREE.Vector3().crossVectors(tangent, N).normalize();

    let radius: number;
    if (isCuff) {
      radius = THREE.MathUtils.lerp(0.114, 0.10, t);
    } else {
      // Generous drop-shoulder bicep tapering down to wrist gather above cuff
      radius = 0.188 * (1 - 0.38 * Math.pow(t, 1.15)) + Math.sin(t * Math.PI) * 0.012;
    }

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const angle = u * Math.PI * 2;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      // Slight fabric flattening in Z for hung sleeve realism
      const vx = center.x + radius * (cosA * N.x + sinA * B.x);
      const vy = center.y + radius * (cosA * N.y + sinA * B.y);
      const vz = center.z + radius * 0.84 * (cosA * N.z + sinA * B.z);

      positions.push(vx, vy, vz);
      uvs.push(u, t * (isCuff ? 1 : 3));
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildChestWordmarkPatch(): THREE.BufferGeometry {
  // Curved patch conforming cleanly to upper-right viewer chest (wearer left chest)
  const wSegs = 8;
  const hSegs = 4;
  const width = 0.34;
  const height = 0.17;
  const cx = 0.255;
  const cy = 0.275;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= hSegs; iy++) {
    const ty = iy / hSegs;
    const py = cy + (ty - 0.5) * height;
    const vApprox = THREE.MathUtils.clamp((py + 0.69) / 1.55, 0.1, 0.88);
    for (let ix = 0; ix <= wSegs; ix++) {
      const tx = ix / wSegs;
      const px = cx + (tx - 0.5) * width;
      const theta = Math.asin(THREE.MathUtils.clamp(px / 0.63, -0.85, 0.85));
      const surf = sampleTorsoPoint(vApprox, theta);
      positions.push(px, py, surf.z + 0.008);
      uvs.push(tx, ty);
    }
  }

  const stride = wSegs + 1;
  for (let iy = 0; iy < hSegs; iy++) {
    for (let ix = 0; ix < wSegs; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = (iy + 1) * stride + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function Crewneck3DViewer({ variant }: Crewneck3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('quarter');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const controlsApiRef = useRef<{
    setColor: (hex: string, logoHex: string) => void;
    goToPreset: (p: CameraPreset) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const bgHex = 0x1e2024;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(...PRESET_POSITIONS.quarter);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0.08, 0);
    controls.enablePan = false;
    controls.minDistance = 2.2;
    controls.maxDistance = 5.2;
    controls.minPolarAngle = 0.55;
    controls.maxPolarAngle = Math.PI - 0.55;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;

    // Calibrated Studio Lighting (preserves deep Burgundy & Black values without pastel washout)
    const hemiLight = new THREE.HemisphereLight(0xdbe3ee, 0x1c1816, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1de, 1.35);
    keyLight.position.set(2.4, 3.8, 3.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -2.4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe6dcca, 0.85);
    rimLight.position.set(-2.6, 2.0, -3.2);
    scene.add(rimLight);

    // Procedural Textures & Calibrated Fleece Materials
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const fleeceBump = createFleeceBumpTexture();
    const ribBump = createRibBumpTexture();
    const shadowDiscTex = createShadowDiscTexture();
    let wordmarkTex = createWordmarkTexture(variant.logoHex, maxAniso);
    const neckTagTex = createNeckTagTexture(maxAniso);

    const makeSheenColor = (hex: string) =>
      new THREE.Color(hex).lerp(new THREE.Color(0xffffff), 0.07);

    const fleeceMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(variant.hex),
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.28,
      sheen: 0.12,
      sheenRoughness: 0.9,
      sheenColor: makeSheenColor(variant.hex),
      bumpMap: fleeceBump,
      bumpScale: 0.007,
    });

    const innerLiningMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(variant.hex).multiplyScalar(0.48),
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.15,
      side: THREE.DoubleSide,
    });

    const ribMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(variant.hex).multiplyScalar(0.95),
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.28,
      sheen: 0.1,
      sheenRoughness: 0.88,
      sheenColor: makeSheenColor(variant.hex),
      bumpMap: ribBump,
      bumpScale: 0.014,
    });

    const hangerBarMaterial = new THREE.MeshStandardMaterial({
      color: 0x151517,
      roughness: 0.34,
      metalness: 0.16,
    });

    const chromeMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4d7dc,
      roughness: 0.18,
      metalness: 0.92,
    });

    const wordmarkMaterial = new THREE.MeshStandardMaterial({
      map: wordmarkTex,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.72,
      metalness: 0.04,
      envMapIntensity: 0.25,
    });

    const neckTagMaterial = new THREE.MeshStandardMaterial({
      map: neckTagTex,
      roughness: 0.65,
      metalness: 0.05,
    });

    // Composite Tailored Garment + Hanger Group
    const garmentGroup = new THREE.Group();
    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Metallic Hanger Hook
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.88, 0),
      new THREE.Vector3(0, 1.03, 0),
      new THREE.Vector3(-0.045, 1.15, 0),
      new THREE.Vector3(0.055, 1.22, 0),
      new THREE.Vector3(0.135, 1.13, 0),
    ]);
    const hookGeo = new THREE.TubeGeometry(hookCurve, 28, 0.02, 12, false);
    const hookMesh = new THREE.Mesh(hookGeo, chromeMaterial);
    hookMesh.castShadow = !isSoftwareGl;
    garmentGroup.add(hookMesh);
    disposables.push(hookGeo);

    // 2. Sculpted Black Wide-Shoulder Coat Hanger (Seated cleanly inside collar & shoulders)
    const hangerShape = new THREE.Shape();
    hangerShape.moveTo(-0.44, 0.52);
    hangerShape.quadraticCurveTo(-0.19, 0.74, -0.055, 0.89);
    hangerShape.lineTo(0.055, 0.89);
    hangerShape.quadraticCurveTo(0.19, 0.74, 0.44, 0.52);
    hangerShape.lineTo(0.4, 0.47);
    hangerShape.quadraticCurveTo(0.17, 0.66, 0.0, 0.71);
    hangerShape.quadraticCurveTo(-0.17, 0.66, -0.4, 0.47);
    hangerShape.closePath();

    const hangerGeo = new THREE.ExtrudeGeometry(hangerShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.018,
      bevelThickness: 0.018,
    });
    hangerGeo.translate(0, 0, -0.0425);
    const hangerMesh = new THREE.Mesh(hangerGeo, hangerBarMaterial);
    hangerMesh.castShadow = !isSoftwareGl;
    garmentGroup.add(hangerMesh);
    disposables.push(hangerGeo);

    // 3. Sculpted Contoured Fleece Torso
    const torsoGeo = buildLoftedGridGeometry(28, 48, sampleTorsoPoint);
    const torsoMesh = new THREE.Mesh(torsoGeo, fleeceMaterial);
    torsoMesh.castShadow = !isSoftwareGl;
    torsoMesh.receiveShadow = !isSoftwareGl;
    garmentGroup.add(torsoMesh);
    disposables.push(torsoGeo);

    // 4. Inner Neck Well Lining (Prevents hollow see-through inside collar)
    const neckWellGeo = buildLoftedGridGeometry(8, 36, (vFrac, theta) => {
      const rim = sampleTorsoPoint(1, theta);
      const shrink = THREE.MathUtils.lerp(0.96, 0.86, vFrac);
      const drop = vFrac * 0.24;
      return new THREE.Vector3(rim.x * shrink, rim.y - drop, rim.z * shrink);
    });
    const neckWellMesh = new THREE.Mesh(neckWellGeo, innerLiningMaterial);
    garmentGroup.add(neckWellMesh);
    disposables.push(neckWellGeo);

    // 5. Ribbed Crewneck Collar Band (Follows exact neckline rim curve)
    const collarPoints: THREE.Vector3[] = [];
    for (let i = 0; i < 36; i++) {
      const theta = (i / 36) * Math.PI * 2;
      const p = sampleTorsoPoint(1, theta);
      collarPoints.push(new THREE.Vector3(p.x * 1.02, p.y + 0.014, p.z * 1.02));
    }
    const collarCurve = new THREE.CatmullRomCurve3(collarPoints, true);
    const collarGeo = new THREE.TubeGeometry(collarCurve, 48, 0.036, 14, true);
    const collarMesh = new THREE.Mesh(collarGeo, ribMaterial);
    collarMesh.castShadow = !isSoftwareGl;
    garmentGroup.add(collarMesh);
    disposables.push(collarGeo);

    // 6. Ribbed Bottom Hem Band (Matches exact torso bottom contour)
    const hemGeo = buildLoftedGridGeometry(6, 48, (vFrac, theta) => {
      const top = sampleTorsoPoint(0, theta);
      const taper = THREE.MathUtils.lerp(0.965, 1.005, vFrac);
      const y = THREE.MathUtils.lerp(-0.825, -0.688, vFrac);
      return new THREE.Vector3(top.x * taper, y, top.z * taper);
    });
    const hemMesh = new THREE.Mesh(hemGeo, ribMaterial);
    hemMesh.castShadow = !isSoftwareGl;
    garmentGroup.add(hemMesh);
    disposables.push(hemGeo);

    // Bottom cap inside hem so bottom look-up has no void
    const bottomCapGeo = buildLoftedGridGeometry(3, 36, (vFrac, theta) => {
      const rim = sampleTorsoPoint(0, theta);
      const rScale = vFrac * 0.96;
      return new THREE.Vector3(rim.x * rScale, -0.82, rim.z * rScale);
    });
    const bottomCapMesh = new THREE.Mesh(bottomCapGeo, innerLiningMaterial);
    garmentGroup.add(bottomCapMesh);
    disposables.push(bottomCapGeo);

    // 7. Sculpted Drop-Shoulder Sleeves + Ribbed Cuffs + Shoulder Seam Rings
    ([-1, 1] as const).forEach((side) => {
      const sleeveGeo = buildSculptedSleeveGeometry(side, false);
      const sleeveMesh = new THREE.Mesh(sleeveGeo, fleeceMaterial);
      sleeveMesh.castShadow = !isSoftwareGl;
      sleeveMesh.receiveShadow = !isSoftwareGl;
      garmentGroup.add(sleeveMesh);
      disposables.push(sleeveGeo);

      const cuffGeo = buildSculptedSleeveGeometry(side, true);
      const cuffMesh = new THREE.Mesh(cuffGeo, ribMaterial);
      cuffMesh.castShadow = !isSoftwareGl;
      garmentGroup.add(cuffMesh);
      disposables.push(cuffGeo);
    });

    // 8. Curved Chest Arabic Calligraphy Patch ("آصيل")
    const chestPatchGeo = buildChestWordmarkPatch();
    const chestPatch = new THREE.Mesh(chestPatchGeo, wordmarkMaterial);
    garmentGroup.add(chestPatch);
    disposables.push(chestPatchGeo);

    // 9. Woven Interior Neck Label
    const neckTagGeo = new THREE.PlaneGeometry(0.16, 0.08);
    const neckTag = new THREE.Mesh(neckTagGeo, neckTagMaterial);
    neckTag.position.set(0, 0.72, -0.098);
    garmentGroup.add(neckTag);
    disposables.push(neckTagGeo);

    scene.add(garmentGroup);

    // Contact Shadow Disc on Studio Floor
    const floorY = -1.18;
    const shadowGeo = new THREE.CircleGeometry(1.45, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowDiscTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.set(0, floorY, 0);
    scene.add(shadowDisc);
    disposables.push(shadowGeo, shadowMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth On-Demand Render Loop with Software-WebGL Pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    const targetCamPos = new THREE.Vector3(...PRESET_POSITIONS.quarter);
    let lastTimeMs = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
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

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTimeMs) / 1000, 0.05);
        lastTimeMs = now;

        if (transitionActive) {
          const lambda = 7.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, lambda, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, lambda, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, lambda, dt);
          if (camera.position.distanceTo(targetCamPos) < 0.015) {
            camera.position.copy(targetCamPos);
            transitionActive = false;
          } else {
            renderDirty = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('start', () => {
      transitionActive = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    controlsApiRef.current = {
      setColor: (hex: string, logoHex: string) => {
        fleeceMaterial.color.set(hex);
        fleeceMaterial.sheenColor.copy(makeSheenColor(hex));
        innerLiningMaterial.color.set(hex).multiplyScalar(0.55);
        ribMaterial.color.set(hex).multiplyScalar(0.95);
        ribMaterial.sheenColor.copy(makeSheenColor(hex));
        const nextTex = createWordmarkTexture(logoHex, maxAniso);
        wordmarkMaterial.map = nextTex;
        wordmarkMaterial.needsUpdate = true;
        wordmarkTex.dispose();
        wordmarkTex = nextTex;
        requestRender();
      },
      goToPreset: (p: CameraPreset) => {
        targetCamPos.set(...PRESET_POSITIONS[p]);
        transitionActive = true;
        lastTimeMs = performance.now();
        requestRender();
      },
    };

    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      fleeceBump.dispose();
      ribBump.dispose();
      shadowDiscTex.dispose();
      wordmarkTex.dispose();
      neckTagTex.dispose();
      envTex.dispose();
      fleeceMaterial.dispose();
      innerLiningMaterial.dispose();
      ribMaterial.dispose();
      hangerBarMaterial.dispose();
      chromeMaterial.dispose();
      wordmarkMaterial.dispose();
      neckTagMaterial.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      controlsApiRef.current = null;
    };
  }, []);

  useEffect(() => {
    controlsApiRef.current?.setColor(variant.hex, variant.logoHex);
  }, [variant.hex, variant.logoHex]);

  const selectPreset = (next: CameraPreset) => {
    setPreset(next);
    controlsApiRef.current?.goToPreset(next);
  };

  if (webglUnavailable) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#4E5052]">
        <img
          src={variant.imageUrl}
          alt={`ASIL Signature Crewneck in ${variant.name}`}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full select-none overflow-hidden bg-[#1E2024]"
      data-testid="crewneck-3d-viewport"
    >
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      <div className="pointer-events-none absolute top-3 left-3 bg-[#0D0D0D]/80 px-2.5 py-1 text-[11px] font-medium tracking-wider uppercase text-[#E6DCCA]">
        360° Interactive Hanger · Drag to Rotate
      </div>

      <div
        className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 border border-[#E6DCCA]/20 bg-[#121214]/92 p-1"
        role="group"
        aria-label="3D camera angle presets"
      >
        {(
          [
            { id: 'front', label: 'Front' },
            { id: 'quarter', label: '3/4' },
            { id: 'side', label: 'Side' },
            { id: 'back', label: 'Back' },
          ] as const
        ).map((item) => {
          const active = preset === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item.id)}
              aria-pressed={active}
              className={`px-2.5 py-1 text-[11px] font-medium tracking-wider uppercase whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#7A1F2E] text-[#F4EFE6]'
                  : 'text-[#E6DCCA]/80 hover:text-[#F4EFE6]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => selectPreset('quarter')}
          aria-label="Reset 3D view"
          className="inline-flex h-6 w-6 items-center justify-center text-[#E6DCCA]/75 hover:text-[#F4EFE6]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
