import React from 'react';

export default function StarRating({ value, onChange, max = 5, size = 20 }) {
  return (
    <div
      className="stars"
      role={onChange ? 'radiogroup' : 'img'}
      aria-label={`Rating: ${value} out of ${max}`}
      style={{ cursor: onChange ? 'pointer' : 'default' }}
    >
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          style={{
            fontSize: size,
            color: i < value ? '#f59e0b' : 'var(--color-border-2)',
            transition: 'color 80ms',
            lineHeight: 1,
          }}
          role={onChange ? 'radio' : undefined}
          aria-checked={onChange ? i < value : undefined}
          aria-label={onChange ? `${i + 1} star${i > 0 ? 's' : ''}` : undefined}
          tabIndex={onChange ? 0 : -1}
          onClick={() => onChange && onChange(i + 1)}
          onKeyDown={(e) => e.key === 'Enter' && onChange && onChange(i + 1)}
        >
          ★
        </span>
      ))}
    </div>
  );
}
