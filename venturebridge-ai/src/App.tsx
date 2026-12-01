import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Footer } from './components/Footer';
import { Header, type AppRoute } from './components/Header';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { AuthPage } from './pages/AuthPage';
import { EntrepreneurDashboard } from './pages/EntrepreneurDashboard';
import { LandingPage } from './pages/LandingPage';
import { MentorDashboard } from './pages/MentorDashboard';
import type { UserRole } from './types';

const AppShell: React.FC = () => {
  const { auth, toastMessage } = useAppState();
  const [route, setRoute] = useState<AppRoute>(() =>
    auth ? 'dashboard' : 'landing',
  );
  const [preferredRole, setPreferredRole] = useState<UserRole>('entrepreneur');

  const effectiveRoute: AppRoute = !auth && route === 'dashboard' ? 'landing' : route;

  const handleNavigate = (nextRoute: AppRoute, role?: UserRole) => {
    if (role) {
      setPreferredRole(role);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header route={effectiveRoute} onNavigate={handleNavigate} />

      <div style={{ flex: 1 }}>
        {effectiveRoute === 'landing' && <LandingPage onNavigate={handleNavigate} />}
        {effectiveRoute === 'auth' && (
          <AuthPage initialRole={preferredRole} onNavigate={handleNavigate} />
        )}
        {effectiveRoute === 'dashboard' && auth?.role === 'entrepreneur' && (
          <EntrepreneurDashboard />
        )}
        {effectiveRoute === 'dashboard' && auth?.role === 'mentor' && (
          <MentorDashboard />
        )}
      </div>

      <Footer onNavigate={handleNavigate} />

      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={18} color="#5eead4" style={{ flexShrink: 0 }} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  );
}

export default App;
