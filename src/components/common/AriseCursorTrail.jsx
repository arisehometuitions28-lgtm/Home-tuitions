import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

const TRAIL_COLORS_LIGHT = ['#0047AB', '#2563EB', '#65A30D', '#84CC16', '#05070B'];
const TRAIL_COLORS_DARK = ['#A3E635', '#BEF264', '#3B82F6', '#60A5FA', '#F8FAFC'];

/**
 * 60fps Canvas Word-Trail Cursor Animation rendering "arise" along mouse/touch movement.
 * Pointer-events are completely transparent so UI interactions are never blocked.
 */
export const AriseCursorTrail = ({ word = 'arise' }) => {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    let lastX = -999;
    let lastY = -999;
    let colorIdx = 0;
    let rafId = null;

    const spawnWord = (x, y) => {
      const palette = isDarkRef.current ? TRAIL_COLORS_DARK : TRAIL_COLORS_LIGHT;
      const color = palette[colorIdx % palette.length];
      colorIdx += 1;

      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.75 - Math.random() * 0.45,
        rotation: (Math.random() - 0.5) * 0.24,
        scale: 0.92 + Math.random() * 0.24,
        alpha: 0.95,
        life: 0,
        maxLife: 46,
        color
      });

      if (particles.length > 26) {
        particles.shift();
      }
    };

    const handleMove = (x, y) => {
      const dx = x - lastX;
      const dy = y - lastY;
      if (dx * dx + dy * dy >= 1156) { // ~34px spacing for crisp readable trail
        lastX = x;
        lastY = y;
        spawnWord(x, y);
      }
    };

    const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      const t = e.touches && e.touches[0];
      if (t) handleMove(t.clientX, t.clientY);
    };
    const onTouchStart = (e) => {
      const t = e.touches && e.touches[0];
      if (t) {
        lastX = t.clientX;
        lastY = t.clientY;
        spawnWord(t.clientX, t.clientY);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        p.x += p.vx;
        p.y += p.vy;
        const opacity = Math.max(0, 1 - progress * progress);
        const fontSize = Math.round(14 * p.scale * (1 - progress * 0.18));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = opacity;
        ctx.font = `800 ${fontSize}px "Bricolage Grotesque", "Outfit", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = p.color;
        ctx.fillText(word, 0, 0);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchstart', onTouchStart);
    };
  }, [word]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9999
      }}
    />
  );
};
