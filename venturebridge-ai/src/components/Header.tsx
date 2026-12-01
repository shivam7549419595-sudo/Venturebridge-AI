import React, { useState } from 'react';
import {
  Compass,
  Menu,
  RotateCcw,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { UserRole } from '../types';

export type AppRoute = 'landing' | 'auth' | 'dashboard';

interface HeaderProps {
  route: AppRoute;
  onNavigate: (route: AppRoute, preferredRole?: UserRole) => void;
}

export const Header: React.FC<HeaderProps> = ({ route, onNavigate }) => {
  const { auth, loginAsDemo, logout, resetDemo } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSectionScroll = (id: string) => {
    setMobileOpen(false);
    if (route !== 'landing') {
      onNavigate('landing');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSwitchDemoRole = () => {
    if (!auth) return;
    const nextRole: UserRole =
      auth.role === 'entrepreneur' ? 'mentor' : 'entrepreneur';
    loginAsDemo(nextRole);
    onNavigate('dashboard');
    setMobileOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            setMobileOpen(false);
            onNavigate('landing');
          }}
        >
          <div className="brand-mark" aria-hidden="true">
            <Compass size={20} />
          </div>
          <div className="brand-text">
            <span className="brand-name">VentureBridge AI</span>
            <span className="brand-tagline">Your idea deserves its next step.</span>
          </div>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          <button
            type="button"
            className="nav-link"
            onClick={() => handleSectionScroll('how-it-works')}
          >
            How it works
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => handleSectionScroll('mentor-preview')}
          >
            Mentors
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => handleSectionScroll('opportunities-preview')}
          >
            Opportunities
          </button>
        </nav>

        <div className="header-actions header-desktop-actions">
          {auth ? (
            <>
              <span
                className={`badge ${
                  auth.role === 'entrepreneur' ? 'badge-indigo' : 'badge-teal'
                }`}
              >
                <UserCheck size={14} />
                {auth.role === 'entrepreneur' ? 'Entrepreneur' : 'Mentor'}:{' '}
                {auth.userName.split(' ')[0]}
              </span>
              {route !== 'dashboard' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate('dashboard')}
                >
                  Dashboard
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleSwitchDemoRole}
                title="Switch between Entrepreneur and Mentor demo views"
              >
                Switch to {auth.role === 'entrepreneur' ? 'Mentor' : 'Entrepreneur'}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  logout();
                  onNavigate('landing');
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('auth', 'mentor')}
              >
                Mentor Login
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('auth', 'entrepreneur')}
              >
                <Sparkles size={15} />
                Sign In / Demo
              </button>
            </>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              resetDemo();
              onNavigate('landing');
            }}
            title="Reset all demo data to defaults"
            aria-label="Reset demo data"
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div
          style={{
            borderTop: '1px solid var(--border)',
            background: '#ffffff',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <button
            type="button"
            className="btn btn-ghost"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => handleSectionScroll('how-it-works')}
          >
            How it works
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => handleSectionScroll('mentor-preview')}
          >
            Mentors
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => handleSectionScroll('opportunities-preview')}
          >
            Opportunities
          </button>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />
          {auth ? (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('dashboard');
                }}
              >
                Go to {auth.role === 'entrepreneur' ? 'Entrepreneur' : 'Mentor'} Dashboard
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleSwitchDemoRole}
              >
                Switch to {auth.role === 'entrepreneur' ? 'Mentor' : 'Entrepreneur'} Demo
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                  onNavigate('landing');
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('auth', 'entrepreneur');
                }}
              >
                Join as an Entrepreneur
              </button>
              <button
                type="button"
                className="btn btn-teal"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('auth', 'mentor');
                }}
              >
                Join as a Mentor
              </button>
            </>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              resetDemo();
              setMobileOpen(false);
              onNavigate('landing');
            }}
          >
            <RotateCcw size={14} /> Reset Demo Data
          </button>
        </div>
      )}
    </header>
  );
};
