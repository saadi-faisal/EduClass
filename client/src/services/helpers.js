export function formatDate(date) {
  return new Date(date).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function formatDay(date) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Example: percentage(16, 20) -> 80
export function percentage(marks, total) {
  if (marks === null || marks === undefined || !total) return 0;
  return Math.round((marks / total) * 100);
}

// Returns a number 0-5 so each class gets its own banner colour
export function colorFor(text = '') {
  return [...text].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 6;
}

// Fixed text for each status badge
export const statusLabels = { pending: 'Pending', submitted: 'Submitted', graded: 'Graded', active: 'Active' };
