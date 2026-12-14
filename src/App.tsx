import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { Notice } from './components/ui/Notice';
import { usePortal } from './context/PortalContext';
import { useRoute } from './lib/router';
import AdminPage from './pages/AdminPage';
import ApplicationPage from './pages/ApplicationPage';
import DocumentsPage from './pages/DocumentsPage';
import HomePage from './pages/HomePage';
import JoiningPage from './pages/JoiningPage';
import SchedulePage from './pages/SchedulePage';
import TrainingPage from './pages/TrainingPage';

export default function App() {
  const route = useRoute();
  const { storageWarning } = usePortal();

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Header route={route} />
      {storageWarning && (
        <div className="mx-auto w-full max-w-page px-5 pt-4 lg:px-8">
          <Notice tone="warning">{storageWarning}</Notice>
        </div>
      )}
      <main id="main" className="flex-1">
        {route === 'home' && <HomePage />}
        {route === 'schedule' && <SchedulePage />}
        {route === 'application' && <ApplicationPage />}
        {route === 'training' && <TrainingPage />}
        {route === 'documents' && <DocumentsPage />}
        {route === 'joining' && <JoiningPage />}
        {route === 'admin' && <AdminPage />}
      </main>
      <Footer />
    </div>
  );
}
