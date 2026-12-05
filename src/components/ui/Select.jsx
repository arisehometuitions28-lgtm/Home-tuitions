import React, { useId } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';

export const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  error,
  helperText,
  required = false,
  disabled = false,
  id,
  className = '',
  ...props
}) => {
  const reactId = useId();
  const selectId = id || (name ? `${name}-${reactId}` : `select-${reactId}`);
  const selectName = name || selectId;

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label htmlFor={selectId} className="form-label">
          <span>
            {label} {required && <span style={{ color: 'var(--color-error)' }}>*</span>}
          </span>
        </label>
      )}

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <select
          id={selectId}
          name={selectName}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`form-select ${error ? 'error' : ''}`}
          style={{ appearance: 'none', paddingRight: '36px' }}
          aria-invalid={!!error}
          {...props}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((opt) => {
            const val = typeof opt === 'object' ? opt.value : opt;
            const lbl = typeof opt === 'object' ? opt.label : opt;
            return (
              <option key={val} value={val}>
                {lbl}
              </option>
            );
          })}
        </select>

        <div style={{
          position: 'absolute',
          right: '12px',
          color: 'var(--text-muted)',
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center'
        }}>
          <ChevronDown size={16} />
        </div>
      </div>

      {error && (
        <div className="form-error" role="alert">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {!error && helperText && (
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          {helperText}
        </div>
      )}
    </div>
  );
};
