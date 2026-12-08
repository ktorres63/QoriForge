import {
  BufferAttribute,
  BufferGeometry,
  Color,
  NormalBlending,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";

const MAX_PARTICLES = 1400;

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec2 uMouseVelocity;
  uniform float uMouseActive;
  uniform float uRadius;
  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Las posiciones se guardan normalizadas para poder redimensionar sin reconstruir la geometría.
    vec2 base = position.xy * uResolution;

    // Deriva muy leve para que el campo respire sin robar atención.
    float t = uTime * 0.00012;
    vec2 drift = vec2(
      sin(t * 0.9 + aPhase + position.y * 5.0),
      cos(t * 0.7 + aPhase * 1.3 + position.x * 4.0)
    ) * 5.0;

    // Repulsión suave alrededor del cursor.
    vec2 delta = base - uMouse;
    float distanceToMouse = length(delta);
    float influence = 1.0 - smoothstep(0.0, uRadius, distanceToMouse);
    influence *= uMouseActive;

    vec2 direction = distanceToMouse > 0.001 ? delta / distanceToMouse : vec2(0.0);
    vec2 displacement = direction * influence * 58.0;
    displacement += uMouseVelocity * influence * 0.22;

    vec2 displaced = base + drift + displacement;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 0.0, 1.0);
    gl_PointSize = aSize * uPixelRatio * (1.0 + influence * 0.65);

    vColor = aColor;
    vAlpha = aAlpha * (0.82 + influence * 0.18);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 point = gl_PointCoord - vec2(0.5);
    float distanceToCenter = length(point);

    if (distanceToCenter > 0.5) discard;

    // Borde suave, sin texturas externas ni efectos de brillo excesivo.
    float alpha = (1.0 - smoothstep(0.08, 0.5, distanceToCenter)) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function particleCountFor(width: number, height: number): number {
  const isMobile = width < 768;
  const minimum = isMobile ? 280 : 450;
  const maximum = isMobile ? 650 : MAX_PARTICLES;
  const divisor = isMobile ? 1600 : 1400;

  return Math.round(Math.min(maximum, Math.max(minimum, (width * height) / divisor)));
}

