import React, { useState } from 'react';

export const Avatar = ({
  src,
  alt = '',
  name = '',
  size = 'md', // 'sm' | 'md' | 'lg' | 'xl'
  status,      // 'online' | 'offline' | 'busy'
  className = '',
  style = {}
}) => {
  const [imgError, setImgError] = useState(false);

  const sizePixels = {
    sm: 32,
    md: 40,
    lg: 52,
    xl: 68
  }[size] || 40;

  const initials = name
    ? name
        .split(' ')
        .map(n => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  const isStockOrEmpty = !src || typeof src !== 'string' || src.trim() === '' || src.includes('unsplash.com') || imgError;

  return (
    <div
      className={`avatar-wrapper ${className}`}
      style={{
        position: 'relative',
        width: `${sizePixels}px`,
        height: `${sizePixels}px`,
        flexShrink: 0,
        ...style
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          overflow: 'hidden',
          background: isStockOrEmpty
            ? 'linear-gradient(135deg, #0284c7 0%, #ea580c 100%)'
            : 'var(--navy-800)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontWeight: 800,
          fontSize: `${Math.round(sizePixels * 0.38)}px`,
          border: '2px solid var(--border-light)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          userSelect: 'none'
        }}
      >
        {!isStockOrEmpty ? (
          <img
            src={src}
            alt={alt || name}
            onError={() => setImgError(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>

      {status && (
        <span
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: `${Math.max(10, sizePixels * 0.25)}px`,
            height: `${Math.max(10, sizePixels * 0.25)}px`,
            borderRadius: '50%',
            border: '2px solid var(--bg-surface)',
            backgroundColor: status === 'online' ? 'var(--color-success)' : status === 'busy' ? 'var(--color-warning)' : 'var(--text-muted)'
          }}
        />
      )}
    </div>
  );
};
