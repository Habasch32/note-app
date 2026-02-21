import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from '../api/client';
import type { Notebook, PageListItem, Page } from './types';

interface AppState {
  notebooks: Notebook[];
  selectedNotebookId: string | null;
  selectedSectionId: string | null;
  selectedPageId: string | null;
  pages: PageListItem[];
  currentPage: Page | null;
  loading: boolean;
  saveStatus: 'saved' | 'saving' | 'idle';

  loadNotebooks: () => Promise<Notebook[]>;
  selectNotebook: (id: string) => void;
  selectSection: (id: string) => void;
  selectPage: (id: string) => Promise<void>;
  loadPages: (sectionId: string) => Promise<PageListItem[]>;
  setCurrentPage: (page: Page | null) => void;
  setSaveStatus: (status: 'saved' | 'saving' | 'idle') => void;
  navigateToPage: (notebookId: string, sectionId: string, pageId: string) => Promise<void>;
  clearSelection: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [selectedNotebookId, setSelectedNotebookId] = useState<string | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [pages, setPages] = useState<PageListItem[]>([]);
  const [currentPage, setCurrentPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'idle'>('idle');

  const loadNotebooks = useCallback(async () => {
    const data = await api.getNotebooks();
    setNotebooks(data);
    return data;
  }, []);

  const loadPages = useCallback(async (sectionId: string) => {
    const data = await api.getPages(sectionId);
    setPages(data);
    return data;
  }, []);

  const selectNotebook = useCallback((id: string) => {
    setSelectedNotebookId(id);
  }, []);

  const selectSection = useCallback((id: string) => {
    setSelectedSectionId(id);
    setSelectedPageId(null);
    setCurrentPage(null);
    setPages([]);
  }, []);

  const selectPage = useCallback(async (id: string) => {
    setSelectedPageId(id);
    const page = await api.getPage(id);
    setCurrentPage(page);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedNotebookId(null);
    setSelectedSectionId(null);
    setSelectedPageId(null);
    setPages([]);
    setCurrentPage(null);
  }, []);

  const navigateToPage = useCallback(async (notebookId: string, sectionId: string, pageId: string) => {
    setSelectedNotebookId(notebookId);
    setSelectedSectionId(sectionId);
    const pagesData = await api.getPages(sectionId);
    setPages(pagesData);
    setSelectedPageId(pageId);
    const page = await api.getPage(pageId);
    setCurrentPage(page);
  }, []);

  // Initial load
  useEffect(() => {
    (async () => {
      try {
        const data = await loadNotebooks();
        if (data.length > 0) {
          const nb = data[0];
          setSelectedNotebookId(nb.id);
          if (nb.sections.length > 0) {
            const sec = nb.sections[0];
            setSelectedSectionId(sec.id);
            const pagesData = await api.getPages(sec.id);
            setPages(pagesData);
            if (pagesData.length > 0) {
              setSelectedPageId(pagesData[0].id);
              const page = await api.getPage(pagesData[0].id);
              setCurrentPage(page);
            }
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [loadNotebooks]);

  return (
    <AppContext.Provider
      value={{
        notebooks,
        selectedNotebookId,
        selectedSectionId,
        selectedPageId,
        pages,
        currentPage,
        loading,
        saveStatus,
        loadNotebooks,
        selectNotebook,
        selectSection,
        selectPage,
        loadPages,
        setCurrentPage,
        setSaveStatus,
        navigateToPage,
        clearSelection,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be inside AppProvider');
  return ctx;
}
