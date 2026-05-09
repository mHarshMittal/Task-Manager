import React, { useState } from 'react';
import { loadDB, saveDB, uid, now } from '../db';
import { STATUS, PRIORITY, isOverdue } from '../constants';
import { Avatar, Badge, Btn, Modal } from './UI';
import TaskModal from './TaskModal';

export default function TasksView({ user, db, onDBChange }) {
  const [showModal, setShowModal]   = useState(false);
  const [editTask,  setEditTask]    = useState(null);
  const [deleteId,  setDeleteId]    = useState(null);
  const [filterStatus,  setFilterStatus]  = useState('all');
  const [filterProject, setFilterProject] = useState('all');
  const [search, setSearch] = useState('');

  // Admins see everything; members only see their assigned tasks
  const myProjects = db.projects.filter(p => p.members.includes(user.id));
  const baseTasks  = user.role === 'admin'
    ? db.tasks
    : db.tasks.filter(t => t.assigneeId === user.id);

  const filtered = baseTasks.filter(t => {
    if (filterStatus  !== 'all' && t.status    !== filterStatus)  return false;
    if (filterProject !== 'all' && t.projectId !== filterProject) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // ── CRUD ──────────────────────────────────────────────────────────────────
  function saveTask(form) {
    const d = loadDB();
    if (editTask) {
      const idx = d.tasks.findIndex(t => t.id === editTask.id);
      d.tasks[idx] = { ...editTask, ...form };
    } else {
      d.tasks.push({ id: uid(), ...form, createdBy: user.id, createdAt: now() });
    }
    saveDB(d);
    onDBChange(d);
    setShowModal(false);
    setEditTask(null);
  }

  function deleteTask(id) {
    const d = loadDB();
    d.tasks = d.tasks.filter(t => t.id !== id);
    saveDB(d);
    onDBChange(d);
    setDeleteId(null);
  }

  function updateStatus(taskId, status) {
    const d = loadDB();
    const t = d.tasks.find(t => t.id === taskId);
    if (t) t.status = status;
    saveDB(d);
    onDBChange(d);
  }

  // Can the current user edit this task?
  const canEdit   = t => user.role === 'admin' || t.createdBy === user.id || t.assigneeId === user.id;
  const canDelete = () => user.role === 'admin';

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>
          {user.role === 'admin' ? 'All Tasks' : 'My Tasks'}
        </h1>
        <Btn onClick={() => { setEditTask(null); setShowModal(true); }}>+ New task</Btn>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          placeholder="Search tasks…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            flex: '1 1 200px', padding: '8px 12px', borderRadius: 8,
            border: '0.5px solid var(--color-border-secondary)',
            background: 'var(--color-background-secondary)',
            fontSize: 13, color: 'var(--color-text-primary)', outline: 'none',
          }}
        />
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          style={{
            padding: '8px 12px', borderRadius: 8,
            border: '0.5px solid var(--color-border-secondary)',
            background: 'var(--color-background-secondary)',
            fontSize: 13, color: 'var(--color-text-primary)', outline: 'none',
          }}
        >
          <option value="all">All statuses</option>
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <select
          value={filterProject}
          onChange={e => setFilterProject(e.target.value)}
          style={{
            padding: '8px 12px', borderRadius: 8,
            border: '0.5px solid var(--color-border-secondary)',
            background: 'var(--color-background-secondary)',
            fontSize: 13, color: 'var(--color-text-primary)', outline: 'none',
          }}
        >
          <option value="all">All projects</option>
          {myProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--color-text-secondary)' }}>
          <p style={{ fontSize: 36, margin: '0 0 10px' }}>📭</p>
          <p style={{ margin: 0, fontSize: 14 }}>No tasks found</p>
        </div>
      )}

      {/* Task list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map(task => {
          const st       = STATUS[task.status];
          const pr       = PRIORITY[task.priority];
          const assignee = db.users.find(u => u.id === task.assigneeId);
          const project  = db.projects.find(p => p.id === task.projectId);
          const over     = isOverdue(task.dueDate, task.status);

          return (
            <div
              key={task.id}
              style={{
                background: 'var(--color-background-primary)',
                border: `0.5px solid ${over ? '#F09595' : 'var(--color-border-tertiary)'}`,
                borderRadius: 10, padding: '13px 16px',
                display: 'flex', alignItems: 'center', gap: 12,
              }}
            >
              {/* Inline status select */}
              <select
                value={task.status}
                onChange={e => updateStatus(task.id, e.target.value)}
                style={{
                  padding: '4px 8px', borderRadius: 20,
                  border: `0.5px solid ${st.color}`,
                  background: st.bg, fontSize: 11, fontWeight: 600,
                  color: st.color, cursor: 'pointer', outline: 'none',
                  flexShrink: 0,
                }}
              >
                {Object.entries(STATUS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>

              {/* Title + meta */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  margin: 0, fontSize: 14, fontWeight: 500,
                  textDecoration: task.status === 'done' ? 'line-through' : 'none',
                  color: task.status === 'done' ? 'var(--color-text-secondary)' : 'var(--color-text-primary)',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {task.title}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                    📁 {project?.name}
                  </span>
                  {task.dueDate && (
                    <span style={{ fontSize: 11, color: over ? '#A32D2D' : 'var(--color-text-secondary)' }}>
                      {over ? '⚠ Overdue · ' : ''}Due {task.dueDate}
                    </span>
                  )}
                  <Badge label={pr.label} color={pr.color} bg={pr.bg} />
                </div>
              </div>

              {/* Assignee avatar */}
              {assignee && <Avatar name={assignee.name} size={28} />}

              {/* Actions */}
              {canEdit(task) && (
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button
                    onClick={() => { setEditTask(task); setShowModal(true); }}
                    style={{
                      padding: '5px 10px', borderRadius: 6, fontSize: 12, cursor: 'pointer',
                      border: '0.5px solid var(--color-border-secondary)', background: 'transparent',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    Edit
                  </button>
                  {canDelete() && (
                    <button
                      onClick={() => setDeleteId(task.id)}
                      style={{
                        padding: '5px 10px', borderRadius: 6, fontSize: 12, cursor: 'pointer',
                        border: '0.5px solid #F09595', background: '#FCEBEB', color: '#A32D2D',
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Task create / edit modal */}
      {showModal && (
        <TaskModal
          task={editTask}
          projects={myProjects}
          users={db.users}
          currentUser={user}
          onSave={saveTask}
          onClose={() => { setShowModal(false); setEditTask(null); }}
        />
      )}

      {/* Delete confirmation modal */}
      {deleteId && (
        <Modal title="Delete task?" onClose={() => setDeleteId(null)} width={380}>
          <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--color-text-secondary)' }}>
            This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Btn variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Btn>
            <Btn variant="danger" onClick={() => deleteTask(deleteId)}>Delete task</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
