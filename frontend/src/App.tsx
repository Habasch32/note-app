import { AppProvider } from './store/AppContext';
import { AppLayout } from './components/Layout/AppLayout';

export default function App() {
  return (
    <AppProvider>
      <AppLayout />
    </AppProvider>
  );
}
