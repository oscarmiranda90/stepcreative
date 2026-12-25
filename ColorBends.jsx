// React Bits Color Bends by David Haz. See REACT-BITS-LICENSE.md.
// Adapted fragment shader with a WebGL2 host for this single fixed palette.
import React, { useEffect, useRef } from 'react';
const MAX_COLORS = 8;

const frag = `
#define MAX_COLORS ${MAX_COLORS}
uniform vec2 uCanvas;
uniform float uTime;
uniform float uSpeed;
uniform vec2 uRot;
uniform int uColorCount;
uniform vec3 uColors[MAX_COLORS];
uniform int uTransparent;
uniform float uScale;
uniform float uFrequency;
uniform float uWarpStrength;
uniform vec2 uPointer; // in NDC [-1,1]
uniform float uMouseInfluence;
uniform float uParallax;
uniform float uNoise;
uniform int uIterations;
uniform float uIntensity;
uniform float uBandWidth;
varying vec2 vUv;

void main() {
  float t = uTime * uSpeed;
  vec2 p = vUv * 2.0 - 1.0;
  p += uPointer * uParallax * 0.1;
  vec2 rp = vec2(p.x * uRot.x - p.y * uRot.y, p.x * uRot.y + p.y * uRot.x);
  vec2 q = vec2(rp.x * (uCanvas.x / uCanvas.y), rp.y);
  q /= max(uScale, 0.0001);
  q /= 0.5 + 0.2 * dot(q, q);
  q += 0.2 * cos(t) - 7.56;
  vec2 shift = vec2(0.2 * cos(t) - 7.56);
  vec2 toward = (uPointer - rp);
  q += toward * uMouseInfluence * 0.2;

    for (int j = 0; j < 5; j++) {
      if (j >= uIterations - 1) break;
      vec2 rr = sin(1.5 * (q.yx * uFrequency) + 2.0 * cos(q * uFrequency));
      q += (rr - q) * 0.15;
      shift *= 0.85;
    }

    vec3 col = vec3(0.0);
    float a = 1.0;

    if (uColorCount > 0) {
      vec2 s = q;
      vec3 sumCol = vec3(0.0);
      float cover = 0.0;
      float weightSum = 0.0;
      for (int i = 0; i < MAX_COLORS; ++i) {
            if (i >= uColorCount) break;
            s -= 0.01;
            vec2 r = sin(1.5 * (s.yx * uFrequency) + 2.0 * cos(s * uFrequency));
            float m0 = length(r + sin(5.0 * r.y * uFrequency - 3.0 * t + float(i)) / 4.0);
            float kBelow = clamp(uWarpStrength, 0.0, 1.0);
            float kMix = pow(kBelow, 0.3); // strong response across 0..1
            float gain = 1.0 + max(uWarpStrength - 1.0, 0.0); // allow >1 to amplify displacement
            vec2 disp = (r - s) * kBelow;
            vec2 warped = s + disp * gain;
            float spare = 1.0 - kBelow * gain;
            if (spare != 0.0) warped -= shift * spare;
            float m1 = length(warped + sin(5.0 * warped.y * uFrequency - 3.0 * t + float(i)) / 4.0);
            float m = mix(m0, m1, kMix);
            float w = 1.0 - exp(-uBandWidth / exp(uBandWidth * m));
            sumCol += uColors[i] * w*w;
            weightSum += w*w;
            cover = max(cover, w);
      }
      col = sumCol / max(weightSum, 0.00001);
      a = uTransparent > 0 ? cover : 1.0;
    } else {
        vec2 s = q;
        for (int k = 0; k < 3; ++k) {
            s -= 0.01;
            vec2 r = sin(1.5 * (s.yx * uFrequency) + 2.0 * cos(s * uFrequency));
            float m0 = length(r + sin(5.0 * r.y * uFrequency - 3.0 * t + float(k)) / 4.0);
            float kBelow = clamp(uWarpStrength, 0.0, 1.0);
            float kMix = pow(kBelow, 0.3);
            float gain = 1.0 + max(uWarpStrength - 1.0, 0.0);
            vec2 disp = (r - s) * kBelow;
            vec2 warped = s + disp * gain;
            float spare = 1.0 - kBelow * gain;
            if (spare != 0.0) warped -= shift * spare;
            float m1 = length(warped + sin(5.0 * warped.y * uFrequency - 3.0 * t + float(k)) / 4.0);
            float m = mix(m0, m1, kMix);
            col[k] = 1.0 - exp(-uBandWidth / exp(uBandWidth * m));
        }
        a = uTransparent > 0 ? max(max(col.r, col.g), col.b) : 1.0;
    }

    col *= uIntensity;

    if (uNoise > 0.0001) {
      float n = fract(sin(dot(gl_FragCoord.xy + vec2(uTime), vec2(12.9898, 78.233))) * 43758.5453123);
      col += (n - 0.5) * uNoise;
      col = clamp(col, 0.0, 1.0);
    }

    vec3 rgb = (uTransparent > 0) ? col * a : col;
    gl_FragColor = vec4(rgb, a);
}
`;

