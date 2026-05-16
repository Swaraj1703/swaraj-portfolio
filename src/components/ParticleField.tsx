import { useEffect, useRef } from 'preact/hooks';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three';

const PALETTE: Array<[number, number, number]> = [
  [125, 249, 217], // mint-cyan
  [201, 182, 255], // lavender
  [240, 198, 116], // amber
  [244, 176, 199], // pink
  [127, 181, 255], // blue
  [232, 230, 224], // warm white
];

const COUNT = 220;
const FIELD_R = 260;
const FIELD_R2 = FIELD_R * FIELD_R;

const POINTS_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aOpacity;
  attribute vec3 aColor;
  varying float vOpacity;
  varying vec3 vColor;
  uniform float uDpr;
  void main() {
    vColor = aColor;
    vOpacity = aOpacity;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uDpr;
  }
`;

const POINTS_FRAG = /* glsl */ `
  precision mediump float;
  varying float vOpacity;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    float a = smoothstep(0.5, 0.4, d);
    gl_FragColor = vec4(vColor, a * vOpacity);
  }
`;

const QUAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FADE_FRAG = /* glsl */ `
  precision mediump float;
  uniform sampler2D tPrev;
  uniform vec4 uFade;
  varying vec2 vUv;
  void main() {
    vec4 prev = texture2D(tPrev, vUv);
    gl_FragColor = mix(prev, vec4(uFade.rgb, 1.0), uFade.a);
  }
`;

const COPY_FRAG = /* glsl */ `
  precision mediump float;
  uniform sampler2D tSrc;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(tSrc, vUv);
  }
