// Backend base URL. Your server runs on PORT 7000 by default.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Must match app.use("/api/task", taskRoute) in server/index.js.
// If you change it to "/api/tasks" there, change this one line too.
const TASKS = '/task';

export const getToken = () => localStorage.getItem('token');
export const setToken = (t) => localStorage.setItem('token', t);
export const clearToken = () => localStorage.removeItem('token');

// These messages come from server/middleware/auth.js and mean the session is no longer valid.
const SESSION_ERRORS = ['Not authenticated', 'Invalid or expired token', 'User no longer exists'];

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && SESSION_ERRORS.includes(data.message)) {
      clearToken();
      window.dispatchEvent(new Event('auth-expired'));
    }
    const err = new Error(data.message || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // accounts  (routes/usrRoute.js, mounted at /api/auth)
  register: (body) => request('/api/auth/register', { method: 'POST', body }),
  login: (body) => request('/api/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),
  updateProfile: (body) => request('/api/auth/profile', { method: 'PUT', body }),
  changePassword: (body) => request('/api/auth/password', { method: 'PUT', body }),

  // tasks  (routes/taskRoute.js)
  tasks: async (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v != null)
    ).toString();
    const d = await request(`${TASKS}${qs ? `?${qs}` : ''}`);
    // the controller currently responds with { task: [...] }; accept { tasks: [...] } too
    return d.tasks || d.task || [];
  },
  summary: () => request(`${TASKS}/summary`),
  createTask: (body) => request(TASKS, { method: 'POST', body }),
  updateTask: (id, body) => request(`${TASKS}/${id}`, { method: 'PUT', body }),
  toggleTask: (id) => request(`${TASKS}/${id}/toggle`, { method: 'PATCH' }),
  deleteTask: (id) => request(`${TASKS}/${id}`, { method: 'DELETE' }),
};
