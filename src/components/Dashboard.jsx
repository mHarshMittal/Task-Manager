import React from 'react';
import { STATUS, isOverdue } from '../constants';
import { Badge, ProgressBar } from './UI';

export default function Dashboard({ user, db }) {
  const myTasks  = db.tasks.filter(t => t.assigneeId === user.id);
  const allTasks = user.role === 'admin' ? db.tasks : myTasks;
  const overdue  = allTasks.filter(t => isOverdue(t.dueDate, t.status));
  const byStatus = s => allTasks.filter(t => t.status === s).length;

  const myProjects = db.projects.filter(p => p.members.includes(user.id));

  const statCards = [
    { label: 'Total tasks',  value: allTasks.length,       bg: '#E6F1FB', color: '#0C447C' },
    { label: 'In progress',  value: byStatus('in_progress'), bg: '#FAEEDA', color: '#633806' },
    { label: 'Completed',    value: byStatus('done'),       bg: '#EAF3DE', color: '#27500A' },
    {
      label: 'Overdue',
      value: overdue.length,
      bg:    overdue.length ? '#FCEBEB' : '#F1EFE8',
      color: overdue.length ? '#791F1F' : '#444441',
    },
  ];

  const recentTasks = [...allTasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  return (
    <div>
      <h1 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 500 }}>
        Good day, {user.name.split(' ')[0]} 👋
      </h1>
      <p style={{ margin: '0 0 28px', fontSize: 14, color: 'var(--color-text-secondary)' }}>
        Here's what's happening across {user.role === 'admin' ? 'all' : 'your'} tasks
      </p>

      {/* Stat cards */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 12, marginBottom: 28,
      }}>
        {statCards.map(s => (
          <div key={s.label} style={{ background: s.bg, borderRadius: 12, padding: '16px 18px' }}>
            <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 500, color: s.color, opacity: 0.75 }}>
              {s.label}
            </p>
            <p style={{ margin: 0, fontSize: 30, fontWeight: 500, color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Lower grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Recent tasks */}
        <div style={{
          background: 'var(--color-background-primary)',
          border: '0.5px solid var(--color-border-tertiary)',
          borderRadius: 12, padding: 20,
        }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500, color: 'var(--color-text-secondary)' }}>
            Recent tasks
          </h3>
          {recentTasks.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>No tasks yet</p>
          )}
          {recentTasks.map((task, i) => {
            const st   = STATUS[task.status];
            const over = isOverdue(task.dueDate, task.status);
            return (
              <div
                key={task.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 0',
                  borderBottom: i < recentTasks.length - 1
                    ? '0.5px solid var(--color-border-tertiary)' : 'none',
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    margin: 0, fontSize: 13, fontWeight: 500,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {task.title}
                  </p>
                  {over && (
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#A32D2D' }}>⚠ Overdue</p>
                  )}
                </div>
                <Badge label={st.label} color={st.color} bg={st.bg} />
              </div>
            );
          })}
        </div>

        {/* Project progress */}
        <div style={{
          background: 'var(--color-background-primary)',
          border: '0.5px solid var(--color-border-tertiary)',
          borderRadius: 12, padding: 20,
        }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500, color: 'var(--color-text-secondary)' }}>
            My projects
          </h3>
          {myProjects.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>No projects assigned</p>
          )}
          {myProjects.map(p => {
            const pTasks = db.tasks.filter(t => t.projectId === p.id);
            const done   = pTasks.filter(t => t.status === 'done').length;
            const pct    = pTasks.length ? Math.round((done / pTasks.length) * 100) : 0;
            return (
              <div key={p.id} style={{ marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{p.name}</p>
                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{pct}%</span>
                </div>
                <ProgressBar pct={pct} />
                <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--color-text-secondary)' }}>
                  {done}/{pTasks.length} tasks complete
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
