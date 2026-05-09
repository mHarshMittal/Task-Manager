// ─────────────────────────────────────────────────────────────────────────────
// db.js  –  localStorage-backed pseudo-database
// In a real project replace this with REST API calls to your backend.
// ─────────────────────────────────────────────────────────────────────────────

export const DB_KEY = 'ttm_db';

export const uid = () => Math.random().toString(36).slice(2, 10);
export const now = () => new Date().toISOString();

function futureDate(days) {
  return new Date(Date.now() + days * 86400000).toISOString().split('T')[0];
}
function pastDate(days) {
  return new Date(Date.now() - days * 86400000).toISOString().split('T')[0];
}

export function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}

  // ── Seed data ──────────────────────────────────────────────────────────────
  const adminId  = uid();
  const memberId = uid();
  const proj1    = uid();
  const proj2    = uid();
  const t1 = uid(), t2 = uid(), t3 = uid(), t4 = uid(), t5 = uid();

  const db = {
    users: [
      {
        id: adminId, name: 'Alex Rivera', email: 'admin@demo.com',
        password: 'admin123', role: 'admin', avatar: 'AR', createdAt: now(),
      },
      {
        id: memberId, name: 'Sam Chen', email: 'member@demo.com',
        password: 'member123', role: 'member', avatar: 'SC', createdAt: now(),
      },
    ],
    projects: [
      {
        id: proj1, name: 'Website Redesign',
        description: 'Full redesign of the company website with modern UX',
        ownerId: adminId, members: [adminId, memberId], createdAt: now(),
      },
      {
        id: proj2, name: 'Mobile App v2',
        description: 'Second major version of the cross-platform mobile app',
        ownerId: adminId, members: [adminId], createdAt: now(),
      },
    ],
    tasks: [
      {
        id: t1, title: 'Design new homepage mockup',
        description: 'Create high-fidelity Figma mockups for the homepage hero section',
        projectId: proj1, assigneeId: memberId, status: 'in_progress',
        priority: 'high', dueDate: pastDate(1), createdBy: adminId, createdAt: now(),
      },
      {
        id: t2, title: 'Set up CI/CD pipeline',
        description: 'Configure GitHub Actions for automated testing and deployment',
        projectId: proj1, assigneeId: adminId, status: 'done',
        priority: 'medium', dueDate: futureDate(3), createdBy: adminId, createdAt: now(),
      },
      {
        id: t3, title: 'Write API documentation',
        description: 'Document all REST endpoints using OpenAPI 3.0 spec',
        projectId: proj1, assigneeId: memberId, status: 'todo',
        priority: 'low', dueDate: futureDate(7), createdBy: adminId, createdAt: now(),
      },
      {
        id: t4, title: 'User authentication flow',
        description: 'Implement OAuth2 login with Google and GitHub providers',
        projectId: proj2, assigneeId: adminId, status: 'in_progress',
        priority: 'high', dueDate: futureDate(2), createdBy: adminId, createdAt: now(),
      },
      {
        id: t5, title: 'Performance audit',
        description: 'Run Lighthouse audit and fix Core Web Vitals issues',
        projectId: proj2, assigneeId: adminId, status: 'todo',
        priority: 'medium', dueDate: pastDate(2), createdBy: adminId, createdAt: now(),
      },
    ],
    currentUser: null,
  };

  saveDB(db);
  return db;
}

export function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function resetDB() {
  localStorage.removeItem(DB_KEY);
  return loadDB();
}