const vertex = `#version 300 es
out vec2 vUv;
void main(){
 vUv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(vUv*2.-1.,0.,1.);
}`;
const fragment =
  '#version 300 es\nprecision highp float;\nout vec4 color;\n' +
  frag.replace('varying vec2', 'in vec2').replace('gl_FragColor', 'color');

function setup(gl) {
  const program = gl.createProgram();
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const loc = (key) => gl.getUniformLocation(program, 'u' + key);
  for (const [k, v] of Object.entries({
    Speed: 0.105,
    Scale: 1.3,
    Frequency: 1.05,
    WarpStrength: 0.64,
    MouseInfluence: 0.28,
    Parallax: 0.13,
    Noise: 0.024,
    Intensity: 1.0,
    BandWidth: 4.8,
  }))
    gl.uniform1f(loc(k), v);
  const colors = ['9756ff', 'ff81a0', '68c5ff'];
  gl.uniform3fv(
    loc('Colors[0]'),
    colors.flatMap((s) => s.match(/../g).map((c) => parseInt(c, 16) / 255)),
  );
  gl.uniform1i(loc('ColorCount'), colors.length);
  gl.uniform1i(loc('Iterations'), 1);
  gl.uniform1i(loc('Transparent'), 1);
  gl.uniform2f(loc('Rot'), 0.8, 0.6);
  return {
    program,
    time: loc('Time'),
    pointer: loc('Pointer'),
    size: loc('Canvas'),
  };
}

export default function ColorBends() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      hero = canvas.closest('.hero');
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;
    let gpu = setup(gl),
      frame = 0,
      visible = false,
      last = 0,
      seconds = 2,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0;
    function paint(now) {
      frame = 0;
      if (!gpu || !visible || document.hidden) return;
      const dt = now - last;
      if (dt >= 32) {
        seconds += Math.min(dt, 70) / 1000;
        last = now;
        x += (tx - x) * 0.13;
        y += (ty - y) * 0.13;
        gl.uniform1f(gpu.time, seconds);
        gl.uniform2f(gpu.pointer, x, y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      wake();
    }
    function wake() {
      if (!frame && visible && gpu && !document.hidden)
        frame = requestAnimationFrame(paint);
    }
    function resize() {
      if (!gpu) return;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * 0.65));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * 0.65));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(gpu.size, canvas.width, canvas.height);
    }
    function point(e) {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      tx = (2 * (e.clientX - r.left)) / r.width - 1;
      ty = 1 - (2 * (e.clientY - r.top)) / r.height;
    }
    const reset = () => {
      tx = ty = 0;
    };
    const lost = (e) => {
      e.preventDefault();
      gpu = null;
    };
    const restored = () => {
      gpu = setup(gl);
      resize();
      wake();
    };
    const size = new ResizeObserver(resize);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    size.observe(canvas);
    observer.observe(canvas);
    resize();
    hero.addEventListener('pointermove', point);
    hero.addEventListener('pointerleave', reset);
    document.addEventListener('visibilitychange', wake);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      size.disconnect();
      hero.removeEventListener('pointermove', point);
      hero.removeEventListener('pointerleave', reset);
      document.removeEventListener('visibilitychange', wake);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      if (gpu) gl.deleteProgram(gpu.program);
    };
  }, []);
  return <canvas aria-hidden="true" className="bends" ref={ref} />;
}
