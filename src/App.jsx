import React, { useState, useCallback } from 'react';
import { loadDB, saveDB } from './db';
import AuthPage     from './components/AuthPage';
import Sidebar      from './components/Sidebar';
import Dashboard    from './components/Dashboard';
import TasksView    from './components/TasksView';
import ProjectsView from './components/ProjectsView';
import TeamView     from './components/TeamView';

export default function App() {
  const [db, setDb] = useState(() => loadDB());
  const [currentUser, setCurrentUser] = useState(() => {
    const d = loadDB();
    return d.currentUser ? d.users.find(u => u.id === d.currentUser) || null : null;
  });
  const [view, setView] = useState('dashboard');

  const handleDBChange = useCallback(newDb => setDb({ ...newDb }), []);

  function login(user) {
    setCurrentUser(user);
    setView('dashboard');
    setDb(loadDB());
  }

  function logout() {
    const d = loadDB();
    d.currentUser = null;
    saveDB(d);
    setCurrentUser(null);
  }

  if (!currentUser) return <AuthPage onLogin={login} />;

  const views = {
    dashboard: <Dashboard    user={currentUser} db={db} />,
    projects:  <ProjectsView user={currentUser} db={db} onDBChange={handleDBChange} />,
    tasks:     <TasksView    user={currentUser} db={db} onDBChange={handleDBChange} />,
    team:      currentUser.role === 'admin'
                 ? <TeamView user={currentUser} db={db} onDBChange={handleDBChange} />
                 : <Dashboard user={currentUser} db={db} />,
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-background-tertiary)' }}>
      <Sidebar
        user={currentUser}
        activeView={view}
        onNav={setView}
        onLogout={logout}
      />
      <main style={{
        flex: 1, padding: '32px 36px', overflowY: 'auto',
        maxWidth: 960, minHeight: '100vh',
      }}>
        {views[view] || views.dashboard}
      </main>
    </div>
  );
}
