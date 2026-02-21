import { useEffect, useRef, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import Color from '@tiptap/extension-color';
import TextStyle from '@tiptap/extension-text-style';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import { useAppContext } from '../../store/AppContext';
import { api } from '../../api/client';
import { EditorToolbar } from './EditorToolbar';
import styles from './NoteEditor.module.css';

export function NoteEditor() {
  const { currentPage, selectedSectionId, setSaveStatus, loadPages, setCurrentPage } = useAppContext();
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const pageIdRef = useRef<string | null>(null);

  const handleSave = useCallback(
    async (json: unknown, text: string, pageId: string) => {
      setSaveStatus('saving');
      try {
        // Extract title from first heading or first line
        const doc = json as { content?: Array<{ type: string; content?: Array<{ text?: string }> }> };
        let title = 'Neue Seite';
        if (doc.content) {
          for (const node of doc.content) {
            if (node.content) {
              const textContent = node.content.map((c) => c.text || '').join('');
              if (textContent.trim()) {
                title = textContent.trim().slice(0, 200);
                break;
              }
            }
          }
        }

        await api.updatePage(pageId, { content: json, plainText: text, title });
        setSaveStatus('saved');
        if (selectedSectionId) {
          loadPages(selectedSectionId);
        }
        setTimeout(() => setSaveStatus('idle'), 2000);
      } catch {
        setSaveStatus('idle');
      }
    },
    [setSaveStatus, selectedSectionId, loadPages]
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TaskList,
      TaskItem.configure({ nested: true }),
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: 'Beginne hier zu schreiben...' }),
      Color,
      TextStyle,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
    ],
    content: '',
    onUpdate: ({ editor }) => {
      clearTimeout(saveTimerRef.current);
      const pageId = pageIdRef.current;
      if (!pageId) return;
      saveTimerRef.current = setTimeout(() => {
        handleSave(editor.getJSON(), editor.getText(), pageId);
      }, 500);
    },
  });

  // Load page content when currentPage changes
  useEffect(() => {
    if (!editor) return;
    const pageId = currentPage?.id ?? null;
    pageIdRef.current = pageId;

    if (currentPage && currentPage.content && typeof currentPage.content === 'object') {
      const content = currentPage.content as Record<string, unknown>;
      if (content.type === 'doc') {
        editor.commands.setContent(currentPage.content as Parameters<typeof editor.commands.setContent>[0]);
      } else {
        editor.commands.setContent('');
      }
    } else {
      editor.commands.setContent('');
    }
  }, [currentPage?.id, editor]);

  if (!currentPage) {
    return (
      <div className={styles.editorContainer}>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect x="8" y="6" width="32" height="36" rx="3" stroke="var(--text-tertiary)" strokeWidth="2" />
              <line x1="14" y1="14" x2="34" y2="14" stroke="var(--text-tertiary)" strokeWidth="2" />
              <line x1="14" y1="20" x2="30" y2="20" stroke="var(--text-tertiary)" strokeWidth="2" />
              <line x1="14" y1="26" x2="26" y2="26" stroke="var(--text-tertiary)" strokeWidth="2" />
            </svg>
          </div>
          <p>Wähle eine Seite aus oder erstelle eine neue</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.editorContainer}>
      {editor && <EditorToolbar editor={editor} />}
      <div className={styles.editorContent}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
