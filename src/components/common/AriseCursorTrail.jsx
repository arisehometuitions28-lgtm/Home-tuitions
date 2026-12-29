import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

const TRAIL_COLORS_LIGHT = ['#5C4033', '#8B5CF6', '#6F4E37', '#9CA3AF'];
const TRAIL_COLORS_DARK = ['#DDD6FE', '#E5E7EB', '#C4B5FD', '#A88B73'];

/**
 * Subtle, low-density 60fps Canvas Word-Trail Cursor Animation rendering "arise".
 * Spaced cleanly (~90px + 110ms cooldown, max 8 words) so motion stays calm and readable.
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
    let lastSpawnAt = 0;
    let colorIdx = 0;
    let rafId = null;

    const spawnWord = (x, y) => {
      const palette = isDarkRef.current ? TRAIL_COLORS_DARK : TRAIL_COLORS_LIGHT;
      const color = palette[colorIdx % palette.length];
      colorIdx += 1;

      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.45 - Math.random() * 0.25,
        rotation: (Math.random() - 0.5) * 0.14,
        scale: 0.9 + Math.random() * 0.14,
        life: 0,
        maxLife: 32,
        color
      });

      if (particles.length > 8) {
        particles.shift();
      }
    };

    const handleMove = (x, y) => {
      const now = performance.now();
      const dx = x - lastX;
      const dy = y - lastY;
      // Reduced flow: ~90px minimum travel and 110ms minimum gap between words
      if (dx * dx + dy * dy >= 8100 && now - lastSpawnAt >= 110) {
        lastX = x;
        lastY = y;
        lastSpawnAt = now;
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
      const now = performance.now();
      if (t && now - lastSpawnAt >= 160) {
        lastX = t.clientX;
        lastY = t.clientY;
        lastSpawnAt = now;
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
        const opacity = Math.max(0, 0.72 * (1 - progress * progress));
        const fontSize = Math.round(12 * p.scale * (1 - progress * 0.15));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = opacity;
        ctx.font = `700 ${fontSize}px "Bricolage Grotesque", "Outfit", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 4;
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
