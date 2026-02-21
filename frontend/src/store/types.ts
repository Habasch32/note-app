export interface Notebook {
  id: string;
  name: string;
  color: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  sections: SectionWithCount[];
}

export interface Section {
  id: string;
  name: string;
  color: string;
  sortOrder: number;
  notebookId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SectionWithCount extends Section {
  _count: { pages: number };
}

export interface Page {
  id: string;
  title: string;
  content: unknown;
  plainText: string;
  sectionId: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PageListItem {
  id: string;
  title: string;
  plainText: string;
  sectionId: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  sectionId: string;
  sectionName: string;
  notebookId: string;
  notebookName: string;
}
