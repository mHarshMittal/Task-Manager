import React, { useState } from 'react';
import { loadDB, saveDB } from '../db';
import { Avatar, Badge, Btn, Modal } from './UI';

export default function TeamView({ user, db, onDBChange }) {
  const [confirmDelete, setConfirmDelete] = useState(null); // user id

  function changeRole(uid_, role) {
    const d = loadDB();
    const u = d.users.find(u => u.id === uid_);
    if (u) u.role = role;
    saveDB(d);
    onDBChange(d);
  }

  function removeUser(uid_) {
    const d = loadDB();
    d.users    = d.users.filter(u => u.id !== uid_);
    // Unassign their tasks; keep tasks but blank assignee
    d.tasks    = d.tasks.map(t =>
      t.assigneeId === uid_ ? { ...t, assigneeId: null } : t
    );
    // Remove from project member lists
    d.projects = d.projects.map(p => ({
      ...p,
      members: p.members.filter(id => id !== uid_),
    }));
    saveDB(d);
    onDBChange(d);
    setConfirmDelete(null);
  }

  return (
    <div>
      <h1 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 500 }}>Team</h1>
      <p style={{ margin: '0 0 24px', fontSize: 14, color: 'var(--color-text-secondary)' }}>
        Manage team members and their roles
      </p>

      <div style={{
        background: 'var(--color-background-primary)',
        border: '0.5px solid var(--color-border-tertiary)',
        borderRadius: 12, overflow: 'hidden',
      }}>
        {/* Table header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 80px 80px 120px 90px',
          gap: 12, padding: '10px 20px',
          borderBottom: '0.5px solid var(--color-border-tertiary)',
          background: 'var(--color-background-secondary)',
        }}>
          {['Member', 'Tasks', 'Projects', 'Role', ''].map(h => (
            <span key={h} style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-secondary)' }}>{h}</span>
          ))}
        </div>

        {/* Rows */}
        {db.users.map((u, i) => {
          const taskCount    = db.tasks.filter(t => t.assigneeId === u.id).length;
          const projectCount = db.projects.filter(p => p.members.includes(u.id)).length;
          const isSelf       = u.id === user.id;

          return (
            <div
              key={u.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 80px 80px 120px 90px',
                gap: 12, padding: '14px 20px', alignItems: 'center',
                borderBottom: i < db.users.length - 1 ? '0.5px solid var(--color-border-tertiary)' : 'none',
              }}
            >
              {/* Identity */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar name={u.name} size={36} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>{u.name}</p>
                    {isSelf && <Badge label="You" color="#185FA5" bg="#E6F1FB" />}
                  </div>
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-secondary)' }}>{u.email}</p>
                </div>
              </div>

              {/* Task count */}
              <div style={{ textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{taskCount}</p>
              </div>

              {/* Project count */}
              <div style={{ textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{projectCount}</p>
              </div>

              {/* Role select */}
              <select
                value={u.role}
                onChange={e => changeRole(u.id, e.target.value)}
                disabled={isSelf}
                style={{
                  padding: '6px 10px', borderRadius: 8,
                  border: '0.5px solid var(--color-border-secondary)',
                  background: 'var(--color-background-secondary)',
                  fontSize: 12, color: 'var(--color-text-primary)', outline: 'none',
                  cursor: isSelf ? 'not-allowed' : 'pointer', opacity: isSelf ? 0.6 : 1,
                }}
              >
                <option value="admin">Admin</option>
                <option value="member">Member</option>
              </select>

              {/* Remove */}
              {!isSelf ? (
                <button
                  onClick={() => setConfirmDelete(u.id)}
                  style={{
                    padding: '6px 10px', borderRadius: 8, fontSize: 12, cursor: 'pointer',
                    border: '0.5px solid #F09595', background: '#FCEBEB', color: '#A32D2D',
                  }}
                >
                  Remove
                </button>
              ) : (
                <span />
              )}
            </div>
          );
        })}
      </div>

      {/* Confirm remove modal */}
      {confirmDelete && (() => {
        const target = db.users.find(u => u.id === confirmDelete);
        return (
          <Modal title={`Remove ${target?.name}?`} onClose={() => setConfirmDelete(null)} width={380}>
            <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--color-text-secondary)' }}>
              This will remove them from all projects. Their tasks will become unassigned.
            </p>
            <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--color-text-secondary)' }}>
              This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Btn variant="secondary" onClick={() => setConfirmDelete(null)}>Cancel</Btn>
              <Btn variant="danger" onClick={() => removeUser(confirmDelete)}>Remove member</Btn>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}
