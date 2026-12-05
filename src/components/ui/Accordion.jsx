import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const Accordion = ({
  items = [],
  allowMultiple = false,
  defaultOpenIndex = null,
  className = '',
  style = {}
}) => {
  const [openIndices, setOpenIndices] = useState(
    defaultOpenIndex !== null ? [defaultOpenIndex] : []
  );

  const toggleIndex = (index) => {
    if (allowMultiple) {
      setOpenIndices(prev =>
        prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
      );
    } else {
      setOpenIndices(prev =>
        prev.includes(index) ? [] : [index]
      );
    }
  };

  return (
    <div className={`accordion-container ${className}`} style={{ display: 'flex', flexDirection: 'column', gap: '12px', ...style }}>
      {items.map((item, index) => {
        const isOpen = openIndices.includes(index);
        return (
          <div
            key={index}
            className="glass-panel"
            style={{
              overflow: 'hidden',
              borderColor: isOpen ? 'var(--border-highlight)' : 'var(--border-subtle)',
              transition: 'border-color 0.2s ease'
            }}
          >
            <button
              type="button"
              onClick={() => toggleIndex(index)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 22px',
                background: 'none',
                border: 'none',
                color: 'var(--text-main)',
                fontSize: '1rem',
                fontWeight: 700,
                textAlign: 'left',
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)'
              }}
              aria-expanded={isOpen}
            >
              <span style={{ paddingRight: '16px' }}>{item.q || item.title}</span>
              <div
                style={{
                  transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                  color: isOpen ? 'var(--accent)' : 'var(--text-muted)',
                  flexShrink: 0
                }}
              >
                <ChevronDown size={20} />
              </div>
            </button>

            {isOpen && (
              <div
                style={{
                  padding: '0 22px 20px',
                  color: 'var(--text-secondary)',
                  fontSize: '0.925rem',
                  lineHeight: 1.65,
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '14px',
                  animation: 'fadeIn 0.2s ease-out'
                }}
              >
                {item.a || item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
