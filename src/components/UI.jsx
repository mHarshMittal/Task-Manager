// ─────────────────────────────────────────────────────────────────────────────
// UI.jsx  –  reusable design-system primitives
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ label, color, bg }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 600, padding: '2px 8px',
      borderRadius: 20, background: bg, color,
      letterSpacing: '0.03em', whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  );
}

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ name, size = 32, color = '#185FA5', bg = '#E6F1FB' }) {
  const initials = (name || '?')
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: bg, color, fontSize: size * 0.38, fontWeight: 600,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, width = 480 }) {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 16,
    }}>
      <div style={{
        background: 'var(--color-background-primary)',
        borderRadius: 16, width: '100%', maxWidth: width,
        maxHeight: '90vh', overflow: 'auto',
        border: '0.5px solid var(--color-border-tertiary)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px 16px',
          borderBottom: '0.5px solid var(--color-border-tertiary)',
        }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 500 }}>{title}</h2>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: 4, borderRadius: 6,
            color: 'var(--color-text-secondary)', fontSize: 20, lineHeight: 1,
          }}>✕</button>
        </div>

        {/* Body */}
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, error, style: s, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          fontSize: 13, fontWeight: 500, color: 'var(--color-text-secondary)',
          display: 'block', marginBottom: 6,
        }}>
          {label}
        </label>
      )}
      <input
        {...props}
        style={{
          width: '100%', boxSizing: 'border-box', padding: '9px 12px',
          borderRadius: 8,
          border: `0.5px solid ${error ? '#E24B4A' : 'var(--color-border-secondary)'}`,
          background: 'var(--color-background-secondary)',
          fontSize: 14, color: 'var(--color-text-primary)', outline: 'none',
          ...s,
        }}
      />
      {error && (
        <p style={{ margin: '4px 0 0', fontSize: 12, color: '#A32D2D' }}>{error}</p>
      )}
    </div>
  );
}

// ── Select ────────────────────────────────────────────────────────────────────
export function Select({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          fontSize: 13, fontWeight: 500, color: 'var(--color-text-secondary)',
          display: 'block', marginBottom: 6,
        }}>
          {label}
        </label>
      )}
      <select
        {...props}
        style={{
          width: '100%', boxSizing: 'border-box', padding: '9px 12px',
          borderRadius: 8, border: '0.5px solid var(--color-border-secondary)',
          background: 'var(--color-background-secondary)',
          fontSize: 14, color: 'var(--color-text-primary)', outline: 'none',
        }}
      >
        {children}
      </select>
    </div>
  );
}

// ── Button ────────────────────────────────────────────────────────────────────
const btnStyles = {
  primary:   { background: '#185FA5', color: '#fff', border: 'none' },
  secondary: {
    background: 'var(--color-background-secondary)',
    color: 'var(--color-text-primary)',
    border: '0.5px solid var(--color-border-secondary)',
  },
  danger:    { background: '#FCEBEB', color: '#A32D2D', border: '0.5px solid #F09595' },
};

export function Btn({ variant = 'primary', children, style: s, ...props }) {
  return (
    <button
      {...props}
      style={{
        padding: '9px 18px', borderRadius: 8,
        fontSize: 14, fontWeight: 500, cursor: 'pointer',
        ...btnStyles[variant], ...s,
      }}
    >
      {children}
    </button>
  );
}

// ── ProgressBar ───────────────────────────────────────────────────────────────
export function ProgressBar({ pct, height = 5 }) {
  return (
    <div style={{ height, background: 'var(--color-background-secondary)', borderRadius: 99 }}>
      <div style={{
        height: '100%', width: `${pct}%`,
        background: '#185FA5', borderRadius: 99,
        transition: 'width 0.4s',
      }} />
    </div>
  );
}
