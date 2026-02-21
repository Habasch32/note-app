import { useAppContext } from '../../store/AppContext';
import { api } from '../../api/client';
import { useState } from 'react';
import styles from './PageList.module.css';

export function PageList() {
  const {
    selectedSectionId,
    selectedPageId,
    pages,
    selectPage,
    loadPages,
    loadNotebooks,
    setCurrentPage,
  } = useAppContext();
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; pageId: string } | null>(null);

  if (!selectedSectionId) {
    return (
      <div className={styles.pageList}>
        <div className={styles.empty}>
          <p>Wähle eine Sektion aus</p>
        </div>
      </div>
    );
  }

  const handleAddPage = async () => {
    const page = await api.createPage({ sectionId: selectedSectionId });
    await loadPages(selectedSectionId);
    await loadNotebooks();
    await selectPage(page.id);
  };

  const handleContextMenu = (e: React.MouseEvent, pageId: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, pageId });
  };

  const handleDeletePage = async () => {
    if (!contextMenu) return;
    const deletedId = contextMenu.pageId;
    await api.deletePage(deletedId);
    setContextMenu(null);
    const remaining = await loadPages(selectedSectionId);
    await loadNotebooks();
    // If deleted page was selected, select first remaining or clear
    if (selectedPageId === deletedId) {
      if (remaining.length > 0) {
        await selectPage(remaining[0].id);
      } else {
        setCurrentPage(null);
      }
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Gerade eben';
    if (diffMins < 60) return `Vor ${diffMins} Min.`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Vor ${diffHours} Std.`;
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' });
  };

  return (
    <div className={styles.pageList}>
      <div className={styles.pageListHeader}>
        <span className={styles.pageListTitle}>Seiten</span>
        <button className={styles.addBtn} onClick={handleAddPage} title="Neue Seite">
          +
        </button>
      </div>

      <div className={styles.pages}>
        {pages.map((page) => (
          <div
            key={page.id}
            className={`${styles.pageItem} ${selectedPageId === page.id ? styles.active : ''}`}
            onClick={() => selectPage(page.id)}
            onContextMenu={(e) => handleContextMenu(e, page.id)}
          >
            <div className={styles.pageTitle}>{page.title || 'Neue Seite'}</div>
            <div className={styles.pageMeta}>
              <span className={styles.pageDate}>{formatDate(page.updatedAt)}</span>
            </div>
            <div className={styles.pagePreview}>
              {page.plainText.slice(0, 80) || 'Leere Seite'}
            </div>
          </div>
        ))}

        {pages.length === 0 && (
          <div className={styles.emptyPages}>
            <p>Keine Seiten vorhanden</p>
            <button className={styles.createBtn} onClick={handleAddPage}>
              Seite erstellen
            </button>
          </div>
        )}
      </div>

      {contextMenu && (
        <>
          <div className={styles.contextOverlay} onClick={() => setContextMenu(null)} />
          <div className={styles.contextMenu} style={{ left: contextMenu.x, top: contextMenu.y }}>
            <button className={styles.contextItem + ' ' + styles.danger} onClick={handleDeletePage}>
              Seite löschen
            </button>
          </div>
        </>
      )}
    </div>
  );
}
