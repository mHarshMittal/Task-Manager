import React, { useState } from 'react';
import { loadDB, saveDB, uid, now } from '../db';
import { Input, Select, Btn } from './UI';

export default function AuthPage({ onLogin }) {
  const [mode, setMode]   = useState('login');
  const [form, setForm]   = useState({ name: '', email: '', password: '', role: 'member' });
  const [errors, setErrors] = useState({});
  const [serverErr, setServerErr] = useState('');

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  function validate() {
    const e = {};
    if (!form.email.trim())              e.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.password)                  e.password = 'Password is required';
    else if (form.password.length < 6)   e.password = 'Minimum 6 characters';
    if (mode === 'signup' && !form.name.trim()) e.name = 'Full name is required';
    return e;
  }

  function submit() {
    const e = validate();
    setErrors(e);
    setServerErr('');
    if (Object.keys(e).length) return;

    const db = loadDB();

    if (mode === 'login') {
      const user = db.users.find(
        u => u.email === form.email && u.password === form.password
      );
      if (!user) { setServerErr('Invalid email or password'); return; }
      db.currentUser = user.id;
      saveDB(db);
      onLogin(user);
    } else {
      if (db.users.find(u => u.email === form.email)) {
        setServerErr('An account with this email already exists');
        return;
      }
      const initials = form.name.trim().split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
      const user = {
        id: uid(), name: form.name.trim(), email: form.email,
        password: form.password, role: form.role,
        avatar: initials, createdAt: now(),
      };
      db.users.push(user);
      db.currentUser = user.id;
      saveDB(db);
      onLogin(user);
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter') submit();
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--color-background-tertiary)', padding: 16,
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 52, height: 52, background: '#185FA5', borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: 24,
          }}>📋</div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 500 }}>TaskFlow</h1>
          <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--color-text-secondary)' }}>
            Team task management, simplified
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--color-background-primary)', borderRadius: 16, padding: 28,
          border: '0.5px solid var(--color-border-tertiary)',
        }}>
          {/* Tab toggle */}
          <div style={{
            display: 'flex', gap: 4, marginBottom: 24,
            background: 'var(--color-background-secondary)',
            borderRadius: 10, padding: 4,
          }}>
            {['login', 'signup'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setErrors({}); setServerErr(''); }}
                style={{
                  flex: 1, padding: '8px 0', border: 'none', borderRadius: 7,
                  fontSize: 14, fontWeight: 500, cursor: 'pointer',
                  background: mode === m ? 'var(--color-background-primary)' : 'transparent',
                  color: mode === m ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  transition: 'all 0.15s',
                }}
              >
                {m === 'login' ? 'Sign in' : 'Sign up'}
              </button>
            ))}
          </div>

          {/* Fields */}
          {mode === 'signup' && (
            <Input
              label="Full name" placeholder="Jane Doe"
              value={form.name} onChange={set('name')} onKeyDown={handleKey}
              error={errors.name}
            />
          )}
          <Input
            label="Email" type="email" placeholder="you@company.com"
            value={form.email} onChange={set('email')} onKeyDown={handleKey}
            error={errors.email}
          />
          <Input
            label="Password" type="password" placeholder="••••••••"
            value={form.password} onChange={set('password')} onKeyDown={handleKey}
            error={errors.password}
          />
          {mode === 'signup' && (
            <Select label="Role" value={form.role} onChange={set('role')}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </Select>
          )}

          {/* Server error */}
          {serverErr && (
            <p style={{
              margin: '0 0 14px', fontSize: 13, color: '#A32D2D',
              background: '#FCEBEB', padding: '9px 12px', borderRadius: 8,
            }}>
              {serverErr}
            </p>
          )}

          <Btn onClick={submit} style={{ width: '100%', padding: '11px 18px', marginTop: 4 }}>
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </Btn>

          {/* Demo credentials hint */}
          {mode === 'login' && (
            <p style={{
              margin: '16px 0 0', fontSize: 12,
              color: 'var(--color-text-secondary)', textAlign: 'center', lineHeight: 1.6,
            }}>
              Demo — Admin: <strong>admin@demo.com</strong> / admin123<br />
              Member: <strong>member@demo.com</strong> / member123
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
