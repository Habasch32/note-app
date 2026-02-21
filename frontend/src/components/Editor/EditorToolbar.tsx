import type { Editor } from '@tiptap/react';
import styles from './EditorToolbar.module.css';

interface Props {
  editor: Editor;
}

export function EditorToolbar({ editor }: Props) {
  const btn = (
    label: React.ReactNode,
    action: () => void,
    isActive: boolean,
    title: string
  ) => (
    <button
      className={`${styles.btn} ${isActive ? styles.active : ''}`}
      onClick={action}
      title={title}
      type="button"
    >
      {label}
    </button>
  );

  return (
    <div className={styles.toolbar}>
      <div className={styles.group}>
        {btn('B', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'), 'Fett (Ctrl+B)')}
        {btn('I', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'), 'Kursiv (Ctrl+I)')}
        {btn('U', () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'), 'Unterstrichen (Ctrl+U)')}
        {btn('S', () => editor.chain().focus().toggleStrike().run(), editor.isActive('strike'), 'Durchgestrichen')}
        {btn(
          <span style={{ background: '#fff3a8', padding: '0 3px', borderRadius: 2, color: '#333' }}>H</span>,
          () => editor.chain().focus().toggleHighlight().run(),
          editor.isActive('highlight'),
          'Hervorheben'
        )}
      </div>

      <div className={styles.divider} />

      <div className={styles.group}>
        <select
          className={styles.select}
          value={
            editor.isActive('heading', { level: 1 })
              ? '1'
              : editor.isActive('heading', { level: 2 })
              ? '2'
              : editor.isActive('heading', { level: 3 })
              ? '3'
              : '0'
          }
          onChange={(e) => {
            const level = parseInt(e.target.value);
            if (level === 0) {
              editor.chain().focus().setParagraph().run();
            } else {
              editor.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 }).run();
            }
          }}
        >
          <option value="0">Absatz</option>
          <option value="1">Überschrift 1</option>
          <option value="2">Überschrift 2</option>
          <option value="3">Überschrift 3</option>
        </select>
      </div>

      <div className={styles.divider} />

      <div className={styles.group}>
        <button
          className={`${styles.btn} ${editor.isActive('bulletList') ? styles.active : ''}`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Aufzählung"
          type="button"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="2" cy="4" r="1.5" />
            <circle cx="2" cy="8" r="1.5" />
            <circle cx="2" cy="12" r="1.5" />
            <rect x="5" y="3" width="10" height="2" rx="0.5" />
            <rect x="5" y="7" width="10" height="2" rx="0.5" />
            <rect x="5" y="11" width="10" height="2" rx="0.5" />
          </svg>
        </button>
        <button
          className={`${styles.btn} ${editor.isActive('orderedList') ? styles.active : ''}`}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Nummerierte Liste"
          type="button"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <text x="0" y="5.5" fontSize="5" fontWeight="bold">1</text>
            <text x="0" y="9.5" fontSize="5" fontWeight="bold">2</text>
            <text x="0" y="13.5" fontSize="5" fontWeight="bold">3</text>
            <rect x="5" y="3" width="10" height="2" rx="0.5" />
            <rect x="5" y="7" width="10" height="2" rx="0.5" />
            <rect x="5" y="11" width="10" height="2" rx="0.5" />
          </svg>
        </button>
        <button
          className={`${styles.btn} ${editor.isActive('taskList') ? styles.active : ''}`}
          onClick={() => editor.chain().focus().toggleTaskList().run()}
          title="Checkliste"
          type="button"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="1" y="1" width="5" height="5" rx="1" />
            <path d="M2.5 3.5 L4 5 L6.5 1.5" />
            <rect x="1" y="9" width="5" height="5" rx="1" />
            <line x1="8" y1="3.5" x2="15" y2="3.5" />
            <line x1="8" y1="11.5" x2="15" y2="11.5" />
          </svg>
        </button>
      </div>

      <div className={styles.divider} />

      <div className={styles.group}>
        <button
          className={styles.btn}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Zitat"
          type="button"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M3 3 L3 13 M6 5 L13 5 M6 8 L11 8 M6 11 L13 11" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
        </button>
        <button
          className={styles.btn}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          title="Code-Block"
          type="button"
        >
          {'</>'}
        </button>
        <button
          className={styles.btn}
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Trennlinie"
          type="button"
        >
          ―
        </button>
      </div>

      <div className={styles.divider} />

      <div className={styles.group}>
        <button
          className={styles.btn}
          onClick={() =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
          title="Tabelle einfügen"
          type="button"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="1" y="1" width="14" height="14" rx="1" />
            <line x1="1" y1="5" x2="15" y2="5" />
            <line x1="1" y1="10" x2="15" y2="10" />
            <line x1="6" y1="1" x2="6" y2="15" />
            <line x1="11" y1="1" x2="11" y2="15" />
          </svg>
        </button>
      </div>

      <div className={styles.spacer} />

      <div className={styles.group}>
        <button
          className={styles.btn}
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Rückgängig (Ctrl+Z)"
          type="button"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 7 L1 5 L3 3" />
            <path d="M1 5 L9 5 A4 4 0 0 1 9 13 L5 13" />
          </svg>
        </button>
        <button
          className={styles.btn}
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Wiederholen (Ctrl+Shift+Z)"
          type="button"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M13 7 L15 5 L13 3" />
            <path d="M15 5 L7 5 A4 4 0 0 0 7 13 L11 13" />
          </svg>
        </button>
      </div>
    </div>
  );
}
