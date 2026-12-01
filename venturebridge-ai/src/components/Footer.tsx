import React from 'react';
import { Compass, RotateCcw } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { UserRole } from '../types';
import type { AppRoute } from './Header';

interface FooterProps {
  onNavigate: (route: AppRoute, preferredRole?: UserRole) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { resetDemo } = useAppState();

  return (
    <footer className="site-footer">
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '24px',
            paddingBottom: '24px',
            borderBottom: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div style={{ maxWidth: '420px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <div className="brand-mark" aria-hidden="true">
                <Compass size={18} />
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  color: '#ffffff',
                }}
              >
                VentureBridge AI
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
              Your idea deserves its next step. Helping student innovators turn campus
              projects into validated startups with transparent mentorship.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '36px', flexWrap: 'wrap' }}>
            <div>
              <h4 style={{ color: '#fff', fontSize: '0.9rem', marginBottom: '10px' }}>
                Explore
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem' }}>
                <button
                  type="button"
                  onClick={() => onNavigate('auth', 'entrepreneur')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', textAlign: 'left', padding: 0 }}
                >
                  Entrepreneur Portal
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('auth', 'mentor')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', textAlign: 'left', padding: 0 }}
                >
                  Mentor Portal
                </button>
              </div>
            </div>
            <div>
              <h4 style={{ color: '#fff', fontSize: '0.9rem', marginBottom: '10px' }}>
                Prototype Controls
              </h4>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  resetDemo();
                  onNavigate('landing');
                }}
              >
                <RotateCcw size={14} /> Reset Demo Data
              </button>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            paddingTop: '18px',
            fontSize: '0.8rem',
            color: '#94a3b8',
          }}
        >
          <span>
            Interactive Hackathon Prototype — Sample mentor profiles, ratings,
            opportunities, and INR fees are demonstration data only.
          </span>
          <span>No real payments or external authentication are processed.</span>
        </div>
      </div>
    </footer>
  );
};
