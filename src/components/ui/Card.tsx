import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, style }) => {
  return (
    <div
      className={`card ${className}`}
      style={{
        backgroundColor: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)',
        padding: 'var(--spacing-lg)',
        border: '1px solid var(--color-border)',
        ...style,
      }}
    >
      {title && (
        <h3
          style={{
            marginBottom: 'var(--spacing-md)',
            fontSize: '1.25rem',
            fontFamily: 'var(--font-family-serif)',
          }}
        >
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};
