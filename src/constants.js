// ─────────────────────────────────────────────────────────────────────────────
// constants.js  –  shared enums and colour mappings
// ─────────────────────────────────────────────────────────────────────────────

export const STATUS = {
  todo:        { label: 'To Do',       color: '#5F5E5A', bg: '#F1EFE8' },
  in_progress: { label: 'In Progress', color: '#185FA5', bg: '#E6F1FB' },
  review:      { label: 'In Review',   color: '#854F0B', bg: '#FAEEDA' },
  done:        { label: 'Done',        color: '#3B6D11', bg: '#EAF3DE' },
};

export const PRIORITY = {
  low:    { label: 'Low',    color: '#3B6D11', bg: '#EAF3DE' },
  medium: { label: 'Medium', color: '#854F0B', bg: '#FAEEDA' },
  high:   { label: 'High',   color: '#A32D2D', bg: '#FCEBEB' },
};

export const ROLE_COLORS = {
  admin:  { color: '#185FA5', bg: '#E6F1FB' },
  member: { color: '#5F5E5A', bg: '#F1EFE8' },
};

/** Returns true when a task is past its due date and not yet done. */
export function isOverdue(dueDate, status) {
  return (
    status !== 'done' &&
    !!dueDate &&
    new Date(dueDate) < new Date(new Date().toDateString())
  );
}
