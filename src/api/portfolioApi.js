const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const TOKEN_KEY = 'yan-phayu-admin-token';

export function getAdminToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json().catch(() => null) : null;

  if (!isJson || data === null) {
    const err = new Error(
      res.ok
        ? 'Backend API is not connected (set VITE_API_URL on Vercel).'
        : `Request failed (${res.status})`
    );
    err.status = res.ok ? 503 : res.status;
    throw err;
  }

  if (!res.ok) {
    const firstFieldError =
      data?.errors && typeof data.errors === 'object'
        ? Object.values(data.errors).flat()[0]
        : null;
    const err = new Error(firstFieldError || data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Public read endpoints
export async function fetchSkills() {
  const res = await request('/api/skills');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function fetchProjects() {
  const res = await request('/api/projects');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function fetchSettings() {
  const res = await request('/api/settings');
  return res?.data || { skillsStyle: 'aurora-helix', projectsStyle: 'museum-rotunda' };
}

// Admin authentication
export async function adminLogin(email, password) {
  const res = await request('/api/admin/login', {
    method: 'POST',
    body: { email, password },
  });
  if (res?.token) setAdminToken(res.token);
  return res;
}

export async function adminMe() {
  return request('/api/admin/me', { auth: true });
}

export async function adminLogout() {
  try {
    await request('/api/admin/logout', { method: 'POST', auth: true });
  } finally {
    setAdminToken('');
  }
}

// Admin Settings
export async function updateSettings(payload) {
  const res = await request('/api/admin/settings', {
    method: 'PUT',
    body: payload,
    auth: true,
  });
  return res?.data || payload;
}

// Admin Skills CRUD
export async function createSkill(payload) {
  const res = await request('/api/admin/skills', { method: 'POST', body: payload, auth: true });
  return res.data;
}

export async function updateSkill(id, payload) {
  const res = await request(`/api/admin/skills/${id}`, { method: 'PUT', body: payload, auth: true });
  return res.data;
}

export async function deleteSkill(id) {
  return request(`/api/admin/skills/${id}`, { method: 'DELETE', auth: true });
}

// Admin Projects CRUD
export async function createProject(payload) {
  const res = await request('/api/admin/projects', { method: 'POST', body: payload, auth: true });
  return res.data;
}

export async function updateProject(id, payload) {
  const res = await request(`/api/admin/projects/${id}`, { method: 'PUT', body: payload, auth: true });
  return res.data;
}

export async function deleteProject(id) {
  return request(`/api/admin/projects/${id}`, { method: 'DELETE', auth: true });
}
