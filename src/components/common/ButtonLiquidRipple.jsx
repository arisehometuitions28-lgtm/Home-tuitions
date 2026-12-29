import React, { useEffect } from 'react';

/**
 * Global Liquid Water-Ripple effect for all clickable buttons across desktop & mobile.
 * Spawns a circular expanding water wave directly from the exact (clientX, clientY) click coordinates.
 */
export const ButtonLiquidRipple = () => {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const handlePointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      const btn = target.closest('button, .btn, .btn-liquid-fill, [role="button"], a.btn');
      if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
      if (btn.dataset.noRipple === 'true') return;

      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const hasCoords = typeof e.clientX === 'number' && typeof e.clientY === 'number' && (e.clientX !== 0 || e.clientY !== 0);
      const x = hasCoords ? e.clientX - rect.left : rect.width / 2;
      const y = hasCoords ? e.clientY - rect.top : rect.height / 2;

      const maxDx = Math.max(x, rect.width - x);
      const maxDy = Math.max(y, rect.height - y);
      const diameter = Math.ceil(Math.hypot(maxDx, maxDy) * 2.1);

      const computed = window.getComputedStyle(btn);
      const prevPosition = btn.style.position;
      const prevOverflow = btn.style.overflow;
      const changedPosition = computed.position === 'static';
      const changedOverflow = computed.overflow !== 'hidden';

      if (changedPosition) btn.style.position = 'relative';
      if (changedOverflow) btn.style.overflow = 'hidden';

      const ripple = document.createElement('span');
      ripple.className = 'arise-liquid-ripple';
      ripple.setAttribute('aria-hidden', 'true');
      ripple.style.width = `${diameter}px`;
      ripple.style.height = `${diameter}px`;
      ripple.style.left = `${x - diameter / 2}px`;
      ripple.style.top = `${y - diameter / 2}px`;

      btn.appendChild(ripple);

      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        ripple.remove();
        if (!btn.querySelector('.arise-liquid-ripple')) {
          if (changedPosition) btn.style.position = prevPosition;
          if (changedOverflow) btn.style.overflow = prevOverflow;
        }
      };

      ripple.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 850);
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return null;
};
