import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { MutableRefObject } from 'react';

export interface LuxurySceneController {
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createGoldMoteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const c = size / 2;
    const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0.0, 'rgba(255, 248, 224, 1.0)');
    grad.addColorStop(0.24, 'rgba(245, 215, 147, 0.78)');
    grad.addColorStop(0.55, 'rgba(229, 173, 69, 0.22)');
    grad.addColorStop(1.0, 'rgba(229, 173, 69, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createBeveledRingGeometry(
  innerRadius: number,
  outerRadius: number,
  depth: number,
  radialSegments = 96
): THREE.LatheGeometry {
  const bevel = Math.min(depth * 0.28, (outerRadius - innerRadius) * 0.3);
  const halfD = depth / 2;

  const points = [
    new THREE.Vector2(innerRadius, -halfD + bevel),
    new THREE.Vector2(innerRadius + bevel, -halfD),
    new THREE.Vector2(outerRadius - bevel, -halfD),
    new THREE.Vector2(outerRadius, -halfD + bevel),
    new THREE.Vector2(outerRadius, halfD - bevel),
    new THREE.Vector2(outerRadius - bevel, halfD),
    new THREE.Vector2(innerRadius + bevel, halfD),
    new THREE.Vector2(innerRadius, halfD - bevel),
    new THREE.Vector2(innerRadius, -halfD + bevel),
  ];

  const geo = new THREE.LatheGeometry(points, radialSegments);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function createLuxuryScene(
  container: HTMLElement,
  audioEnergyRef: MutableRefObject<number>,
  onContextLostChange?: (lost: boolean) => void
): LuxurySceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const width = Math.max(container.clientWidth, window.innerWidth, 1);
  const height = Math.max(container.clientHeight, window.innerHeight, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x090b10, 0.042);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 0, 11.4);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = false;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  container.appendChild(renderer.domElement);

  // Procedural studio reflections so thin metallic gold rings gleam softly
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.72;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Restrained obsidian-and-gold lighting rig
  const hemiLight = new THREE.HemisphereLight(0x2d3548, 0x090b10, 0.65);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xf6dc9d, 2.0);
  keyLight.position.set(5, 6, 8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x3a4761, 0.9);
  rimLight.position.set(-6, -4, -5);
  scene.add(rimLight);

  const cursorLight = new THREE.PointLight(0xe5ad45, 7.5, 22, 1.7);
  cursorLight.position.set(0, 1.5, 6);
  scene.add(cursorLight);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const champagneGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5d793,
    metalness: 0.95,
    roughness: 0.16,
    clearcoat: 0.6,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.25,
  });

  const satinGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe5ad45,
    metalness: 0.92,
    roughness: 0.44,
    clearcoat: 0.2,
    envMapIntensity: 1.0,
  });

  materials.push(champagneGoldMat, satinGoldMat);

  // Subtle Distant Architectural Gold Halo Assembly (4 refined parts)
  const haloRoot = new THREE.Group();
  haloRoot.position.set(0, 0.55, -2.6);
  scene.add(haloRoot);

  // Part 1: Fine beveled metallic gold ring
  const primaryRingGeo = createBeveledRingGeometry(3.85, 3.93, 0.08, 108);
  geometries.push(primaryRingGeo);
  const primaryRing = new THREE.Mesh(primaryRingGeo, champagneGoldMat);
  haloRoot.add(primaryRing);

  // Part 2: Subtle outer tilted hairline orbit
  const orbitRingGeo = new THREE.TorusGeometry(4.9, 0.014, 14, 128);
  geometries.push(orbitRingGeo);
  const orbitRing = new THREE.Mesh(orbitRingGeo, satinGoldMat);
  orbitRing.rotation.set(0.45, 0.28, 0);
  haloRoot.add(orbitRing);

  // Part 3: Precision radial gold tick marks (InstancedMesh x 36)
  const tickCount = 36;
  const tickGeo = new THREE.BoxGeometry(0.02, 0.11, 0.03);
  geometries.push(tickGeo);
  const tickInstances = new THREE.InstancedMesh(tickGeo, satinGoldMat, tickCount);
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const r = 4.08;
    _dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
    _dummy.rotation.set(0, 0, a - Math.PI / 2);
    _dummy.scale.setScalar(i % 9 === 0 ? 1.4 : 0.85);
    _dummy.updateMatrix();
    tickInstances.setMatrixAt(i, _dummy.matrix);
  }
  tickInstances.instanceMatrix.needsUpdate = true;
  tickInstances.computeBoundingSphere();
  const ticksGroup = new THREE.Group();
  ticksGroup.add(tickInstances);
  haloRoot.add(ticksGroup);

  // Part 4: Soft cinematic golden atmospheric glow shader behind the hero card
  const glowUniforms = {
    uTime: { value: 0 },
    uAudio: { value: 0 },
    uColor: { value: new THREE.Color(0xe5ad45) },
  };
  const glowMat = new THREE.ShaderMaterial({
    uniforms: glowUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uAudio;
      uniform vec3 uColor;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float dist = length(p);
        float pulse = 0.92 + 0.08 * sin(uTime * 0.45) + uAudio * 0.22;
        float glow = exp(-dist * 2.75) * 0.26 * pulse;
        gl_FragColor = vec4(uColor, clamp(glow, 0.0, 0.34));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  materials.push(glowMat);

  const glowGeo = new THREE.PlaneGeometry(13, 13);
  geometries.push(glowGeo);
  const glowMesh = new THREE.Mesh(glowGeo, glowMat);
  glowMesh.position.z = -1.1;
  haloRoot.add(glowMesh);

  // Slowly floating golden particles
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const moteTex = createGoldMoteTexture(maxAniso);
  textures.push(moteTex);

  const particleCount = 320;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const speeds = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 24;
    positions[i3 + 1] = (Math.random() - 0.5) * 18;
    positions[i3 + 2] = (Math.random() - 0.5) * 12 - 2.0;
    speeds[i] = 0.06 + Math.random() * 0.14;

    if (i % 3 === 0) {
      _color.setHex(0xf5d793);
    } else {
      _color.setHex(0xe5ad45);
    }
    colors[i3] = _color.r;
    colors[i3 + 1] = _color.g;
    colors[i3 + 2] = _color.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometries.push(particleGeo);

  const particleMat = new THREE.PointsMaterial({
    size: 0.11,
    map: moteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  materials.push(particleMat);

  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let targetScrollNorm = 0;
  let smoothScrollNorm = 0;
  let smoothAudio = 0;

  const updateScroll = () => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    targetScrollNorm = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
  };
  updateScroll();

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    targetPointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    targetPointerY = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
  };

  const onResize = () => {
    const w = Math.max(container.clientWidth, window.innerWidth, 1);
    const h = Math.max(container.clientHeight, window.innerHeight, 1);
    camera.aspect = w / h;
    camera.fov = w < h ? 54 : 45;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
  };
  onResize();

  const onContextLost = (e: Event) => {
    e.preventDefault();
    onContextLostChange?.(true);
  };
  const onContextRestored = () => {
    onContextLostChange?.(false);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  const clock = new THREE.Clock();
  let disposed = false;
  let frameId = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();
    const motionScale = prefersReducedMotion ? 0.15 : 1.0;

    smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPointerX, 4.0, delta);
    smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPointerY, 4.0, delta);
    smoothScrollNorm = THREE.MathUtils.damp(smoothScrollNorm, targetScrollNorm, 4.5, delta);
    smoothAudio = THREE.MathUtils.damp(smoothAudio, audioEnergyRef.current || 0, 6.5, delta);

    camera.position.x = smoothPointerX * 0.42;
    camera.position.y = smoothPointerY * 0.3 - smoothScrollNorm * 1.1;
    camera.position.z = 11.4 + smoothScrollNorm * 1.6;
    camera.lookAt(0, -smoothScrollNorm * 0.4, -2.6);

    cursorLight.position.x = smoothPointerX * 5.0;
    cursorLight.position.y = smoothPointerY * 3.2 + 0.8;
    cursorLight.intensity = 7.5 + smoothAudio * 5.0;

    haloRoot.rotation.y = smoothPointerX * 0.14;
    haloRoot.rotation.x = -smoothPointerY * 0.1;
    haloRoot.position.y = 0.55 + smoothScrollNorm * 1.4;

    primaryRing.rotation.z = elapsed * 0.03 * motionScale;
    ticksGroup.rotation.z = -elapsed * 0.045 * motionScale;
    orbitRing.rotation.z = elapsed * 0.055 * motionScale;

    glowUniforms.uTime.value = elapsed * motionScale;
    glowUniforms.uAudio.value = smoothAudio;

    const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      arr[i3 + 1] += speeds[i] * delta * motionScale;
      arr[i3] += Math.sin(elapsed * 0.3 + i) * 0.03 * delta * motionScale;
      if (arr[i3 + 1] > 9.0) {
        arr[i3 + 1] = -9.0;
      }
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
