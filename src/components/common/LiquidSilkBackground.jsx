import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const SILK_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uPhase;
  uniform float uSpanX;
  uniform float uHalfWidth;
  uniform float uZOffset;
  uniform float uTiltAngle;

  varying vec3 vNormal;
  varying vec3 vTangent;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vFoldAO;

  vec3 evalSpine(float u, float t) {
    float ph = uPhase;
    // Multi-harmonic non-repeating travelling curves across X, Y, Z
    float y =
      1.18 * sin(u * 2.10 - t * 0.23 + ph) +
      0.68 * cos(u * 3.35 + t * 0.17 + ph * 0.6) +
      0.28 * sin(u * 5.10 - t * 0.12);

    float z =
      uZOffset +
      1.05 * cos(u * 2.45 - t * 0.19 + ph * 0.85) +
      0.52 * sin(u * 4.05 + t * 0.26);

    float x =
      u * uSpanX +
      0.55 * sin(u * 1.85 + t * 0.15 + ph * 0.4) +
      0.22 * cos(u * 3.2 - t * 0.11);

    // Gentle diagonal sweep rotation
    float cs = cos(uTiltAngle);
    float sn = sin(uTiltAngle);
    vec2 rotXY = mat2(cs, -sn, sn, cs) * vec2(x, y);
    return vec3(rotXY.x, rotXY.y, z);
  }

  vec3 evalSilkPoint(float u, float v, float t, out vec3 outTangent, out float outFold) {
    float eps = 0.015;
    vec3 p0 = evalSpine(u, t);
    vec3 p1 = evalSpine(u + eps, t);
    vec3 pPrev = evalSpine(u - eps, t);
    vec3 tang = normalize(p1 - pPrev);
    outTangent = tang;

    // Construct stable orthonormal frame along the flowing 3D curve
    vec3 upRef = abs(tang.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 binorm = normalize(cross(tang, upRef));
    vec3 norm0 = normalize(cross(binorm, tang));

    // Continuous evolving twist angle so folds roll & turn organically
    float twist =
      u * 2.45 +
      1.35 * sin(u * 1.55 + t * 0.24 + uPhase) +
      0.48 * cos(u * 2.90 - t * 0.18) +
      t * 0.16;

    float cTw = cos(twist);
    float sTw = sin(twist);
    vec3 ribbonAcross = norm0 * cTw + binorm * sTw;
    vec3 ribbonNormal = -norm0 * sTw + binorm * cTw;

    // Graceful width taper near outer ends + breathing silk swell
    float endTaper = smoothstep(1.05, 0.62, abs(u));
    float widthBreath = 0.88 + 0.24 * sin(u * 2.4 - t * 0.29 + uPhase);
    float halfW = uHalfWidth * widthBreath * (0.45 + 0.55 * endTaper);

    // Multi-layered transverse silk pleats & billowing folds across ribbon width v
    float billow1 = 0.34 * sin(v * 2.55 + u * 3.85 - t * 0.36 + uPhase);
    float billow2 = 0.16 * cos(v * 4.40 - u * 5.60 + t * 0.27);
    float edgeCurl = 0.14 * (v * v) * sin(u * 3.1 + t * 0.21);
    float foldDisp = billow1 + billow2 + edgeCurl;
    outFold = foldDisp;

    return p0 + ribbonAcross * (v * halfW) + ribbonNormal * foldDisp;
  }

  void main() {
    vUv = uv;
    float u = uv.x * 2.0 - 1.0;
    float v = uv.y * 2.0 - 1.0;

    float t = uTime;
    vec3 tangCenter = vec3(1.0, 0.0, 0.0);
    float foldVal = 0.0;
    vec3 pos = evalSilkPoint(u, v, t, tangCenter, foldVal);

    // Finite-difference 3D normal for crisp silk specular & fold shading
    float du = 0.012;
    float dv = 0.018;
    vec3 tUnused;
    float fUnused;
    vec3 posU = evalSilkPoint(u + du, v, t, tUnused, fUnused);
    vec3 posV = evalSilkPoint(u, v + dv, t, tUnused, fUnused);

    vec3 dU = posU - pos;
    vec3 dV = posV - pos;
    vec3 computedNormal = normalize(cross(dU, dV));

    vNormal = normalize(normalMatrix * computedNormal);
    vTangent = normalize(normalMatrix * normalize(dU));
    vFoldAO = clamp(0.65 + foldVal * 0.9, 0.25, 1.0);

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SILK_FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uDeepMocha;
  uniform vec3 uMochaBrown;
  uniform vec3 uWarmTaupe;
  uniform vec3 uPlatinumSilver;
  uniform vec3 uSilverWhite;
  uniform vec3 uPaleLavender;
  uniform vec3 uLavenderGlow;

  varying vec3 vNormal;
  varying vec3 vTangent;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vFoldAO;

  void main() {
    vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
    vec3 T = normalize(vTangent);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Two studio key/fill lights + warm rim light for realistic metallic silk depth
    vec3 L1 = normalize(vec3(0.55, 0.72, 0.85));
    vec3 L2 = normalize(vec3(-0.78, -0.35, 0.62));
    vec3 L3 = normalize(vec3(0.10, -0.85, 0.45));

    // Soft wrap diffuse keeps silk shadows lush Deep Mocha without harsh banding
    float diff1 = clamp((dot(N, L1) + 0.42) / 1.42, 0.0, 1.0);
    float diff2 = clamp((dot(N, L2) + 0.35) / 1.35, 0.0, 1.0);
    float diff3 = clamp((dot(N, L3) + 0.25) / 1.25, 0.0, 1.0);

    // Natural multi-stop blend across all brand colours
    float uWave = 0.5 + 0.5 * sin(vUv.x * 4.2 + uTime * 0.14 + vUv.y * 1.6);
    vec3 shadowBase = mix(uDeepMocha, uMochaBrown, smoothstep(0.1, 0.8, diff1 * 0.75 + uWave * 0.25));
    vec3 midSilk = mix(shadowBase, uWarmTaupe, smoothstep(0.32, 0.92, diff1));

    // Cross-width luxury color transition (Mocha core -> Platinum Silver & Lavender sheen)
    float crestFactor = smoothstep(0.45, 0.95, diff1) * (0.65 + 0.35 * sin(vUv.y * 3.14159));
    vec3 baseColor = mix(midSilk, uPlatinumSilver, crestFactor * 0.68);
    baseColor = mix(baseColor, uPaleLavender, smoothstep(0.35, 0.95, diff2) * 0.42);

    // Anisotropic Kajiya-Kay style silk strand specular reflection (metallic silver glint)
    vec3 H1 = normalize(L1 + V);
    float TdotH1 = dot(T, H1);
    float sinTH1 = sqrt(max(0.0, 1.0 - TdotH1 * TdotH1));
    float anisoSpec1 = pow(sinTH1, 18.0) * smoothstep(-0.1, 0.65, dot(N, L1));

    vec3 H2 = normalize(L2 + V);
    float TdotH2 = dot(T, H2);
    float sinTH2 = sqrt(max(0.0, 1.0 - TdotH2 * TdotH2));
    float anisoSpec2 = pow(sinTH2, 12.0) * smoothstep(-0.15, 0.6, dot(N, L2));

    // Broad metallic satin sheen
    vec3 R = reflect(-V, N);
    float satinGlint = pow(max(dot(R, L1), 0.0), 10.0) * 0.48;

    // Subtle woven micro-silk thread texture
    float weave = 0.97 + 0.03 * sin(vUv.y * 190.0 + vUv.x * 24.0);

    // Fresnel edge luminescence with Lavender Glow & Pale Lavender highlights
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.35);

    vec3 lit = baseColor * (0.58 + 0.42 * vFoldAO) * weave;
    lit += uSilverWhite * anisoSpec1 * 0.62;
    lit += uPlatinumSilver * satinGlint;
    lit += uLavenderGlow * anisoSpec2 * 0.48;
    lit += mix(uLavenderGlow, uPaleLavender, diff3) * fresnel * 0.58;
    lit += uDeepMocha * (1.0 - vFoldAO) * 0.14;

    // Soft feathered ribbon edge fade & graceful ends
    float edgeAlpha = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
    float endAlpha = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);

    // Gentle tone compression for crisp readability of foreground text
    lit = lit / (1.0 + lit * 0.22);

    gl_FragColor = vec4(lit, edgeAlpha * endAlpha * uOpacity);
  }
