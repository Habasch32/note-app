const BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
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
