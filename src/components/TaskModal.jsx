import React, { useState } from 'react';
import { STATUS, PRIORITY } from '../constants';
import { Modal, Input, Select, Btn } from './UI';

export default function TaskModal({ task, projects, users, currentUser, onSave, onClose }) {
  const [form, setForm] = useState(
    task
      ? { ...task }
      : {
          title: '', description: '', projectId: projects[0]?.id || '',
          assigneeId: currentUser.id, status: 'todo', priority: 'medium', dueDate: '',
        }
  );
  const [errors, setErrors] = useState({});

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.projectId)    e.projectId = 'Please select a project';
    return e;
  }

  function submit() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave(form);
  }

  // Only show assignees who belong to the selected project
  const selectedProject  = projects.find(p => p.id === form.projectId);
  const assignableUsers  = selectedProject
    ? users.filter(u => selectedProject.members.includes(u.id))
    : users;

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <Input
        label="Task title" placeholder="What needs to be done?"
        value={form.title} onChange={set('title')} error={errors.title}
      />

      <div style={{ marginBottom: 16 }}>
        <label style={{
          fontSize: 13, fontWeight: 500, color: 'var(--color-text-secondary)',
          display: 'block', marginBottom: 6,
        }}>
          Description
        </label>
        <textarea
          value={form.description}
          onChange={set('description')}
          placeholder="Optional details…"
          rows={3}
          style={{
            width: '100%', boxSizing: 'border-box', padding: '9px 12px',
            borderRadius: 8, border: '0.5px solid var(--color-border-secondary)',
            background: 'var(--color-background-secondary)',
            fontSize: 14, color: 'var(--color-text-primary)',
            resize: 'vertical', outline: 'none',
          }}
        />
      </div>

      <Select label="Project" value={form.projectId} onChange={set('projectId')}>
        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </Select>
      {errors.projectId && (
        <p style={{ margin: '-12px 0 12px', fontSize: 12, color: '#A32D2D' }}>{errors.projectId}</p>
      )}

      <Select label="Assignee" value={form.assigneeId} onChange={set('assigneeId')}>
        {assignableUsers.map(u => (
          <option key={u.id} value={u.id}>{u.name}</option>
        ))}
      </Select>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Select label="Status" value={form.status} onChange={set('status')}>
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </Select>
        <Select label="Priority" value={form.priority} onChange={set('priority')}>
          {Object.entries(PRIORITY).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </Select>
      </div>

      <Input label="Due date" type="date" value={form.dueDate} onChange={set('dueDate')} />

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
        <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit}>{task ? 'Save changes' : 'Create task'}</Btn>
      </div>
    </Modal>
  );
}
