import React, { useState } from 'react';
import { loadDB, saveDB, uid, now } from '../db';
import { isOverdue } from '../constants';
import { Avatar, Badge, Btn, Modal, Input, ProgressBar } from './UI';

export default function ProjectsView({ user, db, onDBChange }) {
  const [showModal,   setShowModal]   = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [deleteId,    setDeleteId]    = useState(null);
  const [form, setForm] = useState({ name: '', description: '', members: [] });
  const [errors, setErrors] = useState({});

  const myProjects = user.role === 'admin'
    ? db.projects
    : db.projects.filter(p => p.members.includes(user.id));

  function openCreate() {
    setEditProject(null);
    setForm({ name: '', description: '', members: [user.id] });
    setErrors({});
    setShowModal(true);
  }

  function openEdit(p) {
    setEditProject(p);
    setForm({ name: p.name, description: p.description, members: [...p.members] });
    setErrors({});
    setShowModal(true);
  }

  function saveProject() {
    if (!form.name.trim()) { setErrors({ name: 'Project name is required' }); return; }
    const d = loadDB();
    const members = form.members.includes(user.id) ? form.members : [...form.members, user.id];

    if (editProject) {
      const idx = d.projects.findIndex(p => p.id === editProject.id);
      d.projects[idx] = { ...editProject, name: form.name.trim(), description: form.description, members };
    } else {
      d.projects.push({ id: uid(), name: form.name.trim(), description: form.description, members, ownerId: user.id, createdAt: now() });
    }
    saveDB(d);
    onDBChange(d);
    setShowModal(false);
  }

  function deleteProject(id) {
    const d = loadDB();
    d.projects = d.projects.filter(p => p.id !== id);
    d.tasks    = d.tasks.filter(t => t.projectId !== id);
    saveDB(d);
    onDBChange(d);
    setDeleteId(null);
  }

  function toggleMember(uid_) {
    setForm(f => ({
      ...f,
      members: f.members.includes(uid_)
        ? f.members.filter(id => id !== uid_)
        : [...f.members, uid_],
    }));
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>Projects</h1>
        {user.role === 'admin' && <Btn onClick={openCreate}>+ New project</Btn>}
      </div>

      {myProjects.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--color-text-secondary)' }}>
          <p style={{ fontSize: 36, margin: '0 0 10px' }}>📂</p>
          <p style={{ margin: 0, fontSize: 14 }}>No projects yet</p>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
        {myProjects.map(p => {
          const pTasks  = db.tasks.filter(t => t.projectId === p.id);
          const done    = pTasks.filter(t => t.status === 'done').length;
          const overdue = pTasks.filter(t => isOverdue(t.dueDate, t.status)).length;
          const pct     = pTasks.length ? Math.round((done / pTasks.length) * 100) : 0;
          const owner   = db.users.find(u => u.id === p.ownerId);
          const canManage = user.role === 'admin' || p.ownerId === user.id;

          return (
            <div key={p.id} style={{
              background: 'var(--color-background-primary)',
              border: '0.5px solid var(--color-border-tertiary)',
              borderRadius: 12, padding: 20,
            }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{p.name}</h2>
                {canManage && (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => openEdit(p)} style={{ padding: '3px 8px', fontSize: 11, border: '0.5px solid var(--color-border-secondary)', borderRadius: 6, background: 'transparent', cursor: 'pointer', color: 'var(--color-text-secondary)' }}>Edit</button>
                    {user.role === 'admin' && (
                      <button onClick={() => setDeleteId(p.id)} style={{ padding: '3px 8px', fontSize: 11, border: '0.5px solid #F09595', borderRadius: 6, background: '#FCEBEB', cursor: 'pointer', color: '#A32D2D' }}>Delete</button>
                    )}
                  </div>
                )}
              </div>

              {p.description && (
                <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  {p.description}
                </p>
              )}

              {/* Stats row */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: 20, fontWeight: 500 }}>{pTasks.length}</p>
                  <p style={{ margin: 0, fontSize: 11, color: 'var(--color-text-secondary)' }}>Tasks</p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: 20, fontWeight: 500 }}>{done}</p>
                  <p style={{ margin: 0, fontSize: 11, color: 'var(--color-text-secondary)' }}>Done</p>
                </div>
                {overdue > 0 && (
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ margin: 0, fontSize: 20, fontWeight: 500, color: '#A32D2D' }}>{overdue}</p>
                    <p style={{ margin: 0, fontSize: 11, color: '#A32D2D' }}>Overdue</p>
                  </div>
                )}
              </div>

              {/* Progress */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Progress</span>
                  <span style={{ fontSize: 12, fontWeight: 500 }}>{pct}%</span>
                </div>
                <ProgressBar pct={pct} />
              </div>

              {/* Member avatars + owner */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex' }}>
                  {p.members.slice(0, 5).map((mid, i) => {
                    const m = db.users.find(u => u.id === mid);
                    return m ? (
                      <div key={mid} style={{ marginLeft: i ? -8 : 0, zIndex: i, border: '2px solid var(--color-background-primary)', borderRadius: '50%' }}>
                        <Avatar name={m.name} size={26} />
                      </div>
                    ) : null;
                  })}
                  {p.members.length > 5 && (
                    <div style={{
                      marginLeft: -8, width: 26, height: 26, borderRadius: '50%',
                      background: 'var(--color-background-secondary)',
                      border: '2px solid var(--color-background-primary)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 10, color: 'var(--color-text-secondary)',
                    }}>
                      +{p.members.length - 5}
                    </div>
                  )}
                </div>
                {owner && (
                  <p style={{ margin: 0, fontSize: 11, color: 'var(--color-text-secondary)' }}>
                    Owner: {owner.name.split(' ')[0]}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit modal */}
      {showModal && (
        <Modal title={editProject ? 'Edit project' : 'New project'} onClose={() => setShowModal(false)}>
          <Input
            label="Project name" placeholder="e.g. Mobile App v2"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            error={errors.name}
          />
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>
              Description
            </label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={2}
              style={{
                width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: 8,
                border: '0.5px solid var(--color-border-secondary)',
                background: 'var(--color-background-secondary)',
                fontSize: 14, color: 'var(--color-text-primary)', resize: 'vertical', outline: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 8 }}>
              Team members
            </label>
            {db.users.map(u => (
              <label key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', cursor: 'pointer', borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
                <input
                  type="checkbox"
                  checked={form.members.includes(u.id)}
                  onChange={() => toggleMember(u.id)}
                  disabled={u.id === user.id}
                />
                <Avatar name={u.name} size={26} />
                <span style={{ fontSize: 13, flex: 1 }}>{u.name}</span>
                <Badge
                  label={u.role}
                  color={u.role === 'admin' ? '#185FA5' : '#5F5E5A'}
                  bg={u.role === 'admin' ? '#E6F1FB' : '#F1EFE8'}
                />
              </label>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={saveProject}>{editProject ? 'Save changes' : 'Create project'}</Btn>
          </div>
        </Modal>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <Modal title="Delete project?" onClose={() => setDeleteId(null)} width={380}>
          <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--color-text-secondary)' }}>
            All tasks inside this project will also be permanently deleted.
          </p>
          <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--color-text-secondary)' }}>
            This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Btn variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Btn>
            <Btn variant="danger" onClick={() => deleteProject(deleteId)}>Delete project</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
