import React, { useEffect, useRef, useState } from 'react';

const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SOURCE = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;

  // Hash & 2D Simplex-style value noise for organic fluid smoke distortion
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      val += amp * noise(p);
      p = rot * p * 2.03;
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    // Aspect-compensated centred coordinate space [-1..1] vertically
    vec2 p = (uv - 0.5) * 2.0;
    p.x *= min(aspect, 1.65);

    float t = u_time * 0.16;

    // 1. Continuous flowing S-shaped curve extending vertically across the full viewport
    float sAmp = aspect < 0.85 ? 0.36 : 0.48;
    float sFreq = 2.45;
    float sPhase = sin(p.y * sFreq - 0.25 + sin(t * 0.55 + p.y * 0.7) * 0.18);
    float sSpine = sAmp * sPhase - 0.07 * p.y;

    // 2. Two-stage domain warping for liquid light & moving smoke ripples
    vec2 flowCoord1 = vec2(p.x * 1.15 + t * 0.22, p.y * 1.05 - t * 0.18);
    vec2 warp1 = vec2(
      fbm(flowCoord1 + vec2(0.0, 1.7)),
      fbm(flowCoord1 + vec2(5.2, 1.3))
    );

    vec2 flowCoord2 = vec2(p.x * 1.85 - t * 0.14, p.y * 1.65 + t * 0.15) + (warp1 - 0.5) * 1.35;
    float warp2 = fbm(flowCoord2);

    float fluidShift = (warp1.x - 0.5) * 0.34 + (warp2 - 0.5) * 0.22;
    float dist = abs((p.x + fluidShift) - sSpine);

    // Organic ribbon thickness variation along the S-curve
    float thickness = 0.16 + 0.09 * fbm(vec2(p.y * 1.5 - t * 0.26, 2.4));

    // 3. Multi-layered luminous ribbon falloffs (sharp silk core + soft smoky halo)
    float coreGlow = exp(-pow(dist / (thickness * 0.46), 2.0));
    float midRibbon = exp(-pow(dist / (thickness * 1.15), 1.65));
    float outerSmoke = exp(-dist / (thickness * 2.55));

    // Secondary wispy smoke filament hugging the S-curve
    float filamentDist = abs((p.x + fluidShift * 1.35 - 0.11 * cos(p.y * 3.1 + t)) - sSpine);
    float filament = exp(-pow(filamentDist / (thickness * 0.75), 1.8)) * (0.45 + 0.55 * warp2);

    // 4. Palette: Pure black void + Lime -> Neon Green -> Emerald -> Teal -> Cyan / Subtle Blue
    vec3 pureDark = vec3(0.008, 0.012, 0.018);       // #020305
    vec3 limeGreen = vec3(0.66, 0.94, 0.22);        // #A8F038
    vec3 neonGreen = vec3(0.24, 0.92, 0.48);        // #3DEB7A
    vec3 emeraldGreen = vec3(0.06, 0.72, 0.50);     // #10B880
    vec3 tealColor = vec3(0.07, 0.72, 0.68);        // #12B8AD
    vec3 cyanBlue = vec3(0.10, 0.68, 0.92);         // #1AADEB
    vec3 deepBlue = vec3(0.08, 0.30, 0.72);         // #144DB8

    // Flow the color gradient smoothly along the S-curve + warped fluid noise
    float gradPos = clamp(0.5 + 0.38 * sin(p.y * 1.45 - t * 0.7 + (warp1.y - 0.5) * 2.2), 0.0, 1.0);
    vec3 coreCol = mix(limeGreen, neonGreen, smoothstep(0.15, 0.65, gradPos));
    vec3 midCol = mix(emeraldGreen, tealColor, smoothstep(0.25, 0.85, warp2));
    vec3 edgeCol = mix(tealColor, mix(cyanBlue, deepBlue, smoothstep(0.35, 0.95, 1.0 - gradPos)), 0.68);

    // Combine layers cleanly over pure black background
    vec3 aurora = pureDark;
    aurora += edgeCol * outerSmoke * 0.58;
    aurora += midCol * midRibbon * 0.74;
    aurora += mix(neonGreen, cyanBlue, warp1.y * 0.55) * filament * 0.46;
    aurora += coreCol * coreGlow * 0.78;

    // Gentle vignette & slight highlight compression for readability under text
    float edgeFade = smoothstep(1.38, 0.25, length(uv - 0.5));
    aurora = mix(pureDark, aurora, 0.55 + 0.45 * edgeFade);
    aurora = aurora / (1.0 + aurora * 0.32);

    // Subtle film dither to prevent gradient banding
    float dither = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * (1.0 / 255.0);
    gl_FragColor = vec4(clamp(aurora + dither, 0.0, 1.0), 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * FluidSAuroraBackground
 * ----------------------
 * Full-page WebGL GLSL fluid aurora shader rendering a large, organic S-shaped
 * lime, neon green, emerald, teal, and subtle cyan/blue ribbon over a pure dark void.
 */
export const FluidSAuroraBackground = () => {
  const canvasRef = useRef(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance'
    });

    if (!gl) {
      queueMicrotask(() => setUseFallback(true));
      return undefined;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vert || !frag) {
      queueMicrotask(() => setUseFallback(true));
      return undefined;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      queueMicrotask(() => setUseFallback(true));
      return undefined;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');

    const reducedMotionQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

    let rafId = null;
    const startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resLoc, width, height);
    };

    const drawFrame = (elapsedSec) => {
      gl.uniform1f(timeLoc, elapsedSec);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const renderLoop = (now) => {
      if (document.hidden || reducedMotionQuery?.matches) {
        drawFrame(2.5);
        return;
      }
      const elapsedSec = (now - startTime) * 0.001;
      drawFrame(elapsedSec);
      rafId = requestAnimationFrame(renderLoop);
    };

    resize();
    if (reducedMotionQuery?.matches) {
      drawFrame(2.5);
    } else {
      rafId = requestAnimationFrame(renderLoop);
    }

    const onVisibility = () => {
      if (!document.hidden && !reducedMotionQuery?.matches) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      gl.deleteProgram(program);
    };
  }, []);

  if (useFallback) {
    return (
      <div className="s-aurora-fallback-layer" aria-hidden="true">
        <svg viewBox="0 0 1200 1000" preserveAspectRatio="none" className="s-aurora-fallback-svg">
          <defs>
            <linearGradient id="ariseSAuroraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a3e635" />
              <stop offset="30%" stopColor="#4ade80" />
              <stop offset="58%" stopColor="#10b981" />
              <stop offset="80%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
            <filter id="ariseSAuroraBlur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="65" />
            </filter>
          </defs>
          <path
            d="M 740 -60 C 260 120, 260 390, 600 500 C 940 610, 940 880, 440 1060"
            fill="none"
            stroke="url(#ariseSAuroraGrad)"
            strokeWidth="220"
            strokeLinecap="round"
            filter="url(#ariseSAuroraBlur)"
            opacity="0.82"
          />
        </svg>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="s-aurora-webgl-canvas"
    />
  );
};

export default FluidSAuroraBackground;