/** Evita inicializar Three.js (y sus errores de consola) si no hay WebGL2. */
function canUseWebGL2(): boolean {
  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2");
    if (!context) return false;

    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function initParticles(): () => void {
  const canvas = document.querySelector<HTMLCanvasElement>("#particle-canvas");
  const host = canvas?.parentElement;

  if (!canvas || !host) return () => {};

  if (!canUseWebGL2()) {
    host.classList.add("particle-background--fallback");
    canvas.dataset.ready = "fallback";
    return () => host.classList.remove("particle-background--fallback");
  }

  let renderer: WebGLRenderer;

  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
  } catch {
    host.classList.add("particle-background--fallback");
    canvas.dataset.ready = "fallback";
    return () => host.classList.remove("particle-background--fallback");
  }

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.z = 10;

  const geometry = new BufferGeometry();
  const positions = new Float32Array(MAX_PARTICLES * 3);
  const colors = new Float32Array(MAX_PARTICLES * 3);
  const sizes = new Float32Array(MAX_PARTICLES);
  const alphas = new Float32Array(MAX_PARTICLES);
  const phases = new Float32Array(MAX_PARTICLES);

  const palette = [
    { color: new Color("#A3A3A3"), weight: 0.56 },
    { color: new Color("#F5F3EF"), weight: 0.3 },
    { color: new Color("#B8944E"), weight: 0.14 },
  ];

  for (let i = 0; i < MAX_PARTICLES; i += 1) {
    positions[i * 3] = Math.random() - 0.5;
    positions[i * 3 + 1] = Math.random() - 0.5;
    positions[i * 3 + 2] = 0;

    const pick = Math.random();
    let cumulative = 0;
    let selected = palette[0];

    for (const entry of palette) {
      cumulative += entry.weight;
      if (pick <= cumulative) {
        selected = entry;
        break;
      }
    }

    selected.color.toArray(colors, i * 3);

    const isAccent = selected.color.equals(palette[2].color);
    sizes[i] = isAccent ? 2.4 + Math.random() * 2.4 : 1.4 + Math.random() * 2.4;
    alphas[i] = isAccent ? 0.24 + Math.random() * 0.26 : 0.12 + Math.random() * 0.26;
    phases[i] = Math.random() * Math.PI * 2;
  }

  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new BufferAttribute(sizes, 1));
  geometry.setAttribute("aAlpha", new BufferAttribute(alphas, 1));
  geometry.setAttribute("aPhase", new BufferAttribute(phases, 1));

  const material = new ShaderMaterial({
    uniforms: {
      uResolution: { value: new Vector2(1, 1) },
      uMouse: { value: new Vector2(0, 0) },
      uMouseVelocity: { value: new Vector2(0, 0) },
      uMouseActive: { value: 0 },
      uRadius: { value: 150 },
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: NormalBlending,
  });

  const particles = new Points(geometry, material);
  // Las posiciones se desplazan en el shader: los límites de la CPU no representan
  // la geometría final, así que evitamos un frustum culling incorrecto.
  particles.frustumCulled = false;
  scene.add(particles);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointerTarget = new Vector2(0, 0);
  const pointerCurrent = new Vector2(0, 0);
  const pointerPrevious = new Vector2(0, 0);
  const pointerVelocity = new Vector2(0, 0);

  let width = 1;
  let height = 1;
  let pointerActiveTarget = 0;
  let pointerActive = 0;
  let hasPointer = false;
  let disposed = false;
  let resizeFrame = 0;
  let lastFrameTime: number | null = null;

  const updateSize = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);

    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();

    material.uniforms.uResolution.value.set(width, height);
    material.uniforms.uPixelRatio.value = pixelRatio;
    material.uniforms.uRadius.value = width < 768 ? 125 : 165;

    const count = particleCountFor(width, height);
    geometry.setDrawRange(0, count);
    canvas.dataset.particleCount = String(count);
  };

  const render = (time: number) => {
    if (disposed) return;

    // Suavizado independiente de la tasa de refresco (60, 90 o 120 Hz).
    const delta =
      lastFrameTime === null
        ? 1 / 60
        : Math.min(Math.max((time - lastFrameTime) / 1000, 0), 0.05);
    lastFrameTime = time;

    const pointerSmoothing = 1 - Math.exp(-9 * delta);
    const activeSmoothing = 1 - Math.exp(-5 * delta);
    // Mantenemos la velocidad en píxeles por frame de referencia (60 Hz).
    const velocityFrameScale = 1 / Math.max(delta * 60, 0.001);

    pointerCurrent.lerp(pointerTarget, pointerSmoothing);
    pointerVelocity
      .copy(pointerCurrent)
      .sub(pointerPrevious)
      .multiplyScalar(velocityFrameScale)
      .clampLength(0, 36);
    pointerPrevious.copy(pointerCurrent);
    pointerActive += (pointerActiveTarget - pointerActive) * activeSmoothing;

    material.uniforms.uTime.value = time;
    material.uniforms.uMouse.value.copy(pointerCurrent);
    material.uniforms.uMouseVelocity.value.copy(pointerVelocity);
    material.uniforms.uMouseActive.value = pointerActive;

    renderer.render(scene, camera);
    if (canvas.dataset.ready !== "true") canvas.dataset.ready = "true";
  };

  const syncAnimation = () => {
    if (disposed) return;

    canvas.dataset.motion = reducedMotion.matches ? "reduced" : "full";

    if (reducedMotion.matches || document.hidden) {
      renderer.setAnimationLoop(null);
      lastFrameTime = null;
      material.uniforms.uTime.value = 0;
      material.uniforms.uMouseActive.value = 0;
      renderer.render(scene, camera);
      if (canvas.dataset.ready !== "true") canvas.dataset.ready = "true";
      return;
    }

    lastFrameTime = null;
    renderer.setAnimationLoop(render);
  };

  const handleResize = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      updateSize();
      render(performance.now());
    });
  };

  const updatePointer = (event: PointerEvent) => {
    if (!event.isPrimary) return;

    const x = event.clientX - width / 2;
    const y = height / 2 - event.clientY;

    if (!hasPointer) {
      pointerCurrent.set(x, y);
      pointerPrevious.set(x, y);
      hasPointer = true;
    }

    pointerTarget.set(x, y);
    pointerActiveTarget = 1;
  };

  const handlePointerMove = (event: PointerEvent) => updatePointer(event);

  const handlePointerDown = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    updatePointer(event);
  };

  const handlePointerUp = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    if (event.pointerType !== "mouse") pointerActiveTarget = 0;
  };

  const handlePointerCancel = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    pointerActiveTarget = 0;
  };

  const handlePointerLeave = () => {
    pointerActiveTarget = 0;
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    renderer.setAnimationLoop(null);
    canvas.dataset.ready = "context-lost";
  };

  const handleContextRestored = () => syncAnimation();

  updateSize();
  syncAnimation();

  window.addEventListener("resize", handleResize, { passive: true });
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerdown", handlePointerDown, { passive: true });
  window.addEventListener("pointerup", handlePointerUp, { passive: true });
  window.addEventListener("pointercancel", handlePointerCancel, { passive: true });
  window.addEventListener("blur", handlePointerLeave);
  document.documentElement.addEventListener("mouseleave", handlePointerLeave);
  document.addEventListener("visibilitychange", syncAnimation);
  reducedMotion.addEventListener("change", syncAnimation);
  canvas.addEventListener("webglcontextlost", handleContextLost);
  canvas.addEventListener("webglcontextrestored", handleContextRestored);

  const cleanup = () => {
    if (disposed) return;
    disposed = true;

    cancelAnimationFrame(resizeFrame);
    renderer.setAnimationLoop(null);

    window.removeEventListener("resize", handleResize);
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerdown", handlePointerDown);
    window.removeEventListener("pointerup", handlePointerUp);
    window.removeEventListener("pointercancel", handlePointerCancel);
    window.removeEventListener("blur", handlePointerLeave);
    document.documentElement.removeEventListener("mouseleave", handlePointerLeave);
    document.removeEventListener("visibilitychange", syncAnimation);
    reducedMotion.removeEventListener("change", syncAnimation);
    canvas.removeEventListener("webglcontextlost", handleContextLost);
    canvas.removeEventListener("webglcontextrestored", handleContextRestored);
    document.removeEventListener("astro:before-swap", cleanup);

    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };

  document.addEventListener("astro:before-swap", cleanup, { once: true });

  return cleanup;
}

initParticles();
