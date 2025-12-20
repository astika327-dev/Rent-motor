import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  className = '',
  style,
  ...props
}) => {
  return (
    <div style={{ marginBottom: 'var(--spacing-md)', width: '100%' }}>
      {label && (
        <label
          style={{
            display: 'block',
            marginBottom: 'var(--spacing-xs)',
            fontWeight: 500,
            fontSize: '0.9rem',
            color: 'var(--color-text-main)',
          }}
        >
          {label}
        </label>
      )}
      <input
        className={className}
        style={{
          width: '100%',
          padding: 'var(--spacing-sm) var(--spacing-md)',
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${error ? 'var(--color-accent)' : 'var(--color-border)'}`,
          backgroundColor: 'var(--color-surface)',
          fontSize: '1rem',
          outline: 'none',
          ...style,
        }}
        {...props}
      />
      {error && (
        <span style={{ color: 'var(--color-accent)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>
          {error}
        </span>
      )}
    </div>
  );
};
