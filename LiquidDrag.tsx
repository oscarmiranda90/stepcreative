'use client';

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react';
import './LiquidDrag.css';

export type LiquidDragItem = {
  title: string;
  image: string;
  background?: string;
  color?: string;
  imageScale?: number;
  alt?: string;
};

export type LiquidDragProps = {
  items?: LiquidDragItem[];
  children?: ReactNode;
  artwork?: ReactNode;
  autoPlayMs?: number;
  initialIndex?: number;
  draggable?: boolean;
  rotateImages?: boolean;
  keyboard?: boolean;
  showArrows?: boolean;
  loop?: boolean;
  duration?: number;
  dragSensitivity?: number;
  distortion?: number;
  dispersion?: number;
  shine?: number;
  titleSize?: number;
  imageSize?: number;
  fontFamily?: string;
  fontWeight?: number;
  maxDpr?: number;
  onIndexChange?: (index: number) => void;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
};

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragColor;
uniform sampler2D titleA, titleB, imageA, imageB;
uniform vec3 bgA, bgB;
uniform vec2 sizes;
uniform bool rotateImages;
uniform vec3 layoutA, layoutB;
uniform vec3 effects;
uniform vec4 heading, photo;
uniform float aspect, progress, velocity, pointerY;

float bell(float x) { return exp(-x * x); }

vec3 layer(sampler2D tex, vec2 p, float split, vec3 base) {
  vec2 dx = dFdx(p), dy = dFdy(p);
  vec4 c = textureGrad(tex, p, dx * 0.74, dy * 0.74);
  if (split < 0.00005) return c.rgb + base * (1.0 - c.a);
  vec4 r = textureGrad(tex, p - vec2(split, 0.0), dx, dy);
  vec4 b = textureGrad(tex, p + vec2(split, 0.0), dx, dy);
  return vec3(r.r, c.g, b.b) + base * (1.0 - vec3(r.a, c.a, b.a));
}

vec3 slide(vec2 p, float offset, vec3 bg, sampler2D title, sampler2D product, vec3 metrics, float split) {
  vec2 light = (p - photo.xy) * vec2(aspect,1.);
  vec3 color = mix(bg, vec3(1.,.985,1.), .33 * smoothstep(.8,1.,1.-p.y));
  color += 0.082 * exp(-2.55 * dot(light,light));
  color += vec3(.04,.027,.055) * bell((p.x + p.y*.24 - .29 - offset*.12)*4.);
  vec2 t = (p - heading.xy) / (heading.zw * sizes.x);
  t.x += offset * .38;
  t.y += .025 * offset * t.x;
  color = layer(title, t+.5, split / heading.z, color);
  vec2 i = (p - photo.xy) * vec2(aspect,1.);
  i.x += offset * photo.w * .55;
  if (rotateImages) {
    float a = offset * 0.52;
    i = mat2(cos(a), -0.74 * sin(a), 1.35 * sin(a), cos(a)) * i;
  }
  float side = max(0.001, photo.w * sizes.y * metrics.z / .615);
  return layer(product, i / side + 0.5, split / side, color);
}

