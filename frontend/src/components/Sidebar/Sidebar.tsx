import { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { api } from '../../api/client';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const {
    notebooks,
    selectedNotebookId,
    selectedSectionId,
    selectNotebook,
    selectSection,
    selectPage,
    loadPages,
    loadNotebooks,
    clearSelection,
  } = useAppContext();

  const [expandedNotebooks, setExpandedNotebooks] = useState<Set<string>>(
    () => new Set(selectedNotebookId ? [selectedNotebookId] : [])
  );
  const [showNewNotebook, setShowNewNotebook] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');
  const [showNewSection, setShowNewSection] = useState<string | null>(null);
  const [newSectionName, setNewSectionName] = useState('');
  const [editingNotebook, setEditingNotebook] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; type: 'notebook' | 'section'; id: string } | null>(null);

  const toggleNotebook = (id: string) => {
    setExpandedNotebooks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleNotebookClick = (id: string) => {
    selectNotebook(id);
    setExpandedNotebooks((prev) => new Set(prev).add(id));
  };

  const handleSectionClick = async (notebookId: string, sectionId: string) => {
    selectNotebook(notebookId);
    selectSection(sectionId);
    await loadPages(sectionId);
  };

  const handleCreateNotebook = async () => {
    if (!newNotebookName.trim()) return;
    const nb = await api.createNotebook({ name: newNotebookName.trim() });
    setNewNotebookName('');
    setShowNewNotebook(false);
    await loadNotebooks();
    // Clear old state, then select the new (empty) notebook
    clearSelection();
    selectNotebook(nb.id);
    setExpandedNotebooks((prev) => new Set(prev).add(nb.id));
  };

  const handleCreateSection = async (notebookId: string) => {
    if (!newSectionName.trim()) return;
    const sec = await api.createSection({ name: newSectionName.trim(), notebookId });
    setNewSectionName('');
    setShowNewSection(null);
    await loadNotebooks();
    selectNotebook(notebookId);
    selectSection(sec.id);
    await loadPages(sec.id);
  };

  const handleContextMenu = (e: React.MouseEvent, type: 'notebook' | 'section', id: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, type, id });
  };

  const handleDelete = async () => {
    if (!contextMenu) return;
    const deletingSelectedNotebook = contextMenu.type === 'notebook' && contextMenu.id === selectedNotebookId;
    const deletingSelectedSection = contextMenu.type === 'section' && contextMenu.id === selectedSectionId;

    if (contextMenu.type === 'notebook') {
      await api.deleteNotebook(contextMenu.id);
    } else {
      await api.deleteSection(contextMenu.id);
    }
    setContextMenu(null);

    const data = await loadNotebooks();

    if (deletingSelectedNotebook || deletingSelectedSection) {
      // Reset selection and auto-select first available notebook/section/page
      clearSelection();
      if (data.length > 0) {
        const nb = data[0];
        selectNotebook(nb.id);
        setExpandedNotebooks((prev) => new Set(prev).add(nb.id));
        if (nb.sections.length > 0) {
          const sec = nb.sections[0];
          selectSection(sec.id);
          const pagesData = await loadPages(sec.id);
          if (pagesData.length > 0) {
            await selectPage(pagesData[0].id);
          }
        }
      }
    }
  };

  const handleStartRename = () => {
    if (!contextMenu) return;
    if (contextMenu.type === 'notebook') {
      const nb = notebooks.find((n) => n.id === contextMenu.id);
      setEditName(nb?.name || '');
      setEditingNotebook(contextMenu.id);
    } else {
      for (const nb of notebooks) {
        const sec = nb.sections.find((s) => s.id === contextMenu.id);
        if (sec) { setEditName(sec.name); break; }
      }
      setEditingSection(contextMenu.id);
    }
    setContextMenu(null);
  };

  const handleRename = async (type: 'notebook' | 'section', id: string) => {
    if (!editName.trim()) return;
    if (type === 'notebook') {
      await api.updateNotebook(id, { name: editName.trim() });
      setEditingNotebook(null);
    } else {
      await api.updateSection(id, { name: editName.trim() });
      setEditingSection(null);
    }
    await loadNotebooks();
  };

  const SECTION_COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#E91E63', '#9C27B0', '#00BCD4', '#FF5722', '#607D8B'];

  return (
    <div className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <span className={styles.sidebarTitle}>Notizbücher</span>
        <button className={styles.addBtn} onClick={() => setShowNewNotebook(true)} title="Neues Notizbuch">
          +
        </button>
      </div>

      {showNewNotebook && (
        <div className={styles.newItemForm}>
          <input
            autoFocus
            placeholder="Name..."
            value={newNotebookName}
            onChange={(e) => setNewNotebookName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateNotebook();
              if (e.key === 'Escape') { setShowNewNotebook(false); setNewNotebookName(''); }
            }}
            onBlur={() => {
              setTimeout(() => { setShowNewNotebook(false); setNewNotebookName(''); }, 150);
            }}
            className={styles.newItemInput}
          />
        </div>
      )}

      <div className={styles.notebookList}>
        {notebooks.map((nb) => (
          <div key={nb.id}>
            <div
              className={`${styles.notebookItem} ${selectedNotebookId === nb.id ? styles.active : ''}`}
              onContextMenu={(e) => handleContextMenu(e, 'notebook', nb.id)}
            >
              <button className={styles.expandBtn} onClick={() => toggleNotebook(nb.id)}>
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  style={{ transform: expandedNotebooks.has(nb.id) ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }}
                >
                  <path d="M3 1 L7 5 L3 9" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
              <div className={styles.notebookColor} style={{ background: nb.color }} />
              {editingNotebook === nb.id ? (
                <input
                  autoFocus
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRename('notebook', nb.id);
                    if (e.key === 'Escape') setEditingNotebook(null);
                  }}
                  onBlur={() => handleRename('notebook', nb.id)}
                  className={styles.renameInput}
                />
              ) : (
                <span className={styles.notebookName} onClick={() => handleNotebookClick(nb.id)}>
                  {nb.name}
                </span>
              )}
            </div>

            {expandedNotebooks.has(nb.id) && (
              <div className={styles.sectionList}>
                {nb.sections.map((sec) => (
                  <div
                    key={sec.id}
                    className={`${styles.sectionItem} ${selectedSectionId === sec.id ? styles.active : ''}`}
                    onClick={() => handleSectionClick(nb.id, sec.id)}
                    onContextMenu={(e) => handleContextMenu(e, 'section', sec.id)}
                  >
                    <div className={styles.sectionColor} style={{ background: sec.color }} />
                    {editingSection === sec.id ? (
                      <input
                        autoFocus
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRename('section', sec.id);
                          if (e.key === 'Escape') setEditingSection(null);
                        }}
                        onBlur={() => handleRename('section', sec.id)}
                        className={styles.renameInput}
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <span className={styles.sectionName}>{sec.name}</span>
                    )}
                    <span className={styles.pageCount}>{sec._count.pages}</span>
                  </div>
                ))}
                {showNewSection === nb.id ? (
                  <div className={styles.newItemForm} style={{ paddingLeft: 28 }}>
                    <input
                      autoFocus
                      placeholder="Sektionsname..."
                      value={newSectionName}
                      onChange={(e) => setNewSectionName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateSection(nb.id);
                        if (e.key === 'Escape') { setShowNewSection(null); setNewSectionName(''); }
                      }}
                      onBlur={() => {
                        // Delay to allow Enter to fire first
                        setTimeout(() => { setShowNewSection(null); setNewSectionName(''); }, 150);
                      }}
                      className={styles.newItemInput}
                    />
                  </div>
                ) : (
                  <button
                    className={styles.addSectionBtn}
                    onClick={() => { setShowNewSection(nb.id); setNewSectionName(''); }}
                  >
                    + Sektion
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <>
          <div className={styles.contextOverlay} onClick={() => setContextMenu(null)} />
          <div className={styles.contextMenu} style={{ left: contextMenu.x, top: contextMenu.y }}>
            <button className={styles.contextItem} onClick={handleStartRename}>
              Umbenennen
            </button>
            <button className={styles.contextItem + ' ' + styles.danger} onClick={handleDelete}>
              Löschen
            </button>
          </div>
        </>
      )}
    </div>
  );
}