`;

interface Particle {
  hx: number;
  hy: number;
  vx: number;
  vy: number;
  phase: number;
  wob: number;
  wobSpeed: number;
  baseR: number;
  baseA: number;
  swirl: 1 | -1;
}

export default function ParticleField() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (typeof window === 'undefined') return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const renderer = new WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x0a0a0a, 0);
    renderer.autoClear = false;
    const canvas = renderer.domElement;
    canvas.id = 'particles';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.pointerEvents = 'none';
    host.appendChild(canvas);

    let W = window.innerWidth;
    let H = window.innerHeight;
    renderer.setSize(W, H, false);

    // Screen-space ortho camera (Y down): top=0, bottom=H.
    const camera = new OrthographicCamera(0, W, 0, H, -1, 1);
    const quadCam = new OrthographicCamera(-1, 1, 1, -1, -1, 1);

    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const opacities = new Float32Array(COUNT);
    const ps: Particle[] = new Array(COUNT);

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const seedHomes = () => {
      for (let i = 0; i < COUNT; i++) {
        ps[i].hx = rand(0, W);
        ps[i].hy = rand(0, H);
      }
    };

    for (let i = 0; i < COUNT; i++) {
      const c = PALETTE[i % PALETTE.length];
      const p: Particle = {
        hx: rand(0, W),
        hy: rand(0, H),
        vx: rand(-0.06, 0.06),
        vy: rand(-0.06, 0.06),
        phase: rand(0, Math.PI * 2),
        wob: rand(14, 28),
        wobSpeed: rand(0.15, 0.45),
        baseR: rand(0.7, 1.7),
        baseA: rand(0.45, 0.85),
        swirl: i & 1 ? 1 : -1,
      };
      ps[i] = p;
      positions[i * 3] = rand(0, W);
      positions[i * 3 + 1] = rand(0, H);
      positions[i * 3 + 2] = 0;
      colors[i * 3] = c[0] / 255;
      colors[i * 3 + 1] = c[1] / 255;
      colors[i * 3 + 2] = c[2] / 255;
      sizes[i] = p.baseR * 2;
      opacities[i] = p.baseA;
    }

    const geom = new BufferGeometry();
    geom.setAttribute('position', new BufferAttribute(positions, 3));
    geom.setAttribute('aColor', new BufferAttribute(colors, 3));
    geom.setAttribute('aSize', new BufferAttribute(sizes, 1));
    geom.setAttribute('aOpacity', new BufferAttribute(opacities, 1));

    const pointsMat = new ShaderMaterial({
      uniforms: { uDpr: { value: dpr } },
      vertexShader: POINTS_VERT,
      fragmentShader: POINTS_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    const points = new Points(geom, pointsMat);
    const pointsScene = new Scene();
    pointsScene.add(points);

    const rtOpts = {
      format: RGBAFormat,
      type: UnsignedByteType,
      magFilter: LinearFilter,
      minFilter: LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    };
    let rtA = new WebGLRenderTarget(W * dpr, H * dpr, rtOpts);
    let rtB = new WebGLRenderTarget(W * dpr, H * dpr, rtOpts);

    const fadeMat = new ShaderMaterial({
      uniforms: {
        tPrev: { value: rtA.texture },
        uFade: { value: new Vector4(10 / 255, 10 / 255, 10 / 255, 0.32) },
      },
      vertexShader: QUAD_VERT,
      fragmentShader: FADE_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    const fadeScene = new Scene();
    fadeScene.add(new Mesh(new PlaneGeometry(2, 2), fadeMat));

    const copyMat = new ShaderMaterial({
      uniforms: { tSrc: { value: null } },
      vertexShader: QUAD_VERT,
      fragmentShader: COPY_FRAG,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
    const copyScene = new Scene();
    copyScene.add(new Mesh(new PlaneGeometry(2, 2), copyMat));

    let mx = -10000;
    let my = -10000;
    let cursorIn = false;
    let cursorAmt = 0;

    const onPointerMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      cursorIn = true;
    };
    const onPointerLeave = () => {
      cursorIn = false;
    };
    const onBlur = () => {
      cursorIn = false;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onBlur);

    const onScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const fade = Math.min(1, Math.max(0, (y - vh * 0.2) / (vh * 0.8)));
      canvas.style.opacity = (1 - fade * 0.72).toFixed(3);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const onResize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      renderer.setSize(W, H, false);
      camera.left = 0;
      camera.right = W;
      camera.top = 0;
      camera.bottom = H;
      camera.updateProjectionMatrix();
      rtA.setSize(W * dpr, H * dpr);
      rtB.setSize(W * dpr, H * dpr);
      seedHomes();
    };
    window.addEventListener('resize', onResize);

    let hidden = document.hidden;
    let t0 = performance.now();
    const onVis = () => {
      hidden = document.hidden;
      if (!hidden) t0 = performance.now();
    };
    document.addEventListener('visibilitychange', onVis);

    const posAttr = geom.getAttribute('position') as BufferAttribute;
    const sizeAttr = geom.getAttribute('aSize') as BufferAttribute;
    const opAttr = geom.getAttribute('aOpacity') as BufferAttribute;

    let raf = 0;
    const frame = (now: number) => {
      if (hidden) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(40, now - t0);
      t0 = now;
      const dtN = dt / 16.6;
      cursorAmt += ((cursorIn ? 1 : 0) - cursorAmt) * 0.06 * dtN;
      const time = now * 0.001;

      for (let i = 0; i < COUNT; i++) {
        const p = ps[i];
        const i3 = i * 3;
        let x = positions[i3];
        let y = positions[i3 + 1];

        const ambX = p.hx + Math.sin(time * p.wobSpeed + p.phase) * p.wob;
        const ambY = p.hy + Math.cos(time * p.wobSpeed * 0.8 + p.phase * 1.3) * p.wob;

        const homeStiff = 0.022 * (1 - 0.5 * cursorAmt);
        p.vx += (ambX - x) * homeStiff;
        p.vy += (ambY - y) * homeStiff;

        if (!reduced && cursorAmt > 0.02 && mx > -500) {
          const dx = mx - x;
          const dy = my - y;
          const d2 = dx * dx + dy * dy;
          if (d2 < FIELD_R2 && d2 > 1) {
            const d = Math.sqrt(d2);
            const falloff = 1 - d / FIELD_R;
            const strength = falloff * cursorAmt;
            const radial = 0.18 * strength * (0.25 + 0.75 * Math.min(1, d / 60));
            p.vx += (dx / d) * radial;
            p.vy += (dy / d) * radial;
            const swirl = 0.16 * strength * p.swirl;
            p.vx += (-dy / d) * swirl;
            p.vy += (dx / d) * swirl;
          }
        }

        p.vx *= 0.9;
        p.vy *= 0.9;
        x += p.vx;
        y += p.vy;
        positions[i3] = x;
        positions[i3 + 1] = y;

        const speed = Math.hypot(p.vx, p.vy);
        const boost = Math.min(1, speed * 0.6);
        opacities[i] = Math.min(1, p.baseA + boost * 0.25);
        sizes[i] = (p.baseR + boost * 0.6) * 2;
      }
      posAttr.needsUpdate = true;
      sizeAttr.needsUpdate = true;
      opAttr.needsUpdate = true;

      if (!reduced) {
        fadeMat.uniforms.tPrev.value = rtA.texture;
        renderer.setRenderTarget(rtB);
        renderer.clear();
        renderer.render(fadeScene, quadCam);
        renderer.render(pointsScene, camera);

        copyMat.uniforms.tSrc.value = rtB.texture;
        renderer.setRenderTarget(null);
        renderer.clear();
        renderer.render(copyScene, quadCam);

        const tmp = rtA;
        rtA = rtB;
        rtB = tmp;
      } else {
        renderer.setRenderTarget(null);
        renderer.clear();
        renderer.render(pointsScene, camera);
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const showScrollHint = window.setTimeout(() => {
      const h = document.getElementById('scrollHint');
      h?.classList.add('opacity-100');
    }, 1400);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(showScrollHint);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
      geom.dispose();
      pointsMat.dispose();
      fadeMat.dispose();
      copyMat.dispose();
      rtA.dispose();
      rtB.dispose();
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" />;
}
