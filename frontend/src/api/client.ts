const BASE = '/api';

let onUnauthorized: (() => void) | null = null;

export function setOnUnauthorized(handler: () => void) {
  onUnauthorized = handler;
}

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${url}`, {
    ...options,
    headers: { ...headers, ...(options?.headers as Record<string, string>) },
  });

  if (res.status === 401) {
    localStorage.removeItem('token');
    if (onUnauthorized) onUnauthorized();
    throw new Error('Nicht authentifiziert');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface AuthUser {
  id: string;
  username: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export const api = {
  // Auth
  register: (data: { username: string; password: string }) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { username: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request<AuthUser>('/auth/me'),

  // Notebooks
  getNotebooks: () => request<import('../store/types').Notebook[]>('/notebooks'),
  createNotebook: (data: { name: string; color?: string }) =>
    request<import('../store/types').Notebook>('/notebooks', { method: 'POST', body: JSON.stringify(data) }),
  updateNotebook: (id: string, data: { name?: string; color?: string }) =>
    request<import('../store/types').Notebook>(`/notebooks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteNotebook: (id: string) =>
    request<void>(`/notebooks/${id}`, { method: 'DELETE' }),

  // Sections
  getSections: (notebookId: string) =>
    request<import('../store/types').SectionWithCount[]>(`/sections?notebookId=${notebookId}`),
  createSection: (data: { name: string; notebookId: string; color?: string }) =>
    request<import('../store/types').Section>('/sections', { method: 'POST', body: JSON.stringify(data) }),
  updateSection: (id: string, data: { name?: string; color?: string }) =>
    request<import('../store/types').Section>(`/sections/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSection: (id: string) =>
    request<void>(`/sections/${id}`, { method: 'DELETE' }),

  // Pages
  getPages: (sectionId: string) =>
    request<import('../store/types').PageListItem[]>(`/pages?sectionId=${sectionId}`),
  getPage: (id: string) =>
    request<import('../store/types').Page>(`/pages/${id}`),
  createPage: (data: { sectionId: string; title?: string }) =>
    request<import('../store/types').Page>('/pages', { method: 'POST', body: JSON.stringify(data) }),
  updatePage: (id: string, data: { title?: string; content?: unknown; plainText?: string }) =>
    request<import('../store/types').Page>(`/pages/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePage: (id: string) =>
    request<void>(`/pages/${id}`, { method: 'DELETE' }),

  // Search
  search: (q: string) =>
    request<import('../store/types').SearchResult[]>(`/search?q=${encodeURIComponent(q)}`),
};
