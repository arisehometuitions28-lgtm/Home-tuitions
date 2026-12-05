import React, { useId } from 'react';
import { Check } from 'lucide-react';

export const Checkbox = ({
  label,
  checked,
  onChange,
  name,
  id,
  disabled = false,
  error,
  className = '',
  style = {}
}) => {
  const reactId = useId();
  const checkboxId = id || (name ? `${name}-${reactId}` : `chk-${reactId}`);
  const checkboxName = name || checkboxId;

  return (
    <div className={`checkbox-group ${className}`} style={{ display: 'flex', flexDirection: 'column', ...style }}>
      <label
        htmlFor={checkboxId}
        style={{
          display: 'inline-flex',
          alignItems: 'flex-start',
          gap: '10px',
          cursor: disabled ? 'not-allowed' : 'pointer',
          userSelect: 'none',
          fontSize: '0.875rem',
          color: 'var(--text-main)',
          lineHeight: 1.4
        }}
      >
        <div style={{ position: 'relative', marginTop: '2px' }}>
          <input
            type="checkbox"
            id={checkboxId}
            name={checkboxName}
            checked={checked}
            onChange={onChange}
            disabled={disabled}
            style={{
              position: 'absolute',
              opacity: 0,
              width: '18px',
              height: '18px',
              margin: 0,
              cursor: disabled ? 'not-allowed' : 'pointer'
            }}
          />
          <div
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '4px',
              border: `1.5px solid ${error ? 'var(--color-error)' : checked ? 'var(--primary)' : 'var(--border-light)'}`,
              backgroundColor: checked ? 'var(--primary)' : 'var(--bg-input)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease'
            }}
          >
            {checked && <Check size={13} color="#ffffff" strokeWidth={3} />}
          </div>
        </div>

        <span>{label}</span>
      </label>

      {error && (
        <span style={{ fontSize: '0.78rem', color: 'var(--color-error)', marginTop: '4px', marginLeft: '28px' }}>
          {error}
        </span>
      )}
    </div>
  );
};
