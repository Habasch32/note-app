import { useState, useCallback, useRef, useEffect } from 'react';
import { useAppContext } from '../../store/AppContext';
import { useAuth } from '../../store/AuthContext';
import { api } from '../../api/client';
import type { SearchResult } from '../../store/types';
import styles from './Header.module.css';

export function Header() {
  const { saveStatus, navigateToPage } = useAppContext();
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'light');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    setTheme(next);
  };

  const handleSearch = useCallback((value: string) => {
    setQuery(value);
    clearTimeout(timerRef.current);
    if (!value.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }
    timerRef.current = setTimeout(async () => {
      const data = await api.search(value.trim());
      setResults(data);
      setShowResults(true);
    }, 300);
  }, []);

  const handleResultClick = async (r: SearchResult) => {
    setShowResults(false);
    setQuery('');
    await navigateToPage(r.notebookId, r.sectionId, r.id);
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <rect x="2" y="2" width="16" height="16" rx="2" fill="var(--accent-color)" />
          <text x="6" y="14" fontSize="11" fontWeight="bold" fill="white">N</text>
        </svg>
        <span className={styles.title}>NoteApp</span>
      </div>

      <div className={styles.searchContainer} ref={searchRef}>
        <div className={styles.searchBox}>
          <svg className={styles.searchIcon} width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
            <line x1="10.5" y1="10.5" x2="15" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Suchen..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        {showResults && results.length > 0 && (
          <div className={styles.searchResults}>
            {results.map((r) => (
              <button key={r.id} className={styles.searchResult} onClick={() => handleResultClick(r)}>
                <div className={styles.resultTitle}>{r.title}</div>
                <div className={styles.resultMeta}>
                  {r.notebookName} &gt; {r.sectionName}
                </div>
                <div className={styles.resultSnippet}>{r.snippet}</div>
              </button>
            ))}
          </div>
        )}
        {showResults && query.trim() && results.length === 0 && (
          <div className={styles.searchResults}>
            <div className={styles.noResults}>Keine Ergebnisse gefunden</div>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        {saveStatus === 'saving' && <span className={styles.saveStatus}>Speichert...</span>}
        {saveStatus === 'saved' && <span className={styles.saveStatusSaved}>Gespeichert</span>}
        <span className={styles.username}>{user?.username}</span>
        <button className={styles.logoutBtn} onClick={logout} title="Abmelden">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
        <button className={styles.themeToggle} onClick={toggleTheme} title="Theme wechseln">
          {theme === 'light' ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
