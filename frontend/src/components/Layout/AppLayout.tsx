import { useAppContext } from '../../store/AppContext';
import { Header } from './Header';
import { Sidebar } from '../Sidebar/Sidebar';
import { PageList } from '../PageList/PageList';
import { NoteEditor } from '../Editor/NoteEditor';
import styles from './AppLayout.module.css';

export function AppLayout() {
  const { loading } = useAppContext();

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>NoteApp wird geladen...</p>
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      <Header />
      <div className={styles.main}>
        <Sidebar />
        <PageList />
        <NoteEditor />
      </div>
    </div>
  );
}
