import { useState } from 'react';
import { useAuth } from '../../store/AuthContext';
import styles from './AuthPage.module.css';

export function AuthPage() {
  const { login, register, error, clearError } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(username.trim(), password);
      } else {
        await register(username.trim(), password);
      }
    } catch {
      // Error is handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    clearError();
    setUsername('');
    setPassword('');
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect x="4" y="4" width="32" height="32" rx="4" fill="var(--accent-color)" />
            <text x="12" y="28" fontSize="22" fontWeight="bold" fill="white">N</text>
          </svg>
          <h1 className={styles.appName}>NoteApp</h1>
        </div>

        <h2 className={styles.title}>
          {mode === 'login' ? 'Anmelden' : 'Registrieren'}
        </h2>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Benutzername</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={styles.input}
              placeholder="Benutzername eingeben..."
              autoFocus
              autoComplete="username"
              minLength={3}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Passwort</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={styles.input}
              placeholder="Passwort eingeben..."
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={4}
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting
              ? 'Bitte warten...'
              : mode === 'login'
              ? 'Anmelden'
              : 'Konto erstellen'}
          </button>
        </form>

        <div className={styles.switchMode}>
          {mode === 'login' ? (
            <>
              Noch kein Konto?{' '}
              <button className={styles.switchBtn} onClick={switchMode}>
                Jetzt registrieren
              </button>
            </>
          ) : (
            <>
              Bereits ein Konto?{' '}
              <button className={styles.switchBtn} onClick={switchMode}>
                Anmelden
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