void main() {
  float amount = smoothstep(0.0, 0.18, min(progress, 1.0 - progress));
  float speed = clamp(velocity, -3.0, 3.0);
  float y = uv.y - pointerY;
  float bow = bell(y * 3.45);
  float curl = cos(uv.y * 6.28 - 0.45) * 0.017;
  float edge = 1.125 - 1.25 * progress + amount * (curl + 0.035 * speed - 0.185 * tanh(speed * 0.62) * bow);
  float d = uv.x - edge;
  float w = 1.0 + 0.08 * sin(uv.y * 5.4 - progress * 4.0) - 0.16 * bow;
  float x = d / w;
  float lens = bell(x * (14.0 + 2.0 * bow));
  float band = bell(x * 6.2);
  vec2 p = uv;
  p.x += (x * 1.22 * lens - 0.004 * sin(x * 48.0) * band + 0.012 * speed * band) * amount * effects.x;
  p.y += (y * 0.023 * lens + 0.013 * sin(uv.y * 7.5 + x * 21.0) * band) * amount * effects.x;
  float split = (0.006 * lens + 0.0018 * band) * effects.y * amount;
  float mixEdge = smoothstep(-0.014, 0.014, d);
  vec3 color;
  if (mixEdge < 1.0) color = slide(p, progress, bgA, titleA, imageA, layoutA, split);
  if (mixEdge > 0.0) {
    vec3 other = slide(p, progress - 1.0, bgB, titleB, imageB, layoutB, split);
    color = mixEdge == 1.0 ? other : mix(color, other, mixEdge);
  }
  float ridge = x + 0.023 * cos(uv.y * 6.28) + 0.008 + 0.008 * sin(uv.y * 14.0);
  float glint = smoothstep(-1.25, 1.25, speed);
  float gleam = 0.19 * bell(ridge * 63.0) + 0.095 * bell(ridge * 34.0);
  gleam += mix(0.23, 0.035, glint) * bell((ridge + 0.083) * 90.0);
  gleam += mix(0.052, 0.223, glint) * bell((ridge - 0.134) * 92.0);
  gleam += 0.075 * bell((ridge - 0.207) * 52.0) + 0.061 * bell((ridge + 0.174) * 44.0);
  color += amount * effects.z * (gleam * (1.0 - color * 0.62) + 0.13 * band * (0.53 - color));
  fragColor = vec4(color, 1.0);
}`;

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

function makeProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  return program;
}

type Settings = Required<
  Pick<
    LiquidDragProps,
    | 'fontFamily'
    | 'fontWeight'
    | 'titleSize'
    | 'imageSize'
    | 'rotateImages'
    | 'distortion'
    | 'dispersion'
    | 'shine'
    | 'maxDpr'
  >
>;
type Slide = {
  title: WebGLTexture;
  product: WebGLTexture;
  image: HTMLImageElement;
  bg: number[];
  metrics: number[];
  ready: boolean;
};

function createRenderer(
  canvas: HTMLCanvasElement,
  items: LiquidDragItem[],
  refresh: () => void,
) {
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
  });
  if (!context) return null;
  const gl = context;
  const program = makeProgram(gl);
  if (!program) return null;
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (const key of [
    'heading',
    'photo',
    'aspect',
    'progress',
    'velocity',
    'pointerY',
    'bgA',
    'bgB',
    'layoutA',
    'layoutB',
    'sizes',
    'rotateImages',
    'effects',
  ]) {
    uniforms[key] = gl.getUniformLocation(program, key);
  }
  ['titleA', 'imageA', 'titleB', 'imageB'].forEach((name, i) =>
    gl.uniform1i(gl.getUniformLocation(program, name), i),
  );
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const buffer = document.createElement('canvas');
  const ctx = buffer.getContext('2d')!;
  const swatch = document
    .createElement('canvas')
    .getContext('2d', { willReadFrequently: true })!;
  swatch.canvas.width = swatch.canvas.height = 1;
  const cache = new Map<number, Slide>();
  let lastFont = '';
  const headline =
    canvas.parentElement!.querySelector<HTMLElement>('.hero-lead')!;
  const artwork =
    canvas.parentElement!.querySelector<HTMLElement>('.hero-print')!;
  let centered = false;
  let titleBox = [0, 0, 0, 0],
    imageBox = [0, 0, 0, 0];
  function box(el: HTMLElement) {
    const area = canvas.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    return [
      (r.left - area.left + r.width / 2) / area.width,
      (r.top - area.top + r.height / 2) / area.height,
      r.width / area.width,
      r.height / area.height,
    ];
  }
  let measureKey = '';
  function measure(font: string) {
    const key = canvas.width + 'x' + canvas.height + font;
    if (key === measureKey) return;
    measureKey = key;
    titleBox = box(headline);
    imageBox = box(artwork);
    centered = getComputedStyle(headline).textAlign === 'center';
    lastFont = font;
    cache.forEach((entry, index) => paintTitle(index, entry));
  }

  function upload(texture: WebGLTexture) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buffer);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  function paintTitle(index: number, entry: Slide) {
    const { title, color, background } = items[index];
    const w = headline.clientWidth,
      h = headline.clientHeight;
    const ratio = Math.min(3, 1800 / w);
    buffer.width = Math.round(w * ratio);
    buffer.height = Math.round(h * ratio);
    swatch.fillStyle = background || '#d4d7e5';
    swatch.fillRect(0, 0, 1, 1);
    entry.bg = Array.from(
      swatch.getImageData(0, 0, 1, 1).data.slice(0, 3),
      (v) => v / 255,
    );
    ctx.scale(ratio, ratio);
    ctx.font = lastFont;
    ctx.letterSpacing = '-9px';
    const lines = title.split('\n');
    const widest = Math.max(
      ...lines.map((text) => ctx.measureText(text).width),
    );
    const scale = Math.min((w - 8) / widest, h / 410);
    ctx.translate(centered ? w / 2 : 4, h / 2);
    ctx.scale(scale, scale);
    ctx.textAlign = centered ? 'center' : 'left';
    ctx.fillStyle = color || '#281736';
    lines.forEach((line, i) => ctx.fillText(line, 0, (i - 0.5) * 186 + 60));
    entry.metrics = [1, 1, items[index].imageScale ?? 1];
    upload(entry.title);
  }

  function load(index: number) {
    const cached = cache.get(index);
    if (cached) return cached;
    const image = new Image();
    const entry: Slide = {
      title: gl.createTexture()!,
      product: gl.createTexture()!,
      image,
      bg: [],
      metrics: [],
      ready: false,
    };
    cache.set(index, entry);
    paintTitle(index, entry);
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      const side = Math.round(clamp(canvas.width * 1.25, 768, 1280));
      buffer.width = buffer.height = side;
      // Work from the original photos, fitting them inside a printed border.
      const h = side * 0.585,
        w = side * 0.529,
        rim = side * 0.015;
      const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
      ctx.save();
      ctx.translate(side / 2, side / 2);
      ctx.rotate(index % 2 ? 0.052 : -0.052);
      ctx.shadowColor = 'rgba(49,17,57,.22)';
      ctx.shadowBlur = side * 0.03;
      ctx.shadowOffsetY = side * 0.016;
      ctx.fillStyle = '#fffcf8';
      ctx.beginPath();
      ctx.roundRect(-w / 2 - rim, -h / 2 - rim, w + 2 * rim, h + 2 * rim, rim);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, rim * 0.42);
      ctx.clip();
      ctx.drawImage(
        image,
        (-image.naturalWidth * scale) / 2,
        (-image.naturalHeight * scale) / 2,
        image.naturalWidth * scale,
        image.naturalHeight * scale,
      );
      ctx.restore();
      upload(entry.product);
      entry.ready = true;
      refresh();
    };
    image.onerror = () => {
      if (cache.has(index)) refresh();
    };
    image.src = items[index].image;
    return entry;
  }

  function remove(entry: Slide, index: number) {
    entry.image.onload = null;
    entry.image.onerror = null;
    gl.deleteTexture(entry.title);
    gl.deleteTexture(entry.product);
    cache.delete(index);
  }

  function bind(entry: Slide, start: number) {
    gl.activeTexture(gl.TEXTURE0 + start);
    gl.bindTexture(gl.TEXTURE_2D, entry.title);
    gl.activeTexture(gl.TEXTURE0 + start + 1);
    gl.bindTexture(gl.TEXTURE_2D, entry.product);
  }

  return {
    resetFont() {
      measureKey = '';
    },
    draw(
      position: number,
      speed: number,
      y: number,
      options: Settings,
      at: (n: number) => number,
    ) {
      const {
        distortion,
        dispersion,
        shine,
        titleSize,
        imageSize,
        fontFamily,
        fontWeight,
      } = options;
      const font = `${fontWeight} 200px ${fontFamily}`;
      measure(font);
      const base = Math.floor(position);
      const progress = position - base;
      const current = at(base),
        next = at(base + 1),
        prev = at(base - 1);
      const a = load(current);
      const b = progress ? load(next) : a;
      if (!progress) {
        if (a.ready) {
          load(next);
          load(prev);
        }
        cache.forEach((entry, index) => {
          if (index !== current && index !== next && index !== prev)
            remove(entry, index);
        });
      }
      if (!a.ready || !b.ready) return false;

      bind(a, 0);
      bind(b, 2);
      gl.uniform4fv(uniforms.heading, titleBox);
      gl.uniform4fv(uniforms.photo, imageBox);
      gl.uniform3fv(uniforms.bgA, a.bg);
      gl.uniform3fv(uniforms.bgB, b.bg);
      gl.uniform3fv(uniforms.layoutA, a.metrics);
      gl.uniform3fv(uniforms.layoutB, b.metrics);
      gl.uniform2f(uniforms.sizes, titleSize, imageSize);
      gl.uniform1i(uniforms.rotateImages, options.rotateImages ? 1 : 0);
      gl.uniform3f(uniforms.effects, distortion, dispersion, shine);
      gl.uniform1f(uniforms.aspect, canvas.width / canvas.height);
      gl.uniform1f(uniforms.progress, progress);
      gl.uniform1f(uniforms.velocity, speed);
      gl.uniform1f(uniforms.pointerY, y);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
    dispose() {
      cache.forEach(remove);
      gl.deleteProgram(program);
    },
  };
}

export default function LiquidDrag({
  items = [],
  children,
  artwork,
  autoPlayMs = 0,
  initialIndex = 0,
  draggable = true,
  rotateImages = false,
  keyboard = true,
  showArrows = true,
  loop = true,
  duration = 0.85,
  dragSensitivity = 1,
  distortion = 1,
  dispersion = 1,
  shine = 1,
  titleSize = 1,
  imageSize = 1,
  fontFamily = 'Helvetica Neue, Arial, sans-serif',
  fontWeight = 500,
  maxDpr = 2,
  onIndexChange,
  className = '',
  style,
  ariaLabel = 'Product carousel',
}: LiquidDragProps) {
  const root = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const controls = useRef<{
    go: (step: number) => void;
    refresh: () => void;
  } | null>(null);
  const options = {
    draggable,
    rotateImages,
    loop,
    duration,
    dragSensitivity,
    distortion,
    dispersion,
    shine,
    titleSize,
    imageSize,
    fontFamily,
    fontWeight,
    maxDpr,
    onIndexChange,
  };
  const latest = useRef(options);
  const count = items.length;
  const start = clamp(Math.round(initialIndex), 0, Math.max(0, count - 1));
  const [index, setIndex] = useState(start);
  const [fallback, setFallback] = useState(true);
  const [paused, setPaused] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    if (!autoPlayMs || paused || count < 2) return;
    const host = root.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => setPaused(true);
    motion.addEventListener('change', stop);
    const timer = window.setInterval(() => {
      if (
        document.hidden ||
        host.closest('.covered') ||
        document.querySelector('dialog[open]')
      )
        return;
      const r = host.getBoundingClientRect();
      if (r.bottom < r.height * 0.55 || r.top > innerHeight * 0.6) return;
      controls.current?.go(1);
    }, autoPlayMs);
    return () => {
      clearInterval(timer);
      motion.removeEventListener('change', stop);
    };
  }, [autoPlayMs, count, paused]);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    controls.current?.refresh();
  }, [
    loop,
    titleSize,
    imageSize,
    rotateImages,
    distortion,
    dispersion,
    shine,
    fontFamily,
    fontWeight,
    maxDpr,
  ]);

  useEffect(() => {
    if (!count) return;
    const host = root.current!;
    const canvas = surface.current!;
    const slides = items;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const at = (n: number) =>
      latest.current.loop
        ? ((n % count) + count) % count
        : clamp(n, 0, count - 1);
    let frame = 0;
    let last = 0;
    let selected = start;
    let position = start;
    let target = start;
    let velocity = 0;
    let pointerY = 0.5;
    let drag: {
      id: number;
      x: number;
      origin: number;
      bounds: DOMRect;
      time: number;
      speed: number;
    } | null = null;
    let tween: {
      from: number;
      to: number;
      start: number;
      length: number;
      momentum: number | null;
    } | null = null;

    function refresh() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    let renderer = createRenderer(canvas, slides, refresh);
    setIndex(start);

    function tick(now: number) {
      frame = 0;
      const dt = clamp((now - last) / 1000, 0.001, 0.05);
      last = now;
      const opts = latest.current;
      const before = position;
      if (drag && renderer && !motion.matches) {
        const offset = position - target;
        const decay = Math.exp(-20 * dt);
        const travel = (velocity + 20 * offset) * dt;
        position = target + (offset + travel) * decay;
        velocity = (velocity - 20 * travel) * decay;
        if (
          Math.abs(target - position) < 0.0001 &&
          Math.abs(velocity) < 0.001
        ) {
          position = target;
          velocity = 0;
        }
      } else if (tween) {
        const t =
          !renderer || motion.matches || tween.length <= 0
            ? 1
            : clamp((now - tween.start) / tween.length, 0, 1);
        let ease = t * t * (3 - 2 * t);
        if (tween.momentum !== null) {
          const slope = 1 - tween.momentum;
          ease =
            (1 - (1 + 7 * t * slope) * Math.exp(-7 * t)) /
            (1 - (1 + 7 * slope) * Math.exp(-7));
        }
        position = tween.from + (tween.to - tween.from) * ease;
        velocity +=
          ((position - before) / dt - velocity) * (1 - Math.exp(-dt / 0.035));
        if (t === 1) {
          selected = position = target = at(tween.to);
          tween = null;
          velocity = 0;
        }
      }

      const width = host.clientWidth,
        height = host.clientHeight;
      if (width && height && renderer) {
        const dpr = Math.min(
          window.devicePixelRatio || 1,
          Math.max(0.5, opts.maxDpr),
          Math.sqrt(2400000 / (width * height)),
        );
        const w = Math.round(width * dpr),
          h = Math.round(height * dpr);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        const ready = renderer.draw(position, velocity, pointerY, opts, at);
        if (!tween && !drag) setFallback(!ready);
      } else if (!renderer) setFallback(true);

      if (
        tween ||
        (drag &&
          renderer &&
          !motion.matches &&
          (position !== target || Math.abs(velocity) > 0.001))
      )
        refresh();
    }

    function animate(to: number, release: boolean) {
      const opts = latest.current;
      const lead = target - position;
      target = opts.loop ? to : at(to);
      const next = at(target);
      const distance = Math.min(1, Math.abs(target - position));
      const length =
        Math.max(0, opts.duration) *
        (release ? 800 : 1000 * Math.sqrt(distance));
      tween = {
        from: position,
        to: target,
        start: performance.now(),
        length: position === target ? 0 : length,
        momentum:
          release && distance > 0
            ? clamp((1.38 * lead) / (target - position), 0, 1)
            : null,
      };
      if (next !== selected) {
        selected = next;
        setIndex(next);
        opts.onIndexChange?.(next);
      }
      refresh();
    }

    function go(step: number) {
      if (count < 2 || drag) return;
      pointerY = 0.5;
      const next = (tween?.to ?? selected) + step;
      if (
        Math.abs(next - position) > 2 ||
        (!latest.current.loop && at(next) !== next)
      )
        return;
      animate(next, false);
    }

    function down(e: PointerEvent) {
      if (
        !e.isPrimary ||
        e.button !== 0 ||
        !latest.current.draggable ||
        count < 2 ||
        (e.target as Element).closest('button,a')
      )
        return;
      setPaused(true);
      const bounds = host.getBoundingClientRect();
      host.setPointerCapture(e.pointerId);
      host.style.cursor = 'grabbing';
      host.focus({ preventScroll: true });
      drag = {
        id: e.pointerId,
        x: e.clientX,
        origin: position,
        time: e.timeStamp,
        speed: 0,
        bounds,
      };
      tween = null;
      velocity = 0;
      target = position;
      pointerY = clamp((e.clientY - bounds.top) / bounds.height, 0, 1);
    }

    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      const { bounds, origin, x } = drag;
      const delta =
        ((x - e.clientX) * latest.current.dragSensitivity) / bounds.width;
      const value = clamp(
        origin + delta,
        Math.round(origin) - 1,
        Math.round(origin) + 1,
      );
      const next = latest.current.loop ? value : at(value);
      const speed =
        ((next - target) * 1000) / Math.max(8, e.timeStamp - drag.time);
      drag.speed = 0.4 * drag.speed + 0.6 * speed;
      drag.time = e.timeStamp;
      pointerY = clamp((e.clientY - bounds.top) / bounds.height, 0, 1);
      target = next;
      refresh();
    }

    function up(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      const { origin, speed, time } = drag;
      const delta = target - origin;
      const flick =
        e.timeStamp - time < 100 &&
        Math.abs(speed) > 0.55 &&
        Math.abs(delta) > 0.025;
      const advance =
        e.type === 'pointerup' && (Math.abs(delta) > 0.15 || flick);
      // When a swipe interrupts a nearly finished tween, start at the
      // nearest visible slide, not the previous integer boundary.
      const to = Math.round(origin) + (advance ? Math.sign(delta) : 0);
      drag = null;
      host.style.cursor = latest.current.draggable ? 'grab' : '';
      animate(to, true);
    }

    function lost(event: Event) {
      event.preventDefault();
      renderer?.dispose();
      renderer = null;
      setFallback(true);
    }

    function restored() {
      renderer = createRenderer(canvas, slides, refresh);
      refresh();
    }

    function fontsReady() {
      renderer?.resetFont();
      refresh();
    }

    controls.current = { go, refresh };
    const observer = new ResizeObserver(fontsReady);
    observer.observe(host);
    observer.observe(host.querySelector('.hero-lead')!);
    observer.observe(host.querySelector('.hero-print')!);
    document.fonts?.addEventListener('loadingdone', fontsReady);
    host.addEventListener('pointerdown', down);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', up);
    host.addEventListener('pointercancel', up);
    host.addEventListener('lostpointercapture', up);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    refresh();
    return () => {
      controls.current = null;
      if (drag) host.style.cursor = latest.current.draggable ? 'grab' : '';
      observer.disconnect();
      document.fonts?.removeEventListener('loadingdone', fontsReady);
      host.removeEventListener('pointerdown', down);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', up);
      host.removeEventListener('pointercancel', up);
      host.removeEventListener('lostpointercapture', up);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      cancelAnimationFrame(frame);
      renderer?.dispose();
    };
  }, [items, count, start]);

  if (!count) return null;
  const item = items[index] ?? items[start];
  const canDrag = draggable && count > 1;

  return (
    <div
      ref={root}
      className={`liquid-drag ${className}`}
      role="region"
      aria-label={ariaLabel}
      aria-roledescription="carrusel"
      tabIndex={keyboard && count > 1 ? 0 : undefined}
      onKeyDown={(e) => {
        if (
          !keyboard ||
          count < 2 ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          e.repeat
        )
          return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setPaused(true);
          controls.current?.go(e.key === 'ArrowRight' ? 1 : -1);
        }
      }}
      style={{
        touchAction: canDrag ? 'pan-y pinch-zoom' : 'auto',
        cursor: canDrag ? 'grab' : undefined,
        background: item.background || '#d4d7e5',
        ...style,
      }}
    >
      <canvas
        ref={surface}
        aria-hidden="true"
        className="liquid-drag__canvas"
        style={{ visibility: fallback ? 'hidden' : 'visible' }}
      />
      <div className="wrap intro">
        <div className="copy">
          <h1>
            <span className="hero-lead" style={{ opacity: fallback ? 1 : 0 }}>
              {item.title}
            </span>{' '}
            <em>para tu celebración.</em>
          </h1>
          {children}
        </div>
        <div className="hero-visual">
          <div className="hero-print">
            {fallback && <img src={item.image} alt="" draggable={false} />}
          </div>
          {artwork}
          <div className="liquid-controls">
            <div className="liquid-drag__dots" aria-hidden="true">
              {items.map((slide, i) => (
                <i key={slide.title} data-active={i === index} />
              ))}
            </div>
            <span
              className="liquid-drag__status"
              aria-live={paused ? 'polite' : 'off'}
              aria-atomic="true"
            >
              {index + 1} de {count}. {item.title} {item.alt}
            </span>
            {showArrows &&
              count > 1 &&
              ([-1, 1] as const).map((step) => (
                <button
                  key={step}
                  type="button"
                  className={`liquid-drag__arrow liquid-drag__${step < 0 ? 'prev' : 'next'}`}
                  aria-label={
                    step < 0 ? 'Trabajo anterior' : 'Trabajo siguiente'
                  }
                  disabled={
                    !loop && (index + step < 0 || index + step >= count)
                  }
                  onClick={() => {
                    setPaused(true);
                    controls.current?.go(step);
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{
                      transform: step < 0 ? 'rotate(180deg)' : undefined,
                    }}
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </button>
              ))}
            {autoPlayMs > 0 && (
              <button
                type="button"
                className="liquid-toggle"
                aria-label={paused ? 'Reanudar carrusel' : 'Pausar carrusel'}
                onClick={() => setPaused((v) => !v)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d={paused ? 'M4 2L14 8 4 14Z' : 'M4 3h3v10H4zM9 3h3v10H9z'}
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
