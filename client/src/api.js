const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) { localStorage.removeItem('token'); localStorage.removeItem('user'); }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No deadline');
export const toInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
export const isOverdue = (d, status) => d && status !== 'Done' && new Date(d) < new Date(new Date().toDateString());
