import React from 'react';
import { Avatar } from './UI';

const NAV = [
  { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
  { id: 'projects',  icon: '📁', label: 'Projects'  },
  { id: 'tasks',     icon: '✅', label: 'My Tasks'  },
];
const ADMIN_NAV = { id: 'team', icon: '👥', label: 'Team' };

export default function Sidebar({ user, activeView, onNav, onLogout }) {
  const items = user.role === 'admin' ? [...NAV, ADMIN_NAV] : NAV;

  return (
    <aside style={{
      width: 220, background: 'var(--color-background-primary)',
      borderRight: '0.5px solid var(--color-border-tertiary)',
      display: 'flex', flexDirection: 'column', flexShrink: 0,
      height: '100vh', position: 'sticky', top: 0,
    }}>
      {/* Brand */}
      <div style={{ padding: '20px 16px 14px', borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, background: '#185FA5', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
          }}>📋</div>
          <span style={{ fontWeight: 500, fontSize: 15 }}>TaskFlow</span>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '12px 8px' }}>
        {items.map(item => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                fontSize: 14, fontWeight: active ? 500 : 400,
                background: active ? '#E6F1FB' : 'transparent',
                color: active ? '#185FA5' : 'var(--color-text-secondary)',
                transition: 'all 0.15s', marginBottom: 2, textAlign: 'left',
              }}
            >
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* User footer */}
      <div style={{ padding: 12, borderTop: '0.5px solid var(--color-border-tertiary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', marginBottom: 8 }}>
          <Avatar name={user.name} size={30} />
          <div style={{ overflow: 'hidden' }}>
            <p style={{
              margin: 0, fontSize: 13, fontWeight: 500,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {user.name}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: 'var(--color-text-secondary)' }}>
              {user.role === 'admin' ? 'Admin' : 'Member'}
            </p>
          </div>
        </div>
        <button
          onClick={onLogout}
          style={{
            width: '100%', padding: '8px 10px', borderRadius: 8,
            border: '0.5px solid var(--color-border-secondary)',
            background: 'transparent', cursor: 'pointer',
            fontSize: 13, color: 'var(--color-text-secondary)',
          }}
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