`;

function hexToRgbVec3(hex) {
  return new THREE.Color(hex);
}

/**
 * LiquidSilkBackground
 * --------------------
 * Full-page Three.js WebGL background rendering three overlapping 3D liquid silk
 * ribbons with custom GLSL vertex/fragment shaders in Deep Mocha, Mocha Brown,
 * Warm Taupe, Platinum Silver, Silver White, Pale Lavender, and Lavender Glow.
 */
export const LiquidSilkBackground = () => {
  const containerRef = useRef(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      queueMicrotask(() => setFallbackActive(true));
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(window.innerHeight, 1), 0.1, 50);
    camera.position.set(0, 0, 7.6);

    const isMobile = window.innerWidth < 768;
    const uSegments = isMobile ? 110 : 170;
    const vSegments = isMobile ? 28 : 42;

    const paletteUniforms = {
      uDeepMocha: { value: hexToRgbVec3('#493329') },
      uMochaBrown: { value: hexToRgbVec3('#8B6554') },
      uWarmTaupe: { value: hexToRgbVec3('#B69A8C') },
      uPlatinumSilver: { value: hexToRgbVec3('#D4D5D9') },
      uSilverWhite: { value: hexToRgbVec3('#F0EFF2') },
      uPaleLavender: { value: hexToRgbVec3('#DCCFF0') },
      uLavenderGlow: { value: hexToRgbVec3('#BBA6D8') }
    };

    const ribbonConfigs = [
      {
        phase: 0.0,
        spanX: isMobile ? 5.8 : 7.8,
        halfWidth: isMobile ? 1.35 : 1.72,
        zOffset: 0.15,
        tiltAngle: 0.34,
        opacity: 0.94,
        speed: 1.0
      },
      {
        phase: 2.25,
        spanX: isMobile ? 6.2 : 8.2,
        halfWidth: isMobile ? 1.15 : 1.42,
        zOffset: -0.95,
        tiltAngle: -0.28,
        opacity: 0.84,
        speed: 0.82
      },
      {
        phase: 4.5,
        spanX: isMobile ? 6.5 : 8.6,
        halfWidth: isMobile ? 1.55 : 2.05,
        zOffset: -2.05,
        tiltAngle: 0.16,
        opacity: 0.68,
        speed: 0.68
      }
    ];

    const ribbons = ribbonConfigs.map((cfg) => {
      const geometry = new THREE.PlaneGeometry(1, 1, uSegments, vSegments);
      const material = new THREE.ShaderMaterial({
        vertexShader: SILK_VERTEX_SHADER,
        fragmentShader: SILK_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: true,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 2.4 },
          uPhase: { value: cfg.phase },
          uSpanX: { value: cfg.spanX },
          uHalfWidth: { value: cfg.halfWidth },
          uZOffset: { value: cfg.zOffset },
          uTiltAngle: { value: cfg.tiltAngle },
          uOpacity: { value: cfg.opacity },
          ...paletteUniforms
        }
      });

      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
      return { mesh, geometry, material, speed: cfg.speed };
    });

    const reducedMotionQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

    let rafId = null;
    const startTime = performance.now();

    const handleResize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 8.6 : 7.6;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h);
    };

    const renderFrame = (elapsedSec) => {
      for (const r of ribbons) {
        r.material.uniforms.uTime.value = 2.4 + elapsedSec * r.speed;
      }
      renderer.render(scene, camera);
    };

    const animate = (now) => {
      if (document.hidden || reducedMotionQuery?.matches) {
        renderFrame(0);
        return;
      }
      const elapsedSec = (now - startTime) * 0.001;
      renderFrame(elapsedSec);
      rafId = requestAnimationFrame(animate);
    };

    handleResize();
    if (reducedMotionQuery?.matches) {
      renderFrame(0);
    } else {
      rafId = requestAnimationFrame(animate);
    }

    const onVisibility = () => {
      if (!document.hidden && !reducedMotionQuery?.matches) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(animate);
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibility);
      for (const r of ribbons) {
        scene.remove(r.mesh);
        r.geometry.dispose();
        r.material.dispose();
      }
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackActive) {
    return (
      <div className="liquid-silk-canvas-host" aria-hidden="true" />
    );
  }

  return (
    <div
      ref={containerRef}
      className="liquid-silk-canvas-host"
      aria-hidden="true"
    />
  );
};

export default LiquidSilkBackground;
